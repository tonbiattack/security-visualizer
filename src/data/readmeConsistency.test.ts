import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REAL_INCIDENTS } from './cases';
import { CVES } from './cves';
import { LESSONS } from './lessons';
import { eventCount } from '../lib/incidentCompare';

const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8').replace(/\r\n/g, '\n');

function section(text: string, start: string, end: string): string {
  const s = text.indexOf(start);
  const e = text.indexOf(end);
  if (s < 0 || e < 0 || e < s) throw new Error(`markers not found: ${start}`);
  return text.slice(s + start.length, e).trim();
}

function tableSlugs(table: string): string[] {
  return [...table.matchAll(/^\|\s*\d+\s*\|[^|]*\|\s*`([^`]+)`\s*\|/gm)].map((match) => match[1]);
}

function routeList(source: string, pattern: RegExp): string[] {
  const start = source.indexOf('const ROUTES = [');
  const end = source.indexOf('];', start);
  if (start < 0 || end < 0) throw new Error('ROUTES not found');
  return [...source.slice(start, end).matchAll(pattern)].map((match) => match[1]);
}

describe('README consistency', () => {
  const ja = read('README.md');
  const en = read('README.en.md');

  it('lists every lesson in registry order in both READMEs', () => {
    const expected = LESSONS.map((lesson) => lesson.slug);
    for (const [name, text] of [
      ['README.md', ja],
      ['README.en.md', en],
    ] as const) {
      const table = section(text, '<!-- lessons-table:start -->', '<!-- lessons-table:end -->');
      expect(tableSlugs(table), name).toEqual(expected);
    }
  });

  it('states the lesson and category counts from the registry', () => {
    const categories = new Set(LESSONS.map((lesson) => lesson.category)).size;
    expect(section(ja, '<!-- lesson-count:start -->', '<!-- lesson-count:end -->')).toContain(
      `教材数: ${LESSONS.length} 本 / ${categories} カテゴリ`,
    );
    expect(section(en, '<!-- lesson-count:start -->', '<!-- lesson-count:end -->')).toContain(
      `**${LESSONS.length} lessons** across ${categories} categories.`,
    );
  });

  it('distinguishes company records from independent incident events', () => {
    const records = REAL_INCIDENTS.length;
    const events = eventCount(REAL_INCIDENTS);
    expect(ja).toContain(`実在事故のケース: ${records} 件`);
    expect(ja).toContain(`同一イベントをまとめると ${events} イベント`);
    expect(en).toContain(`${records} real incident records (${events} independent events)`);
    for (const match of ja.matchAll(/同一イベントをまとめると (\d+) イベント/g)) {
      expect(Number(match[1])).toBe(events);
    }
  });

  it('states the CVE count from the registry', () => {
    expect(ja).toContain(`CVE ${CVES.length} 件`);
  });

  it('keeps the static route lists used for the sitemap in sync', () => {
    const build = read('scripts/build-static.mjs');
    const check = read('scripts/check-static.mjs');
    const buildRoutes = routeList(build, /^\s*\['([^']+)'/gm);
    const checkRoutes = routeList(check, /^\s*'([^']+)'/gm);
    expect(buildRoutes.length).toBeGreaterThan(0);
    expect(new Set(buildRoutes)).toEqual(new Set(checkRoutes));
  });
});
