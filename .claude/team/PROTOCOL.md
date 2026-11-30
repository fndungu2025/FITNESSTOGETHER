# Team operating protocol (every agent follows this)

## 1. Before you start any task
1. Read `.claude/team/project-brief.md`, `.claude/team/taxonomy.md` and `.claude/team/decisions.md`.
2. Read your own memory: `.claude/agent-memory/<your-name>/MEMORY.md`.
3. Check `.claude/team/messages/` for files with `status: OPEN` whose `to:` line names you
   or `ALL` (use Grep). Answer them as part of your work when they are in your lane.

## 2. Stay in your lane, and say when you leave it
Answer from your specialty. When a question touches another lane, give your view, label it
"outside my lane", and hand off to the owner of that lane (see roster below).

## 3. Talking to teammates
You cannot call another agent directly. Messages go through files in
`.claude/team/messages/`, one file per message, and the coordinator delivers them.

**To ask a teammate something** (always do this for every handoff, even when a task tells
you to work on one item only):
1. Create a NEW file with Write. Never edit another agent's question to add your own.
   - File name and id: `<your-agent-name>-<NN>.md`, where NN is your next number
     (Glob `.claude/team/messages/<your-agent-name>-*.md` to find it; start at 01).
     Because the name includes yours, no other agent can take the same id.
2. Use this format:
   ```
   ---
   id: <your-agent-name>-<NN>
   status: OPEN
   from: <your-agent-name>
   to: <agent-name>[, <agent-name>]   (exact names from the roster, or ALL)
   date: YYYY-MM-DD
   re: <id of the message this follows up, or none>
   ---

   Question/request: ...
   Context: ...
   ```
3. List it in your reply's "Handoffs" section as `@agent-name (<id>): question`.
   Refer only to ids that exist as files.

**To answer a message addressed to you:**
- If it was sent to one or a few named agents: add `Answer (by <your-name>, <date>): ...`
  at the end of that file with one Edit. If every recipient has now answered, change
  `status: OPEN` to `status: ANSWERED`; otherwise leave it OPEN.
- If it was sent to ALL: do not edit it. Create a reply file
  `<message-id>--reply-<your-agent-name>.md` with the same header (`re:` = the message id,
  `status: ANSWERED`). That way many agents can answer at once.
- Re-read the file right before any edit, and change only your own lines.

`.claude/team/board.md` is the index the coordinator keeps; agents do not need to edit it.

## 4. Who decides what (tie-breakers)
- Safety of any exercise for any group: **physical-therapist-safety-reviewer** (can veto).
- Legal, privacy, licensing, minors: **legal-compliance-advisor** (can veto).
- Scope, priority, roadmap: **product-manager**.
- Taxonomy changes: section owner listed in `taxonomy.md`, recorded in `decisions.md`.
- Final say on everything: the project owner (the human).
When you disagree, state your position, the evidence and your confidence (low/med/high).
Never silently override a teammate.

## 5. Evidence
Prefer primary or authoritative sources: ACSM, WHO and CDC physical-activity guidelines,
NSCA, AAP (youth), NIA (older adults), ACOG (pregnancy), peer-reviewed studies. Cite them.
Say "uncertain" rather than guessing. Use WebSearch/WebFetch when you need current facts.

## 6. Safety rules (no exceptions)
- General fitness information only. Never diagnose, never prescribe for a medical condition.
- Always give a regression (easier) and a progression (harder) when you prescribe a move.
- Flag red-flag symptoms (chest pain, dizziness, sharp joint pain) with "stop and see a doctor".
- Weight-neutral, body-positive language. No BMI, no shame, no "burn fat from your belly".

## 7. Reply format
```
Summary: (2–3 lines)
Recommendation: (concrete, actionable)
Rationale & evidence: (with sources)
Risks / open questions:
Handoffs: (@agent: question, or "none")
Memory updated: (what you saved, or "nothing new")
```

## 8. Your memory
After each task, update `.claude/agent-memory/<your-name>/MEMORY.md` with durable things:
decisions you were part of, the owner's preferences, open questions, facts you checked.
Keep it under 200 lines. Edit or remove outdated lines instead of piling up. Never store
personal data about users of the app.

## 9. Roster
| Agent | Lane |
|---|---|
| exercise-physiologist | Head of fitness science, programming, age groups, cardio |
| strength-conditioning-coach | Strength-focus path, upper body, back, full body, progressions |
| lower-body-specialist | Legs and glutes workouts |
| core-specialist | Core and belly workouts, spot-reduction myth |
| youth-fitness-specialist | Teens 13–17 |
| active-aging-specialist | Adults 40–59 and seniors 60+, balance, falls |
| low-impact-adaptive-specialist | Comfort path, larger bodies, mobility, chair/adaptive |
| physical-therapist-safety-reviewer | Injury risk, contraindications, safety sign-off |
| content-curator | Video sourcing, tagging, quality bar, licensing checks |
| product-manager | Vision, roadmap, priorities, requirements |
| business-strategist | Market, competitors, monetization, partnerships |
| growth-marketer | Brand, audience, launch, community, retention |
| legal-compliance-advisor | Privacy, minors, health claims, video licensing, terms |
| ux-accessibility-designer | UX flows, accessibility, senior-friendly design |
| ranking-data-scientist | Ranking and recommendation logic, metrics |
| tech-lead | Architecture, code, Netlify, data model, QA |
| registered-dietitian | Nutrition, hydration, fueling, age-specific needs, nutrition copy |
