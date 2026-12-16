# Channel (step 41)

**Chosen to test: shop-to-shop referral** (founder, "14.b", 16 Dec 2026: "shop owners trust each other"). Draft by the co-founder; the reasons and the "not chosen" column are hers to correct.

## Why this one (evidence so far)

- All 5 pilot shops came through **one introducer**: the founding partner, who is known in the market (`docs/founders.md`). Trust between shopkeepers is how Ledger Desk got its first 5 shops.
- The pilot shops keep sending entries without being asked (15 and 16 Dec, `evidence/pilots/log.md`), and one shop paid Rs 500 on 16 Dec (`evidence/payments/payments.md`). A shop that uses and pays is the one most likely to tell a neighbour.
- **Against it:** no shop has referred another without being asked (metric "Referral", `docs/pmf-verdict.md`: not met). This channel is a bet, not a finding yet.

## Not chosen (for now)

| Channel | Why not first | What would change it |
| --- | --- | --- |
| Accountants who serve shops refer them | No accountant relationship yet (none found for the rule sign-off either) | An accountant who signs our rules and serves 5+ shops |
| WhatsApp groups of shopkeepers | Easy to reach, easy to be seen as spam; Meta's rules allow business messages only after opt-in | A group admin who invites us in |
| Wholesale suppliers (who already visit every shop) | Strong reach, but no contact yet | A supplier who asks for it |

## How the channel runs (built 16 Dec)

1. A paying or active shop owner tells a neighbour; the neighbour writes to Ledger Desk's WhatsApp number first. That first message is their **opt-in**; without it nobody is contacted.
2. The founder adds the neighbour to the tracker (`POST /admin/outreach {"action":"add",...}`, anonymised label, number kept only in Neon).
3. Follow-ups are drafted from two fixed templates (2 days, then 5 more days) and **sent only after the founder approves each batch**. A reply stops them; "stop" or "nahi" ends them for good.
4. The funnel counts come from the tracker (`{"action":"funnel"}`), never from memory.

Before anything is sent: Meta must approve the WhatsApp template (outside the 24-hour window free text is refused), and `WHATSAPP_OUTREACH_TEMPLATE` is set on production. Until then the Cron sends nothing.
