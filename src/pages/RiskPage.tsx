import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  LEVEL_META,
  MITIGATION_PRINCIPLE,
  MITIGATION_PRINCIPLE_EN,
  STANDARD_MITIGATION_NOTE,
  STANDARD_MITIGATION_NOTE_EN,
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
const BOOLEAN_OPTIONS_EN = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unknown', label: 'Unknown' },
];

const EXPOSURE_OPTIONS_EN: { value: Exposure; label: string }[] = [
  { value: 'internet', label: 'Internet' },
  { value: 'intranet', label: 'Intranet' },
  { value: 'local', label: 'Local only' },
  { value: 'unknown', label: 'Unknown' },
];

const TOPIC_SHORT_EN: Record<RiskTopicId, string> = {
  'cookie-flags': 'Cookie',
  csrf: 'CSRF',
  cors: 'CORS',
  hsts: 'HSTS',
  csp: 'CSP',
  idor: 'IDOR',
  'sql-injection': 'SQLi',
  traversal: 'Traversal',
  command: 'Command',
  'error-leak': 'Error leak',
  'session-fixation': 'Session fixation',
  'open-redirect': 'Open redirect',
};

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
  const assessment = topic.decide(answers, lang);
  const meta = LEVEL_META[assessment.level];
  const levelText = lang === 'en' ? meta.labelEn : meta.label;
  const questions = lang === 'en' ? topic.questionsEn ?? topic.questions : topic.questions;
  const boolOptions = lang === 'en' ? BOOLEAN_OPTIONS_EN : BOOLEAN_OPTIONS;
  const exposureOptions = lang === 'en' ? EXPOSURE_OPTIONS_EN : EXPOSURE_OPTIONS;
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
        <h1 className="risk__title">{lang === 'en' ? (<>What should this design fix<br className="title-break" /> first?</>) : (<>この構成で、<br className="title-break" />まず何を直すか。</>)}</h1>
        <p className="risk__lead">{lang === 'en' ? 'Answer the exposure, authentication, data sensitivity and existing controls, and this screen ranks what to fix first from the conditions and the residual risk. It is a rule-based learning aid, not a formal risk score.' : '公開範囲・認証方式・データの機密性・既存の対策を答えると、成立条件と残存リスクから対応の優先度を整理します。判定はルールベースの簡易評価で、正式なリスクスコアではありません。'}</p>
        <p className="risk__note">{lang === 'en' ? 'Even an intranet or a local-only service is evaluated as reachable through compromised devices, insiders or configuration changes. Unknown never lowers the risk; it is treated as pending confirmation.' : '公開範囲が「社内網」「ローカルのみ」でも、端末侵害・内部不正・設定変更からの到達を想定します。「不明」はリスクを下げる根拠にせず、確認待ちとして扱います。'}</p>
      </header>

      <div className="chips" role="tablist" aria-label={lang === 'en' ? 'Topics to assess' : '判定するテーマ'}>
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
              {(lang === 'en' ? TOPIC_SHORT_EN : TOPIC_SHORT)[item.id]}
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
              {lang === 'en' ? topic.titleEn ?? topic.title : topic.title}
            </h2>
            <p className="risk__topic-sub">{lang === 'en' ? topic.subtitleEn ?? topic.subtitle : topic.subtitle}</p>
          </div>
          <NewTabLink className="btn btn--ghost" to={`/lessons/${topic.lessonSlug}`}>
            {lang === 'en' ? 'Lesson' : '教材'}: {lang === 'en' ? topic.lessonTitleEn ?? topic.lessonTitle : topic.lessonTitle} <span aria-hidden="true">→</span>
          </NewTabLink>
        </div>

        <div className="risk__verdict" aria-live="polite">
<Verdict
  tone={meta.tone}
  title={`${levelText} — ${assessment.title}`}
  tag={lang === 'en' ? { ok: 'Safe', bad: 'Danger', warn: 'Caution', info: 'Info' }[meta.tone] : undefined}
>
            <p>{assessment.residualRisk}</p>
            {answeredCount === 0 ? (
              <p className="risk__verdict-hint">{lang === 'en' ? 'Answer the questions and this verdict updates as you go. Answers are never saved or sent.' : '質問に答えると、この判定がその場で更新されます。回答は保存・送信しません。'}</p>
            ) : null}
          </Verdict>
        </div>

        <div className="risk__questions">
          {questions.map((question) => (
            <div key={question.id} className="risk__question">
              <Segmented
                label={question.label}
                compact
                value={(answers[question.id] as string) ?? 'unknown'}
                options={
                  question.kind === 'choice'
                    ? (question.options ?? [])
                    : question.kind === 'exposure'
                      ? exposureOptions
                      : boolOptions
                }
                onChange={(value) => setAnswer(question.id, value)}
              />
              {question.hint ? <p className="field__hint">{question.hint}</p> : null}
            </div>
          ))}
        </div>

        <div className="risk__actions">
          <button type="button" className="btn btn--ghost" onClick={reset}>
{lang === 'en' ? 'Reset the answers for this topic' : 'このテーマの回答をリセット'}
          </button>
          <span className="risk__actions-note">{lang === 'en' ? 'Answers stay in your browser and are never saved or sent.' : '回答はブラウザ内だけで扱い、保存・送信しません。'}</span>
        </div>

        {Object.keys(answersByTopic).length > 0 ? (
          <div className="risk__export">
            <h3 className="risk__details-title">{lang === 'en' ? 'Export your answers' : '回答の持ち出し'}</h3>
            <p className="field__hint">{lang === 'en' ? 'Exports every topic that has answers. The file is built in your browser and never sent, and it states that this is not a formal assessment.' : '回答のあるテーマをまとめて出力します。内容はブラウザ内で組み立て、送信しません。正式な診断結果ではない旨もあわせて出力します。'}</p>

            <div className="risk__export-actions">
              <button type="button" className="btn btn--ghost" onClick={() => copyExport('md')}>
                {copiedFormat === 'md' ? (lang === 'en' ? 'Copied' : 'コピーしました') : lang === 'en' ? 'Copy Markdown' : 'Markdown をコピー'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => copyExport('json')}>
                {copiedFormat === 'json' ? (lang === 'en' ? 'Copied' : 'コピーしました') : lang === 'en' ? 'Copy JSON' : 'JSON をコピー'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={downloadExport}>
                {lang === 'en' ? 'Download JSON' : 'JSON をダウンロード'}
              </button>
            </div>
          </div>
        ) : null}

        <div className="risk__details">
          <h3 className="risk__details-title">{lang === 'en' ? 'What the verdict is based on' : '判定の内訳'}</h3>
          <div className="risk__grid">
            <NoteList label={lang === 'en' ? 'Why' : '判定の理由'} items={assessment.reasons} />
            <NoteList label={lang === 'en' ? 'Assumptions' : '前提'} items={assessment.assumptions} />
            <NoteList label={lang === 'en' ? 'Check next' : '次に確認すること'} items={assessment.nextChecks} />
            <NoteList label={lang === 'en' ? 'Recommended mitigations' : '推奨する対策'} items={assessment.mitigations} />
          </div>

          <p className="risk__basis">{assessment.basis}</p>
          <p className="risk__basis">{lang === 'en' ? MITIGATION_PRINCIPLE_EN : MITIGATION_PRINCIPLE}</p>
          <p className="risk__basis">{lang === 'en' ? STANDARD_MITIGATION_NOTE_EN : STANDARD_MITIGATION_NOTE}</p>
        </div>
      </section>
    </div>
  );
}


