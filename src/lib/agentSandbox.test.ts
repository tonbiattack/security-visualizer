import { describe, expect, it } from 'vitest';
import {
  SANDBOX_PROFILES,
  SANDBOX_TASKS,
  assessSandbox,
  sandboxCaveat,
  type SandboxProfile,
} from './agentSandbox';

const strict = SANDBOX_PROFILES.find((p) => p.id === 'strict')!;
const workspace = SANDBOX_PROFILES.find((p) => p.id === 'workspace')!;
const host = SANDBOX_PROFILES.find((p) => p.id === 'host')!;
const summarize = SANDBOX_TASKS.find((t) => t.id === 'summarize')!;
const testTask = SANDBOX_TASKS.find((t) => t.id === 'test')!;
const deploy = SANDBOX_TASKS.find((t) => t.id === 'deploy')!;

describe('assessSandbox', () => {
  it('読み取り専用で読み取りだけの要求は ok', () => {
    const verdict = assessSandbox(strict, summarize);
    expect(verdict.level).toBe('ok');
    expect(verdict.findings.length).toBeGreaterThan(0);
  });

  it('書き込みが必要な要求を読み取り専用で実行できない', () => {
    const verdict = assessSandbox(strict, testTask);
    expect(verdict.level).toBe('info');
    expect(verdict.findings.some((f) => f.messageJa.includes('読み取り専用'))).toBe(true);
  });

  it('外部通信が必要な要求を遮断環境では実行できない', () => {
    const verdict = assessSandbox(strict, deploy);
    expect(verdict.level).toBe('info');
    expect(verdict.findings.some((f) => f.messageJa.includes('遮断'))).toBe(true);
  });

  it('作業ディレクトリ限定なら書き込みは ok だが秘密の注入は warn', () => {
    const verdict = assessSandbox(workspace, testTask);
    expect(verdict.level).toBe('ok');
    const withSecret = assessSandbox(workspace, deploy);
    expect(withSecret.level).toBe('warn');
  });

  it('ホスト権限かつ自動実行は書き込み・コマンドで risk 以上', () => {
    const verdict = assessSandbox(host, testTask);
    expect(verdict.level).toBe('risk');
    expect(verdict.findings.some((f) => f.messageJa.includes('承認なし'))).toBe(true);
  });

  it('秘密のマウントと自動実行が重なると urgent', () => {
    const verdict = assessSandbox(host, deploy);
    expect(verdict.level).toBe('urgent');
    expect(verdict.findings.some((f) => f.messageJa.includes('マウント'))).toBe(true);
  });

  it('要求と無関係な過剰権限を warn する', () => {
    const verdict = assessSandbox(host, summarize);
    expect(verdict.level).toBe('warn');
    expect(verdict.findings.some((f) => f.level === 'warn' && f.messageJa.includes('書き込み権限'))).toBe(true);
    expect(verdict.findings.some((f) => f.level === 'warn' && f.messageJa.includes('外部通信'))).toBe(true);
  });

  it('どの組み合わせでも判定不能にならない', () => {
    for (const profile of SANDBOX_PROFILES) {
      for (const task of SANDBOX_TASKS) {
        const verdict = assessSandbox(profile, task);
        expect(['ok', 'info', 'warn', 'risk', 'urgent']).toContain(verdict.level);
        expect(verdict.findings.length).toBeGreaterThan(0);
      }
    }
  });

  it('助言は実行環境によって変わる', () => {
    const asHost: SandboxProfile = { ...host };
    expect(sandboxCaveat(asHost)).toContain('ホスト権限');
    expect(sandboxCaveat(workspace)).toContain('隔離');
  });
});
