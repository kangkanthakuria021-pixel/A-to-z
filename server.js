import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Besti AI Assistant server is running." });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }
    if (message.length > 10000) {
      return res.status(400).json({ error: "Message is too long (maximum 10,000 characters)." });
    }
    if (!Array.isArray(history) || history.length > 20) {
      return res.status(400).json({ error: "Chat history is invalid or too long." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is missing. Add GEMINI_API_KEY in Render Environment Variables."
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const safeHistory = history
      .filter(item =>
        item &&
        ["user", "model"].includes(item.role) &&
        typeof item.text === "string"
      )
      .slice(-20)
      .map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 10000) }]
      }));

    const contents = [
      ...safeHistory,
      { role: "user", parts: [{ text: message.trim() }] }
    ];

    const result = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents
    });

    const reply = result.text;
    if (!reply) {
      return res.status(502).json({ error: "Gemini returned an empty response. Please try again." });
    }

    return res.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);
    return res.status(500).json({
      error: "The AI request failed. Check your Render logs and Gemini API key, then try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Besti AI Assistant is running on port ${PORT}`);
});
