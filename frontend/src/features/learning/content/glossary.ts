
import { lessons } from './curriculum'

const groups = [
  ['Personal finance', `1|Financial literacy|Using money knowledge to make and explain decisions.
2|Income|Money you receive over a period.
2|Expense|Money spent over a period.
3|Budget|A plan for allocating income to spending and saving.
4|Essential expense|A cost needed for basic living or work.
5|Emergency fund|Accessible savings for unexpected essential costs.
5|Coverage|How many months of essential spending your reserve can cover.
6|Debt|An obligation to repay borrowed funds.
7|Principal|The original amount saved, invested or borrowed.
8|Simple interest|Interest calculated on the original principal.
9|Compound interest|Growth calculated on principal and previously accumulated growth.
10|Inflation|An increase in the general level of prices.
10|Purchasing power|The goods and services an amount can buy.
11|Time horizon|The period before you expect to need the money.`],
  ['Stock market fundamentals', `16|Stock|An ownership interest in a company.
16|Share|One unit of a security.
16|Equity|An ownership interest or, in company accounts, assets less liabilities.
17|Stock exchange|An organized market for listed securities.
19|Ticker|A symbol identifying a security within a market.
20|Market capitalization|Share price multiplied by outstanding shares.
21|Dividend|A distribution to eligible shareholders.
22|Capital gain|An increase in value reflected in a sale above purchase cost under the relevant convention.
22|Capital loss|A decrease in value reflected in a sale below purchase cost under the relevant convention.`],
  ['Trading orders', `24|Bid|A quoted price to buy.
24|Ask|A quoted price to sell.
24|Spread|The difference between the best quoted bid and ask.
25|Market order|An order seeking execution at available prices, with a variable execution price.
26|Limit order|An order with a maximum buy price or minimum sell price.
47|Entry condition|An observation that must occur before considering entry.
48|Take-profit|A planned level for taking gains, subject to execution.
49|Stop-loss|A planned exit or order trigger intended to manage loss, with execution uncertainty.
56|Liquidity|How easily an order can be traded without materially changing the price.
56|Slippage|The difference between the assumed price and the actual fill.`],
  ['Trading costs', `27|Brokerage commission|A broker charge for executing a trade.
27|Transaction tax|A tax associated with a trade under applicable rules.
50|Gross profit|Profit before the charges included in net profit.
50|Net profit|Profit after the charges included in the calculation.
52|Break-even|The point where net gain and net loss are both zero.
55|Minimum commission|A floor on the broker’s commission for an order.`],
  ['Fundamental analysis', `31|Fundamental analysis|Research into the business, financial results and economic position of an issuer.
32|Business model|The way a company creates value and earns money.
33|Income statement|A report of revenue, costs and earnings over a period.
34|Balance sheet|Assets, liabilities and equity at a specified date.
34|Liabilities|Amounts and obligations the company owes.
35|Cash flow statement|A report of cash movements during a period.
36|Net margin|Net income divided by revenue.
37|Earnings per share (EPS)|Company earnings attributable to ordinary holders divided by an appropriate share count.
38|Price-to-earnings ratio (P/E)|Share price relative to earnings per share.
39|Price-to-book ratio (P/B)|Share price relative to book value per share.
40|Return on equity (ROE)|Earnings compared with shareholders’ equity.
41|Financial leverage|The use of borrowing, which can amplify equity outcomes.`],
  ['Technical analysis', `31|Technical analysis|Study of observed prices and volume.
42|Candlestick|A chart mark for an interval’s open, high, low and close.
43|Support|An area associated with observed buying pressure in past prices.
43|Resistance|An area associated with observed selling pressure in past prices.
44|Moving average|An average recalculated over a rolling window of observations.
44|Volume|Shares or units traded during an interval.
44|Trend|The direction prices have tended to move over a selected interval.`],
  ['Risk management', `12|Risk tolerance|Your willingness to experience uncertainty or loss.
12|Risk capacity|The loss you could absorb without compromising obligations or goals.
13|Discretionary capital|Money remaining after essential commitments and reserves.
53|Reward-to-risk ratio|A modeled reward divided by a modeled loss.
54|Position size|The quantity of shares or units in a holding or proposed trade.
62|Risk budget|The maximum modeled loss specified for a decision.
64|Capital allocation|The amount or share of funds committed to a position.
65|Diversification|Spreading exposure across sources of risk.
66|Concentration|Dependence on a narrow set of exposures.
67|Volatility|The amount of price variability over a period.
68|Drawdown|A decline measured relative to a previous peak.
70|Fear of missing out (FOMO)|Pressure to act because others appear to be benefiting.`],
  ['Portfolio accounting', `77|Realized profit|A positive outcome on a sold quantity after matching its costs.
77|Unrealized profit|A positive estimated gain on an open holding at its assumed price.
83|Cost basis|Acquisition cost allocated to the quantity being measured.
83|Net proceeds|Sale value after selling charges.
84|Market value|Quantity multiplied by the price used for valuation.
84|Partial valuation|A total based only on holdings with known prices.`],
  ['Performance analytics', `76|Completed trade|A defined group of activity ending with the position closed.
78|Win rate|Winning completed trades divided by all completed trades under this curriculum.
79|Average win|Total positive outcomes divided by the number of winning trades.
80|Average loss|Total loss magnitude divided by the number of losing trades.
81|Profit factor|Total positive outcomes divided by total loss magnitude when losses exist.
82|Average net outcome|Sum of all net trade outcomes divided by completed trades.
85|Plan adherence|Whether actual decisions followed the written plan.`],
  ['Philippine market terminology', `18|Philippine Stock Exchange (PSE)|The exchange used to research Philippine listed securities and trading participants.
18|PSE EDGE|The PSE portal for listed company disclosures.
23|Trading participant|A firm listed by the exchange as a market participant.
28|Board lot|The unit of shares for a regular order at the relevant price band.
28|Tick size|The allowed minimum price increment under the applicable schedule.
30|Settlement|Completion of delivery and payment after execution.`],
] as const

export const glossary = groups.flatMap(([category, rows]) => rows.split('\n').map(row => {
  const [day, term, definition] = row.split('|')
  const lesson = lessons[Number(day) - 1]
  return {
    id: term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
    category, term, definition, lesson,
  }
})).sort((a, b) => a.term.localeCompare(b.term))
