import { describe, expect, it } from 'vitest';
import { scanSecrets } from './secrets';

const SAMPLE = `const config = {
  apiKey: 'sk_live_abcdefghijklmnop',
  db: 'postgres://app:hunter2@db.internal:5432/app',
};
const key = 'AKIAABCDEFGHIJKLMNOP';
// password = "correct horse battery staple"
`;

describe('scanSecrets', () => {
  it('finds the token, connection string, cloud key and password literal', () => {
    const scan = scanSecrets(SAMPLE);
    const rules = scan.findings.map((finding) => finding.rule);
    expect(rules).toContain('token');
    expect(rules).toContain('connection-string');
    expect(rules).toContain('cloud-key');
    expect(rules).toContain('password-assignment');
  });

  it('reports line numbers and redacts the matched value in the excerpt', () => {
    const scan = scanSecrets(SAMPLE);
    const token = scan.findings.find((finding) => finding.rule === 'token');
    expect(token?.line).toBe(2);
    expect(token?.excerpt).toContain('sk_live_');
    expect(token?.excerpt).not.toContain('abcdefghijklmnop');
  });

  it('returns nothing for code without secrets', () => {
    const scan = scanSecrets(`const apiKey = process.env.API_KEY;
fetch('/api/orders', { headers: { Authorization: 'Bearer ' + session.token } });
`);
    expect(scan.findings).toHaveLength(0);
  });

  it('flags public-prefixed env vars and private keys', () => {
    const scan = scanSecrets(`const u = import.meta.env.VITE_API_TOKEN;
-----BEGIN PRIVATE KEY-----
`);
    const rules = scan.findings.map((finding) => finding.rule);
    expect(rules).toContain('client-env');
    expect(rules).toContain('private-key');
  });

  it('switches the explanation language', () => {
    const ja = scanSecrets('password = "abcd"');
    const en = scanSecrets('password = "abcd"', 'en');
    expect(ja.findings[0].label).toContain('パスワード');
    expect(en.findings[0].label).toBe('Literal password or secret');
  });
});
