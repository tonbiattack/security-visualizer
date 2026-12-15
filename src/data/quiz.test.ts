import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS, scoreQuiz, type QuizQuestion } from './quiz';
import { LESSONS } from './lessons';

const NEW_LESSON_SLUGS = [
  'mcp-tool-security',
  'agent-sandbox',
  'rag-security',
  'cloud-iam',
  'container-kubernetes-security',
  'software-supply-chain',
  'zero-trust',
  'mfa-passkeys',
  'dns-security',
  'email-security',
  'phishing-human',
  'physical-security',
  'logging-monitoring',
  'devsecops-ci',
  'ransomware-backup',
  'toctou-race',
  'unsafe-deserialization',
];

function checkQuestion(question: QuizQuestion) {
  expect(question.choices.length, `${question.id} ja choices`).toBeGreaterThanOrEqual(2);
  expect(question.choices.length, `${question.id} en choices`).toBe(question.en.choices.length);
  expect(question.answer, `${question.id} answer range`).toBeGreaterThanOrEqual(0);
  expect(question.answer, `${question.id} answer range`).toBeLessThan(question.choices.length);
  expect(question.en.scenario.trim(), `${question.id} en scenario`).not.toBe('');
  expect(question.en.explanation.trim(), `${question.id} en explanation`).not.toBe('');
  expect(question.en.skill.trim(), `${question.id} en skill`).not.toBe('');
  expect(question.choices[question.answer], `${question.id} answer choice`).toBeTruthy();
  expect(question.en.choices[question.answer], `${question.id} en answer choice`).toBeTruthy();
}

describe('実務クイズ', () => {
  it('ID が一意で、すべての教材スラッグが実在する', () => {
    const ids = QUIZ_QUESTIONS.map((question) => question.id);
    expect(new Set(ids).size).toBe(ids.length);
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    for (const question of QUIZ_QUESTIONS) {
      expect(slugs.has(question.lessonSlug), `${question.id} → ${question.lessonSlug}`).toBe(true);
    }
  });

  it('日英で選択肢数・正解位置・解説が揃っている', () => {
    QUIZ_QUESTIONS.forEach((question) => checkQuestion(question));
  });

  it('新規 17 教材すべてに 1 問以上あり、根拠と誤解の説明がある', () => {
    for (const slug of NEW_LESSON_SLUGS) {
      const questions = QUIZ_QUESTIONS.filter((question) => question.lessonSlug === slug);
      expect(questions.length, slug).toBeGreaterThanOrEqual(1);
      for (const question of questions) {
        expect(question.basis, `${question.id} basis`).toBeTruthy();
        expect(question.en.basis, `${question.id} en basis`).toBeTruthy();
        expect(question.choiceNotes?.length, `${question.id} notes`).toBe(question.choices.length);
        expect(question.en.choiceNotes?.length, `${question.id} en notes`).toBe(question.en.choices.length);
        question.choiceNotes?.forEach((note, index) => expect(note, `${question.id} note ${index}`).toBeTruthy());
        question.en.choiceNotes?.forEach((note, index) => expect(note, `${question.id} en note ${index}`).toBeTruthy());
      }
    }
  });

  it('情報不足の判定を明示する問題がある', () => {
    const insufficient = QUIZ_QUESTIONS.filter((question) => question.infoInsufficient);
    expect(insufficient.length).toBeGreaterThanOrEqual(1);
    for (const question of insufficient) {
      expect(question.en.infoInsufficient).toBe(true);
    }
  });

  it('採点は全問を対象にする', () => {
    expect(scoreQuiz(QUIZ_QUESTIONS.map((question) => question.answer)).total).toBe(QUIZ_QUESTIONS.length);
    expect(scoreQuiz(QUIZ_QUESTIONS.map((question) => question.answer)).correct).toBe(QUIZ_QUESTIONS.length);
    expect(scoreQuiz([]).correct).toBe(0);
    expect(scoreQuiz([]).total).toBe(QUIZ_QUESTIONS.length);
  });
});
