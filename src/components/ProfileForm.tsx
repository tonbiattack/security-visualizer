import type { DesignProfile } from '../lib/review';
import {
  AUTH_LABEL,
  AUTH_VALUES,
  DB_LABEL,
  DB_VALUES,
  EXPOSURE_LABEL,
  EXPOSURE_VALUES,
  NETWORK_LABEL,
  NETWORK_VALUES,
  TRI_LABEL,
} from '../lib/review';

interface Field {
  key: keyof DesignProfile;
  label: string;
  hint: string;
  options: { value: string; text: string }[];
}

function triOptions() {
  return (['yes', 'no', 'unknown'] as const).map((value) => ({ value, text: TRI_LABEL[value] }));
}

const FIELDS: Field[] = [
  { key: 'exposure', label: '誰から到達できるか', hint: 'インターネット公開か、社内限定か、端末内か。', options: EXPOSURE_VALUES.map((v) => ({ value: v, text: EXPOSURE_LABEL[v] })) },
  { key: 'auth', label: '利用者の認証', hint: 'ログインの方式。不明なら「不明」のままにします。', options: AUTH_VALUES.map((v) => ({ value: v, text: AUTH_LABEL[v] })) },
  { key: 'personalData', label: '個人情報を扱うか', hint: '氏名・連絡先・契約・履歴など。', options: triOptions() },
  { key: 'externalCalls', label: '外部サービスへ通信するか', hint: '外部 API・決済・画像取得など。', options: triOptions() },
  { key: 'adminPath', label: '管理機能があるか', hint: '管理者向けの画面や API があるか。', options: triOptions() },
  { key: 'network', label: 'ネットワーク分離', hint: 'DB・管理系・外部サービスとの経路。', options: NETWORK_VALUES.map((v) => ({ value: v, text: NETWORK_LABEL[v] })) },
  { key: 'waf', label: 'WAF などの入口防御', hint: '検知・遮断の仕組みがあるか。', options: triOptions() },
  { key: 'dbPrivilege', label: 'DB 接続の権限', hint: 'アプリが使う DB ユーザーの権限。', options: DB_VALUES.map((v) => ({ value: v, text: DB_LABEL[v] })) },
  { key: 'tls', label: 'TLS 終端', hint: 'HTTPS で受けているか。', options: triOptions() },
];

export function ProfileForm({
  idPrefix,
  value,
  onChange,
}: {
  idPrefix: string;
  value: DesignProfile;
  onChange: (profile: DesignProfile) => void;
}) {
  return (
    <div className="profile-grid">
      {FIELDS.map((field) => {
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

export function profileSummary(profile: DesignProfile): string {
  return [
    EXPOSURE_LABEL[profile.exposure],
    AUTH_LABEL[profile.auth],
    `${NETWORK_LABEL[profile.network]}の分離`,
    `DB ${DB_LABEL[profile.dbPrivilege]}`,
  ].join(' / ');
}
