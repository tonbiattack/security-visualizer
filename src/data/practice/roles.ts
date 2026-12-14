import type { LessonOwnership, Role } from '../../lib/practice';

/** 役割は職種名ではなく「責任の種類」。組織名や個人名は書かない。 */
export const ROLES: Role[] = [
  {
    id: 'app',
    label: 'アプリケーション開発',
    scope: '入力の解釈、出力のエスケープ、認可の判定、暗号の使い方など、コードで決まる対策。',
  },
  {
    id: 'infra',
    label: '基盤・クラウド',
    scope: 'サーバー、TLS 終端、WAF、クラウドの設定、証明書の配備。',
  },
  {
    id: 'network',
    label: 'ネットワーク',
    scope: '経路、セグメンテーション、egress 制御、ファイアウォール。',
  },
  {
    id: 'ops',
    label: '運用・監視',
    scope: 'ログ、監視、アラート、更新運用、インシデント対応。',
  },
  {
    id: 'security',
    label: 'セキュリティ',
    scope: '方針、設計レビュー、診断、受容判断の材料づくり。実装そのものは持ち主に返す。',
  },
  {
    id: 'idp',
    label: '認証基盤',
    scope: 'IdP、OAuth クライアント、トークン発行、セッションの管理。',
  },
];

export const ROLE_MAP = new Map(ROLES.map((role) => [role.id, role]));

