import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json({ limit: "1mb" }));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(client), model: process.env.OPENAI_MODEL || "gpt-4o-mini" });
});

app.post("/api/chat", async (req, res) => {
  const { messages = [], language = "fa" } = req.body || {};
  if (!Array.isArray(messages) || messages.length > 40) {
    return res.status(400).json({ error: "ساختار پیام‌ها معتبر نیست." });
  }
  if (!client) {
    return res.status(503).json({
      error: "کلید هوش مصنوعی تنظیم نشده است. فایل .env را از روی .env.example بسازید و OPENAI_API_KEY را وارد کنید.",
      code: "AI_NOT_CONFIGURED"
    });
  }
  try {
    const safeMessages = messages
      .filter(m => ["user", "assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-20)
      .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.65,
      messages: [
        { role: "system", content: language === "fa"
          ? "تو JARVIS هستی؛ دستیار دقیق، باوقار و دوستانه. به فارسی پاسخ بده مگر کاربر انگلیسی بنویسد. درباره کارهایی که واقعاً انجام نداده‌ای ادعای انجام نکن. برای اقدامات حساس تأیید بخواه."
          : "You are JARVIS, a precise, composed and friendly assistant. Be transparent about actions you have not actually performed. Ask for confirmation before sensitive actions." },
        ...safeMessages
      ]
    });
    res.json({ reply: response.choices[0]?.message?.content || "پاسخی دریافت نشد." });
  } catch (error) {
    console.error("chat error:", error?.message || error);
    res.status(502).json({ error: "ارتباط با سرویس هوش مصنوعی ناموفق بود. تنظیمات و اتصال را بررسی کنید." });
  }
});

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log(`JARVIS API listening on http://localhost:${port}`));