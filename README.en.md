# Security Visualizer

[日本語版 README](README.md) · **English**

A set of web-security lessons you can follow in the browser. Each lesson shows the mechanism with a diagram, then lets you switch between a vulnerable and a fixed configuration in a small simulation, so you can see *why* the control works rather than just reading the rule.

- Live site: <https://tonbiattack.github.io/security-visualizer/>
- English entry: <https://tonbiattack.github.io/security-visualizer/en/>

Everything runs in the browser. There is no scanning, exploitation or probing of other sites, and nothing you type is sent anywhere.

## Features

- **36 lessons** across the network, browser, crypto, authentication and application layers. Each one has a diagram, a step-by-step mechanism, conditions for the weakness to hold, a before/after simulation, mitigations and references.
- **Finding finder**: look up a lesson from a finding name, alias or CWE number in a report (25 entries). CVE numbers are not treated as a classification.
- **Risk assessment**: answer questions about a real configuration and get the conditions, reasons, remaining risk and sources for 12 themes, with a level (low / medium / high / urgent).
- **Practice tools**: architecture simulator, defenses comparison, findings triage, impact chains, owner roles, OWASP Top 10 mapping, cross search, design-review checklist, before/after comparison and a diagram builder.
- **Quiz and incident cases**: what to check first in a given situation, and six real incidents built from primary sources — with confirmed facts, unknowns, roles, timelines, source links and a last-checked date, kept separate from generalised scenarios.
- **Learning roadmap**: five routes (basics, attack flow, defenses, crypto and auth, AI) with per-lesson not-started / learning / done progress kept in the browser. The order is suggested, never enforced.
- **Machine-readable output**: JSON export and a CLI for the finding finder and risk assessment.
- **Static entry pages** per lesson and per language, with OGP, `hreflang` and a sitemap.

## Lessons

| Slug | Title |
| --- | --- |
| http-tls | HTTP and HTTPS — encrypting the wire |
| crypto-encryption | Symmetric and public-key encryption — the key distribution problem |
| crypto-signature-hash | Hashes and signatures — detecting tampering |
| cookie-attributes | Cookie attributes — when, where, and who can read them |
| same-origin-cors | Same-origin policy and CORS — unreadable but reachable |
| csp-clickjacking | CSP and clickjacking: restrict execution and framing |
| xss | Cross-site scripting (XSS) — getting the output context wrong |
| csrf | Cross-site request forgery (CSRF) — when the victim cookie helps the attacker |
| sql-injection | SQL injection — the moment input turns from a value into syntax |
| ssrf | SSRF — using the server as a stepping stone into the internal network |
| session-idor | Session auth and IDOR — logged in is not authorized |
| jwt | JWT — a readable token and detectable tampering |
| oauth-pkce | OAuth 2.0 and PKCE — invalidating a stolen authorization code |
| defense-in-depth | WAF and defense in depth — separating the layers |
| reverse-proxy-tls | Reverse proxy and TLS termination — where encryption ends |
| dependency-risk | Vulnerable dependencies — checking reachability |
| directory-traversal | Directory traversal — when a path escapes its base |
| command-injection | Command injection — when input becomes shell syntax |
| error-information-leak | Error messages that leak — when failures explain internals |
| session-fixation | Session fixation — logging in with a pre-set ID |
| open-redirect | Open redirect — when the return target points outside |
| secrets-management | Secrets management — a key left in code leaks with the bundle |
| api-rate-limiting | API rate limiting — slow requests to stop guessing |

## Demo GIFs

Short GIFs show the diagram in motion, with burned-in captions in each language.

![CSRF diagram demo, Japanese caption: a trap page makes the browser send a request the user never intended](docs/media/csrf-flow-ja.gif)

![CSRF diagram demo, English caption](docs/media/csrf-flow-en.gif)

To regenerate: start the site with `npm run preview`, then run `node scripts/make-demo-gif.mjs http://127.0.0.1:4188 csrf` (arguments: base URL and lesson slug). The GIFs are written to `docs/media/`.
## Review notes

The technical claims and the Japanese/English structure of all 36 lessons were checked in December 2026. The record is in [docs/LESSON_REVIEW.md](docs/LESSON_REVIEW.md) (Japanese); spelling consistency is enforced by `src/lessons/consistency.test.ts`.
Difficulty levels (Intro/Standard/Advanced) and the beginner guide shown at the top of lessons are described in [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) (Japanese). The catalog can be filtered by difficulty.

## Language

The UI shell, home page, lesson titles and summaries, About, every practice tool (architecture simulator, defenses, attack chains, triage, diagram builder, design review, before/after comparison), the risk check, the cross-cutting search, OWASP mapping, fix ownership, quiz and incident cases are available in Japanese and English. The bodies of all 30 lessons are translated, including the diagram labels, simulations and code notes. The cross-cutting search excludes Japanese-only glossary terms in English mode.

- URL: `/en/` is English, `/` is Japanese. The URL wins over a saved preference, which wins over the browser language.
- Switching language keeps you on the same lesson or tool.
- `html lang`, `hreflang`, canonical URLs, OGP locale and the sitemap are generated per language.

To translate a lesson body, see “教材本文を翻訳する場合” in the [Japanese README](README.md).

## Development

Node.js 22 or later.

```powershell
npm ci

npm run dev        # http://127.0.0.1:5173/
npm run build      # type check, vite build, static entry pages
npm test           # unit tests (Vitest)
npx playwright test  # E2E and accessibility checks
```

## Structure

```text
src/
  pages/               Screens (home, lessons, finder, risk, practice tools)
  lessons/<slug>/      Lesson bodies: diagrams, simulation and text
  data/lessons.ts      Lesson registry (collected with import.meta.glob)
  data/risk/           Risk rules, one file per theme
  lib/                 Judgement logic, shared utilities, i18n
scripts/               Static pages, OGP images, CLI generation
e2e/                   Playwright scenarios and accessibility checks
docs/                  Screenshots and design notes
```

The CLI lives in `cli/` (Node.js, no extra runtime dependency).

## Safety and scope

- Learning material only. It does not scan, exploit or attack real hosts.
- A judgement is an organised explanation, not a formal diagnosis or a waiver from a real assessment. Confirm the actual configuration and communications yourself.
- No third-party analytics beyond the page-view counter; lesson input, search terms and answers are not sent.

## Deployment

Pushes to `main` run type checks, unit tests, E2E and the build, then deploy `dist/` to GitHub Pages through the workflow in `.github/workflows/`.

## License

MIT. See [LICENSE](LICENSE).
