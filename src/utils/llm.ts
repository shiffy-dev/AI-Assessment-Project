import "dotenv/config";
import OpenAI from "openai";
import * as fs from "fs";
import * as crypto from "crypto";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function hash(obj: any) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

function isValidJSON(output: string) {
  try {
    return JSON.parse(output);
  } catch {
    return null;
  }
}

function logCall(entry: any) {
  fs.mkdirSync("artifacts", { recursive: true });
  const line = `${JSON.stringify(entry)}\n`;
  fs.appendFileSync("artifacts/llm_calls.log", line, "utf-8");
}

export async function callLLMWithRetry(
  prompt: any,
  options?: {
    stage?: string;
    outputPath?: string;
    maxRetries?: number;
  }
) {
  const maxRetries = options?.maxRetries ?? 3;
  const promptHash = hash(prompt);

  let attempt = 0;

  while (attempt < maxRetries) {
    attempt++;

    const res = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "You are a strict JSON-only compliance reasoning engine. Output ONLY valid JSON.",
        },
        {
          role: "user",
          content: JSON.stringify(prompt),
        },
      ],
    });

    const output = res.choices[0].message.content || "";

    // 🧾 LOG EVERY CALL (MANDATORY FOR EVALUATION)
    logCall({
      stage: options?.stage ?? "UNKNOWN",
      timestamp: new Date().toISOString(),
      model: "gpt-4.1-mini",
      prompt_hash: promptHash,
      attempt,
      output_preview: output.slice(0, 300),
    });

    // 🧪 VALIDATE OUTPUT
    const parsed = isValidJSON(output);

    if (parsed) {
      if (options?.outputPath) {
        fs.writeFileSync(
          options.outputPath,
          JSON.stringify(parsed, null, 2)
        );
      }

      return parsed;
    }

    // 🔁 repair loop (self-correction)
    prompt = {
      ...prompt,
      repair_instruction:
        "Fix output. Return ONLY valid JSON. No markdown, no text.",
      previous_invalid_output: output,
    };
  }

  throw new Error("LLM failed after retries");
}