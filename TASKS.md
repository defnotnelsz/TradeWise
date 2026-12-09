# TradeWise PH milestones

## Milestone 1 - Frontend foundation and responsive shell

- [x] Inspect the workspace and supplied project instructions.
- [x] Initialize a React + TypeScript + Vite frontend in `frontend/`.
- [x] Configure Tailwind CSS v4 and shadcn/ui conventions, aliases, and reusable UI primitives.
- [x] Configure React Router and add a working route for each required destination.
- [x] Establish the component architecture and shared responsive application shell.
- [x] Add collapsible desktop sidebar, mobile bottom navigation with More menu, dark/light theme toggle, and illustrative dashboard data.
- [x] Add clearly labeled preview pages for features scheduled beyond the frontend milestones.
- [x] Use Recharts for illustrative dashboard visualizations and add Philippine peso formatting utility.
- [x] Document local development and available checks in `README.md`.
- [x] Run production build, lint, type checks, and configured Vitest checks.

## Milestone 2 - Financial calculators

- [x] Add a calculator directory and six responsive calculator pages.
- [x] Build shared, validated calculator forms and reusable result, formula, reset, and copy components.
- [x] Implement trading fee and break-even, risk sizing, profit/loss, risk-to-reward, emergency fund, and compound interest calculations.
- [x] Use Decimal.js for calculation intermediates and Philippine peso formatting for displayed currency.
- [x] Add illustrative editable fee assumptions, with optional source and effective date notes.
- [x] Save versioned calculator inputs in browser localStorage and support reset.
- [x] Add calculation unit tests for supplied examples, edge cases, and invalid inputs.
- [x] Check the dashboard and selected calculator routes at 320px mobile width; inspect the calculator layout at 1440px desktop width.
- [x] Run the production build, lint, type checks, and Vitest checks.
- [x] Update project documentation.

## Milestone 3 - Trading decision tools (in progress)

- [x] Add Trade Planner navigation, routes, and dashboard quick action.
- [x] Add manually entered PSE/PHP long-trade assumptions and editable illustrative fees.
- [x] Reuse the M2 trading-fee calculation engine for fee estimates and break-even.
- [x] Implement automatic whole-share/board-lot sizing with capital and loss constraints; preserve manual quantities and warn on violations.
- [x] Add target, stop, capital, risk, break-even, and severe-downside summaries.
- [x] Add local versioned saved-plan storage, load, duplicate, and delete actions.
- [x] Add saved-plan comparison and fixed what-if percentage scenarios.
- [x] Add basic calculation tests and document assumptions.
- [ ] Complete interactive what-if controls/chart, safety checklist, richer rule-based assessments, and complete CRUD/archive behavior.
- [ ] Complete mobile and browser review of all Trade Planner routes.
- [ ] Re-run all checks successfully after the final changes.

## Milestone 4 - Trading records and performance analytics (in progress)

- [x] Add the initial portfolio, ledger, journal, watchlist and analytics routes.
- [ ] Complete transaction editing, journal and watchlist management, plan linking, performance analytics, shared backup and final verification.

## Milestone 5 - Trading education and Learning Center

- [x] Add the 90-day roadmap, six phases and reusable lesson pages.
- [x] Add daily knowledge checks, six phase assessments, final assessment and local progress history.
- [x] Add glossary, resource directory, Philippine market guide, broker research and comparison.
- [x] Add temporary calculator and planner exercises, practice journal and research watchlist entry points.
- [x] Add learning preferences, bookmarks, notes, readiness reflection, rulebook and dashboard shortcuts.
- [x] Add validated learning JSON export and restore.
- [ ] Connect learning data to the shared trading record backup once available.
- [ ] Independently review all lesson content and resolve pending regulatory, broker and market references.

## Milestone 6 - Paper trading

- [x] Add ten paper trading routes, configurable virtual capital, and dashboard and tool entry points.
- [x] Replay account-specific market, order and journal events with market, limit and stop-market execution.
- [x] Reuse shared fee and weighted-average accounting logic. Validate virtual cash, share reservations, fill idempotency and valuation.
- [x] Add isolated scenario sessions, performance charts, paper journal and guided Learning Center practice.
- [x] Add account archive and reset, JSON backup and restore, and CSV exports.
- [ ] Integrate the combined backup with Milestone 4's trading records once that shared backup exists.
- [ ] Optional historical CSV replay, partial fills and linked target/stop orders are deferred.

## Future milestones

- [ ] Milestone 7 - Frontend completion.
- [ ] Milestone 8 - Flask backend.
- [ ] Milestone 9 - Supabase integration.
- [ ] Milestone 10 - Final financial audit, security testing, and deployment.
