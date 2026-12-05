import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const hsts: RiskTopic = {
  id: 'hsts',
  title: 'HSTS（HTTPS 強制）',
  subtitle: '平文 HTTP の到達可否と HSTS の有無から、最初の通信の保護を確認します。',
  lessonSlug: 'http-tls',
  lessonTitle: 'HTTP・HTTPS・TLS',
  questions: [
    EXPOSURE,
    {
      id: 'plainHttpReachable',
      label: '同じホストへ HTTP で到達できますか',
      hint: 'リダイレクトで HTTPS へ送る場合も、最初のリクエストは平文です。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'hsts',
      label: 'HSTS ヘッダーを返していますか',
      hint: 'Strict-Transport-Security: max-age=... を HTTPS の応答で返しているか。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'redirectOnly',
      label: 'HTTP はリダイレクトのみで運用していますか',
      hint: 'リダイレクトは最初の平文リクエストを防ぎません。',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers) {
    const plain = answerOf(answers, 'plainHttpReachable');
    const hsts = answerOf(answers, 'hsts');
    const redirect = answerOf(answers, 'redirectOnly');
    const ids = ['plainHttpReachable', 'hsts'];
    const labels = ['HTTP 到達可否', 'HSTS の有無'];

    if (yes(plain) && no(hsts)) {
      return {
        level: 'recommended',
        title: '最初の HTTP リクエストが平文のまま届きます',
        reasons: [
          'HTTP で同じホストへ到達できます。',
          'HSTS が無いため、ブラウザは最初のアクセスを HTTP で送ります。',
          yes(redirect)
            ? 'リダイレクトで HTTPS へ送っていても、リダイレクト前のリクエストは平文で観測・改ざんできます。'
            : 'リダイレクトの有無に関わらず、最初の平文リクエストが残ります。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['HTTPS 応答に Strict-Transport-Security が付いているか。', 'max-age と includeSubDomains の設定値。'],
        mitigations: [
          'HTTPS 応答で HSTS を返す（max-age を十分長く、必要なら includeSubDomains）。',
          'HTTP は 301 で HTTPS へリダイレクトし続ける。',
        ],
        residualRisk: 'HSTS の初回適用前や、preload 未登録の初回訪問では平文リクエストが残ります。',
        basis: BASIS,
      };
    }

    if (no(plain) && no(hsts)) {
      return {
        level: 'likely-na',
        title: 'HTTP で到達できないため、HSTS の欠如による影響は限定的です',
        reasons: ['HTTP の待受が無い、または到達できない構成です。', '平文の経路が無いため、HSTS が無くても最初のリクエストは暗号化されます。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['別ポートや別ホスト名で HTTP が待ち受けていないか。', '将来 HTTP を有効化する予定がないか。'],
        mitigations: ['構成変更に備えて HSTS を設定しておく。'],
        residualRisk: 'HTTP を有効化した時点で条件が変わります。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: 'HTTP の到達可否と HSTS の有無を確認してください',
        reasons: [...unknownNote(answers, ids, labels), 'どちらか一方の回答で結論が変わります。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['HTTP の応答有無を確認する。', 'HTTPS 応答の HSTS ヘッダーを確認する。'],
        mitigations: ['確認後、HTTP を閉じるか HSTS を設定する。'],
        residualRisk: '未確認の間は、平文経路が残る前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'review',
      title: 'HSTS は設定されています。適用範囲を確認してください',
      reasons: [
        'HSTS ヘッダーがあります。',
        yes(plain)
          ? 'ただし HTTP で到達できるため、HSTS をまだ知らないブラウザの初回アクセスは平文です。'
          : 'HTTP で到達できないため、HSTS の適用後の通信は保護されます。',
        'max-age が短い、includeSubDomains が無い場合は保護が限定的です。',
      ],
      assumptions: commonAssumptions(answers),
      nextChecks: ['max-age の値と includeSubDomains の有無。', 'preload の要否。'],
      mitigations: ['max-age を延ばし、サブドメインまで対象にする。'],
      residualRisk: '初回訪問や preload 未登録の環境では、依然として平文の余地があります。',
      basis: BASIS,
    };
  },
};

