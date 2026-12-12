import type { DesignProfile } from '../lib/review';
import {
  AUTH_LABEL,
  AUTH_LABEL_EN,
  AUTH_VALUES,
  DB_LABEL,
  DB_LABEL_EN,
  DB_VALUES,
  EXPOSURE_LABEL,
  EXPOSURE_LABEL_EN,
  EXPOSURE_VALUES,
  NETWORK_LABEL,
  NETWORK_LABEL_EN,
  NETWORK_VALUES,
  TRI_LABEL,
  TRI_LABEL_EN,
} from '../lib/review';

type Lang = 'ja' | 'en';

interface Field {
  key: keyof DesignProfile;
  label: string;
  hint: string;
  options: { value: string; text: string }[];
}

function triOptions(lang: Lang) {
  const labels = lang === 'en' ? TRI_LABEL_EN : TRI_LABEL;
  return (['yes', 'no', 'unknown'] as const).map((value) => ({ value, text: labels[value] }));
}

function fields(lang: Lang): Field[] {
  const en = lang === 'en';
  const exposure = en ? EXPOSURE_LABEL_EN : EXPOSURE_LABEL;
  const auth = en ? AUTH_LABEL_EN : AUTH_LABEL;
  const network = en ? NETWORK_LABEL_EN : NETWORK_LABEL;
  const db = en ? DB_LABEL_EN : DB_LABEL;
  return [
    {
      key: 'exposure',
      label: en ? 'Who can reach it' : '誰から到達できるか',
      hint: en ? 'Internet-facing, intranet only, or local to the device.' : 'インターネット公開か、社内限定か、端末内か。',
      options: EXPOSURE_VALUES.map((v) => ({ value: v, text: exposure[v] })),
    },
    {
      key: 'auth',
      label: en ? 'How users authenticate' : '利用者の認証',
      hint: en ? 'The login method. Leave it as “Unknown” if you are not sure.' : 'ログインの方式。不明なら「不明」のままにします。',
      options: AUTH_VALUES.map((v) => ({ value: v, text: auth[v] })),
    },
    {
      key: 'personalData',
      label: en ? 'Does it handle personal data' : '個人情報を扱うか',
      hint: en ? 'Names, contact details, contracts, history, and so on.' : '氏名・連絡先・契約・履歴など。',
      options: triOptions(lang),
    },
    {
      key: 'externalCalls',
      label: en ? 'Does it call external services' : '外部サービスへ通信するか',
      hint: en ? 'External APIs, payments, image fetching, and so on.' : '外部 API・決済・画像取得など。',
      options: triOptions(lang),
    },
    {
      key: 'adminPath',
      label: en ? 'Are there admin features' : '管理機能があるか',
      hint: en ? 'Admin screens or APIs for operators.' : '管理者向けの画面や API があるか。',
      options: triOptions(lang),
    },
    {
      key: 'network',
      label: en ? 'Network separation' : 'ネットワーク分離',
      hint: en ? 'Paths to the database, admin systems, and external services.' : 'DB・管理系・外部サービスとの経路。',
      options: NETWORK_VALUES.map((v) => ({ value: v, text: network[v] })),
    },
    {
      key: 'waf',
      label: en ? 'Edge protection such as a WAF' : 'WAF などの入口防御',
      hint: en ? 'Whether detection or blocking exists at the edge.' : '検知・遮断の仕組みがあるか。',
      options: triOptions(lang),
    },
    {
      key: 'dbPrivilege',
      label: en ? 'Database privileges' : 'DB 接続の権限',
      hint: en ? 'The privileges of the database user the app connects with.' : 'アプリが使う DB ユーザーの権限。',
      options: DB_VALUES.map((v) => ({ value: v, text: db[v] })),
    },
    {
      key: 'tls',
      label: en ? 'TLS termination' : 'TLS 終端',
      hint: en ? 'Whether requests are received over HTTPS.' : 'HTTPS で受けているか。',
      options: triOptions(lang),
    },
  ];
}

export function ProfileForm({
  idPrefix,
  value,
  onChange,
  lang = 'ja',
}: {
  idPrefix: string;
  value: DesignProfile;
  onChange: (profile: DesignProfile) => void;
  lang?: Lang;
}) {
  return (
    <div className="profile-grid">
      {fields(lang).map((field) => {
        const id = `${idPrefix}-${field.key}`;
        return (
          <div className="field" key={field.key}>
            <label htmlFor={id}>{field.label}</label>
            <select
              id={id}
              value={value[field.key] as string}
              onChange={(event) => onChange({ ...value, [field.key]: event.target.value })}
            >
              {field.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.text}
                </option>
              ))}
            </select>
            <span className="field__hint">{field.hint}</span>
          </div>
        );
      })}
    </div>
  );
}

export function profileSummary(profile: DesignProfile, lang: Lang = 'ja'): string {
  const en = lang === 'en';
  return [
    en ? EXPOSURE_LABEL_EN[profile.exposure] : EXPOSURE_LABEL[profile.exposure],
    en ? AUTH_LABEL_EN[profile.auth] : AUTH_LABEL[profile.auth],
    en ? `${NETWORK_LABEL_EN[profile.network]} separation` : `${NETWORK_LABEL[profile.network]}の分離`,
    `DB ${en ? DB_LABEL_EN[profile.dbPrivilege] : DB_LABEL[profile.dbPrivilege]}`,
  ].join(' / ');
}
