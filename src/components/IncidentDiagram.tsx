import { useId } from 'react';
import type { IncidentSource } from '../data/cases';
import {
  DIAGRAM_EVIDENCE_LABELS,
  DIAGRAM_EVIDENCE_ORDER,
  DIAGRAM_NODE_KIND_LABELS,
  type DiagramLink,
  type DiagramNode,
  type IncidentDiagram as IncidentDiagramData,
} from '../data/incidentDiagrams';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    legend: '凡例',
    boundary: '組織境界',
    impact: '影響範囲',
    unknown: '不明なこと',
    textVersion: 'テキスト版で読む',
    nodes: '構成要素',
    links: '関係',
    sourceRef: '出典',
    modelNote:
      'この図は公開資料に基づく実在事故の構成です。教材用の仮想モデルは含みません。',
  },
  en: {
    legend: 'Legend',
    boundary: 'Trust boundary',
    impact: 'Impact',
    unknown: 'Unknown',
    textVersion: 'Read as text',
    nodes: 'Components',
    links: 'Relationships',
    sourceRef: 'Source',
    modelNote:
      'This diagram shows a real incident based on published material. It does not include a teaching model.',
  },
};

interface Props {
  diagram: IncidentDiagramData;
  sources: IncidentSource[];
}

export function IncidentDiagram({ diagram, sources }: Props) {
  const { lang } = useShell();
  const t = TEXT[lang];
  const titleId = useId();
  const nodeById = new Map(diagram.nodes.map((node) => [node.id, node]));
  const sourceNumber = new Map(sources.map((source, index) => [source.url, index + 1]));

  const refs = (urls: string[]) =>
    urls.map((url) => {
      const number = sourceNumber.get(url);
      if (!number) return null;
      return (
        <a
          key={url}
          className="incident-diagram__ref"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t.sourceRef} ${number}`}
        >
          [{number}]
        </a>
      );
    });

  const renderLink = (link: DiagramLink, index: number) => {
    const from = nodeById.get(link.from);
    const to = nodeById.get(link.to);
    return (
      <li
        key={`${link.from}-${link.to}-${index}`}
        className={`incident-diagram__edge${link.boundary ? ' incident-diagram__edge--boundary' : ''}`}
      >
        <span className="incident-diagram__edge-path">
          {from?.label[lang]} <span aria-hidden="true">→</span> {to?.label[lang]}
        </span>
        <span className="incident-diagram__edge-label">{link.label[lang]}</span>
        <span className={`incident-diagram__badge incident-diagram__badge--${link.evidence}`}>
          {DIAGRAM_EVIDENCE_LABELS[link.evidence][lang]}
        </span>
        {link.boundary ? (
          <span className="incident-diagram__badge incident-diagram__badge--boundary">{t.boundary}</span>
        ) : null}
        {refs(link.sourceUrls)}
      </li>
    );
  };

  const linksWithin = (nodeIds: string[]) =>
    diagram.links.filter((link) => nodeIds.includes(link.from) && nodeIds.includes(link.to));

  const linksBetween = (fromIds: string[], toIds: string[]) =>
    diagram.links.filter((link) => fromIds.includes(link.from) && toIds.includes(link.to));

  return (
    <figure className="incident-diagram" aria-labelledby={titleId}>
      <figcaption id={titleId} className="incident-diagram__caption">
        <strong className="incident-diagram__title">{diagram.title[lang]}</strong>
        <span className="incident-diagram__summary">{diagram.summary[lang]}</span>
      </figcaption>

      <ol className="incident-diagram__layers">
        {diagram.layers.map((layer, index) => {
          const nodes = layer.nodeIds
            .map((id) => nodeById.get(id))
            .filter((node): node is DiagramNode => Boolean(node));
          const within = linksWithin(layer.nodeIds);
          const next = diagram.layers[index + 1];
          const between = next ? linksBetween(layer.nodeIds, next.nodeIds) : [];
          return (
            <li key={layer.id} className="incident-diagram__layer">
              <div className="incident-diagram__layer-head">
                <span className="incident-diagram__layer-no">{String(index + 1).padStart(2, '0')}</span>
                <span className="incident-diagram__layer-label">{layer.label[lang]}</span>
              </div>
              <ul className="incident-diagram__nodes">
                {nodes.map((node) => (
                  <li
                    key={node.id}
                    className={`incident-diagram__node incident-diagram__node--${node.kind} incident-diagram__node--${node.evidence}`}
                  >
                    <div className="incident-diagram__node-head">
                      <span className="incident-diagram__node-label">{node.label[lang]}</span>
                      <span className="incident-diagram__badges">
                        <span className="incident-diagram__badge incident-diagram__badge--kind">
                          {DIAGRAM_NODE_KIND_LABELS[node.kind][lang]}
                        </span>
                        <span className={`incident-diagram__badge incident-diagram__badge--${node.evidence}`}>
                          {DIAGRAM_EVIDENCE_LABELS[node.evidence][lang]}
                        </span>
                      </span>
                    </div>
                    <p className="incident-diagram__node-detail">
                      {node.detail[lang]}
                      {refs(node.sourceUrls)}
                    </p>
                  </li>
                ))}
              </ul>
              {within.length > 0 ? (
                <ul className="incident-diagram__edges incident-diagram__edges--within">
                  {within.map(renderLink)}
                </ul>
              ) : null}
              {next ? (
                <div className="incident-diagram__connector">
                  <span className="incident-diagram__arrow" aria-hidden="true">
                    ↓
                  </span>
                  <ul className="incident-diagram__edges">
                    {between.map(renderLink)}
                  </ul>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="incident-diagram__legend" role="group" aria-label={t.legend}>
        <span className="incident-diagram__legend-title">{t.legend}</span>
        {DIAGRAM_EVIDENCE_ORDER.map((evidence) => (
          <span key={evidence} className={`incident-diagram__badge incident-diagram__badge--${evidence}`}>
            {DIAGRAM_EVIDENCE_LABELS[evidence][lang]}
          </span>
        ))}
        <span className="incident-diagram__badge incident-diagram__badge--boundary">{t.boundary}</span>
      </div>
      <p className="incident-diagram__note">{t.modelNote}</p>

      <dl className="incident-diagram__facts">
        <div>
          <dt>{t.impact}</dt>
          <dd>{diagram.impact[lang]}</dd>
        </div>
        <div>
          <dt>{t.unknown}</dt>
          <dd>{diagram.unknown[lang]}</dd>
        </div>
      </dl>

      <details className="incident-diagram__text">
        <summary>{t.textVersion}</summary>
        <div className="incident-diagram__text-body">
          <p className="incident-diagram__text-heading">{t.nodes}</p>
          <ul>
            {diagram.nodes.map((node) => (
              <li key={node.id}>
                <strong>{node.label[lang]}</strong>（{DIAGRAM_NODE_KIND_LABELS[node.kind][lang]} /{' '}
                {DIAGRAM_EVIDENCE_LABELS[node.evidence][lang]}）: {node.detail[lang]} {refs(node.sourceUrls)}
              </li>
            ))}
          </ul>
          <p className="incident-diagram__text-heading">{t.links}</p>
          <ul>
            {diagram.links.map((link, index) => {
              const from = nodeById.get(link.from);
              const to = nodeById.get(link.to);
              return (
                <li key={`${link.from}-${link.to}-${index}`}>
                  {from?.label[lang]} → {to?.label[lang]}: {link.label[lang]}（
                  {DIAGRAM_EVIDENCE_LABELS[link.evidence][lang]}
                  {link.boundary ? ` / ${t.boundary}` : ''}） {refs(link.sourceUrls)}
                </li>
              );
            })}
          </ul>
        </div>
      </details>
    </figure>
  );
}
