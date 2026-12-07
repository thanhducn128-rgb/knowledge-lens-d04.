import React, { useState, useMemo, useEffect } from "react";
import { Send, Sparkles, ExternalLink, Check, Plus, FileText, BookOpen } from "lucide-react";
import { NASA_STUDIES, NasaStudy } from "./data/nasaStudies";
import { CorpusExplorer } from "./components/CorpusExplorer";
import { DistributionChartsSection } from "./components/DistributionChartsSection";
import { EvidenceMap } from "./components/EvidenceMap";
import { EvidenceComparison } from "./components/EvidenceComparison";
import { DynamicImpactSection } from "./components/DynamicImpactSection";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

export function App() {
  const [audienceMode, setAudienceMode] = useState<"general" | "researcher">("researcher");
  const [selectedOrganism, setSelectedOrganism] = useState<string>("Mus musculus");
  const [selectedTissue, setSelectedTissue] = useState<string>("ALL");
  const [selectedCondition, setSelectedCondition] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredStudies = useMemo(() => {
    return NASA_STUDIES.filter((study) => {
      if (selectedOrganism && study.organism !== selectedOrganism) return false;
      if (selectedTissue !== "ALL" && study.tissue !== selectedTissue) return false;
      if (selectedCondition !== "ALL") {
        const cond = (study as any).condition || "FLT vs GC";
        if (cond !== selectedCondition) return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase().trim();
        const haystack = [
          study.id,
          (study as any).osdId,
          study.mission,
          study.organism,
          study.tissue,
          study.title,
          (study as any).mechanismSummary,
          (study as any).primaryMetric,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [selectedOrganism, selectedTissue, selectedCondition, searchQuery]);

  const [selectedStudyId, setSelectedStudyId] = useState<string>(() => NASA_STUDIES[0]?.id || "OSD-47");
  const [comparedIds, setComparedIds] = useState<string[]>(() =>
    NASA_STUDIES.filter((s) => s.organism === "Mus musculus")
      .slice(0, 3)
      .map((s) => s.id)
  );

  useEffect(() => {
    if (filteredStudies.length === 0) return;
    const stillVisible = filteredStudies.some((s) => s.id === selectedStudyId);
    if (!stillVisible) {
      setSelectedStudyId(filteredStudies[0].id);
    }
  }, [filteredStudies, selectedStudyId]);

  const handleOrganismChange = (org: string) => {
    setSelectedOrganism(org);
    setSelectedTissue("ALL");
    const matching = NASA_STUDIES.filter((s) => s.organism === org);
    if (matching.length > 0) {
      setSelectedStudyId(matching[0].id);
      setComparedIds(matching.slice(0, 3).map((s) => s.id));
    } else {
      setComparedIds([]);
    }
  };

  const selectedStudy: NasaStudy = useMemo(() => {
    return (
      filteredStudies.find((s) => s.id === selectedStudyId) ||
      NASA_STUDIES.find((s) => s.id === selectedStudyId) ||
      filteredStudies[0] ||
      NASA_STUDIES[0]
    );
  }, [filteredStudies, selectedStudyId]);

  const comparedStudies = useMemo(() => {
    return comparedIds
      .map((id) => NASA_STUDIES.find((s) => s.id === id))
      .filter((s): s is NasaStudy => Boolean(s));
  }, [comparedIds]);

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
    setComparedIds((prev) => {
      const set = new Set(prev);
      filteredStudies.forEach((s) => set.add(s.id));
      return Array.from(set);
    });
  };

  const handleClearCompare = () => {
    setComparedIds([]);
  };

  // AI Research Assistant State (Connected to /api/chat -> Gemini API)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Xin chào! Tôi là Trợ lý AI Phân tích Dữ liệu NASA OSDR (kết nối Gemini API). Hãy đặt câu hỏi về nhóm nghiên cứu đang lọc hoặc bất kỳ mã OSD nào.",
    },
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setChatInput("");
    setIsSending(true);

    try {
      const contextPayload = {
        activeOrganism: selectedOrganism,
        activeTissue: selectedTissue,
        selectedStudy: selectedStudy
          ? {
              id: selectedStudy.id,
              mission: selectedStudy.mission,
              organism: selectedStudy.organism,
              tissue: selectedStudy.tissue,
              fltChangePct: (selectedStudy as any).fltChangePct ?? null,
              pValue: (selectedStudy as any).pValue ?? null,
              mechanismSummary: (selectedStudy as any).mechanismSummary,
              doi: (selectedStudy as any).doi,
            }
          : null,
        filteredStudiesSummary: filteredStudies.map((s: any) => ({
          id: s.id,
          mission: s.mission,
          organism: s.organism,
          tissue: s.tissue,
          durationDays: s.durationDays,
          fltChangePct: s.fltChangePct ?? null,
          pValue: s.pValue ?? null,
          mechanismSummary: s.mechanismSummary,
          doi: s.doi,
        })),
      };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          context: contextPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              data?.error ||
              "Không thể kết nối tới Gemini API. Vui lòng kiểm tra lại GEMINI_API_KEY trong phần Environment trên Render.",
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply || data.answer || "Đã nhận phản hồi từ hệ thống.",
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Lỗi mạng khi gọi máy chủ AI: ${err?.message || "Vui lòng thử lại."}`,
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const quickPrompts = [
    "Tóm tắt tác động của vi trọng lực trong nhóm nghiên cứu đang lọc?",
    "So sánh mức độ tích tụ mỡ gan giữa OSD-47, OSD-48 và OSD-137?",
    "Những nghiên cứu nào trong nhóm này còn thiếu chỉ số thống kê?",
  ];

  const isSelectedCompared = selectedStudy ? comparedIds.includes(selectedStudy.id) : false;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center tracking-wider">
              KL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">Knowledge Lens</span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-teal-50 text-teal-700 border border-teal-200">
                  NASA OSDR · D04
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Hệ thống Khai phá &amp; Tổng hợp Tri thức Sinh học Không gian
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#distribution-section" className="hover:text-teal-700 transition-colors">
              Phân bố dữ liệu
            </a>
            <a href="#evidence-map-section" className="hover:text-teal-700 transition-colors">
              Đồ thị nghiên cứu
            </a>
            <a href="#comparison-section" className="hover:text-teal-700 transition-colors">
              Đối chiếu nghiên cứu
            </a>
            <a href="#dynamic-impact-section" className="hover:text-teal-700 transition-colors">
              Biểu đồ động
            </a>
            <a href="#ai-assistant-section" className="hover:text-teal-700 transition-colors">
              Trợ lý AI
            </a>
          </nav>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setAudienceMode("general")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                audienceMode === "general"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Người dùng phổ thông
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode("researcher")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                audienceMode === "researcher"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Nhà nghiên cứu
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Row 1: Corpus Explorer (Left) + Distribution Donut Charts (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-3">
            <CorpusExplorer
              studies={filteredStudies}
              allStudies={NASA_STUDIES}
              selectedOrganism={selectedOrganism}
              onOrganismChange={handleOrganismChange}
              selectedTissue={selectedTissue}
              onTissueChange={setSelectedTissue}
              selectedCondition={selectedCondition}
              onConditionChange={setSelectedCondition}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedStudyId={selectedStudy?.id}
              onSelectStudy={setSelectedStudyId}
              comparedIds={comparedIds}
              onToggleCompare={handleToggleCompare}
            />
          </div>

          <div id="distribution-section" className="lg:col-span-9">
            <DistributionChartsSection
              studies={filteredStudies}
              filteredStudies={filteredStudies}
              selectedStudyId={selectedStudy?.id}
              onSelectStudy={setSelectedStudyId}
            />
          </div>
        </div>

        {/* Row 2 & 3: Left Column (Evidence Map + Comparison Table) | Right Column (Source Trace + AI Assistant) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 Columns */}
          <div className="lg:col-span-8 space-y-5 min-w-0">
            <div id="evidence-map-section">
              <EvidenceMap
                studies={filteredStudies}
                filteredStudies={filteredStudies}
                selectedStudy={selectedStudy}
                study={selectedStudy}
                onSelectStudy={setSelectedStudyId}
                audienceMode={audienceMode}
              />
            </div>

            <EvidenceComparison
              comparedStudies={comparedStudies}
              availableStudies={filteredStudies}
              onAddStudy={handleAddCompare}
              onRemoveStudy={handleRemoveCompare}
              onAddAll={handleAddAllFiltered}
              onClearAll={handleClearCompare}
              selectedStudyId={selectedStudy?.id}
              onSelectStudy={setSelectedStudyId}
            />
          </div>

          {/* Right 4 Columns */}
          <div className="lg:col-span-4 space-y-5">
            {/* Source Trace Panel */}
            {selectedStudy && (
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Nghiên cứu gốc</h3>
                    <p className="text-xs text-slate-500">
                      Truy vết {(selectedStudy as any).osdId || selectedStudy.id} · {selectedStudy.mission}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(selectedStudy.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      isSelectedCompared
                        ? "bg-teal-50 text-teal-700 border-teal-200"
                        : "bg-white text-slate-700 border-slate-300 hover:border-teal-500"
                    }`}
                  >
                    {isSelectedCompared ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Đang đối chiếu
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Đối chiếu
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium block">Bài báo:</span>
                    <p className="text-slate-800 font-medium leading-snug mt-0.5">
                      {selectedStudy.title}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100">
                    <span className="text-slate-400">DOI:</span>
                    <span className="col-span-2 text-slate-700 font-mono text-[11px] break-all text-right">
                      {(selectedStudy as any).doi || "Dữ liệu không đủ"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-400">Vị trí:</span>
                    <span className="col-span-2 text-slate-700 text-right">
                      {(selectedStudy as any).primaryMetric || "OSDR Metadata"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-400">Mức sẵn có:</span>
                    <span className="col-span-2 text-slate-700 text-right">
                      {(selectedStudy as any).evidenceLevel || "Mức 2 (Metadata OSDR + Bài báo)"}
                    </span>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 mt-2">
                    <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Cơ chế &amp; ghi chú nghiên cứu
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      {(selectedStudy as any).mechanismSummary || selectedStudy.summary}
                    </p>
                  </div>

                  <a
                    href={
                      (selectedStudy as any).osdrUrl ||
                      `https://osdr.nasa.gov/bio/repo/data/studies/${(selectedStudy as any).osdId || selectedStudy.id}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Mở tài liệu gốc (OSDR / DOI)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </section>
            )}

            {/* 4. AI Research Assistant */}
            <section
              id="ai-assistant-section"
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <span>4. AI Research Assistant</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tổng hợp tri thức có dẫn chiếu mã OSD &amp; DOI gốc
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  {filteredStudies.length} nguồn
                </span>
              </div>

              <div className="space-y-1.5 mb-3">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendQuestion(prompt)}
                    disabled={isSending}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 text-[11px] text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className="h-[260px] overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 mb-3">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                        msg.role === "user"
                          ? "bg-slate-900 text-white"
                          : msg.isError
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-white text-slate-700 border border-slate-200 shadow-2xs"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isSending && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 text-slate-500 rounded-xl px-3 py-2 text-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                      Đang phân tích bằng Gemini AI...
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuestion(chatInput);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Hỏi về chỉ số gen, lipid, cơ xương..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-teal-500"
                />
                <button
                  type="submit"
                  disabled={isSending || !chatInput.trim()}
                  className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Gửi
                </button>
              </form>
            </section>
          </div>
        </div>

        {/* Row 4: Dynamic Impact Chart (Synchronized strictly with comparedStudies) */}
        <div id="dynamic-impact-section">
          <DynamicImpactSection
            studies={comparedStudies}
            filteredStudies={comparedStudies}
            selectedStudy={selectedStudy}
            onSelectStudy={setSelectedStudyId}
            audienceMode={audienceMode}
          />
        </div>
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
