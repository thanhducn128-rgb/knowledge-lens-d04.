import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "2mb" }));

async function handleAiRequest(req: express.Request, res: express.Response) {
  try {
    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    const message = String(req.body?.message || req.body?.question || req.body?.prompt || "").trim();
    const context = String(req.body?.context || "").trim();

    if (!message) {
      return res.status(400).json({ error: "Vui lòng nhập nội dung câu hỏi." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "Chưa cấu hình GEMINI_API_KEY trong phần Environment trên Render.",
      });
    }

    const systemPrompt = [
      "Bạn là Trợ lý AI Phân tích Dữ liệu Sinh học Không gian của dự án Knowledge Lens (Nhóm 7 - SAE1 - K71).",
      "Hãy trả lời tự nhiên, thân thiện bằng tiếng Việt.",
      "Nếu người dùng chào hỏi thông thường (như 'hello', 'xin chào'), hãy chào lại thân thiện và gợi ý họ hỏi về các nghiên cứu NASA OSDR đang hiển thị.",
      "Nếu người dùng hỏi về dữ liệu nghiên cứu, hãy phân tích chính xác dựa trên dữ liệu NASA OSDR được cung cấp bên dưới, trích dẫn rõ mã OSD-ID, chỉ số (%), p-value và DOI.",
      "Tuyệt đối trung thực: nếu nghiên cứu nào ghi 'Dữ liệu không đủ', phải nêu rõ là chưa đủ chỉ số định lượng, không được tự suy diễn số liệu.",
      context ? `\nDỮ LIỆU NGHIÊN CỨU ĐANG LỌC TRÊN GIAO DIỆN:\n${context}` : "",
    ].join("\n");

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let lastError = "Không thể kết nối tới Gemini API.";

    for (const model of models) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const apiRes = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: message }],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 1024,
            },
          }),
        });

        const data = await apiRes.json();
        if (!apiRes.ok) {
          lastError = data?.error?.message || `HTTP ${apiRes.status}`;
          continue;
        }

        const reply =
          data?.candidates?.[0]?.content?.parts
            ?.map((p: { text?: string }) => p.text || "")
            .join("")
            .trim() || "";

        if (reply) {
          return res.json({ reply, answer: reply, text: reply, model });
        }
      } catch (err: any) {
        lastError = err?.message || String(err);
      }
    }

    return res.status(502).json({
      error: `Lỗi gọi Gemini API: ${lastError}`,
    });
  } catch (err: any) {
    return res.status(500).json({
      error: `Lỗi máy chủ nội bộ: ${err?.message || String(err)}`,
    });
  }
}

app.post("/api/chat", handleAiRequest);
app.post("/api/ask", handleAiRequest);
app.post("/api/assistant", handleAiRequest);

const distPath = path.resolve(__dirname, "dist");
app.use(express.static(distPath));

app.get("*", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Knowledge Lens server running at http://localhost:${PORT}`);
});
