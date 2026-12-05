import { useMemo, useState } from 'react';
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

const DEFAULT_FILTER: StudyFilter = {
  organism: 'Mus musculus',
  tissue: 'Liver (Gan)',
  condition: 'FLT vs GC',
  query: '',
};

const DEFAULT_COMPARED_IDS = ['OSD-47', 'OSD-48', 'OSD-137'];

export default function App() {
  const [filter, setFilter] = useState<StudyFilter>(DEFAULT_FILTER);
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-48');
  const [comparedIds, setComparedIds] = useState<string[]>(DEFAULT_COMPARED_IDS);

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, filter),
    [filter]
  );

  const activeStudy = useMemo(() => {
    const inFiltered = filteredStudies.find((s) => s.id === selectedStudyId);
    if (inFiltered) return inFiltered;
    return filteredStudies[0];
  }, [filteredStudies, selectedStudyId]);

  const effectiveSelectedId = activeStudy?.id ?? '';

  const handleFilterChange = (nextFilter: StudyFilter) => {
    setFilter(nextFilter);
    const nextMatched = filterStudies(NASA_STUDIES, nextFilter);
    if (nextMatched.length > 0 && !nextMatched.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(nextMatched[0].id);
    }
    const nextCompared = nextMatched.slice(0, 3).map((s) => s.id);
    if (nextCompared.length > 0) {
      setComparedIds(nextCompared);
    }
  };

  const handleReset = () => {
    setFilter(DEFAULT_FILTER);
    setSelectedStudyId('OSD-48');
    setComparedIds(DEFAULT_COMPARED_IDS);
  };

  const handleSelectStudy = (id: string) => {
    const existsInAll = NASA_STUDIES.find((s) => s.id === id);
    if (!existsInAll) return;

    const inCurrent = filteredStudies.some((s) => s.id === id);
    if (!inCurrent) {
      setFilter({
        organism: existsInAll.organism,
        tissue: existsInAll.tissue,
        condition: existsInAll.condition,
        query: '',
      });
    }
    setSelectedStudyId(id);
  };

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 clean single-row zones */}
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
            <a
              href="#distribution-charts"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Thống kê phân bố
            </a>
            <a
              href="#evidence-map"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Đồ thị tri thức
            </a>
            <a
              href="#evidence-comparison"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Đối chiếu
            </a>
            <a
              href="#dynamic-impact"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Biểu đồ động
            </a>
            <a
              href="#ai-assistant"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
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

      {/* Workspace Sub-ribbon: Title & Audience Mode Switcher */}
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

      {/* Main Knowledge Workbench */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* Top Row: 1. Corpus Explorer (Left 3 cols) + Thống kê Phân bố Nhóm Nghiên cứu Đang Lọc (Right 9 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-3">
            <CorpusExplorer
              filter={filter}
              onFilterChange={handleFilterChange}
              matchedCount={filteredStudies.length}
              audienceMode={audienceMode}
              onReset={handleReset}
            />
          </div>

          <div id="distribution-charts" className="lg:col-span-9">
            <DistributionChartsSection
              studies={filteredStudies}
              selectedStudyId={effectiveSelectedId}
              onSelectStudy={handleSelectStudy}
            />
          </div>
        </div>

        {/* Second Row: Evidence Map + Comparison (Left 8 cols) & Evidence Trace + AI Assistant (Right 4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <EvidenceMap
              studies={filteredStudies}
              filter={filter}
              selectedStudyId={effectiveSelectedId}
              onSelectStudy={handleSelectStudy}
              audienceMode={audienceMode}
              onResetFilters={handleReset}
            />
            <EvidenceComparison
              studies={filteredStudies}
              comparedIds={comparedIds}
              selectedStudyId={effectiveSelectedId}
              onSelectStudy={handleSelectStudy}
              onToggleCompare={handleToggleCompare}
              audienceMode={audienceMode}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5">
            <EvidenceTrace
              study={activeStudy}
              audienceMode={audienceMode}
              isCompared={comparedIds.includes(effectiveSelectedId)}
              onToggleCompare={handleToggleCompare}
            />
            <AiAssistant
              studies={filteredStudies}
              activeStudy={activeStudy}
              audienceMode={audienceMode}
              onSelectStudy={handleSelectStudy}
            />
          </div>
        </div>

        {/* Dynamic Result & Impact Visualization Band */}
        <DynamicImpactSection
          studies={filteredStudies}
          selectedStudy={activeStudy}
          onSelectStudy={handleSelectStudy}
          audienceMode={audienceMode}
        />
      </main>

      {/* Footer with bottom-right group attribution */}
      <footer className="bg-white border-t border-slate-200 mt-4">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Dữ liệu tham chiếu: NASA Open Science Data Repository (OSDR) · NASA Space Life Sciences Library
          </span>
          <span className="ml-auto text-right font-medium text-slate-600">
            sản phẩm của nhóm 7 SAE 1 UET
          </span>
        </div>
      </footer>
    </div>
  );
}
