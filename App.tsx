import React, { useEffect, useMemo, useState } from 'react';
import {
  AudienceMode,
  CONDITION_OPTIONS,
  NASA_STUDIES,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from './data/nasaStudies';
import { filterStudies } from './utils/knowledgeEngine';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceComparison } from './components/EvidenceComparison';
import { EvidenceTrace } from './components/EvidenceTrace';
import { AiAssistant } from './components/AiAssistant';
import { DynamicImpactSection } from './components/DynamicImpactSection';

export function App() {
  const [organism, setOrganism] = useState<string>('Mus musculus');
  const [tissue, setTissue] = useState<string>('ALL');
  const [condition, setCondition] = useState<string>('FLT vs GC');
  const [query, setQuery] = useState<string>('');
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('general');

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, { organism, tissue, condition, query }),
    [organism, tissue, condition, query]
  );

  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparisonIds, setComparisonIds] = useState<string[]>([
    'OSD-47',
    'OSD-48',
    'OSD-137',
  ]);

  // Khi đổi Sinh vật, kiểm tra nếu Cơ quan hiện tại không có dữ liệu của sinh vật đó thì tự chuyển về 'ALL'
  useEffect(() => {
    const studiesForOrg = NASA_STUDIES.filter((s) => s.organism === organism);
    if (tissue !== 'ALL' && !studiesForOrg.some((s) => s.tissue === tissue)) {
      setTissue('ALL');
    }
  }, [organism, tissue]);

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0],
    [filteredStudies, selectedStudyId]
  );

  // Chỉ giữ lại các nghiên cứu đối chiếu thuộc nhóm đang lọc
  const validComparisonIds = useMemo(
    () =>
      comparisonIds.filter((id) => filteredStudies.some((s) => s.id === id)),
    [comparisonIds, filteredStudies]
  );

  // Danh sách thực tế các nghiên cứu đang được đưa vào bảng đối chiếu (đồng bộ sang Biểu đồ động)
  const comparedStudies = useMemo(
    () =>
      validComparisonIds
        .map((id) => filteredStudies.find((s) => s.id === id))
        .filter((s): s is (typeof filteredStudies)[number] => Boolean(s)),
    [validComparisonIds, filteredStudies]
  );

  const handleToggleComparison = (id: string) => {
    setComparisonIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleAddAllComparison = () => {
    setComparisonIds(filteredStudies.map((s) => s.id));
  };

  const handleClearComparison = () => {
    setComparisonIds([]);
  };

  const handleResetFilters = () => {
    setOrganism('Mus musculus');
    setTissue('ALL');
    setCondition('FLT vs GC');
    setQuery('');
  };

  const handleQuickPreset = (preset: {
    organism: string;
    tissue: string;
    condition: string;
    query?: string;
  }) => {
    setOrganism(preset.organism);
    setTissue(preset.tissue);
    setCondition(preset.condition);
    setQuery(preset.query ?? '');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <svg
              className="w-6 h-6 text-[#0B1E3B] shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="font-bold text-base sm:text-lg tracking-tight text-[#0B1E3B] truncate">
              Knowledge Lens
            </span>
          </div>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#distribution-charts" className="hover:text-[#0B1E3B] transition-colors whitespace-nowrap">
              Thống kê phân bố
            </a>
            <a href="#evidence-map" className="hover:text-[#0B1E3B] transition-colors whitespace-nowrap">
              Đồ thị tri thức
            </a>
            <a href="#evidence-comparison" className="hover:text-[#0B1E3B] transition-colors whitespace-nowrap">
              Đối chiếu
            </a>
            <a href="#dynamic-impact" className="hover:text-[#0B1E3B] transition-colors whitespace-nowrap">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-[#0B1E3B] transition-colors whitespace-nowrap">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://osdr.nasa.gov/bio/repo/search?q=&data_source=cgene,alsda&data_type=study"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1E3B] hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Kho dữ liệu OSDR
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* Page Title & Audience Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Hệ thống Tổng hợp Tri thức Sinh học Không gian (D04)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Nguồn NASA OSDR · NSLSL · Space Biosciences — Kết nối chứng cứ thí nghiệm với ứng dụng đời sống
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                audienceMode === 'general'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phổ thông · Đời sống
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('researcher')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                audienceMode === 'researcher'
                  ? 'bg-[#0B1E3B] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nghiên cứu · Chuyên sâu
            </button>
          </div>
        </div>

        {/* Row 1: Corpus Explorer (Left) + Distribution Donut Charts (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-3">
            <CorpusExplorer
              organism={organism}
              tissue={tissue}
              condition={condition}
              query={query}
              onOrganismChange={setOrganism}
              onTissueChange={setTissue}
              onConditionChange={setCondition}
              onQueryChange={setQuery}
              onReset={handleResetFilters}
              onQuickPreset={handleQuickPreset}
              matchCount={filteredStudies.length}
              organismOptions={ORGANISM_OPTIONS}
              tissueOptions={TISSUE_OPTIONS}
              conditionOptions={CONDITION_OPTIONS}
            />
          </div>

          <div id="distribution-charts" className="lg:col-span-9">
            <DistributionChartsSection
              studies={filteredStudies}
              selectedStudyId={selectedStudy?.id ?? ''}
              onSelectStudy={setSelectedStudyId}
            />
          </div>
        </div>

        {/* Row 2: Interactive Knowledge Graph & Evidence Map */}
        <div id="evidence-map">
          <EvidenceMap
            studies={filteredStudies}
            filter={{ organism, tissue, condition, query }}
            selectedStudyId={selectedStudy?.id ?? ''}
            onSelectStudy={setSelectedStudyId}
          />
        </div>

        {/* Row 3: Comparison Table + Trace + AI Assistant */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div id="evidence-comparison">
              <EvidenceComparison
                studies={filteredStudies}
                comparisonIds={validComparisonIds}
                selectedStudy={selectedStudy}
                onToggleComparison={handleToggleComparison}
                onAddAllComparison={handleAddAllComparison}
                onClearComparison={handleClearComparison}
                onSelectStudy={setSelectedStudyId}
              />
            </div>

            <EvidenceTrace study={selectedStudy} audienceMode={audienceMode} />
          </div>

          <div id="ai-assistant" className="lg:col-span-5 lg:sticky lg:top-20">
            <AiAssistant
              studies={filteredStudies}
              selectedStudy={selectedStudy}
              audienceMode={audienceMode}
            />
          </div>
        </div>

        {/* Row 4: Dynamic Charts & Practical Impact (Synced with Compared Studies) */}
        <DynamicImpactSection
          studies={comparedStudies}
          selectedStudy={selectedStudy}
          onSelectStudy={setSelectedStudyId}
          audienceMode={audienceMode}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Knowledge Lens — Space Biology Knowledge Engine (Chủ đề D04 · NASA Space Apps Challenge)
          </span>
          <span>
            Dữ liệu tham chiếu công khai từ NASA Open Science Data Repository (OSDR) &amp; NSLSL
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
