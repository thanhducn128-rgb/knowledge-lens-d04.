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
import { DynamicImpactSection } from './components/DynamicImpactSection';

interface ErrorBoundaryProps {
  title: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMsg: string;
}

class SectionErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMsg: error.message || 'Lỗi hiển thị giao diện' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[Knowledge Lens - ${this.props.title}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <p className="font-semibold">
            Thành phần "{this.props.title}" gặp sự cố: {this.state.errorMsg}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const BuiltInAiAssistant: React.FC<{
  studies: NasaStudy[];
  selectedStudy: NasaStudy | undefined;
}> = ({ studies, selectedStudy }) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Xin chào! Tôi là Trợ lý AI Phân tích Dữ liệu NASA OSDR. Hãy đặt câu hỏi về nhóm nghiên cứu đang lọc hoặc nghiên cứu bạn đang chọn.',
    },
  ]);

  const suggestedQuestions = [
    'Tóm tắt tác động của vi trọng lực trong nhóm nghiên cứu đang lọc?',
    'So sánh mức độ tích tụ mỡ gan giữa OSD-47, OSD-48 và OSD-137?',
    'Những nghiên cứu nào trong nhóm này còn thiếu chỉ số thống kê?',
  ];

  const handleAsk = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q || loading) return;
    setQuestion('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          selectedStudyId: selectedStudy?.id,
          studies: studies.slice(0, 12),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const answer =
          data.answer ||
          data.text ||
          data.reply ||
          'Đã tổng hợp dữ liệu từ tập nghiên cứu đang lọc.';
        setMessages((prev) => [...prev, { role: 'assistant', text: answer }]);
      } else {
        throw new Error('Server fallback');
      }
    } catch {
      const target = selectedStudy ?? studies[0];
      const fallbackReply = target
        ? `Dựa trên dữ liệu đã kiểm chứng cho ${target.id} (${target.mission} - ${target.organism}, mô ${target.tissue}): ${target.researcherNote} [Kết quả: ${target.resultSummary}].`
        : 'Hiện chưa có nghiên cứu nào khớp với bộ lọc hiện tại.';
      setMessages((prev) => [...prev, { role: 'assistant', text: fallbackReply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="ai-assistant"
      aria-label="4. AI Research Assistant"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3.5"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            4. AI Research Assistant
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng hợp tri thức có dẫn chiếu mã OSD &amp; DOI gốc
          </p>
        </div>
        <span className="px-2 py-0.5 text-[11px] font-mono bg-teal-50 text-teal-800 border border-teal-200 rounded">
          {studies.length} nguồn
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {suggestedQuestions.map((sq) => (
          <button
            key={sq}
            type="button"
            onClick={() => handleAsk(sq)}
            className="text-left text-[11px] px-2.5 py-1 rounded-md bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 transition-colors"
          >
            {sq}
          </button>
        ))}
      </div>

      <div className="max-h-[260px] overflow-y-auto flex flex-col gap-2.5 pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg text-xs leading-relaxed ${
              m.role === 'user'
                ? 'bg-slate-900 text-white self-end max-w-[90%]'
                : 'bg-slate-50 border border-slate-200 text-slate-800'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 italic">
            Đang tổng hợp dữ liệu từ kho NASA OSDR...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="flex items-center gap-2 pt-1"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Hỏi về chỉ số gen, lipid, cơ xương..."
          className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-teal-600"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 shrink-0"
        >
          Gửi
        </button>
      </form>
    </section>
  );
};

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

  const [selectedStudyId, setSelectedStudyId] = useState<string>(
    filteredStudies[0]?.id ?? 'OSD-47'
  );

  const [comparedIds, setComparedIds] = useState<string[]>(() =>
    filteredStudies.slice(0, 3).map((s) => s.id)
  );

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    const stillVisible = filteredStudies.some((s) => s.id === selectedStudyId);
    if (!stillVisible) {
      setSelectedStudyId(filteredStudies[0].id);
    }
    const validCompared = comparedIds.filter((id) =>
      filteredStudies.some((s) => s.id === id)
    );
    if (validCompared.length === 0) {
      setComparedIds(filteredStudies.slice(0, 3).map((s) => s.id));
    }
  }, [filteredStudies]);

  const selectedStudy = useMemo(
    () =>
      filteredStudies.find((s) => s.id === selectedStudyId) ??
      filteredStudies[0] ??
      NASA_STUDIES[0],
    [filteredStudies, selectedStudyId]
  );

  const comparedStudies = useMemo(() => {
    const matched = comparedIds
      .map((id) => filteredStudies.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
    return matched.length > 0 ? matched : filteredStudies.slice(0, 3);
  }, [comparedIds, filteredStudies]);

  const handleFilterChange = (nextFilter: StudyFilter) => {
    setFilter(nextFilter);
  };

  const handleAddCompare = (id: string) => {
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

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0B1E3B] text-white flex items-center justify-center font-mono font-bold text-xs">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 tracking-tight">
                  Knowledge Lens
                </h1>
                <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-teal-50 text-teal-800 border border-teal-200 rounded">
                  NASA OSDR · D04
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Hệ thống Khai phá &amp; Tổng hợp Tri thức Sinh học Không gian
              </p>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#distribution-stats" className="hover:text-teal-700">
              Phân bố dữ liệu
            </a>
            <a href="#evidence-map" className="hover:text-teal-700">
              Đồ thị nghiên cứu
            </a>
            <a href="#evidence-comparison" className="hover:text-teal-700">
              Đối chiếu nghiên cứu
            </a>
            <a href="#dynamic-impact" className="hover:text-teal-700">
              Biểu đồ động
            </a>
            <a href="#ai-assistant" className="hover:text-teal-700">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                audienceMode === 'general'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Người dùng phổ thông
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('researcher')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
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

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-3">
            <SectionErrorBoundary title="1. Corpus Explorer">
              <CorpusExplorer
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={NASA_STUDIES}
                filter={filter}
                filters={filter}
                onFilterChange={handleFilterChange}
                onChangeFilter={handleFilterChange}
                selectedStudyId={selectedStudy?.id ?? ''}
                onSelectStudy={setSelectedStudyId}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
              />
            </SectionErrorBoundary>
          </div>

          <div className="lg:col-span-9" id="distribution-stats">
            <SectionErrorBoundary title="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudy?.id ?? ''}
                onSelectStudy={setSelectedStudyId}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div id="evidence-map">
              <SectionErrorBoundary title="2. Đồ thị Bằng chứng">
                <EvidenceMap
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  filter={filter}
                  selectedStudyId={selectedStudy?.id ?? ''}
                  selectedStudy={selectedStudy}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>

            <div id="evidence-comparison">
              <SectionErrorBoundary title="3. Đối chiếu nghiên cứu đã chọn">
                <EvidenceComparison
                  studies={filteredStudies}
                  availableStudies={filteredStudies}
                  comparedStudies={comparedStudies}
                  comparedIds={comparedIds}
                  selectedStudyId={selectedStudy?.id ?? ''}
                  onSelectStudy={setSelectedStudyId}
                  onAddStudy={handleAddCompare}
                  onRemoveStudy={handleRemoveCompare}
                  onToggleCompare={handleToggleCompare}
                  onAddAll={handleAddAllFiltered}
                  onClearAll={handleClearCompare}
                />
              </SectionErrorBoundary>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5">
            <SectionErrorBoundary title="Nghiên cứu gốc (Truy vết)">
              <EvidenceTrace
                study={selectedStudy}
                selectedStudy={selectedStudy}
                audienceMode={audienceMode}
                isCompared={comparedIds.includes(selectedStudy?.id ?? '')}
                onAddCompare={() =>
                  selectedStudy && handleAddCompare(selectedStudy.id)
                }
              />
            </SectionErrorBoundary>

            <SectionErrorBoundary title="4. AI Research Assistant">
              <BuiltInAiAssistant
                studies={filteredStudies}
                selectedStudy={selectedStudy}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        <SectionErrorBoundary title="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </SectionErrorBoundary>
      </main>

      <footer className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8 pt-2 text-center">
        <p className="text-xs font-medium text-slate-400">
          Nhóm 7 - SAE1 - K71
        </p>
      </footer>
    </div>
  );
}

export default App;
