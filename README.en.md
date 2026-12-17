# Security Visualizer

[日本語版 README](README.md) · **English**

A set of web-security lessons you can follow in the browser. Each lesson shows the mechanism with a diagram, then lets you switch between a vulnerable and a fixed configuration in a small simulation, so you can see *why* the control works rather than just reading the rule.

- Live site: <https://tonbiattack.github.io/security-visualizer/>
- English entry: <https://tonbiattack.github.io/security-visualizer/en/>

Everything runs in the browser. There is no scanning, exploitation or probing of other sites, and nothing you type is sent anywhere.

## Features

<!-- lesson-count:start -->
- **43 lessons** across 6 categories.
<!-- lesson-count:end -->
- **Finding finder**: look up a lesson from a finding name, alias or CWE number in a report (25 entries). CVE numbers are not treated as a classification.
- **Risk assessment**: answer questions about a real configuration and get the conditions, reasons, remaining risk and sources for 12 themes, with a level (low / medium / high / urgent).
- **Practice tools**: architecture simulator, defenses comparison, findings triage, impact chains, owner roles, OWASP Top 10 mapping, cross search, secure examples by language (`/#/practice/languages`, five themes compared across Go, Java, TypeScript and Python with assumptions, official sources, a checked date and a verified status), layered security architecture (`/#/practice/layers`, three fictional systems—web / API, cloud and AI agent—followed layer by layer with responsibilities, trust boundaries, root-cause fixes versus mitigations, official source scope and limits, and judgement questions, checked 2026-12-17), design-review checklist, AI / LLM design review and residual risk comparison (`/#/review/ai`), before/after comparison, scenario exercises and a diagram builder. The AI review takes model hosting, RAG, vector database, MCP, tools, outbound APIs, sandboxing, data storage and approval as inputs, produces checks for trust boundaries, authorization, input/output, least privilege, audit and data leakage, and compares residual risk before and after a change. Unknown inputs are never treated as safe, and the OWASP GenAI Security Project and MCP sources record their checked date and version.
- **Quiz and incident cases**: what to check first in a given situation, and 38 real incident records (33 independent events) built from primary sources — with confirmed facts, unknowns, roles, timelines, source links and a last-checked date, kept separate from generalised scenarios. The quiz (`/#/quiz?mode=challenge`) also has a challenge mode: ten generated questions, three lives, a 30-second timer, combo and speed bonuses, a best score, rank S–D and a link back to the lessons you missed. Thirteen historical incidents from 2013–2024 (Target, Benesse, Japan Pension Service, Equifax, WannaCry, Marriott, Capital One, SolarWinds, Colonial Pipeline, Kaseya, LastPass, MOVEit and Change Healthcare) are included as well, separating facts confirmed in primary sources at the time of disclosure from later investigations and corrections (secondary sources); their data lives in `src/data/casesHistory.ts`. Incidents with sufficient published evidence (1Password, SmartHR / Notion AI, PLAID KARTE, plus ARARA, Yojiya, Bandai Logipal, Sagawa Express and the Digital Agency GSS file-sharing case) include a diagram of the published scope with evidence states, source links and a text alternative. A virtual before / after comparison (`/#/cases/compare`) separates published facts from a fictional learning model, reuses the existing comparison engine, keeps unconfirmed causes unknown, and does not claim the incident would have been prevented. Lesson tags (`/#/cases/lessons`) classify incident takeaways into themes such as least privilege, vendor management and monitoring, and collect related incidents, lessons, design review items, quizzes and OWASP/CWE classifications; badges distinguish published causes or responses from learning takeaways. A chronology (`/#/cases/timeline`) places the recorded incidents on a year and month axis, separating occurred, detected, disclosed and follow-up dates, filtering by kind, organization and lesson, and showing unknown dates and related organizations of the same event in separate sections; the recorded count is not the total number of incidents in society. A cross-company comparison (`/#/cases/compare-incidents`) filters by kind, role, lesson and event, and compares trust boundary, published cause, impact (count, unit, period, confirmed/estimated/unknown), response, lessons, sources and related lessons across companies; organizations in the same event, such as a vendor and its customer, are grouped so they are not double-counted, and the view is not a ranking.
- **Learning roadmap**: five learning routes (basics, attack flow, defenses, crypto and auth, AI) plus five role routes (frontend, backend, cloud and infrastructure, AI agent development, security practitioner). Role routes label required and advanced lessons, show prerequisites and link to related practice tools and the quiz, and state that they do not guarantee qualifications or job competence. Per-lesson not-started / learning / done progress is shared across all routes and kept in the browser. The order is suggested, never enforced.
- **Specialist exam mapping** (`/#/syllabus`): maps the Information Security Specialist Examination (Level 4) syllabus Ver.2.1 (checked 2026-12-16) — four major areas and 30 sub-items — to the lessons as direct, partial or not covered. The version, check date and IPA primary sources are shown, and gaps are listed. The page states in English that this is a Japanese national exam and does not guarantee exam coverage or a passing result.
- **Update operations** (`/#/sources`): last-checked dates for real incidents and CVEs, stale items (90+ days), follow-ups due (30+ days), the editorial queue, the correction log and the weekly collection workflow. Unverified candidates are never published automatically; they go through the Artifact and human review first.
- **Lesson graph**: prerequisites, related concepts, follow-on lessons and practice chains around a chosen lesson, with category filtering, an overview, a suggested order and links to the lessons. Relations come from lesson data, the roadmap and practice scenarios; tests check for prerequisite cycles and missing lesson ids.
- **Mastery map**: across the six categories, shows lessons done, in progress and not started, along with quiz answers, accuracy and unanswered state. Accuracy for categories with few answers is marked as a reference only; weak areas link to unstarted lessons and recent wrong answers. Progress and history stay in the browser, and the map does not claim mastery from a surface look or accuracy alone.
- **Machine-readable output**: JSON export and a CLI for the finding finder and risk assessment.
- **Static entry pages** per lesson and per language, with OGP, `hreflang` and a sitemap.
- **Progressive deep dives**: selected lessons include a deep-dive section that walks through the intro, technical detail, practitioner judgement, common misconceptions and residual risk at your own pace. Each item opens on demand, with links to the glossary and prerequisite lessons.
- **Predict before operating**: ten representative lessons include optional prediction questions that ask for the outcome before changing the demo. Scenarios can be applied to the demo and reset, and compare the prediction with the actual verdict and a causal explanation.
- **Reference links open in a new tab**: related lessons, glossary terms, individual incident cases and related tools open in a new tab so the page you are reading keeps its position and input state. Primary navigation such as the header and previous/next links stays in the same tab.

