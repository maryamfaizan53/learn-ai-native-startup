// Placeholder so each test can fail on its own. The real code comes only after the tests are committed.
import type { BankLine, MatchResult, RecordedTx } from "./types.ts";

export function matchBankLines(
  _lines: BankLine[],
  _recorded: RecordedTx[],
  _businessCurrency: string,
): MatchResult[] {
  throw new Error("not written yet");
}
