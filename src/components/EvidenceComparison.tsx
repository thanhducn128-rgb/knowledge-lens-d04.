import React from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  studies: NasaStudy[];
  comparedIds: string[];
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onAddAllCompare?: () => void;
  onClearCompare?: () => void;
  audienceMode: AudienceMode;
}

function formatDurationClean(raw: string): string {
  const cleaned = (raw || '').trim();
  if (!cleaned) return 'Dữ liệu không đủ';
  return cleaned.replace(/(\bngày)\s+\1/gi, '$1');
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  studies,
  comparedIds,
  selectedStudyId,
  onSelectStudy,
  onToggleCompare,
  onAddAllCompare,
  onClearCompare,
  audienceMode,
}) => {
  const comparedStudies = comparedIds
    .map((id) => studies.find((s) => s.id === id))
    .filter((s): s is NasaStudy => Boolean(s));

  const availableToAdd = studies.filter(
    (s) => !comparedStudies.some((c) => c.id === s.id)
  );

  const handleAddAll = () => {
    if (onAddAllCompare) {
      onAddAllCompare();
      return;
    }
    for (const s of availableToAdd) {
      onToggleCompare(s.id);
    }
  };

  const handleClearAll = () => {
    if (onClearCompare) {
      onClearCompare();
      return;
    }
    for (const s of comparedStudies) {
      onToggleCompare(s.id);
    }
  };

  return (
    <section
      id="evidence-comparison"
      aria-label="Evidence Comparison"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({comparedStudies.length}/{studies.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn không giới hạn các bài báo thuộc chủng loại &amp; cơ quan đang lọc (kéo thanh ngang để xem thêm)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {availableToAdd.length > 0 && (
            <>
              <label htmlFor="add-compare-select" className="sr-only">
                Thêm nghiên cứu vào bảng đối chiếu
              </label>
              <select
                id="add-compare-select"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    onToggleCompare(e.target.value);
                  }
                }}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="" disabled>
                  + Thêm vào đối chiếu ({availableToAdd.length} bài)...
                </option>
                {availableToAdd.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.mission} ({s.tissue})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAddAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Thêm tất cả ({availableToAdd.length})
              </button>
            </>
          )}

          {comparedStudies.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 border border-slate-200 rounded-md transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {comparedStudies.length === 0 ? (
        <div className="py-8 px-4 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
          <p className="text-xs text-slate-500">
            Bảng đối chiếu đang trống. Hãy chọn nghiên cứu ở ô phía trên hoặc bấm <strong>"+ Thêm tất cả"</strong> để so sánh.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-max min-w-full text-left border-collapse text-xs table-fixed">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-50 py-2 px-3 font-semibold text-slate-700 w-[140px] min-w-[140px] max-w-[140px] border-r border-slate-200">
                  Tiêu chí đối chiếu
                </th>
                {comparedStudies.map((study) => {
                  const isActive = study.id === selectedStudyId;
                  return (
                    <th
                      key={study.id}
                      className={`py-2 px-3 font-semibold border-l border-slate-200 w-[320px] min-w-[320px] max-w-[320px] align-top ${
                        isActive ? 'bg-teal-50/80 text-teal-900' : 'text-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectStudy(study.id)}
                            className="text-left hover:underline font-mono font-bold text-slate-950"
                          >
                            {study.id} <span className="font-sans font-normal text-slate-600">({study.mission})</span>
                          </button>
                          <div className="text-[11px] font-normal text-slate-500 truncate mt-0.5">
                            {study.tissue}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCompare(study.id)}
                          aria-label={`Bỏ ${study.id} khỏi bảng đối chiếu`}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-white rounded shrink-0"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Đối tượng / Chủng
                </td>
                {comparedStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2 px-3 border-l border-slate-200 text-slate-900 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words align-top"
                  >
                    {s.strainOrModel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Thời gian bay
                </td>
                {comparedStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2 px-3 border-l border-slate-200 font-mono tabular-nums text-slate-900 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words align-top"
                  >
                    {formatDurationClean(s.durationDays)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Phương pháp đo
                </td>
                {comparedStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2 px-3 border-l border-slate-200 text-slate-700 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words align-top"
                  >
                    <div className="flex flex-wrap gap-1">
                      {s.assays.map((a) => (
                        <span
                          key={a}
                          className="px-1.5 py-0.5 text-[11px] bg-slate-100 text-slate-700 rounded border border-slate-200"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Kết quả đo chính
                </td>
                {comparedStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2 px-3 border-l border-slate-200 font-mono tabular-nums text-slate-900 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words align-top leading-snug"
                  >
                    {s.resultSummary}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Đánh giá
                </td>
                {comparedStudies.map((s) => (
                  <td
                    key={s.id}
                    className={`py-2 px-3 border-l border-slate-200 font-medium w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words align-top ${
                      s.consensusType === 'trend'
                        ? 'text-amber-700'
                        : s.consensusType === 'protective'
                          ? 'text-teal-800'
                          : 'text-slate-900'
                    }`}
                  >
                    {s.consensusLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  {audienceMode === 'general' ? 'Ứng dụng đời sống' : 'Ghi chú cơ chế'}
                </td>
                {comparedStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2 px-3 border-l border-slate-200 text-slate-700 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words align-top leading-snug"
                  >
                    {audienceMode === 'general' ? s.everydayTakeaway : s.researcherNote}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {studies.length > 0 && selectedStudyId && !comparedStudies.some((s) => s.id === selectedStudyId) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onToggleCompare(selectedStudyId)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Đưa {selectedStudyId} vào bảng đối chiếu
          </button>
        </div>
      )}
    </section>
  );
};
