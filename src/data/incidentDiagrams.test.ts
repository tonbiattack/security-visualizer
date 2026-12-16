import { describe, expect, it } from 'vitest';
import { REAL_INCIDENTS } from './cases';
import {
  DIAGRAM_EVIDENCE_LABELS,
  DIAGRAM_EVIDENCE_ORDER,
  DIAGRAM_NODE_KIND_LABELS,
  INCIDENT_DIAGRAMS,
  type IncidentDiagram,
} from './incidentDiagrams';

const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

function incidentSources(incidentId: string): Set<string> {
  return new Set(REAL_INCIDENTS.find((incident) => incident.id === incidentId)?.sources.map((source) => source.url) ?? []);
}

function checkDiagram(diagram: IncidentDiagram, sourceUrls: Set<string>, label: string) {
  const nodeIds = diagram.nodes.map((node) => node.id);
  expect(new Set(nodeIds).size, `${label}: duplicate node ids`).toBe(nodeIds.length);
  expect(diagram.layers.length, `${label}: layers`).toBeGreaterThan(0);

  const layered = diagram.layers.flatMap((layer) => layer.nodeIds);
  expect(new Set(layered).size, `${label}: a node appears in more than one layer`).toBe(layered.length);
  for (const id of layered) {
    expect(nodeIds, `${label}: layer references missing node ${id}`).toContain(id);
  }
  expect([...nodeIds].sort(), `${label}: every node must be placed in a layer`).toEqual([...layered].sort());

  for (const node of diagram.nodes) {
    expect(node.label.ja.trim().length, `${label}/${node.id}: label ja`).toBeGreaterThan(0);
    expect(node.label.en.trim().length, `${label}/${node.id}: label en`).toBeGreaterThan(0);
    expect(node.detail.ja.trim().length, `${label}/${node.id}: detail ja`).toBeGreaterThan(0);
    expect(node.detail.en.trim().length, `${label}/${node.id}: detail en`).toBeGreaterThan(0);
    expect(JAPANESE.test(node.label.en), `${label}/${node.id}: Japanese in en label`).toBe(false);
    expect(JAPANESE.test(node.detail.en), `${label}/${node.id}: Japanese in en detail`).toBe(false);
    for (const url of node.sourceUrls) {
      expect(sourceUrls, `${label}/${node.id}: URL ${url} is not in incident sources`).toContain(url);
    }
    if (node.evidence === 'confirmed' || node.evidence === 'read') {
      expect(node.sourceUrls.length, `${label}/${node.id}: ${node.evidence} needs a source`).toBeGreaterThan(0);
    }
    expect(DIAGRAM_NODE_KIND_LABELS[node.kind]).toBeDefined();
    expect(DIAGRAM_EVIDENCE_LABELS[node.evidence]).toBeDefined();
  }

  for (const link of diagram.links) {
    expect(nodeIds, `${label}: link from ${link.from}`).toContain(link.from);
    expect(nodeIds, `${label}: link to ${link.to}`).toContain(link.to);
    expect(link.label.ja.trim().length, `${label}: link label ja`).toBeGreaterThan(0);
    expect(link.label.en.trim().length, `${label}: link label en`).toBeGreaterThan(0);
    expect(JAPANESE.test(link.label.en), `${label}: Japanese in link en label`).toBe(false);
    for (const url of link.sourceUrls) {
      expect(sourceUrls, `${label}: link URL ${url} is not in incident sources`).toContain(url);
    }
    if (link.evidence === 'confirmed' || link.evidence === 'read') {
      expect(link.sourceUrls.length, `${label}: ${link.from}->${link.to} ${link.evidence} needs a source`).toBeGreaterThan(0);
    }
  }

  for (const text of [diagram.title, diagram.summary, diagram.impact, diagram.unknown]) {
    expect(text.ja.trim().length, `${label}: empty ja`).toBeGreaterThan(0);
    expect(text.en.trim().length, `${label}: empty en`).toBeGreaterThan(0);
    expect(JAPANESE.test(text.en), `${label}: Japanese in en`).toBe(false);
  }
}

describe('incident diagram data (#94)', () => {
  it('provides diagrams for incidents with enough published evidence', () => {
    expect(Object.keys(INCIDENT_DIAGRAMS).length).toBeGreaterThanOrEqual(3);
    for (const incidentId of Object.keys(INCIDENT_DIAGRAMS)) {
      const incident = REAL_INCIDENTS.find((entry) => entry.id === incidentId);
      expect(incident, `${incidentId}: diagram without incident`).toBeDefined();
      expect(incident?.diagram, `${incidentId}: incident should reference its diagram`).toBe(
        INCIDENT_DIAGRAMS[incidentId],
      );
    }
  });

  it('leaves diagrams out when the published evidence is insufficient', () => {
    for (const incident of REAL_INCIDENTS) {
      if (INCIDENT_DIAGRAMS[incident.id]) continue;
      expect(incident.diagram).toBeUndefined();
      // 図解なしの事例は無理に図を作らず、不明として扱う。
      expect(incident.unknown.ja.length).toBeGreaterThan(0);
    }
  });

  it('keeps the originally diagrammed incidents and the five added in #102', () => {
    expect(Object.keys(INCIDENT_DIAGRAMS).sort()).toEqual([
      '1password-github',
      'arara-2026-11',
      'bandai-logipal-2026-10',
      'digital-agency-gss-files-2026-11',
      'plaid-karte',
      'sagawa-tracking-2026-09',
      'smarthr-notion-ai',
      'yojiya-2026-11',
    ]);
  });

  it('validates every diagram against incident sources and structure', () => {
    for (const [incidentId, diagram] of Object.entries(INCIDENT_DIAGRAMS)) {
      checkDiagram(diagram, incidentSources(incidentId), incidentId);
    }
  });

  it('uses only the defined evidence states and does not pass models off as facts', () => {
    for (const [incidentId, diagram] of Object.entries(INCIDENT_DIAGRAMS)) {
      for (const item of [...diagram.nodes, ...diagram.links]) {
        expect(DIAGRAM_EVIDENCE_ORDER).toContain(item.evidence);
      }
      // 実在事故の図に教材用の仮想モデルを混ぜない。
      expect(diagram.nodes.some((node) => node.evidence === 'model'), incidentId).toBe(false);
      expect(diagram.links.some((link) => link.evidence === 'model'), incidentId).toBe(false);
    }
  });

  it('keeps unknown items visible (they may still cite the source that says they are unknown)', () => {
    for (const diagram of Object.values(INCIDENT_DIAGRAMS)) {
      const unknown = [...diagram.nodes, ...diagram.links].filter((item) => item.evidence === 'unknown');
      expect(unknown.length).toBeGreaterThan(0);
      for (const item of unknown) {
        // 不明を confirmed/read に格上げしない。出典があっても状態は unknown のまま。
        expect(item.evidence).toBe('unknown');
      }
    }
  });
});
