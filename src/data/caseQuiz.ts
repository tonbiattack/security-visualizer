/**
 * 事故ケーススタディクイズ（15 問）。
 *
 * 方針:
 * - 公開情報で確認できたことだけを正解の根拠にする。公表されていない事項を断定する選択肢は不正解。
 * - 「まだ分からない」を正しい答えとして選べる問題を混ぜる（情報不足を不正解にしない）。
 * - 1 問 4 択。選択肢は操作的でなく、確認の順序や限界を問う。
 * - 日英で同じ ID・同じ正解。訳の揺れで答えが変わらないよう、選択肢は短く保つ。
 */
export interface CaseQuizChoice {
  ja: string;
  en: string;
}

export interface CaseQuizQuestion {
  id: string;
  /** 関連する事例（REAL_INCIDENTS または CASE_STUDIES の id）。 */
  caseId: string;
  prompt: { ja: string; en: string };
  choices: CaseQuizChoice[];
  /** 正解の index（日英共通）。 */
  answer: number;
  /** 正解の根拠。公表範囲を明示する。 */
  explanation: { ja: string; en: string };
  /** 「情報不足」が正解の問題か。 */
  answerIsUnknown?: boolean;
}

export const CASE_QUIZ: CaseQuizQuestion[] = [
  {
    id: 'cq-01',
    caseId: 'suntory-cloud-files',
    prompt: {
      ja: 'クラウド上のファイル流出が疑われる。最初に確認するのはどれか。',
      en: 'A cloud file leak is suspected. What should you check first?',
    },
    choices: [
      { ja: '誰がそのファイルを読める設定になっているか', en: 'Who is allowed to read the file' },
      { ja: 'ファイルの所有者は誰か', en: 'Who owns the file' },
      { ja: 'ファイルの更新日時', en: 'When the file was last modified' },
      { ja: 'ファイルの保存容量', en: 'How large the file is' },
    ],
    answer: 0,
    explanation: {
      ja: 'サントリーの公表では、外部クラウドサービスへの不正アクセスとファイルのダウンロードが確認されている。読める範囲（権限）の点検が最初の確認になる。所有者や更新日時は手がかりになるが、読めていた範囲を直接示さない。',
      en: 'Suntory confirmed unauthorised access to an external cloud service and downloads of files. Checking who can read the data is the first step. Ownership and modification times are hints but do not show the readable scope.',
    },
  },
  {
    id: 'cq-02',
    caseId: 'suntory-cloud-files',
    prompt: {
      ja: 'この事例で「侵入経路」として公表されているのはどれか。',
      en: 'Which intrusion path was published for this incident?',
    },
    choices: [
      { ja: '特定の VPN 機器の脆弱性', en: 'A vulnerability in a specific VPN appliance' },
      { ja: '経路は公表されていない', en: 'The path was not published' },
      { ja: '従業員のパスワード使い回し', en: 'Password reuse by an employee' },
      { ja: 'サプライチェーン経由の更新ファイル', en: 'An update file via the supply chain' },
    ],
    answer: 1,
    answerIsUnknown: true,
    explanation: {
      ja: '公表されているのは「外部クラウドサービスへの第三者による不正アクセス」までで、侵入経路・悪用された設定や脆弱性は特定されていない。分からないことを分からないと扱うのが正しい。',
      en: 'The disclosure stops at unauthorised access to an external cloud service; the intrusion path and abused setting or vulnerability are not identified. Treating it as unknown is correct.',
    },
  },
  {
    id: 'cq-03',
    caseId: 'rakuten-sec-test-env',
    prompt: {
      ja: 'テスト環境の設定不備が疑われるとき、本番との違いとして最初に見るべきものはどれか。',
      en: 'When a test environment misconfiguration is suspected, what difference from production matters first?',
    },
    choices: [
      { ja: 'テスト環境が外部から到達できるか', en: 'Whether the test environment is reachable from outside' },
      { ja: 'テスト環境のサーバー台数', en: 'How many servers the test environment has' },
      { ja: 'テスト環境の構築年月', en: 'When the test environment was built' },
      { ja: 'テスト環境の OS の種類', en: 'Which OS the test environment runs' },
    ],
    answer: 0,
    explanation: {
      ja: 'テスト環境の問題は、外部から到達できるかどうかで影響が大きく変わる。到達できなければ、同じ設定ミスでも悪用の入口にならない。台数や構築時期は優先度が下がる。',
      en: 'Whether a test environment is reachable from outside changes the impact sharply. Without reachability, the same misconfiguration is not an entry point. Server count and build date come later.',
    },
  },
  {
    id: 'cq-04',
    caseId: 'plaid-karte',
    prompt: {
      ja: '正規のサービスを装った偽サイトへの誘導が疑われる。利用者に最初に伝えるべきはどれか。',
      en: 'Users may have been led to a fake site that imitates a legitimate service. What should you tell them first?',
    },
    choices: [
      { ja: '公式アプリ・ブックマークから入り直し、パスワードを変更する', en: 'Re-enter via the official app or bookmark, and change the password' },
      { ja: '原因が特定できるまで何もせず待つ', en: 'Wait until the cause is identified' },
      { ja: '偽サイトのドメインを SNS で拡散する', en: 'Share the fake domain on social media' },
      { ja: '全利用者のアカウントを停止する', en: 'Suspend every account' },
    ],
    answer: 0,
    explanation: {
      ja: '偽サイト経由の認証情報漏えいでは、入口を正規の経路に戻し、漏れた可能性のある認証情報を変えることが先。原因調査の完了を待つと被害が広がる。',
      en: 'When credentials may have leaked through a fake site, the first step is to return to the official entry point and change the credentials that may have leaked. Waiting for root cause lets the harm spread.',
    },
  },
  {
    id: 'cq-05',
    caseId: 'smarthr-notion-ai',
    prompt: {
      ja: '外部の AI サービスへ社内情報が渡った可能性がある。最初に確認するのはどれか。',
      en: 'Internal data may have been sent to an external AI service. What should you check first?',
    },
    choices: [
      { ja: 'どの情報が、どの経路で、誰の操作で渡ったか', en: 'Which data left, through which path, and by whose action' },
      { ja: 'AI サービスの料金プラン', en: 'The AI service pricing plan' },
      { ja: 'AI モデルのパラメーター数', en: 'The number of model parameters' },
      { ja: '社内の PC の台数', en: 'How many PCs the company has' },
    ],
    answer: 0,
    explanation: {
      ja: '影響範囲を決めるのは「何が・どこへ・どうやって」渡ったか。料金やモデルの規模は、渡った情報の種類と経路を置き換えない。',
      en: 'Scope is set by what left, where it went and how. Pricing or model size does not substitute for the type of data and the path.',
    },
  },
  {
    id: 'cq-06',
    caseId: '1password-github',
    prompt: {
      ja: '開発環境の認証情報が漏えいした可能性がある。まず行うべきはどれか。',
      en: 'Development credentials may have leaked. What should be done first?',
    },
    choices: [
      { ja: '該当の認証情報を失効させ、影響範囲を確認する', en: 'Revoke the affected credentials and check the blast radius' },
      { ja: '漏えいしたかどうかを数日間観察する', en: 'Observe for a few days to see whether it leaked' },
      { ja: 'すべての開発者を異動させる', en: 'Reassign every developer' },
      { ja: 'リポジトリを削除する', en: 'Delete the repository' },
    ],
    answer: 0,
    explanation: {
      ja: '漏えいの可能性がある認証情報は、確認より先に失効させる。失効させれば、たとえ漏れていても悪用の窓を閉じられる。観察を続けると窓が開いたままになる。',
      en: 'Credentials that may have leaked should be revoked before confirmation. Revocation closes the window even if they did leak. Observing leaves the window open.',
    },
  },
  {
    id: 'cq-07',
    caseId: 'sql-leak',
    prompt: {
      ja: 'SQL インジェクションの疑いがあるとき、ログで最初に確認するのはどれか。',
      en: 'SQL injection is suspected. What should you look for in the logs first?',
    },
    choices: [
      { ja: '通常と異なる入力が SQL として評価された形跡', en: 'Signs that unusual input was evaluated as SQL' },
      { ja: 'サーバーの CPU 使用率の月平均', en: 'The monthly average CPU usage' },
      { ja: 'データベースのバックアップ日時', en: 'The database backup schedule' },
      { ja: 'アプリのリリース回数', en: 'How often the app is released' },
    ],
    answer: 0,
    explanation: {
      ja: 'SQL インジェクションでは、入力が SQL の構文として評価された形跡（エラー、遅延、想定外の結果）が手がかりになる。平均値やバックアップ日時は、悪用の有無を直接示さない。',
      en: 'In SQL injection, the trace that input was evaluated as SQL syntax — errors, delays, unexpected results — is the signal. Averages and backup times do not show whether it was abused.',
    },
  },
  {
    id: 'cq-08',
    caseId: 'idor-docs',
    prompt: {
      ja: 'URL の ID を変えると他人のデータが見える、との報告を受けた。まず確認するのはどれか。',
      en: 'A report says changing an ID in the URL shows other people’s data. What should you check first?',
    },
    choices: [
      { ja: 'リクエストのたびに、そのデータの持ち主を照合しているか', en: 'Whether ownership is checked on every request' },
      { ja: 'URL の文字数を制限しているか', en: 'Whether URL length is limited' },
      { ja: 'ログイン画面のデザイン', en: 'The design of the login screen' },
      { ja: 'ID を連番にしているかだけ', en: 'Only whether IDs are sequential' },
    ],
    answer: 0,
    explanation: {
      ja: 'IDOR の本質は、ID を知っていることが権限になること。連番かどうかより、リクエストごとに持ち主を照合しているかが重要。',
      en: 'The essence of IDOR is that knowing an ID becomes authority. Ownership checks per request matter more than whether IDs are sequential.',
    },
  },
  {
    id: 'cq-09',
    caseId: 'redirect-phish',
    prompt: {
      ja: '自社サイトのリダイレクトが偽サイトへの踏み台に使われた。対策として優先するのはどれか。',
      en: 'Your site’s redirect was used as a stepping stone to a fake site. Which fix comes first?',
    },
    choices: [
      { ja: '遷移先を固定の一覧に限定する', en: 'Restrict destinations to a fixed allowlist' },
      { ja: 'リダイレクトの回数を増やす', en: 'Allow more redirects' },
      { ja: 'URL を短くする', en: 'Shorten the URLs' },
      { ja: '警告文を目立たなくする', en: 'Make the warning less prominent' },
    ],
    answer: 0,
    explanation: {
      ja: 'オープンリダイレクトは、遷移先を自由に指定できることが原因。許可した遷移先だけに限定すれば、正規サイトの信頼を踏み台にできない。',
      en: 'Open redirects come from allowing arbitrary destinations. An allowlist means the trusted site cannot be used as a stepping stone.',
    },
  },
  {
    id: 'cq-10',
    caseId: 'ssrf-metadata',
    prompt: {
      ja: 'サーバー側の取得機能が内部アドレスへ届く可能性がある。まず塞ぐべきなのはどれか。',
      en: 'A server-side fetch may reach internal addresses. What should be blocked first?',
    },
    choices: [
      { ja: '内部・メタデータ宛てのアドレスへの取得', en: 'Fetches to internal and metadata addresses' },
      { ja: '外部サイトへの取得すべて', en: 'All fetches to external sites' },
      { ja: '画像の拡張子', en: 'Image file extensions' },
      { ja: '取得結果の文字数', en: 'The length of the response' },
    ],
    answer: 0,
    explanation: {
      ja: 'SSRF では、内部向けのアドレス（メタデータ含む）へ到達できることが問題。外部への取得を全部止める必要はなく、宛先の範囲を制限するのが先。',
      en: 'SSRF is about reaching internal addresses, including metadata. Blocking all external fetches is unnecessary; limiting the destination range comes first.',
    },
  },
  {
    id: 'cq-11',
    caseId: 'arara-2026-11',
    prompt: {
      ja: 'メール配信サービスの侵害で、自社をかたる不審メールが送信された可能性がある。最初に確認するのはどれか。',
      en: 'An email delivery service was compromised and suspicious mail impersonating your company may have been sent. What should you check first?',
    },
    choices: [
      { ja: '自社の配信経路を止める手段と、顧客への通知手順', en: 'How to stop your own delivery path and the customer notification procedure' },
      { ja: '送信ドメイン認証を追加すれば正規の配信基盤からの不審メールも止まるので様子を見る', en: 'Add sender authentication, which stops suspicious mail from a legitimate platform too, so just observe' },
      { ja: '配信サービスの料金プラン', en: 'The delivery service pricing plan' },
      { ja: '自社のメールサーバーの台数', en: 'How many mail servers the company has' },
    ],
    answer: 0,
    explanation: {
      ja: 'アララの第 3 報では、配信基盤からクレジットカード会社を装う不審メールが実際に送信された。送信ドメイン認証は正規の配信基盤から送られるメールを止められないため、配信経路の停止と顧客通知を先に決める。',
      en: 'ARARA’s third report confirms that suspicious emails impersonating credit card companies were actually sent from the delivery platform. Sender authentication cannot stop mail sent from a legitimate delivery platform, so the priority is stopping the delivery path and notifying customers.',
    },
  },
  {
    id: 'cq-12',
    caseId: 'yojiya-2026-11',
    prompt: {
      ja: '会員情報取得 API の認証キーが不正利用されたとの公表がある。キーが流出した経路について、正しい理解はどれか。',
      en: 'A disclosure says an API authentication key for a member-information API was misused. What is the correct understanding of how the key leaked?',
    },
    choices: [
      { ja: '調査中で、公表時点では特定されていない', en: 'Under investigation; not identified as of the disclosure' },
      { ja: 'フィッシングメールで特定された', en: 'Identified as a phishing email' },
      { ja: '退会者データベースから流出したと特定された', en: 'Identified as a leak from a withdrawn-member database' },
      { ja: '外部委託先の端末から流出したと特定された', en: 'Identified as a leak from a contractor terminal' },
    ],
    answer: 0,
    answerIsUnknown: true,
    explanation: {
      ja: 'よーじやの公表では API 認証キーの不正利用が原因とみられるが、キーの流出経路は調査中で特定されていない。分からないことを分からないと扱う。公表済みの対応はキー失効、IP 遮断、アクセス制限の追加など。',
      en: 'Yojiya’s disclosure says misuse of an API authentication key is believed to be the cause, but the route by which the key leaked is still under investigation. Treat unknown as unknown. The published response includes revoking the key, blocking IPs and adding access restrictions.',
    },
  },
  {
    id: 'cq-13',
    caseId: 'bandai-logipal-2026-10',
    prompt: {
      ja: '物流委託先のシステムが不正アクセスを受けた可能性がある。自社の顧客データへの影響を考えるとき、最初に確認するのはどれか。',
      en: 'A logistics vendor’s system may have been breached. When considering the impact on your customer data, what should you check first?',
    },
    choices: [
      { ja: '委託先に渡しているデータの種類と範囲、停止時の業務継続と顧客通知の手順', en: 'The kinds and scope of data shared with the vendor, and continuity and customer-notification procedures for outages' },
      { ja: '委託先のシステムは自社と無関係なので確認しない', en: 'The vendor’s system is unrelated to us, so skip checking' },
      { ja: '委託先の決算情報', en: 'The vendor’s financial statements' },
      { ja: '自社の広告の効果', en: 'The performance of your own advertising' },
    ],
    answer: 0,
    explanation: {
      ja: 'バンダイロジパルの公表では、配送情報（氏名・住所・電話番号）の一部に及ぶ可能性があり、出荷システムの一時停止、ネットワーク遮断、対象者への通知が行われた。クレジットカード情報は含まれず、不正使用は確認されていない。委託先に渡したデータと停止時の手順を先に確認する。',
      en: 'Bandai Logipal’s disclosure says some delivery information (names, addresses and phone numbers) may be involved, and that the shipping system was suspended, network paths blocked and affected people notified. Credit card data was not included and no fraudulent use was confirmed. Check the shared data and outage procedures first.',
    },
  },
  {
    id: 'cq-14',
    caseId: 'sagawa-tracking-2026-09',
    prompt: {
      ja: '「最大約 5,323 万件」という公表の読み方として正しいのはどれか。',
      en: 'Which is the correct reading of the disclosed “up to about 53.23 million records”?',
    },
    choices: [
      { ja: '重複を含む件数で、クレジットカード情報・パスワードは含まれないとされている', en: 'Records including duplicates; credit card data and passwords were not included' },
      { ja: '5,323 万人分の個人情報が確実に流出した', en: 'The personal data of 53.23 million people definitely leaked' },
      { ja: '5,323 件の予約情報が流出した', en: '5,323 reservation records leaked' },
      { ja: '顧客のパスワードも含まれていた', en: 'Customer passwords were also included' },
    ],
    answer: 0,
    explanation: {
      ja: '佐川急便の公表では、送り状データ・契約者情報・会員情報で最大約 5,323 万件（同一人物の重複を含む）とされ、クレジットカード情報・パスワードは含まれない。件数と人数、含まれる情報の種類を分けて読む。',
      en: 'Sagawa Express’s disclosure gives up to about 53.23 million records (including duplicates of the same person) for waybill, contract-customer and member data, and states that credit card data and passwords were not included. Read the count separately from the number of people and from the types of data involved.',
    },
  },
  {
    id: 'cq-15',
    caseId: 'digital-agency-gss-files-2026-11',
    prompt: {
      ja: 'ファイル共有サービスで正規の共有相手先以外からアクセスの可能性を検知した。最初に確認するのはどれか。',
      en: 'A file-sharing service detected possible access from outside the authorised sharing partners. What should you check first?',
    },
    choices: [
      { ja: '外部共有の公開範囲・権限と、アクセスされたファイルの範囲', en: 'External-sharing exposure and permissions, and the scope of the accessed files' },
      { ja: '共有相手の人数', en: 'How many sharing partners there are' },
      { ja: 'ファイル名の長さ', en: 'The length of the file names' },
      { ja: 'サーバーの CPU 使用率', en: 'The server’s CPU usage' },
    ],
    answer: 0,
    explanation: {
      ja: 'デジタル庁の公表では、2026 年 7 月 30 日から 11 月 12 日の間に正規の共有相手先以外からのアクセスの可能性を確認し、検知後すぐサービスと外部通信を遮断した。アクセスされたファイルの詳細・件数・主体は調査中。公開範囲と権限、アクセス範囲を先に確認する。',
      en: 'The Digital Agency disclosed that access from outside the authorised sharing partners may have occurred between 30 July and 12 November 2026, and that the service and external communication were blocked immediately after detection. The details, count and actor of the accessed files remain under investigation. Check exposure, permissions and the accessed scope first.',
    },
  },


];
