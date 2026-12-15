# FitnessTogether

A workout-video finder (https://fitnesstogether.netlify.app/) that ranks workouts by age
group, movement style (impact) and body focus.

## Expert team
This repo has a team of 18 specialist agents in `.claude/agents/`, coordinated by the
`fitness-team` skill (`.claude/skills/fitness-team/SKILL.md`). For any question about
the app (fitness content, safety, business, legal, design, ranking or code), use that
skill to convene the right experts rather than answering alone.

Shared team files live in `.claude/team/`:
- `project-brief.md`: what the product is
- `taxonomy.md`: age groups, impact levels, body focuses, video metadata (single source of truth)
- `decisions.md`: decision log
- `messages/`: one file per message between agents; `board.md` is the index
- `PROTOCOL.md`: rules every agent follows

Each agent has its own memory in `.claude/agent-memory/<agent>/MEMORY.md`, and its reasoning
style ("brain") in `docs/agent-brains.md`. Knowledge folders: `docs/knowledge/<topic>/`.

The human team overview is in `docs/TEAM.md`.

## Non-negotiables
- General fitness information, not medical advice; safety review before content ships.
- Accounts and per-account usage tracking are planned (D-005); collect only what is needed,
  with clear consent. Weight is optional, never asked of teens (D-004), never shared, no BMI.
- Weight-neutral, inclusive language; no spot-reduction ("burn belly fat") claims.
