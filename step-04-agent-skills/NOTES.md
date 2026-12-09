# Step 4: Agent Skills

**Done when:** `venture/skills/` holds `interview-debrief` and `business-or-personal`, each with a `SKILL.md` and a `TESTS.md` (three inputs, one look-alike, one miss or misuse fixed and re-tested); both are copied to `.claude/skills/` and `.agents/skills/`; and my founding partner has checked every rule of `business-or-personal`, with his approval recorded here.

## What I did

- **Founder skill** `venture/skills/interview-debrief/` (48 lines): turns one interview's anonymized notes into Source, Confirmed, Challenged, Surprised and Ask next time; every point with a short quote and the question that drew it out, never invented; insider, second-hand and "stated, not shown" marked; refuses to work on notes with personal details. The description says when to use it and three cases when not (planning questions, comparing many interviews, summarizing other documents).
- **Expert skill** `venture/skills/business-or-personal/`: seven rules in order (ask before guessing; shop costs; household costs; shelf goods taken home at cost; shared bills split by a fixed share; owner's pay is drawings; loans and udhaar are neither), five worked examples, a source for each rule. **Status: draft.** Claude wrote it *before* the hour with my partner, from his step 1 interview and general practice; rules 2 to 7 are marked [INFERRED]. The five examples are made up and will be replaced by his real, anonymized ones.
- **Expert hour:** not held yet. Guide with questions in Urdu: `expert-hour-guide.md` (covers README prompts 3 and 6).
- **Tests** (`TESTS.md` in each skill): 9 requests in round 1, 5 harder ones, then 6 again in round 2, each in a fresh AI session that saw only the skill descriptions. Honest limits: the sessions were Claude subagents run by my co-founder in the cloud, not Claude Code on my laptop; `business-or-personal`'s inputs are synthetic until the partner gives real ones.
- **Misses found and fixed:**
  - `business-or-personal` (description): cash taken from the galla for home loaded only with medium confidence, because v1 waited for the words "business or personal". Rewrote the description in the owner's own words; round 2 loaded with high confidence, look-alikes still not loaded.
  - `interview-debrief` (body): it loaded every time, but skipped "which belief was tested". Now it must write "Belief tested: ..." at the top.
  - Two gaps in rules 4 and 6 (unknown cost price; is a relative's pay really for work) fixed by asking the owner.
- Copied both skills to `.claude/skills/` and `.agents/skills/`.

## Expert approval

**Not yet.** The founding partner has not checked the rules. To do: the hour in `expert-hour-guide.md`, then update the skill with his corrections, then record here: date, which rules he approved, changed or left for the accountant. A qualified accountant (CA, ACCA or ICMA) must still sign before any customer relies on them.

## Optional check on my laptop

Open the fork in Claude Code, start a new session and paste test 3 from `venture/skills/business-or-personal/TESTS.md`. It should say it is using the `business-or-personal` skill and ask what the Rs 5,000 was for.

## Gilsdorf round (Claude's end-of-step check, 2026-12-09)

| Area | Grade | Evidence |
| --- | --- | --- |
| Correctness | 8 | Every test routes correctly after the fixes (round 2 in both `TESTS.md`); each rule has a source and an example. Loses points: the expert hasn't approved the rules, and the tests ran in subagents, not in Claude Code on my laptop. |
| Safety and privacy | 9.5 | Roles only; test inputs come from the already-anonymized step 1 interview or are labelled synthetic; the debrief skill refuses notes with personal details; the expert skill never records without the owner's yes and is marked draft until an accountant signs. |
| Clarity | 9 | Both skills under 50 lines, rules in checking order, misses and fixes written up with before-and-after. |

Still open: the expert hour and approval; real, anonymized inputs for `business-or-personal`; a test in Claude Code on my laptop.

## Practice questions

Not taken. I chose to skip the practice questions for now.

## Key words, in my own words

- **Skill:** A folder with reusable steps that Claude loads only when match.
- **Description:** The one line Claude reads to decide to act.
- **Progressive disclosure:** Claude reads meta tags first and uploads all files only when needed.
- **Expert skill:** An expert's skill, written with examples and sources.
- **Trust decision:** Before installing someone's skill I recheck because it can not be useful for me.

## What I would do differently

*(my words)*

## Reflection

- **What I learned:** *(my words)*
- **What was hard and how I got past it:** *(my words)*
- **What I will learn next on my own:** *(my words)*
