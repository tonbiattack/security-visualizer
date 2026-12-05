export type SinkContext = 'html-text' | 'attribute' | 'js-string' | 'url';

export const SINK_CONTEXTS: {
  id: SinkContext;
  label: string;
  where: string;
  guidance: string;
}[] = [
  {
    id: 'html-text',
    label: 'HTML の本文',
    where: '<p>ここに出力</p>',
    guidance: 'HTML として解釈される位置。文字参照へ変換するか、テキストノードとして挿入します。',
  },
  {
    id: 'attribute',
    label: 'HTML 属性値',
    where: '<a title="ここに出力">',
    guidance: '引用符を閉じられると属性を追加できます。引用符を含めて文字参照へ変換します。',
  },
  {
    id: 'js-string',
    label: 'JavaScript の文字列',
    where: '<script>const name = "ここに出力";</script>',
    guidance: 'JavaScript の文法として解釈されます。文字列リテラルとして安全に埋め込む必要があります。',
  },
  {
    id: 'url',
    label: 'URL のパラメータ',
    where: '<a href="/search?q=ここに出力">',
    guidance: 'URL の構造を壊さないようパーセントエンコードします。javascript: などのスキームも検証します。',
  },
];

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch] ?? ch);
}

/** 文脈に応じたエスケープ。教材内の「安全な出力」を再現するための関数。 */
export function escapeFor(context: SinkContext, input: string): string {
  switch (context) {
    case 'html-text':
    case 'attribute':
      return escapeHtml(input);
    case 'js-string':
      return JSON.stringify(input)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
    case 'url':
      return encodeURIComponent(input);
  }
}

export interface RenderPreview {
  /** ブラウザが解釈した結果の説明（コードは実行しない）。 */
  interpretation: string;
  /** 画面に文字として表示するための文字列。 */
  display: string;
  dangerous: boolean;
}

const XSS_MARKERS = [/<script/i, /onerror\s*=/i, /onload\s*=/i, /javascript:/i, /<img/i, /<svg/i];

export function previewRender(
  context: SinkContext,
  input: string,
  escaped: boolean,
): RenderPreview {
  const output = escaped ? escapeFor(context, input) : input;
  const hasMarker = XSS_MARKERS.some((re) => re.test(input));
  const breaksContext =
    (context === 'js-string' && /["'\\\n\r]/.test(input)) ||
    (context === 'url' && /[&\s?#]|javascript:/i.test(input));
  const dangerous = !escaped && (hasMarker || breaksContext);

  let interpretation: string;
  if (escaped) {
    interpretation =
      '入力は文字列として扱われ、タグや属性としては解釈されません。画面には入力した文字がそのまま表示されます。';
  } else if (context === 'js-string') {
    interpretation =
      '文字列リテラルの外側に出られると、任意の JavaScript として実行されます（この教材では実行しません）。';
  } else if (context === 'url') {
    interpretation =
      'URL の構造が壊れ、別のパラメータの追加や javascript: スキームへの差し替えが起こり得ます（この教材では遷移しません）。';
  } else if (dangerous) {
    interpretation =
      'タグとして解釈され、イベントハンドラが仕込まれた要素が生成されます（この教材では実行しません）。';
  } else {
    interpretation = 'タグとして解釈されます。入力に応じて要素が生成されます。';
  }

  return { interpretation, display: output, dangerous };
}
