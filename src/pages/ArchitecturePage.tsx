import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { Segmented } from '../components/controls';
import {
  ARCH_DEFAULT,
  ARCH_STATUS_META,
  ARCH_STATUS_META_EN,
  simulateArchitecture,
} from '../data/practice/architecture';
import {
  type ArchAuth,
  type ArchBackend,
  type ArchEdge,
  type ArchExposure,
  type ArchInput,
  type ArchIsolation,
  type ArchStatus,
} from '../lib/practice';
import { useShell } from '../lib/lang';

const STATUS_ORDER: ArchStatus[] = ['reachable', 'conditional', 'unknown', 'hard'];

const OPTIONS = {
  ja: {
    exposure: [
      { value: 'internet', label: 'インターネット公開' },
      { value: 'vpn', label: 'VPN 経由' },
      { value: 'office', label: '社内のみ' },
    ],
    auth: [
      { value: 'none', label: 'なし' },
      { value: 'password', label: 'パスワード' },
      { value: 'mfa', label: 'MFA' },
      { value: 'oauth', label: '外部 IdP' },
    ],
    edge: [
      { value: 'none', label: 'なし' },
      { value: 'waf', label: 'WAF' },
      { value: 'apigw', label: 'API ゲートウェイ' },
    ],
    backend: [
      { value: 'public', label: '公開' },
      { value: 'private', label: '非公開' },
    ],
    isolation: [
      { value: 'shared', label: '共有' },
      { value: 'segmented', label: 'セグメント分離' },
      { value: 'isolated', label: '外向き通信を分離' },
    ],
    fetchesUrls: [
      { value: 'yes', label: 'あり' },
      { value: 'no', label: 'なし' },
    ],
  },
  en: {
    exposure: [
      { value: 'internet', label: 'Public internet' },
      { value: 'vpn', label: 'Via VPN' },
      { value: 'office', label: 'Internal only' },
    ],
    auth: [
      { value: 'none', label: 'None' },
      { value: 'password', label: 'Password' },
      { value: 'mfa', label: 'MFA' },
      { value: 'oauth', label: 'External IdP' },
    ],
    edge: [
      { value: 'none', label: 'None' },
      { value: 'waf', label: 'WAF' },
      { value: 'apigw', label: 'API gateway' },
    ],
    backend: [
      { value: 'public', label: 'Public' },
      { value: 'private', label: 'Not public' },
    ],
    isolation: [
      { value: 'shared', label: 'Shared' },
      { value: 'segmented', label: 'Segmented' },
      { value: 'isolated', label: 'Outbound isolated' },
    ],
    fetchesUrls: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
  },
} as const;

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '構成シミュレーター',
    title: '構成シミュレーター',
    lead: 'システム構成の条件を選ぶと、各リスクの「到達しやすさ」がどう変わるかを確認できます。内部ネットワークや VPN を「安全」と断定せず、成立し得る経路と確認事項を出すための道具です。実際の構成や設定を検証するものではありません。',
    input: '構成の条件',
    labels: {
      exposure: '公開範囲',
      auth: '認証',
      edge: '入口の防御',
      backend: 'アプリの配置',
      isolation: '外部通信の分離',
      fetchesUrls: '外部 URL を取得する機能',
    },
    note: '条件は代表的なものだけです。実際の構成では、リバースプロキシの有無、認可の実装、クラウドのメタデータ設定など、ここに無い要素が結果を左右します。',
    result: '到達しやすさ',
    lesson: '教材',
    resultNote: '「到達しにくい」は安全の証明ではありません。経路の追加、設定の変更、持ち込み端末などで前提は変わります。この結果は設計の会話を始めるための材料として使ってください。',
    breadcrumb: 'パンくず',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Architecture simulator',
    title: 'Architecture simulator',
    lead: 'Choose the conditions of a system setup to see how each risk’s reachability changes. It does not treat an internal network or a VPN as safe by default; it lays out the paths that can exist and what to check. It does not verify a real setup or configuration.',
    input: 'Setup conditions',
    labels: {
      exposure: 'Exposure',
      auth: 'Authentication',
      edge: 'Edge protection',
      backend: 'App placement',
      isolation: 'Outbound isolation',
      fetchesUrls: 'Fetches external URLs',
    },
    note: 'Only representative conditions are covered. In a real setup, a reverse proxy, the authorization implementation, cloud metadata settings and other elements here also affect the result.',
    result: 'Reachability',
    lesson: 'Lesson',
    resultNote: '“Hard to reach” is not proof of safety. New paths, configuration changes or personal devices change the assumptions. Use this result as material for a design conversation.',
    breadcrumb: 'breadcrumb',
  },
} as const;

