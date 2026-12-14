import type { RoleId } from '../../lib/practice';

/** 対策の持ち主の英語表示（日本語の正本は roles.ts）。 */
export const ROLE_EN: Record<RoleId, { label: string; scope: string }> = {
  app: {
    label: 'Application development',
    scope: 'Controls decided in code: parsing input, escaping output, authorization checks, and how cryptography is used.',
  },
  infra: {
    label: 'Platform and cloud',
    scope: 'Servers, TLS termination, WAF, cloud configuration and certificate deployment.',
  },
  network: {
    label: 'Network',
    scope: 'Routing, segmentation, egress control and firewalls.',
  },
  ops: {
    label: 'Operations and monitoring',
    scope: 'Logs, monitoring, alerts, update operations and incident response.',
  },
  security: {
    label: 'Security',
    scope: 'Policy, design review, assessment and material for risk acceptance. Implementation stays with the owner.',
  },
  idp: {
    label: 'Identity platform',
    scope: 'IdP, OAuth clients, token issuance and session management.',
  },
};

export interface OwnershipEn {
  measure: string;
  confirm: string;
  verify: string;
}

export const OWNERSHIP_EN: Record<string, OwnershipEn[]> = {
  'http-tls': [
    {
      measure: 'Make HTTPS the default and close the HTTP listener (including HSTS)',
      confirm: 'Owner of the domain and certificates; whoever configures the CDN or load balancer',
      verify: 'HTTP is consolidated into HTTPS and HSTS is present in responses',
    },
  ],
  'crypto-encryption': [
    {
      measure: 'Choose the cipher and key derivation per use case and generate a fresh IV each time',
      confirm: 'Owner of the key store (KMS or secret manager)',
      verify: 'IVs are random and never reused, and no key is embedded in code',
    },
  ],
  'crypto-signature-hash': [
    {
      measure: 'Store passwords with a salted slow hash and compare in constant time',
      confirm: 'Owner of the identity platform',
      verify: 'Hash choice and salt storage, and login response time stays constant',
    },
  ],
  'cookie-attributes': [
    {
      measure: 'Set Secure / HttpOnly / SameSite explicitly on authentication cookies',
      confirm: 'The app that issues cookies and the TLS termination owner',
      verify: 'Set-Cookie attributes, and that the cookie is not sent over HTTP',
    },
  ],
  'same-origin-cors': [
    {
      measure: 'Manage allowed CORS origins as an exact-match list',
      confirm: 'Owner of the front end that calls the API',
      verify: 'Requests with a non-matching Origin are rejected, and credentials are not combined with a wildcard',
    },
  ],
  'csp-clickjacking': [
    {
      measure: 'Send CSP and frame-ancestors as response headers',
      confirm: 'The app returning HTML and the reverse proxy that adds headers',
      verify: 'The headers appear in real responses and are not left in Report-Only',
    },
  ],
  xss: [
    {
      measure: 'Escape for each output context and avoid dangerous insertion APIs',
      confirm: 'Implementers of templates and the front end',
      verify: 'No direct insertion such as innerHTML remains, and CSP is used together',
    },
  ],
  csrf: [
    {
      measure: 'Combine tokens, Origin checks and SameSite for state changes',
      confirm: 'Issuer of the session cookie',
      verify: 'Every state-changing endpoint verifies, and tokens are unguessable',
    },
  ],
  'sql-injection': [
    {
      measure: 'Pass values through placeholders and keep database privileges minimal',
      confirm: 'Database administrator',
      verify: 'No string-concatenated queries remain, and the DB user has minimal privileges',
    },
  ],
  ssrf: [
    {
      measure: 'Restrict destinations with an allowlist and separate egress',
      confirm: 'Cloud network administrator and egress proxy owner',
      verify: 'Internal addresses and metadata endpoints cannot be reached',
    },
  ],
  'session-idor': [
    {
      measure: 'Decide owner and sharing scope on the server for every resource',
      confirm: 'Owner of the data model and permission design',
      verify: "Another user's identifier returns 403/404 and never crosses tenants",
    },
  ],
  jwt: [
    {
      measure: 'Fix the algorithm and verify signature and claims (aud / iss / exp)',
      confirm: 'Both the token issuer and the verifying party',
      verify: 'alg none is rejected and expired or tampered tokens fail',
    },
  ],
  'oauth-pkce': [
    {
      measure: 'Use PKCE and state, and verify redirect_uri by exact match',
      confirm: 'IdP configurer and client registration owner',
      verify: 'A state mismatch stops the flow and authorization codes cannot be reused',
    },
  ],
  'defense-in-depth': [
    {
      measure: 'Design a layer that removes the cause (app) separately from detection and reduction (WAF etc.)',
      confirm: 'Design review owner and operators of each layer',
      verify: 'The app still defends with the WAF removed, and detection works',
    },
  ],
  'reverse-proxy-tls': [
    {
      measure: 'Trust only known proxies and do not believe Forwarded headers unconditionally',
      confirm: 'Owner of the load balancer / reverse proxy',
      verify: 'Spoofing X-Forwarded-Proto from outside does not change the HTTPS decision',
    },
  ],
  'dependency-risk': [
    {
      measure: 'Check where the vulnerable dependency is used and reachable, then update to a fixed version',
      confirm: 'Owner of the dependency update policy and SBOM',
      verify: 'Re-run the reproduction after the update and keep a record of the reachable path',
    },
  ],
  'directory-traversal': [
    {
      measure: 'Compare the resolved path against the allowed directory',
      confirm: 'Owner of file layout and permissions',
      verify: '../ and encoded variants are rejected',
    },
  ],
  'command-injection': [
    {
      measure: 'Pass an argument array without a shell, and validate arguments with an allowlist',
      confirm: 'Owner of the execution environment (container or host)',
      verify: 'No shell execution remains, and the runtime user has minimal privileges',
    },
  ],
  'error-information-leak': [
    {
      measure: 'Separate user-facing responses from internal logs and trace with a correlation ID',
      confirm: 'Owner of the log platform and monitoring',
      verify: 'User responses contain no stack traces and logs carry a correlation ID',
    },
  ],
  'session-fixation': [
    {
      measure: 'Regenerate the session ID on successful authentication and invalidate the old one',
      confirm: 'Implementer of session management',
      verify: 'The pre-login ID no longer works after login',
    },
  ],
  'open-redirect': [
    {
      measure: 'Restrict destinations to fixed paths or an allowlist',
      confirm: 'Owner who defined the redirect specification',
      verify: 'External URLs and values starting with // are rejected',
    },
  ],
  'secrets-management': [
    {
      measure: 'Keep secrets out of code and inject them at runtime from a secrets store',
      confirm: 'Owner of build and release configuration',
      verify: 'No secret appears in the repository, build output or browser JavaScript',
    },
    {
      measure: 'Prepare revocation and reissue for a suspected leak',
      confirm: 'Credential administrator',
      verify: 'The blast radius can be identified and rotated in a short time',
    },
  ],
  'api-rate-limiting': [
    {
      measure: 'Set limits with explicit keys and windows for login, reset and search',
      confirm: 'API designer',
      verify: 'Over-limit requests return 429 with Retry-After and counts live in a shared store',
    },
  ],
'prompt-injection': [
    {
      measure: 'Separate system instructions from external data, and never treat text from fetched documents as commands',
      confirm: 'AI feature designer and implementer',
      verify: 'A test that plants instructions in a fetched document shows the model does not follow them',
    },
    {
      measure: 'Do not pass model output straight into external actions, HTML or shell commands',
      confirm: 'Owner of the feature that uses the output',
      verify: 'Validation, escaping or confirmation is applied for each use of the output',
    },
  ],
  'ai-data-handling': [
    {
      measure: 'Minimize and mask personal data and secrets before sending them to an external AI',
      confirm: 'Owner of the AI feature and its data handling',
      verify: 'A sample of the payload shows no unnecessary personal data',
    },
    {
      measure: 'Check the vendor storage and training settings and the contract',
      confirm: 'Procurement, legal and security',
      verify: 'Settings and contract that exclude training are in force',
    },
  ],
  'ai-agency': [
    {
      measure: 'Require human confirmation for irreversible actions (send, delete, permission change)',
      confirm: 'Operator of the AI agent',
      verify: 'High-risk actions are not auto-executed and go through approval',
    },
    {
      measure: 'Scope agent permissions per action and record executions',
      confirm: 'Platform and operations',
      verify: 'Logs record who did what, with which permission',
    },
  ],
  'mcp-tool-security': [
    {
      measure: 'Keep an allowlist of MCP servers and re-check the publisher, version and description on updates',
      confirm: 'Security owner',
      verify: 'Only allowlisted servers connect, and updates are re-reviewed',
    },
    {
      measure: 'Give each server its own scope and never forward the client token',
      confirm: 'Application owner',
      verify: 'Each server runs with separate permissions and audit logs record the caller',
    },
  ],
  'agent-sandbox': [
    {
      measure: 'Limit the agent’s working directory and network destinations to what the task needs',
      confirm: 'Platform and operations',
      verify: 'Execution logs show no access outside the allowed paths and destinations',
    },
    {
      measure: 'Require approval for writes and commands, and inject short-lived, least-privilege secrets',
      confirm: 'Application owner',
      verify: 'No unapproved writes or commands, and tokens record their scope and expiry',
    },
  ],
  'rag-security': [
    {
      measure: 'Filter documents to the tenant and ACL before retrieval, not after',
      confirm: 'Application owner',
      verify: 'The retrieval query itself carries tenant and permission conditions',
    },
    {
      measure: 'Never treat instructions inside imported documents as commands; carry sources and trust level',
      confirm: 'Application owner',
      verify: 'Externally sourced documents are not passed as trusted, and sources are shown',
    },
    {
      measure: 'Propagate deletions and permission changes to the index, and cover lag in operations',
      confirm: 'Platform and operations',
      verify: 'The team knows the delay before deletions and permission changes reach search results',
    },
  ],
  'cloud-iam': [
    {
      measure: 'Scope allows to the needed actions and resources; keep wildcards to a reviewed minimum',
      confirm: 'Platform and operations',
      verify: 'Effective permissions per role can be listed, and each wildcard allow has a rationale',
    },
    {
      measure: 'Explicitly deny deletions and permission changes, and add MFA and approval',
      confirm: 'Platform and operations',
      verify: 'Irreversible actions have an explicit deny or approval, with conditions configured',
    },
    {
      measure: 'Move from long-lived keys to roles and short-lived credentials',
      confirm: 'Application owner',
      verify: 'No long-lived access keys remain, and credential expiry is recorded',
    },
  ],
  'container-kubernetes-security': [
    {
      measure: 'Run Pods as non-root with a read-only filesystem and minimal capabilities; forbid privileged and hostPath',
      confirm: 'Platform and operations',
      verify: 'Pod Security Admission enforces restricted-equivalent settings, and exceptions have approval and expiry',
    },
    {
      measure: 'Scope the ServiceAccount RBAC to the needed APIs and namespaces',
      confirm: 'Platform and operations',
      verify: 'The application ServiceAccount has no cluster-admin equivalent and stays within its namespace',
    },
    {
      measure: 'Default-deny with NetworkPolicy, allowing only required destinations',
      confirm: 'Network',
      verify: 'A default-deny NetworkPolicy exists and only allowed traffic passes',
    },
    {
      measure: 'Mount Secrets as files instead of environment variables or logs',
      confirm: 'Application owner',
      verify: 'Secrets are not passed as environment variables and never appear in logs',
    },
  ],
  'software-supply-chain': [
    { measure: 'Commit the lockfile and pin dependency versions', confirm: 'Application owner', verify: 'The lockfile is in the repository and CI reproduces the same versions' },
    { measure: 'Verify dependency signatures and provenance in CI', confirm: 'Platform and operations', verify: 'No dependency without provenance enters, and verification failures stop the build' },
    { measure: 'Generate and keep SBOMs, matching them against vulnerability data', confirm: 'Platform and operations', verify: 'An SBOM is stored per release and matching runs regularly' },
  ],
  'zero-trust': [
    { measure: 'Verify device posture and MFA on every access', confirm: 'Platform and operations', verify: 'Unmanaged devices or missing MFA cannot reach important resources' },
    { measure: 'Authorize per resource with a default deny', confirm: 'Application owner', verify: 'Authenticated callers are still denied resources they are not allowed' },
    { measure: 'Continuously evaluate and revoke sessions on signs of compromise', confirm: 'Security', verify: 'Access is dropped when compromise signals appear' },
  ],
  'mfa-passkeys': [
    { measure: 'Make phishing-resistant authentication (passkeys) the primary method', confirm: 'Application owner', verify: 'Passkey login works and a phishing site cannot authenticate' },
    { measure: 'Where passkeys are unavailable, keep TOTP as a fallback and make recovery equally strong', confirm: 'Application owner', verify: 'Recovery cannot be bypassed with a password alone' },
    { measure: 'Leave no sessions or credentials on shared devices', confirm: 'Application owner', verify: 'Shared devices require authentication again after sign-out' },
  ],
  'dns-security': [
    { measure: 'Use a validating resolver and record DNSSEC validation results', confirm: 'Infrastructure owner', verify: 'Tampered answers are never used for resolution' },
    { measure: 'Protect name resolution from devices and servers with DoH/DoT', confirm: 'Infrastructure owner', verify: 'Plain DNS does not leave the host' },
    { measure: 'Require MFA and approval for domain management and DNS changes', confirm: 'Security owner', verify: 'Delegation and record changes leave an approval trail' },
  ],
  'email-security': [
    { measure: 'Run SPF, DKIM and DMARC with reject and review reports', confirm: 'Infrastructure owner', verify: 'Failing senders are rejected and reports arrive' },
    { measure: 'Register and monitor lookalike domains so display names are not trusted alone', confirm: 'Security owner', verify: 'Monitoring and reporting for lookalike domains exist' },
    { measure: 'Confirm payment and permission changes through another channel', confirm: 'Application owner', verify: 'No workflow completes from email alone' },
  ],
  'phishing-human': [
    { measure: 'Provide a one-click reporting path and welcome reports', confirm: 'Security owner', verify: 'Reports arrive within minutes and get analysis' },
    { measure: 'Require out-of-band confirmation for payments and permission changes', confirm: 'Application owner', verify: 'No process completes from email alone' },
    { measure: 'Require passkeys and approvals for critical actions', confirm: 'Infrastructure owner', verify: 'Phishing sites cannot authenticate and approvals are logged' },
  ],
  'devsecops-ci': [
    { measure: 'Fail secret and dependency checks in CI', confirm: 'App owner', verify: 'Findings stop the pipeline' },
    { measure: 'Sign artifacts and scope deploy permissions', confirm: 'Infra owner', verify: 'Only approved, signed artifacts deploy' },
  ],
  'logging-monitoring': [
    { measure: 'Log important events in a structured form', confirm: 'App owner', verify: 'Events are searchable by request ID' },
    { measure: 'Decide retention, immutability and alert routing', confirm: 'Infra owner', verify: 'Retention and alert routes exist' },
  ],
  'physical-security': [
    { measure: 'Run per-person entry control with records', confirm: 'Site owner', verify: 'Entry records identify people' },
    { measure: 'Define revocation and disposal procedures', confirm: 'Infra owner', verify: 'Departure and loss are revoked quickly' },
  ],
  'ransomware-backup': [
    { measure: 'Backups are immutable and offline', confirm: 'App owner', verify: 'Procedure and code exist' },
    { measure: 'Restore drills measure RTO', confirm: 'Infra owner', verify: 'Config and records exist' },
  ],
  'toctou-race': [
    { measure: 'Check and use are one atomic step', confirm: 'App owner', verify: 'Procedure and code exist' },
    { measure: 'Locks and re-validation exist', confirm: 'Infra owner', verify: 'Config and records exist' },
  ],
  'unsafe-deserialization': [
    { measure: 'Untrusted input is read as data', confirm: 'App owner', verify: 'Procedure and code exist' },
    { measure: 'Allowlist, signature and size caps exist', confirm: 'Infra owner', verify: 'Config and records exist' },
  ],
};
