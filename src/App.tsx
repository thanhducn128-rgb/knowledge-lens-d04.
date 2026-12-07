import React, { Component, ErrorInfo, ReactNode, useMemo, useState } from 'react';
import { BookOpen, Search, Users, Microscope } from 'lucide-react';
import { AiAssistant } from './components/AiAssistant';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { DynamicImpactSection } from './components/DynamicImpactSection';
import { EvidenceComparison } from './components/EvidenceComparison';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceTrace } from './components/EvidenceTrace';
import { AudienceMode, NASA_STUDIES } from './data/nasaStudies';
import { filterStudies, StudyFilter } from './utils/knowledgeEngine';

interface ErrorBoundaryProps {
  name: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class SafeSection extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị giao diện' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Lỗi tại ${this.props.name}:`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs">
          <strong>Thành phần "{this.props.name}" gặp sự cố:</strong> {this.state.message}
        </div>
      );
    }
    return this.props.children;
  }
}

const DEFAULT_FILTER: StudyFilter = {
  organism: 'Mus musculus',
  tissue: 'ALL',
  condition: 'ALL',
  query: '',
};

const DEFAULT_COMPARED_IDS = ['OSD-47', 'OSD-48', 'OSD-137'];

export default function App() {
  const [filter, setFilter] = useState<StudyFilter>(DEFAULT_FILTER);
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparedIds, setComparedIds] = useState<string[]>(DEFAULT_COMPARED_IDS);

  const safeFilter: StudyFilter = useMemo(
    () => ({
      organism: filter?.organism || 'Mus musculus',
      tissue: filter?.tissue || 'ALL',
      condition: filter?.condition || 'ALL',
      query: filter?.query ?? '',
    }),
    [filter]
  );

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, safeFilter),
    [safeFilter]
  );

  const activeStudy = useMemo(() => {
    const inFiltered = filteredStudies.find((s) => s.id === selectedStudyId);
    if (inFiltered) return inFiltered;
    return filteredStudies[0] ?? NASA_STUDIES[0];
  }, [filteredStudies, selectedStudyId]);

  const effectiveSelectedId = activeStudy?.id ?? '';

  const comparedStudiesForChart = useMemo(() => {
    return comparedIds
      .map((id) => filteredStudies.find((s) => s.id === id))
      .filter((s): s is (typeof NASA_STUDIES)[number] => Boolean(s));
  }, [comparedIds, filteredStudies]);

  const handleFilterChange = (nextFilter: StudyFilter) => {
    const normalized: StudyFilter = {
      organism:
        !nextFilter?.organism || nextFilter.organism === 'ALL'
          ? 'Mus musculus'
          : nextFilter.organism,
      tissue: nextFilter?.tissue || 'ALL',
      condition: nextFilter?.condition || 'ALL',
      query: nextFilter?.query ?? '',
    };
    setFilter(normalized);
    const nextMatched = filterStudies(NASA_STUDIES, normalized);
    if (nextMatched.length > 0 && !nextMatched.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(nextMatched[0].id);
    }
    setComparedIds(nextMatched.slice(0, 3).map((s) => s.id));
  };

  const handleReset = () => {
    setFilter(DEFAULT_FILTER);
    setSelectedStudyId('OSD-47');
    setComparedIds(DEFAULT_COMPARED_IDS);
  };

  const handleSelectStudy = (id: string) => {
    const existsInAll = NASA_STUDIES.find((s) => s.id === id);
    if (!existsInAll) return;

    const inCurrent = filteredStudies.some((s) => s.id === id);
    if (!inCurrent) {
      setFilter({
        organism: existsInAll.organism,
        tissue: 'ALL',
        condition: 'ALL',
        query: '',
      });
    }
    setSelectedStudyId(id);
  };

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddAllFilteredToCompare = () => {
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
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            <Search className="w-5 h-5 text-teal-700" aria-hidden="true" />
            <span>Knowledge Lens</span>
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a href="#distribution-charts" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Thống kê phân bố
            </a>
            <a href="#evidence-map" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Đồ thị tri thức
            </a>
            <a href="#evidence-comparison" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Đối chiếu
            </a>
            <a href="#dynamic-impact" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Trợ lý AI
            </a>
          </nav>

          <a
            href="https://osdr.nasa.gov/bio/repo/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kho dữ liệu OSDR</span>
          </a>
        </div>
      </header>

      {/* Workspace Sub-ribbon */}
      <div id="top" className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-950">
              Hệ thống Tổng hợp Tri thức Sinh học Không gian (D04)
            </h1>
            <p className="text-xs text-slate-600">
              Nguồn NASA OSDR · NSLSL · Space Biosciences — Kết nối chứng cứ thí nghiệm với ứng dụng đời sống
            </p>
          </div>

          <div
            role="group"
            aria-label="Chế độ hiển thị theo đối tượng người dùng"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              aria-pressed={audienceMode === 'general'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                audienceMode === 'general'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Phổ thông · Đời sống
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('researcher')}
              aria-pressed={audienceMode === 'researcher'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                audienceMode === 'researcher'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Microscope className="w-3.5 h-3.5" aria-hidden="true" />
              Nghiên cứu · Chuyên sâu
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* Row 1: 1. Corpus Explorer (Left) + 4 Donut Distribution Charts (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-3">
            <SafeSection name="1. Corpus Explorer">
              <CorpusExplorer
                filter={safeFilter}
                onFilterChange={handleFilterChange}
                matchedCount={filteredStudies.length}
                audienceMode={audienceMode}
                onReset={handleReset}
              />
            </SafeSection>
          </div>

          <div className="lg:col-span-9">
            <SafeSection name="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                selectedStudyId={effectiveSelectedId}
                onSelectStudy={handleSelectStudy}
              />
            </SafeSection>
          </div>
        </div>

        {/* Row 2 & 3: Left 8 cols (Evidence Map + Evidence Comparison) | Right 4 cols (Evidence Trace + AI Assistant) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <SafeSection name="Đồ thị nghiên cứu">
              <EvidenceMap
                studies={filteredStudies}
                filter={safeFilter}
                selectedStudyId={effectiveSelectedId}
                onSelectStudy={handleSelectStudy}
                audienceMode={audienceMode}
                onResetFilters={handleReset}
              />
            </SafeSection>

            <SafeSection name="Đối chiếu nghiên cứu đã chọn">
              <EvidenceComparison
                studies={filteredStudies}
                comparedIds={comparedIds}
                selectedStudyId={effectiveSelectedId}
                onSelectStudy={handleSelectStudy}
                onToggleCompare={handleToggleCompare}
                onAddAllCompare={handleAddAllFilteredToCompare}
                onClearCompare={handleClearCompare}
                audienceMode={audienceMode}
              />
            </SafeSection>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5">
            <SafeSection name="Nghiên cứu gốc">
              <EvidenceTrace
                study={activeStudy}
                audienceMode={audienceMode}
                isCompared={comparedIds.includes(effectiveSelectedId)}
                onToggleCompare={handleToggleCompare}
              />
            </SafeSection>

            <SafeSection name="4. AI Research Assistant">
              <AiAssistant
                studies={filteredStudies}
                activeStudy={activeStudy}
                audienceMode={audienceMode}
                onSelectStudy={handleSelectStudy}
              />
            </SafeSection>
          </div>
        </div>

        {/* Row 4: Full-width Dynamic Result & Impact Visualization */}
        <SafeSection name="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudiesForChart}
            selectedStudy={activeStudy}
            onSelectStudy={handleSelectStudy}
            audienceMode={audienceMode}
          />
        </SafeSection>
      </main>

      {/* Footer */}
      <footer className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pb-8 pt-2 text-center">
        <p className="text-xs font-medium text-slate-400">
          Nhóm 7 - SAE1 - K71
        </p>
      </footer>
    </div>
  );
}
