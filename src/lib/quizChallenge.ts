export const CHALLENGE_LIVES = 3;
export const CHALLENGE_QUESTIONS = 10;
export const CHALLENGE_TIME_MS = 30_000;
export const CHALLENGE_SPEED_BONUS_MS = 10_000;
export const CHALLENGE_SPEED_BONUS = 50;
export const CHALLENGE_BASE_SCORE = 100;
export const CHALLENGE_COMBO_BONUS = 20;
export const CHALLENGE_COMBO_CAP = 5;

export type ChallengeRank = 'S' | 'A' | 'B' | 'C' | 'D';

export interface ChallengePoints {
  points: number;
  combo: number;
  comboBonus: number;
  speedBonus: number;
}

/** 1問ぶんの得点。正解時は基本点 + コンボボーナス + スピードボーナス。 */
export function challengePoints(comboBefore: number, correct: boolean, elapsedMs: number): ChallengePoints {
  if (!correct) {
    return { points: 0, combo: 0, comboBonus: 0, speedBonus: 0 };
  }
  const combo = comboBefore + 1;
  const comboBonus = Math.min(combo - 1, CHALLENGE_COMBO_CAP) * CHALLENGE_COMBO_BONUS;
  const speedBonus = elapsedMs <= CHALLENGE_SPEED_BONUS_MS ? CHALLENGE_SPEED_BONUS : 0;
  return {
    points: CHALLENGE_BASE_SCORE + comboBonus + speedBonus,
    combo,
    comboBonus,
    speedBonus,
  };
}

/** ランク。全問正解かつノーダメージなら S。 */
export function challengeRank(correct: number, total: number, lives: number): ChallengeRank {
  if (correct === total && lives === CHALLENGE_LIVES) return 'S';
  if (correct >= 8) return 'A';
  if (correct >= 6) return 'B';
  if (correct >= 4) return 'C';
  return 'D';
}

export interface ChallengeBest {
  score: number;
  combo: number;
  correct: number;
  total: number;
  at: number;
}

const BEST_KEY = 'sv-quiz-challenge-best';

export function loadChallengeBest(): ChallengeBest | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ChallengeBest>;
    if (typeof parsed.score !== 'number' || !Number.isFinite(parsed.score)) return null;
    return {
      score: parsed.score,
      combo: typeof parsed.combo === 'number' ? parsed.combo : 0,
      correct: typeof parsed.correct === 'number' ? parsed.correct : 0,
      total: typeof parsed.total === 'number' ? parsed.total : CHALLENGE_QUESTIONS,
      at: typeof parsed.at === 'number' ? parsed.at : 0,
    };
  } catch {
    return null;
  }
}

/** 自己ベストを保存する。更新されなければ既存のベストを返す。 */
export function saveChallengeBest(next: ChallengeBest): ChallengeBest {
  const prev = loadChallengeBest();
  if (prev && prev.score >= next.score) return prev;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(next));
    } catch {
      /* 保存できない環境では無視する */
    }
  }
  return next;
}
