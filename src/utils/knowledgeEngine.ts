import { AssayType, NasaStudy } from '../data/nasaStudies';

export interface StudyFilter {
  organism: string;
  tissue: string;
  condition: string;
  query?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  kind: 'root' | 'assay' | 'study';
  x: number;
  y: number;
  study?: NasaStudy;
  subLabel?: string;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  path: string;
  connectedToSelected: boolean;
}

export interface KnowledgeGraphLayout {
  nodes: GraphNode[];
  edges: GraphEdge[];
  height: number;
  width: number;
}

export function filterStudies(studies: NasaStudy[], filter: StudyFilter): NasaStudy[] {
  const q = (filter.query ?? '').trim().toLowerCase();
  return studies.filter((study) => {
    if (filter.organism !== 'ALL' && study.organism !== filter.organism) return false;
    if (filter.tissue !== 'ALL' && study.tissue !== filter.tissue) return false;
    if (filter.condition !== 'ALL' && study.condition !== filter.condition) return false;
    if (q) {
      const haystack = [
        study.id,
        study.mission,
        study.organism,
        study.tissue,
        study.paperTitle,
        study.resultSummary,
        study.everydayTakeaway,
        study.researcherNote,
        ...study.assays,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function getRootNodeTitle(filter: StudyFilter): string {
  const orgText =
    filter.organism === 'ALL'
      ? 'Multi-Organism'
      : filter.organism === 'Mus musculus'
        ? 'Mouse'
        : filter.organism === 'Homo sapiens'
          ? 'Human'
          : 'Plant';

  const tissueText = filter.tissue === 'ALL' ? 'Corpus' : filter.tissue.split(' (')[0];
  const condText = filter.condition === 'ALL' ? 'All Trials' : filter.condition;
  return `${orgText} ${tissueText}\n(${condText})`;
}

export function buildKnowledgeGraph(
  studies: NasaStudy[],
  filter: StudyFilter,
  selectedStudyId: string
): KnowledgeGraphLayout {
  const width = 680;
  const visibleStudies = studies.slice(0, 12);
  const assaysPresent: AssayType[] = [];
  const assayOrder: AssayType[] = [
    'RNA-Seq / Multi-omics',
    'Proteomics',
    'Histology / Oil Red O',
    'Micro-CT / Biomechanics',
  ];

  for (const a of assayOrder) {
    if (visibleStudies.some((s) => s.assays.includes(a))) {
      assaysPresent.push(a);
    }
  }

  const count = Math.max(visibleStudies.length, 1);
  const height = Math.max(320, count * 34 + 36);

  const rootX = 88;
  const rootY = height / 2;
  const assayX = 278;
  const studyX = 528;

  const nodes: GraphNode[] = [
    {
      id: 'root',
      label: getRootNodeTitle(filter),
      kind: 'root',
      x: rootX,
      y: rootY,
    },
  ];

  const assayPositions = new Map<string, { x: number; y: number }>();
  const assaySpacing = height / (assaysPresent.length + 1);

  assaysPresent.forEach((assay, index) => {
    const y = Math.round(assaySpacing * (index + 1));
    assayPositions.set(assay, { x: assayX, y });
    nodes.push({
      id: `assay:${assay}`,
      label: assay,
      kind: 'assay',
      x: assayX,
      y,
    });
  });

  const studyPositions = new Map<string, { x: number; y: number }>();
  const studyTopPad = 28;
  const studyBottomPad = 28;
  const studySpan = Math.max(height - studyTopPad - studyBottomPad, 120);

  visibleStudies.forEach((study, idx) => {
    const y =
      visibleStudies.length === 1
        ? height / 2
        : Math.round(studyTopPad + (studySpan * idx) / (visibleStudies.length - 1));
    const xOffset = idx % 2 === 1 && visibleStudies.length >= 8 ? 36 : 0;
    const x = studyX + xOffset;
    studyPositions.set(study.id, { x, y });
    nodes.push({
      id: study.id,
      label: study.id,
      kind: 'study',
      x,
      y,
      study,
      subLabel: study.mission,
    });
  });

  const selectedStudy = visibleStudies.find((s) => s.id === selectedStudyId);
  const edges: GraphEdge[] = [];

  assaysPresent.forEach((assay) => {
    const pos = assayPositions.get(assay)!;
    const connected = Boolean(selectedStudy?.assays.includes(assay));
    const cx1 = rootX + 95;
    const cx2 = assayX - 95;
    edges.push({
      id: `root->${assay}`,
      from: 'root',
      to: `assay:${assay}`,
      path: `M ${rootX + 46} ${rootY} C ${cx1} ${rootY}, ${cx2} ${pos.y}, ${assayX - 68} ${pos.y}`,
      connectedToSelected: connected,
    });
  });

  visibleStudies.forEach((study) => {
    const sPos = studyPositions.get(study.id)!;
    study.assays.forEach((assay) => {
      const aPos = assayPositions.get(assay);
      if (!aPos) return;
      const connected = study.id === selectedStudyId;
      const cx1 = assayX + 115;
      const cx2 = sPos.x - 90;
      edges.push({
        id: `${assay}->${study.id}`,
        from: `assay:${assay}`,
        to: study.id,
        path: `M ${aPos.x + 68} ${aPos.y} C ${cx1} ${aPos.y}, ${cx2} ${sPos.y}, ${sPos.x - 22} ${sPos.y}`,
        connectedToSelected: connected,
      });
    });
  });

  return { nodes, edges, height, width };
}

export function computeImpactSummary(studies: NasaStudy[]) {
  if (studies.length === 0) {
    return {
      totalStudies: 0,
      quantStudiesCount: 0,
      consensusCount: 0,
      avgDurationDays: null as number | null,
      avgAbsEffectPct: null as number | null,
      avgScores: {
        moonMarsReadiness: 0,
        clinicalTranslation: 0,
        everydayUtility: 0,
        evidenceStrength: 0,
      },
    };
  }

  // Chỉ tính biên độ biến thiên trên các bài CÓ ĐỦ DỮ LIỆU ĐỊNH LƯỢNG
  const quantStudies = studies.filter(
    (s) => s.hasQuantData && s.fltChangePct !== null
  );
  const consensusCount = studies.filter(
    (s) => s.pValue !== null && s.pValue < 0.05
  ).length;

  const validDurationStudies = studies.filter(
    (s) => s.durationNumeric !== null && s.durationNumeric > 0
  );
  const avgDurationDays =
    validDurationStudies.length > 0
      ? Math.round(
          validDurationStudies.reduce((acc, s) => acc + (s.durationNumeric ?? 0), 0) /
            validDurationStudies.length
        )
      : null;

  const avgAbsEffectPct =
    quantStudies.length > 0
      ? Number(
          (
            quantStudies.reduce(
              (acc, s) => acc + Math.abs(s.fltChangePct ?? 0),
              0
            ) / quantStudies.length
          ).toFixed(1)
        )
      : null;

  const avgScores = {
    moonMarsReadiness: Math.round(
      studies.reduce((acc, s) => acc + s.impactScores.moonMarsReadiness, 0) /
        studies.length
    ),
    clinicalTranslation: Math.round(
      studies.reduce((acc, s) => acc + s.impactScores.clinicalTranslation, 0) /
        studies.length
    ),
    everydayUtility: Math.round(
      studies.reduce((acc, s) => acc + s.impactScores.everydayUtility, 0) /
        studies.length
    ),
    evidenceStrength: Math.round(
      studies.reduce((acc, s) => acc + s.impactScores.evidenceStrength, 0) /
        studies.length
    ),
  };

  return {
    totalStudies: studies.length,
    quantStudiesCount: quantStudies.length,
    consensusCount,
    avgDurationDays,
    avgAbsEffectPct,
    avgScores,
  };
}

export function buildCorpusContextForAi(studies: NasaStudy[]): string {
  return studies
    .slice(0, 16)
    .map((s) => {
      const quantText =
        s.hasQuantData && s.fltChangePct !== null
          ? `${s.fltChangePct > 0 ? '+' : ''}${s.fltChangePct}% (${s.pValueLabel})`
          : s.resultSummary;
      return `- [${s.id}] (${s.mission}, ${s.organism}, ${s.tissue}, ${s.durationDays}): ${s.metricName} -> ${quantText}. Ghi chú: ${s.researcherNote} | DOI: ${s.doi}`;
    })
    .join('\n');
}
