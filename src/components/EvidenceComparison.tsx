import React, { useState } from 'react';
import { NasaStudy } from '../data/nasaStudies';

interface EvidenceComparisonProps {
  studies: NasaStudy[];
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
  onAddAllFiltered: () => void;
  onClearAllPins: () => void;
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
}

export const EvidenceComparison: React.FC<EvidenceComparisonProps> = ({
  studies,
  pinnedIds,
  onTogglePin,
  onAddAllFiltered,
  onClearAllPins,
  selectedStudyId,
  onSelectStudy,
}) => {
  const [candidateId, setCandidateId] = useState<string>('');

  const pinnedStudies = pinnedIds
    .map((id) => studies.find((s) => s.id === id))
    .filter((s): s is NasaStudy => Boolean(s));

  const availableToAdd = studies.filter((s) => !pinnedIds.includes(s.id));

  const activeCandidateId =
    candidateId && availableToAdd.some((s) => s.id === candidateId)
      ? candidateId
      : (availableToAdd[0]?.id ?? '');

  const rows: {
    label: string;
    render: (s: NasaStudy) => React.ReactNode;
  }[] = [
    {
      label: 'Nhiệm vụ bay (Mission)',
      render: (s) => <span className="font-medium text-slate-900">{s.mission}</span>,
    },
    {
      label: 'Đối tượng / Chủng',
      render: (s) => (
        <div>
          <div className="font-medium text-slate-900">{s.strainOrModel}</div>
          <div className="text-[11px] text-slate-500">{s.organism}</div>
        </div>
      ),
    },
    {
      label: 'Cơ quan / Mô',
      render: (s) => <span className="text-slate-700">{s.tissue}</span>,
    },
    {
      label: 'Thời gian bay',
      render: (s) => (
        <span className="font-mono tabular-nums text-slate-800">{s.durationDays}</span>
      ),
    },
    {
      label: 'Phương pháp đo',
      render: (s) => (
        <div className="flex flex-wrap gap-1">
          {s.assays.map((a) => (
            <span
              key={a}
              className="px-1.5 py-0.5 text-[11px] rounded bg-slate-100 text-slate-700 border border-slate-200"
            >
              {a}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: 'Kết quả đo chính',
      render: (s) => (
        <div>
          <div className="font-semibold text-slate-900">{s.resultSummary}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{s.metricName}</div>
        </div>
      ),
    },
    {
      label: 'Đánh giá thống kê',
      render: (s) => {
        const badgeColor =
          s.consensusType === 'consensus'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : s.consensusType === 'protective'
              ? 'bg-teal-50 text-teal-800 border-teal-200'
              : s.consensusType === 'trend'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-slate-100 text-slate-600 border-slate-200';
        return (
          <span
            className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded-full border ${badgeColor}`}
          >
            {s.consensusLabel}
          </span>
        );
      },
    },
    {
      label: 'Biểu đồ định lượng (%)',
      render: (s) =>
        s.hasQuantData && s.fltChangePct !== null ? (
          <span className="font-mono text-xs font-semibold text-teal-800">
            Đủ dữ liệu ({s.fltChangePct > 0 ? '+' : ''}
            {s.fltChangePct}%)
          </span>
        ) : (
          <span className="text-[11px] text-slate-500 italic">
            Dữ liệu không đủ (ẩn trên biểu đồ)
          </span>
        ),
    },
    {
      label: 'Ghi chú chuyên sâu',
      render: (s) => <p className="text-slate-700 leading-relaxed">{s.researcherNote}</p>,
    },
  ];

  return (
    <section
      id="evidence-comparison"
      aria-label="Đối chiếu Nghiên cứu"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Đối chiếu Nghiên cứu ({pinnedStudies.length}/{studies.length} bộ dữ liệu đang chọn)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thêm không giới hạn các nghiên cứu để so sánh ngang (kéo thanh cuộn ngang bên dưới bảng) và đồng bộ trực tiếp lên Biểu đồ Động.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableToAdd.length > 0 && (
            <>
              <select
                aria-label="Chọn nghiên cứu thêm vào bảng đối chiếu"
                value={activeCandidateId}
                onChange={(e) => setCandidateId(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 max-w-[240px]"
              >
                {availableToAdd.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.mission} ({s.tissue.split(' (')[0]})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => activeCandidateId && onTogglePin(activeCandidateId)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                + Thêm vào đối chiếu
              </button>
              <button
                type="button"
                onClick={onAddAllFiltered}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-teal-700 text-teal-800 hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0"
              >
                + Thêm tất cả ({availableToAdd.length})
              </button>
            </>
          )}

          {pinnedStudies.length > 0 && (
            <button
              type="button"
              onClick={onClearAllPins}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Xóa hết
            </button>
          )}
        </div>
      </div>

      {pinnedStudies.length === 0 ? (
        <div className="py-10 px-4 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50 flex flex-col items-center gap-2">
          <p className="text-sm font-medium text-slate-700">
            Chưa có nghiên cứu nào trong bảng đối chiếu.
          </p>
          <p className="text-xs text-slate-500 max-w-md">
            Hãy chọn từng nghiên cứu ở danh sách phía trên hoặc bấm nút <strong>"+ Thêm tất cả"</strong> để đưa dữ liệu vào bảng so sánh và vẽ biểu đồ biến thiên.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-2xs">
          <table className="w-max min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-20 bg-slate-50 p-3 font-semibold text-slate-700 w-[165px] min-w-[165px] border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                  Tiêu chí đối chiếu
                </th>
                {pinnedStudies.map((s) => {
                  const isSelected = s.id === selectedStudyId;
                  return (
                    <th
                      key={s.id}
                      className={`p-3 min-w-[235px] max-w-[250px] border-r last:border-r-0 border-slate-200 align-top ${
                        isSelected ? 'bg-teal-50/70' : 'bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectStudy(s.id)}
                          className="font-mono text-sm font-bold text-teal-800 hover:underline"
                          title="Nhấp để xem chi tiết nghiên cứu này"
                        >
                          {s.id}
                        </button>
                        <button
                          type="button"
                          onClick={() => onTogglePin(s.id)}
                          className="text-[11px] font-normal px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-600 hover:text-rose-700 hover:border-rose-300 transition-colors"
                          title="Gỡ khỏi bảng đối chiếu"
                        >
                          Gỡ
                        </button>
                      </div>
                      <div className="text-[11px] font-normal text-slate-500 mt-0.5 line-clamp-1">
                        {s.journal}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/60">
                  <td className="sticky left-0 z-10 bg-white p-3 font-semibold text-slate-700 border-r border-slate-200 align-top shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                    {row.label}
                  </td>
                  {pinnedStudies.map((s) => (
                    <td
                      key={s.id}
                      className={`p-3 min-w-[235px] max-w-[250px] border-r last:border-r-0 border-slate-200 align-top ${
                        s.id === selectedStudyId ? 'bg-teal-50/25' : ''
                      }`}
                    >
                      {row.render(s)}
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
