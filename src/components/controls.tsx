import type { ReactNode } from 'react';

export function Switch({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={`switch${disabled ? ' is-disabled' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
      <span className="switch__text">
        <span className="switch__label">{label}</span>
        {hint ? <span className="switch__hint">{hint}</span> : null}
      </span>
    </label>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  detail?: string;
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  compact,
}: {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  compact?: boolean;
}) {
  return (
    <fieldset className={`segmented${compact ? ' segmented--compact' : ''}`}>
      <legend className="segmented__legend">{label}</legend>
      <div className="segmented__options">
        {options.map((option) => (
          <label
            key={option.value}
            className={`segmented__option${option.value === value ? ' is-active' : ''}`}
          >
            <input
              type="radio"
              name={label}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className="segmented__label">{option.label}</span>
            {option.detail ? <span className="segmented__detail">{option.detail}</span> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Verdict({
  tone,
  title,
  tag,
  children,
}: {
  tone: 'ok' | 'bad' | 'warn' | 'info';
  title: string;
  /** 判定タグの文言（省略時は日本語） */
  tag?: string;
  children: ReactNode;
}) {
  const label = tag ?? (tone === 'ok' ? '安全' : tone === 'bad' ? '危険' : tone === 'warn' ? '注意' : '情報');
  return (
    <div className={`verdict verdict--${tone}`} role="status">
      <p className="verdict__head">
        <span className="verdict__tag">{label}</span>
        <span className="verdict__title">{title}</span>
      </p>
      <div className="verdict__body">{children}</div>
    </div>
  );
}

export function NoteList({ items, label }: { items: string[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <div className="notes">
      <p className="notes__label">{label}</p>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  id,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  id: string;
}) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}

export type KeyValueRow = { key: string; value: ReactNode } | readonly [string, ReactNode];

function isRowTuple(row: KeyValueRow): row is readonly [string, ReactNode] {
  return Array.isArray(row);
}

export function KeyValue({ rows }: { rows: KeyValueRow[] }) {
  return (
    <dl className="kv">
      {rows.map((row, index) => {
        const key = isRowTuple(row) ? row[0] : row.key;
        const value = isRowTuple(row) ? row[1] : row.value;
        return (
          <div className="kv__row" key={`${key}-${index}`}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
