# Step 00 notes: Are You Ready? Readiness Check

Route: On my own
Hours: build sessions ___ · reading ___ · total ___
Academy fork: https://github.com/maryamfaizan53/learn-ai-native-startup (Ledger Desk in `venture/product`, last commit "step 33 audit")

> Drafted with Claude on 16 December 2026 from my fork and the live vendor pages. Every line marked **✍️ ME** is mine to write in my own words before I commit.

## What I built and how to run it

Nothing new is built in Step 00. I checked that my Academy platform and worker are ready, mapped the market, recorded my access to the reference products and pinned a first provider catalog.

To repeat the code checks, in `../learn-ai-native-startup/venture/product`:

```bash
npm ci
npx vitest run test/tenant/cross-tenant.test.ts   # cross-tenant suite
npx vitest run                                    # full suite (live Neon tests skip without .env)
npm run typecheck
node --experimental-strip-types scripts/tool-selection.ts --replay   # golden set from recorded answers
npm run golden                                    # live, needs GROQ_API_KEY: run only within my budget
```

## The five checks

| Check | Result | Evidence |
| --- | --- | --- |
| 1. A platform you can build on | **Pass** | Highest tag `step-30-done` (commit b7fa159, "step 30 deletion run on a Neon branch"): its cross-tenant suite passed 8 of 8 (16 Dec 2026). At the latest commit: full suite 249 passed, 18 skipped (live Neon), typecheck clean. Better Auth, Neon RLS (migrations 002, 003, 007), MCP server and App, WhatsApp channel all present. |
| 2. A durable worker with evals | **Pass** | `@earendil-works/pi-durable` 1.8.0, `@earendil-works/pi-ai` 1.8.0, `agents` 0.35.1 (installed versions). Tool-selection golden set 19 of 20 from recorded answers (my minimum is 17). The live `npm run golden` set: ✍️ ME, score ___ of 5 on ___ |
| 3. Git, GitHub Desktop and my coding agent | ✍️ ME | Fork cloned in GitHub Desktop next to `learn-ai-native-startup`; Code tab open on it; permission rule refusing `git commit` and `git push` set: yes / no |
| 4. Model accounts with spending limits | ✍️ ME | Screenshots (no account numbers) of each limit: Cloudflare ___, Workers AI / AI Gateway ___, Groq ___. `.env` and `.dev.vars` git-ignored: yes (checked by work-checker) |
| 5. The reference products, recorded honestly | ✍️ ME | See "Reference-product access" below |

### Gaps and my plan

- **Academy step tags.** Done: `step-30-done` pushed on 16 Dec 2026. I'm still finishing Academy steps 31 onward in parallel and will tag each when done.
- **Stack defaults.** My Academy product uses TypeScript 5.9 and `wrangler`; this bootcamp's defaults are TypeScript 7 and the `cf` CLI. Plan: decide in step 1 whether to move, with a reason in that step's Decisions table.
- **Model calls outside a port.** Today models are called from `src/worker/index.ts:251` (Pi AI with Groq), `src/openai/worker.ts:3` (OpenAI Agents SDK), and the scripts `live.ts`, `jobs.ts`, `golden.ts` and `tool-selection.ts:53` (direct fetch to Groq). Step 1 moves every call behind `src/models/`.

## Market map

Read on the vendors' own pages: [Claude Duet](https://claude.com/product/claude-duet) (copy retrieved 15 Dec 2026) and [Introducing Dots](https://openai.com/index/introducing-dots/) (copy retrieved 16 Dec 2026). All entries are **documented**, not measured.

