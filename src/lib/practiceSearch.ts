import { LESSONS } from '../data/lessons';
import { FINDINGS } from '../data/findings';
import { OWASP_CATEGORIES } from '../data/practice/owasp';
import { TAXONOMY } from '../data/practice/taxonomy';
import { GLOSSARY } from '../data/practice/glossary';
import { normalize } from './findings';

export type SearchKind = 'lesson' | 'term' | 'finding' | 'cwe' | 'owasp';

export interface SearchEntry {
  kind: SearchKind;
  id: string;
  title: string;
  detail: string;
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
};

function add(entries: SearchEntry[], entry: Omit<SearchEntry, 'text'>) {
  entries.push({ ...entry, text: normalize(`${entry.title} ${entry.detail} ${entry.meta ?? ''}`) });
}

function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const lesson of LESSONS) {
    const taxonomy = TAXONOMY.find((item) => item.slug === lesson.slug);
    add(entries, {
      kind: 'lesson',
      id: `lesson:${lesson.slug}`,
      title: lesson.title,
      detail: lesson.summary,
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
      href: `/lessons/${term.lessonSlug}`,
      meta: [term.reading, ...(term.aliases ?? [])].filter(Boolean).join(' '),
    });
  }

  for (const finding of FINDINGS) {
    add(entries, {
      kind: 'finding',
      id: `finding:${finding.id}`,
      title: finding.title,
      detail: finding.summary,
      href: `/findings/${finding.id}`,
      meta: [
        finding.english,
        ...(finding.aliases ?? []),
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
      href: `/owasp#${category.id}`,
      meta: [category.name, ...category.mappings.map((mapping) => mapping.lessonSlug)].join(' '),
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