## Lessons

<!-- lessons-table:start -->
| # | Lesson | Slug | Category | Summary |
| --- | --- | --- | --- | --- |
| 1 | HTTP and HTTPS — encrypting the wire | `http-tls` | Transport protection | Switch between plain HTTP and TLS-protected HTTPS and see what an on-path attacker observes, plus what certificate validation actually guarantees. |
| 2 | Symmetric and public-key encryption — the key distribution problem | `crypto-encryption` | Cryptography | Run symmetric encryption (one key) and public-key encryption (public key encrypts, private key decrypts) to see the key distribution problem. |
| 3 | Hashes and signatures — detecting tampering | `crypto-signature-hash` | Cryptography | Run one-way hashing and public-key signatures to see how tampering is detected and how password storage should be designed. |
| 4 | Cookie attributes — when, where and who can read them | `cookie-attributes` | Cookies and state | Switch Secure, HttpOnly and SameSite and compare whether a cookie is stored, sent, or readable from JavaScript in each situation. |
| 5 | Same-origin policy and CORS — unreadable, yet delivered | `same-origin-cors` | Browser defences | Switch the origin boundary, simple requests and preflights, and Allow-Origin with credentials to see what CORS actually controls. |
| 6 | CSP and clickjacking: restrict execution and framing | `csp-clickjacking` | Browser defences | Toggle CSP allowlists and nonces plus frame-ancestors embed limits to see how XSS impact falls and clickjacking is stopped. |
| 7 | Cross-site scripting (XSS) — getting the output context wrong | `xss` | Web application vulnerabilities | Compare how the same input is interpreted when it is placed in HTML text, attributes, JavaScript or URLs, and see the escaping each context requires. |
| 8 | Cross-site request forgery (CSRF) — when the victim cookie helps the attacker | `csrf` | Web application vulnerabilities | Reproduce a cross-site request that rides on the victim session, then compare tokens and SameSite to see where the chain breaks. |
| 9 | SQL injection — the moment input turns from a value into syntax | `sql-injection` | Web application vulnerabilities | Compare concatenated SQL with a bound placeholder, and see condition bypass, UNION reads from another table and the risk of multiple statements. |
| 10 | SSRF — turning the server into a stepping stone into the internal network | `ssrf` | Web application vulnerabilities | A feature that fetches a user-supplied URL shows how reachability differs for public and internal hosts, and how an allowlist and network isolation change the result. |
| 11 | Session auth and IDOR — being logged in is not permission | `session-idor` | Authentication and authorization | Through an example where a session identifies the user but changing the URL ID exposes someone else’s document, compare function-level and object-level authorization. |
| 12 | JWT — a readable token that cannot be forged | `jwt` | Authentication and authorization | Issue a real HMAC-signed JWT and try payload tampering, expiration and alg none to see how signature and claim verification differ. |
| 13 | OAuth 2.0 and PKCE — making an intercepted code useless | `oauth-pkce` | Authentication and authorization | Assume an attacker stole the authorization code in the authorization code flow, and compare how PKCE, state and redirect_uri checks stop the token exchange. |
| 14 | WAF and defense in depth — separating the layers | `defense-in-depth` | Web application vulnerabilities | A WAF stops known patterns as an extra layer. Place the app-side root fix and the WAF with distinct roles. |
| 15 | Reverse proxy and TLS termination — where encryption ends | `reverse-proxy-tls` | Transport protection | When the LB terminates TLS, everything inside it is plaintext. Check "HTTPS means safe" hop by hop. |
| 16 | Vulnerable dependencies — checking reachability | `dependency-risk` | Web application vulnerabilities | A CVE in a dependency does not automatically affect you. Check the affected feature’s usage and the input path separately. |
| 17 | Directory traversal — when an input path escapes the base directory | `directory-traversal` | Web application vulnerabilities | Concatenating `../` onto a file name lets an attacker read configuration files and personal data outside the public directory. |
| 18 | Command injection — when input is interpreted as shell syntax | `command-injection` | Web application vulnerabilities | Concatenating a file name or parameter into a shell command lets `;` or `$()` run additional commands. |
| 19 | Information leaks through error messages — when failure explains the internals | `error-information-leak` | Web application vulnerabilities | Returning exceptions and stack traces as they are turns internal host names, database structure and source paths into a map for attackers. |
| 20 | Session fixation — logging in with an ID someone else handed you | `session-fixation` | Authentication and authorization | If the session ID does not change at login, an ID an attacker planted beforehand is taken over as it is. |
| 21 | Open redirect — when the return URL points at another site | `open-redirect` | Web application vulnerabilities | If the post-login return URL comes from the request, a value such as `//evil.example` sends users to another site. |
| 22 | Managing secrets — a key left in code leaks with the bundle | `secrets-management` | Web application vulnerabilities | Hard-coding API keys, passwords or private keys in code or configuration leaks them through the repository, build output and browser bundles. Keep them outside the code and rotate them. |
| 23 | API rate limiting — slow requests down to stop guessing and exhaustion | `api-rate-limiting` | Web application vulnerabilities | Accepting unlimited login attempts, searches and password resets invites brute force, scraping and resource exhaustion. Decide what to count, over which window, and how to answer. |
| 24 | Prompt injection — an instruction inside a document becomes an action | `prompt-injection` | Web application vulnerabilities | Instructions hidden in documents or web pages the AI reads can be executed ahead of the user’s request. Separate instructions from data, and never execute model output directly. |
| 25 | AI input and confidentiality — check what is inside before you paste | `ai-data-handling` | Web application vulnerabilities | Pasting text into an external AI service can put personal, contract or secret data into its storage, training and logs. Minimize the input and check the service terms first. |
| 26 | AI permissions and actions — make “what it can do” minimal | `ai-agency` | Web application vulnerabilities | Giving an AI tools lets it read, send and delete on your behalf. The broader the permission, the more an injection or mistake becomes real. Decide auto, review or block per action. |
| 27 | MCP and external tools — a tool description is not an instruction | `mcp-tool-security` | Web application vulnerabilities | Connecting external tools through MCP lets an AI call outside functions with its own authority. Risk sits in the description, the arguments, the scopes and the egress, not only in the tool code. Check whose authority each connection uses. |
| 28 | Sandboxing AI agents — isolation does not replace permissions | `agent-sandbox` | Web application vulnerabilities | When an AI agent may touch files, network or commands, the boundary of the execution environment decides how far it can go. Compare file, network, process, secret and user boundaries, and design beyond isolation alone. |
| 29 | RAG and vector databases — the retrieval boundary is the answer boundary | `rag-security` | Web application vulnerabilities | RAG retrieves documents to ground an answer. Where authorization happens — ingest, index, retrieval or generation — decides whether other tenants’ or out-of-role documents leak into the answer. Reason about ACLs and indirect instructions. |
| 30 | Cloud IAM and least privilege — scope by principal, action, resource and condition | `cloud-iam` | Web application vulnerabilities | Cloud IAM defines who may do what, on which resource, under which conditions. Compare wildcard allows, explicit denies, conditions and service identities using dummy policies. |
| 31 | Docker and Kubernetes — tighten permissions, traffic and secrets | `container-kubernetes-security` | Web application vulnerabilities | Containers are lightweight, but misconfiguration gives them host-level power. Compare non-root, capabilities, read-only filesystems, Pod Security Standards, RBAC, NetworkPolicy and Secret handling using dummy Pod specs. |
| 32 | Supply chain attacks, SBOMs and provenance | `software-supply-chain` | Web application vulnerabilities | Check how far pinning, signatures, provenance, SBOMs and isolation protect the dependency and build path, using a fixed fictional dependency graph. |
| 33 | Zero trust and network boundaries | `zero-trust` | Transport protection | Drop the assumption that the corporate network is safe, and compare how trust can be verified per user, device and resource using a fictional internal system. |
| 34 | MFA, passkeys and WebAuthn | `mfa-passkeys` | Authentication and authorization | Compare knowledge, possession and inherence factors, TOTP, passkey phishing resistance, RP ID and origin binding, and recovery flows using a simulated authentication flow. |
| 35 | DNS security — how far can you trust name resolution? | `dns-security` | Transport protection | Follow name resolution, caching, DNSSEC validation, DoH/DoT transport protection and the link between domain management and TLS using a fictional resolution flow. |
| 36 | Email spoofing defense — what SPF, DKIM and DMARC actually protect | `email-security` | Web application vulnerabilities | Walk through the three sender-authentication mechanisms (SPF, DKIM, DMARC) and the gaps left by lookalike domains, display names and forwarding in a fictional delivery flow. |
| 37 | Phishing and social engineering — what to read in the message | `phishing-human` | Web application vulnerabilities | The clues used in email, SMS, phone and QR impersonation (urgency, credentials, lookalike domains, payment changes) and the human verification steps, using a fictional message. |
| 38 | Physical security — defending from outside the network | `physical-security` | Web application vulnerabilities | Badge access, tailgating, visitors, shared PINs, badge revocation and device disposal, using a fictional site. |
| 39 | Logging and monitoring — what can you trace after a breach? | `logging-monitoring` | Web application vulnerabilities | Design logs that show who did what, keep personal data out, store them immutably and alert on them, using a fictional log record. |
| 40 | CI/CD security — where in the pipeline do you stop a failure? | `devsecops-ci` | Web application vulnerabilities | What to check and where to stop across code, build, artifact, deploy, runtime and monitoring, using a fictional pipeline. |
| 41 | Ransomware — build the ability to restore | `ransomware-backup` | Web application vulnerabilities | Assume encryption happens: combine offline and immutable copies, a protected console, segmentation, detection and drills. |
| 42 | TOCTOU and race conditions — what changes after the check | `toctou-race` | Web application vulnerabilities | Close check-then-use path swaps and concurrency races with atomic operations, locks and re-validation. |
| 43 | Unsafe deserialization — when data becomes code | `unsafe-deserialization` | Web application vulnerabilities | Rebuilding untrusted data with arbitrary classes enables gadget chains and code execution. Close it with allowlists, signatures and data formats. |
<!-- lessons-table:end -->

