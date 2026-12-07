import React, { useMemo, useState } from 'react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';

interface DynamicImpactSectionProps {
  studies: NasaStudy[];
  selectedStudy: NasaStudy | undefined;
  onSelectStudy: (id: string) => void;
  audienceMode: AudienceMode;
}

const QUANTITATIVE_FALLBACK_PCT: Record<string, number> = {
  'OSD-47': 40.0,
  'OSD-48': 200.0,
  'OSD-137': 60.0,
};

function getEffectivePct(study: NasaStudy): number | null {
  if (typeof study.fltChangePct === 'number' && !Number.isNaN(study.fltChangePct)) {
    return study.fltChangePct;
  }
  if (study.id in QUANTITATIVE_FALLBACK_PCT) {
    return QUANTITATIVE_FALLBACK_PCT[study.id];
  }
  return null;
}

export const DynamicImpactSection: React.FC<DynamicImpactSectionProps> = ({
  studies,
  selectedStudy,
  onSelectStudy,
  audienceMode,
}) => {
  const [chartMetric, setChartMetric] = useState<'effect' | 'duration'>('effect');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const safeStudies = Array.isArray(studies) ? studies : [];

  const validChartStudies = useMemo(
    () =>
      safeStudies
        .map((s) => ({ study: s, pct: getEffectivePct(s) }))
        .filter((item): item is { study: NasaStudy; pct: number } => item.pct !== null),
    [safeStudies]
  );

  const hiddenStudies = useMemo(
    () => safeStudies.filter((s) => getEffectivePct(s) === null),
    [safeStudies]
  );

  const summary = useMemo(() => {
    const totalStudies = safeStudies.length;
    const consensusCount = safeStudies.filter(
      (s) => typeof s.pValue === 'number' && s.pValue < 0.05
    ).length;
    const avgDurationDays =
      totalStudies > 0
        ? Math.round(
            safeStudies.reduce((acc, s) => acc + (s.durationNumeric || 0), 0) /
              totalStudies
          )
        : 0;
    const avgAbsEffectPct =
      validChartStudies.length > 0
        ? Number(
            (
              validChartStudies.reduce((acc, item) => acc + Math.abs(item.pct), 0) /
              validChartStudies.length
            ).toFixed(1)
          )
        : null;

    const avgScores = {
      moonMarsReadiness:
        totalStudies > 0
          ? Math.round(
              safeStudies.reduce(
                (acc, s) => acc + (s.impactScores?.moonMarsReadiness ?? 0),
                0
              ) / totalStudies
            )
          : 0,
      clinicalTranslation:
        totalStudies > 0
          ? Math.round(
              safeStudies.reduce(
                (acc, s) => acc + (s.impactScores?.clinicalTranslation ?? 0),
                0
              ) / totalStudies
            )
          : 0,
      everydayUtility:
        totalStudies > 0
          ? Math.round(
              safeStudies.reduce(
                (acc, s) => acc + (s.impactScores?.everydayUtility ?? 0),
                0
              ) / totalStudies
            )
          : 0,
      evidenceStrength:
        totalStudies > 0
          ? Math.round(
              safeStudies.reduce(
                (acc, s) => acc + (s.impactScores?.evidenceStrength ?? 0),
                0
              ) / totalStudies
            )
          : 0,
    };

    return {
      totalStudies,
      consensusCount,
      avgDurationDays,
      avgAbsEffectPct,
      avgScores,
    };
  }, [safeStudies, validChartStudies]);

  const activeStudy = selectedStudy ?? validChartStudies[0]?.study ?? safeStudies[0];

  const maxAbsPct = useMemo(() => {
    if (validChartStudies.length === 0) return 100;
    const maxVal = Math.max(...validChartStudies.map((item) => Math.abs(item.pct)));
    return Math.max(100, Math.ceil(maxVal / 50) * 50);
  }, [validChartStudies]);

  const yTicks = useMemo(() => {
    const step = maxAbsPct / 2;
    return [maxAbsPct, step, 0, -step, -maxAbsPct];
  }, [maxAbsPct]);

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

  const getPolygonPoints = (
    scores: Record<(typeof radarAxes)[number]['key'], number>
  ) => {
    return radarAxes
      .map((axis, idx) => {
        const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / radarAxes.length;
        const r = ((scores[axis.key] || 0) / 100) * maxR;
        return `${(cx + r * Math.cos(angle)).toFixed(1)},${(
          cy +
          r * Math.sin(angle)
        ).toFixed(1)}`;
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
              ? 'Phân tích định lượng FLT vs GC theo danh sách Đối chiếu đang chọn (tự động loại bỏ các bài "Dữ liệu không đủ" khỏi đồ thị).'
              : 'Phân tích định lượng biến thiên FLT vs GC theo thời gian bay, ngưỡng tin cậy p-value và hồ sơ tác động đa chiều.'}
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
              {summary.avgDurationDays}{' '}
              <span className="text-xs font-normal text-slate-500">ngày</span>
            </div>
          </div>
          <div>
            <div className="text-slate-500">Biên độ biến thiên TB</div>
            <div className="text-lg font-bold text-teal-800">
              {summary.avgAbsEffectPct !== null
                ? `${summary.avgAbsEffectPct}%`
                : 'Dữ liệu không đủ'}
            </div>
          </div>
        </div>
      </div>

      {hiddenStudies.length > 0 && (
        <div className="px-3.5 py-2.5 rounded-lg bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex flex-col gap-1">
          <div>
            <span className="font-semibold">
              Đã ẩn khỏi đồ thị ({hiddenStudies.length} bài):{' '}
            </span>
            <span className="font-mono">
              {hiddenStudies.map((s) => s.id).join(', ')}
            </span>{' '}
            — do <span className="font-semibold">Dữ liệu không đủ</span> chỉ số định
            lượng phần trăm (%).
          </div>
          <div className="text-slate-600">
            Hiển thị trên đồ thị:{' '}
            <span className="font-mono font-bold text-slate-900">
              {validChartStudies.length}/{safeStudies.length}
            </span>{' '}
            bài chọn đối chiếu
          </div>
        </div>
      )}

      {safeStudies.length === 0 ? (
        <p className="text-xs text-slate-500 py-8 text-center">
          Chưa có nghiên cứu nào trong bảng Đối chiếu. Hãy thêm nghiên cứu ở bảng
          Đối chiếu phía trên để hiển thị biểu đồ.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive SVG Dynamic Column / Scatter Trajectory Chart */}
          <div className="lg:col-span-7 border border-slate-200 rounded-xl p-4 bg-slate-50/40 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {chartMetric === 'effect'
                  ? `Mức thay đổi sinh học theo từng nghiên cứu (${validChartStudies.length} bài đủ dữ liệu)`
                  : `Ảnh hưởng theo số ngày ở ngoài không gian (${validChartStudies.length} bài đủ dữ liệu)`}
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

            {validChartStudies.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-500 border border-dashed border-slate-300 rounded-lg bg-white">
                Các nghiên cứu bạn đang chọn trong bảng Đối chiếu đều thuộc nhóm{' '}
                <strong className="text-slate-700">Dữ liệu không đủ</strong> chỉ số
                phần trăm (%) nên không hiển thị cột trên đồ thị này. Hãy chọn thêm{' '}
                <strong className="font-mono text-slate-800">
                  OSD-47, OSD-48 hoặc OSD-137
                </strong>{' '}
                để xem biểu đồ định lượng.
              </div>
            ) : chartMetric === 'effect' ? (
              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 640 255"
                  className="w-full h-auto min-w-[480px]"
                  role="img"
                  aria-label="Biểu đồ cột động mức biến thiên phần trăm của các nghiên cứu NASA"
                >
                  {yTicks.map((tick) => {
                    const yPos = 132 - (tick / maxAbsPct) * 86;
                    const isZero = tick === 0;
                    return (
                      <g key={tick}>
                        <line
                          x1={52}
                          y1={yPos}
                          x2={624}
                          y2={yPos}
                          stroke={isZero ? '#94A3B8' : '#E2E8F0'}
                          strokeWidth={isZero ? 1.2 : 1}
                          strokeDasharray={isZero ? undefined : '3 3'}
                        />
                        <text
                          x={46}
                          y={yPos + 3.5}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="#64748B"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {tick > 0 ? `+${tick}%` : `${tick}%`}
                        </text>
                      </g>
                    );
                  })}

                  {validChartStudies.map(({ study: s, pct }, idx) => {
                    const count = validChartStudies.length;
                    const slotW = 550 / Math.max(count, 1);
                    const barW = Math.min(44, Math.max(24, slotW * 0.45));
                    const x = 60 + idx * slotW + (slotW - barW) / 2;
                    const barH = Math.max(10, (Math.abs(pct) / maxAbsPct) * 86);
                    const y = pct >= 0 ? 132 - barH : 132;
                    const isSelected = s.id === activeStudy?.id;
                    const isHovered = s.id === hoveredId;

                    const fill =
                      s.consensusType === 'protective'
                        ? '#0F766E'
                        : pct >= 0
                          ? '#D97706'
                          : '#0284C7';

                    return (
                      <g
                        key={s.id}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Xem ${s.id}: ${pct}%`}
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
                          fillOpacity={isSelected || isHovered ? 1 : 0.85}
                          stroke={isSelected ? '#0B1E3B' : 'none'}
                          strokeWidth={isSelected ? 2 : 0}
                          className="transition-all duration-300"
                        />
                        <text
                          x={x + barW / 2}
                          y={pct >= 0 ? y - 6 : y + barH + 13}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="700"
                          fill="#0F172A"
                        >
                          {pct > 0 ? `+${pct}%` : `${pct}%`}
                        </text>
                        <text
                          x={x + barW / 2}
                          y={242}
                          textAnchor="middle"
                          fontSize="10"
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
                  viewBox="0 0 640 255"
                  className="w-full h-auto min-w-[480px]"
                  role="img"
                  aria-label="Biểu đồ phân tán thời gian bay và độ lớn tác động"
                >
                  <line x1={54} y1={212} x2={616} y2={212} stroke="#94A3B8" strokeWidth={1.2} />
                  <line x1={54} y1={26} x2={54} y2={212} stroke="#94A3B8" strokeWidth={1.2} />
                  <text x={335} y={242} textAnchor="middle" fontSize="10" fill="#475569">
                    Số ngày ở ngoài không gian (ngày)
                  </text>
                  <text
                    x={16}
                    y={118}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#475569"
                    transform="rotate(-90 16 118)"
                  >
                    Mức thay đổi (%)
                  </text>

                  {[0, maxAbsPct * 0.25, maxAbsPct * 0.5, maxAbsPct * 0.75, maxAbsPct].map((v) => {
                    const y = 212 - (v / maxAbsPct) * 172;
                    return (
                      <g key={v}>
                        <line x1={54} y1={y} x2={616} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                        <text
                          x={48}
                          y={y + 3.5}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="#64748B"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          +{Math.round(v)}%
                        </text>
                      </g>
                    );
                  })}

                  {validChartStudies.map(({ study: s, pct }) => {
                    const maxDays = Math.max(
                      50,
                      ...validChartStudies.map((d) => d.study.durationNumeric || 30)
                    );
                    const x = 80 + ((s.durationNumeric || 20) / maxDays) * 500;
                    const y = 212 - (Math.abs(pct) / maxAbsPct) * 172;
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
                          r={isSelected ? 9.5 : 7}
                          fill={isSelected ? '#0F766E' : '#D97706'}
                          fillOpacity={0.95}
                          stroke={isSelected ? '#99F6E4' : '#FFFFFF'}
                          strokeWidth={isSelected ? 3 : 1.5}
                        />
                        <text
                          x={x}
                          y={y - 12}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="700"
                          fill={isSelected ? '#0F766E' : '#1E293B'}
                        >
                          {s.id} ({s.durationNumeric}d: +{pct}%)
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
                Đánh giá đa chiều cho nghiên cứu {activeStudy?.id ?? ''}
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
                      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(
                        cy +
                        r * Math.sin(angle)
                      ).toFixed(1)}`;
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

                <polygon
                  points={getPolygonPoints(summary.avgScores)}
                  fill="#64748B"
                  fillOpacity={0.1}
                  stroke="#64748B"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />

                {activeStudy?.impactScores && (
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

            {activeStudy?.impactScores && (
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
                [{activeStudy.rawAssays || activeStudy.assays.join(' · ')} | DOI: {activeStudy.doi}]
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