export const OWNERSHIP: LessonOwnership[] = [
  {
    slug: 'http-tls',
    items: [
      {
        measure: 'HTTPS を既定にし、HTTP の待受を閉じる（HSTS を含む）',
        roles: ['infra', 'app'],
        joint: ['security'],
        confirm: 'ドメイン・証明書の管理者、CDN / LB の設定者',
        verify: 'HTTP が HTTPS へ集約され、HSTS が応答に付くこと',
      },
    ],
  },
  {
    slug: 'crypto-encryption',
    items: [
      {
        measure: '用途ごとに暗号方式と鍵導出を選び、IV を毎回生成する',
        roles: ['app'],
        joint: ['security'],
        confirm: '鍵の保管場所の管理者（KMS / シークレット管理）',
        verify: 'IV がランダムで再利用されておらず、鍵がコードに埋め込まれていないこと',
      },
    ],
  },
  {
    slug: 'crypto-signature-hash',
    items: [
      {
        measure: 'パスワードは salt 付きの低速ハッシュ、比較は定数時間で行う',
        roles: ['app', 'idp'],
        confirm: '認証基盤の担当',
        verify: 'ハッシュ方式・salt の保存方法と、ログイン応答時間が一定であること',
      },
    ],
  },
  {
    slug: 'cookie-attributes',
    items: [
      {
        measure: '認証 Cookie に Secure / HttpOnly / SameSite を明示する',
        roles: ['app', 'infra'],
        joint: ['security'],
        confirm: 'Cookie を発行するアプリと、TLS 終端の設定者',
        verify: 'Set-Cookie の属性と、HTTP 経由で送信されないこと',
      },
    ],
  },
  {
    slug: 'same-origin-cors',
    items: [
      {
        measure: 'CORS の許可オリジンを完全一致のリストで管理する',
        roles: ['app'],
        joint: ['security'],
        confirm: 'API の利用元（フロントエンド）の管理者',
        verify: 'Origin が一致しない要求が拒否され、credentials とワイルドカードを併用していないこと',
      },
    ],
  },
  {
    slug: 'csp-clickjacking',
    items: [
      {
        measure: 'CSP と frame-ancestors を応答ヘッダで付与する',
        roles: ['app', 'infra'],
        confirm: 'HTML を返すアプリと、ヘッダを付与するリバースプロキシの設定者',
        verify: '実応答にヘッダが付き、Report-Only のままになっていないこと',
      },
    ],
  },
  {
    slug: 'xss',
    items: [
      {
        measure: '出力の文脈ごとにエスケープし、危険な挿入 API を避ける',
        roles: ['app'],
        joint: ['security'],
        confirm: 'テンプレートとフロントエンドの実装者',
        verify: 'innerHTML などの直接挿入が残っていないこと、CSP が併用されていること',
      },
    ],
  },
  {
    slug: 'csrf',
    items: [
      {
        measure: '状態変更にトークン・Origin 検証・SameSite を組み合わせる',
        roles: ['app'],
        confirm: 'セッション Cookie の発行者',
        verify: '状態変更の全エンドポイントで検証され、トークンが推測不能であること',
      },
    ],
  },
  {
    slug: 'sql-injection',
    items: [
      {
        measure: 'プレースホルダで値を渡し、DB ユーザーの権限を最小にする',
        roles: ['app', 'infra'],
        confirm: 'DB の管理者',
        verify: '文字列連結のクエリが残っていないこと、DB ユーザーが最小権限であること',
      },
    ],
  },
  {
    slug: 'ssrf',
    items: [
      {
        measure: '接続先を許可リストで限定し、egress を分離する',
        roles: ['app', 'network'],
        joint: ['infra'],
        confirm: 'クラウドのネットワーク管理者、egress プロキシの管理者',
        verify: '内部アドレスとメタデータエンドポイントへ到達できないこと',
      },
    ],
  },
  {
    slug: 'session-idor',
    items: [
      {
        measure: '資源ごとに所有者・共有範囲をサーバー側で判定する',
        roles: ['app'],
        joint: ['security'],
        confirm: 'データモデルと権限設計の担当',
        verify: '他人の識別子で 403 / 404 になり、テナントを越えないこと',
      },
    ],
  },
  {
    slug: 'jwt',
    items: [
      {
        measure: 'アルゴリズムを固定し、署名とクレーム（aud / iss / exp）を検証する',
        roles: ['app', 'idp'],
        confirm: 'トークン発行元と検証側の両方の担当',
        verify: 'alg none を拒否し、期限切れ・改ざんが通らないこと',
      },
    ],
  },
  {
    slug: 'oauth-pkce',
    items: [
      {
        measure: 'PKCE と state を使い、redirect_uri を完全一致で検証する',
        roles: ['app', 'idp'],
        confirm: 'IdP の設定者とクライアント登録の管理者',
        verify: 'state 不一致で停止し、認可コードが再利用できないこと',
      },
    ],
  },
  {
    slug: 'defense-in-depth',
    items: [
      {
        measure: '原因を断つ層（アプリ）と、検知・低減の層（WAF 等）を分けて設計する',
        roles: ['security', 'app', 'infra'],
        confirm: '設計レビューの担当と各層の運用者',
        verify: 'WAF を外してもアプリ側で防げること、検知が機能すること',
      },
    ],
  },
  {
    slug: 'reverse-proxy-tls',
    items: [
      {
        measure: '信頼するプロキシを限定し、Forwarded ヘッダを無条件に信じない',
        roles: ['infra', 'app'],
        confirm: 'LB / リバースプロキシの設定者',
        verify: '外部から X-Forwarded-Proto を偽装しても HTTPS 判定が変わらないこと',
      },
    ],
  },
  {
    slug: 'dependency-risk',
    items: [
      {
        measure: '脆弱な依存の利用箇所と到達経路を確認し、修正版へ更新する',
        roles: ['app', 'ops'],
        joint: ['security'],
        confirm: '依存の更新方針の担当、SBOM の管理者',
        verify: '更新後に再現手順で再確認し、到達経路の記録が残っていること',
      },
    ],
  },
  {
    slug: 'directory-traversal',
    items: [
      {
        measure: '解決後のパスを許可ディレクトリと照合する',
        roles: ['app'],
        confirm: 'ファイル配置と権限の管理者',
        verify: '../ やエンコード変形が拒否されること',
      },
    ],
  },
  {
    slug: 'command-injection',
    items: [
      {
        measure: 'シェルを介さず引数配列で渡し、引数を許可リストで検証する',
        roles: ['app', 'infra'],
        confirm: '実行環境（コンテナ / ホスト）の管理者',
        verify: 'シェル経由の実行が残っていないこと、実行ユーザーが最小権限であること',
      },
    ],
  },
  {
    slug: 'error-information-leak',
    items: [
      {
        measure: '利用者向けの応答と内部ログを分け、相関 ID で追跡する',
        roles: ['app', 'ops'],
        joint: ['security'],
        confirm: 'ログ基盤と監視の担当',
        verify: '利用者向け応答にスタックトレースが含まれず、ログに相関 ID があること',
      },
    ],
  },
  {
    slug: 'session-fixation',
    items: [
      {
        measure: '認証成功時にセッション ID を再生成し、旧 ID を失効させる',
        roles: ['app', 'idp'],
        confirm: 'セッション管理の実装者',
        verify: 'ログイン前の ID がログイン後に使えないこと',
      },
    ],
  },
  {
    slug: 'open-redirect',
    items: [
      {
        measure: '遷移先を固定パスまたは許可リストに限定する',
        roles: ['app'],
        confirm: '遷移先の仕様を決めた担当',
        verify: '外部 URL と // で始まる値が拒否されること',
      },
    ],
  },
  {
    slug: 'secrets-management',
    items: [
      {
        measure: '秘密をコードから分離し、実行時にシークレットストアから注入する',
        roles: ['app'],
        joint: ['infra', 'security'],
        confirm: '配布物とビルド設定を管理する担当',
        verify: 'リポジトリ・ビルド成果物・ブラウザの JavaScript に秘密が含まれないこと',
      },
      {
        measure: '漏洩を前提に、キーの失効と再発行の手順を用意する',
        roles: ['infra'],
        joint: ['security'],
        confirm: '認証情報の管理者',
        verify: '漏洩時に影響範囲を特定でき、短期間でローテーションできること',
      },
    ],
  },
  {
    slug: 'api-rate-limiting',
    items: [
      {
        measure: 'ログイン・再発行・検索に、単位と窓を決めた上限を設ける',
        roles: ['app'],
        joint: ['infra'],
        confirm: 'API の設計者',
        verify: '上限超過が 429 と Retry-After で返り、共有ストアで数えられていること',
      },
    ],
  },
  {
    slug: 'prompt-injection',
    items: [
      {
        measure: 'システム指示と外部データを明確に区切り、取得した文書の文字列を命令として扱わない',
        roles: ['app'],
        joint: ['security'],
        confirm: 'AI 機能の設計・実装担当',
        verify: '外部文書に指示文を混ぜたテストで、指示に従わないこと',
      },
      {
        measure: 'モデルの出力をそのまま外部操作・HTML・コマンドに渡さない',
        roles: ['app'],
        joint: [],
        confirm: '出力を利用する機能の担当',
        verify: '出力の用途ごとに検証・エスケープ・確認が入っていること',
      },
    ],
  },
  {
    slug: 'ai-data-handling',
    items: [
      {
        measure: '外部 AI へ渡す前に個人情報・秘密を最小化し、ダミー化する',
        roles: ['app'],
        joint: ['security'],
        confirm: 'AI 機能とデータの取り扱いの担当',
        verify: '送信内容のサンプルを確認し、不要な個人情報が含まれないこと',
      },
      {
        measure: 'ベンダーの保存・学習利用の設定と契約を確認する',
        roles: ['security'],
        joint: ['ops'],
        confirm: '調達・法務・セキュリティの担当',
        verify: '学習に利用されない設定・契約が有効であること',
      },
    ],
  },
  {
    slug: 'ai-agency',
    items: [
      {
        measure: '取り消せない操作（送信・削除・権限変更）には人の確認を入れる',
        roles: ['app'],
        joint: ['ops'],
        confirm: 'AI エージェントの運用担当',
        verify: '高リスク操作が自動実行されず、承認を経ること',
      },
      {
        measure: 'エージェントの権限を操作単位に絞り、実行を記録する',
        roles: ['ops'],
        joint: ['security', 'infra'],
        confirm: '基盤・運用の担当',
        verify: '操作ログに「誰が・何を・どの権限で」が残ること',
      },
    ],
  },
  {
    slug: 'mcp-tool-security',
    items: [
      {
        measure: 'MCP サーバーを許可リストで管理し、出所・版・説明文の変更を確認する',
        roles: ['security'],
        joint: ['infra', 'ops'],
        confirm: 'セキュリティ担当',
        verify: '許可したサーバーだけが接続され、更新時に再確認されること',
      },
      {
        measure: 'サーバーごとにスコープを分け、クライアントのトークンを転送しない',
        roles: ['app'],
        joint: ['ops', 'security'],
        confirm: 'アプリケーション担当',
        verify: 'サーバーごとに別の権限で動作し、監査ログに呼び出し元が残ること',
      },
    ],
  },
  {
    slug: 'agent-sandbox',
    items: [
      {
        measure: 'エージェントの作業ディレクトリと通信先を、タスクに必要な範囲へ限定する',
        roles: ['infra'],
        joint: ['app', 'security'],
        confirm: '基盤・運用の担当',
        verify: '実行ログで、許可したパスと宛先の外へのアクセスが無いこと',
      },
      {
        measure: '書き込み・コマンド実行を承認制にし、秘密は短命・最小スコープで渡す',
        roles: ['app'],
        joint: ['ops'],
        confirm: 'アプリケーション担当',
        verify: '確認なしの書き込み・コマンドが無く、トークンの期限とスコープが記録されていること',
      },
    ],
  },
  {
    slug: 'rag-security',
    items: [
      {
        measure: '回答の根拠とする文書を、検索の前にテナントと ACL で絞る',
        roles: ['app', 'infra'],
        joint: ['security'],
        confirm: 'アプリケーション担当',
        verify: '検索クエリ自体にテナントと権限の条件が入っているか、取得後に絞っていないかを確認する。',
      },
      {
        measure: '取り込んだ文書の指示を命令として扱わず、出典と信頼度を付けて扱う',
        roles: ['app'],
        joint: ['security'],
        confirm: 'アプリケーション担当',
        verify: '外部由来の文書が信頼済みとして生成に渡っていないか、出典が表示されるかを確認する。',
      },
      {
        measure: '削除・権限変更を索引へ反映し、再索引の遅れを運用で補う',
        roles: ['infra'],
        joint: ['app'],
        confirm: '基盤・運用の担当',
        verify: '文書の削除・権限変更が検索結果に反映されるまでの時間を把握しているか確認する。',
      },
    ],
  },
  {
    slug: 'cloud-iam',
    items: [
      {
        measure: '許可を操作とリソースに限定し、ワイルドカードを必要な範囲だけにする',
        roles: ['infra'],
        joint: ['security'],
        confirm: '基盤・運用の担当',
        verify: 'ロールの実効権限が一覧でき、ワイルドカードの許可に説明が付いていること',
      },
      {
        measure: '削除・権限変更を明示的に拒否し、条件（MFA）と承認を付ける',
        roles: ['infra'],
        joint: ['app', 'security'],
        confirm: '基盤・運用の担当',
        verify: '取り返しのつかない操作に明示的な拒否または承認があり、条件が設定されていること',
      },
      {
        measure: '長期キーをやめ、ロールと短期資格情報に寄せる',
        roles: ['app'],
        joint: ['infra'],
        confirm: 'アプリケーション担当',
        verify: '長期のアクセスキーが残っておらず、資格情報の期限が記録されていること',
      },
    ],
  },
  {
    slug: 'container-kubernetes-security',
    items: [
      {
        measure: 'Pod を非 root・読み取り専用・capabilities 最小で動かし、特権と hostPath を禁止する',
        roles: ['infra'],
        joint: ['app', 'security'],
        confirm: '基盤・運用の担当',
        verify: 'Pod Security Admission が restricted 相当で適用され、例外に承認と期限があること',
      },
      {
        measure: 'ServiceAccount の RBAC を必要な API と名前空間に限定する',
        roles: ['infra'],
        confirm: '基盤・運用の担当',
        verify: 'アプリの ServiceAccount に cluster-admin 相当が無く、権限が名前空間内に収まっていること',
      },
      {
        measure: 'NetworkPolicy で通信を既定拒否にし、必要な宛先だけ許可する',
        roles: ['infra'],
        joint: ['network'],
        confirm: 'ネットワーク担当',
        verify: '既定拒否の NetworkPolicy があり、許可した通信だけが通ることを確認していること',
      },
      {
        measure: 'Secret はファイルとしてマウントし、環境変数やログに出さない',
        roles: ['app'],
        confirm: 'アプリケーション担当',
        verify: 'Secret が環境変数で渡っておらず、ログに値が出ていないこと',
      },
    ],
  },
  {
    slug: 'software-supply-chain',
    items: [
      {
        measure: 'ロックファイルをコミットし、依存の版を固定する',
        roles: ['app'],
        confirm: 'アプリケーション担当',
        verify: 'lockfile がリポジトリにあり、CI が同じ版で再現できること',
      },
      {
        measure: '依存の署名と来歴を CI で検証する',
        roles: ['infra'],
        joint: ['security'],
        confirm: '基盤・運用の担当',
        verify: '来歴の無い依存が取り込まれないこと、検証失敗がビルドを止めること',
      },
      {
        measure: 'SBOM を生成して保存し、脆弱性情報と突き合わせる',
        roles: ['infra'],
        confirm: '基盤・運用の担当',
        verify: 'リリースごとに SBOM が保存され、照合の運用が回っていること',
      },
    ],
  },
  {
    slug: 'zero-trust',
    items: [
      { measure: '端末の管理状態と MFA を、アクセスのたびに確認する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '未管理端末・MFA 未設定で重要リソースに到達できないこと' },
      { measure: 'リソース単位で認可し、既定は拒否にする', roles: ['app'], confirm: 'アプリケーション担当', verify: '認証済みでも、許可されていないリソースは拒否されること' },
      { measure: '継続的に評価し、侵害の兆候でセッションを無効化する', roles: ['security'], confirm: 'セキュリティ担当', verify: '侵害の兆候で権限が落ちる運用があること' },
    ],
  },
  {
    slug: 'mfa-passkeys',
    items: [
      { measure: 'フィッシング耐性のある認証（パスキー）を主要な手段にする', roles: ['app'], confirm: 'アプリケーション担当', verify: 'パスキーでログインでき、偽サイトでは認証できないこと' },
      { measure: 'パスキー非対応の環境では、TOTP を補助に留め、回復を同じ強さにする', roles: ['app'], joint: ['security'], confirm: 'アプリケーション担当', verify: '回復がパスワードのみで迂回できないこと' },
      { measure: '共用端末ではセッションと資格情報を残さない', roles: ['app'], confirm: 'アプリケーション担当', verify: '共用端末でログアウト後に再認証が要求されること' },
    ],
  },
  {
    slug: 'dns-security',
    items: [
      { measure: '検証するリゾルバを使い、DNSSEC の検証結果を記録する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '改ざんされた応答が解決に使われないこと' },
      { measure: '端末・サーバーの名前解決を DoH/DoT で保護する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '平文 DNS が経路上に出ていないこと' },
      { measure: 'ドメイン管理と DNS 変更に多要素認証と承認を要求する', roles: ['security'], confirm: 'セキュリティ担当', verify: '委任やレコード変更に承認記録が残ること' },
    ],
  },
  {
    slug: 'email-security',
    items: [
      { measure: 'SPF・DKIM・DMARC を reject で運用し、報告を確認する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '失敗した送信が拒否され、報告が届くこと' },
      { measure: '類似ドメインを取得・監視し、表示名だけに頼らせない', roles: ['security'], confirm: 'セキュリティ担当', verify: '類似ドメインの監視と通報の手順があること' },
      { measure: '送金・権限変更の依頼は別経路で確認する', roles: ['app'], confirm: 'アプリケーション担当', verify: 'メールだけで手続きが完了しないこと' },
    ],
  },
  {
    slug: 'phishing-human',
    items: [
      { measure: 'ワンクリックで報告できる経路を用意し、報告を歓迎する', roles: ['security'], confirm: 'セキュリティ担当', verify: '報告が数分で届き、分析結果が返ること' },
      { measure: '送金・権限変更は別経路の確認を必須にする', roles: ['app'], confirm: 'アプリケーション担当', verify: 'メールだけで完了する手続きが無いこと' },
      { measure: '重要操作にパスキーと承認を要求する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '偽サイトでは認証できず、承認が残ること' },
    ],
  },
  {
    slug: 'devsecops-ci',
    items: [
      { measure: '秘密情報と依存の検査を CI で失敗させる', roles: ['app'], confirm: 'アプリケーション担当', verify: '手順と記録が実在すること' },
      { measure: '成果物に署名し、デプロイ権限を絞る', roles: ['infra'], confirm: '基盤・運用の担当', verify: '手順と記録が実在すること' },
    ],
  },
  {
    slug: 'logging-monitoring',
    items: [
      { measure: '重要イベントを構造化して記録する', roles: ['app'], confirm: 'アプリケーション担当', verify: '手順と記録が実在すること' },
      { measure: '保持・改ざん防止・通知の担当を決める', roles: ['infra'], confirm: '基盤・運用の担当', verify: '手順と記録が実在すること' },
    ],
  },
  {
    slug: 'physical-security',
    items: [
      { measure: '個人ごとの入退室と記録を運用する', roles: ['app'], confirm: 'アプリケーション担当', verify: '手順と記録が実在すること' },
      { measure: '退職・紛失時の失効と廃棄手順を決める', roles: ['infra'], confirm: '基盤・運用の担当', verify: '手順と記録が実在すること' },
    ],
  },
  {
    slug: 'ransomware-backup',
    items: [
      { measure: '不変・オフラインのコピーを運用する', roles: ['app'], confirm: 'アプリケーション担当', verify: '手順と実装が実在すること' },
      { measure: '復旧演習と RTO を決める', roles: ['infra'], confirm: '基盤・運用の担当', verify: '設定と記録が実在すること' },
    ],
  },
  {
    slug: 'toctou-race',
    items: [
      { measure: '確認と使用を原子的な操作にする', roles: ['app'], confirm: 'アプリケーション担当', verify: '手順と実装が実在すること' },
      { measure: '同時実行のロックと再検証を実装する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '設定と記録が実在すること' },
    ],
  },
  {
    slug: 'unsafe-deserialization',
    items: [
      { measure: '信頼できないデータをデータとして読む', roles: ['app'], confirm: 'アプリケーション担当', verify: '手順と実装が実在すること' },
      { measure: '許可リスト・署名・サイズ上限を設定する', roles: ['infra'], confirm: '基盤・運用の担当', verify: '設定と記録が実在すること' },
    ],
  },
];

export const OWNERSHIP_MAP = new Map(OWNERSHIP.map((entry) => [entry.slug, entry]));
