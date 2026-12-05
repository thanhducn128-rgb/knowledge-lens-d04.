import React, { useEffect, useMemo, useState } from 'react';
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

class SectionErrorBoundary extends React.Component<
  { name: string; children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { name: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-xs text-amber-900">
          Thành phần <strong>{this.props.name}</strong> gặp sự cố: {this.state.message}
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const defaultOrganism = ORGANISM_OPTIONS[0]?.value ?? 'Mus musculus';

  const [filter, setFilter] = useState<StudyFilter>({
    organism: defaultOrganism,
    tissue: 'ALL',
    condition: 'ALL',
    query: '',
  });

  const [audienceMode, setAudienceMode] = useState<AudienceMode>('researcher');

  const filteredStudies = useMemo(
    () => filterStudies(NASA_STUDIES, filter),
    [filter]
  );

  const [selectedStudyId, setSelectedStudyId] = useState<string>('OSD-47');
  const [comparedIds, setComparedIds] = useState<string[]>([
    'OSD-47',
    'OSD-48',
    'OSD-137',
  ]);

  // Đồng bộ nghiên cứu đang chọn khi đổi bộ lọc chủng loại / cơ quan / điều kiện
  useEffect(() => {
    if (filteredStudies.length === 0) return;
    if (!filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  // Khi đổi chủng loại / cơ quan / điều kiện lọc, giữ các bài thuộc nhóm đang lọc trong bảng đối chiếu
  useEffect(() => {
    const allowedSet = new Set(filteredStudies.map((s) => s.id));
    setComparedIds((prev) => {
      const valid = prev.filter((id) => allowedSet.has(id));
      if (valid.length > 0) return valid;
      return filteredStudies.slice(0, 3).map((s) => s.id);
    });
  }, [filteredStudies]);

  const selectedStudy: NasaStudy | undefined = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0],
    [filteredStudies, selectedStudyId]
  );

  const comparedStudies: NasaStudy[] = useMemo(
    () =>
      comparedIds
        .map((id) => filteredStudies.find((s) => s.id === id))
        .filter((s): s is NasaStudy => Boolean(s)),
    [comparedIds, filteredStudies]
  );

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddAllFilteredToCompare = () => {
    setComparedIds(filteredStudies.map((s) => s.id));
  };

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  const handleSelectPreset = (presetFilter: StudyFilter) => {
    setFilter({
      ...presetFilter,
      organism:
        presetFilter.organism === 'ALL'
          ? defaultOrganism
          : presetFilter.organism,
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-slate-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0B1E3B] text-teal-300 font-mono font-bold text-sm flex items-center justify-center shrink-0">
              KL
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 tracking-tight truncate">
                  Knowledge Lens
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-teal-50 text-teal-800 border border-teal-200">
                  NASA OSDR · Verified Corpus
                </span>
              </div>
            </div>
          </div>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600"
          >
            <a href="#distribution-charts" className="hover:text-teal-800 transition-colors">
              Phân bố nhóm lọc
            </a>
            <a href="#evidence-map" className="hover:text-teal-800 transition-colors">
              Đồ thị tri thức
            </a>
            <a href="#evidence-comparison" className="hover:text-teal-800 transition-colors">
              Đối chiếu ({comparedStudies.length})
            </a>
            <a href="#dynamic-impact" className="hover:text-teal-800 transition-colors">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-teal-800 transition-colors">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Chế độ hiển thị nội dung"
              className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs"
            >
              <button
                type="button"
                onClick={() => setAudienceMode('general')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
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
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  audienceMode === 'researcher'
                    ? 'bg-[#0B1E3B] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Nghiên cứu
              </button>
            </div>

            <a
              href="https://osdr.nasa.gov/bio/repo/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1E3B] text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Kho dữ liệu OSDR
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* HÀNG 1: 1. Corpus Explorer (Trái) + Thống kê Phân bố Nhóm Nghiên cứu Đang Lọc (Phải) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-3 flex flex-col">
            <SectionErrorBoundary name="1. Corpus Explorer">
              <CorpusExplorer
                filter={filter}
                filters={filter}
                onChangeFilter={setFilter}
                onFilterChange={setFilter}
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                totalCount={NASA_STUDIES.length}
                selectedStudyId={selectedStudyId}
                onSelectStudy={setSelectedStudyId}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
                onSelectPreset={handleSelectPreset}
              />
            </SectionErrorBoundary>
          </div>

          <div id="distribution-charts" className="lg:col-span-9 flex flex-col">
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

        {/* HÀNG 2 & 3: Cột trái (Đồ thị nghiên cứu + Đối chiếu nghiên cứu đã chọn) | Cột phải (Nghiên cứu gốc + Trợ lý AI) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* CỘT TRÁI (8/12): Đồ thị nghiên cứu ở trên + Đối chiếu nghiên cứu đã chọn ở ngay dưới */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div id="evidence-map">
              <SectionErrorBoundary name="2. Đồ thị Bằng chứng">
                <EvidenceMap
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  filter={filter}
                  selectedStudyId={selectedStudyId}
                  onSelectStudy={setSelectedStudyId}
                />
              </SectionErrorBoundary>
            </div>

            <div id="evidence-comparison">
              <SectionErrorBoundary name="3. Đối chiếu nghiên cứu đã chọn">
                <EvidenceComparison
                  studies={filteredStudies}
                  allStudies={filteredStudies}
                  availableStudies={filteredStudies}
                  comparedStudies={comparedStudies}
                  selectedStudy={selectedStudy}
                  onToggleCompare={handleToggleCompare}
                  onAddAll={handleAddAllFilteredToCompare}
                  onClearAll={handleClearCompare}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>

          {/* CỘT PHẢI (4/12): Nghiên cứu gốc ở trên + 4. AI Research Assistant ở ngay dưới */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <SectionErrorBoundary name="Nghiên cứu gốc">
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
                  filteredStudies={filteredStudies}
                  selectedStudy={selectedStudy}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>
        </div>

        {/* HÀNG 4 (CUỐI TRANG): Biểu đồ Động Kết quả Thí nghiệm — chỉ vẽ các bài trong Bảng Đối chiếu VÀ có đủ dữ liệu định lượng */}
        <SectionErrorBoundary name="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SectionErrorBoundary>
      </main>
    </div>
  );
}

export default App;
