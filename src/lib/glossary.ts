import { GLOSSARY } from '../data/practice/glossary';
import { GLOSSARY_EN } from '../data/practice/glossaryEn';

export interface GlossaryEntry {
  /** 日本語表記の用語。英語表示でも引き当てのキーに使う。 */
  key: string;
  term: string;
  enTerm: string;
  summary: string;
  enSummary: string;
  reading?: string;
  aliases: string[];
  lessonSlug: string;
}

function normalize(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function toEntry(term: (typeof GLOSSARY)[number]): GlossaryEntry {
  const en = GLOSSARY_EN[term.term];
  return {
    key: term.term,
    term: term.term,
    enTerm: en?.term ?? term.aliases?.[0] ?? term.term,
    summary: term.summary,
    enSummary: en?.summary ?? term.summary,
    reading: term.reading,
    aliases: term.aliases ?? [],
    lessonSlug: term.lessonSlug,
  };
}

const collator = new Intl.Collator('ja');

/** 読みがあるものは読み順、無いものは表記順。 */
export function sortGlossary(entries: GlossaryEntry[]): GlossaryEntry[] {
  return [...entries].sort((a, b) =>
    collator.compare(a.reading ?? a.key, b.reading ?? b.key),
  );
}

export function allGlossaryEntries(): GlossaryEntry[] {
  return sortGlossary(GLOSSARY.map(toEntry));
}

export function searchGlossary(query: string, entries: GlossaryEntry[] = allGlossaryEntries()): GlossaryEntry[] {
  const needle = normalize(query);
  if (!needle) return entries;
  return entries.filter((entry) => {
    const haystack = normalize(
      [
        entry.key,
        entry.term,
        entry.enTerm,
        entry.reading ?? '',
        entry.aliases.join(' '),
        entry.summary,
        entry.enSummary,
      ].join(' '),
    );
    return haystack.includes(needle);
  });
}
