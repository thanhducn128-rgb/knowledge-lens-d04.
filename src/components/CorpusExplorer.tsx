import React, { useMemo } from 'react';
import {
  CONDITION_OPTIONS,
  NasaStudy,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from '../data/nasaStudies';
import { StudyFilter } from '../utils/knowledgeEngine';

interface CorpusExplorerProps {
  filter?: StudyFilter;
  filters?: StudyFilter;
  onFilterChange?: (next: StudyFilter) => void;
  onChangeFilter?: (next: StudyFilter) => void;
  studies?: NasaStudy[];
  filteredStudies?: NasaStudy[];
  allStudies?: NasaStudy[];
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
  comparedIds?: string[];
  onToggleCompare?: (id: string) => void;
  onAddCompare?: (id: string) => void;
}

const DEFAULT_FILTER: StudyFilter = {
  organism: 'Mus musculus',
  tissue: 'ALL',
  condition: 'ALL',
  query: '',
};

export const CorpusExplorer: React.FC<CorpusExplorerProps> = ({
  filter,
  filters,
  onFilterChange,
  onChangeFilter,
  studies,
  filteredStudies,
  allStudies,
  selectedStudyId,
  onSelectStudy,
  comparedIds = [],
  onToggleCompare,
  onAddCompare,
}) => {
  const activeFilter: StudyFilter = filter ?? filters ?? DEFAULT_FILTER;
  const list: NasaStudy[] = filteredStudies ?? studies ?? [];
  const corpusBase: NasaStudy[] = allStudies ?? list;

  const emitFilterChange = (next: StudyFilter) => {
    if (onFilterChange) onFilterChange(next);
    if (onChangeFilter) onChangeFilter(next);
  };

  // Lọc danh sách Cơ quan / Mô đích phù hợp với Sinh vật đang chọn
  const availableTissueOptions = useMemo(() => {
    if (!corpusBase.length) return TISSUE_OPTIONS;
    const validTissues = new Set(
      corpusBase
        .filter((s) => s.organism === activeFilter.organism)
        .map((s) => s.tissue)
    );
    if (validTissues.size === 0) return TISSUE_OPTIONS;
    return TISSUE_OPTIONS.filter(
      (opt) => opt.value === 'ALL' || validTissues.has(opt.value)
    );
  }, [corpusBase, activeFilter.organism]);

  const handleOrganismChange = (newOrganism: string) => {
    // Khi đổi sinh vật, đặt lại cơ quan về 'ALL' để tránh kẹt bộ lọc chéo (ví dụ Chuột -> Gan nhưng Thực vật không có Gan)
    emitFilterChange({
      ...activeFilter,
      organism: newOrganism,
      tissue: 'ALL',
    });
  };

  const handleTissueChange = (newTissue: string) => {
    emitFilterChange({
      ...activeFilter,
      tissue: newTissue,
    });
  };

  const handleConditionChange = (newCondition: string) => {
    emitFilterChange({
      ...activeFilter,
      condition: newCondition,
    });
  };

  const handleQueryChange = (newQuery: string) => {
    emitFilterChange({
      ...activeFilter,
      query: newQuery,
    });
  };

  const handleCompareClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (onToggleCompare) {
      onToggleCompare(id);
    } else if (onAddCompare) {
      onAddCompare(id);
    }
  };

  return (
    <aside
      aria-label="1. Corpus Explorer"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5 h-full"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">1. Corpus Explorer</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn sinh vật, cơ quan và nghiên cứu để phân tích
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-mono text-xs font-semibold shrink-0">
          {list.length} bài
        </span>
      </div>

      {/* Bộ lọc chọn trực tiếp */}
      <div className="flex flex-col gap-2.5">
        <div>
          <label
            htmlFor="filter-organism"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Sinh vật thí nghiệm
          </label>
          <select
            id="filter-organism"
            value={activeFilter.organism}
            onChange={(e) => handleOrganismChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            {ORGANISM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-tissue"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Cơ quan / Mô đích
          </label>
          <select
            id="filter-tissue"
            value={activeFilter.tissue}
            onChange={(e) => handleTissueChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            {availableTissueOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-condition"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Điều kiện so sánh
          </label>
          <select
            id="filter-condition"
            value={activeFilter.condition}
            onChange={(e) => handleConditionChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            {CONDITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-query"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Tìm nhanh mã OSD / từ khóa
          </label>
          <input
            id="filter-query"
            type="text"
            value={activeFilter.query ?? ''}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Ví dụ: OSD-47, lipid, RR-1..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </div>

      {/* Danh sách bài nghiên cứu đã lọc */}
      <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1 pt-1 border-t border-slate-100">
        {list.length === 0 ? (
          <div className="text-center py-6 px-3 text-xs text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            Không tìm thấy nghiên cứu khớp từ khóa.
            <button
              type="button"
              onClick={() =>
                emitFilterChange({
                  organism: activeFilter.organism,
                  tissue: 'ALL',
                  condition: 'ALL',
                  query: '',
                })
              }
              className="mt-2 block mx-auto text-teal-700 font-semibold hover:underline"
            >
              Đặt lại bộ lọc cơ quan & từ khóa
            </button>
          </div>
        ) : (
          list.map((study) => {
            const isSelected = study.id === selectedStudyId;
            const isCompared = comparedIds.includes(study.id);

            return (
              <div
                key={study.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectStudy && onSelectStudy(study.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStudy && onSelectStudy(study.id);
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/50 ring-1 ring-teal-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-900 shrink-0">
                      {study.id}
                    </span>
                    <span className="text-[11px] text-slate-500 truncate">
                      {study.mission}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleCompareClick(e, study.id)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors shrink-0 ${
                      isCompared
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-teal-600 hover:text-teal-800'
                    }`}
                  >
                    {isCompared ? '✓ Đang đối chiếu' : '+ Đối chiếu'}
                  </button>
                </div>

                <p className="text-xs text-slate-700 font-medium line-clamp-2 mt-1 leading-snug">
                  {study.paperTitle}
                </p>

                <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px]">
                  <span className="text-slate-500 truncate">
                    {study.tissue.split(' (')[0]}
                  </span>
                  <span
                    className={`font-mono font-semibold shrink-0 ${
                      study.hasQuantData && study.fltChangePct !== null
                        ? 'text-amber-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {study.hasQuantData && study.fltChangePct !== null
                      ? `${study.fltChangePct > 0 ? '+' : ''}${study.fltChangePct}% (${study.pValueLabel.split(' ')[0]} ${study.pValueLabel.split(' ')[1]} ${study.pValueLabel.split(' ')[2]})`
                      : 'Dữ liệu không đủ'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
