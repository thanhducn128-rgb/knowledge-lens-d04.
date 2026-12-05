import React, { useMemo, useState } from 'react';
import { NasaStudy } from '../data/nasaStudies';

interface DistributionChartsSectionProps {
  studies: NasaStudy[];
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
}

interface SliceItem {
  label: string;
  count: number;
  pct: number;
  studyIds: string[];
  color: string;
}

const PALETTE = [
  '#2563EB', // blue-600
  '#0D9488', // teal-600
  '#D97706', // amber-600
  '#E11D48', // rose-600
  '#7C3AED', // violet-600
  '#4F46E5', // indigo-600
  '#059669', // emerald-600
  '#EA580C', // orange-600
  '#DB2777', // pink-600
  '#64748B', // slate-500
];

function buildSlices(
  groups: Map<string, string[]>,
  totalItems: number
): SliceItem[] {
  const entries = Array.from(groups.entries()).sort(
    (a, b) => b[1].length - a[1].length
  );
  if (entries.length === 0 || totalItems === 0) return [];

  const rawPcts = entries.map(([, ids]) => (ids.length / totalItems) * 100);
  const rounded = rawPcts.map((p) => Math.round(p));
  const diff = 100 - rounded.reduce((a, b) => a + b, 0);
  if (rounded.length > 0) {
    rounded[0] = Math.max(1, rounded[0] + diff);
  }

  return entries.map(([label, studyIds], idx) => ({
    label,
    count: studyIds.length,
    pct: rounded[idx],
    studyIds,
    color: PALETTE[idx % PALETTE.length],
  }));
}

interface DonutCardProps {
  title: string;
  subtitle: string;
  slices: SliceItem[];
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
}

