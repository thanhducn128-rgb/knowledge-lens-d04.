import React, { useState, useMemo, useEffect, Component, ErrorInfo, ReactNode } from "react";
import { NASA_STUDIES } from "./data/nasaStudies";
import { CorpusExplorer, FilterState } from "./components/CorpusExplorer";
import { DistributionChartsSection } from "./components/DistributionChartsSection";
import { EvidenceMap } from "./components/EvidenceMap";
import { EvidenceComparison } from "./components/EvidenceComparison";
import { DynamicImpactSection } from "./components/DynamicImpactSection";
import { ExternalLink, Send, Sparkles, Check, Plus, FileText, AlertCircle } from "lucide-react";

class ErrorBoundary extends Component<
  { name: string; children: ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { name: string; children: ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message || "Lỗi hiển thị thành phần" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Error in ${this.props.name}:`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs">
          <strong>Thành phần "{this.props.name}" gặp sự cố:</strong> {this.state.errorMsg}
        </div>
      );
    }
    return this.props.children;
  }
}

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
  isError?: boolean;
}

export function App() {
  const allStudies = useMemo(() => (Array.isArray(NASA_STUDIES) ? NASA_STUDIES : []), []);

  const [filter, setFilter] = useState<FilterState>({
    organism: "Mus musculus",
    tissue: "ALL",
    condition: "ALL",
    searchQuery: "",
  });

  const [audienceMode, setAudienceMode] = useState<"public" | "researcher">("researcher");

  const filteredStudies = useMemo(() => {
    const safeOrg = (filter?.organism || "Mus musculus").toLowerCase();
    const safeTissue = filter?.tissue || "ALL";
    const safeCond = filter?.condition || "ALL";
    const safeQuery = (filter?.searchQuery || "").trim().toLowerCase();

    return allStudies.filter((s: any) => {
      const org = String(s?.organism || "").toLowerCase();
      if (!org.includes(safeOrg)) return false;
      if (safeTissue !== "ALL" && String(s?.tissue || "") !== safeTissue) return false;
      if (safeCond !== "ALL" && String(s?.condition || "") !== safeCond) return false;
      if (safeQuery) {
        const hay = `${s?.id || ""} ${s?.title || ""} ${s?.mission || ""} ${s?.tissue || ""} ${s?.mechanism || ""}`.toLowerCase();
        if (!hay.includes(safeQuery)) return false;
      }
      return true;
    });
  }, [allStudies, filter]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>(() => {
    const firstMouse = allStudies.find((s: any) =>
      String(s?.organism || "").toLowerCase().includes("mus musculus")
    );
    return firstMouse?.id || allStudies[0]?.id || "OSD-47";
  });

  const [comparedIds, setComparedIds] = useState<string[]>(() => {
    return allStudies
      .filter((s: any) => String(s?.organism || "").toLowerCase().includes("mus musculus"))
      .slice(0, 3)
      .map((s: any) => String(s.id));
  });

  const handleFilterChange = (nextFilter: FilterState) => {
    const prevOrg = filter.organism;
    setFilter(nextFilter);

    if (nextFilter.organism !== prevOrg) {
      const nextGroup = allStudies.filter((s: any) =>
        String(s?.organism || "").toLowerCase().includes(nextFilter.organism.toLowerCase())
      );
      if (nextGroup.length > 0) {
        setSelectedStudyId(String(nextGroup[0].id));
        setComparedIds(nextGroup.slice(0, 3).map((s: any) => String(s.id)));
      } else {
        setComparedIds([]);
      }
    }
  };

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    const stillExists = filteredStudies.some((s: any) => String(s?.id) === selectedStudyId);
    if (!stillExists) {
      setSelectedStudyId(String(filteredStudies[0].id));
    }
  }, [filteredStudies, selectedStudyId]);

  const selectedStudy = useMemo(() => {
    return (
      filteredStudies.find((s: any) => String(s?.id) === selectedStudyId) ||
      allStudies.find((s: any) => String(s?.id) === selectedStudyId) ||
      filteredStudies[0] ||
      allStudies[0]
    );
  }, [filteredStudies, allStudies, selectedStudyId]);

  const comparedStudies = useMemo(() => {
    const map = new Map(allStudies.map((s: any) => [String(s.id), s]));
    return comparedIds.map((id) => map.get(id)).filter(Boolean);
  }, [allStudies, comparedIds]);

  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCompare = (id: string) => {
    if (!id) return;
    setComparedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRemoveCompare = (id: string) => {
    setComparedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddAllFiltered = () => {
    setComparedIds((prev) => {
      const set = new Set(prev);
      filteredStudies.forEach((s: any) => {
        if (s?.id) set.add(String(s.id));
      });
      return Array.from(set);
    });
  };

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  // Trợ lý AI kết nối trực tiếp tới /api/chat (Gemini API thật trên server.ts)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Xin chào! Tôi là Trợ lý AI Phân tích Dữ liệu NASA OSDR (sử dụng Gemini AI). Bạn có thể hỏi bất kỳ câu hỏi nào về nhóm nghiên cứu đang lọc hoặc mã OSD bất kỳ.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const buildStudyContext = () => {
    return filteredStudies
      .map((s: any) => {
        const pct =
          typeof s?.fltChangePct === "number" && !Number.isNaN(s.fltChangePct)
            ? `${s.fltChangePct > 0 ? "+" : ""}${s.fltChangePct}% (p = ${s.pValue ?? "N/A"})`
            : "Dữ liệu không đủ";
        return `- ${s.id} | Sứ mệnh: ${s.mission || "N/A"} | Sinh vật: ${s.organism || "N/A"} | Mô: ${s.tissue || "N/A"} | Thời gian bay: ${s.duration || "N/A"} | Phương pháp: ${Array.isArray(s.assays) ? s.assays.join(", ") : s.assay || "N/A"} | Kết quả: ${pct} | Cơ chế: ${s.mechanism || s.summary || ""} | DOI: ${s.doi || "N/A"}`;
      })
      .join("\n");
  };

  const sendQuestion = async (rawQuestion?: string) => {
    const q = (rawQuestion ?? chatInput).trim();
    if (!q || isSending) return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    if (!rawQuestion) setChatInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          question: q,
          context: buildStudyContext(),
          selectedStudyId: selectedStudy?.id || "",
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errText =
          data?.error || `Lỗi kết nối máy chủ AI (HTTP ${response.status}). Hãy kiểm tra GEMINI_API_KEY trên Render.`;
        setMessages((prev) => [...prev, { role: "assistant", text: errText, isError: true }]);
      } else {
        const replyText =
          data?.reply || data?.answer || data?.text || "AI không trả về nội dung.";
        setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Không thể kết nối tới máy chủ AI: ${err?.message || "Lỗi mạng"}`,
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const osdrUrl = selectedStudy?.id
    ? `https://osdr.nasa.gov/bio/repo/data/studies/${selectedStudy.id}`
    : "https://osdr.nasa.gov/bio/repo/";

  const doiUrl = selectedStudy?.doi
    ? selectedStudy.doi.startsWith("http")
      ? selectedStudy.doi
      : `https://doi.org/${selectedStudy.doi}`
    : osdrUrl;

  const isSelectedCompared = selectedStudy?.id ? comparedIds.includes(String(selectedStudy.id)) : false;

  return (
    <div className="min-h-screen bg-[#f5f7f6] text-slate-900 font-sans">
      {/* Thanh tiêu đề trên cùng */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base">Knowledge Lens</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  NASA OSDR · D04
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Hệ thống Khai phá &amp; Tổng hợp Tri thức Sinh học Không gian
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#section-distribution" className="hover:text-emerald-700 transition">
              Phân bố dữ liệu
            </a>
            <a href="#section-graph" className="hover:text-emerald-700 transition">
              Đồ thị nghiên cứu
            </a>
            <a href="#section-compare" className="hover:text-emerald-700 transition">
              Đối chiếu nghiên cứu
            </a>
            <a href="#section-dynamic" className="hover:text-emerald-700 transition">
              Biểu đồ động
            </a>
            <a href="#section-ai" className="hover:text-emerald-700 transition">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs">
            <button
              type="button"
              onClick={() => setAudienceMode("public")}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                audienceMode === "public"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Người dùng phổ thông
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode("researcher")}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                audienceMode === "researcher"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* HÀNG 1: Corpus Explorer (3 cột) + Thống kê phân bố (9 cột) */}
        <section id="section-distribution" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-3">
            <ErrorBoundary name="1. Corpus Explorer">
              <CorpusExplorer
                allStudies={allStudies}
                studies={allStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudy?.id}
                onSelectStudy={setSelectedStudyId}
                filter={filter}
                filters={filter}
                onFilterChange={handleFilterChange}
                onChangeFilter={handleFilterChange}
                comparedIds={comparedIds}
                onToggleCompare={handleToggleCompare}
              />
            </ErrorBoundary>
          </div>

          <div className="lg:col-span-9">
            <ErrorBoundary name="Thống kê Phân bố Nhóm Nghiên cứu">
              <DistributionChartsSection
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudyId={selectedStudy?.id}
                onSelectStudy={setSelectedStudyId}
              />
            </ErrorBoundary>
          </div>
        </section>

        {/* HÀNG 2 & 3: Cột trái (Đồ thị + Bảng đối chiếu) | Cột phải (Nghiên cứu gốc + Trợ lý AI) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái 8 cột */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            <div id="section-graph">
              <ErrorBoundary name="Đồ thị nghiên cứu">
                <EvidenceMap
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  selectedStudy={selectedStudy}
                  study={selectedStudy}
                  selectedStudyId={selectedStudy?.id}
                  onSelectStudy={setSelectedStudyId}
                />
              </ErrorBoundary>
            </div>

            <div id="section-compare">
              <ErrorBoundary name="Đối chiếu nghiên cứu đã chọn">
                <EvidenceComparison
                  studies={filteredStudies}
                  filteredStudies={filteredStudies}
                  allStudies={allStudies}
                  comparedStudies={comparedStudies}
                  selectedStudies={comparedStudies}
                  comparedIds={comparedIds}
                  onAddStudy={handleAddCompare}
                  onRemoveStudy={handleRemoveCompare}
                  onToggleCompare={handleToggleCompare}
                  onAddAll={handleAddAllFiltered}
                  onClearAll={handleClearCompare}
                />
              </ErrorBoundary>
            </div>
          </div>

          {/* Cột phải 4 cột */}
          <div className="lg:col-span-4 space-y-6">
            {/* Nghiên cứu gốc / Truy vết */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Nghiên cứu gốc</h3>
                  <p className="text-xs text-slate-500">
                    Truy vết {selectedStudy?.id || "N/A"} · {selectedStudy?.mission || ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectedStudy?.id && handleToggleCompare(String(selectedStudy.id))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                    isSelectedCompared
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {isSelectedCompared ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Đang đối chiếu
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Thêm đối chiếu
                    </>
                  )}
                </button>
              </div>

              {selectedStudy ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                    <div className="text-slate-500 font-medium">Bài báo:</div>
                    <div className="font-semibold text-slate-900 leading-relaxed">
                      {selectedStudy.publication || selectedStudy.title}
                    </div>
                    <div className="flex justify-between gap-2 pt-1 border-t border-slate-200/60">
                      <span className="text-slate-500">DOI:</span>
                      <span className="font-mono text-slate-800 text-right break-all">
                        {selectedStudy.doi || "Chưa cập nhật"}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 shrink-0">Mức sẵn có:</span>
                      <span className="text-emerald-700 font-medium text-right">
                        {selectedStudy.evidenceLevel || "Dữ liệu NASA OSDR"}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      {audienceMode === "public"
                        ? "Ý nghĩa ứng dụng thực tiễn"
                        : "Cơ chế & ghi chú nghiên cứu"}
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      {audienceMode === "public"
                        ? selectedStudy.publicTakeaway || selectedStudy.mechanism || selectedStudy.summary
                        : selectedStudy.mechanism || selectedStudy.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={osdrUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
                    >
                      NASA OSDR <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition"
                    >
                      Bài báo gốc <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : null}
            </div>

            {/* 4. AI Research Assistant (Kết nối Gemini API thật qua /api/chat) */}
            <div id="section-ai" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    4. AI Research Assistant
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tổng hợp tri thức có dẫn chiếu mã OSD &amp; DOI gốc
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                  {filteredStudies.length} nguồn
                </span>
              </div>

              <div className="space-y-1.5 mb-3">
                {[
                  "Tóm tắt tác động của vi trọng lực trong nhóm nghiên cứu đang lọc?",
                  "So sánh các nghiên cứu có đủ số liệu định lượng trong nhóm này?",
                  "Những nghiên cứu nào trong nhóm này còn thiếu chỉ số thống kê?",
                ].map((promptText) => (
                  <button
                    key={promptText}
                    type="button"
                    disabled={isSending}
                    onClick={() => sendQuestion(promptText)}
                    className="w-full text-left text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/60 hover:border-emerald-300 text-slate-700 transition disabled:opacity-50"
                  >
                    {promptText}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1 mb-3">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                        m.role === "user"
                          ? "bg-slate-900 text-white rounded-br-sm"
                          : m.isError
                          ? "bg-rose-50 text-rose-800 border border-rose-200 rounded-bl-sm"
                          : "bg-slate-100 text-slate-800 rounded-bl-sm"
                      }`}
                    >
                      {m.isError && (
                        <span className="inline-flex items-center gap-1 font-semibold mr-1">
                          <AlertCircle className="w-3.5 h-3.5 inline" />
                        </span>
                      )}
                      {m.text}
                    </div>
                  </div>
                ))}
                {isSending && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 text-slate-500 rounded-2xl px-3.5 py-2 text-xs italic">
                      Gemini AI đang phân tích dữ liệu...
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuestion();
                }}
                className="flex items-center gap-2 pt-2 border-t border-slate-100"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Hỏi về chỉ số gen, lipid, cơ xương..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
                <button
                  type="submit"
                  disabled={isSending || !chatInput.trim()}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" /> Gửi
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* HÀNG 4: Biểu đồ Động Kết quả Thí nghiệm */}
        <section id="section-dynamic">
          <ErrorBoundary name="Biểu đồ Động Kết quả Thí nghiệm">
            <DynamicImpactSection
              studies={comparedStudies}
              comparedStudies={comparedStudies}
              selectedStudy={selectedStudy}
              selectedStudyId={selectedStudy?.id}
              onSelectStudy={setSelectedStudyId}
              audienceMode={audienceMode}
            />
          </ErrorBoundary>
        </section>
      </main>

      <footer className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8 pt-2 text-center">
        <p className="text-xs font-medium text-slate-400">Nhóm 7 - SAE1 - K71</p>
      </footer>
    </div>
  );
}

export default App;
