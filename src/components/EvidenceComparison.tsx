import React, { useState } from 'react';
import { NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  comparedStudies?: NasaStudy[];
  selectedStudies?: NasaStudy[];
  availableStudies?: NasaStudy[];
  filteredStudies?: NasaStudy[];
  onAddStudy?: (id: string) => void;
  onRemoveStudy?: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onAddAll?: () => void;
  onClearAll?: () => void;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  comparedStudies,
  selectedStudies,
  availableStudies,
  filteredStudies,
  onAddStudy,
  onRemoveStudy,
  onToggleCompare,
  onAddAll,
  onClearAll,
}) => {
  const [dropdownValue, setDropdownValue] = useState('');

  const activeList = comparedStudies ?? selectedStudies ?? [];
  const poolList = availableStudies ?? filteredStudies ?? [];
  const remainingStudies = poolList.filter(
    (s) => !activeList.some((c) => c.id === s.id)
  );

  const handleSelectAdd = (id: string) => {
    if (!id) return;
    if (onAddStudy) {
      onAddStudy(id);
    } else if (onToggleCompare) {
      onToggleCompare(id);
    }
    setDropdownValue('');
  };

  const handleRemove = (id: string) => {
    if (onRemoveStudy) {
      onRemoveStudy(id);
    } else if (onToggleCompare) {
      onToggleCompare(id);
    }
  };

  const handleAddAllClick = () => {
    if (onAddAll) {
      onAddAll();
    } else if (onAddStudy) {
      remainingStudies.forEach((s) => onAddStudy(s.id));
    } else if (onToggleCompare) {
      remainingStudies.forEach((s) => onToggleCompare(s.id));
    }
  };

  const handleClearAllClick = () => {
    if (onClearAll) {
      onClearAll();
    } else if (onRemoveStudy) {
      activeList.forEach((s) => onRemoveStudy(s.id));
    } else if (onToggleCompare) {
      activeList.forEach((s) => onToggleCompare(s.id));
    }
  };

  return (
    <section
      id="evidence-comparison"
      aria-label="Đối chiếu nghiên cứu đã chọn"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({activeList.length}/{poolList.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500">
            Chọn không giới hạn các bài báo thuộc chủng loại &amp; cơ quan đang lọc (kéo thanh ngang để xem thêm).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Thêm nghiên cứu vào bảng đối chiếu"
            value={dropdownValue}
            onChange={(e) => handleSelectAdd(e.target.value)}
            disabled={remainingStudies.length === 0}
            className="text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-teal-600 disabled:opacity-50"
          >
            <option value="">
              {remainingStudies.length > 0
                ? `+ Thêm vào đối chiếu (${remainingStudies.length} bài)...`
                : 'Đã thêm tất cả bài trong nhóm lọc'}
            </option>
            {remainingStudies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} · {s.mission} ({s.tissue.split(' (')[0]})
              </option>
            ))}
          </select>

          {remainingStudies.length > 0 && (
            <button
              type="button"
              onClick={handleAddAllClick}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition-colors whitespace-nowrap"
            >
              + Thêm tất cả ({poolList.length})
            </button>
          )}

          {activeList.length > 0 && (
            <button
              type="button"
              onClick={handleClearAllClick}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {activeList.length === 0 ? (
        <div className="py-6 px-4 text-center border border-dashed border-slate-300 rounded-lg bg-slate-50/50 text-xs text-slate-500">
          Chưa có nghiên cứu nào trong bảng đối chiếu. Hãy chọn ở danh sách phía trên hoặc bấm{' '}
          <span className="font-semibold text-slate-700">+ Thêm tất cả</span> để đối chiếu.
        </div>
      ) : (
        <div className="w-full overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-max border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-50 w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-semibold text-slate-700 border-r border-slate-200 align-top">
                  Tiêu chí đối chiếu
                </th>
                {activeList.map((study) => (
                  <th
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 font-semibold text-slate-900 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="leading-snug">
                        <span className="font-mono font-bold text-slate-900">{study.id}</span>{' '}
                        <span className="font-normal text-slate-500">({study.mission})</span>
                        <div className="text-[11px] font-normal text-slate-500">
                          {study.tissue}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(study.id)}
                        title={`Bỏ ${study.id} khỏi đối chiếu`}
                        aria-label={`Bỏ ${study.id} khỏi đối chiếu`}
                        className="text-slate-400 hover:text-rose-600 px-1 leading-none text-sm shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {/* Hàng 1: Đối tượng / Chủng */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Đối tượng / Chủng
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 text-slate-800 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words leading-snug"
                  >
                    <span className="italic font-medium text-slate-900">{study.organism}</span>
                    <span className="text-slate-500"> · {study.strainOrModel}</span>
                  </td>
                ))}
              </tr>

              {/* Hàng 2: Thời gian bay */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Thời gian bay
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 text-slate-800 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words leading-snug"
                  >
                    {study.durationDays}
                  </td>
                ))}
              </tr>

              {/* Hàng 3: Phương pháp đo */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Phương pháp đo
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal"
                  >
                    <div className="flex flex-wrap gap-1">
                      {study.assays.map((assay) => (
                        <span
                          key={assay}
                          className="inline-block px-1.5 py-0.5 text-[11px] font-medium rounded bg-slate-100 text-slate-700 border border-slate-200 leading-tight"
                        >
                          {assay}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Hàng 4: Kết quả đo chính */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Kết quả đo chính
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words leading-snug"
                  >
                    <div className="text-slate-800">{study.metricName}</div>
                    <div
                      className={`font-mono text-[11px] font-semibold mt-0.5 ${
                        study.hasQuantData
                          ? 'text-amber-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {study.resultSummary}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Hàng 5: Đánh giá & Biểu đồ */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Đánh giá &amp; Biểu đồ
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words leading-snug"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          study.consensusType === 'consensus' ||
                          study.consensusType === 'protective'
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : study.consensusType === 'trend'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {study.consensusLabel}
                      </span>
                      <span
                        className={`text-[11px] ${
                          study.hasQuantData ? 'text-teal-700 font-medium' : 'text-slate-400'
                        }`}
                      >
                        {study.hasQuantData
                          ? '✓ Vẽ trên Biểu đồ Động'
                          : '— Ẩn trên Biểu đồ Động'}
                      </span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Hàng 6: Ghi chú cơ chế */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[145px] min-w-[145px] max-w-[145px] py-2 px-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Ghi chú cơ chế
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[320px] min-w-[320px] max-w-[320px] py-2 px-3 text-slate-700 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words leading-snug"
                  >
                    {study.researcherNote}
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
