import type { Reference } from '../types';
import { useShell } from '../lib/lang';

const SOURCE_LABEL: Record<Reference['source'], string> = {
  MDN: 'MDN',
  OWASP: 'OWASP',
  RFC: 'RFC',
  WHATWG: 'WHATWG',
  NIST: 'NIST',
  W3C: 'W3C',
  その他: '参考',
};

export function ReferenceList({ references }: { references: Reference[] }) {
  const { lang } = useShell();
  const en = lang === 'en';
  return (
    <ul className="refs">
      {references.map((reference) => (
        <li key={reference.url} className="refs__item">
          <span className={`refs__source refs__source--${reference.source}`}>
            {en && reference.source === 'その他' ? 'Other' : SOURCE_LABEL[reference.source]}
          </span>
          <a href={reference.url} target="_blank" rel="noopener noreferrer">
            {en && reference.titleEn ? reference.titleEn : reference.title}
            <span className="visually-hidden">{en ? '(opens in a new tab)' : '（新しいタブで開きます）'}</span>
            <span aria-hidden="true" className="refs__ext">
              ↗
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
