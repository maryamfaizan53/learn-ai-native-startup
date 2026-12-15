// The role contract: ONE table of which role may do what. The door, the API, the MCP server, the
// WhatsApp channel and every Workflow start read this table; anything not listed is denied.
// Founder's choice (13 Dec 2026, step 20, changed from "a" to "b"): staff may SEE balances (who owes what);
// everything else, including seeing and answering waiting entries, stays with the owner.
export type Role = "owner" | "staff" | "system"; // system: a scheduled process acting for the shop

export const ROLE_CONTRACT = {
  propose_udhaar: ["owner"],
  confirm_udhaar: ["owner"],
  udhaar_balances: ["owner", "staff", "system"],
  udhaar_pending: ["owner"],
  // Step 27 follow-up (founder, 15 Dec 2026: build the end-of-day list). Owner, and system for the scheduled send.
  // Staff: not yet, a default until the founder chooses (staff may see balances, but not each entry).
  daily_list: ["owner", "system"],
  udhaar_history: ["owner"],
  start_close: ["owner", "system"],
  approve_close: ["owner"],
  get_job_status: ["owner"],
  link_whatsapp: ["owner"],
  import_opening_balances: ["owner"],
  send_feedback: ["owner", "staff"], // step 26: feedback intake // step 26: a pilot shop's existing records, through the door
} as const satisfies Record<string, readonly Role[]>;

export type Action = keyof typeof ROLE_CONTRACT;

export function may(role: Role | undefined, action: Action): boolean {
  if (!role) return false;
  return (ROLE_CONTRACT[action] as readonly Role[]).includes(role);
}
