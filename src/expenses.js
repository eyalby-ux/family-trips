// Beta 0.9.5 -- Expense Tracking, Phase 1: the pure model behind "עלות הטיול". No DOM, no network: the screens in v5-app.js only render what these
// functions return. Cost VISIBILITY only (no splitting, no settling up). Spec: docs/versions/V7/0.9.5.
import {daysBetween,dayOf} from './timeline-view.js';
import {cleanReceipt} from './receipts.js';
export const HOME_CURRENCY='ILS';
export const EXPENSE_DOMAINS=['לינה','טיסות','תחבורה','פעילויות','ביטוח','אוכל','קניות','אחר'];
// The domain an item type implies (a linked expense takes it and locks it; an item's own price uses it). קניות and אחר have no item type.
export const ITEM_DOMAIN={hotel:'לינה',flight:'טיסות',car:'תחבורה',activity:'פעילויות',insurance:'ביטוח',restaurant:'אוכל'};
// Item types that carry their own price today (Activity since 0.6.6, Transport -- captured by Smart Import, shown since 0.9.5).
export const PRICED_ITEM_TYPES=['flight','hotel','car','activity','insurance','restaurant']; // 0.9.5.5 (Phase 2): every item type can carry a price
export const CURRENCY_PRESETS=[
  {code:'THB',name:'באט תאילנדי'},{code:'USD',name:'דולר'},{code:'EUR',name:'יורו'},{code:'GBP',name:'לירה שטרלינג'},{code:'CHF',name:'פרנק שווייצרי'},
  {code:'AED',name:'דירהם'},{code:'JPY',name:'ין יפני'},{code:'VND',name:'דונג וייטנאמי'},{code:'IDR',name:'רופיה אינדונזית'},{code:'MYR',name:'רינגיט מלזי'},
  {code:'SGD',name:'דולר סינגפורי'},{code:'CNY',name:'יואן סיני'},{code:'KRW',name:'וון קוריאני'},{code:'INR',name:'רופי הודי'},{code:'TRY',name:'לירה טורקית'},
  {code:'EGP',name:'לירה מצרית'},{code:'CZK',name:'קורונה צ׳כית'},{code:'PLN',name:'זלוטי פולני'},{code:'HUF',name:'פורינט הונגרי'},{code:'MXN',name:'פסו מקסיקני'}
];
export const currencyName=code=>code===HOME_CURRENCY?'שקל חדש':CURRENCY_PRESETS.find(preset=>preset.code===code)?.name||'';
const SYMBOLS={'₪':'ILS','$':'USD','€':'EUR','£':'GBP','฿':'THB','¥':'JPY',NIS:'ILS'};
// "$", "฿", "thb" and "THB" are all THB / USD ...; anything else is '' (an unknown unit: its amount is shown, never converted).
export function normalizeCurrency(value){
  const text=String(value??'').trim();
  if(!text)return '';
  if(SYMBOLS[text])return SYMBOLS[text];
  const code=text.toUpperCase();
  return /^[A-Z]{3}$/.test(code)?code:'';
}
export const currencySymbol=code=>({ILS:'₪',USD:'$',EUR:'€',GBP:'£'}[code]||code||'');
// "1,140.50 THB" -> 1140.5; null when there is no number.
export function parseAmount(value){
  if(typeof value==='number')return Number.isFinite(value)?value:null;
  const match=String(value??'').trim().replace(/,/g,'').match(/\d+(?:\.\d+)?/);
  return match?Number(match[0]):null;
}
// ₪5,840 · $120 · THB 94,200 (a one-character symbol sticks to the number, a code is spaced).
export function formatAmount(amount,currency){
  // 0.9.5.2 (C13): at most one decimal and no trailing ".0"; rounding is for display only (sums are always taken over the exact amounts).
  const text=Number(amount||0).toLocaleString('en-US',{maximumFractionDigits:1});
  const symbol=currencySymbol(currency);
  return !symbol?text:symbol.length===1?`${symbol}${text}`:`${symbol} ${text}`;
}

