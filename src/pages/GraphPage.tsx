import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { NewTabLink } from '../components/NewTabLink';
import { CATEGORIES } from '../data/categories'
import { LESSONS, getLesson } from '../data/lessons'
import { lessonEn } from '../data/lessonsI18n'
import {
  GRAPH_EDGE_LABEL,
  LESSON_GRAPH,
  graphNeighbors,
  recommendedOrder,
  type GraphEdgeKind,
} from '../data/lessonGraph'
import { HOME_TEXT } from '../lib/i18n'
import { useShell } from '../lib/lang'
import type { Category, Lesson } from '../types'

const TEXT = {
  ja: {
    eyebrow: '教材のつながり',
    title: '教材の関連図',
    lead: '教材どうしの前提知識・関連概念・発展教材・演習の連鎖を、選んだ教材を中心に表示します。前提は読む順を強制するものではなく、「先に読むと分かりやすい」という目安です。',
    controls: '絞り込みと教材の選択',
    filterLabel: 'カテゴリで絞り込み',
    all: 'すべて',
    selectLabel: '表示する教材',
    selectHint: '選択すると、その教材のつながりを表示します。',
    overview: '全体図',
    overviewNote: 'カテゴリ内の教材と、つながりの件数の一覧です。教材名を選ぶと近傍を表示します。',
    openLesson: '教材を読む',
    focusTitle: (title: string) => `${title} のつながり`,
    diagramLabel: (title: string) => `${title} を中心としたつながりの模式図。前提は左、発展は右、関連は上、演習の連鎖は下。`,
    neighbors: 'つながりの一覧',
    recommended: '推奨順序',
    current: 'この教材',
    none: 'なし',
    empty: 'このカテゴリに教材はありません。',
    legendLabel: '線の見方',
    counts: { prerequisite: '前提', advanced: '発展', related: '関連', defense: '対策' },
    note: '縁は教材データ・ロードマップ・演習シナリオから作っています。前提の循環や存在しない教材を指す関係はテストで検査しています。',
  },
  en: {
    eyebrow: 'How lessons connect',
    title: 'Lesson graph',
    lead: 'See prerequisites, related concepts, follow-on lessons and practice chains around the lesson you pick. Prerequisites are a reading guide, not a requirement.',
    controls: 'Filter and choose a lesson',
    filterLabel: 'Filter by category',
    all: 'All',
    selectLabel: 'Lesson to show',
    selectHint: 'Choose a lesson to show its connections.',
    overview: 'Overview',
    overviewNote: 'Lessons in the selected categories, with how many connections each has. Pick a title to centre the graph on it.',
    openLesson: 'Open the lesson',
    focusTitle: (title: string) => `Connections of ${title}`,
    diagramLabel: (title: string) =>
      `Schematic of the connections around ${title}: prerequisites on the left, follow-ons on the right, related above and practice chains below.`,
    neighbors: 'Connection list',
    recommended: 'Suggested order',
    current: 'This lesson',
    none: 'None',
    empty: 'No lessons in this category.',
    legendLabel: 'Line legend',
    counts: { prerequisite: 'Prereq', advanced: 'Next', related: 'Related', defense: 'Chain' },
    note: 'Edges are built from lesson data, the roadmap and practice scenarios. Tests check for prerequisite cycles and missing lesson ids.',
  },
} as const

const GROUP_ORDER: { kind: keyof ReturnType<typeof graphNeighbors>; edge: GraphEdgeKind }[] = [
  { kind: 'prerequisite', edge: 'prerequisite' },
  { kind: 'advanced', edge: 'prerequisite' },
  { kind: 'related', edge: 'related' },
  { kind: 'defense', edge: 'defense' },
]

type Lang = 'ja' | 'en'

function titleOf(lesson: Lesson, lang: Lang): string {
  if (lang === 'en') return lessonEn(lesson.slug)?.title ?? lesson.title
  return lesson.title
}

function normalizeCategory(value: string | null): Category['id'] | 'all' {
  if (!value) return 'all'
  return CATEGORIES.some((category) => category.id === value) ? (value as Category['id']) : 'all'
}

