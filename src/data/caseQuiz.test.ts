import { describe, expect, it } from 'vitest';
import { CASE_QUIZ } from './caseQuiz';
import { CASE_STUDIES, REAL_INCIDENTS } from './cases';

const CASE_IDS = new Set([...REAL_INCIDENTS, ...CASE_STUDIES].map((item) => item.id));

describe('事故ケーススタディクイズ', () => {
  it('15 問で、ID が一意', () => {
    expect(CASE_QUIZ).toHaveLength(15);
    expect(new Set(CASE_QUIZ.map((question) => question.id)).size).toBe(15);
  });

  it('各問は 4 択で、正解 index が範囲内', () => {
    for (const question of CASE_QUIZ) {
      expect(question.choices).toHaveLength(4);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(4);
    }
  });

  it('日英で選択肢の数が一致し、空文字がない', () => {
    for (const question of CASE_QUIZ) {
      expect(question.prompt.ja.length).toBeGreaterThan(0);
      expect(question.prompt.en.length).toBeGreaterThan(0);
      for (const choice of question.choices) {
        expect(choice.ja.trim().length).toBeGreaterThan(0);
        expect(choice.en.trim().length).toBeGreaterThan(0);
      }
      expect(question.explanation.ja.length).toBeGreaterThan(0);
      expect(question.explanation.en.length).toBeGreaterThan(0);
    }
  });

  it('関連する事例が実在する', () => {
    for (const question of CASE_QUIZ) {
      expect(CASE_IDS.has(question.caseId), `${question.id}: ${question.caseId}`).toBe(true);
    }
  });

  it('「情報不足」が正解の問題が 1 問以上ある', () => {
    expect(CASE_QUIZ.filter((question) => question.answerIsUnknown).length).toBeGreaterThan(0);
  });
});
