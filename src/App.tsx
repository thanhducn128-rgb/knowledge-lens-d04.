import React, { useState, useMemo, useEffect, Component, ErrorInfo, ReactNode } from "react";
import { NASA_STUDIES, StudyRecord } from "./data/nasaStudies";
import CorpusExplorer from "./components/CorpusExplorer";
import DistributionChartsSection from "./components/DistributionChartsSection";
import EvidenceMap from "./components/EvidenceMap";
import EvidenceComparison from "./components/EvidenceComparison";
import DynamicImpactSection from "./components/DynamicImpactSection";
import { ExternalLink, FileText, Sparkles, Send, Bot, AlertCircle, CheckCircle2, Plus } from "lucide-react";

interface ErrorBoundaryProps {
  title: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class SectionErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || "Lỗi hiển thị không xác định" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Lỗi tại ${this.props.title}:`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <span className="font-semibold">Thành phần "{this.props.title}" gặp sự cố:</span> {this.state.errorMessage}
        </div>
      );
    }
    return this.props.children;
  }
}

export interface FilterState {
  organism: string;
  tissue: string;
  condition: string;
  search: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const BuiltInAiAssistant: React.FC<{
  filteredStudies: StudyRecord[];
  selectedStudy: StudyRecord;
}> = ({ filteredStudies, selectedStudy }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Xin chào! Tôi là Trợ lý AI Phân tích Dữ liệu NASA OSDR (sử dụng Gemini AI). Bạn có thể hỏi bất kỳ câu hỏi nào về nhóm nghiên cứu đang lọc hoặc mã OSD bất kỳ."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const quickPrompts = [
    "Tóm tắt tác động của vi trọng lực trong nhóm nghiên cứu đang lọc?",
    "So sánh các nghiên cứu có đủ số liệu định lượng trong nhóm này?",
    "Những nghiên cứu nào trong nhóm này còn thiếu chỉ số thống kê?"
  ];

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: query }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const compactContext = {
        selectedStudyId: selectedStudy?.id,
        filteredCount: filteredStudies.length,
        studies: filteredStudies.map((s) => ({
          id: s.id,
          mission: s.mission,
          organism: s.organism,
          strain: s.strain,
          tissue: s.tissue,
          duration: s.duration,
          assays: s.assays,
          fltChangePct: s.fltChangePct,
          pValue: s.pValue,
          keyFinding: s.keyFinding,
          mechanismNote: s.mechanismNote,
          evidenceLevel: s.evidenceLevel,
          doi: s.doi
        }))
      };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          context: compactContext
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.error || `Lỗi kết nối máy chủ (${res.status})`,
            isError: true
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply || data.answer || "Không nhận được nội dung phản hồi."
          }
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Lỗi mạng khi gọi Gemini API: ${err?.message || "Không thể kết nối máy chủ"}`,
          isError: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">4. AI Research Assistant</h2>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          {filteredStudies.length} nguồn
        </span>
      </div>
      <p className="text-xs text-slate-500 mb-3">
        Tổng hợp tri thức có dẫn chiếu mã OSD & DOI gốc
      </p>

