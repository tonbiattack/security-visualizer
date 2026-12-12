import { useEffect, useRef, useState } from 'react';
import { FLOW_SPEEDS, setFlowSpeed, useFlowSpeed } from '../lib/flowSpeed';
import { useShell } from '../lib/lang';
import type { Actor, LessonStep } from '../types';

interface Node {
  label: string;
  sub: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: 'normal' | 'attacker';
}

const NODES: Record<Actor, Node> = {
  user: { label: '利用者', sub: '操作', x: 72, y: 88, width: 92, height: 52, tone: 'normal' },
  client: { label: 'ブラウザ', sub: 'JavaScript', x: 236, y: 88, width: 108, height: 52, tone: 'normal' },
  network: { label: 'ネットワーク', sub: '経路', x: 424, y: 88, width: 116, height: 52, tone: 'normal' },
  server: { label: 'サーバー', sub: '処理・保存', x: 618, y: 88, width: 108, height: 52, tone: 'normal' },
  attacker: { label: '攻撃者', sub: '盗聴・改ざん', x: 424, y: 210, width: 116, height: 46, tone: 'attacker' },
};

const NODES_EN: Record<Actor, Node> = {
  user: { label: 'User', sub: 'Actions', x: 72, y: 88, width: 92, height: 52, tone: 'normal' },
  client: { label: 'Browser', sub: 'JavaScript', x: 236, y: 88, width: 108, height: 52, tone: 'normal' },
  network: { label: 'Network', sub: 'Path', x: 424, y: 88, width: 116, height: 52, tone: 'normal' },
  server: { label: 'Server', sub: 'Process and store', x: 618, y: 88, width: 108, height: 52, tone: 'normal' },
  attacker: { label: 'Attacker', sub: 'Eavesdrop, tamper', x: 424, y: 210, width: 116, height: 46, tone: 'attacker' },
};

const ORDER: Actor[] = ['user', 'client', 'network', 'server', 'attacker'];

function edges(): { from: Actor; to: Actor; dashed: boolean }[] {
  return [
    { from: 'user', to: 'client', dashed: false },
    { from: 'client', to: 'network', dashed: false },
    { from: 'network', to: 'server', dashed: false },
    { from: 'network', to: 'attacker', dashed: true },
  ];
}

export interface FlowDiagramProps {
  steps: LessonStep[];
  caption?: string;
  /** 自動再生を始めるか。既定は false。 */
  autoPlay?: boolean;
}

/** 同一ページに複数の図解がある場合、最後に触れたものだけが ←→ に反応する。 */
let activeDiagram: object | null = null;

