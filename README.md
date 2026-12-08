# TradeWise PH

TradeWise PH is a personal financial education and trading risk management web application for beginner Filipino traders and investors. **Milestones 1 and 2 are complete**: the responsive app shell and six client-side financial calculators are available in the frontend.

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

The trading fee defaults are illustrative and unverified. Optional source URL and effective-date fields are user notes; TradeWise PH does not verify them. The investment projection assumes a constant hypothetical return and is not a forecast or guarantee. No account, market feed, or transaction connection is made.

## Checks

Run these from `frontend/`:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

## Scope

Milestone 2 calculations run locally in the browser. Flask, Supabase, authentication, live market APIs, and backend functionality are not included.