// ---- the trip's currency settings: the home currency (fixed) and one editable rate per other currency, `1 CODE = rate ₪`.
export const currencyCodes=trip=>[HOME_CURRENCY,...(trip?.currencies||[]).map(entry=>entry.code).filter(code=>code!==HOME_CURRENCY)];
export function rateOf(code,trip){
  if(code===HOME_CURRENCY)return 1;
  const entry=(trip?.currencies||[]).find(candidate=>candidate.code===code);
  return entry&&entry.rate>0?entry.rate:null;
}
export const toHome=(amount,currency,trip)=>{const rate=rateOf(currency,trip);return rate===null?null:amount*rate};
// Adds or updates a currency; returns {ok,error?,currencies}. Never touches the home currency.
export function setCurrency(trip,code,rate){
  const clean=normalizeCurrency(code),value=Number(rate);
  if(!clean||clean===HOME_CURRENCY)return {ok:false,error:'code',currencies:trip?.currencies||[]};
  if(!(value>0))return {ok:false,error:'rate',currencies:trip?.currencies||[]};
  const list=trip?.currencies||[];
  return {ok:true,currencies:list.some(entry=>entry.code===clean)?list.map(entry=>entry.code===clean?{code:clean,rate:value}:entry):[...list,{code:clean,rate:value}]};
}
// A currency used by any expense cannot be deleted (the same blocked-bin rule as a participant with assignments).
export const currencyUseCount=(code,expenses)=>(expenses||[]).filter(expense=>expense.currency===code).length;

// ---- people
// "אני": the ACTIVE participant whose e-mail matches the signed-in user (trimmed, lower case); null when there is none.
export function defaultPayerId(participants,email){
  const wanted=String(email||'').trim().toLowerCase();
  if(!wanted)return null;
  return (participants||[]).find(participant=>participant.active!==false&&String(participant.email||'').trim().toLowerCase()===wanted)?.id||null;
}
export const activeIds=participants=>(participants||[]).filter(participant=>participant.active!==false).map(participant=>participant.id);
export const coversEveryone=(ids,participants)=>{const active=activeIds(participants);return active.length>0&&active.every(id=>(ids||[]).includes(id))};
// Counts toward participantAssignments(): a participant named as payer or as covered by an expense can be deactivated but not deleted.
export const expenseNames=(expense,participantId)=>(expense.paidBy||[]).includes(participantId)||(expense.covers||[]).includes(participantId);

// ---- one expense
export const domainForItem=item=>ITEM_DOMAIN[item?.type]||'';
// Validates and builds the record to store. values: {amount,currency,domain,linkedItemId,date,label,paidBy[],covers[]}.
export function buildExpense(values,{items,participants,today,currencies}){
  const amount=parseAmount(values.amount);
  if(!(amount>0))return {ok:false,error:'amount'};
  const paidBy=[...new Set((values.paidBy||[]).map(String))].filter(Boolean);
  if(!paidBy.length)return {ok:false,error:'payer'};
  const linked=values.linkedItemId?(items||[]).find(item=>item.id===values.linkedItemId):null;
  const domain=linked&&domainForItem(linked)?domainForItem(linked):EXPENSE_DOMAINS.includes(values.domain)?values.domain:'אחר';
  const covers=[...new Set((values.covers||[]).map(String))].filter(Boolean);
  const currency=normalizeCurrency(values.currency)||HOME_CURRENCY;
  if(currencies&&!currencies.includes(currency))return {ok:false,error:'currency'};
  const label=String(values.label||'').trim()||(linked?linked.title:'');
  // 0.9.5.4 (C6): one receipt per expense; null (not absent) when there is none, so removing it reaches the synced record
  return {ok:true,expense:{amount,currency,domain,linkedItemId:linked?linked.id:'',date:/^\d{4}-\d{2}-\d{2}$/.test(values.date||'')?values.date:today,label,paidBy,covers:covers.length?covers:activeIds(participants),receipt:cleanReceipt(values.receipt)}};
}

