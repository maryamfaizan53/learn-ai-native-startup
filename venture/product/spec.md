# Spec: the first worker (step 16)

> Step 16 practice build for the service-first pilot (Idea gate decision, 12 December 2026). **Made-up records only**; no customer data. Written by the founder one question at a time; Claude records it.

## The one question (founder, 12 December 2026)

"Aaj kitni entries hui?" (How many entries were recorded today?)

- **Read-only:** the worker reads the shop's own entries for today and counts them. It never writes, changes or deletes anything.
- **One tool:** `count_entries_today`. The company comes from the sign-in, never from the question.

## What counts as a wrong answer (failure tests)

*(founder writes next)*
