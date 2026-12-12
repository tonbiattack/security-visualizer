import { levelLabel } from './risk';
import type { RiskAnswers, RiskTopicId } from './risk';
import { RISK_TOPICS, type RiskTopic } from '../data/riskTopics';

export const RISK_EXPORT_VERSION = 'security-visualizer/risk-export@1';

export type ExportLang = 'ja' | 'en';

const DISCLAIMER: Record<ExportLang, string> = {
  ja: 'この出力は学習用の整理結果であり、正式な診断・監査の結果ではありません。回答はブラウザ内で入力された内容に基づき、根拠のない安全側の断定は行いません。判断は一次資料と実際の構成で確認してください。',
  en: 'This export is a learning exercise, not a formal assessment or audit. It reflects only the answers entered in your browser and never asserts that something is safe without evidence. Confirm every decision against primary sources and the actual configuration.',
};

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
  lang: ExportLang;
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
  lang: ExportLang = 'ja',
): RiskExport {
  const topics = answeredTopics(answersByTopic).map((topic) => {
    const assessment = topic.decide(answersByTopic[topic.id] ?? {});
    return {
      id: topic.id,
      title: topic.title,
      level: assessment.level,
      levelLabel: levelLabel(assessment.level, lang),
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
    lang,
    generatedAt: now.toISOString(),
    disclaimer: DISCLAIMER[lang],
    topics,
  };
}

function bullet(items: string[]): string {
  return items.map((item) => `- ${item}`).join('\n');
}

const HEADINGS: Record<ExportLang, Record<string, string>> = {
  ja: {
    title: '# リスク判定の整理',
    generated: '出力日時',
    format: '形式',
    count: '対象',
    topics: '回答のあるテーマ',
    verdict: '判定',
    reasons: '判定の理由:',
    assumptions: '前提:',
    nextChecks: '次に確認すること:',
    mitigations: '推奨する対策:',
    residual: '残存リスク:',
    basis: '根拠:',
    empty: '回答のあるテーマはありません。リスク判定で質問に回答してから出力してください。',
  },
  en: {
    title: '# Risk assessment summary',
    generated: 'Generated',
    format: 'Format',
    count: 'Topics with answers',
    topics: 'topics',
    verdict: 'Verdict',
    reasons: 'Why:',
    assumptions: 'Assumptions:',
    nextChecks: 'Check next:',
    mitigations: 'Recommended mitigations:',
    residual: 'Residual risk:',
    basis: 'Basis:',
    empty: 'No topics have answers yet. Answer the questions in the risk assessment before exporting.',
  },
};

export function riskExportToMarkdown(data: RiskExport): string {
  const t = HEADINGS[data.lang];
  const lines: string[] = [
    t.title,
    '',
    `- ${t.generated}: ${data.generatedAt}`,
    `- ${t.format}: ${data.schemaVersion}`,
    `- ${t.count}: ${data.topics.length}`,
    '',
    `> ${data.disclaimer}`,
    '',
  ];

  if (data.topics.length === 0) {
    lines.push(t.empty);
    return `${lines.join('\n')}\n`;
  }

  for (const topic of data.topics) {
    lines.push(`## ${topic.title}`, '');
    lines.push(`- ${t.verdict}: **${topic.levelLabel}** (${topic.level})`, '');
    lines.push(t.reasons, '', bullet(topic.reasons), '');
    lines.push(t.assumptions, '', bullet(topic.assumptions), '');
    lines.push(t.nextChecks, '', bullet(topic.nextChecks), '');
    lines.push(t.mitigations, '', bullet(topic.mitigations), '');
    lines.push(t.residual, '', topic.residualRisk, '');
    lines.push(t.basis, '', topic.basis, '');
  }

  return `${lines.join('\n')}\n`;
}

export function riskExportToJson(data: RiskExport): string {
  return `${JSON.stringify(data, null, 2)}\n`;
}