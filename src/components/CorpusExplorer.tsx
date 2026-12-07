import React, { useMemo } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import {
  AudienceMode,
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
  allStudies?: NasaStudy[];
  matchedStudies?: NasaStudy[];
  matchedCount?: number;
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
  comparedIds?: string[];
  onToggleCompare?: (id: string) => void;
  audienceMode?: AudienceMode;
  onReset?: () => void;
}

const DEFAULT_SAFE_FILTER: StudyFilter = {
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
  allStudies,
  matchedStudies,
  matchedCount,
  selectedStudyId,
  onSelectStudy,
  comparedIds = [],
  onToggleCompare,
  audienceMode = 'researcher',
  onReset,
}) => {
  const activeFilter = filter ?? filters ?? DEFAULT_SAFE_FILTER;
  const emitFilterChange = onFilterChange ?? onChangeFilter ?? (() => {});

  const sourceStudies = useMemo(() => {
    if (Array.isArray(allStudies) && allStudies.length > 0) return allStudies;
    if (Array.isArray(NASA_STUDIES) && NASA_STUDIES.length > 0) return NASA_STUDIES;
    if (Array.isArray(studies) && studies.length > 0) return studies;
    return [];
  }, [allStudies, studies]);

  const organismChoices = useMemo(() => {
    const raw = Array.isArray(ORGANISM_OPTIONS) ? ORGANISM_OPTIONS : [];
    const filtered = raw.filter((o) => o && o.value !== 'ALL');
    if (filtered.length > 0) return filtered;
    const uniqueOrgs = Array.from(new Set(sourceStudies.map((s) => s.organism).filter(Boolean)));
    return uniqueOrgs.map((org) => {
      const found = sourceStudies.find((s) => s.organism === org);
      return { value: org, label: found?.organismLabel || org };
    });
  }, [sourceStudies]);

  const tissueChoices = useMemo(() => {
    const studiesForOrganism = sourceStudies.filter(
      (s) => !activeFilter.organism || activeFilter.organism === 'ALL' || s.organism === activeFilter.organism
    );
    const dynamicTissues = Array.from(
      new Set(studiesForOrganism.map((s) => s.tissue).filter(Boolean))
    );

    if (dynamicTissues.length > 0) {
      return [
        { value: 'ALL', label: 'Tất cả cơ quan' },
        ...dynamicTissues.map((t) => {
          const optMatch = (Array.isArray(TISSUE_OPTIONS) ? TISSUE_OPTIONS : []).find(
            (o) => o && o.value === t
          );
          return { value: t, label: optMatch?.label || t };
        }),
      ];
    }

    const fallbackRaw = Array.isArray(TISSUE_OPTIONS) ? TISSUE_OPTIONS : [];
    if (fallbackRaw.length > 0) {
      const hasAll = fallbackRaw.some((o) => o.value === 'ALL');
      return hasAll ? fallbackRaw : [{ value: 'ALL', label: 'Tất cả cơ quan' }, ...fallbackRaw];
    }

    return [{ value: 'ALL', label: 'Tất cả cơ quan' }];
  }, [sourceStudies, activeFilter.organism]);

  const conditionChoices = useMemo(() => {
    const studiesForOrgAndTissue = sourceStudies.filter((s) => {
      if (activeFilter.organism && activeFilter.organism !== 'ALL' && s.organism !== activeFilter.organism) {
        return false;
      }
      if (activeFilter.tissue && activeFilter.tissue !== 'ALL' && s.tissue !== activeFilter.tissue) {
        return false;
      }
      return true;
    });

    const dynamicConditions = Array.from(
      new Set(studiesForOrgAndTissue.map((s) => s.condition).filter(Boolean))
    );

    if (dynamicConditions.length > 0) {
      return [
        { value: 'ALL', label: 'Tất cả điều kiện' },
        ...dynamicConditions.map((c) => {
          const optMatch = (Array.isArray(CONDITION_OPTIONS) ? CONDITION_OPTIONS : []).find(
            (o) => o && o.value === c
          );
          return { value: c, label: optMatch?.label || c };
        }),
      ];
    }

    const fallbackRaw = Array.isArray(CONDITION_OPTIONS) ? CONDITION_OPTIONS : [];
    if (fallbackRaw.length > 0) {
      const hasAll = fallbackRaw.some((o) => o.value === 'ALL');
      return hasAll ? fallbackRaw : [{ value: 'ALL', label: 'Tất cả điều kiện' }, ...fallbackRaw];
    }

    return [{ value: 'ALL', label: 'Tất cả điều kiện' }];
  }, [sourceStudies, activeFilter.organism, activeFilter.tissue]);

  const displayedStudies = useMemo(() => {
    if (Array.isArray(matchedStudies)) return matchedStudies;
    if (Array.isArray(studies)) return studies;
    const q = (activeFilter.query ?? '').trim().toLowerCase();
    return sourceStudies.filter((study) => {
      if (activeFilter.organism && activeFilter.organism !== 'ALL' && study.organism !== activeFilter.organism) {
        return false;
      }
      if (activeFilter.tissue && activeFilter.tissue !== 'ALL' && study.tissue !== activeFilter.tissue) {
        return false;
      }
      if (activeFilter.condition && activeFilter.condition !== 'ALL' && study.condition !== activeFilter.condition) {
        return false;
      }
      if (q) {
        const hay = [
          study.id,
          study.mission,
          study.organism,
          study.tissue,
          study.paperTitle,
          study.resultSummary,
          ...(study.assays || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matchedStudies, studies, sourceStudies, activeFilter]);

  const totalBadgeCount = typeof matchedCount === 'number' ? matchedCount : displayedStudies.length;

  const handleOrganismSelect = (nextOrganism: string) => {
    emitFilterChange({
      ...activeFilter,
      organism: nextOrganism,
      tissue: 'ALL',
      condition: 'ALL',
    });
  };

  const handleTissueSelect = (nextTissue: string) => {
    emitFilterChange({
      ...activeFilter,
      tissue: nextTissue,
      condition: 'ALL',
    });
  };

  const handleConditionSelect = (nextCondition: string) => {
    emitFilterChange({
      ...activeFilter,
      condition: nextCondition,
    });
  };

  const handleResetClick = () => {
    if (onReset) {
      onReset();
    } else {
      emitFilterChange(DEFAULT_SAFE_FILTER);
    }
  };

  return (
    <section
      aria-label="Corpus Explorer"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 leading-snug">
            1. Corpus Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {audienceMode === 'general'
              ? 'Chọn sinh vật, cơ quan và nghiên cứu để tra cứu'
              : 'Chọn sinh vật, cơ quan và nghiên cứu để phân tích'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            data-testid="matched-dataset-count"
            className="px-2.5 py-1 text-xs font-mono font-bold tabular-nums text-teal-800 bg-teal-50 border border-teal-200 rounded-full whitespace-nowrap"
          >
            {totalBadgeCount} bài
          </span>
          <button
            type="button"
            onClick={handleResetClick}
            title="Đặt lại bộ lọc mặc định"
            aria-label="Đặt lại bộ lọc mặc định"
            className="p-1.5 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <label
            htmlFor="filter-organism"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Sinh vật thí nghiệm
          </label>
          <select
            id="filter-organism"
            value={activeFilter.organism || (organismChoices[0]?.value ?? 'Mus musculus')}
            onChange={(e) => handleOrganismSelect(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          >
            {organismChoices.map((opt) => (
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
            value={
              tissueChoices.some((t) => t.value === activeFilter.tissue)
                ? activeFilter.tissue
                : 'ALL'
            }
            onChange={(e) => handleTissueSelect(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          >
            {tissueChoices.map((opt) => (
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
            value={
              conditionChoices.some((c) => c.value === activeFilter.condition)
                ? activeFilter.condition
                : 'ALL'
            }
            onChange={(e) => handleConditionSelect(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          >
            {conditionChoices.map((opt) => (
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
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="filter-query"
              type="text"
              value={activeFilter.query ?? ''}
              onChange={(e) =>
                emitFilterChange({ ...activeFilter, query: e.target.value })
              }
              placeholder="Ví dụ: OSD-47, lipid, RR-1..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>
        </div>
      </div>

      {displayedStudies.length === 0 ? (
        <div className="py-6 px-3 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/70">
          <p className="text-xs text-slate-500">
            Không tìm thấy nghiên cứu khớp bộ lọc.
          </p>
        </div>
      ) : (
        onSelectStudy && (
          <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1 pt-1 border-t border-slate-100">
            {displayedStudies.map((study) => {
              const isSelected = study.id === selectedStudyId;
              const isCompared = comparedIds.includes(study.id);
              return (
                <div
                  key={study.id}
                  onClick={() => onSelectStudy(study.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStudy(study.id);
                    }
                  }}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-500'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {study.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-slate-500">
                        {study.mission}
                      </span>
                      {onToggleCompare && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleCompare(study.id);
                          }}
                          className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border transition-colors ${
                            isCompared
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {isCompared ? '✓ Đang so' : '+ Đối chiếu'}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-1">
                    {study.tissue} · {study.durationDays}
                  </p>
                </div>
              );
            })}
          </div>
        )
      )}
    </section>
  );
};
