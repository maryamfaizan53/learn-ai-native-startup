// Step 43: one request body for Groq's chat API. gpt-oss models think before they answer, and that thinking
// counts against max_tokens: with 400 tokens the answer came back cut off or empty ("not valid JSON lessons",
// 17 Dec 2026). So they get a bigger budget and low reasoning effort; other models keep the small budget.
export function groqBody(model: string, system: string, user: string) {
  const thinks = model.startsWith("openai/gpt-oss");
  return {
    model, temperature: 0, max_tokens: thinks ? 2000 : 600,
    ...(thinks ? { reasoning_effort: "low" } : {}),
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
  };
}
