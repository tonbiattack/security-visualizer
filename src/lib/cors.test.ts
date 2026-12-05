import { describe, expect, it } from 'vitest';
import { evaluateCors, type CorsPolicy, type RequestKind } from './cors';

type CorsRequest = { kind: RequestKind; withCredentials: boolean };

function policy(overrides: Partial<CorsPolicy> = {}): CorsPolicy {
  return {
    allowOrigin: 'origin',
    allowCredentials: false,
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['Content-Type'],
    ...overrides,
  };
}

function request(overrides: Partial<CorsRequest> = {}): CorsRequest {
  return { kind: 'simple-get', withCredentials: false, ...overrides };
}

describe('evaluateCors', () => {
  it('単純リクエストは許可が無くても送信され、応答だけ読めない', () => {
    const result = evaluateCors(policy({ allowOrigin: 'none' }), request());
    expect(result.preflight).toBe(false);
    expect(result.requestSent).toBe(true);
    expect(result.readable).toBe(false);
    expect(result.verdict).toBe('blocked');
  });

  it('JSON POST はプリフライトが失敗すると送信されない', () => {
    const result = evaluateCors(policy({ allowOrigin: 'none' }), request({ kind: 'json-post' }));
    expect(result.preflight).toBe(true);
    expect(result.requestSent).toBe(false);
  });

  it('オリジンを返す許可なら読み取れる', () => {
    const result = evaluateCors(policy(), request({ kind: 'custom-header' }));
    expect(result.readable).toBe(true);
    expect(result.verdict).toBe('ok');
    expect(result.responseHeaders.join('\n')).toContain('Vary: Origin');
  });

  it('ワイルドカードと Credentials の併用はブラウザが拒否する', () => {
    const result = evaluateCors(
      policy({ allowOrigin: 'wildcard', allowCredentials: true }),
      request({ kind: 'json-post', withCredentials: true }),
    );
    expect(result.preflight).toBe(true);
    expect(result.requestSent).toBe(false);
    expect(result.readable).toBe(false);
  });

  it('プリフライトでは許可メソッドとヘッダーを返す', () => {
    const result = evaluateCors(policy({ allowOrigin: 'wildcard' }), request({ kind: 'custom-header' }));
    expect(result.responseHeaders).toContain('Access-Control-Allow-Methods: GET, POST');
    expect(result.responseHeaders).toContain('Access-Control-Allow-Headers: Content-Type');
  });
});
