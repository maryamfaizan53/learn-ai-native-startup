// The governed door's port for slice 2 (udhaar). Adapters: fake (tests), native-neon (Ledger Desk's own records).
// Every call carries the tenant context from the verified sign-in, never a company from tool input.
export type TenantContext = { readonly companyId: string; readonly userId: string };

export type Customer = { id: string; name: string };
export type MovementKind = "udhaar" | "repayment";
export type Movement = {
  key: string; // idempotency key: the owner's message id
  customerId: string;
  kind: MovementKind;
  amount: string; // exact decimal, two places
  currency: "PKR";
  at: string; // ISO time
};

export interface UdhaarPort {
  listCustomers(ctx: TenantContext): Promise<Customer[]>;
  addCustomer(ctx: TenantContext, name: string): Promise<Customer>;
  /** Posts once per (company, key). A second call with the same key returns "duplicate" and changes nothing. */
  postMovement(ctx: TenantContext, m: Movement): Promise<{ status: "posted" | "duplicate" }>;
  listMovements(ctx: TenantContext): Promise<Movement[]>;
  /** Outbox: events written in the same transaction as the change they describe. */
  unsentEvents(ctx: TenantContext): Promise<OutboxEvent[]>;
  markSent(ctx: TenantContext, eventIds: string[]): Promise<void>;
}

export type OutboxEvent = { eventId: string; type: "udhaar.movement_posted"; payload: Movement };
