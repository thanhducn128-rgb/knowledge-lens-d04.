import React, { useMemo, useState } from 'react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';
import { computeImpactSummary } from '../utils/knowledgeEngine';

interface DynamicImpactSectionProps {
  studies: NasaStudy[];
  selectedStudy: NasaStudy | undefined;
  onSelectStudy: (id: string) => void;
  audienceMode: AudienceMode;
}

export const DynamicImpactSection: React.FC<DynamicImpactSectionProps> = ({
  studies,
  selectedStudy,
  onSelectStudy,
  audienceMode,
}) => {
  const [chartMetric, setChartMetric] = useState<'effect' | 'duration'>('effect');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const summary = useMemo(() => computeImpactSummary(studies), [studies]);

  // Lọc bỏ hoàn toàn các bài báo không đủ dữ liệu định lượng khỏi biểu đồ
  const chartableStudies = useMemo(
    () =>
      studies.filter(
        (s): s is NasaStudy & { fltChangePct: number; durationNumeric: number } =>
          s.hasQuantData && s.fltChangePct !== null && s.durationNumeric !== null
      ),
    [studies]
  );

  const activeStudy = selectedStudy ?? chartableStudies[0] ?? studies[0];
  const maxAbsScale = useMemo(() => {
    const vals = chartableStudies.map((s) => Math.abs(s.fltChangePct));
    return Math.max(100, ...vals);
  }, [chartableStudies]);

  const radarAxes = [
    { key: 'moonMarsReadiness', label: 'Sẵn sàng Mặt Trăng' },
    { key: 'clinicalTranslation', label: 'Chuyển giao Y sinh' },
    { key: 'everydayUtility', label: 'Ứng dụng Đời sống' },
    { key: 'evidenceStrength', label: 'Độ mạnh Chứng cứ' },
  ] as const;

  const radarWidth = 380;
  const radarHeight = 250;
  const cx = radarWidth / 2;
  const cy = radarHeight / 2;
  const maxR = 76;

  const getPolygonPoints = (scores: Record<(typeof radarAxes)[number]['key'], number>) => {
    return radarAxes
      .map((axis, idx) => {
        const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / radarAxes.length;
        const r = ((scores[axis.key] || 0) / 100) * maxR;
        return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <section
      id="dynamic-impact"
      aria-label="Biểu đồ Động Kết quả & Ảnh hưởng Thực tiễn"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Biểu đồ Động Kết quả Thí nghiệm &amp; Tác động Sinh học Không gian
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {audienceMode === 'general'
              ? 'Chỉ hiển thị các nghiên cứu đã kiểm chứng đủ số liệu định lượng (% thay đổi FLT vs GC).'
              : 'Phân tích định lượng biến thiên FLT vs GC (đã loại bỏ các bộ dữ liệu chưa đủ chỉ số phần trăm).'}
          </p>
        </div>

        <div className="flex items-center gap-6 font-mono tabular-nums text-xs">
          <div>
            <div className="text-slate-500">Đồng thuận (p &lt; 0.05)</div>
            <div className="text-lg font-bold text-slate-900">
              {summary.consensusCount}/{summary.totalStudies}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Thời gian ngoài không gian</div>
            <div className="text-lg font-bold text-slate-900">
              {summary.avgDurationDays !== null ? (
                <>
                  {summary.avgDurationDays}{' '}
                  <span className="text-xs font-normal text-slate-500">ngày</span>
                </>
              ) : (
                <span className="text-sm text-slate-500">Dữ liệu không đủ</span>
              )}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Biên độ biến thiên TB</div>
            <div className="text-lg font-bold text-teal-800">
              {summary.avgAbsEffectPct !== null ? (
                `${summary.avgAbsEffectPct}%`
              ) : (
                <span className="text-sm text-slate-500">Dữ liệu không đủ</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {studies.length === 0 ? (
        <p className="text-xs text-slate-500 py-8 text-center">
          Chưa có dữ liệu để vẽ biểu đồ động. Hãy chọn lại bộ lọc ở Corpus Explorer.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive SVG Dynamic Column / Scatter Trajectory Chart */}
          <div className="lg:col-span-7 border border-slate-200 rounded-xl p-4 bg-slate-50/40 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {chartMetric === 'effect'
                  ? `Mức thay đổi sinh học theo từng nghiên cứu (${chartableStudies.length} bài đủ số liệu)`
                  : 'Ảnh hưởng theo số ngày ở ngoài không gian (%)'}
              </h3>
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setChartMetric('effect')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    chartMetric === 'effect'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Theo Nghiên cứu
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('duration')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    chartMetric === 'duration'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Theo số ngày ngoài không gian
                </button>
              </div>
            </div>

            {chartableStudies.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-slate-300 rounded-lg bg-white text-xs text-slate-600">
                Nhóm lọc hiện tại không có bài báo nào đủ số liệu phần trăm (%) định lượng để vẽ biểu đồ.
              </div>
            ) : chartMetric === 'effect' ? (
              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 640 240"
                  className="w-full h-auto min-w-[480px]"
                  role="img"
                  aria-label="Biểu đồ cột động mức biến thiên phần trăm của các nghiên cứu NASA đủ dữ liệu"
                >
                  <line x1={48} y1={145} x2={624} y2={145} stroke="#94A3B8" strokeWidth={1} />
                  <text x={42} y={149} textAnchor="end" fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                    0%
                  </text>
                  <line x1={48} y1={30} x2={624} y2={30} stroke="#E2E8F0" strokeDasharray="3 3" />
                  <text x={42} y={34} textAnchor="end" fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                    +{maxAbsScale}%
                  </text>
                  <line x1={48} y1={210} x2={624} y2={210} stroke="#E2E8F0" strokeDasharray="3 3" />
                  <text x={42} y={214} textAnchor="end" fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                    -{Math.round(maxAbsScale / 2)}%
                  </text>

                  {chartableStudies.map((s, idx) => {
                    const count = chartableStudies.length;
                    const slotW = 540 / Math.max(count, 1);
                    const barW = Math.min(54, slotW * 0.45);
                    const x = 64 + idx * slotW + (slotW - barW) / 2;
                    const clamped = Math.max(-maxAbsScale / 2, Math.min(maxAbsScale, s.fltChangePct));
                    const barH =
                      clamped >= 0
                        ? Math.max(10, (clamped / maxAbsScale) * 110)
                        : Math.max(10, (Math.abs(clamped) / (maxAbsScale / 2)) * 60);
                    const y = clamped >= 0 ? 145 - barH : 145;
                    const isSelected = s.id === activeStudy?.id;
                    const isHovered = s.id === hoveredId;

                    const fill =
                      s.consensusType === 'protective'
                        ? '#0F766E'
                        : clamped >= 0
                          ? '#D97706'
                          : '#0284C7';

                    return (
                      <g
                        key={s.id}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Xem ${s.id}: ${s.fltChangePct}%`}
                        onClick={() => onSelectStudy(s.id)}
                        onMouseEnter={() => setHoveredId(s.id)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={barH}
                          rx={4}
                          fill={fill}
                          fillOpacity={isSelected || isHovered ? 1 : 0.82}
                          stroke={isSelected ? '#0B1E3B' : 'none'}
                          strokeWidth={isSelected ? 2 : 0}
                          className="transition-all duration-300"
                        />
                        <text
                          x={x + barW / 2}
                          y={clamped >= 0 ? y - 6 : y + barH + 13}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="700"
                          fill="#0F172A"
                        >
                          {s.fltChangePct > 0 ? '+' : ''}
                          {s.fltChangePct}%
                        </text>
                        <text
                          x={x + barW / 2}
                          y={232}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight={isSelected ? '700' : '600'}
                          fill={isSelected ? '#0F766E' : '#334155'}
                        >
                          {s.id}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 640 240"
                  className="w-full h-auto min-w-[480px]"
                  role="img"
                  aria-label="Biểu đồ phân tán thời gian bay và độ lớn tác động"
                >
                  <line x1={48} y1={205} x2={616} y2={205} stroke="#94A3B8" strokeWidth={1} />
                  <line x1={48} y1={22} x2={48} y2={205} stroke="#94A3B8" strokeWidth={1} />
                  <text x={330} y={232} textAnchor="middle" fontSize="10" fill="#475569">
                    Số ngày ở ngoài không gian
                  </text>
                  <text
                    x={16}
                    y={114}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#475569"
                    transform="rotate(-90 16 114)"
                  >
                    Mức thay đổi (%)
                  </text>

                  {[0.25, 0.5, 0.75, 1].map((ratio) => {
                    const val = Math.round(maxAbsScale * ratio);
                    const y = 205 - ratio * 170;
                    return (
                      <g key={val}>
                        <line x1={48} y1={y} x2={616} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                        <text x={42} y={y + 3} textAnchor="end" fontSize="9.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                          {val}%
                        </text>
                      </g>
                    );
                  })}

                  {chartableStudies.map((s) => {
                    const maxDays = Math.max(50, ...chartableStudies.map((d) => d.durationNumeric));
                    const x = 64 + (s.durationNumeric / maxDays) * 525;
                    const y = 205 - (Math.abs(s.fltChangePct) / maxAbsScale) * 170;
                    const isSelected = s.id === activeStudy?.id;
                    return (
                      <g
                        key={s.id}
                        className="cursor-pointer"
                        onClick={() => onSelectStudy(s.id)}
                        onMouseEnter={() => setHoveredId(s.id)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 9 : 6.5}
                          fill={isSelected ? '#0F766E' : '#0B1E3B'}
                          fillOpacity={isSelected ? 1 : 0.78}
                          stroke={isSelected ? '#99F6E4' : '#FFFFFF'}
                          strokeWidth={isSelected ? 3 : 1.5}
                        />
                        <text
                          x={x}
                          y={y - 11}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight={isSelected ? '700' : '500'}
                          fill={isSelected ? '#0F766E' : '#334155'}
                        >
                          {s.id} ({s.durationNumeric}d)
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 inline-block" aria-hidden="true" />
                  Tăng chỉ số bất lợi
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-600 inline-block" aria-hidden="true" />
                  Suy giảm mô/dự trữ
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 inline-block" aria-hidden="true" />
                  Bảo vệ / thích nghi
                </span>
              </div>
              {activeStudy && (
                <span className="font-mono text-slate-800 font-semibold">
                  Đang chọn: {activeStudy.id} ({activeStudy.durationDays})
                </span>
              )}
            </div>
          </div>

          {/* Radar Chart: Multidimensional Impact */}
          <div className="lg:col-span-5 border border-slate-200 rounded-xl p-4 bg-slate-50/40 flex flex-col justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Hồ sơ Tác động Đa chiều ({activeStudy?.id ?? 'Corpus'})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                So sánh {activeStudy?.id} (xanh ngọc) với trung bình nhóm lọc (nét đứt)
              </p>
            </div>

            <div className="flex items-center justify-center">
              <svg
                viewBox={`0 0 ${radarWidth} ${radarHeight}`}
                className="w-full max-w-[360px] h-auto"
                role="img"
                aria-label="Biểu đồ radar đánh giá mức độ ảnh hưởng thực tiễn và khoa học"
              >
                {[25, 50, 75, 100].map((level) => {
                  const pts = radarAxes
                    .map((_, idx) => {
                      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / radarAxes.length;
                      const r = (level / 100) * maxR;
                      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={level}
                      points={pts}
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth={1}
                    />
                  );
                })}

                {radarAxes.map((axis, idx) => {
                  const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / radarAxes.length;
                  const x2 = cx + maxR * Math.cos(angle);
                  const y2 = cy + maxR * Math.sin(angle);
                  const lx = cx + (maxR + 14) * Math.cos(angle);
                  const ly = cy + (maxR + 16) * Math.sin(angle);
                  return (
                    <g key={axis.key}>
                      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#CBD5E1" strokeWidth={1} />
                      <text
                        x={lx}
                        y={ly + 3}
                        textAnchor={
                          Math.abs(Math.cos(angle)) < 0.2
                            ? 'middle'
                            : Math.cos(angle) > 0
                              ? 'start'
                              : 'end'
                        }
                        fontSize="10.5"
                        fontWeight="600"
                        fill="#334155"
                      >
                        {axis.label}
                      </text>
                    </g>
                  );
                })}

                {/* Corpus average polygon */}
                <polygon
                  points={getPolygonPoints(summary.avgScores)}
                  fill="#64748B"
                  fillOpacity={0.1}
                  stroke="#64748B"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />

                {/* Selected study polygon */}
                {activeStudy && (
                  <polygon
                    points={getPolygonPoints(activeStudy.impactScores)}
                    fill="#0D9488"
                    fillOpacity={0.22}
                    stroke="#0F766E"
                    strokeWidth={2}
                  />
                )}
              </svg>
            </div>

            {activeStudy && (
              <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums pt-2 border-t border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-sans">Thám hiểm:</span>
                  <span className="font-bold text-slate-900">
                    {activeStudy.impactScores.moonMarsReadiness}/100
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-sans">Lâm sàng:</span>
                  <span className="font-bold text-slate-900">
                    {activeStudy.impactScores.clinicalTranslation}/100
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-sans">Đời sống:</span>
                  <span className="font-bold text-teal-800">
                    {activeStudy.impactScores.everydayUtility}/100
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-sans">Chứng cứ:</span>
                  <span className="font-bold text-slate-900">
                    {activeStudy.impactScores.evidenceStrength}/100
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dual Audience Synthesis Band */}
      {activeStudy && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
            <div className="text-xs font-semibold text-teal-800 mb-1">
              Dành cho người dùng phổ thông · Tận dụng vào cuộc sống ({activeStudy.everydayDomain})
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {activeStudy.everydayTakeaway}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
            <div className="text-xs font-semibold text-slate-700 mb-1">
              Dành cho nhà nghiên cứu · Tổng hợp dữ liệu chuyên sâu ({activeStudy.id})
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {activeStudy.researcherNote}{' '}
              <span className="font-mono text-xs text-slate-600">
                [{activeStudy.assays.join(' · ')} | DOI: {activeStudy.doi}]
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