function graphHref(category: Category['id'] | 'all', lesson?: string): string {
  const params = new URLSearchParams()
  if (category !== 'all') params.set('category', category)
  if (lesson) params.set('lesson', lesson)
  const query = params.toString()
  return query ? `/graph?${query}` : '/graph'
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

export function GraphPage() {
  const { lang } = useShell()
  const text = TEXT[lang]
  const home = HOME_TEXT[lang]
  const [params, setParams] = useSearchParams()
  const category = normalizeCategory(params.get('category'))

  const filtered = useMemo(
    () => (category === 'all' ? LESSONS : LESSONS.filter((lesson) => lesson.category === category)),
    [category],
  )

  const requested = params.get('lesson')
  const selected = filtered.find((lesson) => lesson.slug === requested) ?? filtered[0]

  const neighbors = selected ? graphNeighbors(selected.slug, LESSON_GRAPH) : undefined
  const order = selected ? recommendedOrder(selected.slug) : []

  function chooseCategory(next: string) {
    const nextCategory = normalizeCategory(next)
    const first = nextCategory === 'all' ? LESSONS[0] : LESSONS.find((lesson) => lesson.category === nextCategory)
    const search = new URLSearchParams()
    if (nextCategory !== 'all') search.set('category', nextCategory)
    if (first) search.set('lesson', first.slug)
    setParams(search, { replace: true })
  }

  function chooseLesson(slug: string) {
    const search = new URLSearchParams()
    if (category !== 'all') search.set('category', category)
    search.set('lesson', slug)
    setParams(search)
  }

  function categoryLabel(id: Category['id']): string {
    return home.categories[id]?.label ?? id
  }

  const groupsForCategory = CATEGORIES.filter((entry) => category === 'all' || entry.id === category)

  function diagramPositions(): { x: number; y: number; slug: string; kind: GraphEdgeKind }[] {
    if (!neighbors) return []
    const positions: { x: number; y: number; slug: string; kind: GraphEdgeKind }[] = []
    const place = (slugs: string[], kind: GraphEdgeKind, side: 'left' | 'right' | 'top' | 'bottom') => {
      const count = slugs.length
      slugs.forEach((slug, index) => {
        const offset = index - (count - 1) / 2
        if (side === 'left' || side === 'right') {
          positions.push({
            slug,
            kind,
            x: side === 'left' ? 110 : 790,
            y: 220 + offset * Math.min(56, 300 / Math.max(count, 1)),
          })
        } else {
          positions.push({
            slug,
            kind,
            x: 450 + offset * Math.min(130, 700 / Math.max(count, 1)),
            y: side === 'top' ? 70 : 370,
          })
        }
      })
    }
    place(neighbors.prerequisite, 'prerequisite', 'left')
    place(neighbors.advanced, 'prerequisite', 'right')
    place(neighbors.related, 'related', 'top')
    place(neighbors.defense, 'defense', 'bottom')
    return positions
  }

  const diagram = diagramPositions()
  const centerTitle = selected ? titleOf(selected, lang) : ''

  return (
    <div className="graph">
      <header className="page-head">
        <p className="eyebrow">{text.eyebrow}</p>
        <h1>{text.title}</h1>
        <p className="page-head__lead">{text.lead}</p>
      </header>

      <section className="graph-controls" aria-label={text.controls}>
        <div className="chips" role="group" aria-label={text.filterLabel}>
          <button
            type="button"
            className={`chip${category === 'all' ? ' is-active' : ''}`}
            aria-pressed={category === 'all'}
            onClick={() => chooseCategory('all')}
          >
            {text.all}
          </button>
          {CATEGORIES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`chip${category === entry.id ? ' is-active' : ''}`}
              aria-pressed={category === entry.id}
              onClick={() => chooseCategory(entry.id)}
            >
              {categoryLabel(entry.id)}
            </button>
          ))}
        </div>
        <div className="field graph__select">
          <label htmlFor="graph-lesson">{text.selectLabel}</label>
          <select
            id="graph-lesson"
            value={selected?.slug ?? ''}
            onChange={(event) => chooseLesson(event.target.value)}
            aria-describedby="graph-lesson-hint"
          >
            {filtered.length === 0 ? <option value="">{text.empty}</option> : null}
            {groupsForCategory.map((entry) => {
              const inGroup = filtered.filter((lesson) => lesson.category === entry.id)
              if (inGroup.length === 0) return null
              return (
                <optgroup key={entry.id} label={categoryLabel(entry.id)}>
                  {inGroup.map((lesson) => (
                    <option key={lesson.slug} value={lesson.slug}>
                      {titleOf(lesson, lang)}
                    </option>
                  ))}
                </optgroup>
              )
            })}
          </select>
          <p id="graph-lesson-hint" className="field__hint">
            {text.selectHint}
          </p>
        </div>
      </section>

      <section className="graph-overview" aria-labelledby="graph-overview-title">
        <h2 id="graph-overview-title">{text.overview}</h2>
        <p className="graph-overview__note">{text.overviewNote}</p>
        {groupsForCategory.map((entry) => {
          const inGroup = filtered.filter((lesson) => lesson.category === entry.id)
          if (inGroup.length === 0) return null
          return (
            <div key={entry.id} className="graph-overview__group">
              <h3>
                {categoryLabel(entry.id)} <span className="graph-overview__count">({inGroup.length})</span>
              </h3>
              <ul className="graph-overview__list">
                {inGroup.map((lesson) => {
                  const n = graphNeighbors(lesson.slug, LESSON_GRAPH)
                  const isCurrent = lesson.slug === selected?.slug
                  return (
                    <li key={lesson.slug} className={`graph-overview__item${isCurrent ? ' is-current' : ''}`}>
                      <NewTabLink to={graphHref(category, lesson.slug)} aria-current={isCurrent ? 'true' : undefined}>
                        {titleOf(lesson, lang)}
                      </NewTabLink>
                      <span className="graph-overview__meta">
                        {text.counts.prerequisite} {n.prerequisite.length} · {text.counts.advanced}{' '}
                        {n.advanced.length} · {text.counts.related} {n.related.length} · {text.counts.defense}{' '}
                        {n.defense.length}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </section>

      {selected && neighbors ? (
        <section className="graph-focus" aria-labelledby="graph-focus-title">
          <div className="graph-focus__head">
            <h2 id="graph-focus-title">{text.focusTitle(centerTitle)}</h2>
            <NewTabLink className="graph-focus__open" to={`/lessons/${selected.slug}`}>
              {text.openLesson} →
            </NewTabLink>
          </div>

          <figure className="graph-diagram">
            <svg
              className="graph-diagram__svg"
              viewBox="0 0 900 440"
              role="img"
              aria-label={text.diagramLabel(centerTitle)}
            >
              {diagram.map((node) => (
                <line
                  key={`line-${node.kind}-${node.slug}`}
                  className={`graph-diagram__line graph-diagram__line--${node.kind}`}
                  x1={450}
                  y1={220}
                  x2={node.x}
                  y2={node.y}
                />
              ))}
              {diagram.map((node) => {
                const lesson = getLesson(node.slug)
                if (!lesson) return null
                const label = truncate(titleOf(lesson, lang), 15)
                return (
                  <g key={`node-${node.kind}-${node.slug}`} className={`graph-diagram__node graph-diagram__node--${node.kind}`}>
                    <rect x={node.x - 84} y={node.y - 17} width={168} height={34} rx={3} />
                    <text x={node.x} y={node.y + 4} textAnchor="middle">
                      {label}
                    </text>
                  </g>
                )
              })}
              <g className="graph-diagram__node graph-diagram__node--center">
                <rect x={450 - 100} y={220 - 20} width={200} height={40} rx={3} />
                <text x={450} y={220 + 5} textAnchor="middle">
                  {truncate(centerTitle, 20)}
                </text>
              </g>
            </svg>
            <figcaption className="graph-diagram__legend" aria-label={text.legendLabel}>
              <span className="graph-legend__item graph-legend__item--prerequisite">
                {GRAPH_EDGE_LABEL.prerequisite[lang]} / {text.counts.advanced}
              </span>
              <span className="graph-legend__item graph-legend__item--related">
                {GRAPH_EDGE_LABEL.related[lang]}
              </span>
              <span className="graph-legend__item graph-legend__item--defense">
                {GRAPH_EDGE_LABEL.defense[lang]}
              </span>
            </figcaption>
          </figure>

          <div className="graph-neighbors">
            {GROUP_ORDER.map(({ kind, edge }) => {
              const slugs = neighbors[kind]
              return (
                <div key={kind} className="graph-neighbors__group">
                  <h3>
                    {kind === 'advanced' ? (lang === 'en' ? 'Follow-on lessons' : '発展教材') : GRAPH_EDGE_LABEL[edge][lang]}{' '}
                    <span className="graph-neighbors__count">({slugs.length})</span>
                  </h3>
                  {slugs.length === 0 ? (
                    <p className="graph-neighbors__none">{text.none}</p>
                  ) : (
                    <ul>
                      {slugs.map((slug) => {
                        const lesson = getLesson(slug)
                        if (!lesson) return null
                        return (
                          <li key={slug}>
                            <NewTabLink to={`/lessons/${slug}`}>{titleOf(lesson, lang)}</NewTabLink>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}

            <div className="graph-neighbors__group graph-neighbors__group--order">
              <h3>{text.recommended}</h3>
              <ol className="graph-order">
                {order.map((slug) => {
                  const lesson = getLesson(slug)
                  if (!lesson) return null
                  const isCurrent = slug === selected.slug
                  return (
                    <li key={slug} className={isCurrent ? 'is-current' : undefined}>
                      <NewTabLink to={`/lessons/${slug}`} aria-current={isCurrent ? 'true' : undefined}>
                        {titleOf(lesson, lang)}
                      </NewTabLink>
                      {isCurrent ? <span className="graph-order__current">{text.current}</span> : null}
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>

          <p className="graph-foot">{text.note}</p>
        </section>
      ) : (
        <p className="graph-empty">{text.empty}</p>
      )}
    </div>
  )
}
