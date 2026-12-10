import { LEVEL_META } from './risk';
import type { RiskAnswers, RiskTopicId } from './risk';
import { RISK_TOPICS, type RiskTopic } from '../data/riskTopics';

export const RISK_EXPORT_VERSION = 'security-visualizer/risk-export@1';

const DISCLAIMER =
  'この出力は学習用の整理結果であり、正式な診断・監査の結果ではありません。回答はブラウザ内で入力された内容に基づき、根拠のない安全側の断定は行いません。判断は一次資料と実際の構成で確認してください。';

export interface RiskExportTopic {
  id: RiskTopicId;
  title: string;
  level: string;
  levelLabel: string;
  reasons: string[];
  assumptions: string[];
  nextChecks: string[];
  mitigations: string[];
  residualRisk: string;
  basis: string;
}

export interface RiskExport {
  schemaVersion: string;
  generatedAt: string;
  disclaimer: string;
  topics: RiskExportTopic[];
}

function answeredTopics(answersByTopic: Partial<Record<RiskTopicId, RiskAnswers>>): RiskTopic[] {
  return RISK_TOPICS.filter((topic) => {
    const answers = answersByTopic[topic.id];
    return answers && Object.values(answers).some((value) => value !== undefined);
  });
}

export function createRiskExport(
  answersByTopic: Partial<Record<RiskTopicId, RiskAnswers>>,
  now: Date = new Date(),
): RiskExport {
  const topics = answeredTopics(answersByTopic).map((topic) => {
    const assessment = topic.decide(answersByTopic[topic.id] ?? {});
    return {
      id: topic.id,
      title: topic.title,
      level: assessment.level,
      levelLabel: LEVEL_META[assessment.level].label,
      reasons: assessment.reasons,
      assumptions: assessment.assumptions,
      nextChecks: assessment.nextChecks,
      mitigations: assessment.mitigations,
      residualRisk: assessment.residualRisk,
      basis: assessment.basis,
    };
  });

  return {
    schemaVersion: RISK_EXPORT_VERSION,
    generatedAt: now.toISOString(),
    disclaimer: DISCLAIMER,
    topics,
  };
}

function bullet(items: string[]): string {
  return items.map((item) => `- ${item}`).join('\n');
}

export function riskExportToMarkdown(data: RiskExport): string {
  const lines: string[] = [
    '# リスク判定の整理',
    '',
    `- 出力日時: ${data.generatedAt}`,
    `- 形式: ${data.schemaVersion}`,
    `- 対象: 回答のあるテーマ ${data.topics.length} 件`,
    '',
    `> ${data.disclaimer}`,
    '',
  ];

  if (data.topics.length === 0) {
    lines.push('回答のあるテーマはありません。リスク判定で質問に回答してから出力してください。');
    return `${lines.join('\n')}\n`;
  }

  for (const topic of data.topics) {
    lines.push(`## ${topic.title}`, '');
    lines.push(`- 判定: **${topic.levelLabel}**（${topic.level}）`, '');
    lines.push('判定の理由:', '', bullet(topic.reasons), '');
    lines.push('前提:', '', bullet(topic.assumptions), '');
    lines.push('次に確認すること:', '', bullet(topic.nextChecks), '');
    lines.push('推奨する対策:', '', bullet(topic.mitigations), '');
    lines.push('残存リスク:', '', topic.residualRisk, '');
    lines.push('根拠:', '', topic.basis, '');
  }

  return `${lines.join('\n')}\n`;
}

export function riskExportToJson(data: RiskExport): string {
  return `${JSON.stringify(data, null, 2)}\n`;
}
