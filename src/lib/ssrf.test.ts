import { describe, expect, it } from 'vitest';
import { PUBLIC_HOSTS, TARGETS, evaluateFetch } from './ssrf';

const openPolicy = { allowlist: false, networkIsolation: false };

describe('evaluateFetch', () => {
  it('公開ホストへの取得は問題なし', () => {
    const result = evaluateFetch('https://api.example.com/v1/avatar?url=x', openPolicy);
    expect(result.internal).toBe(false);
    expect(result.reachable).toBe(true);
    expect(result.verdict).toBe('ok');
  });

  it('内部アドレスへ到達すると危険と判定する', () => {
    const result = evaluateFetch('http://169.254.169.254/latest/meta-data/', openPolicy);
    expect(result.host).toBe('169.254.169.254');
    expect(result.ip).toBe('169.254.169.254');
    expect(result.internal).toBe(true);
    expect(result.reachable).toBe(true);
    expect(result.verdict).toBe('bad');
  });

  it('許可リストに無いホストは接続前に拒否する', () => {
    const result = evaluateFetch('http://internal.example.local/admin/users', {
      allowlist: true,
      networkIsolation: false,
    });
    expect(result.blockedBy).toBe('allowlist');
    expect(result.reachable).toBe(false);
  });

  it('許可リストにある公開ホストは通す', () => {
    const result = evaluateFetch('https://cdn.example.net/static/a.png', {
      allowlist: true,
      networkIsolation: false,
    });
    expect(result.blockedBy).toBeNull();
    expect(result.reachable).toBe(true);
  });

  it('ネットワーク分離が有効なら内部アドレスへ到達できない', () => {
    const result = evaluateFetch('http://127.0.0.1:8080/admin', {
      allowlist: false,
      networkIsolation: true,
    });
    expect(result.internal).toBe(true);
    expect(result.blockedBy).toBe('network-isolation');
    expect(result.reachable).toBe(false);
  });

  it('http と https 以外のスキームは拒否する', () => {
    const result = evaluateFetch('file:///etc/passwd', openPolicy);
    expect(result.blockedBy).toBe('scheme');
    expect(result.reachable).toBe(false);
  });

  it('URL として解釈できない入力は拒否する', () => {
    const result = evaluateFetch('not a url', openPolicy);
    expect(result.blockedBy).toBe('scheme');
    expect(result.reachable).toBe(false);
  });
});

describe('TARGETS', () => {
  it('公開ホストと内部ホストがそれぞれ定義されている', () => {
    expect(PUBLIC_HOSTS.size).toBe(2);
    expect(TARGETS.filter((target) => target.internal)).toHaveLength(3);
    expect(TARGETS.filter((target) => !target.internal)).toHaveLength(2);
  });
});

describe('自由入力の URL', () => {
  it('プリセットに無い公開ホストでも到達できる', () => {
    const result = evaluateFetch('https://unknown.example.org/path?q=1', openPolicy);
    expect(result.internal).toBe(false);
    expect(result.reachable).toBe(true);
    expect(result.verdict).toBe('ok');
  });

  it('172.16.0.0/12 も内部アドレスとして扱う', () => {
    const result = evaluateFetch('http://172.16.0.1/', openPolicy);
    expect(result.internal).toBe(true);
    expect(result.verdict).toBe('bad');
  });
});
