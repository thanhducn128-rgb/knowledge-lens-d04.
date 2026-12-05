import React from 'react';
import { Plus, X } from 'lucide-react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  studies: NasaStudy[];
  comparedIds: string[];
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
  onToggleCompare: (id: string) => void;
  audienceMode: AudienceMode;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  studies,
  comparedIds,
  selectedStudyId,
  onSelectStudy,
  onToggleCompare,
  audienceMode,
}) => {
  const comparedStudies = comparedIds
    .map((id) => studies.find((s) => s.id === id))
    .filter((s): s is NasaStudy => Boolean(s));

  const fallbackStudies = comparedStudies.length > 0 ? comparedStudies : studies.slice(0, 3);

  const availableToAdd = studies.filter(
    (s) => !fallbackStudies.some((c) => c.id === s.id)
  );

  return (
    <section
      id="evidence-comparison"
      aria-label="Evidence Comparison"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            So sánh đối chứng chủng mô hình, thời gian bay và mức độ đồng thuận thống kê
          </p>
        </div>

        {availableToAdd.length > 0 && fallbackStudies.length < 4 && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="add-compare-select" className="sr-only">
              Thêm nghiên cứu vào bảng đối chiếu
            </label>
            <select
              id="add-compare-select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onToggleCompare(e.target.value);
                  e.target.value = '';
                }
              }}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="" disabled>
                + Thêm vào đối chiếu...
              </option>
              {availableToAdd.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} ({s.mission})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {fallbackStudies.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">
          Chưa có nghiên cứu nào trong danh sách lọc để đối chiếu.
        </p>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-2.5 px-3 font-semibold text-slate-700 w-36">
                  Tiêu chí đối chiếu
                </th>
                {fallbackStudies.map((study) => {
                  const isActive = study.id === selectedStudyId;
                  return (
                    <th
                      key={study.id}
                      className={`py-2.5 px-3 font-semibold border-l border-slate-200 ${
                        isActive ? 'bg-teal-50/70 text-teal-900' : 'text-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectStudy(study.id)}
                          className="text-left hover:underline font-mono font-bold whitespace-nowrap"
                        >
                          {study.id} ({study.mission})
                        </button>
                        {fallbackStudies.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onToggleCompare(study.id)}
                            aria-label={`Bỏ ${study.id} khỏi bảng đối chiếu`}
                            className="p-0.5 text-slate-400 hover:text-slate-700 rounded"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-600 bg-slate-50/40">
                  Đối tượng / Chủng
                </td>
                {fallbackStudies.map((s) => (
                  <td key={s.id} className="py-2.5 px-3 border-l border-slate-200 text-slate-900">
                    {s.strainOrModel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-600 bg-slate-50/40">
                  Thời gian bay
                </td>
                {fallbackStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2.5 px-3 border-l border-slate-200 font-mono tabular-nums text-slate-900"
                  >
                    {s.durationDays}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-600 bg-slate-50/40">
                  Kết quả đo chính
                </td>
                {fallbackStudies.map((s) => (
                  <td
                    key={s.id}
                    className="py-2.5 px-3 border-l border-slate-200 font-mono tabular-nums text-slate-900"
                  >
                    {s.resultSummary}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-600 bg-slate-50/40">
                  Đánh giá
                </td>
                {fallbackStudies.map((s) => (
                  <td
                    key={s.id}
                    className={`py-2.5 px-3 border-l border-slate-200 font-medium ${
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
              {audienceMode === 'general' && (
                <tr>
                  <td className="py-2.5 px-3 font-medium text-slate-600 bg-slate-50/40">
                    Ứng dụng đời sống
                  </td>
                  {fallbackStudies.map((s) => (
                    <td
                      key={s.id}
                      className="py-2.5 px-3 border-l border-slate-200 text-slate-700 leading-relaxed"
                    >
                      {s.everydayTakeaway}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {fallbackStudies.length > 0 && !fallbackStudies.some((s) => s.id === selectedStudyId) && (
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
