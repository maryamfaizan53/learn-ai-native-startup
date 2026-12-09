// Price list in US dollars per million tokens. Prices change: check
// https://platform.claude.com/docs/en/about-claude/pricing before trusting these.
// Checked 9 December 2026.
export const PRICES_PER_MILLION: Record<string, { input: number; output: number }> = {
  "claude-opus-5-5": { input: 4.0, output: 20.0 },
  "claude-sonnet-5-5": { input: 2.0, output: 10.0 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};

// Cost of one call. Thinking tokens are billed as output tokens, so they are already
// inside output_tokens. Unknown model: throw, rather than silently call it free.
export function callCostUsd(model: string, inputTokens: number, outputTokens: number): number {
  const price = PRICES_PER_MILLION[model];
  if (!price) throw new Error(`No price for model ${model}; add it to PRICES_PER_MILLION`);
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}
