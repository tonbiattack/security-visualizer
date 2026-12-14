import { useRef, useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { NoteList, Switch, Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { SlidingLimiter } from '../../lib/rateLimit';
import type { Lesson } from '../../types';

const LIMIT = 5;
const WINDOW_MS = 10_000;

const TEXT_JA = {
  frameTitle: '同じ利用者からの連続リクエストを、窓の内側で数える',
  frameIntro: `1 つの IP から ${WINDOW_MS / 1000} 秒に ${LIMIT} 回まで許可する例です。ボタンを続けて押すと 429 になります。`,
  send: 'リクエストを送る',
  reset: '記録をリセット',
  anotherLabel: '別の IP から送る',
  anotherHint: 'IP ごとに数えるため、別の IP は制限に達していません。',
  logLabel: '直近の結果',
  empty: 'まだリクエストはありません',
  allowed: (remaining: number) => `200 OK（残り ${remaining} 回）`,
  blocked: (seconds: number) => `429 Too Many Requests（${seconds} 秒後に再試行）`,
  toneOk: '制限内です',
  toneBad: '制限に達しています',
  noteLabel: '実務での注意',
  notes: [
    '制限は「IP だけ」で数えると、共有回線の利用者や NAT の裏の正規利用者を巻き込みます。アカウント・トークン・エンドポイントも組み合わせます。',
    'ログインやパスワード再発行は、総当たりを防ぐためにより厳しく数えます（試行回数・遅延・ロック）。',
    '429 を返すときは Retry-After を付け、クライアントが待てるようにします。',
  ],
  footnote: 'このデモはブラウザ内の模擬です。実際のサーバーやネットワークには接続しません。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Count burst requests from one user inside a window',
  frameIntro: `This example allows ${LIMIT} requests per ${WINDOW_MS / 1000} seconds from one IP. Press the button repeatedly to reach 429.`,
  send: 'Send request',
  reset: 'Reset history',
  anotherLabel: 'Send from another IP',
  anotherHint: 'Counts are per IP, so the other IP is still within the limit.',
  logLabel: 'Recent results',
  empty: 'No requests yet',
  allowed: (remaining: number) => `200 OK (${remaining} left)`,
  blocked: (seconds: number) => `429 Too Many Requests (retry in ${seconds}s)`,
  toneOk: 'Within the limit',
  toneBad: 'Limit reached',
  noteLabel: 'Notes for real systems',
  notes: [
    'Counting only by IP affects users behind shared lines and NAT. Combine account, token and endpoint keys.',
    'Login and password reset need stricter limits (attempts, delays, lockout) to stop guessing.',
    'Attach Retry-After to 429 responses so clients know how long to wait.',
  ],
  footnote: 'This demo runs in the browser as a simulation. No real server or network is contacted.',
};

interface Entry {
  id: number;
  ok: boolean;
  text: string;
}

function RateLimitDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const limiter = useRef(new SlidingLimiter(LIMIT, WINDOW_MS));
  const [entries, setEntries] = useState<Entry[]>([]);
  const [anotherIp, setAnotherIp] = useState(false);
  const nextId = useRef(0);

  function send() {
    const key = anotherIp ? 'ip-2' : 'ip-1';
    const result = limiter.current.hit(key, Date.now());
    const text = result.allowed
      ? t.allowed(result.remaining)
      : t.blocked(Math.ceil(result.retryAfterMs / 1000));
    nextId.current += 1;
    setEntries((current) => [{ id: nextId.current, ok: result.allowed, text }, ...current].slice(0, 6));
  }

  function reset() {
    limiter.current.clear();
    setEntries([]);
  }

  const lastBlocked = entries.length > 0 && !entries[0].ok;

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <div className="demo-row">
          <button type="button" className="btn" onClick={send}>
            {t.send}
          </button>
          <button type="button" className="btn btn--ghost" onClick={reset}>
            {t.reset}
          </button>
        </div>
        <Switch label={t.anotherLabel} hint={t.anotherHint} checked={anotherIp} onChange={setAnotherIp} />
        <Verdict tone={lastBlocked ? 'bad' : 'ok'} title={lastBlocked ? t.toneBad : t.toneOk}>
          <NoteList label={t.logLabel} items={entries.length ? entries.map((entry) => entry.text) : [t.empty]} />
        </Verdict>
        <div className="field">
          <span className="field__label">{t.noteLabel}</span>
          <ul className="note-list">
            {t.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'api-rate-limiting',
  title: 'API レート制限 — 速さを制限して、総当たりと枯渇を防ぐ',
  category: 'appsec',
  summary:
    'ログイン試行・検索・パスワード再発行などを無制限に受け付けると、総当たり・スクレイピング・リソース枯渇の入口になります。数える単位と窓を決めて制限します。',
  tags: ['レート制限', 'ブルートフォース', 'API'],
  overview: [
    'レート制限は「速さ」を制限する対策です。1 回のリクエストは正しくても、短時間に大量に送られると、パスワードの総当たり・認証コードの推測・データの一括取得・リソースの枯渇が成立します。',
    '設計で決めるのは、何を単位に数えるか（IP・アカウント・トークン・エンドポイント）、どの窓で数えるか（固定 1 分か、スライディング窓か）、超えたときにどう返すか（429 と Retry-After）です。',
    '制限は攻撃者を完全に止めるものではありません。遅延・ロック・監視・多要素認証と組み合わせ、突破されたときの被害を小さくします。',
  ],
  conditions: [
    'ログイン・認証コード・パスワード再発行の試行回数に上限がない。',
    '検索 API や一覧 API を、ページングなしで大量に呼べる。',
    '制限を IP だけで数えており、共有回線・NAT・プロキシの影響を考慮していない。',
    '制限に達したときの応答がなく、クライアントが待ち時間を知れない。',
    '制限の状態をメモリだけに持ち、複数台構成で数え漏れる。',
  ],
  impact: [
    'パスワードや認証コードの総当たりが現実的な時間で成功します。',
    '大量の検索・取得でデータを抜かれ、スクレイピングを許します。',
    '1 利用者の連続リクエストで、共有リソースが枯渇します（DoS の入口）。',
    '制限がないことで、侵害後の自動化（アカウント列挙・カード試行）を助けます。',
  ],
  mechanism: {
    caption: '制限がない API で、試行が積み上がる流れ',
    steps: [
      { from: 'attacker', to: 'client', label: '候補リストを用意', detail: 'よく使われるパスワードや認証コードの候補を並べる。' },
      { from: 'client', to: 'server', label: 'ログインを連続で試す', detail: '1 秒に何十回でもリクエストを送る。' },
      { from: 'server', to: 'server', label: '毎回照合する', detail: '制限がないため、すべての試行を処理する。', tone: 'bad' },
      { from: 'server', to: 'attacker', label: '成功した試行を返す', detail: '一致した時点で、認証が成立する。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'アカウントを乗っ取る', detail: '得た認証情報で、正規利用者として操作する。', tone: 'bad' },
    ],
  },
  demo: {
    title: '同じ IP から連続で送り、429 になるまで見る',
    intro: '5 回までは通り、6 回目からは待ち時間付きで拒否されます。',
    Component: RateLimitDemo,
  },
  badCode: {
    title: '試行回数を数えず、すべて処理している',
    lang: 'javascript',
    code: `app.post('/login', async (req, res) => {
  const user = await users.findByEmail(req.body.email);
  if (!user || !(await verify(req.body.password, user.hash))) {
    return res.status(401).json({ message: 'Invalid credentials' }); // 何回でも試せる
  }
  res.json({ token: issueToken(user) });
});`,
    note: '制限がないと、候補の数だけ試行でき、成功するまで止まりません。',
  },
  goodCode: {
    title: '単位と窓を決めて数え、超えたら待たせる',
    lang: 'javascript',
    code: `app.post('/login',
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 10,                 // 10 分に 10 回まで
    keyGenerator: (req) => req.body.email, // アカウント単位
    standardHeaders: true,
    legacyHeaders: false,
  }),
  async (req, res) => {
    // ...
    res.status(429).json({ message: 'Try again later' });
  });`,
    note: 'アカウント単位と IP 単位を併用し、共有ストア（Redis など）で数えます。ログイン以外の API にも、エンドポイントごとの上限を設定します。',
  },
  limits: [
    'レート制限は攻撃を遅くするだけで、認証情報の使い回しや侵害済みアカウントには効きません。多要素認証・監視と併用します。',
    'IP 単位だけの制限は、共有回線の正規利用者を巻き込みます。アカウントやトークンとの組み合わせが必要です。',
    '複数台構成では、各インスタンスのメモリで数えると合計が上限を超えます。共有ストアを使います。',
    'このデモはブラウザ内の模擬で、実際のサーバーやネットワークには接続しません。',
  ],
  references: [
    { title: 'Denial of Service Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'CWE-307: Improper Restriction of Excessive Authentication Attempts', url: 'https://cwe.mitre.org/data/definitions/307.html', source: 'その他' },
    { title: 'RFC 6585: 428, 429, 431, 511', url: 'https://www.rfc-editor.org/rfc/rfc6585', source: 'RFC' },
  ],
  related: ['session-fixation', 'csrf'],
  issue: 59,
  minutes: 9,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'API rate limiting — slow requests down to stop guessing and exhaustion',
  summary:
    'Accepting unlimited login attempts, searches and password resets invites brute force, scraping and resource exhaustion. Decide what to count, over which window, and how to answer.',
  tags: ['Rate limiting', 'Brute force', 'API'],
  overview: [
    'Rate limiting restricts speed. A single request may be legitimate, but sending many in a short time enables password guessing, code guessing, bulk data collection and resource exhaustion.',
    'The design choices are what to count (IP, account, token, endpoint), how to window it (fixed minute or sliding window), and how to answer when the limit is hit (429 with Retry-After).',
    'Throttling does not stop an attacker by itself. Combine it with delays, lockouts, monitoring and multi-factor authentication to limit the damage when something gets through.',
  ],
  conditions: [
    'Login, verification code and password reset attempts have no upper bound.',
    'Search or listing APIs can be called at volume without paging.',
    'Limits are counted only by IP, ignoring shared lines, NAT and proxies.',
    'There is no response for hitting the limit, so clients cannot know how long to wait.',
    'Limit state lives only in memory, so multiple instances undercount.',
  ],
  impact: [
    'Password and code guessing succeeds in realistic time.',
    'Bulk search and fetching let someone take data and scrape the site.',
    'One user\'s burst exhausts shared resources (an entry point for DoS).',
    'No limits help automation after a breach (account enumeration, card testing).',
  ],
  mechanism: {
    caption: 'Attempts pile up on an API without limits',
    steps: [
      { from: 'attacker', to: 'client', label: 'Prepare a candidate list', detail: 'Common passwords or verification codes in a list.' },
      { from: 'client', to: 'server', label: 'Try logins in a loop', detail: 'Send dozens of requests per second.' },
      { from: 'server', to: 'server', label: 'Check every attempt', detail: 'With no limit, every request is processed.', tone: 'bad' },
      { from: 'server', to: 'attacker', label: 'Return the successful attempt', detail: 'The moment one matches, authentication succeeds.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Take over the account', detail: 'Act as the real user with the credentials found.', tone: 'bad' },
    ],
  },
  demo: {
    Component: RateLimitDemo,
    title: 'Send from one IP until it returns 429',
    intro: 'The first five pass; from the sixth, requests are rejected with a wait time.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Processing every attempt without counting',
    code: `app.post('/login', async (req, res) => {
  const user = await users.findByEmail(req.body.email);
  if (!user || !(await verify(req.body.password, user.hash))) {
    return res.status(401).json({ message: 'Invalid credentials' }); // try forever
  }
  res.json({ token: issueToken(user) });
});`,
    note: 'With no limit, the number of guesses equals the size of the candidate list until one succeeds.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Choose the unit and window, then make the client wait',
    code: `app.post('/login',
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 10,                 // 10 attempts per 10 minutes
    keyGenerator: (req) => req.body.email, // per account
    standardHeaders: true,
    legacyHeaders: false,
  }),
  async (req, res) => {
    // ...
    res.status(429).json({ message: 'Try again later' });
  });`,
    note: 'Combine account and IP keys and count in a shared store such as Redis. Add per-endpoint limits to APIs beyond login.',
  },
  limits: [
    'Rate limiting only slows an attacker; it does not stop credential reuse or already-compromised accounts. Pair it with MFA and monitoring.',
    'IP-only limits affect legitimate users on shared lines. Combine them with account or token keys.',
    'On multiple instances, in-memory counting lets the total exceed the limit. Use a shared store.',
    'This demo is a browser simulation and contacts no real server or network.',
  ],
};

export default ja;
