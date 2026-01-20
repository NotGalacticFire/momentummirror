import { AppError } from "../errors";
import { buildClusterUserPrompt, buildInterventionUserPrompt, clusterSystemPrompt, interventionSystemPrompt } from "./prompts";
import { ClusterResultSchema, InterventionResultSchema } from "./schemas";
import type { AIProvider, FrictionLogInput, InterventionInput } from "./provider";

const OPENAI_ENDPOINT = "https://api.openai.com/v1/chat/completions";

export class OpenAIProvider implements AIProvider {
  name: string;
  source: "AI" = "AI";

  constructor(private apiKey: string, private model: string) {
    this.name = `openai:${model}`;
  }

  async cluster(logs: FrictionLogInput[]) {
    const content = await this.request([
      { role: "system", content: clusterSystemPrompt },
      { role: "user", content: buildClusterUserPrompt(logs) }
    ]);
    const parsed = safeJsonParse(content);
    return ClusterResultSchema.parse(parsed);
  }

  async intervention(input: InterventionInput) {
    const content = await this.request([
      { role: "system", content: interventionSystemPrompt },
      { role: "user", content: buildInterventionUserPrompt(input) }
    ]);
    const parsed = safeJsonParse(content);
    return InterventionResultSchema.parse(parsed);
  }

  private async request(messages: Array<{ role: "system" | "user"; content: string }>) {
    const response = await fetch(OPENAI_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.2,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new AppError("AI_ERROR", `OpenAI request failed: ${detail}`, 502);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new AppError("AI_ERROR", "OpenAI returned empty content", 502);
    }

    return content;
  }
}

function safeJsonParse(raw: string) {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
    throw new AppError("AI_ERROR", "Unable to parse AI JSON", 502);
  }
}
