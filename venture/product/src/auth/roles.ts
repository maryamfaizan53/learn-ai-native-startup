// The role contract: ONE table of which role may do what. The door, the API, the MCP server, the
// WhatsApp channel and every Workflow start read this table; anything not listed is denied.
// Founder's choice "a" (12 Dec 2026): only the owner acts. "staff" exists as a role with no rights yet,
// so adding staff later is a change to this table only, with a decision-log row.
export type Role = "owner" | "staff" | "system"; // system: a scheduled process acting for the shop

export const ROLE_CONTRACT = {
  propose_udhaar: ["owner"],
  confirm_udhaar: ["owner"],
  udhaar_balances: ["owner", "system"],
  udhaar_history: ["owner"],
  start_close: ["owner", "system"],
  approve_close: ["owner"],
  get_job_status: ["owner"],
  link_whatsapp: ["owner"],
} as const satisfies Record<string, readonly Role[]>;

export type Action = keyof typeof ROLE_CONTRACT;

export function may(role: Role | undefined, action: Action): boolean {
  if (!role) return false;
  return (ROLE_CONTRACT[action] as readonly Role[]).includes(role);
}
