import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const frontendPath = path.resolve(__dirname, "../english.app");

app.use(express.json());
app.use(express.static(frontendPath));

app.get("/api/health", (req, res) => {
  res.json({ status: "Server is working!" });
});

app.post("/api/tutor", async (req, res) => {
  try {
    const { message, task } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    if (!process.env.OPENAI_API_KEY ||
        process.env.OPENAI_API_KEY === "YOUR_API_KEY_HERE") {
      return res.status(503).json({
        error: "Add your OpenAI API key in backend/.env"
      });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const instructions = task === "correct"
      ? "Correct the student's English. Explain mistakes in simple English and Hindi."
      : "You are an AI English teacher. Teach English in simple English and Hindi with examples.";

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions,
      input: message
    });

    res.json({ answer: response.output_text });

  } catch (error) {
    console.error("AI Error:", error.message);
    res.status(500).json({ error: "AI service error." });
  }
});

app.listen(PORT, () => {
  console.log(`AI English Teacher running at http://localhost:${PORT}`);
});
