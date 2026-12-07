import React, { useState } from "react";
import { StudyRecord } from "../data/nasaStudies";
import { Plus, Trash2, X, CheckCircle2, AlertTriangle } from "lucide-react";

interface EvidenceComparisonProps {
  comparedStudies?: StudyRecord[];
  selectedStudies?: StudyRecord[];
  comparedIds?: string[];
  availableStudies?: StudyRecord[];
  filteredStudies?: StudyRecord[];
  allStudies?: StudyRecord[];
  onAddStudy?: (id: string) => void;
  onAddCompare?: (id: string) => void;
  onRemoveStudy?: (id: string) => void;
  onRemoveCompare?: (id: string) => void;
  onAddAll?: () => void;
  onClearAll?: () => void;
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
}

function formatDuration(raw?: string): string {
  if (!raw) return "Dữ liệu không đủ";
  const cleaned = raw.trim();
  if (/ngày\s*ngày/i.test(cleaned)) {
    return cleaned.replace(/ngày\s*ngày/gi, "ngày");
  }
  return cleaned;
}

export default function EvidenceComparison(props: EvidenceComparisonProps) {
  const activeStudies = props.comparedStudies || props.selectedStudies || [];
  const poolStudies = props.availableStudies || props.filteredStudies || props.allStudies || [];
  const activeIds = new Set(activeStudies.map((s) => s.id));
  const addableStudies = poolStudies.filter((s) => !activeIds.has(s.id));

  const [selectedToAdd, setSelectedToAdd] = useState<string>("");

  const handleAdd = (id: string) => {
    if (!id) return;
    if (props.onAddStudy) props.onAddStudy(id);
    else if (props.onAddCompare) props.onAddCompare(id);
    setSelectedToAdd("");
  };

  const handleRemove = (id: string) => {
    if (props.onRemoveStudy) props.onRemoveStudy(id);
    else if (props.onRemoveCompare) props.onRemoveCompare(id);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({activeStudies.length}/{poolStudies.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500">
            Chọn không giới hạn các bài báo thuộc chủng loại & cơ quan đang lọc (kéo thanh ngang để xem thêm).
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select
          value={selectedToAdd}
          onChange={(e) => {
            const val = e.target.value;
            if (val) handleAdd(val);
          }}
          className="text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white text-slate-700 min-w-[220px] focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">
            + Thêm vào đối chiếu ({addableStudies.length} bài)...
          </option>
          {addableStudies.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} — {s.mission} ({s.tissue})
            </option>
          ))}
        </select>

        {props.onAddAll && addableStudies.length > 0 && (
          <button
            type="button"
            onClick={props.onAddAll}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm tất cả ({addableStudies.length})</span>
          </button>
        )}

        {props.onClearAll && activeStudies.length > 0 && (
          <button
            type="button"
            onClick={props.onClearAll}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa hết</span>
          </button>
        )}
      </div>

      {activeStudies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
          Chưa có nghiên cứu nào trong bảng đối chiếu. Hãy chọn bài ở menu phía trên hoặc bấm <strong>+ Thêm tất cả</strong> để bắt đầu so sánh.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700 w-[145px] min-w-[145px] max-w-[145px] border-r border-slate-200">
                  Tiêu chí đối chiếu
                </th>
                {activeStudies.map((study) => (
                  <th
                    key={study.id}
                    className="px-3.5 py-2.5 w-[320px] min-w-[320px] max-w-[320px] align-top border-r border-slate-200 last:border-r-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => props.onSelectStudy && props.onSelectStudy(study.id)}
                        className="text-left group"
                      >
                        <div className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {study.id} <span className="font-normal text-slate-500">({study.mission})</span>
                        </div>
                        <div className="text-[11px] font-medium text-emerald-700 mt-0.5">
                          {study.tissue}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(study.id)}
                        title={`Xóa ${study.id} khỏi bảng đối chiếu`}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="sticky left-0 z-10 bg-white px-3.5 py-2 font-medium text-slate-600 border-r border-slate-200">
                  Đối tượng / Chủng
                </td>
                {activeStudies.map((study) => (
                  <td
                    key={study.id}
                    className="px-3.5 py-2 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words text-slate-800 border-r border-slate-200 last:border-r-0"
                  >
                    <span className="italic">{study.organism}</span>
                    {study.strain ? ` • ${study.strain}` : ""}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3.5 py-2 font-medium text-slate-600 border-r border-slate-200">
                  Thời gian bay
                </td>
                {activeStudies.map((study) => (
                  <td
                    key={study.id}
                    className="px-3.5 py-2 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words text-slate-800 border-r border-slate-200 last:border-r-0"
                  >
                    {formatDuration(study.duration)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3.5 py-2 font-medium text-slate-600 border-r border-slate-200">
                  Phương pháp đo
                </td>
                {activeStudies.map((study) => (
                  <td
                    key={study.id}
                    className="px-3.5 py-2 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words border-r border-slate-200 last:border-r-0"
                  >
                    <div className="flex flex-wrap gap-1">
                      {(study.assays || []).map((assay, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          {assay}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3.5 py-2 font-medium text-slate-600 border-r border-slate-200">
                  Chỉ số định lượng
                </td>
                {activeStudies.map((study) => {
                  const hasPct = typeof study.fltChangePct === "number" && !Number.isNaN(study.fltChangePct);
                  return (
                    <td
                      key={study.id}
                      className="px-3.5 py-2 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words border-r border-slate-200 last:border-r-0"
                    >
                      {hasPct ? (
                        <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {study.fltChangePct! > 0 ? `+${study.fltChangePct}%` : `${study.fltChangePct}%`}
                            {study.pValue ? ` (${study.pValue})` : ""}
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Dữ liệu không đủ</span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3.5 py-2 font-medium text-slate-600 border-r border-slate-200">
                  Kết quả đo chính
                </td>
                {activeStudies.map((study) => (
                  <td
                    key={study.id}
                    className="px-3.5 py-2 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words text-slate-800 leading-snug border-r border-slate-200 last:border-r-0"
                  >
                    {study.keyFinding}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 z-10 bg-white px-3.5 py-2 font-medium text-slate-600 border-r border-slate-200">
                  Ghi chú cơ chế
                </td>
                {activeStudies.map((study) => (
                  <td
                    key={study.id}
                    className="px-3.5 py-2 w-[320px] min-w-[320px] max-w-[320px] whitespace-normal break-words text-slate-600 leading-snug border-r border-slate-200 last:border-r-0"
                  >
                    {study.mechanismNote || "Dữ liệu không đủ"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
