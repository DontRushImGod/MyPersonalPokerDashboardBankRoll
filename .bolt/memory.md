# Project memory

## Product intent & audience

- Poker tracker app for logging sessions, results, and stats.
- User is newer to React/web fundamentals; wants educational, plain-language guidance.
- Goal: production-worthy, fully featured app with auth, user profiles, and a build roadmap.
- Direction: differentiate via professional/pro-player features and a monetization path.

## Brand personality & voice

- Educational, approachable, beginner-friendly but architecturally sound.
- Product tone skews "pro analytics": serious, polished, prestige-driven.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons.
- Aesthetic: beautiful, non-cookie-cutter, production-grade.
- No extra UI/theme/icon packages unless explicitly requested.
- Favored pattern: GitHub-style heatmap calendar (profit/loss per day) as a signature visual.
- Filters (date range, stakes, site) should be pervasive across stats/charts/insights.

## Decisions, constraints & rationale

- Framework fixed as **vite-react**.
- `.bolt/prompt` holds authoritative global instructions (design quality, stack limits, senior-architect persona, blueprint expectations) — not restated here.
- Differentiators proposed: (1) gamified progression — ELO-style Poker Rank, XP/levels, badges, challenges; (2) AI Coach insights — rule-based pattern detection with plain-English recommendations (honest, not fake AI); (3) session story/timeline feed. Gamified progression recommended as primary.
- Additional pro features proposed: heatmap calendar, stake-level filtering everywhere, CSV export + shareable stats card image, session-vs-plan review (pre-session intention grading), leaderboards by challenge points (not profit).
- Monetization direction: freemium + Pro subscription (~€5–9/mo). Free = logging, basic stats, limited history. Pro = unlimited history/filters, full AI Coach, advanced heatmaps/reports, exports, exclusive badges, XP multipliers.
- Rationale: value compounds with usage (data, streaks, levels) → strong retention for recurring revenue.
- Best paywall candidates: AI Coach depth, exports/shareable cards (high perceived value, zero marginal cost).
- Adjacent revenue options noted: Lifetime tier (~€99), poker-room affiliate referrals, future coach/staking "team view" plan.
- Stripe suggested when ready to charge; not yet implemented.

## Open questions & assumptions

- **Assumption:** tracker = session-level results/stats (hands, winnings, sessions) — exact scope unconfirmed.
- **Open:** Which differentiator(s) to build first — user hasn't confirmed.
- **Open:** Which monetization feature to implement first; Stripe integration not yet started.
- **Open:** Backend/auth choice (Supabase vs Firebase) undecided.
- **Open:** Database schema for user profiles undefined (now must also support plan/tier for gating).
- **Open:** Single-user local app vs multi-user with accounts (monetization implies multi-user + billing).