export function ArchitecturePage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const options = OPTIONS[lang];
  const meta = lang === 'en' ? ARCH_STATUS_META_EN : ARCH_STATUS_META;
  const [input, setInput] = useState<ArchInput>(ARCH_DEFAULT);
  const findings = useMemo(() => simulateArchitecture(input, lang), [input, lang]);
  const counts = useMemo(() => {
    const result: Record<ArchStatus, number> = { reachable: 0, conditional: 0, unknown: 0, hard: 0 };
    for (const finding of findings) result[finding.status] += 1;
    return result;
  }, [findings]);

  function update<K extends keyof ArchInput>(key: K, value: ArchInput[K]) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={text.breadcrumb}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="arch-input">
        <h2 id="arch-input" className="section-title">
          <span className="section-title__no">01</span>
          {text.input}
        </h2>
        <div className="arch-form">
          <Segmented<ArchExposure> label={text.labels.exposure} value={input.exposure} options={[...options.exposure]} onChange={(value) => update('exposure', value)} />
          <Segmented<ArchAuth> label={text.labels.auth} value={input.auth} options={[...options.auth]} onChange={(value) => update('auth', value)} />
          <Segmented<ArchEdge> label={text.labels.edge} value={input.edge} options={[...options.edge]} onChange={(value) => update('edge', value)} />
          <Segmented<ArchBackend> label={text.labels.backend} value={input.backend} options={[...options.backend]} onChange={(value) => update('backend', value)} />
          <Segmented<ArchIsolation> label={text.labels.isolation} value={input.isolation} options={[...options.isolation]} onChange={(value) => update('isolation', value)} />
          <Segmented
            label={text.labels.fetchesUrls}
            value={input.fetchesUrls ? 'yes' : 'no'}
            options={[...options.fetchesUrls]}
            onChange={(value) => update('fetchesUrls', value === 'yes')}
          />
        </div>
        <p className="note">{text.note}</p>
      </section>

      <section className="block" aria-labelledby="arch-result">
        <h2 id="arch-result" className="section-title">
          <span className="section-title__no">02</span>
          {text.result}
        </h2>

        <p className="arch-counts" aria-live="polite">
          {STATUS_ORDER.map((status) => (
            <span key={status} className={`arch-count arch-count--${meta[status].tone}`}>
              {meta[status].label} {counts[status]}
            </span>
          ))}
        </p>

        {STATUS_ORDER.map((status) => {
          const items = findings.filter((finding) => finding.status === status);
          if (items.length === 0) return null;
          return (
            <section key={status} className="arch-group" aria-labelledby={`arch-group-${status}`}>
              <h3 id={`arch-group-${status}`} className="arch-group__title">
                <span className={`status-dot status-dot--${meta[status].tone}`} aria-hidden="true" />
                {meta[status].label}
                <span className="arch-group__count">{items.length}</span>
              </h3>
              <ul className="arch-list">
                {items.map((finding) => (
                  <li key={finding.topicId} className="arch-item">
                    <div className="arch-item__head">
                      <h4 className="arch-item__title">{finding.title}</h4>
                      <NewTabLink className="arch-item__lesson" to={`/lessons/${finding.lessonSlug}`}>
                        {text.lesson} <span aria-hidden="true">→</span>
                      </NewTabLink>
                    </div>
                    <p className="arch-item__reason">{finding.reason}</p>
                    <ul className="arch-item__checks">
                      {finding.checks.map((check) => (
                        <li key={check}>{check}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <p className="note">{text.resultNote}</p>
      </section>
    </article>
  );
}
