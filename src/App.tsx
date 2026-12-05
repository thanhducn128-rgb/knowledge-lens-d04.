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
import { AiAssistant } from './components/AiAssistant';
import { DynamicImpactSection } from './components/DynamicImpactSection';

interface ErrorBoundaryProps {
  title: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class SafeComponentBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị giao diện' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.title}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs text-amber-900">
          <div className="font-bold">Thành phần "{this.props.title}" gặp sự cố tải dữ liệu:</div>
          <div className="font-mono mt-1">{this.state.message}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const defaultOrganism = ORGANISM_OPTIONS[0]?.value ?? 'Mus musculus';

  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [filter, setFilter] = useState<StudyFilter>({
    organism: defaultOrganism,
    tissue: 'ALL',
    condition: 'ALL',
    query: '',
  });

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, filter),
    [filter]
  );

  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparisonIds, setComparisonIds] = useState<string[]>(['OSD-47', 'OSD-48']);

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy: NasaStudy | undefined = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0],
    [filteredStudies, selectedStudyId]
  );

  const comparedStudies: NasaStudy[] = useMemo(() => {
    return comparisonIds
      .map((id) => NASA_STUDIES.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [comparisonIds]);

  const handleToggleComparison = (id: string) => {
    setComparisonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddManyComparison = (ids: string[]) => {
    setComparisonIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const handleClearComparison = () => {
    setComparisonIds([]);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#0B1E3B] text-white border-b border-slate-800 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center font-mono font-bold text-sm tracking-tight shadow-xs">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight">Knowledge Lens</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-teal-300 border border-slate-700">
                  NASA OSDR · Verified Corpus
                </span>
              </div>
              <p className="text-xs text-slate-300 hidden sm:block">
                Hệ thống Khám phá, Đối chiếu &amp; Truy vết Bằng chứng Sinh học Vũ trụ
              </p>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-5 text-xs text-slate-300">
            <a href="#distribution-section" className="hover:text-white transition-colors">
              Phân bố nhóm lọc
            </a>
            <a href="#evidence-map-section" className="hover:text-white transition-colors">
              Đồ thị &amp; Truy vết
            </a>
            <a href="#comparison-section" className="hover:text-white transition-colors">
              Đối chiếu ({comparisonIds.length})
            </a>
            <a href="#dynamic-impact" className="hover:text-white transition-colors">
              Biểu đồ động
            </a>
          </nav>

          <div className="flex items-center gap-1 p-1 bg-slate-800/90 rounded-lg border border-slate-700 text-xs">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                audienceMode === 'general'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Phổ thông
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('researcher')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                audienceMode === 'researcher'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      {/* Main 4-Row Dashboard Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* ROW 1: 1. Corpus Explorer (Left 3 cols) + Distribution Donut Charts (Right 9 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-3 flex flex-col">
            <SafeComponentBoundary title="1. Corpus Explorer">
              <CorpusExplorer
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={NASA_STUDIES}
                filter={filter}
                filters={filter}
                onFilterChange={setFilter}
                onChangeFilter={setFilter}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                comparisonIds={comparisonIds}
                onToggleComparison={handleToggleComparison}
                audienceMode={audienceMode}
              />
            </SafeComponentBoundary>
          </div>

          <div id="distribution-section" className="lg:col-span-9 flex flex-col">
            <SafeComponentBoundary title="Thống kê Phân bố Nhóm Nghiên cứu Đang Lọc">
              <DistributionChartsSection
                studies={filteredStudies}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
              />
            </SafeComponentBoundary>
          </div>
        </div>

        {/* ROW 2: 2. Evidence Map (Left 8 cols) + Evidence Trace (Right 4 cols) */}
        <div id="evidence-map-section" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <SafeComponentBoundary title="2. Đồ thị Bằng chứng">
              <EvidenceMap
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                filter={filter}
                filters={filter}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                audienceMode={audienceMode}
              />
            </SafeComponentBoundary>
          </div>

          <div className="lg:col-span-4 flex flex-col">
            <SafeComponentBoundary title="Truy vết Nghiên cứu gốc">
              <EvidenceTrace
                study={selectedStudy}
                selectedStudy={selectedStudy}
                isCompared={selectedStudy ? comparisonIds.includes(selectedStudy.id) : false}
                comparisonIds={comparisonIds}
                onToggleComparison={handleToggleComparison}
                audienceMode={audienceMode}
              />
            </SafeComponentBoundary>
          </div>
        </div>

        {/* ROW 3: 3. Multi-Study Comparison (Left 8 cols) + 4. AI Assistant (Right 4 cols) */}
        <div id="comparison-section" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <SafeComponentBoundary title="3. Bảng Đối chiếu Nghiên cứu">
              <EvidenceComparison
                studies={comparedStudies}
                comparedStudies={comparedStudies}
                allStudies={NASA_STUDIES}
                filteredStudies={filteredStudies}
                comparisonIds={comparisonIds}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                onToggleComparison={handleToggleComparison}
                onAddManyComparison={handleAddManyComparison}
                onClearComparison={handleClearComparison}
                audienceMode={audienceMode}
              />
            </SafeComponentBoundary>
          </div>

          <div className="lg:col-span-4 flex flex-col">
            <SafeComponentBoundary title="4. AI Research Assistant">
              <AiAssistant
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudy={selectedStudy}
                audienceMode={audienceMode}
              />
            </SafeComponentBoundary>
          </div>
        </div>

        {/* ROW 4: Dynamic Impact Chart synced with Compared Studies (Full Width) */}
        <SafeComponentBoundary title="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SafeComponentBoundary>
      </main>
    </div>
  );
}

export default App;
