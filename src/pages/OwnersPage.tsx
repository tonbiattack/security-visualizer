import { Link, useSearchParams } from 'react-router-dom';
import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { OWNERSHIP_MAP, ROLES } from '../data/practice/roles';
import { OWNERSHIP_EN, ROLE_EN } from '../data/practice/rolesI18n';
import { ROLE_ORDER } from '../lib/practice';
import { useShell } from '../lib/lang';

const ROLE_LABEL = new Map(ROLES.map((role) => [role.id, role.label]));

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '対策の持ち主',
    title: '対策の持ち主',
    lead: '各教材の対策を「誰が持ち、誰が一緒に確認するか」を役割で整理します。役割は職種名ではなく、責任の種類です。組織名や個人名は扱わず、実際の担当割りはチームの体制に合わせて決めてください。',
    rolesTitle: '役割の定義',
    tableTitle: '教材ごとの持ち主',
    selectLabel: '教材を選ぶ',
    primary: '主担当',
    joint: '共同',
    confirm: '確認・相談',
    verify: '実施後の確認',
    note: '1 つの対策を複数の役割が分担する場合、どちらが「決める」のかを先に決めないと、窓口の往復で止まります。ここでは主担当を 1 つ以上置き、共同は確認の相手として示しています。対策の移植や設定変更が、責任の空白地帯に落ちていないかを点検する用途を想定しています。',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Who owns the fix',
    title: 'Who owns the fix',
    lead: 'For each lesson this page lays out, by role, who owns the fix and who checks it together. Roles describe a kind of responsibility, not a job title. No organization or person names are used; decide the actual assignments within your team structure.',
    rolesTitle: 'Role definitions',
    tableTitle: 'Ownership by lesson',
    selectLabel: 'Choose a lesson',
    primary: 'Owner',
    joint: 'Joint',
    confirm: 'Confirm with',
    verify: 'Verify after',
    note: 'When several roles share one fix, decide up front who makes the call, or the work stalls in hand-offs. Each item here has at least one owner, and joint roles are shown as the people to check with. Use this to see whether a port or a configuration change has fallen into a gap with no owner.',
  },
} as const;

export function OwnersPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('lesson');
  const slug = requested && OWNERSHIP_MAP.has(requested) ? requested : LESSONS[0].slug;
  const ownership = OWNERSHIP_MAP.get(slug);
  const enOwnership = OWNERSHIP_EN[slug];

  function select(value: string) {
    const params = new URLSearchParams(searchParams);
    params.set('lesson', value);
    setSearchParams(params, { replace: true });
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'breadcrumb' : 'パンくず'}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="owners-roles">
        <h2 id="owners-roles" className="section-title">
          <span className="section-title__no">01</span>
          {text.rolesTitle}
        </h2>
        <dl className="role-list">
          {ROLE_ORDER.map((id) => {
            const role = ROLES.find((item) => item.id === id);
            if (!role) return null;
            const en = ROLE_EN[id];
            return (
              <div key={id} className="role-list__item">
                <dt>{lang === 'en' ? en.label : role.label}</dt>
                <dd>{lang === 'en' ? en.scope : role.scope}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="block" aria-labelledby="owners-table">
        <h2 id="owners-table" className="section-title">
          <span className="section-title__no">02</span>
          {text.tableTitle}
        </h2>

        <label className="field field--select">
          <span className="field__label">{text.selectLabel}</span>
          <select value={slug} onChange={(event) => select(event.target.value)}>
            {LESSONS.filter((lesson) => OWNERSHIP_MAP.has(lesson.slug)).map((lesson) => (
              <option key={lesson.slug} value={lesson.slug}>
                {lang === 'en' ? (LESSON_EN[lesson.slug]?.title ?? lesson.title) : lesson.title}
              </option>
            ))}
          </select>
        </label>

        {ownership ? (
          <div className="owners-grid">
            {ownership.items.map((item, index) => {
              const enItem = enOwnership?.[index];
              const measure = lang === 'en' && enItem ? enItem.measure : item.measure;
              const confirm = lang === 'en' && enItem ? enItem.confirm : item.confirm;
              const verify = lang === 'en' && enItem ? enItem.verify : item.verify;
              return (
                <article key={item.measure} className="owner-card">
                  <h3 className="owner-card__title">{measure}</h3>
                  <p className="owner-card__roles">
                    <span className="owner-card__label">{text.primary}</span>
                    {item.roles.map((role) => (
                      <span key={role} className="role-chip">
                        {lang === 'en' ? ROLE_EN[role].label : ROLE_LABEL.get(role)}
                      </span>
                    ))}
                    {item.joint ? (
                      <>
                        <span className="owner-card__label">{text.joint}</span>
                        {item.joint.map((role) => (
                          <span key={role} className="role-chip role-chip--joint">
                            {lang === 'en' ? ROLE_EN[role].label : ROLE_LABEL.get(role)}
                          </span>
                        ))}
                      </>
                    ) : null}
                  </p>
                  <p className="owner-card__line">
                    <span className="owner-card__label">{text.confirm}</span>
                    {confirm}
                  </p>
                  <p className="owner-card__line">
                    <span className="owner-card__label">{text.verify}</span>
                    {verify}
                  </p>
                </article>
              );
            })}
          </div>
        ) : null}

        <p className="note">{text.note}</p>
      </section>
    </article>
  );
}