const DonutCard: React.FC<DonutCardProps> = ({
  title,
  subtitle,
  slices,
  selectedStudyId,
  onSelectStudy,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeIdx = useMemo(() => {
    if (hoveredIdx !== null && slices[hoveredIdx]) return hoveredIdx;
    const found = slices.findIndex((s) => s.studyIds.includes(selectedStudyId));
    return found >= 0 ? found : 0;
  }, [hoveredIdx, slices, selectedStudyId]);

  const activeSlice = slices[activeIdx];
  const totalCount = useMemo(
    () => slices.reduce((acc, s) => acc + s.count, 0),
    [slices]
  );

  const size = 148;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 64;
  const innerR = 37;

  const arcs = useMemo(() => {
    if (totalCount === 0) return [];
    let currentAngle = -Math.PI / 2;
    return slices.map((slice, idx) => {
      const sweep = (slice.count / totalCount) * 2 * Math.PI;
      const gap = slices.length > 1 ? 0.025 : 0;
      const startAngle = currentAngle + gap / 2;
      const endAngle = currentAngle + Math.max(sweep - gap, 0.04);
      currentAngle += sweep;

      const midAngle = (startAngle + endAngle) / 2;
      const labelR = (outerR + innerR) / 2;
      const lx = cx + labelR * Math.cos(midAngle);
      const ly = cy + labelR * Math.sin(midAngle);

      if (slices.length === 1) {
        return {
          idx,
          isFullCircle: true,
          path: '',
          lx: cx,
          ly: cy - labelR,
          showPct: true,
        };
      }

      const x1 = cx + outerR * Math.cos(startAngle);
      const y1 = cy + outerR * Math.sin(startAngle);
      const x2 = cx + outerR * Math.cos(endAngle);
      const y2 = cy + outerR * Math.sin(endAngle);
      const x3 = cx + innerR * Math.cos(endAngle);
      const y3 = cy + innerR * Math.sin(endAngle);
      const x4 = cx + innerR * Math.cos(startAngle);
      const y4 = cy + innerR * Math.sin(startAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

      const path = [
        `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
        'Z',
      ].join(' ');

      return {
        idx,
        isFullCircle: false,
        path,
        lx,
        ly,
        showPct: slice.pct >= 8,
      };
    });
  }, [slices, totalCount, cx, cy]);

  const handleSelectSlice = (slice: SliceItem) => {
    if (slice.studyIds.length === 0) return;
    const currentPos = slice.studyIds.indexOf(selectedStudyId);
    const nextId =
      currentPos >= 0
        ? slice.studyIds[(currentPos + 1) % slice.studyIds.length]
        : slice.studyIds[0];
    onSelectStudy(nextId);
  };

  return (
    <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col gap-3">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 my-auto">
        <div className="relative shrink-0">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label={title}
          >
            {arcs.map((arc) => {
              const slice = slices[arc.idx];
              const isHighlighted = arc.idx === activeIdx;
              return (
                <g
                  key={slice.label}
                  className="cursor-pointer"
                  onClick={() => handleSelectSlice(slice)}
                  onMouseEnter={() => setHoveredIdx(arc.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {arc.isFullCircle ? (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={(outerR + innerR) / 2}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={outerR - innerR}
                    />
                  ) : (
                    <path
                      d={arc.path}
                      fill={slice.color}
                      fillOpacity={isHighlighted ? 1 : 0.85}
                      className="transition-opacity duration-150"
                    />
                  )}
                  {arc.showPct && (
                    <text
                      x={arc.lx}
                      y={arc.ly + 3}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#FFFFFF"
                      className="pointer-events-none"
                    >
                      {slice.pct}%
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {activeSlice && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
              <span className="text-xs font-bold font-mono text-slate-900 leading-tight">
                {activeSlice.pct}%
              </span>
              <span className="text-[10px] text-slate-500 leading-tight mt-0.5">
                {activeSlice.count} nghiên cứu
              </span>
            </div>
          )}
        </div>

        <ul className="flex-1 w-full flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
          {slices.map((slice, idx) => {
            const isHighlighted = idx === activeIdx;
            return (
              <li key={slice.label}>
                <button
                  type="button"
                  onClick={() => handleSelectSlice(slice)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`w-full flex items-start justify-between gap-2 px-2 py-1 rounded-md text-left transition-colors ${
                    isHighlighted
                      ? 'bg-slate-100 text-slate-950 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-start gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0 mt-1"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="break-words leading-snug">{slice.label}</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 shrink-0">
                    {slice.pct}%
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export const DistributionChartsSection: React.FC<DistributionChartsSectionProps> = ({
  studies,
  selectedStudyId,
  onSelectStudy,
}) => {
  const missionSlices = useMemo(() => {
    const map = new Map<string, string[]>();
    studies.forEach((s) => {
      const key = s.mission || 'Dữ liệu không đủ';
      map.set(key, [...(map.get(key) ?? []), s.id]);
    });
    return buildSlices(map, studies.length);
  }, [studies]);

  const strainSlices = useMemo(() => {
    const map = new Map<string, string[]>();
    studies.forEach((s) => {
      const cleaned = s.strainOrModel
        .replace(/\(Dữ liệu không đủ[^)]*\)/gi, '')
        .trim();
      const key = cleaned || 'Dữ liệu không đủ';
      map.set(key, [...(map.get(key) ?? []), s.id]);
    });
    return buildSlices(map, studies.length);
  }, [studies]);

  const availabilitySlices = useMemo(() => {
    const map = new Map<string, string[]>();
    studies.forEach((s) => {
      const key = s.availabilityLevel || 'Dữ liệu không đủ';
      map.set(key, [...(map.get(key) ?? []), s.id]);
    });
    return buildSlices(map, studies.length);
  }, [studies]);

  const assaySlices = useMemo(() => {
    const map = new Map<string, string[]>();
    let totalMentions = 0;
    studies.forEach((s) => {
      s.assays.forEach((assay) => {
        totalMentions += 1;
        map.set(assay, [...(map.get(assay) ?? []), s.id]);
      });
    });
    return buildSlices(map, totalMentions);
  }, [studies]);

  if (studies.length === 0) return null;

  return (
    <section
      id="distribution-stats"
      aria-label="Thống kê Phân bố Nhóm Nghiên cứu Đang Lọc"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Thống kê Phân bố Nhóm Nghiên cứu Đang Lọc
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tỷ trọng theo Nhiệm vụ bay, Chủng/Mô hình, Mức sẵn có dữ liệu OSDR và Phương pháp đo lường (nhấp để chuyển mẫu nghiên cứu).
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-teal-800">
          {studies.length} bộ dữ liệu đang hiển thị
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DonutCard
          title="1. Phân bổ Nhiệm vụ (Missions)"
          subtitle="Tỷ lệ các chuyến bay & nhiệm vụ nghiên cứu NASA"
          slices={missionSlices}
          selectedStudyId={selectedStudyId}
          onSelectStudy={onSelectStudy}
        />
        <DonutCard
          title="2. Chủng chuột / Mô hình (Strains & Models)"
          subtitle="Phân bổ theo dòng sinh vật và mô hình thử nghiệm"
          slices={strainSlices}
          selectedStudyId={selectedStudyId}
          onSelectStudy={onSelectStudy}
        />
        <DonutCard
          title="3. Mức sẵn có của dữ liệu"
          subtitle="Mức độ đầy đủ metadata OSDR, bài báo toàn văn & số liệu"
          slices={availabilitySlices}
          selectedStudyId={selectedStudyId}
          onSelectStudy={onSelectStudy}
        />
        <DonutCard
          title="4. Phương pháp đo (Assay Methods)"
          subtitle="Tỷ trọng kỹ thuật phân tích sinh học phân tử & mô học"
          slices={assaySlices}
          selectedStudyId={selectedStudyId}
          onSelectStudy={onSelectStudy}
        />
      </div>
    </section>
  );
};
