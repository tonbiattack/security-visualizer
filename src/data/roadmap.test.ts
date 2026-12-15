import { describe, expect, it } from 'vitest';
import { LESSONS } from './lessons';
import { PREREQUISITES, ROADMAP_ROUTES, prerequisitesOf, routeById } from './roadmap';

const slugs = new Set(LESSONS.map((lesson) => lesson.slug));

describe('学習ロードマップのデータ', () => {
  it('すべての教材がいずれかのルートに含まれる', () => {
    const covered = new Set(ROADMAP_ROUTES.flatMap((route) => route.steps));
    for (const slug of slugs) expect(covered.has(slug), `${slug} が未収録`).toBe(true);
  });

  it('ルート内に重複した教材が無い', () => {
    for (const route of ROADMAP_ROUTES) {
      expect(new Set(route.steps).size, route.id).toBe(route.steps.length);
    }
  });

  it('ルートは存在する教材だけを参照する', () => {
    for (const route of ROADMAP_ROUTES) {
      for (const slug of route.steps) expect(slugs.has(slug), `${route.id}: ${slug}`).toBe(true);
    }
  });

  it('ルート ID は重複しない', () => {
    expect(new Set(ROADMAP_ROUTES.map((route) => route.id)).size).toBe(ROADMAP_ROUTES.length);
  });

  it('前提知識は存在する教材を指し、自分自身を含まない', () => {
    for (const [slug, requires] of Object.entries(PREREQUISITES)) {
      expect(slugs.has(slug), slug).toBe(true);
      for (const required of requires) {
        expect(slugs.has(required), `${slug} -> ${required}`).toBe(true);
        expect(required).not.toBe(slug);
      }
    }
  });

  it('前提知識に循環が無い', () => {
    const visiting = new Set<string>();
    const done = new Set<string>();
    const visit = (slug: string): void => {
      if (done.has(slug)) return;
      expect(visiting.has(slug), `循環: ${[...visiting, slug].join(' -> ')}`).toBe(false);
      visiting.add(slug);
      for (const required of prerequisitesOf(slug)) visit(required);
      visiting.delete(slug);
      done.add(slug);
    };
    for (const slug of slugs) visit(slug);
  });

  it('未知のルート ID は基礎ルートにフォールバックする', () => {
    expect(routeById('missing').id).toBe('basics');
    expect(routeById(null).id).toBe('basics');
    expect(routeById('crypto-auth').id).toBe('crypto-auth');
  });

  it('基礎ルートは全 26 教材を読み切る順になっている', () => {
    expect(ROADMAP_ROUTES[0]!.steps).toHaveLength(slugs.size);
  });

  it('職種別ルートが 5 つあり、必須・発展は存在する教材だけを指す', () => {
    const roles = ROADMAP_ROUTES.filter((route) => route.id.startsWith('role-'));
    expect(roles.map((route) => route.id)).toEqual([
      'role-frontend',
      'role-backend',
      'role-cloud',
      'role-ai',
      'role-security',
    ]);
    for (const route of roles) {
      expect(route.advanced?.length ?? 0, `${route.id} の発展教材`).toBeGreaterThan(0);
      const combined = [...route.steps, ...(route.advanced ?? [])];
      expect(new Set(combined).size, `${route.id} に重複`).toBe(combined.length);
      for (const slug of combined) expect(slugs.has(slug), `${route.id}: ${slug}`).toBe(true);
      for (const link of route.links ?? []) expect(link.to.startsWith('/'), `${route.id}: ${link.to}`).toBe(true);
      expect(route.title.ja).not.toBe('');
      expect(route.title.en).not.toBe('');
    }
  });
});