## Demo GIFs

Short GIFs show the diagram in motion, with burned-in captions in each language.

![CSRF diagram demo, Japanese caption: a trap page makes the browser send a request the user never intended](docs/media/csrf-flow-ja.gif)

![CSRF diagram demo, English caption](docs/media/csrf-flow-en.gif)

To regenerate: start the site with `npm run preview`, then run `node scripts/make-demo-gif.mjs http://127.0.0.1:4188 csrf` (arguments: base URL and lesson slug). The GIFs are written to `docs/media/`.
## Review notes

The technical claims and the Japanese/English structure of the 39 reviewed lessons (December 2026) are in [docs/LESSON_REVIEW.md](docs/LESSON_REVIEW.md) (Japanese; the scope and unchecked items are in that file); spelling consistency is enforced by `src/lessons/consistency.test.ts`.
Difficulty levels (Intro/Standard/Advanced) and the beginner guide shown at the top of lessons are described in [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) (Japanese). The catalog can be filtered by difficulty.

## Language

The UI shell, home page, lesson titles and summaries, About, every practice tool (architecture simulator, defenses, attack chains, triage, diagram builder, design review, before/after comparison, scenario exercises), the risk check, the cross-cutting search, OWASP mapping, fix ownership, quiz and incident cases are available in Japanese and English. The bodies of all 43 lessons are translated, including the diagram labels, simulations and code notes. The cross-cutting search excludes Japanese-only glossary terms in English mode.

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
- Update operations (`/#/sources`) show last-checked dates, stale items, the editorial queue and the correction log. The weekly collector (`scripts/collect-security-sources.mjs`) stores candidates as an Artifact and never publishes them automatically; `npm run collect:selftest` verifies deduplication, failure recording and the no-auto-publish rule.

## Deployment

Pushes to `main` run type checks, unit tests, E2E and the build, then deploy `dist/` to GitHub Pages through the workflow in `.github/workflows/`.

## License

MIT. See [LICENSE](LICENSE).
