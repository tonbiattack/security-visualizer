import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  LEVEL_META,
  MITIGATION_PRINCIPLE,
  STANDARD_MITIGATION_NOTE,
  type Exposure,
  type RiskAnswers,
  type RiskTopicId,
} from '../lib/risk';
import { NoteList, Segmented, Verdict } from '../components/controls';
import { createRiskExport, riskExportToJson, riskExportToMarkdown } from '../lib/riskExport';
import { useShell } from '../lib/lang';

const TOPIC_SHORT: Record<RiskTopicId, string> = {
  'cookie-flags': 'Cookie',
  csrf: 'CSRF',
  cors: 'CORS',
  hsts: 'HSTS',
  csp: 'CSP',
  idor: 'IDOR',
  'sql-injection': 'SQLi',
  traversal: 'パス',
  command: 'コマンド',
  'error-leak': 'エラー',
  'session-fixation': '固定',
  'open-redirect': 'リダイレクト',
};

const BOOLEAN_OPTIONS = [
  { value: 'yes', label: 'はい' },
  { value: 'no', label: 'いいえ' },
  { value: 'unknown', label: '不明' },
];

const EXPOSURE_OPTIONS: { value: Exposure; label: string }[] = [
  { value: 'internet', label: 'インターネット' },
  { value: 'intranet', label: '社内網' },
  { value: 'local', label: 'ローカルのみ' },
  { value: 'unknown', label: '不明' },
];

