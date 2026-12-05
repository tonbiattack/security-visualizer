import type { Reference } from '../types';

const SOURCE_LABEL: Record<Reference['source'], string> = {
  MDN: 'MDN',
  OWASP: 'OWASP',
  RFC: 'RFC',
  WHATWG: 'WHATWG',
  W3C: 'W3C',
  その他: '参考',
};

export function ReferenceList({ references }: { references: Reference[] }) {
  return (
    <ul className="refs">
      {references.map((reference) => (
        <li key={reference.url} className="refs__item">
          <span className={`refs__source refs__source--${reference.source}`}>
            {SOURCE_LABEL[reference.source]}
          </span>
          <a href={reference.url} target="_blank" rel="noopener noreferrer">
            {reference.title}
            <span className="visually-hidden">（新しいタブで開きます）</span>
            <span aria-hidden="true" className="refs__ext">
              ↗
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
