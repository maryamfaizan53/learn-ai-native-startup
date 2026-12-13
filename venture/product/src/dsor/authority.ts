// Who holds which role in which company. Re-checked on every door call (never cached from the token).
// In-memory now; step 20 backs it with Better Auth's members table in Neon.
export type Role = "owner" | "staff" | "system"; // system: a scheduled process acting for the shop, read-only
export interface Authority {
  roleOf(companyId: string, userId: string): Promise<Role | undefined>;
}

export function createMemoryAuthority(seed: Record<string, Record<string, Role>>) {
  const roles = new Map(Object.entries(seed).map(([c, m]) => [c, new Map(Object.entries(m))]));
  return {
    async roleOf(companyId: string, userId: string) {
      return roles.get(companyId)?.get(userId);
    },
    remove(companyId: string, userId: string) {
      roles.get(companyId)?.delete(userId);
    },
  };
}
