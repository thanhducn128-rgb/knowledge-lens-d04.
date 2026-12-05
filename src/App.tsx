import React, { useEffect, useMemo, useState } from 'react';
import {
  AudienceMode,
  NASA_STUDIES,
  ORGANISM_OPTIONS,
} from './data/nasaStudies';
import { filterStudies, StudyFilter } from './utils/knowledgeEngine';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceComparison } from './components/EvidenceComparison';
import { EvidenceTrace } from './components/EvidenceTrace';
import { DynamicImpactSection } from './components/DynamicImpactSection';
import { AiAssistant } from './components/AiAssistant';

export function App() {
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [filter, setFilter] = useState<StudyFilter>({
    organism: ORGANISM_OPTIONS[0]?.value || 'Mus musculus',
    tissue: 'ALL',
    condition: 'ALL',
    query: '',
  });

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, filter),
    [filter]
  );

  const [selectedStudyId, setSelectedStudyId] = useState<string>(
    NASA_STUDIES[0]?.id || 'OSD-47'
  );

  const [comparisonIds, setComparisonIds] = useState<string[]>(['OSD-47', 'OSD-48']);

  useEffect(() => {
    if (
      filteredStudies.length > 0 &&
      !filteredStudies.some((s) => s.id === selectedStudyId)
    ) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0] ??
      NASA_STUDIES[0],
    [filteredStudies, selectedStudyId]
  );

  const comparedStudies = useMemo(
    () =>
      comparisonIds
        .map((id) => NASA_STUDIES.find((s) => s.id === id))
        .filter((s): s is (typeof NASA_STUDIES)[number] => Boolean(s)),
    [comparisonIds]
  );

  const handleToggleCompare = (id: string) => {
    setComparisonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddManyCompare = (ids: string[]) => {
    setComparisonIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const handleClearCompare = () => {
    setComparisonIds([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center font-mono font-bold text-sm tracking-tight">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 tracking-tight">
                  Knowledge Lens
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-mono font-medium rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  NASA Space Biology
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">
                Hệ thống Tổng hợp &amp; Đối chiếu Bằng chứng Sinh học Vũ trụ
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#corpus-section" className="hover:text-teal-700 transition-colors">
              Khám phá &amp; Phân bố
            </a>
            <a href="#evidence-map" className="hover:text-teal-700 transition-colors">
              Đồ thị Bằng chứng
            </a>
            <a href="#evidence-comparison" className="hover:text-teal-700 transition-colors">
              Đối chiếu Nghiên cứu ({comparisonIds.length})
            </a>
            <a href="#dynamic-impact" className="hover:text-teal-700 transition-colors">
              Biểu đồ Động
            </a>
            <a href="#ai-assistant" className="hover:text-teal-700 transition-colors">
              Trợ lý AI
            </a>
          </nav>

          {/* Audience Mode Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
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
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                audienceMode === 'researcher'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Row 1: Corpus Explorer (Left 3 cols) + Distribution Donut Charts (Right 9 cols) */}
        <section
          id="corpus-section"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          <div className="lg:col-span-4 xl:col-span-3">
            <CorpusExplorer
              filter={filter}
              onFilterChange={setFilter}
              studies={filteredStudies}
              selectedStudyId={selectedStudy?.id || ''}
              onSelectStudy={setSelectedStudyId}
              comparisonIds={comparisonIds}
              onToggleCompare={handleToggleCompare}
            />
          </div>
          <div className="lg:col-span-8 xl:col-span-9">
            <DistributionChartsSection
              studies={filteredStudies}
              selectedStudyId={selectedStudy?.id || ''}
              onSelectStudy={setSelectedStudyId}
            />
          </div>
        </section>

        {/* Row 2: Evidence Map */}
        <EvidenceMap
          studies={filteredStudies}
          filter={filter}
          selectedStudyId={selectedStudy?.id || ''}
          onSelectStudy={setSelectedStudyId}
          audienceMode={audienceMode}
        />

        {/* Row 3: Evidence Comparison */}
        <EvidenceComparison
          allStudies={NASA_STUDIES}
          filteredStudies={filteredStudies}
          comparedStudies={comparedStudies}
          onToggleCompare={handleToggleCompare}
          onAddManyCompare={handleAddManyCompare}
          onClearCompare={handleClearCompare}
          selectedStudyId={selectedStudy?.id || ''}
          onSelectStudy={setSelectedStudyId}
          audienceMode={audienceMode}
        />

        {/* Row 4: Dynamic Impact Charts (Synced strictly with comparedStudies) */}
        <DynamicImpactSection
          studies={comparedStudies}
          selectedStudy={selectedStudy}
          onSelectStudy={setSelectedStudyId}
          audienceMode={audienceMode}
        />

        {/* Row 5: Evidence Trace & AI Assistant */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            {selectedStudy && (
              <EvidenceTrace
                study={selectedStudy}
                audienceMode={audienceMode}
              />
            )}
          </div>
          <div id="ai-assistant" className="lg:col-span-5">
            <AiAssistant
              studies={filteredStudies}
              selectedStudy={selectedStudy}
              audienceMode={audienceMode}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
