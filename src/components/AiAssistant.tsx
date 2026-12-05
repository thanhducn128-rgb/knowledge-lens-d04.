import React, { useRef, useState } from 'react';
import { AlertCircle, Send } from 'lucide-react';
import { AudienceMode, NasaStudy } from '../data/nasaStudies';
import { buildCorpusContextForAi } from '../utils/knowledgeEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AiAssistantProps {
  studies: NasaStudy[];
  activeStudy: NasaStudy | undefined;
  audienceMode: AudienceMode;
  onSelectStudy: (studyId: string) => void;
}

const SUGGESTED_QUESTIONS: Record<AudienceMode, string[]> = {
  general: [
    'Thí nghiệm gan của NASA dạy gì cho sức khỏe hằng ngày?',
    'Làm sao bảo vệ xương và cơ khi ít vận động?',
  ],
  researcher: [
    'Chuyến bay vũ trụ ảnh hưởng thế nào đến lipid gan chuột?',
    'So sánh OSD-47, OSD-48 và OSD-137 về p-value',
  ],
};

function renderTextWithStudyLinks(
  text: string,
  onSelectStudy: (id: string) => void
): React.ReactNode {
  const boldParts = text.split(/(\*\*[^*]+\*\*)/g);
  return boldParts.map((segment, bIdx) => {
    const isBold = segment.startsWith('**') && segment.endsWith('**');
    const clean = isBold ? segment.slice(2, -2) : segment;
    const osdParts = clean.split(/(OSD-\d+)/g);
    const rendered = osdParts.map((part, idx) => {
      if (/^OSD-\d+$/.test(part)) {
        return (
          <button
            key={`${bIdx}-${part}-${idx}`}
            type="button"
            onClick={() => onSelectStudy(part)}
            className="font-mono font-semibold text-teal-800 underline decoration-teal-400 hover:text-teal-950 mx-0.5"
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={`${bIdx}-${idx}`}>{part}</React.Fragment>;
    });
    return isBold ? (
      <strong key={`b-${bIdx}`} className="font-semibold text-slate-900">
        {rendered}
      </strong>
    ) : (
      <React.Fragment key={`t-${bIdx}`}>{rendered}</React.Fragment>
    );
  });
}

export const AiAssistant: React.FC<AiAssistantProps> = ({
  studies,
  activeStudy,
  audienceMode,
  onSelectStudy,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'seed-q',
      role: 'user',
      text: 'Chuyến bay vũ trụ ảnh hưởng thế nào đến lipid gan chuột?',
    },
    {
      id: 'seed-a',
      role: 'assistant',
      text: 'OSD-47 (p=0.01) và OSD-48 (p=0.03) ghi nhận tăng tích tụ lipid gan khi chuột bay quỹ đạo [Nguồn: DOI 10.1038/s41598-019-55869-2].',
    },
  ]);
  const [input, setInput] = useState('');
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    });
  };

  const sendQuestion = async (questionText: string, isRetry = false) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setLastFailedQuestion(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const baseMessages = isRetry ? messages.slice(0, -1) : messages;
    const nextHistory = [...baseMessages, userMsg];
    setMessages([...nextHistory, { id: assistantMsgId, role: 'assistant', text: '' }]);
    if (!isRetry) setInput('');
    setIsLoading(true);
    scrollToBottom();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          audienceMode,
          activeStudyId: activeStudy?.id ?? 'OSD-48',
          corpusSummary: buildCorpusContextForAi(studies),
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errPayload.error || `Yêu cầu AI thất bại (HTTP ${response.status}).`
        );
      }

      if (!response.body) {
        throw new Error('Máy chủ không trả về luồng dữ liệu.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;
          const parsed = JSON.parse(jsonStr) as {
            delta?: string;
            done?: boolean;
            error?: string;
          };
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.delta) {
            accumulated += parsed.delta;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, text: accumulated } : m
              )
            );
            scrollToBottom();
          }
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi hỏi đáp AI.';
      setErrorMsg(msg);
      setLastFailedQuestion(trimmed);
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId || m.text.length > 0));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      id="ai-assistant"
      aria-label="AI Research Assistant"
      className="bg-white border border-dashed border-slate-300 rounded-xl p-4 flex flex-col gap-3"
    >
      <div>
        <h2 className="text-base font-bold text-slate-900">
          4. AI Research Assistant
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Hỏi đáp thời gian thực với Gemini · Chế độ:{' '}
          <span className="font-medium text-slate-700">
            {audienceMode === 'general' ? 'Phổ thông' : 'Nghiên cứu'}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_QUESTIONS[audienceMode].map((q) => (
          <button
            key={q}
            type="button"
            disabled={isLoading}
            onClick={() => void sendQuestion(q)}
            className="text-left px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <div
        ref={listRef}
        className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1 text-xs"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2.5 rounded-lg leading-relaxed ${
              msg.role === 'user'
                ? 'bg-slate-100 text-slate-900 ml-4'
                : 'bg-teal-50/70 border border-teal-200/70 text-slate-800 mr-2'
            }`}
          >
            <span className="font-semibold">
              {msg.role === 'user' ? 'Hỏi: ' : 'Đáp: '}
            </span>
            {msg.text ? (
              renderTextWithStudyLinks(msg.text, onSelectStudy)
            ) : (
              <span className="text-slate-500">Đang tổng hợp từ dữ liệu NASA...</span>
            )}
          </div>
        ))}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex flex-col gap-2 p-3 text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-lg"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
          <div className="flex items-center justify-end gap-2">
            {lastFailedQuestion && (
              <button
                type="button"
                onClick={() => void sendQuestion(lastFailedQuestion, true)}
                className="px-2.5 py-1 text-[11px] font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded transition-colors"
              >
                Thử lại
              </button>
            )}
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 rounded transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="flex items-center gap-2 pt-1"
      >
        <label htmlFor="ai-question-input" className="sr-only">
          Nhập câu hỏi truy vấn
        </label>
        <input
          id="ai-question-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi truy vấn..."
          disabled={isLoading}
          className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:bg-slate-50"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Gửi câu hỏi tới AI"
          className="inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 rounded-lg transition-colors shrink-0"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
};
