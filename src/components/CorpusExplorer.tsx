import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import {
  AudienceMode,
  CONDITION_OPTIONS,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from '../data/nasaStudies';
import { StudyFilter } from '../utils/knowledgeEngine';

interface CorpusExplorerProps {
  filter: StudyFilter;
  onFilterChange: (next: StudyFilter) => void;
  matchedCount: number;
  audienceMode: AudienceMode;
  onReset: () => void;
}

const TOPIC_PRESETS: Array<{ label: string; filter: StudyFilter }> = [
  {
    label: 'Gan chuột (D04 Mặc định)',
    filter: { organism: 'Mus musculus', tissue: 'Liver (Gan)', condition: 'FLT vs GC', query: '' },
  },
  {
    label: 'Xương & Cơ bắp',
    filter: { organism: 'Mus musculus', tissue: 'Bone / Femur (Xương)', condition: 'ALL', query: '' },
  },
  {
    label: 'Phi hành gia (Tim mạch)',
    filter: {
      organism: 'Homo sapiens',
      tissue: 'Cardiovascular & Immune (Tim mạch & Miễn dịch)',
      condition: 'ALL',
      query: '',
    },
  },
  {
    label: 'Thực vật & Thủy canh',
    filter: {
      organism: 'Arabidopsis thaliana',
      tissue: 'Root & Leaf (Rễ & Lá thực vật)',
      condition: 'ALL',
      query: '',
    },
  },
  {
    label: 'Toàn bộ dữ liệu',
    filter: { organism: 'ALL', tissue: 'ALL', condition: 'ALL', query: '' },
  },
];

export const CorpusExplorer: React.FC<CorpusExplorerProps> = ({
  filter,
  onFilterChange,
  matchedCount,
  audienceMode,
  onReset,
}) => {
  return (
    <section
      aria-label="Corpus Explorer"
      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 leading-snug">
            1. Corpus Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {audienceMode === 'general'
              ? 'Chọn đối tượng quan tâm để tra cứu kết quả'
              : 'Bộ lọc đối tượng, mô & điều kiện thí nghiệm'}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          aria-label="Đặt lại bộ lọc mặc định"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Đặt lại
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <label
            htmlFor="filter-organism"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Sinh vật (Organism)
          </label>
          <select
            id="filter-organism"
            value={filter.organism}
            onChange={(e) => onFilterChange({ ...filter, organism: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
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
            Cơ quan / Mô (Tissue)
          </label>
          <select
            id="filter-tissue"
            value={filter.tissue}
            onChange={(e) => onFilterChange({ ...filter, tissue: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          >
            {TISSUE_OPTIONS.map((opt) => (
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
            Điều kiện (Condition)
          </label>
          <select
            id="filter-condition"
            value={filter.condition}
            onChange={(e) => onFilterChange({ ...filter, condition: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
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
            Từ khóa tra cứu
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="filter-query"
              type="text"
              value={filter.query ?? ''}
              onChange={(e) => onFilterChange({ ...filter, query: e.target.value })}
              placeholder="Tìm lipid, xương, OSD-48..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg">
          <span className="text-xs font-medium text-slate-600">Số nghiên cứu khớp</span>
          <span
            data-testid="matched-dataset-count"
            className="text-sm font-mono font-bold tabular-nums text-slate-900"
          >
            {matchedCount} Datasets
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-700 mb-2">
          Chủ đề gợi ý nhanh
        </p>
        <div className="flex flex-wrap gap-1.5">
          {TOPIC_PRESETS.map((preset) => {
            const isActive =
              filter.organism === preset.filter.organism &&
              filter.tissue === preset.filter.tissue &&
              filter.condition === preset.filter.condition &&
              (filter.query ?? '') === (preset.filter.query ?? '');
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onFilterChange(preset.filter)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
