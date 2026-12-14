import { beginnerEntry } from '../data/beginner';
import { DIFFICULTY_LABEL, lessonDifficulty } from '../data/lessonLevels';
import { useShell } from '../lib/lang';
import type { Lesson } from '../types';

/**
 * 入門教材の冒頭に置く案内。
 * 難易度・ひとことの結論・先に知っておきたい用語を、本文より前に短く示す。
 */
export function BeginnerGuide({ lesson }: { lesson: Lesson }) {
  const { lang } = useShell();
  const level = lessonDifficulty(lesson);
  if (level !== 'intro') return null;
  const entry = beginnerEntry(lesson.slug);
  const en = lang === 'en';

  return (
    <aside className="beginner" aria-label={en ? 'Before you start' : '読み始める前に'}>
      <p className="beginner__level">
        <span className="beginner__level-label">{en ? 'Level' : '難易度'}</span>
        <span className={`level level--${level}`}>{DIFFICULTY_LABEL[level][lang]}</span>
        <span className="beginner__prereq">{en ? 'No prior knowledge needed' : '前提知識なしで読めます'}</span>
      </p>

      {entry ? (
        <>
          <p className="beginner__one-liner">
            <span className="beginner__one-liner-label">{en ? 'In one sentence' : 'ひとことでいうと'}</span>
            {entry.oneLiner[lang]}
          </p>
          <div className="beginner__terms">
            <p className="beginner__terms-title">{en ? 'Terms used in this lesson' : 'この教材で出てくる用語'}</p>
            <dl>
              {entry.terms.map((item) => (
                <div key={item.term.ja} className="beginner__term">
                  <dt>{item.term[lang]}</dt>
                  <dd>{item.note[lang]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      ) : (
        <p className="beginner__fallback">
          {en
            ? 'Every term is explained where it first appears. Read top to bottom.'
            : 'はじめて出てくる用語は、その場で説明します。上から順に読めば大丈夫です。'}
        </p>
      )}
    </aside>
  );
}
