# TradeWise PH

TradeWise PH is a personal trading companion and financial learning project for a beginner exploring Philippine stock trading. Milestones 1 and 2 are complete. Milestone 3 is in progress: a local, assumptions-based Trade Planner supports basic position sizing, scenario estimates, and saved-plan comparison. It is not a brokerage, prediction engine, or financial adviser.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). For a production build and local preview, run `npm run build` and then `npm run preview` from `frontend`.

## Frontend architecture

The Vite app lives in `frontend/`. React Router maps the dashboard (`/`), calculators and their six working routes, portfolio, journal, watchlist, learning center, broker directory, and settings. `src/features/calculators/` contains typed inputs, Zod validation schemas, default configurations, pure calculation functions, reusable form and result components, calculator pages, and Vitest coverage.

Decimal.js keeps financial intermediates at 40 significant digits. Currency display uses `Intl.NumberFormat` with `en-PH` and two fraction digits. Recharts renders the illustrative dashboard and compound-interest charts. Each calculator saves versioned inputs in localStorage on the current browser and device; storage is not encrypted or synchronized. Other feature destinations remain clearly labeled previews.

`src/components/layout/` contains the shared sidebar, mobile navigation, and header; `src/pages/` contains the dashboard and preview pages; `src/components/ui/` contains reusable shadcn/ui style primitives. Tailwind CSS v4 is configured through the Vite plugin and `src/index.css`; `components.json` configures shadcn/ui conventions and aliases. The frontend uses React Hook Form, Zod, Vitest, Recharts, and Decimal.js.

## Calculator notes

The six tools cover trading fees, trading risk and position sizing, profit and loss, risk-to-reward, emergency savings, and compound interest. Outputs update from the entered assumptions. Pages include validation, reset and copy actions, formulas, explanations, and risk notes.

The trading fee defaults are illustrative and unverified. Optional source URL and effective-date fields are user notes; TradeWise PH does not verify them. The investment projection assumes a constant hypothetical return and is not a forecast or guarantee. The Trade Planner uses manually entered prices, a simple adverse slippage assumption, and user-entered board-lot/tick assumptions. Its calculations reuse the trading-fee calculator and use binary search over whole share lots for automatic sizing. The displayed break-even is mathematical; tick adjustment is only applied when the user enters a tick assumption. Loss at a stop may be exceeded due to gaps, liquidity, or failed execution. No account, market feed, or transaction connection is made.

## Learning Center

Open `/learn` for 90 activities across six phases, a searchable trading glossary, exercises, quizzes, readiness reflection and a personal rulebook. The dashboard uses progress stored on this device. Open `/brokers` to research Philippine participants and compare up to three entries.

Use `/learn/progress` to export or restore learning data. The shared trading record backup is still pending. See the [curriculum and scoring](docs/LEARNING_CURRICULUM.md), [educational sources](docs/EDUCATIONAL_SOURCES.md) and [market and broker references](docs/MARKET_REFERENCE.md).

## Paper Trading

Open `/paper-trading` to create a virtual PHP account. Add a hypothetical simulated price, review fees and available buying power, then submit a market, limit, or stop-market sell order. Isolated scenarios let you practice against fictional price paths. Use Settings to archive accounts, export JSON, or restore validated data. The combined learning and paper bundle uses separate restore controls in each workspace.

See [paper trading architecture](docs/PAPER_TRADING.md), [order execution and risk checks](docs/ORDER_EXECUTION.md), and [simulation assumptions](docs/SIMULATION_ASSUMPTIONS.md).

## Checks

Run these from `frontend/`:

```powershell
npm test
npm run test:content
npm run lint
npm run typecheck
npm run build
```

## Scope

All current features run locally in the browser. Flask, Supabase, authentication, live market APIs, and backend functionality are not included. Trade-plan records are stored in versioned localStorage and are not encrypted or synced.
