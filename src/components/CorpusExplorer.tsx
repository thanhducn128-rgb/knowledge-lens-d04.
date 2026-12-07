import React, { useMemo } from "react";
import { Search, Check, Plus } from "lucide-react";

export interface FilterState {
  organism: string;
  tissue: string;
  condition: string;
  searchQuery: string;
}

interface CorpusExplorerProps {
  studies?: any[];
  allStudies?: any[];
  filteredStudies?: any[];
  selectedStudyId?: string;
  onSelectStudy?: (id: string) => void;
  filter?: FilterState;
  filters?: FilterState;
  onFilterChange?: (next: FilterState) => void;
  onChangeFilter?: (next: FilterState) => void;
  comparedIds?: string[];
  onToggleCompare?: (id: string) => void;
}

const ORGANISMS = [
  { value: "Mus musculus", label: "Mus musculus (Chuột)" },
  { value: "Homo sapiens", label: "Homo sapiens (Con người)" },
  { value: "Arabidopsis thaliana", label: "Arabidopsis thaliana (Thực vật)" },
];

export const CorpusExplorer: React.FC<CorpusExplorerProps> = (props) => {
  const safeFilter: FilterState = {
    organism: props.filter?.organism || props.filters?.organism || "Mus musculus",
    tissue: props.filter?.tissue || props.filters?.tissue || "ALL",
    condition: props.filter?.condition || props.filters?.condition || "ALL",
    searchQuery: props.filter?.searchQuery ?? props.filters?.searchQuery ?? "",
  };

  const emitFilterChange = (next: FilterState) => {
    if (typeof props.onFilterChange === "function") props.onFilterChange(next);
    if (typeof props.onChangeFilter === "function") props.onChangeFilter(next);
  };

  const sourceList = useMemo(() => {
    if (Array.isArray(props.allStudies) && props.allStudies.length > 0) return props.allStudies;
    if (Array.isArray(props.studies) && props.studies.length > 0) return props.studies;
    if (Array.isArray(props.filteredStudies)) return props.filteredStudies;
    return [];
  }, [props.allStudies, props.studies, props.filteredStudies]);

  const organismStudies = useMemo(() => {
    return sourceList.filter((s) => {
      const org = String(s?.organism || "");
      return org.toLowerCase().includes(safeFilter.organism.toLowerCase());
    });
  }, [sourceList, safeFilter.organism]);

  const availableTissues = useMemo(() => {
    const set = new Set<string>();
    organismStudies.forEach((s) => {
      if (s?.tissue) set.add(String(s.tissue));
    });
    return Array.from(set);
  }, [organismStudies]);

  const availableConditions = useMemo(() => {
    const set = new Set<string>();
    organismStudies.forEach((s) => {
      if (s?.condition) set.add(String(s.condition));
    });
    return Array.from(set);
  }, [organismStudies]);

  const displayedStudies = useMemo(() => {
    if (Array.isArray(props.filteredStudies)) return props.filteredStudies;
    return organismStudies.filter((s) => {
      if (safeFilter.tissue !== "ALL" && String(s?.tissue || "") !== safeFilter.tissue) return false;
      if (safeFilter.condition !== "ALL" && String(s?.condition || "") !== safeFilter.condition) return false;
      if (safeFilter.searchQuery.trim()) {
        const q = safeFilter.searchQuery.trim().toLowerCase();
        const hay = `${s?.id || ""} ${s?.title || ""} ${s?.mission || ""} ${s?.tissue || ""} ${s?.mechanism || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [props.filteredStudies, organismStudies, safeFilter]);

  const comparedSet = useMemo(() => new Set(props.comparedIds || []), [props.comparedIds]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 mb-1">
        <div>
          <h2 className="text-lg font-bold text-slate-900">1. Corpus Explorer</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn sinh vật, cơ quan và nghiên cứu để phân tích
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
          {displayedStudies.length} bài
        </span>
      </div>

      <div className="space-y-3 mt-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Sinh vật thí nghiệm
          </label>
          <select
            value={safeFilter.organism}
            onChange={(e) => {
              const nextOrg = e.target.value;
              emitFilterChange({
                organism: nextOrg,
                tissue: "ALL",
                condition: "ALL",
                searchQuery: "",
              });
            }}
            className="w-full rounded-xl border border-emerald-500/70 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {ORGANISMS.map((org) => (
              <option key={org.value} value={org.value}>
                {org.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Cơ quan / Mô đích
          </label>
          <select
            value={safeFilter.tissue}
            onChange={(e) => emitFilterChange({ ...safeFilter, tissue: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="ALL">Tất cả cơ quan</option>
            {availableTissues.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Điều kiện so sánh
          </label>
          <select
            value={safeFilter.condition}
            onChange={(e) => emitFilterChange({ ...safeFilter, condition: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="ALL">Tất cả điều kiện</option>
            {availableConditions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tìm nhanh mã OSD / từ khóa
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={safeFilter.searchQuery}
              onChange={(e) => emitFilterChange({ ...safeFilter, searchQuery: e.target.value })}
              placeholder="Ví dụ: OSD-47, lipid, RR-1..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 overflow-y-auto max-h-[340px] pr-1">
        {displayedStudies.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            Không tìm thấy nghiên cứu khớp bộ lọc.
          </div>
        ) : (
          displayedStudies.map((study: any) => {
            const id = String(study?.id || "");
            const isSelected = id === props.selectedStudyId;
            const isCompared = comparedSet.has(id);
            const hasNumeric =
              typeof study?.fltChangePct === "number" && !Number.isNaN(study.fltChangePct);

            return (
              <div
                key={id}
                onClick={() => props.onSelectStudy && props.onSelectStudy(id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50/40 shadow-xs"
                    : "border-slate-200/90 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
                      {id}
                    </span>
                    <span className="text-[11px] text-slate-500 truncate">
                      {study?.mission || ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (props.onToggleCompare) props.onToggleCompare(id);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition whitespace-nowrap ${
                      isCompared
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {isCompared ? (
                      <>
                        <Check className="w-3 h-3" /> Đang đối chiếu
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" /> Đối chiếu
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs font-medium text-slate-800 line-clamp-2 leading-snug mb-1.5">
                  {study?.title || ""}
                </p>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                  <span className="text-slate-500 truncate">{study?.tissue || ""}</span>
                  {hasNumeric ? (
                    <span className="font-semibold text-amber-700 whitespace-nowrap">
                      {study.fltChangePct > 0 ? `+${study.fltChangePct}%` : `${study.fltChangePct}%`}{" "}
                      {study?.pValue ? `(p = ${study.pValue})` : ""}
                    </span>
                  ) : (
                    <span className="text-slate-400 font-medium whitespace-nowrap">
                      Dữ liệu không đủ
                    </span>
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
