import Groq from "groq-sdk";
import { env } from "../config/env";
import { DocumentCategory } from "../types";

const groq = new Groq({ apiKey: env.groqApiKey });

interface AiAnalysisResult {
  summary: string;
  category: DocumentCategory;
  tags: string[];
}

// Summarizes and classifies extracted document text using Groq LLM.
// Extraction of text from PDF/DOCX should happen before calling this
// (e.g. via pdf-parse / mammoth) — this service only handles the AI step.
export const analyzeDocumentText = async (text: string): Promise<AiAnalysisResult> => {
  const prompt = `You are a document classification assistant for KMRL (Kochi Metro Rail Limited).
Given the document text below, respond ONLY with valid JSON (no markdown, no preamble) in this exact shape:
{"summary": "2-3 sentence summary", "category": "engineering|safety|compliance|hr|finance|general", "tags": ["tag1", "tag2"]}

Document text:
"""${text.slice(0, 6000)}"""`;

  const completion = await groq.chat.completions.create({
    model: env.groqModel,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  const raw = completion.choices[0]?.message?.content?.trim() || "{}";
  const cleaned = raw.replace(/```json|```/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      summary: parsed.summary || "",
      category: parsed.category || "general",
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    };
  } catch {
    return { summary: "", category: "general", tags: [] };
  }
};
