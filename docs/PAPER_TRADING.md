# Paper Trading

Open `/paper-trading` and create a PHP virtual account. Add a hypothetical price under Market, review the order ticket, and confirm an order. The workspace has ten routes for account overview, trading, portfolio, orders, executions, simulated prices, analytics, journal, scenarios, and settings. Dashboard, Watchlist, Trade Planner and Learning Center links open the workspace or a prefilled ticket. Saved plans supply a linked limit order draft and support recalculating size against virtual buying power.

## Architecture and accounting

Each account has its own ID, starting capital, PSE/PHP market configuration, order defaults and append-only event history. The version 1 ledger persists orders, observations, transitions, scenario actions and reflections under `tradewise.paper-trading.v1`. Replay derives immutable fills and equity points with stable IDs and sequences. Fee snapshots travel with each order. The engine uses the shared calculator's fee breakdown and the Trading Records weighted-average cost engine. The portfolio adapter reads only executions from the selected virtual account.

- Cash equals initial capital minus acquisition costs plus net sale proceeds.
- Buying power equals cash minus pending buy reservations.
- Holdings value equals quantity times last valid simulated price. Missing prices make full valuation and return unavailable.
- Equity equals cash plus holdings value. Cash already includes reservations.
- Return equals equity minus starting capital, divided by starting capital and multiplied by 100.
- Buy fees enter acquisition cost once. Sell fees reduce proceeds once. Realized P/L subtracts allocated weighted-average basis. Unrealized P/L subtracts remaining basis from observed market value.
- Equity change reconciles to realized plus unrealized P/L when every holding is valued. Estimated liquidation values separately model selling costs and slippage.
- Closed trades are grouped from the first buy to the sale that returns a symbol to zero shares. Partial sales immediately affect realized P/L but keep the group open. Journal links can provide context for fills without counting any finance result twice.
- Drawdown uses complete snapshots and measures percentage decline from the highest observed positive equity to date. It excludes unobserved market paths. Analytics show sale-level cumulative and monthly results separately from closed-position statistics.

## Storage, export and recovery

Paper Trading Settings exports orders, fills, holdings, equity, performance and reflections from their respective screens as CSV. Settings exports a paper JSON backup and a combined learning and paper bundle. The Learning Progress page accepts the learning section of that same bundle. The paper and learning restore screens each validate the full bundle and ask before replacing their own data. The standalone Milestone 4 records remain outside this backup.

The simulator rebuilds results from validated events during load and import. Duplicate account or event IDs and dangling event links are invalid. Reservations and derived balances cannot be imported separately. Storage changes use a single key write per paper workspace. Web Locks serialize compatible tabs and the previous stored value is checked before every write. Browsers without Web Locks use the stale value check alone, which cannot prevent simultaneous cross-tab writes. Use one editing tab on those browsers. A failed or stale write leaves the saved ledger intact and displays an error. Corrupt input remains available through the original data export.

Archive an account to keep it available for review and release pending reservations. Starting another account assigns a new ID and initial equity. Only archived accounts can be permanently deleted through explicit confirmation. Learning, actual portfolio and existing practice records use independent storage keys.

## Implementation files

`model.ts` defines the versioned account, order and event schemas. `engine.ts` replays orders and executions. `analytics.ts` derives equity and trade-level reports. `storage.ts` handles atomic writes and stale state. `backup.ts` integrates the learning bundle. UI files implement stateful routes and display financial engine output. `engine.test.ts` tests financial examples, reservations, replay and data integrity.
