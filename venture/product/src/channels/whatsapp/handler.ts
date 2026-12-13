// The WhatsApp door (step 20). Order for every message, after the signature check in the Worker:
// 1. find the member linked to this number (company and role come from the link, never the text);
// 2. unlinked: only "link <code>" is understood; anything else gets the invitation, nothing more;
// 3. re-check the member's role in the database (a removed member is refused at once);
// 4. handle each message id once (Meta redelivers);
// 5. hand the text to that member's own worker conversation, which uses the shared tools and the door.
// A chat reply can never approve anything: approvals (the month-end close) go by signed link only.
import { may } from "../../auth/roles.ts";
import type { Authority } from "../../dsor/authority.ts";
import type { TenantContext } from "../../dsor/types.ts";
import type { AcceptOnce } from "../../events/accept-once.ts";
import type { LinkStore } from "./links.ts";
import type { Inbound } from "./parse.ts";

export const TEXTS = {
  invite: "Ye number abhi kisi dukaan se nahi jura. Ledger Desk app mein sign in kar ke 'WhatsApp jorein' se 6 hindson ka code lein, phir yahan likhein: link 123456",
  linked: "Number jur gaya. Ab udhaar likh kar bhejein, misaal: Akram 500 udhaar",
  badCode: "Ye code ghalat hai ya purana ho gaya. App se naya code lein.",
  notMember: "Ye number ab is dukaan ke kisi member se nahi jura. Dukaan ke owner se baat karein.",
  ownerOnly: "Abhi ye kaam sirf dukaan ka owner kar sakta hai.",
  photo: "Photo abhi nahi samajh sakte. Udhaar likh kar bhejein, misaal: Akram 500 udhaar",
  other: "Abhi sirf likha hua paigham samajh sakte hain.",
} as const;

export type WhatsAppDeps = {
  links: LinkStore;
  authority: Authority;
  acceptOnce: AcceptOnce;
  /** The member's own worker conversation (one Durable Object per company and member). Returns the reply. */
  converse(ctx: TenantContext, text: string, messageId: string): Promise<string>;
  send(waId: string, text: string): Promise<void>;
};

export type Outcome = "invited" | "linked" | "bad_code" | "not_member" | "not_allowed" | "handled" | "duplicate" | "unsupported";

const LINK = /^\s*link\s+(\d{6})\s*$/i;

export async function handleInbound(deps: WhatsAppDeps, m: Inbound): Promise<Outcome> {
  const member = await deps.links.memberFor(m.from);
  if (!member) {
    const code = m.kind === "text" ? LINK.exec(m.text ?? "")?.[1] : undefined;
    if (!code) { await deps.send(m.from, TEXTS.invite); return "invited"; }
    const linked = await deps.links.redeem(code, m.from);
    await deps.send(m.from, linked ? TEXTS.linked : TEXTS.badCode);
    return linked ? "linked" : "bad_code";
  }
  const ctx: TenantContext = { companyId: member.companyId, userId: member.userId };
  const role = await deps.authority.roleOf(ctx.companyId, ctx.userId); // fresh, every message
  if (!role) { await deps.send(m.from, TEXTS.notMember); return "not_member"; }
  if (!may(role, "propose_udhaar")) { await deps.send(m.from, TEXTS.ownerOnly); return "not_allowed"; }
  if (m.kind === "other" || (m.kind === "image" && !m.text)) { await deps.send(m.from, m.kind === "image" ? TEXTS.photo : TEXTS.other); return "unsupported"; }

  let reply = "";
  const r = await deps.acceptOnce.handle(ctx, "whatsapp", m.messageId, async () => {
    reply = await deps.converse(ctx, m.text ?? "", m.messageId);
  });
  if (r === "already_done") return "duplicate";
  await deps.send(m.from, reply);
  return "handled";
}
