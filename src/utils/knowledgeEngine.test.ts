import test from 'node:test';
import assert from 'node:assert/strict';
import { NASA_STUDIES } from '../data/nasaStudies';
import {
  buildCorpusContextForAi,
  buildKnowledgeGraph,
  computeImpactSummary,
  filterStudies,
} from './knowledgeEngine';

test('default Mouse Liver FLT vs GC filter matches exact 10 datasets', () => {
  const matched = filterStudies(NASA_STUDIES, {
    organism: 'Mus musculus',
    tissue: 'Liver (Gan)',
    condition: 'FLT vs GC',
  });
  assert.equal(matched.length, 10);
  assert.ok(matched.some((s) => s.id === 'OSD-47'));
  assert.ok(matched.some((s) => s.id === 'OSD-48'));
  assert.ok(matched.some((s) => s.id === 'OSD-137'));
});

test('filterStudies narrows by keyword query across takeaways and IDs', () => {
  const matched = filterStudies(NASA_STUDIES, {
    organism: 'ALL',
    tissue: 'ALL',
    condition: 'ALL',
    query: 'thủy canh',
  });
  assert.equal(matched.length, 1);
  assert.equal(matched[0].id, 'OSD-38');
});

test('buildKnowledgeGraph creates root, assay hubs, study nodes, and highlighted edges', () => {
  const liverStudies = filterStudies(NASA_STUDIES, {
    organism: 'Mus musculus',
    tissue: 'Liver (Gan)',
    condition: 'FLT vs GC',
  });
  const graph = buildKnowledgeGraph(
    liverStudies,
    { organism: 'Mus musculus', tissue: 'Liver (Gan)', condition: 'FLT vs GC' },
    'OSD-48'
  );

  const root = graph.nodes.find((n) => n.kind === 'root');
  const assays = graph.nodes.filter((n) => n.kind === 'assay');
  const studies = graph.nodes.filter((n) => n.kind === 'study');

  assert.ok(root);
  assert.equal(assays.length, 3);
  assert.equal(studies.length, 10);

  const selectedEdges = graph.edges.filter((e) => e.connectedToSelected);
  // OSD-48 connects to RNA-Seq & Oil Red O from root (2) + to OSD-48 (2) = 4 highlighted edges
  assert.equal(selectedEdges.length, 4);
});

test('computeImpactSummary aggregates consensus count and averages accurately', () => {
  const liverStudies = filterStudies(NASA_STUDIES, {
    organism: 'Mus musculus',
    tissue: 'Liver (Gan)',
    condition: 'FLT vs GC',
  });
  const summary = computeImpactSummary(liverStudies);
  assert.equal(summary.totalStudies, 10);
  // 9 out of 10 have p < 0.05 (OSD-137 has p = 0.07)
  assert.equal(summary.consensusCount, 9);
  assert.ok(summary.avgDurationDays > 30);
  assert.ok(summary.avgAbsEffectPct > 40);
});

test('buildCorpusContextForAi includes study IDs and DOIs', () => {
  const context = buildCorpusContextForAi(NASA_STUDIES.slice(0, 2));
  assert.ok(context.includes('[OSD-47]'));
  assert.ok(context.includes('10.1038/s41598-019-55869-2'));
});
