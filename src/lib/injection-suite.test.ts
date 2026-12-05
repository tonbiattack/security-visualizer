import { describe, expect, it } from 'vitest';
import { evaluateTraversal } from '../lib/traversal';
import { evaluateCommand } from '../lib/commandInjection';
import { evaluateErrorResponse } from '../lib/errorLeak';
import { evaluateSessionFixation } from '../lib/sessionFixation';
import { evaluateRedirect } from '../lib/openRedirect';

describe('ディレクトリトラバーサル', () => {
  it('連結のみでは基準ディレクトリの外のファイルを返す', () => {
    const result = evaluateTraversal('../app/config.yml', 'none');
    expect(result.file?.visibility).toBe('private');
    expect(result.blocked).toBe(false);
  });

  it('正規化と基準ディレクトリ確認で外への参照を拒否する', () => {
    const result = evaluateTraversal('../app/config.yml', 'normalize');
    expect(result.blocked).toBe(true);
    expect(result.blockedBy).toBe('normalization');
  });

  it('許可リスト方式は拡張子と範囲の両方で拒否する', () => {
    expect(evaluateTraversal('readme.txt', 'allowlist').blocked).toBe(false);
    expect(evaluateTraversal('../../../etc/passwd', 'allowlist').blocked).toBe(true);
    expect(evaluateTraversal('config.yml', 'allowlist').blocked).toBe(true);
  });
});

describe('コマンドインジェクション', () => {
  it('引数配列ではメタ文字がコマンドにならない', () => {
    const result = evaluateCommand('photo.png; id', 'argv', false);
    expect(result.injectionDetected).toBe(false);
    expect(result.extraCommands).toHaveLength(0);
  });

  it('シェル連結では区切り文字の後ろが実行される', () => {
    const result = evaluateCommand('photo.png; id', 'shell-concat', false);
    expect(result.injectionDetected).toBe(true);
    expect(result.extraCommands).toContain('id');
    expect(result.output).toContain('www-data');
  });

  it('シェル文字列でもクォート内のコマンド置換は実行される', () => {
    const result = evaluateCommand('$(id).png', 'shell-template', false);
    expect(result.injectionDetected).toBe(true);
    expect(result.output).toContain('www-data');
  });

  it('シェル文字列のクォート内ではセミコロンは区切りにならない', () => {
    const result = evaluateCommand('photo.png; id', 'shell-template', false);
    expect(result.injectionDetected).toBe(false);
  });
});

describe('エラーレスポンス', () => {
  it('詳細なエラーは内部情報を漏らす', () => {
    const result = evaluateErrorResponse('verbose', false);
    expect(result.safe).toBe(false);
    expect(result.leaked.length).toBeGreaterThanOrEqual(3);
    expect(result.body).toContain('ECONNREFUSED');
  });

  it('汎用メッセージと相関 ID は内部情報を返さない', () => {
    const result = evaluateErrorResponse('generic-with-id', true);
    expect(result.safe).toBe(true);
    expect(result.leaked).toHaveLength(0);
    expect(result.body).not.toContain('postgres');
  });
});

describe('セッション固定', () => {
  it('再生成しない構成は固定攻撃が成立する', () => {
    const result = evaluateSessionFixation({
      regenerateOnLogin: false,
      invalidateOld: false,
      rotateOnPrivilege: false,
      cookieHttpOnly: false,
    });
    expect(result.verdict).toBe('bad');
    expect(result.attackerCanHijack).toBe(true);
  });

  it('再生成と旧 ID 失効が揃えば成立しない', () => {
    const result = evaluateSessionFixation({
      regenerateOnLogin: true,
      invalidateOld: true,
      rotateOnPrivilege: true,
      cookieHttpOnly: true,
    });
    expect(result.verdict).toBe('ok');
    expect(result.rotated).toBe(true);
  });
});

describe('オープンリダイレクト', () => {
  it('検証なしは外部への遷移を許可してしまう', () => {
    const result = evaluateRedirect('//evil.example/phish', 'none');
    expect(result.blocked).toBe(false);
    expect(result.destination).toContain('evil.example');
  });

  it('先頭スラッシュだけの確認はプロトコル相対を止められない', () => {
    const result = evaluateRedirect('//evil.example/phish', 'startsWith-slash');
    expect(result.blocked).toBe(false);
    expect(result.verdict).toBe('ok');
  });

  it('URL 解析と同一オリジン確認で拒否する', () => {
    expect(evaluateRedirect('//evil.example/phish', 'parsed').blocked).toBe(true);
    expect(evaluateRedirect('https://app.example@evil.example/', 'parsed').blocked).toBe(true);
    expect(evaluateRedirect('/settings', 'parsed').blocked).toBe(false);
  });
});