      <div className="flex flex-col gap-1.5 mb-3">
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="text-left text-xs text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 rounded-xl px-3 py-2 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="h-64 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 mb-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-slate-900 text-white"
                  : m.isError
                  ? "bg-rose-50 text-rose-800 border border-rose-200"
                  : "bg-white text-slate-800 border border-slate-200 shadow-xs"
              }`}
            >
              {m.isError && (
                <div className="flex items-center gap-1 font-semibold mb-1 text-rose-700">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Thông báo lỗi API</span>
                </div>
              )}
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 px-2">
            <Bot className="w-4 h-4 animate-pulse text-emerald-600" />
            <span>Gemini AI đang tổng hợp dữ liệu...</span>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi về mã OSD, cơ chế sinh học..."
          className="flex-1 text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl p-2.5 transition-colors disabled:opacity-40"
          title="Gửi câu hỏi"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default function App() {
  const safeStudies = useMemo(() => (Array.isArray(NASA_STUDIES) ? NASA_STUDIES : []), []);

  const defaultOrganism = useMemo(() => {
    const found = safeStudies.find((s) => s.organism === "Mus musculus");
    return found ? found.organism : safeStudies[0]?.organism || "Mus musculus";
  }, [safeStudies]);

  const [filter, setFilter] = useState<FilterState>({
    organism: defaultOrganism,
    tissue: "ALL",
    condition: "ALL",
    search: ""
  });

  const filteredStudies = useMemo(() => {
    return safeStudies.filter((study) => {
      if (filter.organism && filter.organism !== "ALL" && study.organism !== filter.organism) {
        return false;
      }
      if (filter.tissue && filter.tissue !== "ALL" && study.tissue !== filter.tissue) {
        return false;
      }
      if (filter.condition && filter.condition !== "ALL" && study.condition !== filter.condition) {
        return false;
      }
      if (filter.search && filter.search.trim() !== "") {
        const q = filter.search.toLowerCase().trim();
        const hay = `${study.id} ${study.mission} ${study.organism} ${study.strain} ${study.tissue} ${study.keyFinding} ${study.title}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [safeStudies, filter]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>(() => safeStudies[0]?.id || "OSD-47");

  useEffect(() => {
    if (filteredStudies.length > 0 && !filteredStudies.some((s) => s.id === selectedStudyId)) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy = useMemo(() => {
    return (
      filteredStudies.find((s) => s.id === selectedStudyId) ||
      filteredStudies[0] ||
      safeStudies[0]
    );
  }, [filteredStudies, selectedStudyId, safeStudies]);

  const [comparedIds, setComparedIds] = useState<string[]>(() => {
    return safeStudies
      .filter((s) => s.organism === defaultOrganism)
      .slice(0, 3)
      .map((s) => s.id);
  });

  const handleFilterChange = (next: Partial<FilterState> | FilterState) => {
    setFilter((prev) => {
      const updated = { ...prev, ...next };
      if (next.organism && next.organism !== prev.organism) {
        updated.tissue = "ALL";
        const nextGroupIds = safeStudies
          .filter((s) => s.organism === next.organism)
          .slice(0, 3)
          .map((s) => s.id);
        setComparedIds(nextGroupIds);
      }
      return updated;
    });
  };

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
    setComparedIds((prev) => {
      const merged = new Set(prev);
      filteredStudies.forEach((s) => merged.add(s.id));
      return Array.from(merged);
    });
  };

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  const comparedStudies = useMemo(() => {
    return comparedIds
      .map((id) => safeStudies.find((s) => s.id === id))
      .filter((s): s is StudyRecord => Boolean(s));
  }, [comparedIds, safeStudies]);

  const isSelectedCompared = selectedStudy ? comparedIds.includes(selectedStudy.id) : false;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 tracking-tight">
                  Knowledge Lens
                </h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  NASA OSDR D04
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Space Biology Knowledge Engine • Đối chiếu bằng chứng & Truy vết nguồn gốc
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium">
              Đang lọc: <strong>{filteredStudies.length}</strong>/{safeStudies.length} nghiên cứu
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Hàng 1: Corpus Explorer (trái) + Thống kê phân bố (phải) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4">
            <SectionErrorBoundary title="1. Corpus Explorer">
              <CorpusExplorer
                studies={safeStudies}
                allStudies={safeStudies}
                filteredStudies={filteredStudies}
                filter={filter}
                filters={filter}
                onFilterChange={handleFilterChange}
                onChangeFilter={handleFilterChange}
                selectedStudyId={selectedStudy?.id || ""}
                selectedStudy={selectedStudy}
                onSelectStudy={(idOrStudy: string | StudyRecord) => {
                  const id = typeof idOrStudy === "string" ? idOrStudy : idOrStudy?.id;
                  if (id) setSelectedStudyId(id);
                }}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
                onAddCompare={handleAddCompare}
              />
            </SectionErrorBoundary>
          </div>

          <div className="lg:col-span-8">
            <SectionErrorBoundary title="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudy?.id || ""}
                onSelectStudy={(idOrStudy: string | StudyRecord) => {
                  const id = typeof idOrStudy === "string" ? idOrStudy : idOrStudy?.id;
                  if (id) setSelectedStudyId(id);
                }}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* Hàng 2 & 3: Cột trái (Đồ thị nghiên cứu + Bảng đối chiếu) | Cột phải (Nghiên cứu gốc + AI Assistant) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <SectionErrorBoundary title="Đồ thị nghiên cứu">
              <EvidenceMap
                study={selectedStudy}
                selectedStudy={selectedStudy}
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={safeStudies}
                filter={filter}
                filters={filter}
                selectedStudyId={selectedStudy?.id || ""}
                onSelectStudy={(idOrStudy: string | StudyRecord) => {
                  const id = typeof idOrStudy === "string" ? idOrStudy : idOrStudy?.id;
                  if (id) setSelectedStudyId(id);
                }}
              />
            </SectionErrorBoundary>

            <SectionErrorBoundary title="Đối chiếu nghiên cứu đã chọn">
              <EvidenceComparison
                comparedStudies={comparedStudies}
                selectedStudies={comparedStudies}
                comparedIds={comparedIds}
                availableStudies={filteredStudies}
                filteredStudies={filteredStudies}
                allStudies={safeStudies}
                onAddStudy={handleAddCompare}
                onAddCompare={handleAddCompare}
                onRemoveStudy={handleRemoveCompare}
                onRemoveCompare={handleRemoveCompare}
                onAddAll={handleAddAllFiltered}
                onClearAll={handleClearCompare}
                selectedStudyId={selectedStudy?.id || ""}
                onSelectStudy={(id: string) => setSelectedStudyId(id)}
              />
            </SectionErrorBoundary>
          </div>

          <div className="lg:col-span-4 space-y-6">
            {selectedStudy && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Nghiên cứu gốc</h2>
                    <p className="text-xs text-slate-500">
                      Truy vết {selectedStudy.id} • {selectedStudy.mission}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(selectedStudy.id)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                      isSelectedCompared
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    {isSelectedCompared ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đang đối chiếu</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Đối chiếu</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs mb-3">
                  <div>
                    <span className="text-slate-500">Bài báo: </span>
                    <span className="font-semibold text-slate-800">{selectedStudy.title}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">DOI:</span>
                    <span className="font-mono text-[11px] text-slate-800">
                      {selectedStudy.doi || "Dữ liệu không đủ"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Mức sẵn có:</span>
                    <span className="font-semibold text-emerald-700">
                      {selectedStudy.evidenceLevel || "Dữ liệu NASA OSDR"}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5 mb-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Cơ chế & ghi chú nghiên cứu</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedStudy.mechanismNote || selectedStudy.keyFinding}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={selectedStudy.osdrUrl || `https://osdr.nasa.gov/bio/repo/data/studies/${selectedStudy.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors"
                  >
                    <span>NASA OSDR</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={
                      selectedStudy.paperUrl ||
                      (selectedStudy.doi && selectedStudy.doi !== "Dữ liệu không đủ"
                        ? `https://doi.org/${selectedStudy.doi}`
                        : `https://osdr.nasa.gov/bio/repo/data/studies/${selectedStudy.id}`)
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors"
                  >
                    <span>Bài báo gốc</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            <SectionErrorBoundary title="4. AI Research Assistant">
              <BuiltInAiAssistant
                filteredStudies={filteredStudies}
                selectedStudy={selectedStudy}
              />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* Hàng 4: Biểu đồ động */}
        <SectionErrorBoundary title="Biểu đồ Động Kết quả Thí nghiệm">
          <DynamicImpactSection
            studies={comparedStudies}
            comparedStudies={comparedStudies}
            filteredStudies={filteredStudies}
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
