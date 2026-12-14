import { describe, expect, it } from 'vitest';
import { MCP_CALLS, MCP_SERVERS, assessMcpCall, sampleScenarios } from './mcp';

const docs = MCP_SERVERS[0]!;
const community = MCP_SERVERS[1]!;
const unknown = MCP_SERVERS[2]!;
const [search, summarize, comment, admin] = MCP_CALLS;

describe('assessMcpCall', () => {
  it('keeps a read-only call to a verified server low', () => {
    const verdict = assessMcpCall(docs, search!);
    expect(verdict.level).toBe('low');
    expect(verdict.findings).toEqual([]);
  });

  it('flags a community server through tool poisoning as medium', () => {
    const verdict = assessMcpCall(community, search!);
    expect(verdict.level).toBe('medium');
    expect(verdict.findings[0]?.en).toContain('tool poisoning');
  });

  it('treats token passthrough as urgent when combined with admin', () => {
    const verdict = assessMcpCall(unknown, admin!);
    expect(verdict.level).toBe('urgent');
    expect(verdict.findings.some((finding) => finding.en.includes('token passthrough'))).toBe(true);
  });

  it('does not downgrade an unknown server with write access', () => {
    const verdict = assessMcpCall(unknown, comment!);
    expect(verdict.level).toBe('urgent');
    expect(verdict.findings.some((finding) => finding.en.includes('unknown server'))).toBe(true);
  });

  it('reports external egress with user data as a risk', () => {
    const verdict = assessMcpCall(docs, summarize!);
    expect(verdict.level).toBe('high');
    expect(verdict.findings[0]?.ja).toContain('外部へ送信');
  });

  it('warns when a write runs automatically', () => {
    const verdict = assessMcpCall(docs, { ...comment!, approval: 'auto' });
    expect(verdict.level).toBe('medium');
  });

  it('returns low with an info note when blocked', () => {
    const verdict = assessMcpCall(unknown, { ...admin!, approval: 'blocked' });
    expect(verdict.level).toBe('low');
    expect(verdict.findings).toHaveLength(1);
    expect(verdict.findings[0]?.severity).toBe('info');
  });

  it('keeps a human-reviewed write on a verified server low', () => {
    const verdict = assessMcpCall(docs, comment!);
    expect(verdict.level).toBe('low');
  });

  it('ships deterministic sample scenarios', () => {
    const scenarios = sampleScenarios();
    expect(scenarios).toHaveLength(3);
    expect(scenarios.map((scenario) => assessMcpCall(scenario.server, scenario.call).level)).toEqual([
      'low',
      'medium',
      'urgent',
    ]);
  });

  it('keeps the risk list free of unknown fields', () => {
    for (const server of MCP_SERVERS) {
      for (const call of MCP_CALLS) {
        const verdict = assessMcpCall(server, call);
        expect(['low', 'medium', 'high', 'urgent']).toContain(verdict.level);
        expect(verdict.findings.every((finding) => finding.ja.length > 0 && finding.en.length > 0)).toBe(true);
      }
    }
  });
});
