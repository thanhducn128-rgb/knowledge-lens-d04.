import React from 'react';
import {
  CONDITION_OPTIONS,
  NasaStudy,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from '../data/nasaStudies';
import { StudyFilter } from '../utils/knowledgeEngine';

interface CorpusExplorerProps {
  studies: NasaStudy[];
  allStudies: NasaStudy[];
  filter?: StudyFilter;
  onFilterChange?: (next: StudyFilter) => void;
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
  // Hỗ trợ thêm cả các tên props dự phòng nếu App.tsx truyền tên khác
  filters?: StudyFilter;
  onFiltersChange?: (next: StudyFilter) => void;
}

const QUICK_TOPICS = [
  {
    label: 'Tất cả mô chuột',
    organism: 'Mus musculus',
    tissue: 'ALL',
    condition: 'FLT vs GC',
  },
  {
    label: 'Chuyển hóa gan chuột',
    organism: 'Mus musculus',
    tissue: 'Liver (Gan)',
    condition: 'FLT vs GC',
  },
  {
    label: 'Teo cơ xương chuột',
    organism: 'Mus musculus',
    tissue: 'Skeletal Muscle (Cơ xương)',
    condition: 'FLT vs GC',
  },
  {
    label: 'Phi hành gia (cfRNA)',
    organism: 'Homo sapiens',
    tissue: 'Cardiovascular & Immune (Tim mạch & Miễn dịch)',
    condition: 'FLT vs GC',
  },
  {
    label: 'Thực vật Arabidopsis',
    organism: 'Arabidopsis thaliana',
    tissue: 'Root & Leaf (Rễ & Lá thực vật)',
    condition: 'FLT vs GC',
  },
];

export const CorpusExplorer: React.FC<CorpusExplorerProps> = ({
  studies = [],
  allStudies = [],
  filter,
  onFilterChange,
  filters,
  onFiltersChange,
  selectedStudyId,
  onSelectStudy,
}) => {
  const safeFilter: StudyFilter = filter ??
    filters ?? {
      organism: ORGANISM_OPTIONS[0]?.value ?? 'Mus musculus',
      tissue: 'ALL',
      condition: 'ALL',
      query: '',
    };

  const handleFilterUpdate = (next: StudyFilter) => {
    if (onFilterChange) onFilterChange(next);
    if (onFiltersChange) onFiltersChange(next);
  };

  // Chỉ giữ lại các cơ quan có dữ liệu thuộc sinh vật đang chọn (cùng tùy chọn ALL)
  const availableTissues = React.useMemo(() => {
    const orgStudies = allStudies.filter((s) => s.organism === safeFilter.organism);
    const validSet = new Set(orgStudies.map((s) => s.tissue));
    return TISSUE_OPTIONS.filter(
      (opt) => opt.value === 'ALL' || validSet.has(opt.value)
    );
  }, [allStudies, safeFilter.organism]);

  return (
    <aside
      aria-label="Corpus Explorer"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">1. Corpus Explorer</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Bộ lọc tổ hợp sinh vật &amp; mô nghiên cứu
          </p>
        </div>
        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200 tabular-nums">
          {studies.length}/{allStudies.length}
        </span>
      </div>

      {/* Bộ lọc chọn nhanh theo chủ đề */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Chủ đề nghiên cứu nhanh
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_TOPICS.map((topic) => {
            const isActive =
              safeFilter.organism === topic.organism &&
              safeFilter.tissue === topic.tissue;
            return (
              <button
                key={topic.label}
                type="button"
                onClick={() =>
                  handleFilterUpdate({
                    ...safeFilter,
                    organism: topic.organism,
                    tissue: topic.tissue,
                    condition: topic.condition,
                  })
                }
                className={`text-xs px-2.5 py-1 rounded-md border transition-colors text-left ${
                  isActive
                    ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Các ô chọn lọc */}
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-slate-700">
            Sinh vật mô hình (Organism)
          </span>
          <select
            value={safeFilter.organism}
            onChange={(e) => {
              const nextOrg = e.target.value;
              handleFilterUpdate({
                ...safeFilter,
                organism: nextOrg,
                tissue: 'ALL',
              });
            }}
            className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:outline-hidden focus:border-teal-600"
          >
            {ORGANISM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-slate-700">
            Cơ quan / Mô (Tissue)
          </span>
          <select
            value={safeFilter.tissue}
            onChange={(e) =>
              handleFilterUpdate({ ...safeFilter, tissue: e.target.value })
            }
            className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:outline-hidden focus:border-teal-600"
          >
            {availableTissues.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-slate-700">
            Điều kiện thử nghiệm
          </span>
          <select
            value={safeFilter.condition}
            onChange={(e) =>
              handleFilterUpdate({ ...safeFilter, condition: e.target.value })
            }
            className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:outline-hidden focus:border-teal-600"
          >
            {CONDITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-slate-700">
            Tìm mã OSD, sứ mệnh hoặc từ khóa
          </span>
          <input
            type="text"
            value={safeFilter.query ?? ''}
            onChange={(e) =>
              handleFilterUpdate({ ...safeFilter, query: e.target.value })
            }
            placeholder="Ví dụ: OSD-47, lipid, RR-1..."
            className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600"
          />
        </label>
      </div>

      {/* Danh sách các bộ dữ liệu khớp bộ lọc */}
      <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">
            Bộ dữ liệu khớp ({studies.length})
          </span>
          {safeFilter.query && (
            <button
              type="button"
              onClick={() => handleFilterUpdate({ ...safeFilter, query: '' })}
              className="text-[11px] text-teal-700 hover:underline"
            >
              Xóa tìm kiếm
            </button>
          )}
        </div>

        <div className="max-h-[300px] overflow-y-auto flex flex-col gap-1.5 pr-1">
          {studies.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Không tìm thấy nghiên cứu khớp bộ lọc.
            </p>
          ) : (
            studies.map((s) => {
              const isSelected = s.id === selectedStudyId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectStudy(s.id)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-600'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {s.id}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        s.hasQuantData
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.hasQuantData ? 'Đủ số liệu' : 'Thiếu %'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 truncate mt-0.5">
                    {s.mission} · {s.tissue.split(' (')[0]}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
