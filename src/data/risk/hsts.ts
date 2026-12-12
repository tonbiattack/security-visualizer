import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const hsts: RiskTopic = {
  id: 'hsts',
  title: 'HSTS（HTTPS 強制）',
  titleEn: 'HSTS (force HTTPS)',
  subtitle: '平文 HTTP の到達可否と HSTS の有無から、最初の通信の保護を確認します。',
  subtitleEn: 'Check whether the first request is protected, based on plain HTTP reachability and HSTS.',
  lessonSlug: 'http-tls',
  lessonTitle: 'HTTP・HTTPS・TLS',
  lessonTitleEn: 'HTTP, HTTPS and TLS',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'plainHttpReachable',
      label: 'Can the same host be reached over plain HTTP?',
      hint: 'Even when HTTP redirects to HTTPS, the first request travels in plain text.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'hsts',
      label: 'Do you send the HSTS header?',
      hint: 'Look for Strict-Transport-Security: max-age=... on HTTPS responses.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'redirectOnly',
      label: 'Is HTTP only used to redirect?',
      hint: 'A redirect does not stop the first plain-text request.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const plain = answerOf(answers, 'plainHttpReachable');
    const hstsAnswer = answerOf(answers, 'hsts');
    const redirect = answerOf(answers, 'redirectOnly');
    const ids = ['plainHttpReachable', 'hsts'];
    const labels = lang === 'en' ? ['HTTP reachability', 'HSTS header'] : ['HTTP 到達可否', 'HSTS の有無'];

    if (yes(plain) && no(hstsAnswer)) {
      return {
        level: 'recommended',
        title: t(
          '最初の HTTP リクエストが平文のまま届きます',
          'The first HTTP request still travels in plain text',
        ),
        reasons: [
          t('HTTP で同じホストへ到達できます。', 'The same host is reachable over plain HTTP.'),
          t(
            'HSTS が無いため、ブラウザは最初のアクセスを HTTP で送ります。',
            'Without HSTS the browser sends the first visit over HTTP.',
          ),
          yes(redirect)
            ? t(
                'リダイレクトで HTTPS へ送っていても、リダイレクト前のリクエストは平文で観測・改ざんできます。',
                'Even with a redirect to HTTPS, the request before it can be observed or changed in transit.',
              )
            : t(
                'リダイレクトの有無に関わらず、最初の平文リクエストが残ります。',
                'With or without a redirect, the first plain-text request remains.',
              ),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('HTTPS 応答に Strict-Transport-Security が付いているか。', 'Check for Strict-Transport-Security on HTTPS responses.'),
          t('max-age と includeSubDomains の設定値。', 'Review the max-age value and includeSubDomains.'),
        ],
        mitigations: [
          t(
            'HTTPS 応答で HSTS を返す（max-age を十分長く、必要なら includeSubDomains）。',
            'Send HSTS on HTTPS responses (a long max-age, includeSubDomains when needed).',
          ),
          t('HTTP は 301 で HTTPS へリダイレクトし続ける。', 'Keep redirecting HTTP to HTTPS with a 301.'),
        ],
        residualRisk: t(
          'HSTS の初回適用前や、preload 未登録の初回訪問では平文リクエストが残ります。',
          'A plain request remains before HSTS is first applied, and on first visits in browsers without preload.',
        ),
        basis: pick(lang, BASIS, BASIS_EN),
      };
    }

    if (no(plain) && no(hstsAnswer)) {
      return {
        level: 'likely-na',
        title: t(
          'HTTP で到達できないため、HSTS の欠如による影響は限定的です',
          'HTTP is unreachable, so the missing HSTS has limited impact',
        ),
        reasons: [
          t('HTTP の待受が無い、または到達できない構成です。', 'Nothing listens on HTTP, or it cannot be reached.'),
          t(
            '平文の経路が無いため、HSTS が無くても最初のリクエストは暗号化されます。',
            'With no plain-text path, even without HSTS the first request is encrypted.',
          ),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('別ポートや別ホスト名で HTTP が待ち受けていないか。', 'Check other ports and hostnames for HTTP listeners.'),
          t('将来 HTTP を有効化する予定がないか。', 'Confirm HTTP will not be enabled later.'),
        ],
        mitigations: [t('構成変更に備えて HSTS を設定しておく。', 'Configure HSTS now so a future change stays protected.')],
        residualRisk: t('HTTP を有効化した時点で条件が変わります。', 'Enabling HTTP later changes this conclusion.'),
        basis: pick(lang, BASIS, BASIS_EN),
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t(
          'HTTP の到達可否と HSTS の有無を確認してください',
          'Confirm HTTP reachability and whether HSTS is sent',
        ),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('どちらか一方の回答で結論が変わります。', 'Either answer can change the conclusion.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('HTTP の応答有無を確認する。', 'Check whether HTTP responds.'),
          t('HTTPS 応答の HSTS ヘッダーを確認する。', 'Check the HSTS header on HTTPS responses.'),
        ],
        mitigations: [
          t('確認後、HTTP を閉じるか HSTS を設定する。', 'After checking, close HTTP or set HSTS.'),
        ],
        residualRisk: t(
          '未確認の間は、平文経路が残る前提で扱ってください。',
          'Until confirmed, assume a plain-text path remains.',
        ),
        basis: pick(lang, BASIS, BASIS_EN),
      };
    }

    return {
      level: 'review',
      title: t(
        'HSTS は設定されています。適用範囲を確認してください',
        'HSTS is configured. Check how widely it applies',
      ),
      reasons: [
        t('HSTS ヘッダーがあります。', 'The HSTS header is present.'),
        yes(plain)
          ? t(
              'ただし HTTP で到達できるため、HSTS をまだ知らないブラウザの初回アクセスは平文です。',
              'But HTTP is reachable, so browsers that do not know HSTS yet still make their first visit in plain text.',
            )
          : t(
              'HTTP で到達できないため、HSTS の適用後の通信は保護されます。',
              'HTTP is unreachable, so traffic is protected once HSTS is applied.',
            ),
        t(
          'max-age が短い、includeSubDomains が無い場合は保護が限定的です。',
          'A short max-age or missing includeSubDomains limits the protection.',
        ),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t('max-age の値と includeSubDomains の有無。', 'The max-age value and includeSubDomains.'),
        t('preload の要否。', 'Whether preload is needed.'),
      ],
      mitigations: [t('max-age を延ばし、サブドメインまで対象にする。', 'Extend max-age and cover subdomains.')],
      residualRisk: t(
        '初回訪問や preload 未登録の環境では、依然として平文の余地があります。',
        'First visits and browsers without preload still leave room for a plain request.',
      ),
      basis: pick(lang, BASIS, BASIS_EN),
    };
  },
};