// ---- the dashboard: every cost of the trip as one flat list of entries (item prices and expenses alike) ...
export function costEntries(state){
  const trip=state.trip,participants=state.participants||[],items=state.items||[],entries=[];
  for(const item of items){
    if(!PRICED_ITEM_TYPES.includes(item.type))continue;
    const amount=parseAmount(item.details?.amount);
    if(!(amount>0))continue;
    const ids=item.participantScope==='specific'?(item.participantIds||[]):[];
    // 0.9.5.5 (decision 22): an optional "מי שילם" on the price (details.paidBy). With a payer the price behaves like an expense (their "שולם", the balances); without one it has no payer, as before.
    const payers=Array.isArray(item.details?.paidBy)?[...new Set(item.details.paidBy.map(String).filter(Boolean))]:[];
    entries.push({key:`item:${item.id}`,source:'item',itemId:item.id,expenseId:'',linked:true,label:item.title||'',domain:ITEM_DOMAIN[item.type],amount,currency:normalizeCurrency(item.details?.currency),date:dayOf(item.startAt),forIds:ids.length?ids:null,payerIds:payers});
  }
  for(const expense of state.expenses||[]){
    const item=items.find(candidate=>candidate.id===expense.linkedItemId),covers=Array.isArray(expense.covers)?expense.covers:[];
    entries.push({key:`expense:${expense.id}`,source:'expense',itemId:item?item.id:'',expenseId:expense.id,linked:Boolean(item),label:expense.label||(item?item.title:'')||expense.domain,domain:expense.domain,amount:Number(expense.amount),currency:expense.currency,date:expense.date||'',forIds:!covers.length||coversEveryone(covers,participants)?null:covers,payerIds:expense.paidBy||[],hasReceipt:Boolean(expense.receipt)});
  }
  for(const entry of entries)entry.homeAmount=toHome(entry.amount,entry.currency,trip);
  return entries.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999'))||a.key.localeCompare(b.key));
}
// ... its totals: the home-currency sum (entries with no rate are left out and counted), and the actual amounts by currency.
export function totalsOf(entries){
  let home=0,unconverted=0;
  const original={};
  for(const entry of entries){
    original[entry.currency]=(original[entry.currency]||0)+entry.amount;
    if(entry.homeAmount===null)unconverted++;else home+=entry.homeAmount;
  }
  return {home,unconverted,original,count:entries.length};
}
// ... and its groupings: 'domain' | 'day' (the participant view is personFigures below). Each group: {key,label,entries,total,unconverted,fill}.
export function groupEntries(entries,mode,{trip,participants}){
  const order=[],map=new Map();
  const put=(key,label,entry)=>{if(!map.has(key)){map.set(key,{key,label,entries:[]});order.push(key)}map.get(key).entries.push(entry)};
  if(mode==='day'){
    for(const entry of entries){
      if(!entry.date){put('none','ללא תאריך',entry);continue}
      if(trip?.startDate&&entry.date<trip.startDate){put('before','לפני הטיול',entry);continue}
      if(trip?.endDate&&entry.date>trip.endDate){put('after','אחרי הטיול',entry);continue}
      const day=trip?.startDate?daysBetween(trip.startDate,entry.date)+1:0;
      put(`day:${day}`,day?`יום ${day}`:entry.date,entry);
    }
    const rank=key=>key==='before'?-1:key==='after'?1e6:key==='none'?1e7:Number(key.split(':')[1]);
    order.sort((a,b)=>rank(a)-rank(b));
  }else{
    for(const entry of entries)put(entry.domain,entry.domain,entry);
    order.sort((a,b)=>EXPENSE_DOMAINS.indexOf(a)-EXPENSE_DOMAINS.indexOf(b));
  }
  const groups=order.map(key=>{
    const group=map.get(key),sum=totalsOf(group.entries);
    return {...group,total:sum.home,unconverted:sum.unconverted};
  });
  const max=Math.max(0,...groups.map(group=>group.total));
  return groups.map(group=>({...group,fill:max>0?group.total/max:0}));
}
// ---- who paid, and for whom (0.9.5.2, C5). A DISPLAY split, never settling up: an entry with several payers counts an equal share under each,
// and the same for the people it covers ("for everyone" = the participants active now, as coversEveryone() assumes). Item prices have no payer:
// they form the "no payer" row, so the payers plus that row add up to the trip total (entries without a rate are left out and counted).
export function entryPeople(entry,participants){
  const payers=entry.payerIds||[],covered=entry.forIds||activeIds(participants);
  return {payers,covered};
}
export function personFigures(entries,participants){
  const rows=new Map((participants||[]).map(person=>[person.id,{id:person.id,name:person.name,active:person.active!==false,paid:0,for:0,paidEntries:[],forEntries:[],unconverted:0}]));
  const noPayer={entries:[],total:0,unconverted:0};
  const add=(row,list,entry,count,field)=>{
    list.push({entry,count});
    if(entry.homeAmount===null)row.unconverted++;else row[field]+=entry.homeAmount/count;
  };
  for(const entry of entries){
    const {payers,covered}=entryPeople(entry,participants);
    if(!payers.length){noPayer.entries.push(entry);if(entry.homeAmount===null)noPayer.unconverted++;else noPayer.total+=entry.homeAmount}
    for(const id of payers){const row=rows.get(id);if(row)add(row,row.paidEntries,entry,payers.length,'paid')}
    for(const id of covered){const row=rows.get(id);if(row)add(row,row.forEntries,entry,covered.length,'for')}
  }
  // an inactive participant is listed only when an entry names them (as payer or as covered)
  const people=[...rows.values()].filter(row=>row.active||row.paidEntries.length||row.forEntries.length);
  const max=Math.max(0,...people.map(row=>row.paid));
  return {people:people.map(row=>({...row,fill:max>0?row.paid/max:0})),noPayer};
}
// One person's share of an entry: in the home currency (null with no rate) and in the entry's own currency.
export const shareOf=(entry,count)=>({home:entry.homeAmount===null?null:entry.homeAmount/count,original:entry.amount/count});
// ---- balances and transfers (0.9.5.4). Still no money moves and nothing connects to a payment service: the app shows who owes whom and lets people RECORD a transfer.
// A typed amount: "79,90" is a decimal, "1,250" a thousands separator; null when it is not a number.
export function parseAmountInput(value){
  const raw=String(value??'').trim().replace(/\s/g,'');
  if(!raw)return null;
  const text=/^\d+,\d{1,2}$/.test(raw)?raw.replace(',','.'):raw.replace(/,/g,'');
  return /^\d+(?:\.\d+)?$/.test(text)?Number(text):null;
}
// Under this (in the home currency) a balance counts as settled and a transfer is not suggested.
export const SETTLE_EPSILON=0.05;
export const transferHome=(transfer,trip)=>toHome(Number(transfer.amount),normalizeCurrency(transfer.currency)||HOME_CURRENCY,trip);
// Per participant, in the home currency: balance = paid − share of expenses + transfers sent − transfers received.
//  paid     their equal share of each entry they paid (the משתתף view's "שולם")
//  share    their equal share of each entry that HAS a payer and covers them (item prices with no payer are left out, listed in leftOut)
//  amounts with no rate (entries or transfers) are left out and counted (unconverted, unconvertedTransfers)
// An inactive participant gets a row only when an entry or a transfer names them. Balances add up to zero (within rounding).
// suggestions: the fewest transfers that settle everyone (largest debtor to largest creditor, repeatedly), from the unrounded balances.
export function balances(entries,transfers,participants,trip){
  const rows=new Map((participants||[]).map(person=>[person.id,{id:person.id,name:person.name,active:person.active!==false,paid:0,share:0,sent:0,received:0,unconverted:0,unconvertedTransfers:0,leftOut:[],involved:false}]));
  for(const entry of entries||[]){
    const {payers,covered}=entryPeople(entry,participants);
    for(const id of [...payers,...covered]){const row=rows.get(id);if(row)row.involved=true}
    if(!payers.length){for(const id of covered){const row=rows.get(id);if(row)row.leftOut.push({entry,count:covered.length})}continue}
    for(const id of payers){const row=rows.get(id);if(!row)continue;if(entry.homeAmount===null)row.unconverted++;else row.paid+=entry.homeAmount/payers.length}
    for(const id of covered){const row=rows.get(id);if(!row)continue;if(entry.homeAmount===null)row.unconverted++;else row.share+=entry.homeAmount/covered.length}
  }
  for(const transfer of transfers||[]){
    const from=rows.get(transfer.fromId),to=rows.get(transfer.toId),home=transferHome(transfer,trip);
    if(from)from.involved=true;if(to)to.involved=true;
    if(home===null){if(from)from.unconvertedTransfers++;if(to)to.unconvertedTransfers++;continue}
    if(from)from.sent+=home;if(to)to.received+=home;
  }
  const people=[...rows.values()].filter(row=>row.active||row.involved).map(row=>{
    const exact=row.paid-row.share+row.sent-row.received,settled=Math.abs(exact)<SETTLE_EPSILON;
    return {...row,exact,balance:settled?0:exact,settled};
  });
  // The few cents that belong to people who count as settled (each under ₪0.05) are not suggested to anyone, so the open balances would not quite cancel: a debtor of −561.17 against a
  // creditor of +561.13 (and a settled +0.04) showed −₪561.2 against a suggestion of ₪561.1. Move that dust onto the person with the largest balance, so the open balances cancel exactly, the
  // suggestion equals the balance it settles, and both read the same at one decimal. Skipped when the open balances are off by more than dust (nothing to explain it).
  const open=people.filter(row=>!row.settled),imbalance=open.reduce((total,row)=>total+row.exact,0);
  if(open.length>1&&Math.abs(imbalance)>1e-9&&Math.abs(imbalance)<SETTLE_EPSILON*people.length){
    const target=open.reduce((best,row)=>Math.abs(row.exact)>Math.abs(best.exact)?row:best);
    target.exact-=imbalance;target.settled=Math.abs(target.exact)<SETTLE_EPSILON;target.balance=target.settled?0:target.exact;
  }
  const debtors=people.filter(row=>row.exact<=-SETTLE_EPSILON).map(row=>({id:row.id,amount:-row.exact})),creditors=people.filter(row=>row.exact>=SETTLE_EPSILON).map(row=>({id:row.id,amount:row.exact}));
  const suggestions=[];
  for(let guard=0;guard<500&&debtors.length&&creditors.length;guard+=1){
    debtors.sort((a,b)=>b.amount-a.amount);creditors.sort((a,b)=>b.amount-a.amount);
    const debtor=debtors[0],creditor=creditors[0],amount=Math.min(debtor.amount,creditor.amount);
    if(amount>=SETTLE_EPSILON)suggestions.push({fromId:debtor.id,toId:creditor.id,amount});
    debtor.amount-=amount;creditor.amount-=amount;
    if(debtor.amount<SETTLE_EPSILON)debtors.shift();
    if(creditor.amount<SETTLE_EPSILON)creditors.shift();
  }
  return {people,suggestions};
}
// Validates and builds a transfer record. values: {fromId,toId,amount,currency,date}. A transfer is not an expense: it never enters the trip total.
export function buildTransfer(values,{participants,today,currencies}){
  const amount=parseAmountInput(values.amount);
  if(!(amount>0))return {ok:false,error:'amount'};
  const fromId=String(values.fromId||''),toId=String(values.toId||''),known=id=>(participants||[]).some(person=>person.id===id);
  if(!fromId||!toId||fromId===toId||!known(fromId)||!known(toId))return {ok:false,error:'people'};
  const currency=normalizeCurrency(values.currency)||HOME_CURRENCY;
  if(currencies&&!currencies.includes(currency))return {ok:false,error:'currency'};
  return {ok:true,transfer:{fromId,toId,amount,currency,date:/^\d{4}-\d{2}-\d{2}$/.test(values.date||'')?values.date:today}};
}
// A transfer that names the participant (as the one who paid or the one who received) blocks deleting them, like an expense does.
export const transferNames=(transfer,participantId)=>transfer.fromId===participantId||transfer.toId===participantId;
// The Trip Center tile: the running home-currency total, "₪5,840".
export const tripTotalText=state=>formatAmount(totalsOf(costEntries(state)).home,HOME_CURRENCY);
