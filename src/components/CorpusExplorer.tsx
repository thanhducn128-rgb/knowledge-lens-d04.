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
  filter?: StudyFilter;
  filters?: StudyFilter;
  onFilterChange?: (next: StudyFilter) => void;
  onChangeFilter?: (next: StudyFilter) => void;
  studies?: NasaStudy[];
  filteredStudies?: NasaStudy[];
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
  comparisonIds?: string[];
  onToggleCompare?: (id: string) => void;
}

export const CorpusExplorer: React.FC<CorpusExplorerProps> = (props) => {
  const activeFilter: StudyFilter = props.filter ??
    props.filters ?? {
      organism: ORGANISM_OPTIONS[0]?.value || 'Mus musculus',
      tissue: 'ALL',
      condition: 'ALL',
      query: '',
    };

  const handleUpdateFilter = (next: StudyFilter) => {
    if (props.onFilterChange) props.onFilterChange(next);
    if (props.onChangeFilter) props.onChangeFilter(next);
  };

  const studyList: NasaStudy[] = Array.isArray(props.studies)
    ? props.studies
    : Array.isArray(props.filteredStudies)
      ? props.filteredStudies
      : NASA_STUDIES;

  const selectedId = props.selectedStudyId ?? studyList[0]?.id ?? '';
  const compareList = Array.isArray(props.comparisonIds) ? props.comparisonIds : [];

  const availableTissueOptions = useMemo(() => {
    const studiesForOrganism = NASA_STUDIES.filter(
      (s) => s.organism === activeFilter.organism
    );
    const validTissues = new Set(studiesForOrganism.map((s) => s.tissue));
    return TISSUE_OPTIONS.filter(
      (opt) => opt.value === 'ALL' || validTissues.has(opt.value)
    );
  }, [activeFilter.organism]);

  const handleOrganismChange = (newOrganism: string) => {
    const studiesForNewOrg = NASA_STUDIES.filter(
      (s) => s.organism === newOrganism
    );
    const validTissues = new Set(studiesForNewOrg.map((s) => s.tissue));
    const nextTissue =
      activeFilter.tissue === 'ALL' || validTissues.has(activeFilter.tissue)
        ? activeFilter.tissue
        : 'ALL';

    handleUpdateFilter({
      ...activeFilter,
      organism: newOrganism,
      tissue: nextTissue,
    });
  };

  return (
    <aside
      aria-label="Bộ lọc Kho Nghiên cứu"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4"
    >
      <div className="border-b border-slate-100 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            1. Corpus Explorer
          </h2>
          <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-full bg-slate-100 text-slate-700">
            {studyList.length} bài
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Chọn sinh vật, cơ quan và nghiên cứu để phân tích
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Sinh vật thí nghiệm
          </label>
          <select
            value={activeFilter.organism}
            onChange={(e) => handleOrganismChange(e.target.value)}
            className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600"
          >
            {ORGANISM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Cơ quan / Mô đích
          </label>
          <select
            value={activeFilter.tissue}
            onChange={(e) =>
              handleUpdateFilter({ ...activeFilter, tissue: e.target.value })
            }
            className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600"
          >
            {availableTissueOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Điều kiện so sánh
          </label>
          <select
            value={activeFilter.condition}
            onChange={(e) =>
              handleUpdateFilter({ ...activeFilter, condition: e.target.value })
            }
            className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600"
          >
            {CONDITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Tìm nhanh mã OSD / từ khóa
          </label>
          <input
            type="text"
            value={activeFilter.query ?? ''}
            onChange={(e) =>
              handleUpdateFilter({ ...activeFilter, query: e.target.value })
            }
            placeholder="Ví dụ: OSD-47, lipid, RR-1..."
            className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* Study List */}
      <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1 border-t border-slate-100 pt-3">
        {studyList.length === 0 ? (
          <div className="text-xs text-slate-500 text-center py-6">
            Không tìm thấy nghiên cứu phù hợp.
          </div>
        ) : (
          studyList.map((study) => {
            const isSelected = study.id === selectedId;
            const isCompared = compareList.includes(study.id);
            return (
              <div
                key={study.id}
                onClick={() => props.onSelectStudy?.(study.id)}
                className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/50 shadow-2xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {study.id}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                      {study.mission}
                    </span>
                  </div>
                  {props.onToggleCompare && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onToggleCompare?.(study.id);
                      }}
                      className={`px-2 py-0.5 text-[10px] font-medium rounded border transition-colors ${
                        isCompared
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {isCompared ? 'Đã đối chiếu' : '+ Đối chiếu'}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-700 font-medium line-clamp-2 mt-1">
                  {study.paperTitle}
                </p>
                <div className="flex items-center justify-between gap-2 mt-1.5 text-[10px] text-slate-500">
                  <span>{study.tissue.split(' (')[0]}</span>
                  <span
                    className={`font-mono ${
                      study.hasQuantData
                        ? 'text-teal-700 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {study.hasQuantData && study.fltChangePct !== null
                      ? `${study.fltChangePct > 0 ? '+' : ''}${study.fltChangePct}%`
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

export default CorpusExplorer;
