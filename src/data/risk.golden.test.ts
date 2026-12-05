import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RISK_TOPICS } from './risk';

interface GoldenRow {
  topic: string;
  case: string;
  answers: Record<string, string>;
  level: string;
  title: string;
  reasons: string[];
  assumptions: string[];
  nextChecks: string[];
  mitigations: string[];
  residualRisk: string;
  basis: string;
}

// テーマ分割前の実装で生成した判定結果。分割が振る舞いを変えていないことの回帰テスト。
const rows: GoldenRow[] = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/data/__fixtures__/risk-decisions.json'), 'utf8'),
) as GoldenRow[];

describe('テーマ分割前後の判定結果', () => {
  it('分割前の 202 ケースと完全に一致する', () => {
    const actual = rows.map((row) => {
      const topic = RISK_TOPICS.find((t) => t.id === row.topic);
      if (!topic) throw new Error(`topic not found: ${row.topic}`);
      const a = topic.decide(row.answers);
      return {
        topic: row.topic,
        case: row.case,
        level: a.level,
        title: a.title,
        reasons: a.reasons,
        assumptions: a.assumptions,
        nextChecks: a.nextChecks,
        mitigations: a.mitigations,
        residualRisk: a.residualRisk,
        basis: a.basis,
      };
    });

    const expected = rows.map(({ topic, case: name, level, title, reasons, assumptions, nextChecks, mitigations, residualRisk, basis }) => ({
      topic,
      case: name,
      level,
      title,
      reasons,
      assumptions,
      nextChecks,
      mitigations,
      residualRisk,
      basis,
    }));

    expect(actual).toEqual(expected);
  });

  it('テーマの ID・質問 ID・順序が分割前と同じ', () => {
    expect(RISK_TOPICS.map((t) => t.id)).toEqual([
      'cookie-flags',
      'csrf',
      'cors',
      'hsts',
      'csp',
      'idor',
      'sql-injection',
      'traversal',
      'command',
      'error-leak',
      'session-fixation',
      'open-redirect',
    ]);
    for (const topic of RISK_TOPICS) {
      expect(new Set(topic.questions.map((q) => q.id)).size).toBe(topic.questions.length);
      expect(topic.questions[0].id).toBe('exposure');
    }
  });
});

