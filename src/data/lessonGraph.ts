import { LESSONS } from './lessons'
import { CHAIN_SCENARIOS } from './practice/chains'
import { PREREQUISITES, prerequisitesOf } from './roadmap'

/** 教材どうしのつながりの種類。 */
export type GraphEdgeKind = 'prerequisite' | 'related' | 'defense'

export interface GraphEdge {
  from: string
  to: string
  kind: GraphEdgeKind
}

export interface GraphLessonInput {
  slug: string
  related?: string[]
}

export interface GraphChainInput {
  id?: string
  lessons: string[]
}

export interface GraphInput {
  lessons: GraphLessonInput[]
  prerequisites: Record<string, string[]>
  chains: GraphChainInput[]
}

export interface GraphValidation {
  /** 参照の欠落・前提の循環・重複など、修正が必要な問題。 */
  errors: string[]
  /** どの種類の関係も持たない教材。 */
  isolated: string[]
}

export interface LessonGraph {
  nodes: string[]
  edges: GraphEdge[]
  validation: GraphValidation
}

export interface GraphNeighbors {
  prerequisite: string[]
  advanced: string[]
  related: string[]
  defense: string[]
}

export const GRAPH_EDGE_LABEL: Record<GraphEdgeKind, { ja: string; en: string }> = {
  prerequisite: { ja: '前提知識', en: 'Prerequisite' },
  related: { ja: '関連概念', en: 'Related' },
  defense: { ja: '対策・演習の連鎖', en: 'Defense / practice chain' },
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`
}

function findPrerequisiteCycle(prerequisiteMap: Map<string, string[]>): string[] | undefined {
  const state = new Map<string, 'visiting' | 'done'>()
  const path: string[] = []
  let cycle: string[] | undefined

  function visit(node: string): boolean {
    const current = state.get(node)
    if (current === 'done') return false
    if (current === 'visiting') {
      const start = path.indexOf(node)
      cycle = [...path.slice(start), node]
      return true
    }
    state.set(node, 'visiting')
    path.push(node)
    for (const next of prerequisiteMap.get(node) ?? []) {
      if (visit(next)) return true
    }
    path.pop()
    state.set(node, 'done')
    return false
  }

  for (const node of [...prerequisiteMap.keys()].sort()) {
    if (state.get(node) !== 'done' && visit(node)) break
  }
  return cycle
}

/**
 * 教材・ロードマップ・演習シナリオからつながりを組み立て、壊れた参照や
 * 孤立した教材を検査する。前提関係の循環は誤り、関連概念の循環は許容する。
 */
export function buildLessonGraph(input: GraphInput): LessonGraph {
  const errors: string[] = []
  const nodes: string[] = []
  const nodeSet = new Set<string>()
  for (const lesson of input.lessons) {
    if (nodeSet.has(lesson.slug)) {
      errors.push(`duplicate lesson id: ${lesson.slug}`)
      continue
    }
    nodeSet.add(lesson.slug)
    nodes.push(lesson.slug)
  }

  const validEdge = (from: string, to: string, kind: GraphEdgeKind): boolean => {
    let ok = true
    if (!nodeSet.has(from)) {
      errors.push(`${kind} edge references unknown lesson: ${from}`)
      ok = false
    }
    if (!nodeSet.has(to)) {
      errors.push(`${kind} edge references unknown lesson: ${to}`)
      ok = false
    }
    return ok
  }

  const edges: GraphEdge[] = []
  const seen = new Set<string>()

  // 前提知識: 前提 → 教材 の向き。
  const prerequisiteMap = new Map<string, string[]>()
  for (const slug of nodes) {
    const prereqs = Array.isArray(input.prerequisites[slug]) ? input.prerequisites[slug] : []
    const valid: string[] = []
    for (const pre of prereqs) {
      if (validEdge(pre, slug, 'prerequisite')) {
        valid.push(pre)
        const key = `prerequisite\u0000${pre}\u0000${slug}`
        if (!seen.has(key)) {
          seen.add(key)
          edges.push({ from: pre, to: slug, kind: 'prerequisite' })
        }
      }
    }
    if (valid.length > 0) prerequisiteMap.set(slug, valid)
  }
  for (const key of Object.keys(input.prerequisites)) {
    if (!nodeSet.has(key)) errors.push(`prerequisite entry references unknown lesson: ${key}`)
  }

  const cycle = findPrerequisiteCycle(prerequisiteMap)
  if (cycle) errors.push(`prerequisite cycle: ${cycle.join(' -> ')}`)

  // 関連概念: 宣言された向きは保つが、近傍では対称に扱う。
  const relatedSeen = new Set<string>()
  for (const lesson of input.lessons) {
    for (const other of lesson.related ?? []) {
      if (!validEdge(lesson.slug, other, 'related')) continue
      if (other === lesson.slug) {
        errors.push(`related edge points to itself: ${lesson.slug}`)
        continue
      }
      const key = pairKey(lesson.slug, other)
      if (relatedSeen.has(key)) continue
      relatedSeen.add(key)
      edges.push({ from: lesson.slug, to: other, kind: 'related' })
    }
  }

  // 対策・演習の連鎖: 同じ演習シナリオに含まれる教材どうしを結ぶ。
  const defenseSeen = new Set<string>()
  for (const chain of input.chains) {
    const members: string[] = []
    for (const slug of chain.lessons) {
      if (!nodeSet.has(slug)) {
        errors.push(`defense chain references unknown lesson: ${slug}`)
        continue
      }
      if (!members.includes(slug)) members.push(slug)
    }
    for (let i = 0; i < members.length; i += 1) {
      for (let j = i + 1; j < members.length; j += 1) {
        const key = pairKey(members[i]!, members[j]!)
        if (defenseSeen.has(key)) continue
        defenseSeen.add(key)
        edges.push({ from: members[i]!, to: members[j]!, kind: 'defense' })
      }
    }
  }

  const touched = new Set<string>()
  for (const edge of edges) {
    touched.add(edge.from)
    touched.add(edge.to)
  }
  const isolated = nodes.filter((slug) => !touched.has(slug))

  return { nodes, edges, validation: { errors, isolated } }
}

export const LESSON_GRAPH: LessonGraph = buildLessonGraph({
  lessons: LESSONS.map((lesson) => ({ slug: lesson.slug, related: lesson.related })),
  prerequisites: PREREQUISITES,
  chains: CHAIN_SCENARIOS.map((chain) => ({ id: chain.id, lessons: chain.lessons ?? [] })),
})

export function graphNeighbors(slug: string, graph: LessonGraph = LESSON_GRAPH): GraphNeighbors {
  const order = new Map(graph.nodes.map((node, index) => [node, index]))
  const prerequisite: string[] = []
  const advanced: string[] = []
  const related: string[] = []
  const defense: string[] = []
  const pushUnique = (list: string[], value: string) => {
    if (value !== slug && !list.includes(value) && order.has(value)) list.push(value)
  }
  for (const edge of graph.edges) {
    if (edge.kind === 'prerequisite') {
      if (edge.to === slug) pushUnique(prerequisite, edge.from)
      if (edge.from === slug) pushUnique(advanced, edge.to)
    } else if (edge.kind === 'related') {
      if (edge.from === slug) pushUnique(related, edge.to)
      if (edge.to === slug) pushUnique(related, edge.from)
    } else {
      if (edge.from === slug) pushUnique(defense, edge.to)
      if (edge.to === slug) pushUnique(defense, edge.from)
    }
  }
  const byOrder = (a: string, b: string) => (order.get(a) ?? 0) - (order.get(b) ?? 0)
  return {
    prerequisite: prerequisite.sort(byOrder),
    advanced: advanced.sort(byOrder),
    related: related.sort(byOrder),
    defense: defense.sort(byOrder),
  }
}

/**
 * 対象教材まで読み進めるための順序。循環が含まれていても止まらないよう、
 * 訪問済みの教材は二度並べない。
 */
export function recommendedOrder(
  slug: string,
  prerequisites: Record<string, string[]> = PREREQUISITES,
): string[] {
  const visited = new Set<string>()
  const ordered: string[] = []
  function visit(current: string) {
    if (visited.has(current)) return
    visited.add(current)
    for (const pre of Array.isArray(prerequisites[current]) ? prerequisites[current]! : []) {
      visit(pre)
    }
    ordered.push(current)
  }
  visit(slug)
  return ordered
}

export function prerequisitesFor(slug: string): string[] {
  return prerequisitesOf(slug)
}
