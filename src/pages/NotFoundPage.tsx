import { Link } from 'react-router-dom';
import { useShell } from '../lib/lang';

export function NotFoundPage() {
  const { lang } = useShell();
  const en = lang === 'en';
  return (
    <div className="notfound">
      <p className="eyebrow">404</p>
      <h1>{en ? 'Page not found' : 'ページが見つかりません'}</h1>
      <p>{en ? 'The URL may have changed or the page may have been removed.' : 'URL が変わったか、削除された可能性があります。'}</p>
      <Link className="btn btn--primary" to="/">
        {en ? 'Back to lessons' : '教材一覧へ戻る'}
      </Link>
    </div>
  );
}
