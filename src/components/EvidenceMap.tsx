import React, { useMemo, useState } from 'react';
import { BarChart3, Network } from 'lucide-react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';
import { buildKnowledgeGraph, StudyFilter } from '../utils/knowledgeEngine';

interface EvidenceMapProps {
  studies: NasaStudy[];
  filter: StudyFilter;
  selectedStudyId: string;
  onSelectStudy: (studyId: string) => void;
  audienceMode: AudienceMode;
  onResetFilters: () => void;
}

export const EvidenceMap: React.FC<EvidenceMapProps> = ({
  studies,
  filter,
  selectedStudyId,
  onSelectStudy,
  audienceMode,
  onResetFilters,
}) => {
  const [activeView, setActiveView] = useState<'graph' | 'chart'>('graph');
  const [hoveredStudyId, setHoveredStudyId] = useState<string | null>(null);

  const graph = useMemo(
    () => buildKnowledgeGraph(studies, filter, selectedStudyId),
    [studies, filter, selectedStudyId]
  );

  const hoveredStudy = useMemo(
    () => studies.find((s) => s.id === (hoveredStudyId ?? selectedStudyId)) ?? studies[0],
    [studies, hoveredStudyId, selectedStudyId]
  );

  const chartableStudies = useMemo(
    () =>
      studies.filter(
        (s): s is NasaStudy & { fltChangePct: number } =>
          s.hasQuantData && s.fltChangePct !== null
      ),
    [studies]
  );

  const maxAbsChange = useMemo(() => {
    const vals = chartableStudies.map((s) => Math.abs(s.fltChangePct));
    return Math.max(100, ...vals);
  }, [chartableStudies]);

  return (
    <section
      id="evidence-map"
      aria-label="Evidence Map"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đồ thị nghiên cứu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeView === 'graph'
              ? 'Nhấp vào nút OSD để truy vết căn cứ bài báo và kết quả thí nghiệm'
              : 'Biểu đồ biến thiên kết quả FLT so với Ground Control (GC) — chỉ hiển thị bài đủ số liệu (%)'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ hiển thị Evidence Map"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'graph'}
            onClick={() => setActiveView('graph')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'graph'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Network className="w-3.5 h-3.5" aria-hidden="true" />
            Đồ thị Tri thức
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'chart'}
            onClick={() => setActiveView('chart')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'chart'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            Biểu đồ Kết quả Động
          </button>
        </div>
      </div>

      {studies.length === 0 ? (
        <div className="py-14 px-6 text-center border border-dashed border-slate-300 rounded-lg bg-slate-50">
          <p className="text-sm font-semibold text-slate-800">
            Không tìm thấy nghiên cứu phù hợp với bộ lọc hiện tại.
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Hãy thử mở rộng lựa chọn sinh vật, cơ quan hoặc xóa từ khóa tìm kiếm.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Khôi phục bộ lọc mặc định
          </button>
        </div>
      ) : activeView === 'graph' ? (
        <div className="relative border border-slate-100 rounded-lg bg-slate-50/50 overflow-x-auto">
          <svg
            viewBox={`0 0 ${graph.width} ${graph.height}`}
            className="w-full h-auto min-w-[540px]"
            role="img"
            aria-label="Đồ thị tri thức kết nối đối tượng, phương pháp đo và các bộ dữ liệu NASA OSDR"
          >
            <defs>
              <filter id="selected-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {graph.edges.map((edge) => (
              <path
                key={edge.id}
                d={edge.path}
                fill="none"
                stroke={edge.connectedToSelected ? '#0D9488' : '#94A3B8'}
                strokeWidth={edge.connectedToSelected ? 2.2 : 1.1}
                strokeOpacity={edge.connectedToSelected ? 0.95 : 0.45}
                className="transition-all duration-200"
              />
            ))}

            {graph.nodes.map((node) => {
              if (node.kind === 'root') {
                const lines = node.label.split('\n');
                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <circle r={46} fill="#0F766E" />
                    <circle r={50} fill="none" stroke="#99F6E4" strokeWidth={1.5} />
                    <text
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11.5"
                      fontWeight="600"
                      y={lines.length > 1 ? -4 : 4}
                    >
                      {lines.map((line, i) => (
                        <tspan key={i} x={0} dy={i === 0 ? 0 : 15}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              }

              if (node.kind === 'assay') {
                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <rect
                      x={-68}
                      y={-17}
                      width={136}
                      height={34}
                      rx={17}
                      fill="#0B1E3B"
                    />
                    <text
                      textAnchor="middle"
                      y={4}
                      fill="#FFFFFF"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              }

              const isSelected = node.id === selectedStudyId;
              const isHovered = node.id === hoveredStudyId;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  className="cursor-pointer focus:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`Chọn nghiên cứu ${node.id}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectStudy(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStudy(node.id);
                    }
                  }}
                  onMouseEnter={() => setHoveredStudyId(node.id)}
                  onMouseLeave={() => setHoveredStudyId(null)}
                >
                  {isSelected && (
                    <circle
                      r={21}
                      fill="#14B8A6"
                      fillOpacity={0.28}
                      filter="url(#selected-glow)"
                    />
                  )}
                  <circle
                    r={isSelected ? 15.5 : isHovered ? 14 : 12.5}
                    fill={isSelected ? '#0B1E3B' : '#102A4C'}
                    stroke={isSelected ? '#2DD4BF' : '#CBD5E1'}
                    strokeWidth={isSelected ? 2.5 : 1}
                    className="transition-all duration-150"
                  />
                  <text
                    x={22}
                    y={4}
                    fontSize="11.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={isSelected ? '#0F766E' : '#1E293B'}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredStudy && (
            <div className="px-3.5 py-2 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <span className="font-mono font-bold text-teal-800">{hoveredStudy.id}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium">{hoveredStudy.mission}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-600">
                  {audienceMode === 'general'
                    ? hoveredStudy.everydayDomain
                    : hoveredStudy.metricName}
                </span>
              </div>
              <div className="font-mono tabular-nums font-semibold text-slate-900">
                {hoveredStudy.hasQuantData && hoveredStudy.fltChangePct !== null
                  ? `${hoveredStudy.fltChangePct > 0 ? '+' : ''}${hoveredStudy.fltChangePct}% (${hoveredStudy.pValueLabel})`
                  : hoveredStudy.resultSummary}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/40 flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500 pb-1 border-b border-slate-200">
            <span>Nghiên cứu / Chỉ số đo (Đã lọc bỏ bài thiếu dữ liệu %)</span>
            <span>Biến thiên FLT vs GC (%) &amp; Ngưỡng p-value</span>
          </div>
          {chartableStudies.length === 0 ? (
            <div className="py-10 px-4 text-center border border-dashed border-slate-300 rounded-lg bg-white text-xs text-slate-600">
              Dữ liệu không đủ: Nhóm lọc hiện tại không có nghiên cứu nào đủ chỉ số phần trăm (%) định lượng để hiển thị biểu đồ.
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 max-h-[380px] overflow-y-auto pr-1">
              {chartableStudies.map((study) => {
                const isSelected = study.id === selectedStudyId;
                const widthPct = Math.min(
                  100,
                  Math.round((Math.abs(study.fltChangePct) / maxAbsChange) * 100)
                );
                const isPositive = study.fltChangePct >= 0;
                return (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => onSelectStudy(study.id)}
                    className={`w-full text-left p-2 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-teal-50/70 border-teal-500'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-xs font-bold text-slate-900 shrink-0">
                          {study.id}
                        </span>
                        <span className="text-xs text-slate-600 truncate">
                          {study.metricName}
                        </span>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-slate-800 shrink-0">
                        {study.fltChangePct > 0 ? '+' : ''}
                        {study.fltChangePct}% · p={study.pValue}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          study.consensusType === 'protective'
                            ? 'bg-teal-600'
                            : isPositive
                              ? 'bg-amber-600'
                              : 'bg-sky-700'
                        }`}
                        style={{ width: `${Math.max(widthPct, 6)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
