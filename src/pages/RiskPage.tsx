import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  LEVEL_META,
  STANDARD_MITIGATION_NOTE,
  type Exposure,
  type RiskAnswers,
  type RiskTopicId,
} from '../lib/risk';
import { NoteList, Segmented, Verdict } from '../components/controls';

const TOPIC_SHORT: Record<RiskTopicId, string> = {
  'cookie-flags': 'Cookie',
  csrf: 'CSRF',
  cors: 'CORS',
  hsts: 'HSTS',
  csp: 'CSP',
  idor: 'IDOR',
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
  const [topicId, setTopicId] = useState<RiskTopicId>('cookie-flags');
  const [answersByTopic, setAnswersByTopic] = useState<Partial<Record<RiskTopicId, RiskAnswers>>>({});

  const topic = useMemo(() => RISK_TOPICS.find((item) => item.id === topicId) ?? RISK_TOPICS[0], [topicId]);
  const answers = answersByTopic[topicId] ?? {};
  const assessment = topic.decide(answers);
  const meta = LEVEL_META[assessment.level];

  function setAnswer(questionId: string, value: string) {
    setAnswersByTopic((previous) => ({
      ...previous,
      [topicId]: { ...(previous[topicId] ?? {}), [questionId]: value },
    }));
  }

  function reset() {
    setAnswersByTopic((previous) => ({ ...previous, [topicId]: {} }));
  }

  return (
    <div className="risk">
      <header className="risk__head">
        <p className="eyebrow">RISK / 構成からの判定</p>
        <h1 className="risk__title">この構成で、まず何を直すか。</h1>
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
        {RISK_TOPICS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === topicId}
            className={`chip${item.id === topicId ? ' is-active' : ''}`}
            onClick={() => setTopicId(item.id)}
          >
            {TOPIC_SHORT[item.id]}
          </button>
        ))}
      </div>

      <section className="risk__topic" aria-labelledby="risk-topic-title">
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

        <div className="risk__questions">
          {topic.questions.map((question) => (
            <div key={question.id} className="risk__question">
              <Segmented
                label={question.label}
                compact
                value={(answers[question.id] as string) ?? 'unknown'}
                options={question.kind === 'exposure' ? EXPOSURE_OPTIONS : BOOLEAN_OPTIONS}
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

        <div className="risk__result" aria-live="polite">
          <Verdict tone={meta.tone} title={`${meta.label} — ${assessment.title}`}>
            <p>{assessment.residualRisk}</p>
          </Verdict>

          <div className="risk__grid">
            <NoteList label="判定の理由" items={assessment.reasons} />
            <NoteList label="前提" items={assessment.assumptions} />
            <NoteList label="次に確認すること" items={assessment.nextChecks} />
            <NoteList label="推奨する対策" items={assessment.mitigations} />
          </div>

          <p className="risk__basis">{assessment.basis}</p>
          <p className="risk__basis">{STANDARD_MITIGATION_NOTE}</p>
        </div>
      </section>
    </div>
  );
}
