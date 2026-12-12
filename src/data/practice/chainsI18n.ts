/** 影響の連鎖（chains.ts）の英語。ID と構造は日本語の正本と同じに保つ。 */
export interface ChainStepEn {
  title: string;
  condition: string;
  impact: string;
  breaks: { defense: string; note: string }[];
}

export interface ChainEn {
  title: string;
  premise: string;
  limits: string;
  nodes: Record<string, { label: string; detail: string }>;
  steps: Record<string, ChainStepEn>;
}

export const CHAIN_EN: Record<string, ChainEn> = {
  'idor-admin': {
    title: 'From IDOR through the admin API to every tenant’s data',
    premise:
      'The public API and the admin API share one database, and the admin API skips authorization because it assumes requests only arrive from inside the company.',
    nodes: {
      user: { label: 'User', detail: 'Holds a legitimate account.' },
      api: { label: 'Public API', detail: 'Returns orders and profiles.' },
      admin: { label: 'Admin API', detail: 'For internal tools. No authorization.' },
      db: { label: 'Database', detail: 'Holds every tenant’s data.' },
      log: { label: 'Audit log', detail: 'Records actions. Not in place.' },
    },
    steps: {
      s1: {
        title: 'Read another user’s record by ID',
        condition: 'IDs are sequential and guessable, and authorization exists only as display control in the UI.',
        impact: 'Another user’s orders and profile can be read.',
        breaks: [
          { defense: 'Per-resource authorization', note: 'Checking the owner on the server stops it here.' },
          { defense: 'WAF', note: 'The request has a legitimate shape, so detection is hard.' },
        ],
      },
      s2: {
        title: 'Learn the internal ID and the admin API',
        condition: 'Responses or errors expose internal IDs and endpoint names.',
        impact: 'The next target and its identifiers are in hand.',
        breaks: [
          { defense: 'Minimal responses', note: 'Without internal IDs the chain breaks.' },
          { defense: 'Separated error responses', note: 'Do not expose internal information.' },
        ],
      },
      s3: {
        title: 'Reach every tenant through the admin API',
        condition: 'The admin API does not verify the caller and holds broad database permissions.',
        impact: 'Data can be read across tenants.',
        breaks: [
          { defense: 'Admin API authorization / mTLS', note: 'Verifying the caller stops it.' },
          { defense: 'Network segmentation', note: 'Narrows reach, but the same segment remains.' },
          { defense: 'Least-privilege database access', note: 'Limits what can be read.' },
        ],
      },
      s4: {
        title: 'Operations go unlogged and detection lags',
        condition: 'There is no audit log, so unusual reads are not detected.',
        impact: 'Impact assessment and containment are delayed.',
        breaks: [
          {
            defense: 'Audit logs and alerts',
            note: 'Detection is not prevention, but it can stop the chain from continuing.',
          },
        ],
      },
    },
    limits:
      'Whether IDs are guessable, how the admin API authenticates and what the database allows depend on the setup. The diagram shows where the chain can be cut; it does not decide whether a real compromise is possible.',
  },
  'ssrf-metadata': {
    title: 'From SSRF through cloud credentials to object storage',
    premise:
      'An API that accepts a URL to fetch images can reach any URL without an allowlist. IMDSv1 is enabled.',
    nodes: {
      api: { label: 'Image fetch API', detail: 'Takes a URL and fetches it server-side.' },
      imds: { label: 'Instance metadata', detail: '169.254.169.254. Returns credentials.' },
      role: { label: 'IAM role', detail: 'Broad permissions on storage.' },
      storage: { label: 'Object storage', detail: 'Stores customer data.' },
    },
    steps: {
      s1: {
        title: 'Point the URL at an internal address',
        condition: 'The destination is not validated, and redirects or DNS changes are followed.',
        impact: 'The metadata service is reached and temporary credentials are obtained.',
        breaks: [
          { defense: 'Destination allowlist', note: 'Rejecting hosts outside the list stops it.' },
          { defense: 'Require IMDSv2', note: 'Demanding a token makes SSRF alone insufficient to read it.' },
          { defense: 'Egress restrictions', note: 'Narrows reach. Watch for configuration drift.' },
        ],
      },
      s2: {
        title: 'Use the role’s permissions from the stolen credentials',
        condition: 'The obtained credentials are broad and have no conditions attached.',
        impact: 'Permissions to operate on storage are obtained.',
        breaks: [
          { defense: 'Least-privilege role', note: 'Limits what can be read.' },
          { defense: 'Conditional access', note: 'Source or time conditions narrow abuse.' },
        ],
      },
      s3: {
        title: 'Read customer data',
        condition: 'The role can read and access logs are not monitored.',
        impact: 'Stored data is taken out.',
        breaks: [
          {
            defense: 'Monitoring and alerts',
            note: 'Detection is not prevention, but it stops the spread sooner.',
          },
          {
            defense: 'Encryption with separated keys',
            note: 'Alone it does not stop reads, but it limits the impact.',
          },
        ],
      },
    },
    limits:
      'Cloud metadata behaviour and role design depend on the environment. Confirm IMDSv2 and egress behaviour against the documentation of the platform you use.',
  },
  'xss-session': {
    title: 'From XSS to a stolen session and admin actions',
    premise:
      'User input is inserted into HTML as-is, the session cookie lacks HttpOnly, and there is no CSP.',
    nodes: {
      attacker: { label: 'Attacker’s page', detail: 'A crafted link or post.' },
      app: { label: 'Application', detail: 'Inserts input into HTML as-is.' },
      browser: { label: 'User’s browser', detail: 'Holds the session cookie.' },
      admin: { label: 'Admin screen', detail: 'Operates with the same session.' },
    },
    steps: {
      s1: {
        title: 'Send input that contains a script',
        condition: 'Output is not escaped and a dangerous insertion API is used.',
        impact: 'The script runs in other users’ browsers.',
        breaks: [
          { defense: 'Context-aware escaping', note: 'Neutralising output prevents execution.' },
          {
            defense: 'CSP',
            note: 'Can restrict inline execution, though the policy may be bypassed.',
          },
        ],
      },
      s2: {
        title: 'Read the session value',
        condition: 'The cookie does not have HttpOnly.',
        impact: 'The session ID reaches the attacker.',
        breaks: [{ defense: 'HttpOnly', note: 'Makes it unreadable from JavaScript.' }],
      },
      s3: {
        title: 'Perform admin actions with the stolen session',
        condition: 'The session is shared with administrators and actions are not re-authenticated.',
        impact: 'Admin actions are performed.',
        breaks: [
          { defense: 'Re-authentication for actions', note: 'Asking again for important actions stops it.' },
          { defense: 'Session revocation and monitoring', note: 'Speeds up detection and blocking.' },
        ],
      },
    },
    limits:
      'CSP effectiveness depends on the policy and browser implementation. This diagram shows the relationship between the chain and its break points; it contains no runnable attack code.',
  },
};
