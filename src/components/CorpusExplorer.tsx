import React, { useMemo } from 'react';
import {
  CONDITION_OPTIONS,
  NASA_STUDIES,
  NasaStudy,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from '../data/nasaStudies';
import { StudyFilter } from '../utils/knowledgeEngine';

interface CorpusExplorerProps {
  studies?: NasaStudy[];
  filteredStudies?: NasaStudy[];
  allStudies?: NasaStudy[];
  filter?: StudyFilter;
  filters?: StudyFilter;
  onFilterChange?: (next: StudyFilter) => void;
  onChangeFilter?: (next: StudyFilter) => void;
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
  comparedIds?: string[];
  onToggleCompare?: (id: string) => void;
  onAddCompare?: (id: string) => void;
}

export const CorpusExplorer: React.FC<CorpusExplorerProps> = ({
  studies,
  filteredStudies,
  allStudies = NASA_STUDIES,
  filter,
  filters,
  onFilterChange,
  onChangeFilter,
  selectedStudyId,
  onSelectStudy,
  comparedIds = [],
  onToggleCompare,
  onAddCompare,
}) => {
  const activeFilter: StudyFilter = filter ??
    filters ?? {
      organism: ORGANISM_OPTIONS[0]?.value || 'Mus musculus',
      tissue: 'ALL',
      condition: 'ALL',
      query: '',
    };

  const displayStudies = filteredStudies ?? studies ?? [];

  const emitFilter = (next: StudyFilter) => {
    if (onFilterChange) onFilterChange(next);
    if (onChangeFilter) onChangeFilter(next);
  };

  // Lọc danh sách Cơ quan/Mô tương ứng với Sinh vật đang chọn
  const availableTissues = useMemo(() => {
    const orgStudies = allStudies.filter((s) => s.organism === activeFilter.organism);
    const validSet = new Set(orgStudies.map((s) => s.tissue));
    return TISSUE_OPTIONS.filter(
      (opt) => opt.value === 'ALL' || validSet.has(opt.value)
    );
  }, [allStudies, activeFilter.organism]);

  const handleOrganismChange = (newOrganism: string) => {
    emitFilter({
      ...activeFilter,
      organism: newOrganism,
      tissue: 'ALL',
    });
  };

  const handleTissueChange = (newTissue: string) => {
    emitFilter({
      ...activeFilter,
      tissue: newTissue,
    });
  };

  const handleConditionChange = (newCondition: string) => {
    emitFilter({
      ...activeFilter,
      condition: newCondition,
    });
  };

  const handleQueryChange = (newQuery: string) => {
    emitFilter({
      ...activeFilter,
      query: newQuery,
    });
  };

  return (
    <section
      aria-label="Corpus Explorer"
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
          {displayStudies.length} bài
        </span>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-col gap-2.5">
        <div>
          <label
            htmlFor="organism-select"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Sinh vật thí nghiệm
          </label>
          <select
            id="organism-select"
            value={activeFilter.organism}
            onChange={(e) => handleOrganismChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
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
            htmlFor="tissue-select"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Cơ quan / Mô đích
          </label>
          <select
            id="tissue-select"
            value={activeFilter.tissue}
            onChange={(e) => handleTissueChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
          >
            {availableTissues.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="condition-select"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Điều kiện so sánh
          </label>
          <select
            id="condition-select"
            value={activeFilter.condition}
            onChange={(e) => handleConditionChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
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
            htmlFor="study-search"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Tìm nhanh mã OSD / từ khóa
          </label>
          <input
            id="study-search"
            type="text"
            value={activeFilter.query ?? ''}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Ví dụ: OSD-47, lipid, RR-1..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Danh sách bài nghiên cứu */}
      <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
        {displayStudies.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
            Không tìm thấy nghiên cứu phù hợp.
          </div>
        ) : (
          displayStudies.map((study) => {
            const isSelected = study.id === selectedStudyId;
            const isCompared = comparedIds.includes(study.id);
            return (
              <div
                key={study.id}
                onClick={() => onSelectStudy?.(study.id)}
                className={`p-2.5 rounded-lg border transition-all cursor-pointer flex flex-col gap-1.5 ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono font-bold text-xs text-slate-900 shrink-0">
                      {study.id}
                    </span>
                    <span className="text-[11px] text-slate-500 truncate">
                      {study.mission}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onToggleCompare) {
                        onToggleCompare(study.id);
                      } else if (onAddCompare) {
                        onAddCompare(study.id);
                      }
                    }}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 transition-colors ${
                      isCompared
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isCompared ? '✓ Đang đối chiếu' : '+ Đối chiếu'}
                  </button>
                </div>

                <p className="text-xs font-medium text-slate-800 line-clamp-2 leading-snug">
                  {study.paperTitle}
                </p>

                <div className="flex items-center justify-between gap-2 text-[11px] pt-0.5">
                  <span className="text-slate-500 truncate">
                    {study.tissue.split(' (')[0]}
                  </span>
                  {study.hasQuantData && study.fltChangePct !== null ? (
                    <span className="font-mono font-semibold text-amber-700 shrink-0">
                      {study.fltChangePct > 0 ? '+' : ''}
                      {study.fltChangePct}% (p = {study.pValue})
                    </span>
                  ) : (
                    <span className="font-mono text-slate-400 shrink-0">
                      Dữ liệu không đủ
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default CorpusExplorer;
