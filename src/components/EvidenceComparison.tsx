import React from 'react';
import { NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  availableStudies?: NasaStudy[];
  studies?: NasaStudy[];
  selectedStudies?: NasaStudy[];
  comparedStudies?: NasaStudy[];
  comparedIds?: string[];
  onAddStudy?: (id: string) => void;
  onRemoveStudy?: (id: string) => void;
  onAddAll?: () => void;
  onClearAll?: () => void;
  onSelectStudy?: (id: string) => void;
  selectedStudyId?: string;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = (props) => {
  const pool: NasaStudy[] = props.availableStudies ?? props.studies ?? [];

  const activeList: NasaStudy[] = React.useMemo(() => {
    if (props.comparedStudies) return props.comparedStudies;
    if (props.selectedStudies) return props.selectedStudies;
    if (props.comparedIds) {
      return props.comparedIds
        .map((id) => pool.find((s) => s.id === id))
        .filter((s): s is NasaStudy => Boolean(s));
    }
    return [];
  }, [props.comparedStudies, props.selectedStudies, props.comparedIds, pool]);

  const activeIds = new Set(activeList.map((s) => s.id));
  const remainingStudies = pool.filter((s) => !activeIds.has(s.id));

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val && props.onAddStudy) {
      props.onAddStudy(val);
      e.target.value = '';
    }
  };

  const handleAddAllClick = () => {
    if (props.onAddAll) {
      props.onAddAll();
    } else if (props.onAddStudy) {
      remainingStudies.forEach((s) => props.onAddStudy!(s.id));
    }
  };

  const handleClearAllClick = () => {
    if (props.onClearAll) {
      props.onClearAll();
    } else if (props.onRemoveStudy) {
      activeList.forEach((s) => props.onRemoveStudy!(s.id));
    }
  };

  return (
    <section
      id="evidence-comparison"
      aria-label="Đối chiếu nghiên cứu đã chọn"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({activeList.length}/{pool.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn không giới hạn tất cả các bài báo của chủng loại &amp; cơ quan đang lọc (kéo thanh ngang để xem thêm).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Thêm nghiên cứu vào bảng đối chiếu"
            defaultValue=""
            onChange={handleSelectChange}
            disabled={remainingStudies.length === 0}
            className="text-xs font-medium text-slate-700 bg-white border border-teal-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:opacity-50"
          >
            <option value="" disabled>
              {remainingStudies.length > 0
                ? `+ Thêm vào đối chiếu (${remainingStudies.length} bài)...`
                : 'Đã thêm toàn bộ bài thuộc nhóm lọc'}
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
              className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors"
            >
              + Thêm tất cả ({pool.length})
            </button>
          )}

          {activeList.length > 0 && (
            <button
              type="button"
              onClick={handleClearAllClick}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {/* Comparison Table with fixed compact columns & horizontal scroll */}
      {activeList.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl py-8 px-4 text-center text-xs text-slate-500 bg-slate-50/50">
          Chưa có nghiên cứu nào trong bảng đối chiếu. Hãy chọn ở danh sách phía trên hoặc bấm{' '}
          <span className="font-semibold text-teal-800">+ Thêm tất cả</span> để đối chiếu toàn bộ nhóm lọc.
        </div>
      ) : (
        <div className="w-full overflow-x-auto border border-slate-200 rounded-xl">
          <table className="table-fixed border-collapse text-left text-xs w-max">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-50 w-[135px] min-w-[135px] max-w-[135px] p-3 font-semibold text-slate-600 border-r border-slate-200 align-top">
                  Tiêu chí đối chiếu
                </th>
                {activeList.map((study) => {
                  const isFocused = study.id === props.selectedStudyId;
                  return (
                    <th
                      key={study.id}
                      className={`w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words ${
                        isFocused ? 'bg-teal-50/60' : 'bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => props.onSelectStudy?.(study.id)}
                          className="text-left group"
                        >
                          <div className="font-mono font-bold text-slate-900 group-hover:text-teal-700">
                            {study.id}{' '}
                            <span className="font-sans font-normal text-[11px] text-slate-500">
                              ({study.mission})
                            </span>
                          </div>
                          <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                            {study.tissue}
                          </div>
                        </button>

                        {props.onRemoveStudy && (
                          <button
                            type="button"
                            onClick={() => props.onRemoveStudy!(study.id)}
                            aria-label={`Xóa ${study.id} khỏi đối chiếu`}
                            className="text-slate-400 hover:text-rose-600 px-1 py-0.5 rounded text-xs shrink-0"
                            title="Xóa khỏi bảng đối chiếu"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {/* Row 1: Đối tượng / Chủng */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Đối tượng / Chủng
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <div className="italic font-medium text-slate-800">{study.organism}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{study.strainOrModel}</div>
                  </td>
                ))}
              </tr>

              {/* Row 2: Thời gian bay */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Thời gian bay
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top text-slate-800 whitespace-normal break-words"
                  >
                    {study.durationDays}
                  </td>
                ))}
              </tr>

              {/* Row 3: Phương pháp đo */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Phương pháp đo
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <div className="flex flex-wrap gap-1">
                      {study.assays.map((assay) => (
                        <span
                          key={assay}
                          className="inline-block px-1.5 py-0.5 text-[10.5px] font-medium bg-slate-100 text-slate-700 rounded border border-slate-200"
                        >
                          {assay}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Row 4: Kết quả đo chính */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Kết quả đo chính
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <div className="text-slate-700 leading-snug">{study.metricName}</div>
                    <div
                      className={`font-mono font-semibold text-[11px] mt-1 leading-snug ${
                        study.hasQuantData ? 'text-amber-700' : 'text-slate-500'
                      }`}
                    >
                      {study.resultSummary}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Row 5: Đánh giá & Biểu đồ */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Đánh giá &amp; Biểu đồ
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium leading-snug ${
                        study.consensusType === 'consensus' || study.consensusType === 'protective'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : study.consensusType === 'trend'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {study.consensusLabel}
                    </span>
                    <div className="text-[11px] mt-1 text-slate-500">
                      {study.hasQuantData
                        ? '✓ Hiển thị trên Biểu đồ Động'
                        : '— Ẩn khỏi Biểu đồ Động (thiếu %)'}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Row 6: Ghi chú cơ chế */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Ghi chú cơ chế
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top text-slate-700 leading-relaxed whitespace-normal break-words"
                  >
                    {study.researcherNote}
                  </td>
                ))}
              </tr>

              {/* Row 7: Nguồn công bố & DOI */}
              <tr>
                <td className="sticky left-0 z-10 bg-white w-[135px] min-w-[135px] max-w-[135px] p-3 font-medium text-slate-600 border-r border-slate-200 align-top">
                  Nguồn công bố &amp; DOI
                </td>
                {activeList.map((study) => (
                  <td
                    key={study.id}
                    className="w-[215px] min-w-[215px] max-w-[215px] p-3 border-r border-slate-200 last:border-r-0 align-top whitespace-normal break-words"
                  >
                    <div className="text-slate-700 leading-snug">{study.paperTitle}</div>
                    <div className="font-mono text-[10.5px] text-slate-500 mt-1 break-all">
                      DOI: {study.doi}
                    </div>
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