| Function | Claude Duet | OpenAI Dots | Ledger Desk worker: part and step |
| --- | --- | --- | --- |
| Standing rules | Set once what it can do without asking; still checks before higher-risk actions | Custom Rules: allow, require approval or block an action | Standing duties as data; standing grants per duty (steps 5, 11) |
| Watching connected apps | Memory, skills and connectors from your Claude account; 15,000+ tools | Its own apps; plugins to 4,000+ apps; read-only tools for background research | Sandbox sources as read-only MCP tools; triggers on schedules and events (steps 1, 6) |
| Morning brief | Daily brief at 8:30 AM: priorities, quick decisions, meeting prep | Not described on the page | Scheduled duty run into the inbox (step 6) |
| Finding work nobody assigned | Flags time-sensitive items; drafts overdue follow-ups | Proactive research | Discovery inside the sources a duty watches, new duties only as proposals (step 5) |
| Knowing when to speak | Surfaces what needs you | Decides when to act alone and when to ask | Alert precision and recall, quiet hours, quiet days (step 7) |
| Seeing and steering the work | See what it's doing, steer it, channels per work stream | Activity View; redirect dots | The inbox: one private work list per person (step 8) |
| Keeps working when you leave | Hand over a goal and close the app | Background work 24/7 | Commitments in the business record, reloaded after restarts (steps 4, 9) |
| Asks before important actions | Checks before a sensitive message or a payment | Some sensitive tasks always stay with you | Approval bound to the exact revision (step 11) |
| An independent check | Not described on this page | Auto-review against instructions, rules and safety requirements | Code checks every figure; `authorize` checks every action (steps 4, 11) |
| Never sees passwords | Not described on this page | Saved passwords used without exposing them to the model | Keys in a vault no model sees (step 10) |
| Memory and learning | Persistent memory across conversations | "Learn from feedback over time", notes to itself | Corrections with scope, owner and delete (step 9) |
| Its model | Claude Opus 5.5 by default | GPT-6 Astra; GPT-6.1 Terra added; different models for different parts | The model port: two providers, switch, zero bytes to a prohibited one, league (steps 3, 15, 16) |
| Its own identity | Not described on this page | Specialist dots get their own identity, credentials and access (enterprise pilots) | Own principal, address, vault, activity record, spending limits (step 10) |
| Its own browser, with take-over | Own cloud computer; take over its browser to finish a step | Own browser | Browser Run per duty, allow-list, take-over and hand-back (step 13) |
| Its own cloud computer | Yes | Yes | Linux sandbox per company, started per duty (step 14) |
| Uses a person's own Chrome or laptop | With permission, switches to your Chrome | You can let a dot use your laptop | **Coverage gap** (not built) |
| First drafts of documents, models, prototypes | Whiteboards, spreadsheet models, site prototypes | Not described on this page | **Coverage gap**, apart from the close workbook (step 14) |
| Voice | Not described on this page | Voice calls | **Coverage gap** |
| Hand-off to coding agents | Works across chats, projects and coding sessions | Tasks run in Codex | **Coverage gap** |
| Where it lives | iOS, Android, Mac, web | ChatGPT, Slack, Teams | Web inbox, MCP App in Claude and ChatGPT, WhatsApp alerts (step 8) |
| Plans | Pro, Max, Ultra, Team; uses the plan's limits; enterprise private beta | Plus, Pro and all Business plans (Dec 14 update); Enterprise on by default | Priced per workload (step 18) |

**Changed from the docs (16 Dec 2026):** the README and `docs/sources-and-versions.md` say Dots is for "Pro and Business Premium". The Dots page's 14 December update says "available globally on Plus, Pro, and all Business plans, including the EEA, UK, and Switzerland" ([link](https://openai.com/index/introducing-dots/)). I need to check this myself against the live page.

### Chat assistant versus always-on agent: my three answers

✍️ ME: ask Claude for the three questions in my session, then answer them here with every AI app closed.

1. Q: ___ · My answer: ___
2. Q: ___ · My answer: ___
3. Q: ___ · My answer: ___

## Reference-product access

