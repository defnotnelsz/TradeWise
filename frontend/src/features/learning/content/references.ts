
const checkedOn = '2026-12-08'
type Source = { title: string; publisher: string; url: string; jurisdiction: string; category: string; description: string; type: string; checkedOn: string | null; published?: string }
export const sources = {
  bsp: { title: 'Financial Education', publisher: 'Bangko Sentral ng Pilipinas', url: 'https://www.bsp.gov.ph/Pages/InclusiveFinance/FinancialEducation.aspx', jurisdiction: 'Philippines', category: 'Personal finance', description: 'Find Philippine financial education materials.', type: 'Reference hub', checkedOn },
  budget: { title: 'Figure Out Your Finances', publisher: 'Investor.gov / U.S. SEC', url: 'https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/figure-out-your-finances', jurisdiction: 'US source · general budgeting concepts', category: 'Personal finance', description: 'Identify assets and debts and track income and spending.', type: 'Guide', checkedOn },
  pse: { title: 'Investing at PSE', publisher: 'Philippine Stock Exchange', url: 'https://www.pse.com.ph/investing-at-pse/', jurisdiction: 'Philippines', category: 'Philippine stock market', description: 'Research trading procedures and the board lot system. Confirm the effective date of any schedule separately.', type: 'Guide', checkedOn },
  edge: { title: 'PSE EDGE', publisher: 'Philippine Stock Exchange', url: 'https://edge.pse.com.ph/', jurisdiction: 'Philippines', category: 'Company research', description: 'Look up company disclosures and filings.', type: 'Disclosure portal', checkedOn },
  participants: { title: 'Trading Participant Directory', publisher: 'Philippine Stock Exchange', url: 'https://www.pse.com.ph/directory/', jurisdiction: 'Philippines', category: 'Philippine stock market', description: 'Look up PSE participant listings and official websites.', type: 'Directory', checkedOn },
  orders: { title: 'Understanding Order Types', publisher: 'Investor.gov / U.S. SEC', url: 'https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-14', jurisdiction: 'US source · general order concepts', category: 'Risk management', description: 'Understand price and execution trade-offs. Ask your Philippine broker which orders it supports.', type: 'Bulletin', published: '2017-07-12', checkedOn },
  filings: { title: 'How to Read a 10-K', publisher: 'Investor.gov / U.S. SEC', url: 'https://www.investor.gov/introduction-investing/getting-started/researching-investments/how-read-10-k', jurisdiction: 'US source · statement-reading concepts', category: 'Financial statements', description: 'Learn what statements and risk disclosures show. Use PSE EDGE for Philippine issuer filings.', type: 'Guide', checkedOn },
  investing: { title: 'Introduction to Investing', publisher: 'Investor.gov / U.S. SEC', url: 'https://www.investor.gov/introduction-investing', jurisdiction: 'US source · general investing concepts', category: 'General investing education', description: 'Read about investment risk and diversification.', type: 'Guide', checkedOn },
  terms: { title: 'Investing Glossary', publisher: 'Investor.gov / U.S. SEC', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary', jurisdiction: 'US source · general terminology', category: 'General investing education', description: 'Look up general investment terms. Local rules may differ.', type: 'Glossary', checkedOn },
  fraud: { title: 'Protect Yourself From Fraud and Scam', publisher: 'Bangko Sentral ng Pilipinas', url: 'https://www.bsp.gov.ph/Media_and_Research/Primers%20Faqs/Protect_yourself_from_Fraud_and_Scam.pdf', jurisdiction: 'Philippines', category: 'Investor protection', description: 'Recognize phishing, impersonation and common financial scams.', type: 'PDF guide', checkedOn },
  complaints: { title: 'Consumer Assistance Channels', publisher: 'Bangko Sentral ng Pilipinas', url: 'https://www.bsp.gov.ph/Pages/InclusiveFinance/ConsumerAssistanceChannelsChatbot.aspx', jurisdiction: 'Philippines', category: 'Investor protection', description: 'Find escalation channels for BSP-supervised institutions.', type: 'Reporting guide', checkedOn },
  sec: { title: 'Investment advisory and reporting instructions', publisher: 'Philippine SEC', url: 'https://www.sec.gov.ph/wp-content/uploads/2026/08/2026Advisory_SEC-EIPD0826-ADVISORY-FOREX-TRADING_signed.pdf#page=2', jurisdiction: 'Philippines', category: 'Investor protection', description: 'Read SEC warnings about unauthorized solicitation and find its iMessage reporting portal.', type: 'Advisory', published: '2026-08-17', checkedOn },
  eramp: { title: 'Capital Market Participants (eRAMP)', publisher: 'Philippine SEC', url: 'https://eramp.sec.gov.ph/capital-market-participants', jurisdiction: 'Philippines', category: 'Investor protection', description: 'Registry route cited by the SEC. Direct access and individual broker registrations require review.', type: 'Registry', checkedOn: null },
  settlement: { title: 'T+2 settlement transition', publisher: 'Philippine Stock Exchange', url: 'https://documents.pse.com.ph/wp-content/uploads/sites/15/2023/08/CN_2023-0040-1.pdf#page=1', jurisdiction: 'Philippines', category: 'Philippine stock market', description: 'The exchange memo identifies the first trade date under T+2.', type: 'Memorandum', checkedOn },
  tax: { title: 'Decrease of Stock Transaction Tax', publisher: 'Philippine Stock Exchange', url: 'https://documents.pse.com.ph/CircularOPSPDF/CN-2025-0026.pdf#page=1', jurisdiction: 'Philippines', category: 'Philippine stock market', description: 'CMEPA tax rate and application to transactions through the exchange.', type: 'Memorandum', published: '2025-06-11', checkedOn },
  firstMetroFees: { title: 'Fees and Charges', publisher: 'FirstMetroSec Help Center', url: 'https://help.firstmetrosec.com.ph/hc/en-us/articles/55429528585369-Fees-and-Charges', jurisdiction: 'Philippines', category: 'Philippine stock market', description: 'Published buy and sell schedule for peso and dollar accounts. Use the peso online stock schedule for the example.', type: 'Fee schedule', checkedOn },
  colFees: { title: 'Trading and Handling Fees', publisher: 'COL Financial', url: 'https://www.colfinancial.com/ape/Final2/home/faqs_main.asp', jurisdiction: 'Philippines', category: 'Philippine stock market', description: 'Published fee FAQ. Check current written terms before relying on minimums or tax treatment.', type: 'FAQ', checkedOn },
} satisfies Record<string, Source>

export type SourceId = keyof typeof sources
export const resourceEntries = Object.entries(sources) as [SourceId, Source][]

type MarketRule = { market: 'PSE'; category: string; value: string | null; unit: string | null; effectiveDate: string | null; source: SourceId; verificationDate: string | null; status: 'verified' | 'requires review'; guidance: string }
export const marketReference = {
  version: 1,
  rules: ([
    { category: 'Trading sessions', unit: 'PHT', guidance: 'Check PSE announcements for session segments and changes.' },
    { category: 'Market holidays', unit: 'Calendar date', guidance: 'Consult the exchange calendar and special notices before planning a trade.' },
    { category: 'Order availability', unit: null, guidance: 'Confirm supported order types and trigger behavior with the broker.' },
    { category: 'Board lots', unit: 'Shares', guidance: 'Check the exchange’s schedule for the security and price band.' },
    { category: 'Tick sizes', unit: 'PHP per share', guidance: 'Check the permitted price increment for the relevant band.' },
    { category: 'Price limits', unit: '%', guidance: 'Check current price-band rules and any exceptions for the security.' },
    { category: 'Transaction fees', unit: 'PHP / %', guidance: 'Check official market charges and the broker’s effective fee schedule.' },
  ].map((rule): MarketRule => ({ ...rule, market: 'PSE', value: null, effectiveDate: null, source: 'pse', verificationDate: null, status: 'requires review' }))).concat([
    { market: 'PSE', category: 'Settlement', value: '2', unit: 'clearing days from trade date', effectiveDate: '2023-08-24', source: 'settlement', verificationDate: checkedOn, status: 'verified', guidance: 'The PSE guide still describes T+2. Broker cash availability and holidays can affect when funds are usable.' },
    { market: 'PSE', category: 'Stock transaction tax', value: '0.1', unit: '% of gross selling value', effectiveDate: '2025-07-01', source: 'tax', verificationDate: checkedOn, status: 'verified', guidance: 'Applies to covered disposals through the exchange. The published tax is one component of trading costs.' },
  ]),
}

export type Broker = {
  id: string; name: string; legalName: string; market: string; website: string; participantUrl: string
  participantStatus: string; registrationStatus: 'requires review'; verificationDate: string
  feeScheduleUrl: string | null; openingUrl: string | null; minimumDeposit: number | null
  minimumCommission: number | null; commissionPercent: number | null
  feeDate: string | null; feeStatus: 'verified against official source' | 'requires review' | 'not yet verified'
  platforms: string | null; assetClasses: string | null; funding: string | null; withdrawals: string | null
  education: string | null; support: string | null
}

export const brokers: Broker[] = [
  ['first-metro', 'First Metro Securities', 'First Metro Securities Brokerage Corporation', 'www.firstmetrosec.com.ph', 'first-metro-securities-brokerage-corporation'],
  ['dragonfi', 'DragonFi', 'DragonFi Securities Inc.', 'www.dragonfi.ph', 'dragonfi-securities-inc'],
  ['bpi', 'BPI Trade', 'BPI Securities Corporation', 'www.bpitrade.com', 'bpi-securities-corporation'],
  ['col', 'COL Financial', 'COL Financial Group, Inc.', 'www.colfinancial.com', 'col-financial-group-inc'],
].map(([id, name, legalName, domain, profile]) => ({
  id, name, legalName, market: 'Philippines (PSE)', website: 'https://' + domain,
  participantUrl: 'https://www.pse.com.ph/trading-participant-information-' + profile + '/',
  participantStatus: 'Listed in the PSE directory', registrationStatus: 'requires review', verificationDate: checkedOn,
  feeScheduleUrl: id === 'first-metro' ? sources.firstMetroFees.url : id === 'col' ? sources.colFees.url : null,
  openingUrl: null, minimumDeposit: null, minimumCommission: null,
  commissionPercent: id === 'first-metro' || id === 'col' ? 0.25 : null,
  feeDate: id === 'first-metro' ? '2025-09-04' : null,
  feeStatus: id === 'first-metro' ? 'verified against official source' : id === 'col' ? 'requires review' : 'not yet verified',
  platforms: id === 'first-metro' || id === 'col' ? 'Online trading' : null,
  assetClasses: id === 'first-metro' ? 'Stocks and fixed income listed in the published schedule' : id === 'col' ? 'Stocks' : null,
  funding: null, withdrawals: null, education: null, support: null,
}))

export function verifiedFeeSchedule(broker: Broker) {
  return broker.id === 'first-metro' && broker.feeStatus === 'verified against official source'
    ? {
      sourceUrl: sources.firstMetroFees.url, effectiveDate: '2025-09-04',
      commissionPercent: 0.25, minimumCommission: 0, vatPercent: 12, exchangeFeePercent: 0.0056,
      clearingFeePercent: 0.01, transactionTaxPercent: 0.1,
      additionalBuyingCharges: 0, additionalSellingCharges: 0,
    }
    : null
}
