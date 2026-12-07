import React from "react";
import { Plus, Trash2, X, CheckCircle2, AlertCircle, BarChart3 } from "lucide-react";

export interface StudyComparisonItem {
  id: string;
  osdId?: string;
  mission: string;
  organism: string;
  strain?: string;
  tissue: string;
  durationDays?: number;
  durationLabel?: string;
  assays: string[];
  primaryMetric?: string;
  fltChangePct?: number | null;
  pValue?: number | null;
  significanceLabel?: string;
  mechanismSummary?: string;
  summary?: string;
  doi?: string;
  journal?: string;
  year?: number;
}

interface EvidenceComparisonProps {
  studies?: StudyComparisonItem[];
  comparedStudies?: StudyComparisonItem[];
  availableStudies?: StudyComparisonItem[];
  filteredStudies?: StudyComparisonItem[];
  onAddStudy?: (id: string) => void;
  onAddCompare?: (id: string) => void;
  onRemoveStudy?: (id: string) => void;
  onRemoveCompare?: (id: string) => void;
  onAddAll?: () => void;
  onClearAll?: () => void;
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  studies,
  comparedStudies,
  availableStudies,
  filteredStudies,
  onAddStudy,
  onAddCompare,
  onRemoveStudy,
  onRemoveCompare,
  onAddAll,
  onClearAll,
  selectedStudyId,
  onSelectStudy,
}) => {
  const activeList = comparedStudies ?? studies ?? [];
  const poolList = availableStudies ?? filteredStudies ?? [];
  const activeIds = new Set(activeList.map((s) => s.id));
  const addableStudies = poolList.filter((s) => !activeIds.has(s.id));

  const handleAdd = (id: string) => {
    if (!id) return;
    if (onAddStudy) onAddStudy(id);
    else if (onAddCompare) onAddCompare(id);
  };

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (onRemoveStudy) onRemoveStudy(id);
    else if (onRemoveCompare) onRemoveCompare(id);
  };

  return (
    <section
      id="comparison-section"
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({activeList.length}/{poolList.length || activeList.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn không giới hạn các bài báo thuộc chủng loại &amp; cơ quan đang lọc (kéo thanh ngang để xem thêm).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value=""
              onChange={(e) => handleAdd(e.target.value)}
              disabled={addableStudies.length === 0}
              className="appearance-none bg-white border border-slate-300 hover:border-teal-500 text-slate-700 text-xs font-medium rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:opacity-50 cursor-pointer"
            >
              <option value="">
                {addableStudies.length > 0
                  ? `+ Thêm vào đối chiếu (${addableStudies.length} bài)...`
                  : "Đã thêm toàn bộ nhóm lọc"}
              </option>
              {addableStudies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.osdId || s.id} — {s.mission} ({s.tissue})
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]">
              ▼
            </span>
          </div>

          {onAddAll && addableStudies.length > 0 && (
            <button
              type="button"
              onClick={onAddAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm tất cả ({addableStudies.length})
            </button>
          )}

          {onClearAll && activeList.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 border border-slate-200 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {activeList.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl py-8 px-4 text-center bg-slate-50/60">
          <p className="text-sm font-medium text-slate-600">
            Chưa có nghiên cứu nào trong bảng đối chiếu.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Hãy chọn bài từ menu "+ Thêm vào đối chiếu" phía trên hoặc bấm "+ Đối chiếu" ở cột trái.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-20 bg-slate-50 w-[145px] min-w-[145px] max-w-[145px] px-3 py-2.5 font-semibold text-slate-600 border-r border-slate-200 align-top">
                  Tiêu chí đối chiếu
                </th>
                {activeList.map((study) => {
                  const isCurrent = selectedStudyId === study.id;
                  return (
                    <th
                      key={study.id}
                      onClick={() => onSelectStudy && onSelectStudy(study.id)}
                      className={`w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2.5 border-r border-slate-200 last:border-r-0 align-top cursor-pointer transition-colors ${
                        isCurrent ? "bg-teal-50/60" : "hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900 text-xs">
                            {study.osdId || study.id}{" "}
                            <span className="font-medium text-slate-500">({study.mission})</span>
                          </div>
                          <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {study.tissue}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleRemove(e, study.id)}
                          title={`Xóa ${study.osdId || study.id} khỏi bảng đối chiếu`}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-500 border-r border-slate-200 align-top">
                  Đối tượng / Chủng
                </td>
                {activeList.map((s) => (
                  <td
                    key={s.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2 text-slate-800 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <span className="italic">{s.organism}</span>
                    {s.strain ? ` · ${s.strain}` : ""}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-500 border-r border-slate-200 align-top">
                  Thời gian bay
                </td>
                {activeList.map((s) => (
                  <td
                    key={s.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2 text-slate-800 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    {s.durationLabel || (s.durationDays ? `${s.durationDays} ngày` : "Dữ liệu không đủ")}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-500 border-r border-slate-200 align-top">
                  Phương pháp đo
                </td>
                {activeList.map((s) => (
                  <td
                    key={s.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    <div className="flex flex-wrap gap-1">
                      {(s.assays || []).map((a, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200/80"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-500 border-r border-slate-200 align-top">
                  Kết quả đo chính
                </td>
                {activeList.map((s) => {
                  const hasQuant = typeof s.fltChangePct === "number" && !Number.isNaN(s.fltChangePct);
                  return (
                    <td
                      key={s.id}
                      className="w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                    >
                      <div className="text-slate-800 font-medium">
                        {s.primaryMetric || "Dữ liệu không đủ"}
                      </div>
                      {hasQuant ? (
                        <div className="text-amber-700 font-semibold mt-0.5">
                          {s.fltChangePct! > 0 ? `+${s.fltChangePct!.toFixed(1)}%` : `${s.fltChangePct!.toFixed(1)}%`}
                          {typeof s.pValue === "number" ? ` (p = ${s.pValue})` : ""}
                        </div>
                      ) : (
                        <div className="text-slate-400 italic mt-0.5">Dữ liệu không đủ</div>
                      )}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-500 border-r border-slate-200 align-top">
                  Đánh giá &amp; Biểu đồ
                </td>
                {activeList.map((s) => {
                  const hasQuant = typeof s.fltChangePct === "number" && !Number.isNaN(s.fltChangePct);
                  const isSig = typeof s.pValue === "number" && s.pValue < 0.05;
                  return (
                    <td
                      key={s.id}
                      className="w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2 border-r border-slate-200 last:border-r-0 align-top"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        {hasQuant ? (
                          <>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                isSig
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                            >
                              {isSig ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <AlertCircle className="w-3 h-3" />
                              )}
                              {isSig ? "Có ý nghĩa thống kê (p < 0.05)" : s.significanceLabel || "Xu hướng tăng"}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700">
                              <BarChart3 className="w-3 h-3" />
                              Vẽ trên Biểu đồ Động
                            </span>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                            Ẩn khỏi Biểu đồ (Dữ liệu không đủ)
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-500 border-r border-slate-200 align-top">
                  Ghi chú cơ chế
                </td>
                {activeList.map((s) => (
                  <td
                    key={s.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] px-3.5 py-2 text-slate-600 leading-relaxed border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    {s.mechanismSummary || s.summary || "Dữ liệu không đủ"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default EvidenceComparison;
