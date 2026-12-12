import type { ReactNode } from 'react';
import { useShell } from '../lib/lang';

export interface DemoFrameProps {
  title: string;
  intro: string;
  children: ReactNode;
  footnote?: string;
}

const DEFAULT_FOOT_JA =
  '固定のダミーデータのみを使用します。外部への通信・任意コードの実行・実データベースへの接続は行いません。';
const DEFAULT_FOOT_EN =
  'Only fixed dummy data is used. No external requests, arbitrary code execution or real database connections happen.';

export function DemoFrame({ title, intro, children, footnote }: DemoFrameProps) {
  const { lang } = useShell();
  const en = lang === 'en';
  return (
    <figure className="demo">
      <div className="demo__head">
        <p className="demo__badge">
          <span aria-hidden="true">◐</span> {en ? 'Simulated demo' : '模擬デモ'}
        </p>
        <h3 className="demo__title">{title}</h3>
        <p className="demo__intro">{intro}</p>
      </div>
      <div className="demo__body">{children}</div>
      <figcaption className="demo__foot">{footnote ?? (en ? DEFAULT_FOOT_EN : DEFAULT_FOOT_JA)}</figcaption>
    </figure>
  );
}
