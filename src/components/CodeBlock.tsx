import { useEffect, useRef, useState } from 'react';
import { tokenize } from '../lib/highlight';
import { useShell } from '../lib/lang';

export interface CodeBlockProps {
  title: string;
  code: string;
  lang?: string;
  tone?: 'bad' | 'good' | 'neutral';
  note?: string;
}

export function CodeBlock({ title, code, lang: language = 'text', tone = 'neutral', note }: CodeBlockProps) {
  const { lang } = useShell();
  const en = lang === 'en';
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState('copied');
    } catch {
      setState('error');
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  }

  const toneLabel = en
    ? tone === 'bad'
      ? 'Vulnerable example'
      : tone === 'good'
        ? 'Fixed example'
        : 'Code'
    : tone === 'bad'
      ? '脆弱な例'
      : tone === 'good'
        ? '修正例'
        : 'コード';
  const tokens = tokenize(code, language);

  return (
    <div className={`code code--${tone}`}>
      <div className="code__head">
        <div className="code__title">
          <span className="code__tone">{toneLabel}</span>
          <span>{title}</span>
        </div>
        <div className="code__actions">
          <span className="code__lang">{language}</span>
          <button type="button" className="code__copy" onClick={copy} aria-label={en ? `Copy ${title}` : `${title} をコピー`}>
            {state === 'copied' ? (en ? 'Copied' : 'コピー済み') : en ? 'Copy' : 'コピー'}
          </button>
        </div>
      </div>
      <pre className="code__pre" tabIndex={0} aria-label={en ? `${title} code` : `${title} のコード`}>
        <code>
          {tokens.map((token, index) => (
            <span key={index} className={`tok tok--${token.kind}`}>
              {token.text}
            </span>
          ))}
        </code>
      </pre>
      {note ? <p className="code__note">{note}</p> : null}
      <p className="visually-hidden" role="status">
        {state === 'copied'
          ? en
            ? 'Code copied.'
            : 'コードをコピーしました。'
          : state === 'error'
            ? en
              ? 'Could not copy.'
              : 'コピーできませんでした。'
            : ''}
      </p>
    </div>
  );
}
