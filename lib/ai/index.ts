import { OpenAIProvider } from "./openai";
import { MockProvider } from "./mock";
import type { AIProvider } from "./provider";

export function getAIProvider(): AIProvider {
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    return new OpenAIProvider(apiKey, model);
  }
  return new MockProvider();
}
