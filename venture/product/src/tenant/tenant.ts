// The tenant module (step 20): the ONE place that turns a request into (person, company, role).
// - The person and company come from the verified session only (Better Auth: user id and the session's
//   active organization). Never from a URL, a header, a body, a document or the model.
// - Membership and role are re-checked in the database on every request, so a removed member is refused
//   on their next request even with a valid session.
// - Every database call then runs with the company set by set_config (src/db/neon.ts).
import type { Role } from "../auth/roles.ts";
import type { Authority } from "../dsor/authority.ts";
import type { TenantContext } from "../dsor/types.ts";

export type VerifiedSession = { userId: string; activeCompanyId: string | null };

/** Verifies the caller's session (a cookie or a bearer token). Returns null when there is none or it is invalid. */
export interface SessionSource {
  verify(req: Request): Promise<VerifiedSession | null>;
}

export type Tenant = { ctx: TenantContext; role: Role };
export type TenantResult = { ok: true; tenant: Tenant } | { ok: false; status: 401 | 403; reason: string };

export async function resolveTenant(sessions: SessionSource, authority: Authority, req: Request): Promise<TenantResult> {
  const s = await sessions.verify(req);
  if (!s?.userId) return { ok: false, status: 401, reason: "sign in first" };
  if (!s.activeCompanyId) return { ok: false, status: 403, reason: "choose a company first" };
  const role = await authority.roleOf(s.activeCompanyId, s.userId); // fresh from the database, every request
  if (!role || role === "system") return { ok: false, status: 403, reason: "not a member of this company" };
  return { ok: true, tenant: { ctx: { companyId: s.activeCompanyId, userId: s.userId }, role } };
}
