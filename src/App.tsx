import React, { useEffect, useMemo, useState } from 'react';
import {
  AudienceMode,
  CONDITION_OPTIONS,
  NASA_STUDIES,
  NasaStudy,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
} from './data/nasaStudies';
import { filterStudies } from './utils/knowledgeEngine';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceTrace } from './components/EvidenceTrace';
import { EvidenceComparison } from './components/EvidenceComparison';
import { AiAssistant } from './components/AiAssistant';
import { DynamicImpactSection } from './components/DynamicImpactSection';

class SectionErrorBoundary extends React.Component<
  { name: string; children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { name: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị thành phần' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <div className="font-bold">Thành phần "{this.props.name}" gặp sự cố:</div>
          <div className="font-mono mt-1">{this.state.message}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const defaultOrganism =
    ORGANISM_OPTIONS.find((o) => o.value !== 'ALL')?.value || 'Mus musculus';

  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');
  const [organism, setOrganism] = useState<string>(defaultOrganism);
  const [tissue, setTissue] = useState<string>('ALL');
  const [condition, setCondition] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparedIds, setComparedIds] = useState<string[]>(['OSD-47', 'OSD-48']);

  const filter = useMemo(
    () => ({
      organism,
      tissue,
      condition,
      query: searchQuery,
    }),
    [organism, tissue, condition, searchQuery]
  );

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, filter),
    [filter]
  );

  // Tự động đồng bộ bài đang chọn khi bộ lọc thay đổi
  useEffect(() => {
    if (filteredStudies.length === 0) return;
    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  // Chỉ giữ lại các bài đối chiếu thuộc nhóm đang lọc hiện tại
  useEffect(() => {
    const validSet = new Set(filteredStudies.map((s) => s.id));
    setComparedIds((prev) => {
      const kept = prev.filter((id) => validSet.has(id));
      if (kept.length > 0) return kept;
      return filteredStudies.slice(0, 2).map((s) => s.id);
    });
  }, [filteredStudies]);

  const selectedStudy: NasaStudy | undefined = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0],
    [filteredStudies, selectedStudyId]
  );

  const comparedStudies: NasaStudy[] = useMemo(() => {
    const mapById = new Map(filteredStudies.map((s) => [s.id, s]));
    return comparedIds
      .map((id) => mapById.get(id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [filteredStudies, comparedIds]);

  const handleAddCompare = (id: string) => {
    if (!id) return;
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
    setComparedIds(filteredStudies.map((s) => s.id));
  };

  const handleClearAllCompare = () => {
    setComparedIds([]);
  };

  const handleOrganismChange = (nextOrg: string) => {
    setOrganism(nextOrg);
    setTissue('ALL');
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#0B1E3B] text-white border-b border-slate-800 shadow-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/40 flex items-center justify-center font-mono font-bold text-teal-300 text-xs shrink-0">
              KL
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base tracking-tight">
                  Knowledge Lens
                </span>
                <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 border border-teal-400/30">
                  NASA OSDR · Verified Corpus
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate hidden md:block">
                Hệ thống Khám phá, Đối chiếu &amp; Truy vết Bằng chứng Sinh học Vũ trụ
              </p>
            </div>
          </div>

          <nav
            aria-label="Điều hướng nhanh"
            className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-300"
          >
            <a href="#corpus-distribution" className="hover:text-white transition-colors">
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

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-slate-900/80 p-0.5 rounded-lg border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setAudienceMode('general')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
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
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  audienceMode === 'researcher'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Nghiên cứu
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* HÀNG 1: 1. Corpus Explorer (Trái) + Thống kê Phân bố Nhóm Nghiên cứu (Phải) */}
        <section
          id="corpus-distribution"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          <div className="lg:col-span-3 flex flex-col">
            <SectionErrorBoundary name="1. Corpus Explorer">
              <CorpusExplorer
                allStudies={NASA_STUDIES}
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                filter={filter}
                filters={filter}
                organism={organism}
                tissue={tissue}
                condition={condition}
                searchQuery={searchQuery}
                onOrganismChange={handleOrganismChange}
                onTissueChange={setTissue}
                onConditionChange={setCondition}
                onSearchChange={setSearchQuery}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
                organismOptions={ORGANISM_OPTIONS}
                tissueOptions={TISSUE_OPTIONS}
                conditionOptions={CONDITION_OPTIONS}
              />
            </SectionErrorBoundary>
          </div>

          <div className="lg:col-span-9 flex flex-col">
            <SectionErrorBoundary name="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
              />
            </SectionErrorBoundary>
          </div>
        </section>

        {/* HÀNG 2 & 3: Cột trái (Đồ thị nghiên cứu + Đối chiếu đã chọn) | Cột phải (Nghiên cứu gốc + AI Assistant) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Cột Trái: Đồ thị nghiên cứu ở trên + Đối chiếu nghiên cứu ở dưới */}
          <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
            <div id="evidence-map">
              <SectionErrorBoundary name="2. Đồ thị Bằng chứng">
                <EvidenceMap
                  studies={filteredStudies}
                  filter={filter}
                  selectedStudyId={selectedStudyId}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>

            <div id="evidence-comparison">
              <SectionErrorBoundary name="3. Đối chiếu nghiên cứu đã chọn">
                <EvidenceComparison
                  availableStudies={filteredStudies}
                  comparedStudies={comparedStudies}
                  selectedStudyId={selectedStudyId}
                  onSelectStudy={setSelectedStudyId}
                  onAddStudy={handleAddCompare}
                  onRemoveStudy={handleRemoveCompare}
                  onAddAll={handleAddAllFiltered}
                  onClearAll={handleClearAllCompare}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>

          {/* Cột Phải: Nghiên cứu gốc ở trên + 4. AI Research Assistant ở dưới */}
          <div className="lg:col-span-4 flex flex-col gap-5 min-w-0">
            <SectionErrorBoundary name="Nghiên cứu gốc (Truy vết)">
              <EvidenceTrace
                study={selectedStudy}
                selectedStudy={selectedStudy}
                isCompared={
                  selectedStudy ? comparedIds.includes(selectedStudy.id) : false
                }
                onToggleCompare={handleToggleCompare}
                audienceMode={audienceMode}
              />
            </SectionErrorBoundary>

            <div id="ai-assistant">
              <SectionErrorBoundary name="4. AI Research Assistant">
                <AiAssistant
                  studies={filteredStudies}
                  selectedStudy={selectedStudy}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>
        </section>

        {/* HÀNG 4: Biểu đồ Động Kết quả Thí nghiệm & Tác động Sinh học Không gian */}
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
