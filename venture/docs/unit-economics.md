# Unit economics (step 36): draft, 16 Dec 2026

> Drafted by the co-founder from `cost-recount-16dec.md`, the pilot log and the bills in `step-36-know-your-numbers/bills/`. **Not a full pilot month yet:** the pilot ran 11 to 16 Dec, so every monthly number below is a projection from days, and says so. Five shops is a very small number. Not checked by an accountant.

## The statement for one shop (projected month, pilot design)

| Line | Rs | Source | How sure |
| --- | --- | --- | --- |
| Revenue | 500 | 1 of 5 shops paid Rs 500 on 16 Dec (`evidence/payments/payments.md`) | measured, 1 payment |
| Model cost | 0 | Groq free plan | free-plan limit, not a price |
| Runtime | 0 | Cloudflare and Neon free plans; bills show $0 | measured (bills) |
| Review time (the founder) | 1,000 | 5 min a day at Rs 400 an hour (her estimate × a guessed rate) | estimate |
| **Contribution I** | **−500** (or **+500** in cash) | | |
| Platform share | 0 | free plans | measured |
| **Contribution II** | **−500** | | |

**The biggest line** is the founder's own review time. What would shrink it: the worker posting the night list and the "sahi hai?" messages itself (WhatsApp Cloud API, debt D4), which brings Meta's message fee back; and fewer corrections (11 of 13 entries confirmed on the first "haan" on 16 Dec).

## Price floor (from `reports/sensitivity.ts` with 150 entries a month at 1 minute each, at today's costs with her time counted)

- 50% margin: **Rs 2,000** a month. 70% margin: **Rs 3,333.34** a month.
- At Rs 500, the margin is only positive if her time per shop falls below about 2.5 minutes a day, or isn't counted.

## Sensitivity (one change at a time)

To fill from `reports/sensitivity.ts` once a full month of usage rows exists (from mid-January 2027): review rate 100% to 20%; a paid model at Groq's listed price; context length halved.

## CAC, LTV, payback

| Measure | Value | How it was worked out | How sure |
| --- | --- | --- | --- |
| CAC | ⏳ | (her hours reaching the 5 shops × her rate) ÷ shops won; **needs her hours** | — |
| LTV | ⏳ | Rs 500 × months a shop stays; no shop has stayed a month yet | unknown |
| Payback | ⏳ | CAC ÷ monthly contribution; contribution is negative with her time counted | — |

**Honest summary:** in cash the business makes Rs 500 per paying shop; with her time counted it loses Rs 500. The step's own prerequisite (a month of pilot use) is met around mid-January 2027; this file is updated then.
