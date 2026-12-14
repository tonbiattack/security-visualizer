import { describe, expect, it } from 'vitest';
import { REAL_INCIDENTS } from '../data/cases';
import { UPDATES } from '../data/updates';
import { atomFeed, entryUrl, escapeXml, feedEntries } from './feed';

const BASE = 'https://example.com/security';

describe('escapeXml', () => {
  it('XML の特殊文字を実体参照にする', () => {
    expect(escapeXml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;',
    );
  });
});

describe('feedEntries', () => {
  it('事故と更新履歴をすべて含み、ID が一意', () => {
    const entries = feedEntries('ja');
    expect(entries).toHaveLength(REAL_INCIDENTS.length + UPDATES.length);
    const ids = entries.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('日英で同じ ID・件数を持ち、本文だけが変わる', () => {
    const ja = feedEntries('ja');
    const en = feedEntries('en');
    expect(ja.map((entry) => entry.id)).toEqual(en.map((entry) => entry.id));
    expect(ja[0].title).not.toBe(en[0].title);
  });

  it('更新日は公開日以降で、ISO 形式', () => {
    for (const entry of feedEntries('ja')) {
      expect(entry.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.updated >= entry.published).toBe(true);
    }
  });

  it('サイト内パスは / で始まる', () => {
    for (const entry of feedEntries('ja')) expect(entry.path.startsWith('/')).toBe(true);
  });
});

describe('atomFeed', () => {
  const ja = atomFeed({ lang: 'ja', baseUrl: BASE, selfPath: '/feed.xml', now: '2026-12-14T00:00:00Z' });
  const en = atomFeed({ lang: 'en', baseUrl: BASE, selfPath: '/feed-en.xml', now: '2026-12-14T00:00:00Z' });

  it('Atom の必須要素を持つ', () => {
    expect(ja).toContain('<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ja">');
    expect(ja).toContain(`<id>${BASE}/feed.xml</id>`);
    expect(ja).toContain('<link rel="self" type="application/atom+xml"');
    expect(ja).toContain('<author>');
    expect((ja.match(/<entry>/g) ?? []).length).toBeGreaterThan(0);
  });

  it('日付は RFC 3339（UTC）', () => {
    const dates = [...ja.matchAll(/<(published|updated)>([^<]+)<\/\1>/g)].map((match) => match[2]);
    expect(dates.length).toBeGreaterThan(0);
    for (const date of dates) expect(date).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00Z$/);
  });

  it('英語版は英語のフィードと自己リンクを持つ', () => {
    expect(en).toContain('xml:lang="en"');
    expect(en).toContain(`${BASE}/feed-en.xml`);
    expect(en).toContain('lesson and incident updates');
  });

  it('件数を制限できる', () => {
    const limited = atomFeed({ lang: 'ja', baseUrl: BASE, selfPath: '/feed.xml', now: '2026-12-14T00:00:00Z', limit: 3 });
    expect((limited.match(/<entry>/g) ?? []).length).toBe(3);
  });

  it('XML として特別な文字を含む題名を壊さない', () => {
    expect(escapeXml('A & B <C>')).toBe('A &amp; B &lt;C&gt;');
    expect(ja).not.toContain('<title type="text">未定義');
  });
});

describe('entryUrl', () => {
  it('末尾のスラッシュを重複させない', () => {
    expect(entryUrl('https://example.com/', '/#/cases')).toBe('https://example.com/#/cases');
    expect(entryUrl('https://example.com', '/#/cases')).toBe('https://example.com/#/cases');
  });
});
