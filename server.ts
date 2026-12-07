import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "2mb" }));

  const handleAiChat = async (req: express.Request, res: express.Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({
          error: "Chưa cấu hình biến môi trường GEMINI_API_KEY trên máy chủ."
        });
      }

      const { message, question, prompt, context, studies } = req.body || {};
      const userQuery = (message || question || prompt || "").trim();

      if (!userQuery) {
        return res.status(400).json({ error: "Vui lòng nhập nội dung câu hỏi." });
      }

      const contextText = context
        ? typeof context === "string"
          ? context
          : JSON.stringify(context)
        : studies
        ? JSON.stringify(studies)
        : "Tập dữ liệu 16 nghiên cứu sinh học không gian từ NASA OSDR (chuột Mus musculus, người Homo sapiens, thực vật Arabidopsis thaliana).";

      const systemInstruction = `Bạn là Trợ lý Nghiên cứu AI chuyên ngành Sinh học Không gian (NASA OSDR Knowledge Lens - Nhóm 7 SAE1 K71).
Nguyên tắc trả lời bắt buộc:
1. Trả lời bằng tiếng Việt tự nhiên, khoa học, súc tích và thân thiện (nếu người dùng chào hỏi thông thường như "hello", "xin chào", hãy chào lại thân thiện và gợi ý họ hỏi về các nghiên cứu NASA OSDR).
2. Khi phân tích dữ liệu khoa học, chỉ dựa trên thông tin đã cung cấp trong ngữ cảnh; luôn trích dẫn rõ mã OSD-ID (ví dụ: OSD-47, OSD-48, OSD-137) và chỉ số thống kê nếu có.
3. Tuyệt đối trung thực với dữ liệu: nếu nghiên cứu được hỏi nằm trong nhóm thiếu chỉ số định lượng ("Dữ liệu không đủ"), phải nêu rõ là chưa có số liệu phần trăm hoặc p-value kiểm chứng chứ không tự suy diễn số liệu.

Ngữ cảnh dữ liệu hiện tại của người dùng:
${contextText}`;

      const candidateModels = [
        "gemini-3.8-flash",
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-1.5-flash"
      ];

      let replyText = "";
      let lastErrorMessage = "";

      for (const modelName of candidateModels) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
          const apiRes = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemInstruction }]
              },
              contents: [
                {
                  role: "user",
                  parts: [{ text: userQuery }]
                }
              ],
              generationConfig: {
                temperature: 0.35,
                maxOutputTokens: 1024
              }
            })
          });

          const data = await apiRes.json();

          if (!apiRes.ok) {
            lastErrorMessage = data?.error?.message || `HTTP ${apiRes.status} (${modelName})`;
            continue;
          }

          const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText) {
            replyText = candidateText;
            break;
          }
        } catch (err: any) {
          lastErrorMessage = err?.message || String(err);
        }
      }

      if (!replyText) {
        return res.status(502).json({
          error: `Lỗi gọi Gemini API: ${lastErrorMessage || "Không nhận được phản hồi từ mô hình."}`
        });
      }

      return res.json({
        reply: replyText,
        answer: replyText,
        text: replyText
      });
    } catch (error: any) {
      return res.status(500).json({
        error: `Lỗi máy chủ nội bộ: ${error?.message || "Không xác định"}`
      });
    }
  };

  app.post("/api/chat", handleAiChat);
  app.post("/api/ask", handleAiChat);
  app.post("/api/assistant", handleAiChat);

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Knowledge Lens server running at http://localhost:${PORT}`);
  });
}

startServer();
