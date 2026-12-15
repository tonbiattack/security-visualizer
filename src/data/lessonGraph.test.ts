import { describe, expect, it } from 'vitest'
import { LESSONS, getLessonEn } from './lessons'
import {
  GRAPH_EDGE_LABEL,
  LESSON_GRAPH,
  buildLessonGraph,
  graphNeighbors,
  recommendedOrder,
} from './lessonGraph'
import { PREREQUISITES } from './roadmap'

const baseLessons = [
  { slug: 'a' },
  { slug: 'b' },
  { slug: 'c' },
]

describe('lessonGraph', () => {
  it('builds the real graph without broken references', () => {
    expect(LESSON_GRAPH.validation.errors).toEqual([])
    const nodes = new Set(LESSON_GRAPH.nodes)
    expect(LESSON_GRAPH.nodes).toEqual(LESSONS.map((lesson) => lesson.slug))
    for (const edge of LESSON_GRAPH.edges) {
      expect(nodes.has(edge.from)).toBe(true)
      expect(nodes.has(edge.to)).toBe(true)
    }
    expect(Object.keys(GRAPH_EDGE_LABEL).sort()).toEqual(['defense', 'prerequisite', 'related'])
    expect(LESSON_GRAPH.validation.isolated).toEqual([])
  })

  it('reports prerequisite cycles but allows related-concept cycles', () => {
    const cyclic = buildLessonGraph({
      lessons: baseLessons,
      prerequisites: { a: ['b'], b: ['a'] },
      chains: [],
    })
    expect(cyclic.validation.errors.some((error) => error.startsWith('prerequisite cycle:'))).toBe(true)

    const relatedLoop = buildLessonGraph({
      lessons: [
        { slug: 'a', related: ['b'] },
        { slug: 'b', related: ['a'] },
        { slug: 'c' },
      ],
      prerequisites: {},
      chains: [],
    })
    expect(relatedLoop.validation.errors).toEqual([])
    const neighbors = graphNeighbors('a', relatedLoop)
    expect(neighbors.related).toEqual(['b'])
    expect(graphNeighbors('b', relatedLoop).related).toEqual(['a'])
  })

  it('reports unknown lesson ids and isolated lessons', () => {
    const graph = buildLessonGraph({
      lessons: baseLessons,
      prerequisites: { a: ['missing'], ghost: ['a'] },
      chains: [{ id: 'x', lessons: ['a', 'nosuch'] }],
    })
    expect(graph.validation.errors).toContain('prerequisite edge references unknown lesson: missing')
    expect(graph.validation.errors).toContain('prerequisite entry references unknown lesson: ghost')
    expect(graph.validation.errors).toContain('defense chain references unknown lesson: nosuch')
    // a は欠落参照だけなので有効な関係がなく、b・c と同様に孤立する。
    expect(graph.validation.isolated).toEqual(['a', 'b', 'c'])
  })

  it('treats prerequisites and advanced lessons as opposite directions', () => {
    const neighbors = graphNeighbors('csrf', LESSON_GRAPH)
    expect(neighbors.prerequisite).toEqual(['cookie-attributes'])
    expect(graphNeighbors('cookie-attributes', LESSON_GRAPH).advanced).toContain('csrf')
    // session-fixation も csrf を前提にしている。
    expect(neighbors.advanced).toEqual(['session-fixation'])
  })

  it('links lessons that appear in the same practice chain as defense relations', () => {
    const neighbors = graphNeighbors('ssrf', LESSON_GRAPH)
    expect(neighbors.defense).toContain('defense-in-depth')
    const idor = graphNeighbors('session-idor', LESSON_GRAPH)
    expect(idor.defense).toContain('defense-in-depth')
    expect(idor.defense).toContain('error-information-leak')
  })

  it('orders transitive prerequisites before the target lesson', () => {
    expect(recommendedOrder('csrf')).toEqual(['cookie-attributes', 'csrf'])
    expect(recommendedOrder('oauth-pkce')).toEqual([
      'http-tls',
      'crypto-signature-hash',
      'jwt',
      'open-redirect',
      'oauth-pkce',
    ])
    expect(recommendedOrder('xss')).toEqual(['xss'])
  })

  it('does not loop forever when prerequisite data has a cycle', () => {
    expect(recommendedOrder('a', { a: ['b'], b: ['a'] })).toEqual(['b', 'a'])
  })

  it('produces the same graph for Japanese and English lesson data', () => {
    const enLessons = LESSONS.map((lesson) => {
      const en = getLessonEn(lesson.slug) ?? lesson
      return { slug: en.slug, related: en.related }
    })
    const enGraph = buildLessonGraph({
      lessons: enLessons,
      prerequisites: PREREQUISITES,
      chains: LESSON_GRAPH.edges
        .filter((edge) => edge.kind === 'defense')
        .map((edge) => ({ lessons: [edge.from, edge.to] })),
    })
    expect(enGraph.nodes).toEqual(LESSON_GRAPH.nodes)
    expect(enGraph.edges).toEqual(LESSON_GRAPH.edges)
  })
})
