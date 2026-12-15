import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { FINDINGS } from '../data/findings';
import { FINDING_EN } from '../data/findingsI18n';
import { OWASP_CATEGORIES } from '../data/practice/owasp';
import { OWASP_EN } from '../data/practice/owaspI18n';
import { TAXONOMY } from '../data/practice/taxonomy';
import { GLOSSARY } from '../data/practice/glossary';
import { GLOSSARY_EN } from '../data/practice/glossaryEn';
import { INCIDENT_LESSON_TAGS } from '../data/incidentLessonTags';
import { normalize } from './findings';

export type SearchKind = 'lesson' | 'term' | 'finding' | 'cwe' | 'owasp' | 'tag';

export interface SearchEntry {
  kind: SearchKind;
  id: string;
  title: string;
  detail: string;
  /** 英語表示用。無い場合は日本語をそのまま使う。 */
  titleEn?: string;
  detailEn?: string;
  href: string;
  text: string;
  meta?: string;
}

export const KIND_LABEL: Record<SearchKind, string> = {
  lesson: '教材',
  term: '用語',
  finding: '逆引き',
  cwe: 'CWE',
  owasp: '分類',
  tag: '教訓タグ',
};

export const KIND_LABEL_EN: Record<SearchKind, string> = {
  lesson: 'Lessons',
  term: 'Terms',
  finding: 'Findings',
  cwe: 'CWE',
  owasp: 'Categories',
  tag: 'Lesson tags',
};

function add(entries: SearchEntry[], entry: Omit<SearchEntry, 'text'>) {
  entries.push({
    ...entry,
    text: normalize(`${entry.title} ${entry.detail} ${entry.titleEn ?? ''} ${entry.detailEn ?? ''} ${entry.meta ?? ''}`),
  });
}

function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const lesson of LESSONS) {
    const taxonomy = TAXONOMY.find((item) => item.slug === lesson.slug);
    const en = LESSON_EN[lesson.slug];
    add(entries, {
      kind: 'lesson',
      id: `lesson:${lesson.slug}`,
      title: lesson.title,
      detail: lesson.summary,
      titleEn: en?.title,
      detailEn: en?.summary,
      href: `/lessons/${lesson.slug}`,
      meta: [taxonomy?.techniques.join(' '), taxonomy?.aliases.join(' ')].filter(Boolean).join(' '),
    });
  }

  for (const term of GLOSSARY) {
    add(entries, {
      kind: 'term',
      id: `term:${term.term}`,
      title: term.term,
      detail: term.summary,
      titleEn: GLOSSARY_EN[term.term]?.term,
      detailEn: GLOSSARY_EN[term.term]?.summary,
      href: `/lessons/${term.lessonSlug}`,
      meta: [term.reading, ...(term.aliases ?? [])].filter(Boolean).join(' '),
    });
  }

  for (const finding of FINDINGS) {
    const en = FINDING_EN[finding.id];
    add(entries, {
      kind: 'finding',
      id: `finding:${finding.id}`,
      title: finding.title,
      detail: finding.summary,
      titleEn: en?.title,
      detailEn: en?.summary,
      href: `/findings/${finding.id}`,
      meta: [
        finding.english,
        ...(finding.aliases ?? []),
        ...(en?.aliases ?? []),
        ...(finding.cwes ?? []).map((item) => item.id),
        ...(finding.keywords ?? []),
      ]
        .filter(Boolean)
        .join(' '),
    });

    for (const cweItem of finding.cwes ?? []) {
      const cwe = cweItem.id;
      add(entries, {
        kind: 'cwe',
        id: `cwe:${cwe}:${finding.id}`,
        title: cwe,
        detail: `${finding.title}（${finding.english}）`,
        detailEn: en ? `${en.title} (${finding.english})` : undefined,
        href: `/findings?cwe=${encodeURIComponent(cwe)}`,
      });
    }
  }

  for (const category of OWASP_CATEGORIES) {
    add(entries, {
      kind: 'owasp',
      id: `owasp:${category.id}`,
      title: `${category.id} ${category.nameJa}`,
      detail: category.summary,
      titleEn: `${category.id} ${category.name}`,
      detailEn: OWASP_EN[category.id].summary,
      href: `/owasp#${category.id}`,
      meta: [category.name, ...category.mappings.map((mapping) => mapping.lessonSlug)].join(' '),
    });
  }

  for (const tag of INCIDENT_LESSON_TAGS) {
    add(entries, {
      kind: 'tag',
      id: `tag:${tag.id}`,
      title: tag.label.ja,
      detail: tag.summary.ja,
      titleEn: tag.label.en,
      detailEn: tag.summary.en,
      href: `/cases/lessons#${tag.id}`,
      meta: [...tag.lessons, ...tag.owasp, ...tag.cwes].join(' '),
    });
  }

  return entries;
}

export const SEARCH_INDEX: SearchEntry[] = buildIndex();

export function practiceSearch(query: string, kind: SearchKind | 'all' = 'all', limit = 60): SearchEntry[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  return SEARCH_INDEX.filter((entry) => {
    if (kind !== 'all' && entry.kind !== kind) return false;
    return terms.every((term) => entry.text.includes(term));
  }).slice(0, limit);
}
