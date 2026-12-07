import React, { useState, useMemo, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import {
  NASA_STUDIES,
  ORGANISM_OPTIONS,
  TISSUE_OPTIONS,
  CONDITION_OPTIONS,
  NasaStudy,
  FilterState,
} from './data/nasaStudies';
import { CorpusExplorer } from './components/CorpusExplorer';
import { DistributionChartsSection } from './components/DistributionChartsSection';
import { EvidenceMap } from './components/EvidenceMap';
import { EvidenceComparison } from './components/EvidenceComparison';
import { DynamicImpactSection } from './components/DynamicImpactSection';
import {
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Send,
  Layers,
  Database,
  AlertTriangle,
  Bot,
  User,
  Loader2,
} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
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

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SectionErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
          <div className="font-semibold flex items-center gap-1.5 mb-1">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            {this.props.fallbackTitle || 'Thành phần đang tải lại dữ liệu'}
          </div>
          <p className="text-amber-700">{this.state.errorMsg}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

function RealGeminiAssistant({
  filteredStudies,
  selectedStudy,
}: {
  filteredStudies: NasaStudy[];
  selectedStudy: NasaStudy;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Xin chào! Tôi là Trợ lý AI Phân tích Dữ liệu NASA OSDR (kết nối Gemini API). Hãy đặt câu hỏi về nhóm ${filteredStudies.length} nghiên cứu đang lọc hoặc nghiên cứu ${selectedStudy.osdId} bạn đang chọn.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const suggestions = [
    'Tóm tắt tác động của vi trọng lực trong nhóm nghiên cứu đang lọc?',
    'So sánh mức độ tích tụ mỡ gan giữa OSD-47, OSD-48 và OSD-137?',
    'Những nghiên cứu nào trong nhóm này còn thiếu chỉ số thống kê?',
  ];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          question: query,
          selectedStudyId: selectedStudy.osdId,
          filteredStudyIds: filteredStudies.map((s) => s.osdId),
          context: {
            selectedStudy,
            filteredStudies,
            allStudies: NASA_STUDIES,
          },
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.message ||
            `Lỗi máy chủ (${response.status}). Kiểm tra lại GEMINI_API_KEY trên Render.`
        );
      }

      const replyText =
        data.reply || data.answer || data.text || data.response || 'Không nhận được nội dung phản hồi.';

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: replyText,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          content: `Lỗi kết nối AI: ${
            err?.message || 'Không thể kết nối tới máy chủ /api/chat. Vui lòng kiểm tra GEMINI_API_KEY trên Render.'
          }`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-600" />
            4. AI Research Assistant
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng hợp tri thức có dẫn chiếu mã OSD & DOI gốc
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold shrink-0">
          {filteredStudies.length} nguồn
        </span>
      </div>

      <div className="flex flex-col gap-1.5 mb-3">
        {suggestions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isLoading}
            onClick={() => handleSend(q)}
            className="text-left text-xs px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-200 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="h-[230px] overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 mb-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  m.isError ? 'bg-rose-100 text-rose-600' : 'bg-teal-100 text-teal-700'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-slate-900 text-white font-medium'
                  : m.isError
                  ? 'bg-rose-50 border border-rose-200 text-rose-800'
                  : 'bg-white border border-slate-200 text-slate-800 shadow-2xs'
              }`}
            >
              {m.content}
            </div>
            {m.role === 'user' && (
              <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-teal-700 px-2 py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Đang tổng hợp dữ liệu từ Gemini AI...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="Hỏi về chỉ số gen, lipid, cơ xương..."
          className="flex-1 text-xs px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-teal-600 bg-white text-slate-800 disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-3.5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold flex items-center gap-1 transition-colors shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          Gửi
        </button>
      </form>
    </div>
  );
}

export function App() {
  const defaultOrganism =
    (ORGANISM_OPTIONS && ORGANISM_OPTIONS.length > 0 && ORGANISM_OPTIONS[0].value) ||
    'Mus musculus';

  const [filter, setFilter] = useState<FilterState>({
    organism: defaultOrganism,
    tissue: 'ALL',
    condition: 'ALL',
    search: '',
  });

  const [audienceMode, setAudienceMode] = useState<'general' | 'researcher'>('researcher');

  const safeStudies = useMemo(() => (Array.isArray(NASA_STUDIES) ? NASA_STUDIES : []), []);

  const filteredStudies = useMemo(() => {
    return safeStudies.filter((study) => {
      if (!study) return false;
      if (filter.organism && study.organism !== filter.organism) return false;
      if (filter.tissue && filter.tissue !== 'ALL' && study.tissue !== filter.tissue) return false;
      if (filter.condition && filter.condition !== 'ALL' && study.condition !== filter.condition)
        return false;
      if (filter.search && filter.search.trim() !== '') {
        const q = filter.search.toLowerCase().trim();
        const haystack = [
          study.osdId,
          study.gldsId,
          study.mission,
          study.title,
          study.organism,
          study.organismVi,
          study.tissue,
          study.tissueVi,
          study.keyFinding,
          study.mechanismNote,
          ...(study.assays || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [safeStudies, filter]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>(() => {
    const first = safeStudies.find((s) => s.organism === defaultOrganism) || safeStudies[0];
    return first ? first.osdId : 'OSD-47';
  });

  const [comparedIds, setComparedIds] = useState<string[]>(() => {
    const initial = safeStudies.filter((s) => s.organism === defaultOrganism).slice(0, 3);
    return initial.map((s) => s.osdId);
  });

  const handleFilterChange = (updater: FilterState | ((prev: FilterState) => FilterState)) => {
    setFilter((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (!next || typeof next !== 'object') return prev;
      if (next.organism !== prev.organism) {
        const nextGroup = safeStudies.filter((s) => s.organism === next.organism);
        if (nextGroup.length > 0) {
          setSelectedStudyId(nextGroup[0].osdId);
          setComparedIds(nextGroup.slice(0, 3).map((s) => s.osdId));
        }
        return {
          ...next,
          tissue: 'ALL',
        };
      }
      return next;
    });
  };

  useEffect(() => {
    if (filteredStudies.length > 0) {
      const stillExists = filteredStudies.some((s) => s.osdId === selectedStudyId);
      if (!stillExists) {
        setSelectedStudyId(filteredStudies[0].osdId);
      }
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy = useMemo(() => {
    return (
      filteredStudies.find((s) => s.osdId === selectedStudyId) ||
      safeStudies.find((s) => s.osdId === selectedStudyId) ||
      filteredStudies[0] ||
      safeStudies[0]
    );
  }, [filteredStudies, safeStudies, selectedStudyId]);

  const comparedStudies = useMemo(() => {
    const filteredIds = new Set(filteredStudies.map((s) => s.osdId));
    return comparedIds
      .filter((id) => filteredIds.has(id))
      .map((id) => safeStudies.find((s) => s.osdId === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [comparedIds, filteredStudies, safeStudies]);

  const handleToggleCompare = (osdId: string) => {
    if (!osdId) return;
    setComparedIds((prev) =>
      prev.includes(osdId) ? prev.filter((id) => id !== osdId) : [...prev, osdId]
    );
  };

  const handleAddCompare = (osdId: string) => {
    if (!osdId) return;
    setComparedIds((prev) => (prev.includes(osdId) ? prev : [...prev, osdId]));
  };

  const handleRemoveCompare = (osdId: string) => {
    setComparedIds((prev) => prev.filter((id) => id !== osdId));
  };

  const handleAddAllFiltered = () => {
    const allFilteredIds = filteredStudies.map((s) => s.osdId);
    setComparedIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
  };

  const handleClearCompare = () => {
    const filteredIds = new Set(filteredStudies.map((s) => s.osdId));
    setComparedIds((prev) => prev.filter((id) => !filteredIds.has(id)));
  };

  const isSelectedCompared = selectedStudy ? comparedIds.includes(selectedStudy.osdId) : false;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base tracking-tight">
                  Knowledge Lens
                </span>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-teal-50 text-teal-700 border border-teal-200">
                  NASA OSDR · D04
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Hệ thống Khai phá & Tổng hợp Tri thức Sinh học Không gian
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#distribution-section" className="hover:text-teal-700 transition-colors">
              Phân bố dữ liệu
            </a>
            <a href="#evidence-map-section" className="hover:text-teal-700 transition-colors">
              Đồ thị nghiên cứu
            </a>
            <a href="#comparison-section" className="hover:text-teal-700 transition-colors">
              Đối chiếu nghiên cứu
            </a>
            <a href="#dynamic-chart-section" className="hover:text-teal-700 transition-colors">
              Biểu đồ động
            </a>
            <a href="#ai-assistant-section" className="hover:text-teal-700 transition-colors">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setAudienceMode('general')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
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
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                audienceMode === 'researcher'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* HÀNG 1: Corpus Explorer (Trái) + Thống kê Phân bố 4 biểu đồ tròn (Phải) */}
        <section id="distribution-section" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3">
            <SectionErrorBoundary fallbackTitle="1. Corpus Explorer">
              <CorpusExplorer
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={safeStudies}
                filter={filter}
                filters={filter}
                onFilterChange={handleFilterChange}
                onChangeFilter={handleFilterChange}
                selectedStudyId={selectedStudy?.osdId || ''}
                onSelectStudy={setSelectedStudyId}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
                organismOptions={ORGANISM_OPTIONS}
                tissueOptions={TISSUE_OPTIONS}
                conditionOptions={CONDITION_OPTIONS}
              />
            </SectionErrorBoundary>
          </div>

          <div className="lg:col-span-9">
            <SectionErrorBoundary fallbackTitle="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudy?.osdId || ''}
                onSelectStudy={setSelectedStudyId}
              />
            </SectionErrorBoundary>
          </div>
        </section>

        {/* HÀNG 2 & 3: Cột trái (Đồ thị nghiên cứu + Bảng Đối chiếu) | Cột phải (Nghiên cứu gốc + Trợ lý AI) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6 min-w-0">
            <div id="evidence-map-section">
              <SectionErrorBoundary fallbackTitle="2. Đồ thị nghiên cứu">
                <EvidenceMap
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  selectedStudy={selectedStudy}
                  selectedStudyId={selectedStudy?.osdId || ''}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>

            <div id="comparison-section">
              <SectionErrorBoundary fallbackTitle="3. Đối chiếu nghiên cứu đã chọn">
                <EvidenceComparison
                  studies={comparedStudies}
                  selectedStudies={comparedStudies}
                  comparedStudies={comparedStudies}
                  availableStudies={filteredStudies}
                  allFilteredStudies={filteredStudies}
                  comparedIds={comparedIds}
                  onAddStudy={handleAddCompare}
                  onRemoveStudy={handleRemoveCompare}
                  onToggleCompare={handleToggleCompare}
                  onAddAll={handleAddAllFiltered}
                  onClearAll={handleClearCompare}
                  onSelectStudy={setSelectedStudyId}
                  audienceMode={audienceMode}
                />
              </SectionErrorBoundary>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            {selectedStudy && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-teal-600" />
                      Nghiên cứu gốc
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Truy vết <span className="font-semibold text-teal-700">{selectedStudy.osdId}</span> ·{' '}
                      {selectedStudy.mission}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleCompare(selectedStudy.osdId)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      isSelectedCompared
                        ? 'bg-teal-50 border-teal-200 text-teal-700'
                        : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isSelectedCompared ? '✓ Đang đối chiếu' : '+ Đối chiếu'}
                  </button>
                </div>

                <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Bài báo:</span>
                    <p className="font-semibold text-slate-800 leading-snug">
                      {selectedStudy.journal} ({selectedStudy.year}) — {selectedStudy.title}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-1">
                    <span className="text-slate-400">DOI:</span>
                    <span className="col-span-2 font-mono text-[11px] text-slate-700 break-all">
                      {selectedStudy.doi || 'Dữ liệu không đủ'}
                    </span>

                    <span className="text-slate-400">Vị trí:</span>
                    <span className="col-span-2 text-slate-700">
                      {selectedStudy.datasetLocation || 'Dữ liệu không đủ'}
                    </span>

                    <span className="text-slate-400">Mức sẵn có:</span>
                    <span className="col-span-2 text-slate-700 font-medium flex items-center gap-1">
                      <Database className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      {selectedStudy.availabilityLabel || selectedStudy.evidenceLevel}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-teal-600" />
                      Cơ chế & ghi chú nghiên cứu
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      {selectedStudy.mechanismNote || selectedStudy.keyFinding}
                    </p>
                  </div>

                  <div className="pt-1">
                    <a
                      href={selectedStudy.osdrUrl || `https://osdr.nasa.gov/bio/repo/data/studies/${selectedStudy.osdId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mở tài liệu gốc (OSDR / DOI)
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div id="ai-assistant-section">
              <SectionErrorBoundary fallbackTitle="4. AI Research Assistant">
                <RealGeminiAssistant
                  filteredStudies={filteredStudies}
                  selectedStudy={selectedStudy}
                />
              </SectionErrorBoundary>
            </div>
          </div>
        </section>

        {/* HÀNG 4: Biểu đồ Động cuối trang */}
        <section id="dynamic-chart-section">
          <SectionErrorBoundary fallbackTitle="Biểu đồ Động Kết quả Thí nghiệm">
            <DynamicImpactSection
              studies={comparedStudies}
              comparedStudies={comparedStudies}
              filteredStudies={filteredStudies}
              selectedStudy={selectedStudy}
              selectedStudyId={selectedStudy?.osdId || ''}
              onSelectStudy={setSelectedStudyId}
              audienceMode={audienceMode}
            />
          </SectionErrorBoundary>
        </section>
      </main>

      <footer className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8 pt-2 text-center">
        <p className="text-xs font-medium text-slate-400">Nhóm 7 - SAE1 - K71</p>
      </footer>
    </div>
  );
}

export default App;
