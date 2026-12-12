import { describe, expect, it } from 'vitest';
import { OWNERSHIP, ROLES } from './roles';
import { OWNERSHIP_EN, ROLE_EN } from './rolesI18n';
import { OWASP_CATEGORIES } from './owasp';
import { OWASP_EN, OWASP_NOTE_EN } from './owaspI18n';

const japanese = /[\u3040-\u30ff\u4e00-\u9fff]/;

describe('対策の持ち主と OWASP 対応表の英語', () => {
  it('全ての役割に英語の名前と説明がある', () => {
    for (const role of ROLES) {
      const en = ROLE_EN[role.id];
      expect(en, role.id).toBeTruthy();
      expect(en.label).not.toMatch(japanese);
      expect(en.scope).not.toMatch(japanese);
    }
  });

  it('全ての教材の持ち主に英語の項目がある', () => {
    for (const entry of OWNERSHIP) {
      const en = OWNERSHIP_EN[entry.slug];
      expect(en, entry.slug).toHaveLength(entry.items.length);
      for (const item of en) {
        expect(item.measure).not.toMatch(japanese);
        expect(item.confirm).not.toMatch(japanese);
        expect(item.verify).not.toMatch(japanese);
      }
    }
  });

  it('全ての OWASP カテゴリに英語の説明と未対応範囲がある', () => {
    for (const category of OWASP_CATEGORIES) {
      const en = OWASP_EN[category.id];
      expect(en, category.id).toBeTruthy();
      expect(en.summary).not.toMatch(japanese);
      expect(en.gaps).not.toMatch(japanese);
    }
  });

  it('対応メモの英語は全件そろっている', () => {
    const keys = OWASP_CATEGORIES.flatMap((category) =>
      category.mappings.filter((mapping) => mapping.note).map((mapping) => `${mapping.lessonSlug}:${category.id}`),
    );
    for (const key of keys) {
      expect(OWASP_NOTE_EN[key], key).toBeTruthy();
      expect(OWASP_NOTE_EN[key]).not.toMatch(japanese);
    }
  });
});
