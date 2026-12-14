import type { OwaspId } from '../../lib/practice';

/** OWASP カテゴリの英語説明（日本語の正本は owasp.ts）。 */
export const OWASP_EN: Record<OwaspId, { summary: string; gaps: string }> = {
  A01: {
    summary:
      'Missing or bypassable authorization that lets a user reach resources or actions they should not see. Includes IDOR, path traversal and open redirect.',
    gaps:
      'SSRF has no separate category in 2025 and is linked to A01 only as control of the destination. Tenant isolation and authorization design across a whole API are out of scope.',
  },
  A02: {
    summary:
      'Weaknesses caused by configuration: defaults left unchanged, unnecessary features enabled, excessive privileges, missing headers or CORS settings.',
    gaps: 'Cloud IAM and network configuration, and IaC auditing, are out of scope.',
  },
  A03: {
    summary:
      'Weaknesses in dependencies, build and distribution paths: vulnerable dependencies and attacks that break trust in a supplier.',
    gaps: 'Build pipeline signing, SBOM operations and registry protection are out of scope.',
  },
  A04: {
    summary:
      'Failures of cryptographic protection: plaintext traffic, weak algorithms, and mistakes in key or randomness handling.',
    gaps: 'KMS/HSM key management, cryptographic protocol internals and crypto assets are out of scope.',
  },
  A05: {
    summary:
      'Input interpreted as commands or syntax so unintended processing runs: XSS, SQLi, OS command injection and similar.',
    gaps: 'Template, LDAP, NoSQL and header injection are not covered.',
  },
  A06: {
    summary:
      'Weaknesses that come from not considering threats at design time, rather than from implementation bugs.',
    gaps: 'Threat modeling, business-logic abuse and rate-limit design are out of scope.',
  },
  A07: {
    summary:
      'Mistakes in authentication, session and token handling: session fixation, missing token verification, OAuth implementation flaws.',
    gaps: 'MFA implementation, password reset and account-enumeration defenses are out of scope.',
  },
  A08: {
    summary:
      'Weaknesses in the integrity of data and software: missing signature or hash verification, untrusted update paths.',
    gaps: 'CI/CD signature verification, update file integrity and deserialization are out of scope.',
  },
  A09: {
    summary:
      'Failure to detect, record or alert on compromise and anomalies, including missing audit logs or missing alerts.',
    gaps:
      'This site has no lesson on log design, detection or alerting. The error-information lesson touches only part of logging.',
  },
  A10: {
    summary:
      'Mishandling errors and exceptional cases: leaking information, failing to fail safe, or being unable to recover.',
    gaps: 'Resource exhaustion, fail-open behavior and exhaustive exception-branch testing are out of scope.',
  },
};

/** 教材ごとの対応メモの英語版。キーは `教材slug:カテゴリID`。 */
export const OWASP_NOTE_EN: Record<string, string> = {
  'crypto-signature-hash:A04': 'Hashing and signatures as a basis; key management as a whole is out of scope.',
  'crypto-signature-hash:A08': 'Signature verification is one part of integrity.',
  'cookie-attributes:A02': 'Treated as misconfigured attributes.',
  'cookie-attributes:A07': 'One part of session protection.',
  'same-origin-cors:A02': 'Limited to CORS misconfiguration.',
  'csp-clickjacking:A02': 'Limited to browser-side defense settings.',
  'csrf:A06':
    'No separate category in Top 10:2025; covers both design and implementation.',
  'jwt:A07': 'One part of token verification.',
  'jwt:A04': 'Includes how signatures are handled.',
  'defense-in-depth:A06': 'Treated as a design approach.',
  'defense-in-depth:A02': 'Treated as placement of defense layers.',
  'reverse-proxy-tls:A04': 'Limited to the termination point and encryption scope.',
  'reverse-proxy-tls:A02': 'Treated as proxy configuration mistakes.',
  'dependency-risk:A08': 'Supplier integrity only in part.',
  'directory-traversal:A01': 'Treated as bypassing access control through path handling.',
  'error-information-leak:A10':
    'One part of exceptional-condition handling. Log infrastructure as a whole is out of scope.',
  'error-information-leak:A02': 'Treated as misconfigured error responses.',
  'ssrf:A01': 'No separate category in Top 10:2025; linked to A01 as control of the destination.',
  'open-redirect:A01': 'Treated as authorization bypass through redirection.',
  'secrets-management:A02': 'Hard-coded credentials are treated as misconfiguration.',
  'secrets-management:A07': 'Part of protecting credentials; authentication methods themselves are out of scope.',
  'api-rate-limiting:A07': 'Treated as limiting login attempts; authentication as a whole is out of scope.',
  'prompt-injection:A02': 'Shows up as a design and permission defect in AI input handling. The direct classification is OWASP LLM01 (prompt injection).',
  'ai-data-handling:A02': 'Related to mishandling of data. The direct classification is OWASP LLM02 (sensitive information disclosure).',
  'ai-agency:A01': 'Related to permission design. The direct classification is OWASP LLM06 (excessive agency).',
  'mcp-tool-security:A02': 'Shows up as a defect in tool allowlisting and permission design. The direct classifications are OWASP LLM01 (prompt injection) and LLM03 (supply chain).',
  'mfa-passkeys:A07': 'Authentication strength and the recovery flow.',
  'mfa-passkeys:A04': 'Also relevant to insecure recovery-flow design.',
  'zero-trust:A01': 'The access control decision itself.',
  'zero-trust:A07': 'Also relevant to authentication and continuous verification.',
  'software-supply-chain:A06': 'Treated as outdated or unverified components.',
  'software-supply-chain:A02': 'Also relevant to registry and publishing configuration.',
  'container-kubernetes-security:A02': 'Treated as container and cluster configuration weaknesses.',
  'container-kubernetes-security:A01': 'Also relevant to access control: overbroad RBAC.',
  'cloud-iam:A01': 'Direct: privilege management and least privilege.',
  'cloud-iam:A02': 'Treated as cloud configuration weaknesses.',
  'rag-security:A01':
    'Also relevant to access control: tenant and document authorization. OWASP LLM08 (vector and embedding weaknesses) is the direct classification.',
  'rag-security:A02': 'Treated as index and ACL configuration weaknesses.',
  'agent-sandbox:A01': 'Related to permission design. The direct classifications are OWASP LLM06 (excessive agency) and LLM08 (excessive permissions).',
  'dns-security:A02': 'Treated as a name-resolution configuration gap.',
  'dns-security:A07': 'Authentication of the domain management account.',
  'email-security:A02': 'Treated as email authentication configuration.',
  'email-security:A07': 'Related to spoofing and authentication failures.',
  'phishing-human:A07': 'Related to credential theft and impersonation.',
  'devsecops-ci:A02': 'Treated as pipeline configuration weaknesses.',
  'devsecops-ci:A08': 'Artifact integrity and verification.',
  'logging-monitoring:A09': 'Direct: missing logging and monitoring.',
  'logging-monitoring:A02': 'Storage and retention configuration.',
  'physical-security:A02': 'Site and operational configuration.',
  'ransomware-backup:A02': 'Backup configuration weaknesses.',
  'toctou-race:A01': 'Access-control race.',
  'unsafe-deserialization:A08': 'Direct: data-integrity failure.',
  'unsafe-deserialization:A03': 'Can end in arbitrary code execution.',
};
