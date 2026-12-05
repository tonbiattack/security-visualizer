import { describe, expect, it } from 'vitest';
import { buildSetCookie, evaluateCookie, type CookieAttributes, type CookieContext } from './cookie';

const secureCookie: CookieAttributes = { secure: true, httpOnly: true, sameSite: 'Lax' };

function ctx(overrides: Partial<CookieContext> = {}): CookieContext {
  return { scheme: 'https', relation: 'cross-site', access: 'form-post', ...overrides };
}

describe('evaluateCookie', () => {
  it('Secure 属性の Cookie は HTTP では保存されない', () => {
    const result = evaluateCookie(secureCookie, ctx({ scheme: 'http', access: 'fetch' }));
    expect(result.stored).toBe(false);
    expect(result.sent).toBe(false);
    expect(result.summary).toContain('保存されません');
  });

  it('SameSite=None は Secure が無いと保存されない', () => {
    const result = evaluateCookie(
      { secure: false, httpOnly: true, sameSite: 'None' },
      ctx({ scheme: 'http' }),
    );
    expect(result.stored).toBe(false);
    expect(result.notes.join(' ')).toContain('Secure が必須');
  });

  it('HttpOnly が無いと JavaScript から読める', () => {
    const result = evaluateCookie(
      { secure: true, httpOnly: false, sameSite: 'Lax' },
      ctx({ relation: 'same-site', access: 'document.cookie' }),
    );
    expect(result.jsReadable).toBe(true);
    expect(result.sent).toBe(false);
    expect(result.severity).toBe('warn');
  });

  it('HttpOnly があれば JavaScript から読めない', () => {
    const result = evaluateCookie(secureCookie, ctx({ relation: 'same-site', access: 'document.cookie' }));
    expect(result.jsReadable).toBe(false);
    expect(result.sent).toBe(false);
  });

  it('SameSite=Lax はクロスサイトのリンク遷移では送られる', () => {
    const result = evaluateCookie(secureCookie, ctx({ access: 'link' }));
    expect(result.sent).toBe(true);
    expect(result.severity).toBe('warn');
  });

  it('SameSite=Lax はクロスサイトのフォーム POST では送られない', () => {
    const result = evaluateCookie(secureCookie, ctx({ access: 'form-post' }));
    expect(result.sent).toBe(false);
    expect(result.severity).toBe('ok');
  });

  it('SameSite=Strict はクロスサイトでは一切送られない', () => {
    const result = evaluateCookie(
      { secure: true, httpOnly: true, sameSite: 'Strict' },
      ctx({ access: 'link' }),
    );
    expect(result.sent).toBe(false);
  });

  it('SameSite=None + Secure はクロスサイトの fetch でも送られる', () => {
    const result = evaluateCookie(
      { secure: true, httpOnly: true, sameSite: 'None' },
      ctx({ access: 'fetch' }),
    );
    expect(result.stored).toBe(true);
    expect(result.sent).toBe(true);
    expect(result.severity).toBe('bad');
  });
});

describe('buildSetCookie', () => {
  it('属性を Set-Cookie 形式に並べる', () => {
    expect(buildSetCookie('session', 'abc', secureCookie)).toBe(
      'session=abc; Path=/; Secure; HttpOnly; SameSite=Lax',
    );
  });

  it('指定した属性だけを含める', () => {
    expect(buildSetCookie('theme', 'dark', { secure: false, httpOnly: false, sameSite: 'None' })).toBe(
      'theme=dark; Path=/; SameSite=None',
    );
  });
});
