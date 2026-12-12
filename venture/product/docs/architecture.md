# Architecture: Ledger Desk (founder's sketch, built one question at a time)

> Started 12 December 2026. The founder answers each box first; Claude completes the sketch only after it is done (step 17, instruction 3).

## Layer 1: Channels (how the shopkeeper reaches us)

- **WhatsApp** and **Claude**, both. Founder, verbatim: "whatsapp or claude dono option rakhne chahye".
  - During the pilot (from 14 Dec), WhatsApp means the founder's own WhatsApp, run by hand. The WhatsApp bot comes in step 20.
  - Claude means the MCP connector (step 21). Because it uses only standard MCP, it should also work in ChatGPT, but ChatGPT was not chosen as a target. *(Claude's note.)*

## Faces

- **WhatsApp is the main face**: the daily work happens here (udhaar entries, "kis ka kitna baaki hai").
- **Claude is the backup face**, for when it's needed.
- Founder, verbatim: "wese to kaam whatsapp pe ho lakin jb zrurt pare to claude bhi use kar skte hain".
- Both faces call the same core: one set of tools and rules, two doors.

## Trust: who can do what (role contract)

- **(a) Only the owner** both makes udhaar entries and sees balances. Founder's choice: "a" (12 Dec 2026).
- Options she didn't choose: (b) staff enter but only the owner sees balances; (c) staff do both.
- This is checked in code on every call, in both faces. The shop always comes from the sign-in (for WhatsApp, the linked number), never from the message.

## Core and data accounts

*(pending)*