export function RiskPage() {
  const { lang } = useShell();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTopic = searchParams.get('topic');
  const [topicId, setTopicId] = useState<RiskTopicId>(() =>
    RISK_TOPICS.some((item) => item.id === requestedTopic) ? (requestedTopic as RiskTopicId) : 'cookie-flags',
  );
  const [answersByTopic, setAnswersByTopic] = useState<Partial<Record<RiskTopicId, RiskAnswers>>>({});
  const [copiedFormat, setCopiedFormat] = useState<'md' | 'json' | null>(null);

  useEffect(() => {
    if (
      requestedTopic &&
      requestedTopic !== topicId &&
      RISK_TOPICS.some((item) => item.id === requestedTopic)
    ) {
      setTopicId(requestedTopic as RiskTopicId);
    }
  }, [requestedTopic, topicId]);

  function selectTopic(id: RiskTopicId) {
    setTopicId(id);
    const next = new URLSearchParams(searchParams);
    next.set('topic', id);
    setSearchParams(next, { replace: true });
  }

  const topic = useMemo(() => RISK_TOPICS.find((item) => item.id === topicId) ?? RISK_TOPICS[0], [topicId]);
  const answers = answersByTopic[topicId] ?? {};
  const assessment = topic.decide(answers);
  const meta = LEVEL_META[assessment.level];
  const answeredCount = Object.values(answers).filter(Boolean).length;

  function setAnswer(questionId: string, value: string) {
    setAnswersByTopic((previous) => ({
      ...previous,
      [topicId]: { ...(previous[topicId] ?? {}), [questionId]: value },
    }));
  }

  function reset() {
    setAnswersByTopic((previous) => ({ ...previous, [topicId]: {} }));
  }

  function copyExport(format: 'md' | 'json') {
    const data = createRiskExport(answersByTopic, new Date(), lang);
    const text = format === 'md' ? riskExportToMarkdown(data) : riskExportToJson(data);
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedFormat(format);
        window.setTimeout(() => setCopiedFormat(null), 2400);
      })
      .catch(() => setCopiedFormat(null));
  }

  function downloadExport() {
    const data = createRiskExport(answersByTopic, new Date(), lang);
    const blob = new Blob([riskExportToJson(data)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'risk-assessment.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function moveTopicFocus(from: RiskTopicId, delta: number) {
    const index = RISK_TOPICS.findIndex((item) => item.id === from);
    const next = RISK_TOPICS[(index + delta + RISK_TOPICS.length) % RISK_TOPICS.length];
    selectTopic(next.id);
    document.getElementById(`risk-tab-${next.id}`)?.focus();
  }

  return (
    <div className="risk">
      <header className="risk__head">
        <h1 className="risk__title">この構成で、<br className="title-break" />まず何を直すか。</h1>
        <p className="risk__lead">
          公開範囲・認証方式・データの機密性・既存の対策を答えると、成立条件と残存リスクから
          対応の優先度を整理します。判定はルールベースの簡易評価で、正式なリスクスコアではありません。
        </p>
        <p className="risk__note">
          公開範囲が「社内網」「ローカルのみ」でも、端末侵害・内部不正・設定変更からの到達を想定します。
          「不明」はリスクを下げる根拠にせず、確認待ちとして扱います。
        </p>
      </header>

      <div className="chips" role="tablist" aria-label="判定するテーマ">
        {RISK_TOPICS.map((item) => {
          const selected = item.id === topicId;
          return (
            <button
              key={item.id}
              id={`risk-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`risk-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              className={`chip${selected ? ' is-active' : ''}`}
              onClick={() => selectTopic(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') {
                  event.preventDefault();
                  moveTopicFocus(item.id, 1);
                } else if (event.key === 'ArrowLeft') {
                  event.preventDefault();
                  moveTopicFocus(item.id, -1);
                } else if (event.key === 'Home') {
                  event.preventDefault();
                  moveTopicFocus(item.id, -RISK_TOPICS.findIndex((topic) => topic.id === item.id));
                }
              }}
            >
              {TOPIC_SHORT[item.id]}
            </button>
          );
        })}
      </div>

      <section
        className="risk__topic"
        id={`risk-panel-${topicId}`}
        role="tabpanel"
        aria-labelledby={`risk-tab-${topicId}`}
        tabIndex={0}
      >
        <div className="risk__topic-head">
          <div>
            <h2 id="risk-topic-title" className="risk__topic-title">
              {topic.title}
            </h2>
            <p className="risk__topic-sub">{topic.subtitle}</p>
          </div>
          <Link className="btn btn--ghost" to={`/lessons/${topic.lessonSlug}`}>
            教材: {topic.lessonTitle} <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="risk__verdict" aria-live="polite">
          <Verdict tone={meta.tone} title={`${meta.label} — ${assessment.title}`}>
            <p>{assessment.residualRisk}</p>
            {answeredCount === 0 ? (
              <p className="risk__verdict-hint">
                質問に答えると、この判定がその場で更新されます。回答は保存・送信しません。
              </p>
            ) : null}
          </Verdict>
        </div>

        <div className="risk__questions">
          {topic.questions.map((question) => (
            <div key={question.id} className="risk__question">
              <Segmented
                label={question.label}
                compact
                value={(answers[question.id] as string) ?? 'unknown'}
                options={
                  question.kind === 'choice'
                    ? (question.options ?? [])
                    : question.kind === 'exposure'
                      ? EXPOSURE_OPTIONS
                      : BOOLEAN_OPTIONS
                }
                onChange={(value) => setAnswer(question.id, value)}
              />
              {question.hint ? <p className="field__hint">{question.hint}</p> : null}
            </div>
          ))}
        </div>

        <div className="risk__actions">
          <button type="button" className="btn btn--ghost" onClick={reset}>
            このテーマの回答をリセット
          </button>
          <span className="risk__actions-note">回答はブラウザ内だけで扱い、保存・送信しません。</span>
        </div>

        {Object.keys(answersByTopic).length > 0 ? (
          <div className="risk__export">
            <h3 className="risk__details-title">回答の持ち出し</h3>
            <p className="field__hint">
              回答のあるテーマをまとめて出力します。内容はブラウザ内で組み立て、送信しません。
              正式な診断結果ではない旨もあわせて出力します。
            </p>
            <div className="risk__export-actions">
              <button type="button" className="btn btn--ghost" onClick={() => copyExport('md')}>
                {copiedFormat === 'md' ? 'コピーしました' : 'Markdown をコピー'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => copyExport('json')}>
                {copiedFormat === 'json' ? 'コピーしました' : 'JSON をコピー'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={downloadExport}>
                JSON をダウンロード
              </button>
            </div>
          </div>
        ) : null}

        <div className="risk__details">
          <h3 className="risk__details-title">判定の内訳</h3>
          <div className="risk__grid">
            <NoteList label="判定の理由" items={assessment.reasons} />
            <NoteList label="前提" items={assessment.assumptions} />
            <NoteList label="次に確認すること" items={assessment.nextChecks} />
            <NoteList label="推奨する対策" items={assessment.mitigations} />
          </div>

          <p className="risk__basis">{assessment.basis}</p>
          <p className="risk__basis">{MITIGATION_PRINCIPLE}</p>
          <p className="risk__basis">{STANDARD_MITIGATION_NOTE}</p>
        </div>
      </section>
    </div>
  );
}


