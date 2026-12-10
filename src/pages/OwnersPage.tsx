import { Link, useSearchParams } from 'react-router-dom';
import { LESSONS } from '../data/lessons';
import { OWNERSHIP_MAP, ROLES } from '../data/practice/roles';
import { ROLE_ORDER } from '../lib/practice';

const ROLE_LABEL = new Map(ROLES.map((role) => [role.id, role.label]));

export function OwnersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('lesson');
  const slug = requested && OWNERSHIP_MAP.has(requested) ? requested : LESSONS[0].slug;
  const ownership = OWNERSHIP_MAP.get(slug);

  function select(value: string) {
    const params = new URLSearchParams(searchParams);
    params.set('lesson', value);
    setSearchParams(params, { replace: true });
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">対策の持ち主</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">対策の持ち主</h1>
        <p className="lesson__summary">
          各教材の対策を「誰が持ち、誰が一緒に確認するか」を役割で整理します。役割は職種名ではなく、
          責任の種類です。組織名や個人名は扱わず、実際の担当割りはチームの体制に合わせて決めてください。
        </p>
      </header>

      <section className="block" aria-labelledby="owners-roles">
        <h2 id="owners-roles" className="section-title">
          <span className="section-title__no">01</span>役割の定義
        </h2>
        <dl className="role-list">
          {ROLE_ORDER.map((id) => {
            const role = ROLES.find((item) => item.id === id);
            return role ? (
              <div key={id} className="role-list__item">
                <dt>{role.label}</dt>
                <dd>{role.scope}</dd>
              </div>
            ) : null;
          })}
        </dl>
      </section>

      <section className="block" aria-labelledby="owners-table">
        <h2 id="owners-table" className="section-title">
          <span className="section-title__no">02</span>教材ごとの持ち主
        </h2>

        <label className="field field--select">
          <span className="field__label">教材を選ぶ</span>
          <select value={slug} onChange={(event) => select(event.target.value)}>
            {LESSONS.filter((lesson) => OWNERSHIP_MAP.has(lesson.slug)).map((lesson) => (
              <option key={lesson.slug} value={lesson.slug}>
                {lesson.title}
              </option>
            ))}
          </select>
        </label>

        {ownership ? (
          <div className="owners-grid">
            {ownership.items.map((item) => (
              <article key={item.measure} className="owner-card">
                <h3 className="owner-card__title">{item.measure}</h3>
                <p className="owner-card__roles">
                  <span className="owner-card__label">主担当</span>
                  {item.roles.map((role) => (
                    <span key={role} className="role-chip">
                      {ROLE_LABEL.get(role)}
                    </span>
                  ))}
                  {item.joint ? (
                    <>
                      <span className="owner-card__label">共同</span>
                      {item.joint.map((role) => (
                        <span key={role} className="role-chip role-chip--joint">
                          {ROLE_LABEL.get(role)}
                        </span>
                      ))}
                    </>
                  ) : null}
                </p>
                <p className="owner-card__line">
                  <span className="owner-card__label">確認・相談</span>
                  {item.confirm}
                </p>
                <p className="owner-card__line">
                  <span className="owner-card__label">実施後の確認</span>
                  {item.verify}
                </p>
              </article>
            ))}
          </div>
        ) : null}

        <p className="note">
          1 つの対策を複数の役割が分担する場合、どちらが「決める」のかを先に決めないと、
          窓口の往復で止まります。ここでは主担当を 1 つ以上置き、共同は確認の相手として示しています。
          対策の移植や設定変更が、責任の空白地帯に落ちていないかを点検する用途を想定しています。
        </p>
      </section>
    </article>
  );
}
