import type { ReactNode } from 'react';

export interface DemoFrameProps {
  title: string;
  intro: string;
  children: ReactNode;
  footnote?: string;
}

export function DemoFrame({ title, intro, children, footnote }: DemoFrameProps) {
  return (
    <figure className="demo">
      <div className="demo__head">
        <p className="demo__badge">
          <span aria-hidden="true">◐</span> 模擬デモ
        </p>
        <h3 className="demo__title">{title}</h3>
        <p className="demo__intro">{intro}</p>
      </div>
      <div className="demo__body">{children}</div>
      <figcaption className="demo__foot">
        {footnote ??
          '固定のダミーデータのみを使用します。外部への通信・任意コードの実行・実データベースへの接続は行いません。'}
      </figcaption>
    </figure>
  );
}
