import React from 'react';
import { Check, Database, ExternalLink, FileText, Plus } from 'lucide-react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';

interface EvidenceTraceProps {
  study: NasaStudy | undefined;
  audienceMode: AudienceMode;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
}

export const EvidenceTrace: React.FC<EvidenceTraceProps> = ({
  study,
  audienceMode,
  isCompared,
  onToggleCompare,
}) => {
  if (!study) {
    return (
      <section
        aria-label="Evidence Trace"
        className="bg-white border border-slate-200 rounded-xl p-4"
      >
        <h2 className="text-base font-bold text-slate-900">Nghiên cứu gốc</h2>
        <p className="text-xs text-slate-500 mt-2">
          Chọn một nghiên cứu từ Đồ thị nghiên cứu để xem căn cứ bài báo gốc.
        </p>
      </section>
    );
  }

  const hasExternalPaper =
    Boolean(study.doiUrl) &&
    study.doiUrl !== study.osdrUrl &&
    study.doiUrl !== 'Chưa xác minh';

  return (
    <section
      aria-label="Evidence Trace"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 leading-snug">
            Nghiên cứu gốc
          </h2>
          <p className="text-[11px] font-mono font-semibold text-teal-800 mt-0.5">
            Truy vết {study.id} · {study.gldsId} · {study.mission}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleCompare(study.id)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
            isCompared
              ? 'bg-teal-50 text-teal-800 border-teal-300'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          {isCompared ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Đang đối chiếu
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Thêm đối chiếu
            </>
          )}
        </button>
      </div>

      <dl className="text-xs space-y-2 border-t border-slate-100 pt-2.5">
        <div className="flex flex-col gap-0.5">
          <dt className="font-semibold text-slate-600">Bài báo:</dt>
          <dd className="text-slate-900 leading-snug">
            {study.journal} — {study.paperTitle}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="font-semibold text-slate-600 shrink-0">DOI:</dt>
          <dd className="font-mono text-slate-800 truncate">{study.doi}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="font-semibold text-slate-600 shrink-0">Mức sẵn có:</dt>
          <dd className="text-teal-800 font-medium text-right">{study.availabilityLevel}</dd>
        </div>
      </dl>

      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed">
        <p className="font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
          {audienceMode === 'general'
            ? 'Ý nghĩa ứng dụng cuộc sống'
            : 'Cơ chế & ghi chú nghiên cứu'}
        </p>
        <p className="text-slate-700">
          {audienceMode === 'general' ? study.everydayTakeaway : study.researcherNote}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
        <a
          href={study.osdrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
        >
          <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>NASA OSDR</span>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
        </a>

        <a
          href={hasExternalPaper ? study.doiUrl : study.osdrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
        >
          <span>{hasExternalPaper ? 'Bài báo gốc' : 'Dữ liệu OSDR'}</span>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};
