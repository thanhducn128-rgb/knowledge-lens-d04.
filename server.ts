import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "2mb" }));

const SYSTEM_INSTRUCTION = `Bạn là Trợ lý Nghiên cứu Sinh học Không gian (Knowledge Lens AI Assistant) của Nhóm 7 - Lớp SAE1 - K71 (Thử thách NASA Space Apps D04: Build a Space Biology Knowledge Engine).
Quy tắc trả lời:
1. Trả lời bằng tiếng Việt tự nhiên, thông minh, mạch lạc và chuyên nghiệp. Nếu người dùng chào hỏi thông thường (như "hello", "xin chào"), hãy chào lại thân thiện, giới thiệu ngắn gọn khả năng phân tích 16 nghiên cứu NASA OSDR và gợi ý 1-2 câu hỏi thú vị.
2. Khi phân tích khoa học, bám sát dữ liệu đã kiểm chứng được cung cấp trong ngữ cảnh (context):
   - Nhóm nghiên cứu tích tụ lipid gan chuột (Oil Red O Positivity): OSD-47 (RR-1 CASIS, chuột C57BL/6, bay 21-22 ngày: tăng ~1.4 lần / +40.0%, p = 0.01), OSD-48 (RR-1 NASA, chuột C57BL/6J, bay 37 ngày: tăng ~3.0 lần / +200.0%, p = 0.03), OSD-137 (RR-3, chuột BALB/c, bay 39-42 ngày: tăng ~1.6 lần / +60.0%, p = 0.07 - xu hướng tăng).
   - Các nghiên cứu khác trong tập 16 bộ dữ liệu (OSD-173, OSD-25, OSD-108, OSD-209, OSD-242, OSD-245, OSD-686 [đã đính chính từ mã lỗi OSD-886], OSD-104, OSD-103, OSD-530, OSD-38, OSD-120, OSD-427) chưa trích xuất đủ chỉ số định lượng phần trăm (%) và được gắn nhãn "Dữ liệu không đủ".
3. Tuyệt đối trung thực khoa học: không bịa đặt số liệu p-value hoặc phần trăm cho các nghiên cứu đang ở trạng thái "Dữ liệu không đủ". Luôn trích dẫn kèm mã OSD-ID và DOI khi có.`;

async function handleAiRequest(req: express.Request, res: express.Response) {
  try {
    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return res.status(500).json({
        error: "Chưa cấu hình biến môi trường GEMINI_API_KEY trên máy chủ Render.",
      });
    }

    const userMessage = String(req.body?.message || req.body?.question || req.body?.prompt || "").trim();
    const contextData = req.body?.context ? JSON.stringify(req.body.context) : "";

    if (!userMessage) {
      return res.status(400).json({ error: "Nội dung câu hỏi trống." });
    }

    const combinedPrompt = contextData
      ? `Dữ liệu ngữ cảnh đang hiển thị trên giao diện Knowledge Lens:\n${contextData}\n\nCâu hỏi của người dùng: ${userMessage}`
      : userMessage;

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let replyText = "";
    let lastError = "";

    for (const model of models) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: combinedPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024,
          },
        }),
      });

      const data = await response.json();
      if (response.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        replyText = data.candidates[0].content.parts[0].text;
        break;
      } else {
        lastError = data?.error?.message || `HTTP ${response.status}`;
      }
    }

    if (!replyText) {
      return res.status(502).json({
        error: `Lỗi kết nối Gemini API: ${lastError}`,
      });
    }

    return res.json({
      reply: replyText,
      answer: replyText,
      text: replyText,
    });
  } catch (err: any) {
    return res.status(500).json({
      error: `Lỗi máy chủ nội bộ: ${err?.message || "Không xác định"}`,
    });
  }
}

app.post("/api/chat", handleAiRequest);
app.post("/api/ask", handleAiRequest);
app.post("/api/assistant", handleAiRequest);

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

app.get("*", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Knowledge Lens server running at http://localhost:${PORT}`);
});
