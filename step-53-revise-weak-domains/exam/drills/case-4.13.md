# Case drill: 4.13 Improving the Worker Safely

> Written by the co-founder (Claude) on 20 Dec 2026, as a draft. This startup is made up. Write your diagnosis below **before** you open `answers/case-4.13-answer.md`.

**IntakeDesk** runs an AI worker that reads new client emails for small law firms and drafts a matter summary for a lawyer to approve. Its nightly learning job proposed a lesson: "When the email mentions a court date, put it in the first line." The founder's release went like this.

Exhibit: release log

| Time | Event |
| --- | --- |
| Mon 21:00 | Lesson L-7 proposed from 6 lawyer corrections |
| Mon 21:40 | Eval gate: L-7 passes 5 of 5 held-out cases, judged by a different model than the one that wrote it |
| Tue 09:10 | Founder edits L-7's text by hand: "...in the first line, **and mark it urgent**" |
| Tue 09:15 | Release R-12 built from the edited L-7 |
| Tue 09:20 | Canary: R-12 to 5% of firms for 48 hours, with automatic rollback if lawyer corrections rise by 20% |
| Thu 09:30 | No rollback; R-12 goes to every firm |

**What is wrong, and what should the founder do?**

## My diagnosis (written before I opened the answer)

⏳

## After opening the answer

- What I got right: ⏳
- What I missed: ⏳
- Did I fall for the harmless detail? ⏳
