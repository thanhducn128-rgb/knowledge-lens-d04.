import React, { useEffect, useState } from 'react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  availableStudies: NasaStudy[];
  comparedStudies: NasaStudy[];
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
  onAddStudy: (id: string) => void;
  onRemoveStudy: (id: string) => void;
  onAddAll: () => void;
  onClearAll: () => void;
  audienceMode: AudienceMode;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  availableStudies = [],
  comparedStudies = [],
  selectedStudyId,
  onSelectStudy,
  onAddStudy,
  onRemoveStudy,
  onAddAll,
  onClearAll,
  audienceMode,
}) => {
  const remainingStudies = availableStudies.filter(
    (s) => !comparedStudies.some((c) => c.id === s.id)
  );

  const [pendingId, setPendingId] = useState<string>('');

  useEffect(() => {
    if (remainingStudies.length > 0) {
      if (!remainingStudies.some((s) => s.id === pendingId)) {
        setPendingId(remainingStudies[0].id);
      }
    } else {
      setPendingId('');
    }
  }, [remainingStudies, pendingId]);

  const handleSelectAndAdd = (value: string) => {
    setPendingId(value);
    if (value) {
      onAddStudy(value);
    }
  };

  return (
    <section
      aria-label="Đối chiếu nghiên cứu đã chọn"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      {/* Header & Thanh công cụ thêm không giới hạn */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu nghiên cứu đã chọn ({comparedStudies.length}/{availableStudies.length} bài thuộc nhóm lọc)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn không giới hạn tất cả các bài báo của chủng loại &amp; cơ quan đang lọc (kéo thanh ngang để xem thêm).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {remainingStudies.length > 0 && (
            <select
              aria-label="Chọn nghiên cứu thêm vào bảng đối chiếu"
              value=""
              onChange={(e) => handleSelectAndAdd(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:border-teal-600 max-w-[230px]"
            >
              <option value="" disabled>
                + Thêm vào đối chiếu ({remainingStudies.length} bài)...
              </option>
              {remainingStudies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} · {s.mission} ({s.tissue.split(' (')[0]})
                </option>
              ))}
            </select>
          )}

          {remainingStudies.length > 0 && (
            <button
              type="button"
              onClick={onAddAll}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition-colors whitespace-nowrap"
            >
              + Thêm tất cả ({availableStudies.length})
            </button>
          )}

          {comparedStudies.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors whitespace-nowrap"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {/* Bảng đối chiếu cuộn ngang */}
      {comparedStudies.length === 0 ? (
        <div className="py-8 px-4 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/60 text-xs text-slate-500">
          Chưa có nghiên cứu nào trong bảng đối chiếu. Hãy chọn ở danh sách phía trên hoặc bấm{' '}
          <strong className="text-teal-800">+ Thêm tất cả</strong> để đối chiếu toàn bộ nhóm lọc.
        </div>
      ) : (
        <div className="w-full overflow-x-auto border border-slate-200 rounded-xl pb-1">
          <table className="w-max min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-20 bg-slate-50 py-3 px-3.5 font-semibold text-slate-600 min-w-[165px] max-w-[165px] border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  Tiêu chí đối chiếu
                </th>
                {comparedStudies.map((study) => {
                  const isSelected = study.id === selectedStudyId;
                  return (
                    <th
                      key={study.id}
                      onClick={() => onSelectStudy(study.id)}
                      className={`py-2.5 px-3.5 min-w-[235px] max-w-[260px] align-top border-r border-slate-200 last:border-r-0 cursor-pointer transition-colors ${
                        isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono font-bold text-slate-900 text-xs flex items-center gap-1.5">
                            <span>{study.id}</span>
                            <span className="font-sans font-normal text-[11px] text-slate-500">
                              ({study.mission})
                            </span>
                          </div>
                          <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                            {study.tissue}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveStudy(study.id);
                          }}
                          title={`Gỡ ${study.id} khỏi bảng đối chiếu`}
                          className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition-colors shrink-0"
                        >
                          ✕
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {/* Đối tượng / Chủng */}
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3.5 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  Đối tượng / Chủng
                </td>
                {comparedStudies.map((study) => (
                  <td
                    key={study.id}
                    className="py-2.5 px-3.5 text-slate-800 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    <div className="font-medium italic">{study.organism}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {study.strainOrModel}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Thời gian bay */}
              <tr className="bg-slate-50/40">
                <td className="sticky left-0 z-10 bg-slate-50 py-2.5 px-3.5 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  Thời gian bay
                </td>
                {comparedStudies.map((study) => (
                  <td
                    key={study.id}
                    className="py-2.5 px-3.5 font-mono text-slate-800 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    {study.durationDays}
                  </td>
                ))}
              </tr>

              {/* Kỹ thuật đo */}
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3.5 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  Phương pháp đo
                </td>
                {comparedStudies.map((study) => (
                  <td
                    key={study.id}
                    className="py-2.5 px-3.5 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    <div className="flex flex-wrap gap-1">
                      {study.assays.map((a) => (
                        <span
                          key={a}
                          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10.5px] font-medium"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Kết quả đo chính */}
              <tr className="bg-slate-50/40">
                <td className="sticky left-0 z-10 bg-slate-50 py-2.5 px-3.5 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  Kết quả đo chính
                </td>
                {comparedStudies.map((study) => (
                  <td
                    key={study.id}
                    className="py-2.5 px-3.5 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    <div className="text-slate-700 mb-1">{study.metricName}</div>
                    <div
                      className={`font-mono font-semibold ${
                        study.hasQuantData
                          ? 'text-amber-700'
                          : 'text-slate-500 italic font-sans font-normal'
                      }`}
                    >
                      {study.resultSummary}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Đánh giá & Biểu đồ */}
              <tr>
                <td className="sticky left-0 z-10 bg-white py-2.5 px-3.5 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  Đánh giá &amp; Biểu đồ
                </td>
                {comparedStudies.map((study) => (
                  <td
                    key={study.id}
                    className="py-2.5 px-3.5 border-r border-slate-200 last:border-r-0 align-top"
                  >
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        study.consensusType === 'consensus'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : study.consensusType === 'trend'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : study.consensusType === 'protective'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {study.consensusLabel}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {study.hasQuantData
                        ? '✓ Hiển thị trên Biểu đồ Động'
                        : '— Ẩn khỏi Biểu đồ Động (thiếu %)'}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Tóm tắt chuyên sâu / Đời sống */}
              <tr className="bg-slate-50/40">
                <td className="sticky left-0 z-10 bg-slate-50 py-2.5 px-3.5 font-medium text-slate-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.06)]">
                  {audienceMode === 'researcher' ? 'Ghi chú cơ chế' : 'Ý nghĩa thực tiễn'}
                </td>
                {comparedStudies.map((study) => (
                  <td
                    key={study.id}
                    className="py-2.5 px-3.5 text-slate-700 leading-relaxed border-r border-slate-200 last:border-r-0 align-top"
                  >
                    {audienceMode === 'researcher'
                      ? study.researcherNote
                      : study.everydayTakeaway}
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
