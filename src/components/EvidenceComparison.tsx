import React, { useMemo, useState } from 'react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  studies?: NasaStudy[];
  allStudies?: NasaStudy[];
  comparedIds?: string[];
  comparisonIds?: string[];
  onAddStudy?: (id: string) => void;
  onRemoveStudy?: (id: string) => void;
  onClearAll?: () => void;
  onAddAllFiltered?: () => void;
  onSelectStudy?: (id: string) => void;
  selectedStudyId?: string;
  audienceMode?: AudienceMode;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  studies = [],
  allStudies,
  comparedIds,
  comparisonIds,
  onAddStudy,
  onRemoveStudy,
  onClearAll,
  onAddAllFiltered,
  onSelectStudy,
  selectedStudyId,
  audienceMode = 'researcher',
}) => {
  const [selectedToAdd, setSelectedToAdd] = useState<string>('');

  const safeStudies = Array.isArray(studies) ? studies : [];
  const pool = Array.isArray(allStudies) && allStudies.length > 0 ? allStudies : safeStudies;
  const activeIds = Array.isArray(comparedIds)
    ? comparedIds
    : Array.isArray(comparisonIds)
      ? comparisonIds
      : [];

  const comparedStudies = useMemo(() => {
    return activeIds
      .map((id) => pool.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [activeIds, pool]);

  const availableOptions = useMemo(() => {
    return safeStudies.filter((s) => !activeIds.includes(s.id));
  }, [safeStudies, activeIds]);

  const handleAddClick = () => {
    const targetId = selectedToAdd || availableOptions[0]?.id;
    if (targetId && onAddStudy) {
      onAddStudy(targetId);
      setSelectedToAdd('');
    }
  };

  const rows: {
    label: string;
    render: (study: NasaStudy) => React.ReactNode;
  }[] = [
    {
      label: 'Sứ mệnh / Chuyến bay',
      render: (s) => <span className="font-medium text-slate-800">{s.mission || 'Dữ liệu không đủ'}</span>,
    },
    {
      label: 'Sinh vật & Dòng / Mẫu',
      render: (s) => (
        <div>
          <div className="font-medium text-slate-900 italic">{s.organism}</div>
          <div className="text-xs text-slate-500">{s.strainOrModel || 'Dữ liệu không đủ'}</div>
        </div>
      ),
    },
    {
      label: 'Cơ quan / Mô nghiên cứu',
      render: (s) => <span className="text-slate-800">{s.tissue}</span>,
    },
    {
      label: 'Thời gian ngoài không gian',
      render: (s) => (
        <span className="font-mono text-xs text-slate-800">{s.durationDays || 'Dữ liệu không đủ'}</span>
      ),
    },
    {
      label: 'Kỹ thuật đo (Assays)',
      render: (s) => (
        <div className="flex flex-wrap gap-1">
          {(s.assays || []).map((a) => (
            <span
              key={a}
              className="px-2 py-0.5 text-[11px] rounded-md bg-slate-100 text-slate-700 border border-slate-200"
            >
              {a}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: 'Chỉ số đánh giá chính',
      render: (s) => <span className="text-slate-800">{s.metricName || 'Dữ liệu không đủ'}</span>,
    },
    {
      label: 'Biến thiên định lượng (FLT vs GC)',
      render: (s) => {
        if (!s.hasQuantData || s.fltChangePct === null) {
          return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
              Dữ liệu không đủ
            </span>
          );
        }
        const isPos = s.fltChangePct > 0;
        return (
          <span
            className={`font-mono font-bold text-xs px-2 py-0.5 rounded-md ${
              isPos ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-sky-50 text-sky-800 border border-sky-200'
            }`}
          >
            {isPos ? '+' : ''}
            {s.fltChangePct}% ({s.pValueLabel})
          </span>
        );
      },
    },
    {
      label: 'Mức độ đồng thuận / Tin cậy',
      render: (s) => {
        const badgeStyle =
          s.consensusType === 'consensus'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : s.consensusType === 'trend'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : s.consensusType === 'protective'
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-slate-100 text-slate-600 border-slate-200';
        return (
          <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-md border ${badgeStyle}`}>
            {s.consensusLabel || 'Dữ liệu không đủ'}
          </span>
        );
      },
    },
    {
      label: audienceMode === 'general' ? 'Ý nghĩa ứng dụng đời sống' : 'Ghi chú chuyên sâu (Researcher)',
      render: (s) => (
        <p className="text-xs text-slate-700 leading-relaxed">
          {audienceMode === 'general' ? s.everydayTakeaway : s.researcherNote}
        </p>
      ),
    },
    {
      label: 'Nguồn công bố & DOI',
      render: (s) => (
        <div className="text-xs space-y-1">
          <div className="font-medium text-slate-800 line-clamp-2" title={s.paperTitle}>
            {s.paperTitle}
          </div>
          <div className="font-mono text-[11px] text-slate-500">DOI: {s.doi || 'Dữ liệu không đủ'}</div>
        </div>
      ),
    },
  ];

  return (
    <section
      id="evidence-comparison"
      aria-label="Bảng Đối chiếu Nghiên cứu"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            3. Bảng Đối chiếu Đa Nghiên cứu ({comparedStudies.length} bài đang chọn)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Thêm không giới hạn các nghiên cứu để đối chiếu ngang và đồng bộ trực tiếp xuống Biểu đồ Động phía dưới.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Chọn nghiên cứu để thêm vào bảng đối chiếu"
            value={selectedToAdd || availableOptions[0]?.id || ''}
            onChange={(e) => setSelectedToAdd(e.target.value)}
            disabled={availableOptions.length === 0}
            className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 max-w-[240px]"
          >
            {availableOptions.length === 0 ? (
              <option value="">Đã thêm hết nhóm lọc</option>
            ) : (
              availableOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.id} · {opt.mission} ({opt.tissue.split(' (')[0]})
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={handleAddClick}
            disabled={availableOptions.length === 0}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            + Thêm đối chiếu
          </button>

          {onAddAllFiltered && availableOptions.length > 0 && (
            <button
              type="button"
              onClick={onAddAllFiltered}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              + Thêm tất cả ({availableOptions.length})
            </button>
          )}

          {onClearAll && comparedStudies.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {comparedStudies.length === 0 ? (
        <div className="py-10 px-4 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50 text-xs text-slate-600">
          Chưa có nghiên cứu nào trong bảng đối chiếu. Hãy chọn một mã OSD ở danh sách phía trên và bấm{' '}
          <span className="font-semibold text-teal-800">+ Thêm đối chiếu</span>.
        </div>
      ) : (
        <div className="w-full overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs min-w-[640px]">
            <thead>
              <tr className="bg-slate-100/90 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-100 px-4 py-3 font-bold text-slate-800 min-w-[190px] w-[190px] border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                  Tiêu chí đối chiếu
                </th>
                {comparedStudies.map((study) => {
                  const isSelected = study.id === selectedStudyId;
                  return (
                    <th
                      key={study.id}
                      className={`px-4 py-3 min-w-[230px] max-w-[260px] align-top border-r border-slate-200 last:border-r-0 ${
                        isSelected ? 'bg-teal-50/70' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectStudy && onSelectStudy(study.id)}
                          className="font-mono font-bold text-sm text-teal-800 hover:underline text-left"
                          title="Nhấp để xem chi tiết nghiên cứu này"
                        >
                          {study.id}
                        </button>
                        {onRemoveStudy && (
                          <button
                            type="button"
                            onClick={() => onRemoveStudy(study.id)}
                            aria-label={`Bỏ ${study.id} khỏi bảng đối chiếu`}
                            className="text-slate-400 hover:text-rose-600 font-bold px-1.5 py-0.5 rounded hover:bg-rose-50 transition-colors"
                            title="Bỏ khỏi đối chiếu"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <div className="text-[11px] font-normal text-slate-500 mt-0.5 truncate">
                        {study.mission}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/60">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 font-semibold text-slate-700 border-r border-slate-200 align-top shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                    {row.label}
                  </td>
                  {comparedStudies.map((study) => (
                    <td
                      key={`${row.label}-${study.id}`}
                      className={`px-4 py-3 align-top border-r border-slate-200 last:border-r-0 ${
                        study.id === selectedStudyId ? 'bg-teal-50/30' : ''
                      }`}
                    >
                      {row.render(study)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default EvidenceComparison;
