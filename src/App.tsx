import React, { Component, ErrorInfo, ReactNode, useEffect, useMemo, useState } from 'react';
import {
  AudienceMode,
  CONDITION_OPTIONS,
  NASA_STUDIES,
  NasaStudy,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from './data/nasaStudies';
import { filterStudies, StudyFilter } from './utils/knowledgeEngine';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceComparison } from './components/EvidenceComparison';
import { EvidenceTrace } from './components/EvidenceTrace';
import { DynamicImpactSection } from './components/DynamicImpactSection';
import { AiAssistant } from './components/AiAssistant';

interface ErrorBoundaryProps {
  sectionName: string;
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
    return { hasError: true, errorMessage: error?.message || 'Lỗi hiển thị thành phần' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.sectionName}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs text-amber-900">
          <div className="font-bold">Thành phần "{this.props.sectionName}" đang thiếu hoặc lệch phiên bản tệp:</div>
          <div className="font-mono mt-1 text-amber-800">{this.state.errorMessage}</div>
          <div className="mt-1 text-slate-600">
            Vui lòng kiểm tra lại tệp tương ứng trong thư mục <code className="font-mono">src/components/</code>.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const safeStudies: NasaStudy[] = Array.isArray(NASA_STUDIES) ? NASA_STUDIES : [];
  const defaultOrganism =
    Array.isArray(ORGANISM_OPTIONS) && ORGANISM_OPTIONS.length > 0
      ? ORGANISM_OPTIONS[0].value
      : 'Mus musculus';

  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [filter, setFilter] = useState<StudyFilter>({
    organism: defaultOrganism,
    tissue: 'ALL',
    condition: 'ALL',
    query: '',
  });

  const filteredStudies = useMemo(() => {
    try {
      const res = filterStudies(safeStudies, filter);
      return Array.isArray(res) ? res : [];
    } catch {
      return safeStudies;
    }
  }, [safeStudies, filter]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>(
    safeStudies[0]?.id ?? 'OSD-47'
  );

  const [comparedIds, setComparedIds] = useState<string[]>(['OSD-47', 'OSD-48']);

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      safeStudies.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0] ??
      safeStudies[0],
    [filteredStudies, safeStudies, selectedStudyId]
  );

  const comparedStudies = useMemo(() => {
    const idSet = new Set(comparedIds);
    return safeStudies.filter((s) => idSet.has(s.id));
  }, [safeStudies, comparedIds]);

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddManyCompare = (ids: string[]) => {
    setComparedIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  const handleFilterChange = (next: Partial<StudyFilter>) => {
    setFilter((prev) => ({
      ...prev,
      ...next,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#0B1E3B] text-white border-b border-slate-800 shadow-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/40 flex items-center justify-center font-mono font-bold text-teal-300 text-sm">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight">
                  Knowledge Lens
                </h1>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                  NASA OSDR · Verified Corpus
                </span>
              </div>
              <p className="text-[11px] text-slate-300 hidden sm:block">
                Hệ thống Khám phá, Đối chiếu &amp; Truy vết Bằng chứng Sinh học Vũ trụ
              </p>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-5 text-xs text-slate-300">
            <a href="#distribution-section" className="hover:text-white transition-colors">
              Phân bố nhóm lọc
            </a>
            <a href="#evidence-map" className="hover:text-white transition-colors">
              Đồ thị bằng chứng
            </a>
            <a href="#evidence-comparison" className="hover:text-white transition-colors">
              Đối chiếu ({comparedStudies.length})
            </a>
            <a href="#dynamic-impact" className="hover:text-white transition-colors">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-white transition-colors">
              Trợ lý AI
            </a>
          </nav>

          {/* Audience Mode Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-900/80 border border-slate-700 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                audienceMode === 'general'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Phổ thông
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('researcher')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                audienceMode === 'researcher'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* Row 1: Corpus Explorer (Left 3 cols) + Distribution Donut Charts (Right 9 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <SectionErrorBoundary sectionName="1. Corpus Explorer">
              <CorpusExplorer
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={safeStudies}
                filter={filter}
                filters={filter}
                onFilterChange={handleFilterChange}
                onChangeFilter={setFilter}
                selectedStudyId={selectedStudy?.id ?? ''}
                onSelectStudy={setSelectedStudyId}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
                organismOptions={ORGANISM_OPTIONS}
                tissueOptions={TISSUE_OPTIONS}
                conditionOptions={CONDITION_OPTIONS}
              />
            </SectionErrorBoundary>
          </div>

          <div id="distribution-section" className="lg:col-span-8 xl:col-span-9">
            <SectionErrorBoundary sectionName="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudy?.id ?? ''}
                onSelectStudy={setSelectedStudyId}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* Row 2: Evidence Map & Knowledge Graph */}
        <div id="evidence-map">
          <SectionErrorBoundary sectionName="2. Đồ thị Bằng chứng & Kết quả Động">
            <EvidenceMap
              studies={filteredStudies}
              filteredStudies={filteredStudies}
              selectedStudyId={selectedStudy?.id ?? ''}
              selectedStudy={selectedStudy}
              onSelectStudy={setSelectedStudyId}
              filter={filter}
              audienceMode={audienceMode}
            />
          </SectionErrorBoundary>
        </div>

        {/* Row 3: Unlimited Horizontal Scroll Comparison Table */}
        <div id="evidence-comparison">
          <SectionErrorBoundary sectionName="3. Bảng Đối chiếu Nghiên cứu">
            <EvidenceComparison
              studies={filteredStudies}
              allStudies={safeStudies}
              comparedStudies={comparedStudies}
              comparedIds={comparedIds}
              selectedStudyId={selectedStudy?.id ?? ''}
              onSelectStudy={setSelectedStudyId}
              onToggleCompare={handleToggleCompare}
              onAddManyCompare={handleAddManyCompare}
              onClearCompare={handleClearCompare}
              audienceMode={audienceMode}
            />
          </SectionErrorBoundary>
        </div>

        {/* Row 4: Dynamic Impact Chart synced strictly with Compared Studies */}
        <SectionErrorBoundary sectionName="Biểu đồ Động Tác động Sinh học">
          <DynamicImpactSection
            studies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SectionErrorBoundary>

        {/* Row 5: Evidence Trace + AI Research Assistant */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <SectionErrorBoundary sectionName="4. Truy vết Nghiên cứu Gốc">
              <EvidenceTrace
                study={selectedStudy}
                selectedStudy={selectedStudy}
                studies={filteredStudies}
                audienceMode={audienceMode}
              />
            </SectionErrorBoundary>
          </div>

          <div id="ai-assistant" className="lg:col-span-6">
            <SectionErrorBoundary sectionName="5. Trợ lý AI Nghiên cứu">
              <AiAssistant
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudy={selectedStudy}
                audienceMode={audienceMode}
              />
            </SectionErrorBoundary>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
