import type { Lang } from './i18n';

export type SinkContext = 'html-text' | 'attribute' | 'js-string' | 'url';

interface SinkCopy {
  label: string;
  guidance: string;
}

const SINK_CONTEXTS: { id: SinkContext; where: string; whereEn: string }[] = [
  {
    id: 'html-text',
    where: '<p>ここに出力</p>',
    whereEn: '<p>output here</p>',
  },
  {
    id: 'attribute',
    where: '<a title="ここに出力">',
    whereEn: '<a title="output here">',
  },
  {
    id: 'js-string',
    where: '<script>const name = "ここに出力";</script>',
    whereEn: '<script>const name = "output here";</script>',
  },
  {
    id: 'url',
    where: '<a href="/search?q=ここに出力">',
    whereEn: '<a href="/search?q=output here">',
  },
];

const SINK_COPY: Record<Lang, Record<SinkContext, SinkCopy>> = {
  ja: {
    'html-text': {
      label: 'HTML の本文',
      guidance: 'HTML として解釈される位置。文字参照へ変換するか、テキストノードとして挿入します。',
    },
    attribute: {
      label: 'HTML 属性値',
      guidance: '引用符を閉じられると属性を追加できます。引用符を含めて文字参照へ変換します。',
    },
    'js-string': {
      label: 'JavaScript の文字列',
      guidance: 'JavaScript の文法として解釈されます。文字列リテラルとして安全に埋め込む必要があります。',
    },
    url: {
      label: 'URL のパラメータ',
      guidance: 'URL の構造を壊さないようパーセントエンコードします。javascript: などのスキームも検証します。',
    },
  },
  en: {
    'html-text': {
      label: 'HTML text',
      guidance: 'The value is parsed as HTML. Convert it to character references, or insert it as a text node.',
    },
    attribute: {
      label: 'HTML attribute value',
      guidance: 'Closing the quote lets the input add attributes. Escape quotes together with the other characters.',
    },
    'js-string': {
      label: 'JavaScript string',
      guidance: 'The value is parsed as JavaScript. It has to be embedded as a safe string literal.',
    },
    url: {
      label: 'URL parameter',
      guidance: 'Percent-encode the value so it cannot break the URL, and validate schemes such as javascript:.',
    },
  },
};

export function sinkContexts(lang: Lang): {
  id: SinkContext;
  label: string;
  where: string;
  guidance: string;
}[] {
  return SINK_CONTEXTS.map((context) => ({
    id: context.id,
    where: lang === 'en' ? context.whereEn : context.where,
    ...SINK_COPY[lang][context.id],
  }));
}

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

const INTERPRETATION: Record<Lang, Record<'escaped' | 'js' | 'url' | 'markup' | 'plain', string>> = {
  ja: {
    escaped: '入力は文字列として扱われ、タグや属性としては解釈されません。画面には入力した文字がそのまま表示されます。',
    js: '文字列リテラルの外側に出られると、任意の JavaScript として実行されます（この教材では実行しません）。',
    url: 'URL の構造が壊れ、別のパラメータの追加や javascript: スキームへの差し替えが起こり得ます（この教材では遷移しません）。',
    markup: 'タグとして解釈され、イベントハンドラが仕込まれた要素が生成されます（この教材では実行しません）。',
    plain: 'タグとして解釈されます。入力に応じて要素が生成されます。',
  },
  en: {
    escaped:
      'The input is treated as text and is not parsed as tags or attributes. The characters appear on the page exactly as typed.',
    js: 'Once the value escapes the string literal, it runs as arbitrary JavaScript (this lesson never executes it).',
    url: 'The URL structure can break: another parameter can be added, or the scheme swapped for javascript: (this lesson never navigates).',
    markup: 'The input is parsed as markup, producing an element with an event handler attached (this lesson never executes it).',
    plain: 'Valid markup is parsed and produces elements based on the input.',
  },
};

export function previewRender(
  context: SinkContext,
  input: string,
  escaped: boolean,
  lang: Lang = 'ja',
): RenderPreview {
  const output = escaped ? escapeFor(context, input) : input;
  const hasMarker = XSS_MARKERS.some((re) => re.test(input));
  const breaksContext =
    (context === 'js-string' && /["'\\\n\r]/.test(input)) ||
    (context === 'url' && /[&\s?#]|javascript:/i.test(input));
  const dangerous = !escaped && (hasMarker || breaksContext);

  const text = INTERPRETATION[lang];
  let interpretation: string;
  if (escaped) {
    interpretation = text.escaped;
  } else if (context === 'js-string') {
    interpretation = text.js;
  } else if (context === 'url') {
    interpretation = text.url;
  } else if (dangerous) {
    interpretation = text.markup;
  } else {
    interpretation = text.plain;
  }

  return { interpretation, display: output, dangerous };
}
