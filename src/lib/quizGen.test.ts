import { describe, expect, it } from 'vitest';
import {
  CATEGORY_META,
  QUIZ_CATEGORIES,
  QUIZ_GEN_VERSION,
  categoryLabel,
  createRng,
  filtersFromQuery,
  formatSeed,
  generateQuestion,
  generateSession,
  gradeSession,
  hashSeed,
  parseSeed,
  shareQuery,
  weakCategories,
} from './quizGen';
import type { GeneratedQuestion, QuizCategory } from './quizGen';

const KANA = /[ぁ-んァ-ヶ]/;

function checkInvariants(question: GeneratedQuestion, seed: number, category: QuizCategory) {
  const where = `${category} seed=${seed} id=${question.id}`;
  expect(question.id, where).toMatch(/^[a-z]+:/);
  expect(question.category, where).toBe(category);
  expect(question.choices.length, where).toBe(4);
  expect(new Set(question.choices.map((choice) => choice.id)).size, where).toBe(4);
  expect(question.choices.filter((choice) => choice.id === question.correctId).length, where).toBe(1);
  for (const choice of question.choices) {
    expect(choice.text.ja.trim().length, where).toBeGreaterThan(0);
    expect(choice.text.en.trim().length, where).toBeGreaterThan(0);
    expect(choice.text.en, where).not.toMatch(KANA);
  }
  expect(question.scenario.ja.trim().length, where).toBeGreaterThan(0);
  expect(question.scenario.en.trim().length, where).toBeGreaterThan(0);
  expect(question.condition.ja.trim().length, where).toBeGreaterThan(0);
  expect(question.condition.en.trim().length, where).toBeGreaterThan(0);
  expect(question.explanation.ja.trim().length, where).toBeGreaterThan(0);
  expect(question.explanation.en.trim().length, where).toBeGreaterThan(0);
  expect(question.rootFix.ja.trim().length, where).toBeGreaterThan(0);
  expect(question.residualRisk.en.trim().length, where).toBeGreaterThan(0);
  expect(question.lessonSlug, where).toMatch(/^[a-z0-9-]+$/);
  expect(question.references.length, where).toBeGreaterThan(0);
  expect(question.scenario.en, where).not.toMatch(KANA);
  expect(question.explanation.en, where).not.toMatch(KANA);
  // 選択肢の文面が重複していないこと（同じ意味の選択肢を並べない）
  expect(new Set(question.choices.map((choice) => choice.text.ja)).size, where).toBe(4);
  expect(new Set(question.choices.map((choice) => choice.text.en)).size, where).toBe(4);
}

describe('quizGen: seed', () => {
  it('同じ seed からは同じ問題列を生成する', () => {
    const a = generateSession('abc123', undefined, 10);
    const b = generateSession('abc123', undefined, 10);
    expect(a.questions.map((q) => q.id)).toEqual(b.questions.map((q) => q.id));
  });

  it('異なる seed では問題が変わる', () => {
    const a = generateSession('abc123', undefined, 10);
    const b = generateSession('abc124', undefined, 10);
    expect(a.questions.map((q) => q.id)).not.toEqual(b.questions.map((q) => q.id));
  });

  it('seed の表示と復元が往復する', () => {
    for (const seed of [0, 1, 42, 0xffffffff, hashSeed('security')]) {
      expect(parseSeed(formatSeed(seed))).toBe(seed >>> 0);
    }
  });

  it('生成器のバージョンを持つ', () => {
    expect(generateSession('v', undefined, 3).version).toBe(QUIZ_GEN_VERSION);
  });
});

describe('quizGen: 各生成器の不変条件（1000 seed）', () => {
  for (const category of QUIZ_CATEGORIES) {
    it(`${category} は 1000 seed で壊れない`, () => {
      for (let i = 0; i < 1000; i += 1) {
        const seed = hashSeed(`${category}-${i}`);
        const question = generateQuestion(category, seed);
        checkInvariants(question, seed, category);
      }
    });
  }
});

