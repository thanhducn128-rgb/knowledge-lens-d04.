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
import { EvidenceTrace } from './components/EvidenceTrace';
import { EvidenceComparison } from './components/EvidenceComparison';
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
    return { hasError: true, errorMessage: error.message || 'Lỗi hiển thị giao diện' };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Lỗi tại [${this.props.sectionName}]:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <div className="font-bold">
            Thành phần "{this.props.sectionName}" đang thiếu hoặc lệch phiên bản tệp:
          </div>
          <div className="font-mono mt-1 text-amber-800">{this.state.errorMessage}</div>
          <div className="mt-1 text-amber-700">
            Vui lòng kiểm tra lại tệp tương ứng trong thư mục <code>src/components/</code>.
          </div>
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

  const filteredStudies = useMemo(() => {
    const res = filterStudies(NASA_STUDIES, filter);
    return Array.isArray(res) ? res : [];
  }, [filter]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>(() => {
    return filteredStudies[0]?.id ?? NASA_STUDIES[0]?.id ?? 'OSD-47';
  });

  const [comparisonIds, setComparisonIds] = useState<string[]>(['OSD-47', 'OSD-48']);

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy: NasaStudy | undefined = useMemo(() => {
    return (
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0]
    );
  }, [filteredStudies, selectedStudyId]);

  const comparisonStudies: NasaStudy[] = useMemo(() => {
    return comparisonIds
      .map((id) => NASA_STUDIES.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [comparisonIds]);

  const handleToggleCompare = (studyOrId: string | NasaStudy) => {
    const id = typeof studyOrId === 'string' ? studyOrId : studyOrId?.id;
    if (!id) return;
    setComparisonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCompare = (studyOrId: string | NasaStudy) => {
    const id = typeof studyOrId === 'string' ? studyOrId : studyOrId?.id;
    if (!id) return;
    setComparisonIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRemoveCompare = (studyOrId: string | NasaStudy) => {
    const id = typeof studyOrId === 'string' ? studyOrId : studyOrId?.id;
    if (!id) return;
    setComparisonIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddAllFiltered = () => {
    setComparisonIds((prev) => {
      const merged = new Set(prev);
      filteredStudies.forEach((s) => merged.add(s.id));
      return Array.from(merged);
    });
  };

  const handleClearCompare = () => {
    setComparisonIds([]);
  };

  const handleSelectOrganism = (org: string) => {
    const availableTissues = new Set(
      NASA_STUDIES.filter((s) => s.organism === org).map((s) => s.tissue)
    );
    setFilter((prev) => ({
      ...prev,
      organism: org,
      tissue:
        prev.tissue !== 'ALL' && !availableTissues.has(prev.tissue)
          ? 'ALL'
          : prev.tissue,
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0B1E3B] text-white flex items-center justify-center font-bold text-sm">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm tracking-tight">
                  Knowledge Lens
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                  NASA OSDR · Verified Corpus
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">
                Hệ thống Khám phá, Đối chiếu &amp; Truy vết Bằng chứng Sinh học Vũ trụ
              </p>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#distribution-charts" className="hover:text-teal-700 transition-colors">
              Phân bố nhóm lọc
            </a>
            <a href="#evidence-map" className="hover:text-teal-700 transition-colors">
              Đồ thị bằng chứng
            </a>
            <a href="#evidence-comparison" className="hover:text-teal-700 transition-colors">
              Đối chiếu ({comparisonStudies.length})
            </a>
            <a href="#dynamic-impact" className="hover:text-teal-700 transition-colors">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-teal-700 transition-colors">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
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
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Nhà nghiên cứu
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* ROW 1: 1. Corpus Explorer (Left) + Distribution Donut Charts (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-3 flex flex-col">
            <SectionErrorBoundary sectionName="1. Corpus Explorer">
              <CorpusExplorer
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={NASA_STUDIES}
                filter={filter}
                filters={filter}
                onFilterChange={setFilter}
                onChangeFilter={setFilter}
                onSelectOrganism={handleSelectOrganism}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                comparisonIds={comparisonIds}
                onToggleCompare={handleToggleCompare}
                audienceMode={audienceMode}
                organismOptions={ORGANISM_OPTIONS}
                tissueOptions={TISSUE_OPTIONS}
                conditionOptions={CONDITION_OPTIONS}
              />
            </SectionErrorBoundary>
          </div>

          <div id="distribution-charts" className="lg:col-span-9 flex flex-col">
            <SectionErrorBoundary sectionName="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* ROW 2 & 3: Left Column (Evidence Map + Comparison Table) | Right Column (Trace + AI Assistant) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 Columns: Đồ thị nghiên cứu + Đối chiếu nghiên cứu đã chọn */}
          <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
            <div id="evidence-map">
              <SectionErrorBoundary sectionName="2. Đồ thị Bằng chứng">
                <EvidenceMap
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  filter={filter}
                  selectedStudyId={selectedStudyId}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>

            <div id="evidence-comparison">
              <SectionErrorBoundary sectionName="3. Bảng Đối chiếu Nghiên cứu">
                <EvidenceComparison
                  studies={comparisonStudies}
                  comparisonStudies={comparisonStudies}
                  availableStudies={filteredStudies}
                  allStudies={NASA_STUDIES}
                  selectedStudy={selectedStudy}
                  onAdd={handleAddCompare}
                  onAddStudy={handleAddCompare}
                  onRemove={handleRemoveCompare}
                  onRemoveStudy={handleRemoveCompare}
                  onAddAll={handleAddAllFiltered}
                  onClearAll={handleClearCompare}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>

          {/* Right 4 Columns: Nghiên cứu gốc (Truy vết) + 4. AI Research Assistant */}
          <div className="lg:col-span-4 flex flex-col gap-5 min-w-0">
            <div>
              <SectionErrorBoundary sectionName="Truy vết Nghiên cứu Gốc">
                <EvidenceTrace
                  study={selectedStudy}
                  selectedStudy={selectedStudy}
                  isCompared={Boolean(selectedStudy && comparisonIds.includes(selectedStudy.id))}
                  onToggleCompare={() => selectedStudy && handleToggleCompare(selectedStudy.id)}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>

            <div id="ai-assistant">
              <SectionErrorBoundary sectionName="4. AI Research Assistant">
                <AiAssistant
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  selectedStudy={selectedStudy}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>
        </div>

        {/* ROW 4: Dynamic Impact Chart (Full Width at Bottom - synced with comparisonStudies) */}
        <SectionErrorBoundary sectionName="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparisonStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SectionErrorBoundary>
      </main>

      {/* Footer */}
      <footer className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8 pt-2 text-center">
        <p className="text-xs font-medium text-slate-400">
          Nhóm 7 - SAE1 - K71
        </p>
      </footer>
    </div>
  );
}

export default App;
