import React, { useMemo } from 'react';
import {
  NASA_STUDIES,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
  CONDITION_OPTIONS,
  NasaStudy,
  FilterState,
} from '../data/nasaStudies';
import { Filter, Search, Check, Plus } from 'lucide-react';

interface CorpusExplorerProps {
  studies?: NasaStudy[];
  filteredStudies?: NasaStudy[];
  allStudies?: NasaStudy[];
  filter?: FilterState;
  filters?: FilterState;
  onFilterChange?: (updater: FilterState | ((prev: FilterState) => FilterState)) => void;
  onChangeFilter?: (updater: FilterState | ((prev: FilterState) => FilterState)) => void;
  selectedStudyId?: string;
  onSelectStudy?: (osdId: string) => void;
  comparedIds?: string[];
  onToggleCompare?: (osdId: string) => void;
  organismOptions?: Array<{ value: string; label: string }>;
  tissueOptions?: Array<{ value: string; label: string }>;
  conditionOptions?: Array<{ value: string; label: string }>;
}

export const CorpusExplorer: React.FC<CorpusExplorerProps> = (props) => {
  const safeAllStudies = useMemo(
    () =>
      Array.isArray(props.allStudies) && props.allStudies.length > 0
        ? props.allStudies
        : Array.isArray(NASA_STUDIES)
        ? NASA_STUDIES
        : [],
    [props.allStudies]
  );

  const safeOrganismOptions = useMemo(() => {
    const raw =
      Array.isArray(props.organismOptions) && props.organismOptions.length > 0
        ? props.organismOptions
        : Array.isArray(ORGANISM_OPTIONS) && ORGANISM_OPTIONS.length > 0
        ? ORGANISM_OPTIONS
        : [
            { value: 'Mus musculus', label: 'Mus musculus (Chuột)' },
            { value: 'Homo sapiens', label: 'Homo sapiens (Con người)' },
            { value: 'Arabidopsis thaliana', label: 'Arabidopsis thaliana (Thực vật)' },
          ];
    return raw.filter((o) => o && o.value !== 'ALL');
  }, [props.organismOptions]);

  const defaultOrganism = safeOrganismOptions[0]?.value || 'Mus musculus';

  const activeFilter: FilterState = useMemo(() => {
    const raw = props.filter || props.filters;
    return {
      organism: raw?.organism || defaultOrganism,
      tissue: raw?.tissue || 'ALL',
      condition: raw?.condition || 'ALL',
      search: raw?.search || '',
    };
  }, [props.filter, props.filters, defaultOrganism]);

  const emitFilterChange = (nextPartial: Partial<FilterState>) => {
    const nextState: FilterState = {
      ...activeFilter,
      ...nextPartial,
    };
    if (typeof props.onFilterChange === 'function') {
      props.onFilterChange(nextState);
    } else if (typeof props.onChangeFilter === 'function') {
      props.onChangeFilter(nextState);
    }
  };

  const displayStudies = useMemo(() => {
    if (Array.isArray(props.filteredStudies)) return props.filteredStudies;
    if (Array.isArray(props.studies)) return props.studies;
    return safeAllStudies.filter((s) => s.organism === activeFilter.organism);
  }, [props.filteredStudies, props.studies, safeAllStudies, activeFilter.organism]);

  const availableTissues = useMemo(() => {
    const baseTissues =
      Array.isArray(props.tissueOptions) && props.tissueOptions.length > 0
        ? props.tissueOptions
        : Array.isArray(TISSUE_OPTIONS)
        ? TISSUE_OPTIONS
        : [{ value: 'ALL', label: 'Tất cả cơ quan' }];

    const organismStudies = safeAllStudies.filter((s) => s.organism === activeFilter.organism);
    const validTissueSet = new Set(organismStudies.map((s) => s.tissue));

    return baseTissues.filter(
      (opt) => opt && (opt.value === 'ALL' || validTissueSet.has(opt.value))
    );
  }, [props.tissueOptions, safeAllStudies, activeFilter.organism]);

  const safeConditionOptions = useMemo(() => {
    return Array.isArray(props.conditionOptions) && props.conditionOptions.length > 0
      ? props.conditionOptions
      : Array.isArray(CONDITION_OPTIONS)
      ? CONDITION_OPTIONS
      : [{ value: 'ALL', label: 'Tất cả điều kiện' }];
  }, [props.conditionOptions]);

  const comparedSet = useMemo(() => new Set(props.comparedIds || []), [props.comparedIds]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-teal-600" />
            1. Corpus Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn sinh vật, cơ quan và nghiên cứu để phân tích
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold shrink-0">
          {displayStudies.length} bài
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Sinh vật thí nghiệm
          </label>
          <select
            value={activeFilter.organism}
            onChange={(e) =>
              emitFilterChange({
                organism: e.target.value,
                tissue: 'ALL',
              })
            }
            className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-600"
          >
            {safeOrganismOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Cơ quan / Mô đích
          </label>
          <select
            value={activeFilter.tissue}
            onChange={(e) => emitFilterChange({ tissue: e.target.value })}
            className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-600"
          >
            {availableTissues.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Điều kiện so sánh
          </label>
          <select
            value={activeFilter.condition}
            onChange={(e) => emitFilterChange({ condition: e.target.value })}
            className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-600"
          >
            {safeConditionOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tìm nhanh mã OSD / từ khóa
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={activeFilter.search}
              onChange={(e) => emitFilterChange({ search: e.target.value })}
              placeholder="Ví dụ: OSD-47, lipid, RR-1..."
              className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {displayStudies.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
            Không tìm thấy nghiên cứu phù hợp bộ lọc.
          </div>
        ) : (
          displayStudies.map((study) => {
            const isSelected = study.osdId === props.selectedStudyId;
            const isCompared = comparedSet.has(study.osdId);
            const hasQuant =
              typeof study.fltChangePct === 'number' && !Number.isNaN(study.fltChangePct);

            return (
              <div
                key={study.osdId}
                onClick={() => props.onSelectStudy && props.onSelectStudy(study.osdId)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-teal-50/70 border-teal-500 shadow-2xs'
                    : 'bg-white border-slate-200 hover:border-teal-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-bold text-xs text-slate-900 shrink-0">{study.osdId}</span>
                    <span className="text-[11px] text-slate-500 truncate">{study.mission}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (props.onToggleCompare) props.onToggleCompare(study.osdId);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors ${
                      isCompared
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 border border-slate-200'
                    }`}
                  >
                    {isCompared ? (
                      <>
                        <Check className="w-3 h-3" />
                        Đang đối chiếu
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        Đối chiếu
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-700 font-medium line-clamp-2 leading-snug mb-1.5">
                  {study.title}
                </p>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">{study.tissue}</span>
                  {hasQuant ? (
                    <span className="font-semibold text-amber-700">
                      {study.fltChangePct! > 0 ? `+${study.fltChangePct}%` : `${study.fltChangePct}%`}{' '}
                      {study.pValue ? `(p = ${study.pValue})` : ''}
                    </span>
                  ) : (
                    <span className="text-slate-400">Dữ liệu không đủ</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CorpusExplorer;
