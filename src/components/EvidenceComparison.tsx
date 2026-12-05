import React, { useMemo } from 'react';
import { NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  studies?: NasaStudy[];
  availableStudies?: NasaStudy[];
  selectedIds?: string[];
  comparisonIds?: string[];
  selectedStudyId?: string;
  onAdd?: (id: string) => void;
  onAddComparison?: (id: string) => void;
  onRemove?: (id: string) => void;
  onRemoveComparison?: (id: string) => void;
  onSelectStudy?: (id: string) => void;
  onAddAll?: () => void;
  onClearAll?: () => void;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  studies = [],
  availableStudies,
  selectedIds,
  comparisonIds,
  selectedStudyId,
  onAdd,
  onAddComparison,
  onRemove,
  onRemoveComparison,
  onSelectStudy,
  onAddAll,
  onClearAll,
}) => {
  const pool = useMemo(() => {
    if (availableStudies && availableStudies.length > 0) return availableStudies;
    return studies;
  }, [availableStudies, studies]);

  const activeIds = useMemo(() => {
    if (Array.isArray(comparisonIds)) return comparisonIds;
    if (Array.isArray(selectedIds)) return selectedIds;
    return [];
  }, [comparisonIds, selectedIds]);

  const handleAdd = (id: string) => {
    if (!id) return;
    if (onAddComparison) onAddComparison(id);
    if (onAdd) onAdd(id);
  };

  const handleRemove = (id: string) => {
    if (!id) return;
    if (onRemoveComparison) onRemoveComparison(id);
    if (onRemove) onRemove(id);
  };

  const comparedStudies = useMemo(() => {
    return activeIds
      .map((id) => pool.find((s) => s.id === id) || studies.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [activeIds, pool, studies]);

  const remainingStudies = useMemo(() => {
    return pool.filter((s) => !activeIds.includes(s.id));
  }, [pool, activeIds]);

  const activeSingleStudy = useMemo(() => {
    if (!selectedStudyId) return undefined;
    return pool.find((s) => s.id === selectedStudyId) || studies.find((s) => s.id === selectedStudyId);
  }, [selectedStudyId, pool, studies]);

  const handleAddAllRemaining = () => {
    if (onAddAll) {
      onAddAll();
      return;
    }
    remainingStudies.forEach((s) => handleAdd(s.id));
  };

  const handleClearAllItems = () => {
    if (onClearAll) {
      onClearAll();
      return;
    }
    activeIds.forEach((id) => handleRemove(id));
  };

  return (
    <section
      id="comparison-section"
      aria-label="Đối chiếu nghiên cứu đã chọn"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({comparedStudies.length}/{pool.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn không giới hạn tất cả các bài báo của chủng loại &amp; cơ quan đang lọc (kéo thanh ngang để xem thêm).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Thêm nghiên cứu vào đối chiếu"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                handleAdd(e.target.value);
              }
            }}
            className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-teal-700 max-w-[240px]"
          >
            <option value="">
              {remainingStudies.length > 0
                ? `+ Thêm vào đối chiếu (${remainingStudies.length} bài)...`
                : 'Đã thêm tất cả bài trong nhóm'}
            </option>
            {remainingStudies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} ({s.mission} · {s.tissue.split(' (')[0]})
              </option>
            ))}
          </select>

          {remainingStudies.length > 0 && (
            <button
              type="button"
              onClick={handleAddAllRemaining}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition-colors"
            >
              + Thêm tất cả ({remainingStudies.length})
            </button>
          )}

          {comparedStudies.length > 0 && (
            <button
              type="button"
              onClick={handleClearAllItems}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {comparedStudies.length === 0 ? (
        <div className="py-8 px-4 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50 text-xs text-slate-600">
          Chưa có nghiên cứu nào trong bảng đối chiếu. Hãy chọn ở danh sách phía trên hoặc bấm{' '}
          <strong className="text-teal-800">+ Thêm tất cả</strong> để đối chiếu toàn bộ nhóm lọc.
        </div>
      ) : (
        <div className="w-full overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-max min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-50 py-2.5 px-3 font-semibold text-slate-600 w-[155px] min-w-[155px] border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Tiêu chí đối chiếu
                </th>
                {comparedStudies.map((s) => {
                  const isActive = s.id === selectedStudyId;
                  return (
                    <th
                      key={s.id}
                      className={`py-2.5 px-3 font-bold min-w-[230px] max-w-[250px] border-r border-slate-200 last:border-r-0 align-top ${
                        isActive ? 'bg-teal-50/60 text-teal-900' : 'text-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectStudy && onSelectStudy(s.id)}
                          className="text-left hover:underline font-mono text-xs font-bold text-slate-900"
                          title="Nhấp để xem chi tiết nghiên cứu này"
                        >
                          {s.id} ({s.mission})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(s.id)}
                          aria-label={`Xóa ${s.id} khỏi đối chiếu`}
                          className="text-slate-400 hover:text-rose-600 font-sans text-sm leading-none px-1 rounded"
                          title="Xóa khỏi đối chiếu"
                        >
                          ×
                        </button>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 font-normal">
                        {s.hasQuantData && s.fltChangePct !== null ? (
                          <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-medium">
                            Có số liệu đồ thị ({s.fltChangePct > 0 ? '+' : ''}
                            {s.fltChangePct}%)
                          </span>
                        ) : (
                          <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[10px]">
                            Dữ liệu không đủ (ẩn đồ thị)
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Đối tượng / Chủng
                </td>
                {comparedStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 text-slate-800 border-r border-slate-200 last:border-r-0 align-top">
                    <div className="font-medium">{s.organism}</div>
                    <div className="text-[11px] text-slate-500">{s.strainOrModel}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Cơ quan / Mô đích
                </td>
                {comparedStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 text-slate-800 border-r border-slate-200 last:border-r-0 align-top">
                    {s.tissue}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Thời gian bay
                </td>
                {comparedStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 font-mono text-slate-800 border-r border-slate-200 last:border-r-0 align-top">
                    {s.durationDays}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Phương pháp đo
                </td>
                {comparedStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 text-slate-700 border-r border-slate-200 last:border-r-0 align-top">
                    {s.assays.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Kết quả đo chính
                </td>
                {comparedStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 font-mono text-slate-900 border-r border-slate-200 last:border-r-0 align-top">
                    {s.resultSummary}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(15,23,42,0.06)]">
                  Đánh giá thống kê
                </td>
                {comparedStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 border-r border-slate-200 last:border-r-0 align-top">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        s.consensusType === 'consensus' || s.consensusType === 'protective'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : s.consensusType === 'trend'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {s.consensusLabel}
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {activeSingleStudy && !activeIds.includes(activeSingleStudy.id) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleAdd(activeSingleStudy.id)}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-teal-300 bg-teal-50/70 text-teal-800 hover:bg-teal-100 transition-colors"
          >
            + Đưa {activeSingleStudy.id} vào bảng đối chiếu
          </button>
        </div>
      )}
    </section>
  );
};
