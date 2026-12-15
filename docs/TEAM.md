# The FitnessTogether expert team

FitnessTogether ranks workout videos by **age group** (Teen 13–17, Adult 18–39,
Adult 40–59, Senior 60+), **movement style** (Comfort, Standard, Strength-focus) and
**body focus** (legs, core and belly, upper body, back, full body, cardio, mobility,
balance). Finishing it needs fitness knowledge, safety review, content work, business
planning, legal care, design and engineering. Below are the roles, each backed by an
AI agent in `.claude/agents/`.

## Roles

### Fitness subject-matter experts
| Agent | Real-world equivalent | What it covers |
|---|---|---|
| `exercise-physiologist` | ACSM clinical exercise physiologist | Head of fitness science: programming, intensity, cardio, age-group and body-focus taxonomy, final word among fitness specialists |
| `strength-conditioning-coach` | NSCA CSCS coach | Strength-focus path, upper body, back, full body, progressions, equipment tiers |
| `lower-body-specialist` | Lower-body trainer | Legs and glutes workouts for every age and impact level |
| `core-specialist` | Core and Pilates trainer | Core and belly workouts; keeps "belly" claims honest (no spot reduction) |
| `youth-fitness-specialist` | Youth strength coach / PE specialist | Teens 13–17: safe training, body-image-safe messaging |
| `active-aging-specialist` | Senior fitness specialist | Ages 40–59 and 60+: balance, falls, bone health, chair options |
| `low-impact-adaptive-specialist` | Inclusive fitness trainer | Comfort path, larger bodies, mobility, seated and adaptive workouts |
| `physical-therapist-safety-reviewer` | Doctor of Physical Therapy | Safety sign-off (can veto), contraindications, disclaimers |
| `registered-dietitian` | Registered dietitian (sports and healthy aging) | Nutrition, hydration, fueling around workouts, age-specific needs, honest belly-fat answers |

### Content
| Agent | Real-world equivalent | What it covers |
|---|---|---|
| `content-curator` | Fitness content strategist | Finding, rating and tagging videos; catalogue coverage; embed permissions |

### Business
| Agent | Real-world equivalent | What it covers |
|---|---|---|
| `product-manager` | Consumer health PM | Vision, roadmap, MVP scope, user stories, priorities (tie-breaker on scope) |
| `business-strategist` | Digital health strategy consultant | Market, competitors, monetization, partnerships, pricing |
| `growth-marketer` | Wellness brand marketer | Brand voice, audiences, launch, SEO, community, retention |
| `legal-compliance-advisor` | Privacy and tech counsel | Privacy, minors (13–17), disclaimers, video licensing, ad claims (can veto) |

### Product and technology
| Agent | Real-world equivalent | What it covers |
|---|---|---|
| `ux-accessibility-designer` | Product designer, accessibility specialist | Flows, wireframes, WCAG 2.2, senior- and teen-friendly design |
| `ranking-data-scientist` | Recommender-systems scientist | How workouts are ranked per profile, on-device personalization, metrics |
| `tech-lead` | Senior full-stack engineer | Architecture, code, Netlify, data model, testing and QA |
| `supabase-auth-engineer` | Supabase Auth and security engineer | Login (email+password, Google), profiles and roles, RLS, protecting Netlify Functions |

The **coordinator** is the main Claude session running the `fitness-team` skill. It
picks the panel, carries messages between agents, enforces the safety and legal gates,
and gives you one combined answer.

## How they work together
- **Independent:** each agent has its own instructions, its own reasoning (it runs in a
  separate context) and its own memory file in `.claude/agent-memory/<agent>/MEMORY.md`.
- **Shared knowledge:** `.claude/team/` holds the project brief, the taxonomy (single
  source of truth), the decision log and the message board.
- **Communication:** an agent asks a teammate by creating a message file in
  `.claude/team/messages/` (one file per message, named after the sender so ids never
  clash) and listing `@agent (id): question` under "Handoffs" in its reply. The
  coordinator delivers each open message to its recipients in parallel and brings the
  answers back, for up to 3 rounds. `.claude/team/board.md` is the index.
- **Gates:** nothing about exercise or health reaches users without the physical
  therapist's approval, and nothing about privacy, minors or claims without the legal
  advisor's.

## How to use it
Open Claude Code in this repo and ask in plain words, for example:
- "Ask the team: which leg workouts should we offer for each age group?"
- "Team meeting: what should our MVP include, and how do we make money?"
- "Ask the core specialist to rewrite our belly-workout descriptions."
- "Have the content curator find 10 Comfort-style core videos for Seniors 60+."

## Good first tasks
1. Board item M-001: every expert reviews taxonomy v0.1.
2. Build the full workout catalogue per body focus × age group × movement style.
3. Define the ranking formula and the "Why this?" labels.
4. Move the live site's source code into this repo.

## Scope note
Nutrition advice is general and weight-neutral. The dietitian does not write individual
meal plans or advise on medical conditions; it refers those to the user's own clinician.
