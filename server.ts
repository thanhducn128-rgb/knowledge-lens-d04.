import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, override: true });
} else {
  dotenv.config();
}

const PORT = Number(process.env.PORT) || 3000;

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatRequestBody {
  question?: string;
  history?: ChatHistoryItem[];
  audienceMode?: 'general' | 'researcher';
  activeStudyId?: string;
  corpusSummary?: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
  });
}

async function resolveAvailableModels(apiKey: string): Promise<string[]> {
  const priority = [
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash',
  ];

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!resp.ok) return priority;

    const data = (await resp.json()) as {
      models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
    };

    const liveFlashModels = (data.models ?? [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => (m.name ?? '').replace(/^models\//, ''))
      .filter(
        (name) =>
          name.includes('gemini') &&
          name.includes('flash') &&
          !name.includes('image') &&
          !name.includes('audio') &&
          !name.includes('tts') &&
          !name.includes('embedding')
      );

    if (liveFlashModels.length === 0) return priority;

    const sorted = [...liveFlashModels].sort((a, b) => {
      const idxA = priority.indexOf(a);
      const idxB = priority.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return b.localeCompare(a);
    });

    return Array.from(new Set([...sorted, ...priority]));
  } catch {
    return priority;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() &&
        process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, geminiConfigured: hasKey });
  });

  app.post('/api/chat', async (req, res) => {
    const body = (req.body ?? {}) as ChatRequestBody;
    const question = typeof body.question === 'string' ? body.question.trim() : '';

    if (!question) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi truy vấn.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
    const ai = getGeminiClient();
    if (!ai || !apiKey) {
      res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Environment trên Render.',
      });
      return;
    }

    const audienceMode = body.audienceMode === 'general' ? 'general' : 'researcher';
    const activeStudyId = body.activeStudyId || 'OSD-48';
    const corpusSummary = typeof body.corpusSummary === 'string' ? body.corpusSummary : '';

    const systemInstruction = [
      'Bạn là Trợ lý Tri thức Sinh học Không gian NASA (Knowledge Lens D04), hỗ trợ cả người dùng phổ thông tìm ứng dụng sức khỏe/đời sống lẫn nhà nghiên cứu đối chiếu số liệu thí nghiệm NASA OSDR & NSLSL.',
      `Chế độ người dùng hiện tại: ${
        audienceMode === 'general'
          ? 'NGƯỜI DÙNG PHỔ THÔNG (trả lời dễ hiểu, tránh thuật ngữ quá hàn lâm, luôn giải thích ý nghĩa thực tế cho sức khỏe, dinh dưỡng, vận động, trồng trọt hàng ngày, nhưng vẫn trích dẫn mã [OSD-XX] hoặc DOI làm căn cứ).'
          : 'NHÀ NGHIÊN CỨU CHUYÊN SÂU (trả lời chính xác theo chứng cứ khoa học, nêu rõ mã nghiên cứu [OSD-XX], chủng/mô hình, phương pháp đo RNA-Seq/Proteomics/Oil Red O, giá trị p-value, fold-change và DOI nguồn).'
      }`,
      `Nghiên cứu đang được chọn xem chi tiết trên dashboard: ${activeStudyId}.`,
      'Nguyên tắc trả lời:',
      '1. Trả lời bằng tiếng Việt súc tích, rõ ràng dạng đoạn ngắn hoặc gạch đầu dòng gọn (không kẻ bảng markdown rộng; tối đa 140-180 từ).',
      '2. Luôn trích dẫn mã nghiên cứu dạng [OSD-47], [OSD-48]... và DOI nếu có trong dữ liệu ngữ cảnh.',
      '3. Không bịa đặt số liệu p-value hoặc DOI ngoài dữ liệu ngữ cảnh được cung cấp; nếu người dùng chào hỏi thông thường thì chào lại thân thiện và gợi ý câu hỏi về dữ liệu NASA OSDR.',
      corpusSummary ? `\nNgữ cảnh các bộ dữ liệu NASA đang hiển thị:\n${corpusSummary}` : '',
    ].join('\n');

    const historyLines = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'Người dùng' : 'Trợ lý'}: ${m.text}`)
          .join('\n')
      : '';

    const fullPrompt = historyLines
      ? `Lịch sử hội thoại gần đây:\n${historyLines}\n\nCâu hỏi mới: ${question}`
      : question;

    try {
      const candidateModels = await resolveAvailableModels(apiKey);
      let stream: AsyncIterable<{ text?: string }> | null = null;
      let lastError: unknown = null;

      for (const modelName of candidateModels) {
        try {
          stream = await ai.models.generateContentStream({
            model: modelName,
            contents: fullPrompt,
            config: {
              systemInstruction,
            },
          });
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!stream) {
        throw lastError ?? new Error('Không thể khởi tạo luồng phản hồi từ Gemini API.');
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of stream) {
        const text = chunk.text ?? '';
        if (text) {
          res.write(`data: ${JSON.stringify({ delta: text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error: unknown) {
      const rawMessage =
        error instanceof Error ? error.message : 'Lỗi kết nối tới Gemini API.';
      let friendlyMessage = rawMessage;
      if (
        rawMessage.includes('free tier is not available') ||
        rawMessage.includes('PERMISSION_DENIED') ||
        rawMessage.includes('403')
      ) {
        friendlyMessage =
          'Dự án hiện tại chưa kích hoạt hạn mức miễn phí cho Gemini API (403). Vui lòng kiểm tra lại GEMINI_API_KEY trên Render.';
      } else if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        friendlyMessage =
          'Đã vượt quá giới hạn lượt gọi miễn phí của Gemini API (429). Vui lòng thử lại sau giây lát.';
      } else if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('400')) {
        friendlyMessage =
          'Khóa GEMINI_API_KEY không hợp lệ (400). Vui lòng kiểm tra lại trong mục Environment trên Render.';
      }

      if (!res.headersSent) {
        const status = rawMessage.includes('429')
          ? 429
          : rawMessage.includes('403') || rawMessage.includes('API_KEY')
            ? 403
            : 500;
        res.status(status).json({
          error: friendlyMessage,
        });
      } else {
        res.write(`data: ${JSON.stringify({ error: friendlyMessage })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Knowledge Lens server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
