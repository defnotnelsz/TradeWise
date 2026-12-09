import { z } from 'zod'
import Decimal from 'decimal.js'
import type { Holding, Transaction } from './types'

export const RECORD_KEYS={transactions:'tradewise.transactions.v1',journal:'tradewise.journal.v1',watchlist:'tradewise.watchlist.v1',prices:'tradewise.prices.v1'}
export const transactionSchema=z.object({type:z.enum(['buy','sell']),category:z.enum(['actual','practice']),symbol:z.string().trim().min(1).max(20),company:z.string().max(100),market:z.string().min(1),currency:z.string().length(3),date:z.string().datetime({offset:true}),quantity:z.number().int().positive(),price:z.number().positive().finite(),fees:z.number().nonnegative().finite(),feeSource:z.enum(['estimated','actual']),notes:z.string().max(2000)})
export function calcPortfolio(records:Transaction[], prices:Record<string,{price:number;updatedAt:string}>={}):Holding[]{
 return accountPortfolio(records, prices).filter(holding => holding.quantity > 0)
}

// Include closed holdings so their realized results remain available to portfolio totals.
export function accountPortfolio(records:Transaction[], prices:Record<string,{price:number;updatedAt:string}>={}):Holding[]{
 const map=new Map<string,Holding>()
 const sorted=[...records].sort((a,b)=>a.date.localeCompare(b.date)||a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id))
 for(const t of sorted){const assetId=`${t.market.toUpperCase()}:${t.symbol.toUpperCase()}:${t.currency.toUpperCase()}`;let h=map.get(assetId);if(!h){h={assetId,symbol:t.symbol,company:t.company,market:t.market,currency:t.currency,quantity:0,costBasis:0,averageCost:0,realized:0,fees:0,notes:''};map.set(assetId,h)}
  if(t.type==='buy'){h.quantity+=t.quantity;h.costBasis=new Decimal(h.costBasis).plus(new Decimal(t.price).mul(t.quantity)).plus(t.fees).toNumber();h.averageCost=h.costBasis/h.quantity;h.fees+=t.fees}
  else {if(t.quantity>h.quantity)throw new RangeError(`Cannot sell ${t.quantity} shares of ${t.symbol}. The ${t.category} ledger holds ${h.quantity} shares at the time of this sale. Record an earlier purchase or reduce the sale quantity.`);const allocated=t.quantity===h.quantity?new Decimal(h.costBasis):new Decimal(h.costBasis).mul(t.quantity).div(h.quantity);h.realized=new Decimal(t.price).mul(t.quantity).minus(t.fees).minus(allocated).plus(h.realized).toNumber();h.quantity-=t.quantity;h.costBasis=h.quantity===0?0:new Decimal(h.costBasis).minus(allocated).toNumber();h.averageCost=h.quantity===0?0:h.costBasis/h.quantity;h.fees+=t.fees}
 }
 for(const h of map.values()){const p=prices[h.assetId];if(p&&Number.isFinite(p.price)&&p.price>0){h.currentPrice=p.price;h.priceUpdatedAt=p.updatedAt}}
 return [...map.values()]
}
export function validateLedger(records: Transaction[]): string | null {
  try {
    const valid = records.map(transaction => ({ ...transaction, ...transactionSchema.parse(transaction) }))
    calcPortfolio(valid.filter(transaction => transaction.category === 'actual'))
    calcPortfolio(valid.filter(transaction => transaction.category === 'practice'))
    return null
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = error.issues[0]
      const messages: Record<string, string> = {
        symbol: 'Enter a stock symbol with 1 to 20 characters.',
        quantity: 'Enter a positive whole number of shares.',
        price: 'Enter an executed price greater than zero.',
        fees: 'Enter zero or a positive fee amount.',
        feeSource: 'Select whether the fee was recorded or estimated.',
        date: 'Enter a valid transaction date.',
      }
      return messages[String(issue?.path[0])] ?? 'Review the transaction details and try again.'
    }
    return error instanceof Error ? error.message : 'Invalid transaction records.'
  }
}
export function readLocal<T>(key:string,fallback:T):T {try{const value=localStorage.getItem(key);if(!value)return fallback;const parsed=JSON.parse(value) as T;return parsed??fallback}catch{return fallback}}
export function writeLocal<T>(key:string,value:T):boolean {try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
export function csvEscape(value:unknown):string {let s=String(value??'');if(/^[=+@\-\t\r]/.test(s))s=`'${s}`;return `"${s.replaceAll('"','""')}"`}
export function downloadCsv(name:string,rows:string[][]):void {const blob=new Blob([rows.map(r=>r.map(csvEscape).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
