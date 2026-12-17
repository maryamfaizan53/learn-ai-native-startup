# Launch gate (step 42): draft status, updated 17 Dec 2026

The decision (**go on to Scale** or **stay in Launch**) is the founder's, made in Defence 6. This draft only says where the evidence stands today, honestly.

| Part | Passes when | Where it stands (17 Dec) | Evidence |
| --- | --- | --- | --- |
| Repeatable growth with known unit economics | One channel brings customers at a known CAC; LTV and payback known | **Not met yet.** Channel chosen (shop-to-shop referral). Experiment 1 day 1: 3 of 5 owners told others, 1 shop wrote in on its own, 0 started or paid. Experiments 2 and 3 not run; no CAC (needs customers won); LTV unknown (no shop has stayed a month). 1 payment of PKR 500 (16 Dec) | `docs/channel.md`, `docs/funnel.md`, `docs/unit-economics.md`, `evidence/channel/experiment-01.md`, `evidence/payments/payments.md` |
| A product that holds production load | Load, service levels, alerts, restores and a drill, all evidenced | **Mostly met.** Load test 150/150 on staging (run 3, 17 Dec); restore drills on dev and production; service levels and `/status`; second AI review done. Missing: the runbook drill with a real person | `product/docs/load-report.md`, `restore-drill.md`, `service-levels.md`, `runbook.md`, `second-ai-review.md` |
| Operations that run without the founder | The routine runs on schedule by written rules; she can name what she stopped doing | **Partly.** The schedule runs (night list, reminders, weekly brief); founder audit shortened to 3 days (17 to 19 Dec) by her decision; the step asks for two weeks | `docs/operations/` |

**Missing before Defence 6:** experiments 2 and 3 (hypothesis first), CAC in `funnel.md`, the audit sorted into automate, delegate and founder-only, the runbook drill, a second AI's review of this file, and her decision with the strongest case against it.

**Her decision (17 Dec 2026, 16:44 UTC): stay in Launch** ("stay rakhte hain"). The co-founder's reading was the same: The product and the pilot are real; the channel has one day of data.