export function FlowDiagram({ steps, caption, autoPlay = false }: FlowDiagramProps) {
  const { lang } = useShell();
  const isEn = lang === 'en';
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const speed = useFlowSpeed();
  const nodes = isEn ? NODES_EN : NODES;
  const t = isEn
    ? { play: 'Play', pause: 'Pause', replay: 'Replay', prev: 'Previous step', next: 'Next step', reset: 'Reset', speed: 'Speed', hint: '← → to move steps', danger: 'Danger', diagram: 'Diagram: use the left and right arrow keys to move between steps' }
    : { play: '再生', pause: '一時停止', replay: '最初から再生', prev: '前の手順', next: '次の手順', reset: 'リセット', speed: '再生速度', hint: '← → で手順を移動', danger: '危険', diagram: '図解: ← → キーで手順を移動できます' };
  const idRef = useRef({});
  const active = steps[index];
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(
      () => {
        setIndex((i) => Math.min(i + 1, steps.length - 1));
      },
      1800 / speed,
    );
    return () => window.clearInterval(id);
  }, [playing, steps.length, speed]);

  useEffect(() => {
    if (playing && index === last) setPlaying(false);
  }, [playing, index, last]);

  useEffect(() => {
    if (!activeDiagram) activeDiagram = idRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeDiagram !== idRef.current) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest('input, textarea, select, [contenteditable="true"]') ||
        target?.isContentEditable
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPlaying(false);
        setIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPlaying(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (activeDiagram === idRef.current) activeDiagram = null;
    };
  }, [steps.length]);

  const from = nodes[active.from];
  const to = active.to ? nodes[active.to] : null;
  const tone = active.tone === 'bad' ? 'bad' : 'ok';
  const packet = to
    ? { x: to.x, y: to.y, label: `${from.label} → ${to.label}` }
    : { x: from.x, y: from.y, label: `${from.label} 内の処理` };

  return (
    <figure
      className="flow"
      tabIndex={0}
      aria-label={t.diagram}
      onFocus={() => {
        activeDiagram = idRef.current;
      }}
      onPointerEnter={() => {
        activeDiagram = idRef.current;
      }}
    >
      <div className="flow__canvas">
        <svg
          viewBox="0 0 700 260"
          role="img"
          aria-label={`図解: ${active.label}。${active.detail}`}
          className="flow__svg"
        >
          <defs>
            <marker id="flow-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L8 4 L0 8 z" className="flow__arrowhead" />
            </marker>
            <marker id="flow-arrow-bad" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L8 4 L0 8 z" className="flow__arrowhead flow__arrowhead--bad" />
            </marker>
          </defs>

          {edges().map((edge) => {
            const a = nodes[edge.from];
            const b = nodes[edge.to];
            const vertical = a.x === b.x;
            const x1 = vertical ? a.x : a.x + a.width / 2;
            const y1 = vertical ? a.y + a.height / 2 : a.y;
            const x2 = vertical ? b.x : b.x - b.width / 2;
            const y2 = vertical ? b.y - b.height / 2 : b.y;
            const isActive =
              (active.from === edge.from && active.to === edge.to) ||
              (active.from === edge.to && active.to === edge.from);
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={[
                  'flow__edge',
                  edge.dashed ? 'flow__edge--dashed' : '',
                  isActive ? 'is-active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                markerEnd={edge.dashed ? 'url(#flow-arrow-bad)' : 'url(#flow-arrow)'}
              />
            );
          })}

          {ORDER.map((actor) => {
            const node = nodes[actor];
            return (
              <g key={actor} className={`flow__node flow__node--${node.tone}`}>
                <rect
                  x={node.x - node.width / 2}
                  y={node.y - node.height / 2}
                  width={node.width}
                  height={node.height}
                  rx="4"
                />
                <text x={node.x} y={node.y - 2} textAnchor="middle" className="flow__node-label">
                  {node.label}
                </text>
                <text x={node.x} y={node.y + 15} textAnchor="middle" className="flow__node-sub">
                  {node.sub}
                </text>
              </g>
            );
          })}

          <g className={`flow__packet flow__packet--${tone}`} aria-hidden="true">
            <circle r="14" className="flow__packet-halo" style={{ cx: packet.x, cy: packet.y }} />
            <circle r="5.5" className="flow__packet-dot" style={{ cx: packet.x, cy: packet.y }} />
          </g>
        </svg>
        <p className="flow__packet-label" aria-live="polite">
          <span className="flow__packet-label-eyebrow">STEP {index + 1}</span>
          {packet.label}
        </p>
      </div>

      <div className="flow__controls">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            if (index === last) setIndex(0);
            setPlaying((p) => !p);
          }}
          aria-pressed={playing}
        >
          {playing ? t.pause : index === last ? t.replay : t.play}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setIndex((i) => Math.max(0, i - 1));
          }}
          disabled={index === 0}
        >
          {t.prev}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setIndex((i) => Math.min(last, i + 1));
          }}
          disabled={index === last}
        >
          {t.next}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setPlaying(false);
            setIndex(0);
          }}
        >
          {t.reset}
        </button>
        <label className="flow__speed">
          <span className="flow__speed-label">{t.speed}</span>
          <select
            value={speed}
            onChange={(event) => setFlowSpeed(Number(event.target.value) as (typeof FLOW_SPEEDS)[number])}
            aria-label={t.speed}
          >
            {FLOW_SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>
        <span className="flow__hint" aria-hidden="true">
          {t.hint}
        </span>
        <span className="flow__progress" aria-hidden="true">
          {index + 1} / {steps.length}
        </span>
        <div className="flow__bar" aria-hidden="true">
          <span style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
        </div>
      </div>

      <ol className="flow__steps">
        {steps.map((step, i) => (
          <li key={`${step.label}-${i}`}>
            <button
              type="button"
              className={i === index ? 'is-current' : undefined}
              onClick={() => {
                setPlaying(false);
                setIndex(i);
              }}
              aria-current={i === index ? 'step' : undefined}
            >
              <span className="flow__step-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="flow__step-body">
                <span className="flow__step-label">
                  {step.tone === 'bad' ? <span className="flow__badge-bad">{t.danger}</span> : null}
                  {step.label}
                </span>
                <span className="flow__step-detail">{step.detail}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {caption ? <figcaption className="flow__caption">{caption}</figcaption> : null}
    </figure>
  );
}



