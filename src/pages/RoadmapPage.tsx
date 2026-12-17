import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { DIFFICULTY_LABEL, lessonDifficulty } from '../data/lessonLevels';
import { LESSONS, getLesson } from '../data/lessons';
import { lessonEn } from '../data/lessonsI18n';
import {
  ROUTE_LEVEL_LABEL,
  ROADMAP_ROUTES,
  isRoleRoute,
  prerequisitesOf,
  routeById,
} from '../data/roadmap';
import { useShell } from '../lib/lang';
import {
  PROGRESS_STATUSES,
  clearProgress,
  probeStorage,
  setStatus,
  useProgress,
} from '../lib/progress';
import type { LessonStatus } from '../lib/progress';

const STATUS_LABEL: Record<LessonStatus, { ja: string; en: string }> = {
  unstarted: { ja: '未着手', en: 'Not started' },
  learning: { ja: '学習中', en: 'Learning' },
  done: { ja: '完了', en: 'Done' },
};

export function RoadmapPage() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [params, setParams] = useSearchParams();
  const route = routeById(params.get('route'));
  const progress = useProgress();
  const [canStore] = useState(() => probeStorage());
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  function announce(message: string) {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3000);
  }

  const steps = useMemo(
    () => route.steps.map((slug) => getLesson(slug)).filter((lesson) => lesson !== undefined),
    [route],
  );
  const advancedSteps = useMemo(
    () => (route.advanced ?? []).map((slug) => getLesson(slug)).filter((lesson) => lesson !== undefined),
    [route],
  );
  const roleRoute = isRoleRoute(route);
  const allSteps = roleRoute ? [...steps, ...advancedSteps] : steps;

  const done = LESSONS.filter((lesson) => progress[lesson.slug] === 'done').length;
  const learning = LESSONS.filter((lesson) => progress[lesson.slug] === 'learning').length;
  const routeDone = allSteps.filter((lesson) => progress[lesson.slug] === 'done').length;
  const totalMinutes = allSteps.reduce((sum, lesson) => sum + lesson.minutes, 0);

  function renderList(items: typeof steps, offset: number) {
    return (
      <ol className="roadmap-list">
        {items.map((lesson, index) => {
          const text = copy(lesson);
          const status = progress[lesson.slug] ?? 'unstarted';
          const level = lessonDifficulty(lesson);
          const prerequisites = prerequisitesOf(lesson.slug);
          return (
            <li key={lesson.slug} className="roadmap-item" data-status={status}>
              <span className="roadmap-item__no" aria-hidden="true">
                {String(index + 1 + offset).padStart(2, '0')}
              </span>
              <div className="roadmap-item__body">
                <div className="roadmap-item__head">
                  <NewTabLink className="roadmap-item__link" to={`/lessons/${lesson.slug}`}>
                    {text.title}
                  </NewTabLink>
                  <span className={`level level--${level}`}>{DIFFICULTY_LABEL[level][lang]}</span>
                </div>
                <p className="roadmap-item__summary">{text.summary}</p>
                {prerequisites.length > 0 ? (
                  <p className="roadmap-item__prereq">
                    <span>{en ? 'Easier after' : '先に読むと分かりやすい'}:</span>{' '}
                    {prerequisites.map((slug, i) => {
                      const prior = getLesson(slug);
                      if (!prior) return null;
                      const priorText = copy(prior);
                      return (
                        <span key={slug}>
                          {i > 0 ? ', ' : null}
                          <NewTabLink to={`/lessons/${slug}`}>{priorText.title}</NewTabLink>
                        </span>
                      );
                    })}
                  </p>
                ) : null}
                <div
                  className="status-group"
                  role="group"
                  aria-label={en ? `Progress for ${text.title}` : `${text.title} の進捗`}
                >
                  {PROGRESS_STATUSES.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`status-chip${status === value ? ' is-active' : ''}`}
                      aria-pressed={status === value}
                      onClick={() => {
                        setStatus(lesson.slug, value);
                        announce(
                          en
                            ? `${text.title}: ${STATUS_LABEL[value].en}`
                            : `${text.title}: ${STATUS_LABEL[value].ja}`,
                        );
                      }}
                    >
                      {STATUS_LABEL[value][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  function copy(lesson: (typeof steps)[number]) {
    const translated = en ? lessonEn(lesson.slug) : undefined;
    return {
      title: translated?.title ?? lesson.title,
      summary: translated?.summary ?? lesson.summary,
    };
  }

  function reset() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    clearProgress();
    setConfirming(false);
    announce(en ? 'Progress cleared.' : '進捗をリセットしました。');
  }

  return (
    <div className="roadmap">
      <header className="page-head">
        <p className="eyebrow">{en ? 'Learning path' : '学習の順番'}</p>
        <h1>{en ? 'Learning roadmap' : '学習ロードマップ'}</h1>
        <p className="page-head__lead">
          {en
            ? 'Pick a route and move at your own pace. None of the steps are required — prerequisites only mean “these make the next lesson easier.”'
            : '読み進める順の候補です。順番は強制ではありません。前提知識は「先に読むと分かりやすい」という意味で、飛ばしても読めます。'}
        </p>
      </header>

      <section className="roadmap-summary" aria-labelledby="roadmap-progress-title">
        <div className="roadmap-summary__head">
          <h2 id="roadmap-progress-title" className="roadmap-summary__title">
            {en ? 'Your progress' : '学習の進捗'}
          </h2>
          <p className="roadmap-summary__count">
            <strong>{done}</strong> / {LESSONS.length} {en ? 'done' : '完了'}
            {learning > 0 ? (
              <span className="roadmap-summary__learning">
                {' '}
                · {en ? `${learning} in progress` : `学習中 ${learning}`}
              </span>
            ) : null}
          </p>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={LESSONS.length}
          aria-valuenow={done}
          aria-label={en ? `Lessons completed: ${done} of ${LESSONS.length}` : `完了した教材: ${LESSONS.length} 中 ${done}`}
        >
          <span className="progress__fill" style={{ width: `${(done / LESSONS.length) * 100}%` }} />
        </div>
        <p className="roadmap-summary__route">
          {en ? 'This route' : 'このルート'}: <strong>{routeDone}</strong> / {allSteps.length} {en ? 'done' : '完了'} ·{' '}
          {en ? `about ${totalMinutes} min` : `約 ${totalMinutes} 分`}
        </p>
        {!canStore ? (
          <p className="roadmap-summary__note">
            {en
              ? 'This browser blocks local storage, so progress is kept only on this page and disappears when you close it.'
              : 'このブラウザでは保存領域が使えないため、進捗はこの画面を開いている間だけ保持され、閉じると消えます。'}
          </p>
        ) : null}
        <div className="roadmap-summary__actions">
          <button
            type="button"
            className={`btn${confirming ? ' btn--danger' : ''}`}
            onClick={reset}
            onBlur={() => setConfirming(false)}
          >
            {confirming
              ? en
                ? 'Click again to clear'
                : 'もう一度押すとリセット'
              : en
                ? 'Reset progress'
                : '進捗をリセット'}
          </button>
          <span className="visually-hidden" role="status">
            {notice}
          </span>
        </div>
      </section>

      <div className="chips roadmap-routes" role="group" aria-label={en ? 'Routes' : 'ルート'}>
        {ROADMAP_ROUTES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip${item.id === route.id ? ' is-active' : ''}`}
            aria-pressed={item.id === route.id}
            onClick={() => {
              setParams(item.id === 'basics' ? new URLSearchParams() : new URLSearchParams({ route: item.id }), {
                replace: true,
              });
            }}
          >
            {item.title[lang]}
          </button>
        ))}
      </div>

      <section className="roadmap-route" aria-labelledby="roadmap-route-title">
        <div className="roadmap-route__head">
          <h2 id="roadmap-route-title">{route.title[lang]}</h2>
          <p className="roadmap-route__meta">
            {ROUTE_LEVEL_LABEL[route.level][lang]} ·{' '}
            {roleRoute
              ? en
                ? `${steps.length} required · ${advancedSteps.length} advanced · about ${totalMinutes} min`
                : `必須 ${steps.length} · 発展 ${advancedSteps.length} · 約 ${totalMinutes} 分`
              : en
                ? `${steps.length} lessons`
                : `${steps.length} 教材`}
          </p>
        </div>
        <p className="roadmap-route__summary">{route.summary[lang]}</p>
        {roleRoute ? (
          <p className="roadmap-route__summary roadmap-route__disclaimer">
            {en
              ? 'These suggested routes do not guarantee qualifications or job competence. They are a reading order, not a certification map.'
              : '推奨ルートは資格・職務能力を保証するものではありません。読む順の候補であり、資格の対応表ではありません。'}
          </p>
        ) : null}

        {roleRoute ? (
          <h3 className="roadmap-group-title">{en ? 'Required' : '必須'}</h3>
        ) : null}
        {renderList(steps, 0)}
        {advancedSteps.length > 0 ? (
          <>
            <h3 className="roadmap-group-title">{en ? 'Advanced' : '発展'}</h3>
            {renderList(advancedSteps, steps.length)}
          </>
        ) : null}
        {route.links && route.links.length > 0 ? (
          <nav className="roadmap-links" aria-label={en ? 'Related practice tools' : '関連する実務ツール'}>
            {route.links.map((link) => (
              <NewTabLink key={link.to} className="chip" to={link.to}>
                {link.label[lang]}
              </NewTabLink>
            ))}
          </nav>
        ) : null}
      </section>

      <p className="roadmap-foot">
        {en
          ? 'Progress is stored only in this browser and is shared by the same lesson across every route. It is separate from quiz history.'
          : '進捗はこのブラウザ内にだけ保存され、どのルートでも同じ教材の進捗として共有されます。クイズの履歴とは別に管理されます。'}
      </p>
      <p className="note">
        <NewTabLink to="/syllabus">
          {en
            ? 'See how the lessons map to the Information Security Specialist Examination syllabus'
            : '情報処理安全確保支援士試験のシラバスとの対応を見る'}
        </NewTabLink>
      </p>
    </div>
  );
}
