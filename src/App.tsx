import React, { Component, ErrorInfo, ReactNode, useEffect, useMemo, useState } from 'react';
import {
  AudienceMode,
  NASA_STUDIES,
  NasaStudy,
  ORGANISM_OPTIONS,
} from './data/nasaStudies';
import { filterStudies, StudyFilter } from './utils/knowledgeEngine';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceTrace } from './components/EvidenceTrace';
import { EvidenceComparison } from './components/EvidenceComparison';
import { DynamicImpactSection } from './components/DynamicImpactSection';
import { AiResearchAssistant } from './components/AiResearchAssistant';

interface ErrorBoundaryProps {
  name: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class SectionErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Lỗi hiển thị' };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Lỗi tại ${this.props.name}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-xs text-amber-900">
          Thành phần "{this.props.name}" gặp sự cố: {this.state.errorMessage}
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const defaultOrganism = ORGANISM_OPTIONS[0]?.value || 'Mus musculus';

  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [filter, setFilter] = useState<StudyFilter>({
    organism: defaultOrganism,
    tissue: 'ALL',
    condition: 'ALL',
    query: '',
  });

  const handleFilterChange = (updater: StudyFilter | ((prev: StudyFilter) => StudyFilter)) => {
    setFilter((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      // Nếu đổi sang sinh vật khác, tự động đưa Cơ quan về 'ALL' để tránh kẹt bộ lọc rỗng
      if (next.organism !== prev.organism && next.tissue === prev.tissue) {
        return { ...next, tissue: 'ALL' };
      }
      return next;
    });
  };

  const filteredStudies = useMemo(() => {
    return filterStudies(NASA_STUDIES, filter);
  }, [filter]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparedIds, setComparedIds] = useState<string[]>(['OSD-47', 'OSD-48', 'OSD-137']);

  // Khi lọc sang sinh vật/nhóm mới, tự động chọn bài đầu tiên nếu bài cũ không nằm trong nhóm mới
  useEffect(() => {
    if (filteredStudies.length > 0) {
      const exists = filteredStudies.some((s) => s.id === selectedStudyId);
      if (!exists) {
        setSelectedStudyId(filteredStudies[0].id);
      }
      // Đồng bộ danh sách đối chiếu mặc định sang nhóm lọc mới nếu không có bài nào thuộc nhóm mới
      const validCompared = comparedIds.filter((id) =>
        filteredStudies.some((s) => s.id === id)
      );
      if (validCompared.length === 0) {
        setComparedIds(filteredStudies.slice(0, 3).map((s) => s.id));
      } else if (validCompared.length !== comparedIds.length) {
        setComparedIds(validCompared);
      }
    }
  }, [filteredStudies]);

  const selectedStudy: NasaStudy | undefined = useMemo(() => {
    return (
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0]
    );
  }, [filteredStudies, selectedStudyId]);

  const comparedStudies: NasaStudy[] = useMemo(() => {
    return comparedIds
      .map((id) => filteredStudies.find((s) => s.id === id) ?? NASA_STUDIES.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [comparedIds, filteredStudies]);

  const handleAddCompare = (id: string) => {
    setComparedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRemoveCompare = (id: string) => {
    setComparedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddAllFiltered = () => {
    setComparedIds((prev) => {
      const next = [...prev];
      for (const s of filteredStudies) {
        if (!next.includes(s.id)) next.push(s.id);
      }
      return next;
    });
  };

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-[#0B1E3B] text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/40 flex items-center justify-center font-mono font-bold text-teal-300 text-sm">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight">Knowledge Lens</h1>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30">
                  NASA OSDR Corpus
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Tổng hợp tri thức sinh học không gian &amp; truy vết bằng chứng thực nghiệm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900/80 p-1 rounded-lg border border-slate-700 flex items-center text-xs">
              <button
                type="button"
                onClick={() => setAudienceMode('general')}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  audienceMode === 'general'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Người dùng phổ thông
              </button>
              <button
                type="button"
                onClick={() => setAudienceMode('researcher')}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  audienceMode === 'researcher'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Nhà nghiên cứu
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5 flex-1">
        {/* HÀNG 1: Corpus Explorer (Trái) + Thống kê phân bố 4 biểu đồ Donut (Phải) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-3 flex flex-col">
            <SectionErrorBoundary name="1. Corpus Explorer">
              <CorpusExplorer
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={NASA_STUDIES}
                filter={filter}
                filters={filter}
                onFilterChange={handleFilterChange}
                onChangeFilter={handleFilterChange}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
                onAddCompare={handleAddCompare}
              />
            </SectionErrorBoundary>
          </div>

          <div className="lg:col-span-9 flex flex-col">
            <SectionErrorBoundary name="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* HÀNG 2 & 3: Cột trái (Đồ thị nghiên cứu + Đối chiếu nghiên cứu) | Cột phải (Nghiên cứu gốc + AI Assistant) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Cột trái 8 phần */}
          <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
            <SectionErrorBoundary name="2. Đồ thị Bằng chứng">
              <EvidenceMap
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                filter={filter}
                filters={filter}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                audienceMode={audienceMode}
              />
            </SectionErrorBoundary>

            <SectionErrorBoundary name="3. Bảng Đối chiếu Nghiên cứu">
              <EvidenceComparison
                availableStudies={filteredStudies}
                studies={filteredStudies}
                comparedStudies={comparedStudies}
                selectedStudies={comparedStudies}
                comparedIds={comparedIds}
                onAddStudy={handleAddCompare}
                onAddCompare={handleAddCompare}
                onRemoveStudy={handleRemoveCompare}
                onRemoveCompare={handleRemoveCompare}
                onAddAll={handleAddAllFiltered}
                onClearAll={handleClearCompare}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                audienceMode={audienceMode}
              />
            </SectionErrorBoundary>
          </div>

          {/* Cột phải 4 phần */}
          <div className="lg:col-span-4 flex flex-col gap-5 min-w-0">
            <SectionErrorBoundary name="Truy vết Nghiên cứu gốc">
              <EvidenceTrace
                study={selectedStudy}
                selectedStudy={selectedStudy}
                audienceMode={audienceMode}
                isCompared={Boolean(selectedStudy && comparedIds.includes(selectedStudy.id))}
                onToggleCompare={handleToggleCompare}
                onAddCompare={handleAddCompare}
              />
            </SectionErrorBoundary>

            <SectionErrorBoundary name="4. AI Research Assistant">
              <AiResearchAssistant
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudy={selectedStudy}
                audienceMode={audienceMode}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* HÀNG 4: Biểu đồ Động (Chỉ vẽ các bài đang chọn trong Bảng Đối chiếu & có đủ số liệu %) */}
        <SectionErrorBoundary name="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SectionErrorBoundary>
      </main>

      {/* Chân trang */}
      <footer className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8 pt-2 text-center">
        <p className="text-xs font-medium text-slate-400">
          Nhóm 7 - SAE1 - K71
        </p>
      </footer>
    </div>
  );
}

export default App;
