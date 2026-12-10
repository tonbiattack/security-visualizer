import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Segmented } from '../components/controls';
import {
  ARCH_DEFAULT,
  ARCH_STATUS_META,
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

const STATUS_ORDER: ArchStatus[] = ['reachable', 'conditional', 'unknown', 'hard'];

const OPTIONS = {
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
} as const;

export function ArchitecturePage() {
  const [input, setInput] = useState<ArchInput>(ARCH_DEFAULT);
  const findings = useMemo(() => simulateArchitecture(input), [input]);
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
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">構成シミュレーター</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">構成シミュレーター</h1>
        <p className="lesson__summary">
          システム構成の条件を選ぶと、各リスクの「到達しやすさ」がどう変わるかを確認できます。
          内部ネットワークや VPN を「安全」と断定せず、成立し得る経路と確認事項を出すための道具です。
          実際の構成や設定を検証するものではありません。
        </p>
      </header>

      <section className="block" aria-labelledby="arch-input">
        <h2 id="arch-input" className="section-title">
          <span className="section-title__no">01</span>構成の条件
        </h2>
        <div className="arch-form">
          <Segmented<ArchExposure>
            label="公開範囲"
            value={input.exposure}
            options={[...OPTIONS.exposure]}
            onChange={(value) => update('exposure', value)}
          />
          <Segmented<ArchAuth>
            label="認証"
            value={input.auth}
            options={[...OPTIONS.auth]}
            onChange={(value) => update('auth', value)}
          />
          <Segmented<ArchEdge>
            label="入口の防御"
            value={input.edge}
            options={[...OPTIONS.edge]}
            onChange={(value) => update('edge', value)}
          />
          <Segmented<ArchBackend>
            label="アプリの配置"
            value={input.backend}
            options={[...OPTIONS.backend]}
            onChange={(value) => update('backend', value)}
          />
          <Segmented<ArchIsolation>
            label="外部通信の分離"
            value={input.isolation}
            options={[...OPTIONS.isolation]}
            onChange={(value) => update('isolation', value)}
          />
          <Segmented
            label="外部 URL を取得する機能"
            value={input.fetchesUrls ? 'yes' : 'no'}
            options={[...OPTIONS.fetchesUrls]}
            onChange={(value) => update('fetchesUrls', value === 'yes')}
          />
        </div>
        <p className="note">
          条件は代表的なものだけです。実際の構成では、リバースプロキシの有無、認可の実装、
          クラウドのメタデータ設定など、ここに無い要素が結果を左右します。
        </p>
      </section>

      <section className="block" aria-labelledby="arch-result">
        <h2 id="arch-result" className="section-title">
          <span className="section-title__no">02</span>到達しやすさ
        </h2>

        <p className="arch-counts" aria-live="polite">
          {STATUS_ORDER.map((status) => (
            <span key={status} className={`arch-count arch-count--${ARCH_STATUS_META[status].tone}`}>
              {ARCH_STATUS_META[status].label} {counts[status]}
            </span>
          ))}
        </p>

        {STATUS_ORDER.map((status) => {
          const items = findings.filter((finding) => finding.status === status);
          if (items.length === 0) return null;
          return (
            <section key={status} className="arch-group" aria-labelledby={`arch-group-${status}`}>
              <h3 id={`arch-group-${status}`} className="arch-group__title">
                <span className={`status-dot status-dot--${ARCH_STATUS_META[status].tone}`} aria-hidden="true" />
                {ARCH_STATUS_META[status].label}
                <span className="arch-group__count">{items.length}</span>
              </h3>
              <ul className="arch-list">
                {items.map((finding) => (
                  <li key={finding.topicId} className="arch-item">
                    <div className="arch-item__head">
                      <h4 className="arch-item__title">{finding.title}</h4>
                      <Link className="arch-item__lesson" to={`/lessons/${finding.lessonSlug}`}>
                        教材 <span aria-hidden="true">→</span>
                      </Link>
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

        <p className="note">
          「到達しにくい」は安全の証明ではありません。経路の追加、設定の変更、持ち込み端末などで前提は変わります。
          この結果は設計の会話を始めるための材料として使ってください。
        </p>
      </section>
    </article>
  );
}
