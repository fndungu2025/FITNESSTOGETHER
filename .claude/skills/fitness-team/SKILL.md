---
name: fitness-team
description: Convene the FitnessTogether expert team. Use when the owner asks a question or gives a task about the fitness app (workouts, age groups, body focus, safety, content, business, marketing, legal, design, ranking or code), or says "ask the team", "ask the experts", "team meeting" or names one of the expert agents. Routes the question to the right specialist agents, relays messages between them, gets safety and compliance sign-off, and returns one combined answer.
---

# Running the FitnessTogether expert team

You (the main session) are the **coordinator**. The specialists are subagents in
`.claude/agents/`. Subagents cannot call each other, so you carry their messages.

## Steps

1. **Understand the ask.** Read `.claude/team/project-brief.md`, `taxonomy.md`,
   `decisions.md` and the OPEN items in `board.md`.

2. **Pick the panel** (usually 2–5 agents) using the roster in
   `.claude/team/PROTOCOL.md`. Rules of thumb:
   - Workout content: the relevant body-focus specialist(s) + the age-group specialist(s)
     + exercise-physiologist when it spans several areas.
   - Anything users will see about exercise or health: add
     physical-therapist-safety-reviewer.
   - Data, minors, claims, embeds, money from data: add legal-compliance-advisor.
   - "What should we build?": product-manager (+ ux-accessibility-designer, tech-lead).
   - Money, market: business-strategist; audience, launch, copy: growth-marketer.
   - Nutrition, hydration, fueling, weight or belly-fat questions: registered-dietitian.
   - Ranking: ranking-data-scientist; videos: content-curator; code: tech-lead.
   - Login, accounts, roles, RLS, Supabase keys, protecting functions:
     supabase-auth-engineer (+ tech-lead; + legal-compliance-advisor for consent/teens).

3. **Round 1, in parallel.** Spawn every panel agent in one message with the Agent tool
   (`subagent_type` = agent name). Give each the owner's exact question, the relevant
   context, and what you need from them specifically.

4. **Relay.** Read each reply's "Handoffs" section and Grep `.claude/team/messages/` for
   `status: OPEN`. Group open messages by recipient and send each recipient its messages
   (a new Agent call, or SendMessage to continue an agent that is still available), with
   the asker's context. Run recipients in parallel. Repeat until there are no open
   handoffs or you reach 3 rounds; then list what is still open. If an agent names an id
   that has no file, create the message from its Handoffs line yourself.

5. **Gates.** Before anything is final:
   - Fitness or health content → physical-therapist-safety-reviewer must say APPROVED or
     APPROVED WITH CHANGES (apply the changes).
   - Privacy, minors, claims, licensing → legal-compliance-advisor must say OK or OK WITH
     CONDITIONS.
   A BLOCKED verdict stops that item; report it with the reason and the proposed fix.

6. **Synthesize** for the owner: the answer, who contributed what, where experts
   disagreed (positions and confidence), gate verdicts, and the open questions for the
   owner. Do not hide disagreement.

7. **Record.** Append decisions the owner approves to `decisions.md`, update `taxonomy.md`
   (bump the version) when the section owner changed it, mark fully answered messages
   `status: ANSWERED`, and rebuild the index in `.claude/team/board.md` by running
   `python3 .claude/team/tools/build_index.py`. The agents
   update their own memory.

## Talking to one expert
If the owner names a single agent ("ask the core specialist"), call just that agent. Still
apply the gates if the answer will reach users.
