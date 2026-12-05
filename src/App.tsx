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
  name: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class SafeSectionBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Lỗi hiển thị' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[SafeSectionBoundary:${this.props.name}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs text-amber-900">
          <strong>Thành phần "{this.props.name}" gặp sự cố:</strong> {this.state.errorMessage}
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const defaultOrganism = ORGANISM_OPTIONS[0]?.value || 'Mus musculus';

  const [filter, setFilter] = useState<StudyFilter>({
    organism: defaultOrganism,
    tissue: 'ALL',
    condition: 'ALL',
    query: '',
  });

  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparisonIds, setComparisonIds] = useState<string[]>(['OSD-47', 'OSD-48']);

  const filteredStudies = useMemo(() => {
    const result = filterStudies(NASA_STUDIES, filter);
    return Array.isArray(result) ? result : [];
  }, [filter]);

  // Tự động đồng bộ danh sách đối chiếu khi đổi nhóm sinh vật / cơ quan / điều kiện lọc
  useEffect(() => {
    if (filteredStudies.length === 0) {
      setComparisonIds([]);
      return;
    }

    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }

    setComparisonIds((prev) => {
      const validIds = prev.filter((id) => filteredStudies.some((s) => s.id === id));
      if (validIds.length > 0) return validIds;
      return filteredStudies.slice(0, Math.min(2, filteredStudies.length)).map((s) => s.id);
    });
  }, [filteredStudies]);

  const selectedStudy: NasaStudy | undefined = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0],
    [filteredStudies, selectedStudyId]
  );

  // Chỉ lấy đúng các bài báo đang có trong bảng Đối chiếu để truyền xuống Biểu đồ Động
  const comparedStudies = useMemo(
    () =>
      comparisonIds
        .map((id) => filteredStudies.find((s) => s.id === id) || NASA_STUDIES.find((s) => s.id === id))
        .filter((s): s is NasaStudy => Boolean(s)),
    [comparisonIds, filteredStudies]
  );

  const handleAddComparison = (id: string) => {
    if (!id) return;
    setComparisonIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRemoveComparison = (id: string) => {
    setComparisonIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddAllComparison = () => {
    setComparisonIds(filteredStudies.map((s) => s.id));
  };

  const handleClearComparison = () => {
    setComparisonIds([]);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0B1E3B] text-white font-bold text-xs flex items-center justify-center tracking-wider">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  Knowledge Lens
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 font-semibold">
                  NASA OSDR · Verified Corpus
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">
                Hệ thống Khám phá, Đối chiếu &amp; Truy vết Bằng chứng Sinh học Vũ trụ
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#distribution-section" className="hover:text-teal-800 transition-colors">
              Phân bố nhóm lọc
            </a>
            <a href="#evidence-map" className="hover:text-teal-800 transition-colors">
              Đồ thị tri thức
            </a>
            <a href="#comparison-section" className="hover:text-teal-800 transition-colors">
              Đối chiếu ({comparisonIds.length})
            </a>
            <a href="#dynamic-impact" className="hover:text-teal-800 transition-colors">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-teal-800 transition-colors">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                audienceMode === 'general'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phổ thông
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('researcher')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                audienceMode === 'researcher'
                  ? 'bg-teal-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* ROW 1: Corpus Explorer (Left 3 cols) + 4 Donut Charts (Right 9 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-3">
            <SafeSectionBoundary name="1. Corpus Explorer">
              <CorpusExplorer
                allStudies={NASA_STUDIES}
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                filter={filter}
                filters={filter}
                onFilterChange={setFilter}
                onChangeFilter={setFilter}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                comparisonIds={comparisonIds}
                onToggleComparison={(id: string) =>
                  comparisonIds.includes(id) ? handleRemoveComparison(id) : handleAddComparison(id)
                }
                onAddComparison={handleAddComparison}
              />
            </SafeSectionBoundary>
          </div>

          <div className="lg:col-span-9" id="distribution-section">
            <SafeSectionBoundary name="Thống kê Phân bố">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
              />
            </SafeSectionBoundary>
          </div>
        </div>

        {/* ROW 2 & 3: 2-Column Asymmetric Grid matching reference layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT 8 COLS: Đồ thị nghiên cứu (top) + Đối chiếu nghiên cứu đã chọn (bottom) */}
          <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
            <SafeSectionBoundary name="2. Đồ thị nghiên cứu">
              <EvidenceMap
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                filter={filter}
                filters={filter}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
              />
            </SafeSectionBoundary>

            <SafeSectionBoundary name="3. Đối chiếu nghiên cứu đã chọn">
              <EvidenceComparison
                studies={filteredStudies}
                availableStudies={filteredStudies}
                selectedIds={comparisonIds}
                comparisonIds={comparisonIds}
                selectedStudyId={selectedStudyId}
                onAdd={handleAddComparison}
                onAddComparison={handleAddComparison}
                onRemove={handleRemoveComparison}
                onRemoveComparison={handleRemoveComparison}
                onSelectStudy={setSelectedStudyId}
                onAddAll={handleAddAllComparison}
                onClearAll={handleClearComparison}
              />
            </SafeSectionBoundary>
          </div>

          {/* RIGHT 4 COLS: Nghiên cứu gốc / Truy vết (top) + 4. AI Research Assistant (bottom) */}
          <div className="lg:col-span-4 flex flex-col gap-5 min-w-0">
            <SafeSectionBoundary name="Nghiên cứu gốc">
              <EvidenceTrace
                study={selectedStudy}
                selectedStudy={selectedStudy}
                isCompared={selectedStudy ? comparisonIds.includes(selectedStudy.id) : false}
                inComparison={selectedStudy ? comparisonIds.includes(selectedStudy.id) : false}
                onAddComparison={handleAddComparison}
                onToggleComparison={(id: string) =>
                  comparisonIds.includes(id) ? handleRemoveComparison(id) : handleAddComparison(id)
                }
              />
            </SafeSectionBoundary>

            <SafeSectionBoundary name="4. AI Research Assistant">
              <AiAssistant
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudy={selectedStudy}
                audienceMode={audienceMode}
              />
            </SafeSectionBoundary>
          </div>
        </div>

        {/* ROW 4: Full-width Dynamic Impact Section (synced strictly with comparedStudies & only renders studies with quantitative data) */}
        <SafeSectionBoundary name="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SafeSectionBoundary>
      </main>
    </div>
  );
}

export default App;