| Product | Available? | My plan | Country | Date checked | Test account (never my real mail, calendar or bank) / reason |
| --- | --- | --- | --- | --- | --- |
| Claude Duet | ✍️ ME | Claude Pro | Pakistan | ___ | The page says "more than 150 countries" but doesn't list them: check claude.ai/duet or the Help Center |
| OpenAI Dots | ✍️ ME | ___ | Pakistan | ___ | The page links a help article for eligible markets |

## Provider catalog (first draft)

Every fact is **documented**, from the page linked and retrieved on the date shown. Tool-calling and structured-output support is **not stated** on the pricing page; I check each model's own page in step 3.

**Provider A: Workers AI** through the `AI` binding ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), retrieved 16 Dec 2026). Free allocation: 10,000 Neurons a day, then $0.011 per 1,000 Neurons on Workers Paid.

| Model ID | Input $/M | Output $/M | Tool calling | Structured output |
| --- | --- | --- | --- | --- |
| `@cf/openai/gpt-oss-120b` | 0.350 | 0.750 | not stated, check | not stated, check |
| `@cf/meta/llama-4-scout-17b-16e-instruct` | 0.270 | 0.850 | not stated, check | not stated, check |
| `@cf/zai-org/glm-4.7-flash` | 0.060 | 0.400 | not stated, check | not stated, check |

**Provider B: Groq** through AI Gateway (Groq is a native AI Gateway provider: [docs](https://developers.cloudflare.com/ai-gateway/usage/providers/groq/), retrieved 15 Dec 2026). I already use it in the Academy with `openai/gpt-oss-120b`.

| Model ID | Input $/M | Output $/M | Tool calling | Structured output |
| --- | --- | --- | --- | --- |
| `openai/gpt-oss-120b` | unavailable: groq.com/pricing lists no per-token prices; read console.groq.com | unavailable | ___ | ___ |
| `openai/gpt-oss-20b` | unavailable, as above | unavailable | ___ | ___ |
| ✍️ ME: a third model from the Groq console | ___ | ___ | ___ | ___ |

✍️ ME: check two of these facts myself against the live pages: fact 1 ___, fact 2 ___.

## Which customers would most value it

✍️ ME: one paragraph from my Academy discovery notes (steps 11 and 12). Which Ledger Desk customers would most value a worker that watches their bills unasked, and why?

## Skills

The work-checker self-test passed 60 of 60 and the practice-questions self-test passed 37 of 37 (16 Dec 2026, in Claude's session). ✍️ ME: rerun both in my own session: ___ and ___.

## Progress tracker

- [ ] Class 1: Map the market and write the day · API spend: $
- [ ] Class 2: Two records and two providers · API spend: $
- [ ] Class 3: Money, dates and the record (defence) · API spend: $
      Milestone 1 reached: The day and the record
- [ ] Class 4: Standing duties, in her words · API spend: $
- [ ] Class 5: Triggers that fire once, and a worker that sleeps · API spend: $
- [ ] Class 6: When to interrupt · API spend: $
- [ ] Class 7: The inbox in the chat · API spend: $
- [ ] Class 8: The day, end to end (defence) · API spend: $
      Milestone 2 reached: An ambient worker
- [ ] Class 9: Its own name, and approval bound to a revision · API spend: $
- [ ] Class 10: The interruption test · API spend: $
- [ ] Class 11: Its own browser · API spend: $
- [ ] Class 12: Its own computer · API spend: $
- [ ] Class 13: Keep the worker, change the model (defence) · API spend: $
      Milestone 3 reached: Its own hands, any model
- [ ] Class 14: Many models and the league · API spend: $
- [ ] Class 15: The matched benchmark · API spend: $
- [ ] Class 16: Price the workload · API spend: $
- [ ] Class 17: Run it anywhere, then decide (defence) · API spend: $
      Milestone 4 reached: Prove it, price it, decide

## Reflection

- What I learned: ✍️ ME
- What was hard, and how I got past it: ✍️ ME
- What I will learn next on my own: ✍️ ME