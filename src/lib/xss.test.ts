import { describe, expect, it } from 'vitest';
import { escapeFor, escapeHtml, previewRender, sinkContexts } from './xss';

describe('escapeHtml', () => {
  it('5 つの特殊文字を実体参照へ変換する', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    );
  });

  it('通常の文字はそのまま返す', () => {
    expect(escapeHtml('検索結果 42 件')).toBe('検索結果 42 件');
  });
});

describe('escapeFor', () => {
  it('HTML の本文と属性値は文字参照へ変換する', () => {
    expect(escapeFor('html-text', '<b>x</b>')).toBe('&lt;b&gt;x&lt;/b&gt;');
    expect(escapeFor('attribute', '" onmouseover="alert(1)')).toContain('&quot;');
  });

  it('JavaScript の文字列は引用符で囲み、タグを \\u エスケープする', () => {
    const escaped = escapeFor('js-string', `</script><script>alert(1)</script>`);
    expect(escaped.startsWith('"')).toBe(true);
    expect(escaped).toContain('\\u003c');
    expect(escaped).not.toContain('</script>');
  });

  it('URL のパラメータはパーセントエンコードする', () => {
    expect(escapeFor('url', 'a b&c=d')).toBe('a%20b%26c%3Dd');
  });
});

describe('previewRender', () => {
  it('エスケープすると危険フラグは立たない', () => {
    const preview = previewRender('html-text', '<img src=x onerror=alert(1)>', true);
    expect(preview.dangerous).toBe(false);
    expect(preview.display).toContain('&lt;img');
  });

  it('エスケープしないとタグとして解釈される', () => {
    const preview = previewRender('html-text', '<img src=x onerror=alert(1)>', false);
    expect(preview.dangerous).toBe(true);
    expect(preview.interpretation).toContain('イベントハンドラ');
  });

  it('JavaScript の文脈では文字列の外に出られる危険を説明する', () => {
    const preview = previewRender('js-string', `'; alert(1);//`, false);
    expect(preview.dangerous).toBe(true);
    expect(preview.interpretation).toContain('JavaScript');
  });

  it('マーカーの無い入力は危険と判定しない', () => {
    const preview = previewRender('html-text', 'ふつうの検索語', false);
    expect(preview.dangerous).toBe(false);
  });
});

describe('sinkContexts', () => {
  it('4 つの出力文脈を定義している', () => {
    expect(sinkContexts('ja').map((context) => context.id)).toEqual([
      'html-text',
      'attribute',
      'js-string',
      'url',
    ]);
    for (const context of sinkContexts('ja')) {
      expect(context.guidance.length).toBeGreaterThan(10);
    }
  });
});

