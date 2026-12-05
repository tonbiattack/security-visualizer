import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="notfound">
      <p className="eyebrow">404</p>
      <h1>ページが見つかりません</h1>
      <p>URL が変わったか、削除された可能性があります。</p>
      <Link className="btn btn--primary" to="/">
        教材一覧へ戻る
      </Link>
    </div>
  );
}