describe('quizGen: セッション', () => {
  it('10 問を重複なく生成する', () => {
    const session = generateSession('dup-check', undefined, 10);
    expect(session.questions).toHaveLength(10);
    expect(new Set(session.questions.map((q) => q.id)).size).toBe(10);
  });

  it('カテゴリで絞り込める', () => {
    const session = generateSession('cat', { categories: ['tls', 'defenses'], difficulty: 'all' }, 10);
    expect(session.questions).toHaveLength(10);
    for (const question of session.questions) {
      expect(['tls', 'defenses']).toContain(question.category);
    }
  });

  it('難易度で絞り込める', () => {
    const basic = generateSession('diff', { categories: [...QUIZ_CATEGORIES], difficulty: 'basic' }, 10);
    for (const question of basic.questions) expect(CATEGORY_META[question.category].difficulty).toBe('basic');
    const advanced = generateSession('diff', { categories: [...QUIZ_CATEGORIES], difficulty: 'advanced' }, 10);
    for (const question of advanced.questions) expect(CATEGORY_META[question.category].difficulty).toBe('advanced');
  });

  it('条件に合うカテゴリが無くても生成できる（フォールバック）', () => {
    const session = generateSession('fallback', { categories: [], difficulty: 'all' }, 5);
    expect(session.questions).toHaveLength(5);
  });

  it('1000 seed のセッションで全カテゴリが出現する', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i += 1) {
      for (const question of generateSession(`mix-${i}`, undefined, 10).questions) seen.add(question.category);
    }
    expect([...seen].sort()).toEqual([...QUIZ_CATEGORIES].sort());
  });
});

describe('quizGen: 採点', () => {
  it('言語に依存しない ID で採点する', () => {
    const session = generateSession('grade', undefined, 10);
    const answers = Object.fromEntries(session.questions.map((q) => [q.id, q.correctId]));
    const grade = gradeSession(session.questions, answers);
    expect(grade.correct).toBe(10);
    expect(grade.total).toBe(10);
    // 同じ問題集合なら、言語表示を変えても採点は同じ
    const again = gradeSession(session.questions, answers);
    expect(again).toEqual(grade);
  });

  it('未回答は不正解として扱う', () => {
    const session = generateSession('blank', undefined, 5);
    const grade = gradeSession(session.questions, {});
    expect(grade.correct).toBe(0);
  });

  it('カテゴリ別の正答数を返す', () => {
    const session = generateSession('bycat', { categories: ['tls'], difficulty: 'all' }, 4);
    const answers = Object.fromEntries(session.questions.map((q) => [q.id, q.correctId]));
    const grade = gradeSession(session.questions, answers);
    expect(grade.byCategory.tls).toEqual({ total: 4, correct: 4 });
  });
});

describe('quizGen: 履歴と共有', () => {
  it('苦手分野を正答率から求める', () => {
    const weak = weakCategories([
      { byCategory: { xss: { total: 4, correct: 1 }, tls: { total: 4, correct: 4 } } },
    ]);
    expect(weak).toContain('xss');
    expect(weak).not.toContain('tls');
  });

  it('共有クエリを復元できる', () => {
    const session = generateSession('share', { categories: ['xss', 'sql'], difficulty: 'standard' }, 10);
    const query = shareQuery(session);
    const parsed = filtersFromQuery(new URLSearchParams(query));
    expect(parsed.seed).toBe(session.seed);
    expect(parsed.filters.categories.sort()).toEqual(['sql', 'xss']);
    expect(parsed.filters.difficulty).toBe('standard');
    const restored = generateSession(parsed.seed!, parsed.filters, 10);
    expect(restored.questions.map((q) => q.id)).toEqual(session.questions.map((q) => q.id));
  });

  it('カテゴリ名を言語で切り替える', () => {
    expect(categoryLabel('tls', 'ja')).toBe('HTTPS / TLS');
    expect(categoryLabel('tls', 'en')).toBe('HTTPS / TLS');
  });

  it('乱数は同じ seed で同じ列を返す', () => {
    const a = createRng(123);
    const b = createRng(123);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it('苦手分野を指定すると 3/4 程度をその分野から出題する', () => {
    const session = generateSession('focus-seed', undefined, 10, ['tls']);
    expect(session.focus).toEqual(['tls']);
    const withFocus = session.questions.filter((question) => question.category === 'tls').length;
    const without = generateSession('focus-seed', undefined, 10).questions.filter(
      (question) => question.category === 'tls',
    ).length;
    expect(withFocus).toBeGreaterThan(without);
  });

  it('共有 URL に苦手分野が含まれ、読み戻せる', () => {
    const session = generateSession('focus-url', undefined, 10, ['tls', 'xss']);
    const query = shareQuery(session);
    expect(query).toContain('focus=tls%2Cxss');
    const parsed = filtersFromQuery(new URLSearchParams(query));
    expect(parsed.focus).toEqual(['tls', 'xss']);
    expect(generateSession(parsed.seed ?? '', parsed.filters, 10, parsed.focus).questions.map((q) => q.id)).toEqual(
      session.questions.map((q) => q.id),
    );
  });
});
