// Beta 0.9.5.4 -- participant balances, recorded transfers, a receipt on each expense (C6), and Smart Import's Transport price (C19).
// The model (src/expenses.js, src/receipts.js) is tested by behaviour, the screens are RENDERED from their real source in a sandbox, plus source pins for the wiring.
// The app still moves no money and connects to no payment service: a transfer is a record, never an expense.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../src/expenses.js';
import * as receiptsModel from '../src/receipts.js';
import {SETTLE_EPSILON,balances,buildExpense,buildTransfer,costEntries,parseAmountInput,totalsOf,transferHome} from '../src/expenses.js';
import {RECEIPT_MAX_BYTES,checkReceiptFile,cleanReceipt,newReceipt,pendingReceipts,receiptFileName,receiptPath,receiptPathsOf,receiptsToDelete,syncPendingReceipts} from '../src/receipts.js';
import {SYNCED_COLLECTIONS,participantAssignments,pickerParticipants,sortItemsByStartAt} from '../src/operational-data.js';
import {smartImportTransportResultToSuggestion} from '../src/transport-import-adapter.js';
import {ITEM_TYPES,ITEM_TYPE_PLURALS} from '../src/ingestion.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),cloud=read('../src/cloud-store.js'),pkg=JSON.parse(read('../package.json')),rules=read('../firestore.rules'),storageRules=read('../storage.rules');
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const between=(from,to)=>{const start=app.indexOf(from),end=app.indexOf(to,start);assert(start>-1&&end>start,from);return app.slice(start,end)};
const fnSource=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);return app.slice(start,app.indexOf('\n}\n',start)+2)};
const near=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-9,`${message||''} ${actual} !~ ${expected}`);

// the mockup's sample: a dinner of ₪300 paid by אייל and דנה for all four, a taxi of ₪40.1 paid by נועה for herself, a night train THB 1,400 with no payer (rate 0.11)
const TRIP={id:'t',name:'תאילנד',startDate:'2027-02-08',endDate:'2027-02-17',currencies:[{code:'THB',rate:0.11},{code:'USD',rate:3.6}]};
const PEOPLE=[{id:'a',name:'אייל',active:true},{id:'b',name:'דנה',active:true},{id:'c',name:'נועה',active:true},{id:'d',name:'יוסי',active:true}];
const TRAIN={id:'train',type:'car',title:'רכבת לילה',startAt:'2027-02-12T20:00',details:{amount:'1,400',currency:'THB'}};
const dinner={id:'e1',amount:300,currency:'ILS',domain:'אוכל',linkedItemId:'',date:'2027-02-09',label:'ארוחת ערב',paidBy:['a','b'],covers:['a','b','c','d']};
const taxi={id:'e2',amount:40.1,currency:'ILS',domain:'תחבורה',linkedItemId:'',date:'2027-02-08',label:'מונית',paidBy:['c'],covers:['c']};
const STATE={trip:TRIP,items:[TRAIN],participants:PEOPLE,expenses:[dinner,taxi],transfers:[]};
const tr=(id,fromId,toId,amount,currency='ILS',date='2027-02-12')=>({id,fromId,toId,amount,currency,date});
const bal=(state=STATE)=>balances(costEntries(state),state.transfers,state.participants,state.trip);
const byId=result=>Object.fromEntries(result.people.map(row=>[row.id,row]));
const sum=result=>result.people.reduce((total,row)=>total+row.exact,0);

// ---- balances -----------------------------------------------------------------------------------
test('balances: the sample — אייל +75, דנה +75, נועה −75, יוסי −75; item prices with no payer are left out; they add up to zero',()=>{
  const result=bal(),rows=byId(result);
  near(rows.a.balance,75);near(rows.b.balance,75);near(rows.c.balance,-75);near(rows.d.balance,-75);
  near(rows.c.paid,40.1);near(rows.c.share,115.1,'a share is the dinner and the taxi, not the train');near(rows.a.paid,150);near(rows.a.share,75);
  assert.equal(rows.a.leftOut.length,1,'the train price has no payer: out of the balance, listed on each covered person');assert.equal(rows.a.leftOut[0].count,4);
  near(sum(result),0,'balances add up to zero');
  assert.deepEqual(result.suggestions.map(item=>[item.fromId,item.toId,item.amount]),[['c','a',75],['d','b',75]],'the two suggested transfers of the mockup');
});
test('balances: amounts with no rate (entries or transfers) are left out and counted; under ₪0.05 is settled; an inactive participant who paid is listed',()=>{
  const state={...STATE,participants:[...PEOPLE,{id:'x',name:'מאור',active:false},{id:'y',name:'ללא קשר',active:false}],expenses:[dinner,taxi,{id:'e3',amount:30,currency:'GBP',domain:'אחר',linkedItemId:'',date:'',label:'ללא שער',paidBy:['x'],covers:['x','a']},{id:'e4',amount:20,currency:'ILS',domain:'אוכל',linkedItemId:'',date:'',label:'מאור שילם',paidBy:['x'],covers:['x']}],transfers:[tr('t1','c','a',10,'GBP')]};
  const result=bal(state),rows=byId(result);
  assert(rows.x&&rows.x.active===false,'an inactive payer has a balance');assert(!rows.y,'an inactive participant with nothing is not listed');
  assert.equal(rows.x.unconverted,2,'the GBP entry: out of the figures, counted (as payer and as covered)');assert.equal(rows.a.unconverted,1);
  assert.equal(rows.c.unconvertedTransfers,1);assert.equal(rows.a.unconvertedTransfers,1,'a GBP transfer has no rate: out, counted for both');near(rows.c.sent,0);
  const tiny={...STATE,expenses:[{...dinner,amount:100.04,paidBy:['a'],covers:['a','b']}],participants:PEOPLE.slice(0,2),items:[]};
  const small=byId(bal(tiny));near(small.a.exact,50.02);assert.equal(small.a.settled,false);
  const settled=byId(bal({...tiny,expenses:[{...dinner,amount:0.08,paidBy:['a'],covers:['a','b']}]}));assert(settled.a.settled&&settled.a.balance===0&&settled.b.settled,'0.04 each: settled');
  assert.deepEqual(bal({...tiny,expenses:[{...dinner,amount:0.08,paidBy:['a'],covers:['a','b']}]}).suggestions,[],'nothing is suggested for a settled trip');
});
test('QA round 1 finding: the dust of a settled person never makes the balance and the suggestion disagree (−₪561.2 against ₪561.1)',()=>{
  const people=[{id:'d',name:'איתי',active:true},{id:'c',name:'מיכל',active:true},{id:'z',name:'מאור',active:true}];
  const costs=[{id:'e1',amount:561.13,currency:'ILS',domain:'אוכל',date:'',label:'א',paidBy:['c'],covers:['d']},{id:'e2',amount:0.04,currency:'ILS',domain:'אוכל',date:'',label:'ב',paidBy:['z'],covers:['d']}];
  const state={trip:TRIP,items:[],participants:people,expenses:costs,transfers:[]},result=bal(state),rows=byId(result);
  near(rows.d.exact,-561.17+0.04,'the cents of the settled third person are moved onto the largest balance');near(rows.c.exact,561.13);assert(rows.z.settled&&rows.z.balance===0,'the settled person still reads ₪0');
  near(result.people.reduce((total,row)=>total+row.balance,0),0,'the balances shown add up to zero');
  assert.deepEqual(result.suggestions.map(item=>[item.fromId,item.toId,Math.round(item.amount*100)/100]),[['d','c',561.13]],'one suggestion that settles the debtor exactly');
  const shown=value=>model.formatAmount(value,'ILS');
  assert.equal(shown(-rows.d.balance),shown(rows.c.balance),'the balance of the debtor and of the creditor read the same');assert.equal(shown(result.suggestions[0].amount),shown(-rows.d.balance),'the suggestion reads like the balance (₪561.1 both)');
  // recording exactly the suggested (pre-filled) amount settles both people
  const settled=bal({...state,transfers:[tr('t1','d','c',Math.round(result.suggestions[0].amount*100)/100)]});assert(byId(settled).d.settled&&byId(settled).c.settled&&settled.suggestions.length===0,'the pre-filled amount closes the balance');
  // the earlier cases are untouched: a clean trip has no dust to move
  near(byId(bal()).a.exact,75);near(byId(bal()).c.exact,-75);
});
test('suggested transfers: the fewest that settle everyone (three creditors, one debtor); none when everyone is settled',()=>{
  const people=[{id:'a',name:'א',active:true},{id:'b',name:'ב',active:true},{id:'c',name:'ג',active:true},{id:'d',name:'ד',active:true}];
  const costs=[{id:'x1',amount:100,currency:'ILS',domain:'אוכל',date:'',label:'א',paidBy:['a'],covers:['d']},{id:'x2',amount:30,currency:'ILS',domain:'אוכל',date:'',label:'ב',paidBy:['b'],covers:['d']},{id:'x3',amount:20,currency:'ILS',domain:'אוכל',date:'',label:'ג',paidBy:['c'],covers:['d']}];
  const result=bal({trip:TRIP,items:[],participants:people,expenses:costs,transfers:[]});
  assert.deepEqual(result.suggestions.map(item=>[item.fromId,item.toId,item.amount]),[['d','a',100],['d','b',30],['d','c',20]],'the largest creditor first');
  assert.deepEqual(bal({trip:TRIP,items:[],participants:people,expenses:[],transfers:[]}).suggestions,[]);
});

// ---- transfers ----------------------------------------------------------------------------------
test('transfers: a full one settles both people; a partial one leaves the rest suggested; an overpayment flips the direction',()=>{
  const full=bal({...STATE,transfers:[tr('t1','c','a',75)]}),rows=byId(full);
  near(rows.c.balance,0);near(rows.a.balance,0);assert(rows.c.settled&&rows.a.settled);near(rows.c.sent,75);near(rows.a.received,75);
  assert.deepEqual(full.suggestions.map(item=>[item.fromId,item.toId,item.amount]),[['d','b',75]],'the other pair is untouched');
  const partial=bal({...STATE,transfers:[tr('t1','d','b',50)]});near(byId(partial).d.balance,-25);near(byId(partial).b.balance,25);
  assert.deepEqual(partial.suggestions.filter(item=>item.fromId==='d').map(item=>[item.toId,item.amount]),[['b',25]],'the remaining ₪25 is still suggested');
  const over=bal({...STATE,transfers:[tr('t1','c','a',100)]});near(byId(over).c.balance,25);near(byId(over).a.balance,-25);
  assert(over.suggestions.some(item=>item.fromId==='a'&&item.toId==='c'&&Math.abs(item.amount-25)<1e-9),'a new suggestion in the other direction: אייל → נועה ₪25');
});
test('transfers: a THB one counts at the rate, a no-rate one is left out; a transfer never changes the trip total; the record is validated',()=>{
  near(transferHome(tr('t','c','a',500,'THB'),TRIP),55);near(byId(bal({...STATE,transfers:[tr('t','c','a',500,'THB')]})).c.sent,55);
  assert.equal(transferHome(tr('t','c','a',5,'GBP'),TRIP),null);
  const before=totalsOf(costEntries(STATE)).home,after=totalsOf(costEntries({...STATE,transfers:[tr('t1','c','a',75),tr('t2','d','b',50)]})).home;near(after,before,'the trip total, every group and every figure ignore transfers');
  const ok={participants:PEOPLE,today:'2027-02-10',currencies:['ILS','THB','USD']};
  assert.deepEqual({...buildTransfer({fromId:'c',toId:'a',amount:'79,90',currency:'ILS',date:'2027-02-11'},ok).transfer},{fromId:'c',toId:'a',amount:79.9,currency:'ILS',date:'2027-02-11'},'a decimal comma is a decimal');
  for(const [values,error] of [[{fromId:'c',toId:'a',amount:'0'},'amount'],[{fromId:'c',toId:'a',amount:'abc'},'amount'],[{fromId:'c',toId:'c',amount:'5'},'people'],[{fromId:'c',toId:'nobody',amount:'5'},'people'],[{fromId:'c',toId:'a',amount:'5',currency:'GBP'},'currency']])assert.equal(buildTransfer(values,ok).error,error);
  assert.equal(buildTransfer({fromId:'c',toId:'a',amount:'5',date:'bad'},ok).transfer.date,'2027-02-10','a bad date becomes today');
  assert.deepEqual([parseAmountInput('79,90'),parseAmountInput('1,250'),parseAmountInput(' 12 '),parseAmountInput('x'),parseAmountInput('')],[79.9,1250,12,null,null]);assert(SETTLE_EPSILON===0.05);
});
test('transfers: synced like an expense, erased with the trip, and a participant named on one cannot be deleted; no rules change',()=>{
  assert(SYNCED_COLLECTIONS.some(([key,name])=>key==='transfers'&&name==='transfers'));
  assert(cloud.includes('for(const [,collectionName] of SYNCED_COLLECTIONS){'),'the erase walks every synced collection, so transfers go with it');
  const assignments=participantAssignments({...STATE,transfers:[tr('t1','c','a',75)]},'c');assert.equal(assignments.transfers,1);assert.equal(assignments.total,assignments.expenses+1,'it counts toward the block on deleting a participant');
  assert.equal(participantAssignments({...STATE,expenses:[],transfers:[tr('t1','c','a',75)]},'b').transfers,0);
  assert(!rules.includes('transfers')&&!storageRules.includes('transfers'),'firestore.rules already allows any trip subcollection: no rules change');
});

// ---- receipts (C6) ------------------------------------------------------------------------------
test('receipts: the upload path, the file check, the stored record',()=>{
  assert.equal(receiptPath('t1','e9','receipt-5.jpg'),'trips/t1/sources/e9/receipt-5.jpg','next to the trip\'s documents, under the expense\'s id: no storage.rules change');
  assert(/^receipt-\d+\.jpg$/.test(receiptFileName('image/jpeg',123))&&receiptFileName('application/pdf',7)==='receipt-7.pdf'&&receiptFileName('image/heic',1)==='receipt-1.heic','ASCII, unique by time');
  const blob={type:'image/jpeg',size:900},record=newReceipt({tripId:'t1',expenseId:'e9',blob,name:'קבלה מהמסעדה.jpg',now:5});
  assert.deepEqual({...record},{path:'trips/t1/sources/e9/receipt-5.jpg',name:'קבלה מהמסעדה.jpg',type:'image/jpeg',size:900,pending:true,v:5});
  assert.equal(checkReceiptFile({name:'a.jpg',type:'image/jpeg',size:10}).ok,true);assert.equal(checkReceiptFile({name:'a.pdf',type:'application/pdf',size:10}).ok,true);assert.equal(checkReceiptFile({name:'scan.PDF',type:'',size:10}).ok,true);
  assert.equal(checkReceiptFile({name:'a.txt',type:'text/plain',size:10}).error,'type');assert.equal(checkReceiptFile({name:'a.jpg',type:'image/jpeg',size:RECEIPT_MAX_BYTES+1}).error,'size');assert.equal(checkReceiptFile({name:'a.jpg',type:'image/jpeg',size:0}).error,'empty');
  assert.equal(cleanReceipt({path:'p',name:'n',type:'t',size:3,junk:1}).junk,undefined);assert.equal(cleanReceipt({name:'no path'}),null);assert.equal(cleanReceipt(null),null);
  const built=buildExpense({amount:'10',currency:'ILS',domain:'אוכל',date:'2027-02-10',paidBy:['a'],receipt:record},{items:[],participants:PEOPLE,today:'2027-02-10',currencies:['ILS']});
  assert.equal(built.expense.receipt.path,record.path);assert.equal(built.expense.receipt.pending,true);
  assert.equal(buildExpense({amount:'10',currency:'ILS',domain:'אוכל',paidBy:['a']},{items:[],participants:PEOPLE,today:'2027-02-10'}).expense.receipt,null,'null, not absent, so that removing it reaches the synced record');
  assert.equal(costEntries({...STATE,expenses:[{...dinner,receipt:{path:'p'}}]}).find(entry=>entry.key==='expense:e1').hasReceipt,true);
});
test('receipts: replacing or removing deletes the old object, deleting the expense deletes it, one per expense, and the erase sweeps every receipt',()=>{
  const old={path:'trips/t/sources/e1/receipt-1.jpg'},fresh={path:'trips/t/sources/e1/receipt-2.pdf'};
  assert.deepEqual(receiptsToDelete({receipt:old},{receipt:fresh}),[old],'replace: the old object goes');
  assert.deepEqual(receiptsToDelete({receipt:old},{receipt:old}),[],'unchanged: nothing');assert.deepEqual(receiptsToDelete({receipt:old},{receipt:null}),[old],'removed: the object goes');
  assert.deepEqual(receiptsToDelete({receipt:old},null),[old],'the expense deleted: the object goes');assert.deepEqual(receiptsToDelete(null,{receipt:fresh}),[],'a new receipt has nothing to delete');
  assert.deepEqual(receiptPathsOf([{receipt:old},{},{receipt:fresh}]),[old.path,fresh.path]);
  assert(/for\(const document of expenses\.docs\)\{const receiptPath=document\.data\(\)\?\.receipt\?\.path;if\(receiptPath\)await deleteAttachment\(receiptPath\)\}/.test(cloud)&&cloud.includes("subRef(tripId,'expenses')"),'deleteAllAttachments sweeps every expense\'s receipt path (the account delete removes the whole trips/{id}/ prefix and recursiveDelete the collections, as before)');
  const delFn=app.slice(app.indexOf("else if(action==='expense-delete'){"),app.indexOf("else if(action==='close')")>-1?app.indexOf("else if(action==='expense-delete'){")+900:0);
  assert(delFn.includes('deleteReceiptObjects([expense.receipt])')&&delFn.includes('!expense.receipt.pending&&!navigator.onLine'),'deleting an expense deletes its receipt; an uploaded one needs a connection');
  assert(app.includes('const stale=receiptsToDelete({receipt:draft.originalReceipt},{receipt:built.expense.receipt});')&&app.includes('deleteReceiptObjects(stale);syncReceipts();'),'the save path deletes the replaced or removed one');
});
test('receipts, offline: a pending receipt stays on the device while offline, uploads when back online, and goes round again if it was replaced during the upload',async()=>{
  const blobs=new Map([['p1',{b:1}],['p2',{b:2}]]),uploaded=[];let online=false,saves=0;
  const expenses=[{id:'e1',receipt:{path:'p1',name:'a',type:'image/jpeg',pending:true,v:1}},{id:'e2',receipt:{path:'p2',name:'b',type:'application/pdf',pending:true,v:2}},{id:'e3',receipt:{path:'done'}},{id:'e4',receipt:null}];
  assert.deepEqual(pendingReceipts(expenses).map(expense=>expense.id),['e1','e2']);
  const deps={getExpenses:()=>expenses,getBlob:async path=>blobs.get(path),online:()=>online,save:async()=>{saves+=1},upload:async({expense,receipt,blob})=>{uploaded.push([expense.id,receipt.path,blob])}};
  assert.deepEqual(await syncPendingReceipts(deps),{uploaded:0,lost:0,pending:2},'offline: nothing is uploaded, both stay pending');assert.equal(uploaded.length,0);
  online=true;const result=await syncPendingReceipts(deps);
  assert.deepEqual(result,{uploaded:2,lost:0,pending:0});assert.deepEqual(uploaded.map(item=>item.slice(0,2)),[['e1','p1'],['e2','p2']]);assert.equal(saves,2);
  assert.equal(expenses[0].receipt.pending,undefined,'the pending flag and its stamp are cleared');assert.equal(expenses[0].receipt.v,undefined);
  // replaced while its upload was in flight: it keeps the flag and goes round again
  const racing=[{id:'r1',receipt:{path:'q1',name:'x',type:'image/jpeg',pending:true,v:1}}];let calls=0;
  const second=await syncPendingReceipts({getExpenses:()=>racing,getBlob:async()=>({}),online:()=>true,save:async()=>{},upload:async()=>{calls+=1;if(calls===1)racing[0].receipt={path:'q2',name:'y',type:'image/jpeg',pending:true,v:2}}});
  assert.equal(calls,2,'the replaced receipt is uploaded again');assert.equal(second.uploaded,1);assert.equal(racing[0].receipt.path,'q2');assert.equal(racing[0].receipt.pending,undefined);
  const lost=await syncPendingReceipts({getExpenses:()=>[{id:'l',receipt:{path:'gone',pending:true,v:1}}],getBlob:async()=>null,online:()=>true,save:async()=>{},upload:async()=>{}});assert.deepEqual([lost.uploaded,lost.lost,lost.pending],[0,1,1],'a device copy that is missing stays pending and is counted');
});

// ---- C19 ----------------------------------------------------------------------------------------
test('C19: a rail booking with a price fills details.amount and details.currency and leaves them out of the notes; one with no price leaves both empty',()=>{
  const draft=fields=>({transportMode:'rail',proposalState:'proposed',fields,importantNotes:[],warnings:[],unresolved:[]});
  const field=(key,value)=>({key,label:key,rawValue:value,normalizedValue:value,evidence:'e',certainty:'exact'});
  const make=fields=>smartImportTransportResultToSuggestion({draft:draft(fields),attemptId:'a',usage:{},estimatedVariableCostUsd:0,latencyMs:1},{id:'s1',fingerprint:'f'},new Date('2027-02-01T00:00:00Z')).proposed;
  const priced=make([field('provider','DB'),field('confirmation_number','XYZ123'),field('amount','79.90'),field('currency','EUR'),field('train_number','ICE 5')]);
  assert.equal(priced.details.amount,'79.90');assert.equal(priced.details.currency,'EUR');
  assert(!/amount|79\.90|currency|EUR/i.test(priced.notes),'no longer repeated in the notes');assert(priced.notes.includes('ICE 5'),'other unmapped fields still go to the notes');
  const alias=make([field('price','162.50'),field('currency','SEK')]);assert.equal(alias.details.amount,'162.50');assert.equal(alias.details.currency,'SEK');
  const free=make([field('provider','DB')]);assert.equal(free.details.amount,'');assert.equal(free.details.currency,'');
  const zero=make([field('amount','0')]);assert.equal(zero.details.amount,'0','an explicit 0 is kept as typed, as an Activity does (the cost views ignore it)');
  assert(app.includes("${p.type==='car'&&p.details?.amount?activitySummaryBlock({amount:p.details.amount,currency:p.details.currency},{holders:false}):''}"),'the review screen shows the price like an Activity\'s');
  const entries=costEntries({trip:TRIP,items:[{id:'i',type:'car',title:'t',startAt:'2027-02-09T08:00',details:priced.details}],participants:PEOPLE,expenses:[]});
  assert.equal(entries.length,1,'an imported price counts in עלות הטיול, with no payer');assert.deepEqual(entries[0].payerIds,[]);
});

// ---- the screens, rendered from their real source -----------------------------------------------
const SCREEN=[fnSource('participantCheckboxes'),fnSource('itemPickGroups'),between('// ==== Beta 0.9.5','function modal(){')].join('\n');
const sandbox=(overrides={})=>{
  const state={...STATE,modal:null,view:'expenses',...overrides};
  const context=vm.createContext({...model,...receiptsModel,state,ITEM_TYPES,ITEM_TYPE_PLURALS,pickerParticipants,sortItemsByStartAt,currentEmail:()=>'a@x.il',today:()=>'2027-02-12',uid:prefix=>prefix+'-1',
    esc:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char])),
    tabler:name=>`<svg class="ti" data-i="${name}"></svg>`,typeIcon:type=>`[${type}]`,requiredLabel:text=>`${text} *`,fmt:value=>String(value).slice(0,10),
    emptyState:(icon,headline,line)=>`<div class="empty-state">${headline}|${line}</div>`,backRow:(route,cat,chip,title)=>`<div class="detail-top" data-back="${route}"><h2>${title}</h2></div>`,empty:()=>'EMPTY'});
  const api=vm.runInContext(SCREEN+';({expensesView,expensePersonView,expenseModal,transferModal,receiptField,newExpenseDraft,setMode:value=>{expenseGroupMode=value},setPerson:value=>{expensePersonId=value}})',context);
  return {state,...api};
};
const person=(id,overrides)=>{const screen=sandbox(overrides);screen.setPerson(id);return screen.expensePersonView()};
test('render, the person page as debtor: the terracotta card, −₪75, the working, the suggested transfer with "סמנו כהועבר", what is left out, an empty "העברות"',()=>{
  const html=person('c');
  assert(html.includes('class="bal-card debt"')&&html.includes('<b class="bal-figure" dir="ltr">−₪75</b>')&&html.includes('על נועה להעביר <bdi dir="ltr">₪75</bdi> לאחרים')&&html.includes('להעביר'));
  assert(html.includes('שולם <bdi dir="ltr">₪40.1</bdi>')&&html.includes('חלק בהוצאות <bdi dir="ltr">₪115.1</bdi>')&&html.includes('<b dir="ltr">−₪75</b>')&&!html.includes('הועבר <bdi'),'the working shows only the terms that are not zero');
  assert(html.includes('יש להעביר')&&html.includes('לאייל')&&html.includes('data-action="transfer-mark" data-from="c" data-to="a" data-amount="75"')&&html.includes('סמנו כהועבר'));
  assert(html.includes('לא כולל מחירי פריטים ללא משלם: רכבת לילה, <bdi dir="ltr">THB 1,400</bdi> (החלק ≈'),'the left-out item price is named');
  assert(html.includes('<h3>העברות</h3>')&&html.includes('עדיין לא סומנו העברות.'),'no transfers yet');
  assert(html.indexOf('bal-card')<html.indexOf('<h3>העברות</h3>')&&html.indexOf('<h3>העברות</h3>')<html.indexOf('<h3>שולם</h3>')&&html.indexOf('<h3>שולם</h3>')<html.indexOf('<h3>עבור</h3>'),'card, העברות, שולם, עבור');
  assert(!html.includes('exp-stats'),'the two figure tiles are replaced by the card');
});
test('render, the person page as creditor, and settled after a full transfer with the transfer listed; partial leaves the rest suggested',()=>{
  const creditor=person('a');
  assert(creditor.includes('class="bal-card credit"')&&creditor.includes('+₪75')&&creditor.includes('לאייל מגיעים <bdi dir="ltr">₪75</bdi> מאחרים')&&creditor.includes('יש לקבל')&&creditor.includes('מנועה')&&creditor.includes('סמנו כהתקבל')&&creditor.includes('data-from="c" data-to="a"'),'the same transfer, from the receiver\'s page');
  const settled=person('c',{transfers:[tr('t1','c','a',75)]});
  assert(settled.includes('class="bal-card settled"')&&settled.includes('<b class="bal-figure" dir="ltr">₪0</b>')&&settled.includes('אין יתרה פתוחה')&&settled.includes('אין יתרה פתוחה')&&settled.includes('הועבר <bdi dir="ltr">₪75</bdi>')&&!settled.includes('data-action="transfer-mark"'),'neutral card, the working with הועבר, no more suggestion');
  assert(settled.includes('data-action="transfer-edit" data-id="t1"')&&settled.includes('לאייל')&&settled.includes('12.2')&&settled.includes('הקישו לעריכה או למחיקה')&&settled.includes('₪75'),'the transfer is listed and opens the sheet');
  const receiver=person('a',{transfers:[tr('t1','c','a',75)]});assert(receiver.includes('מנועה')&&receiver.includes('class="bal-card settled"'),'a transfer shows on both pages');
  const partial=person('d',{transfers:[tr('t2','d','b',50)]});assert(partial.includes('−₪25')&&partial.includes('data-from="d" data-to="b" data-amount="25"')&&partial.includes('הועבר <bdi dir="ltr">₪50</bdi>'),'₪50 of ₪75 marked: still −₪25 and "לדנה ₪25"');
  const newest=person('c',{transfers:[tr('t1','c','a',10,'ILS','2027-02-10'),tr('t3','c','a',20,'ILS','2027-02-13')]});assert(newest.indexOf('data-id="t3"')<newest.indexOf('data-id="t1"'),'newest first');
  const none=sandbox();none.setPerson('none');assert(!none.expensePersonView().includes('bal-card'),'"ללא משלם" has no balance card');
});
test('render, the marking sheet: who to whom, the suggested amount, a currency with its "≈ ₪" line, the date, the note that a transfer is not an expense; editing adds "מחיקה"',()=>{
  const screen=sandbox({modal:{type:'transfer',transferId:null,suggested:75,draft:{fromId:'c',toId:'a',amount:'75',currency:'ILS',date:'2027-02-12'}}});
  const html=screen.transferModal();
  assert(html.includes('<h2>סימון העברה</h2>')&&html.includes('<b>נועה</b>')&&html.includes('icon-directional')&&html.includes('<b>אייל</b>')&&html.includes('מי העביר למי'));
  assert(html.includes('name="amount"')&&html.includes('value="75"')&&html.includes('<select name="currency">')&&html.includes('<option value="ILS" selected>₪</option>')&&html.includes('<option value="THB" >THB</option>')&&html.includes('name="date" value="2027-02-12"'));
  assert(html.includes('הסכום המוצע: <bdi dir="ltr">₪75</bdi>. אפשר לשנות לסכום חלקי.')&&html.includes('העברה אינה הוצאה: עלות הטיול לא משתנה.')&&html.includes('>שמירה</button>')&&html.includes('>ביטול</button>')&&!html.includes('transfer-delete'));
  assert(html.includes('id="transfer-home" hidden'),'no "≈" line for ₪');
  const thb=sandbox({modal:{type:'transfer',transferId:'t1',suggested:0,draft:{fromId:'c',toId:'a',amount:'500',currency:'THB',date:'2027-02-12'}}}).transferModal();
  assert(thb.includes('<h2>עריכת העברה</h2>')&&thb.includes('id="transfer-home" >≈ ₪55</p>')&&thb.includes('data-action="transfer-delete" data-id="t1">מחיקה</button>')&&!thb.includes('הסכום המוצע'),'a THB transfer shows its value at the rate; the edit sheet has "מחיקה"');
});
test('render, the משתתף view (C20): each row\'s bar is the balance from a centre line — green right when owed, terracotta left when owing, the line alone when settled; written out under it; the big figure is what was paid; none on "ללא משלם"',()=>{
  // after two marked transfers (נועה → אייל ₪75, יוסי → דנה ₪50): אייל ₪0, דנה +₪25, נועה ₪0, יוסי −₪25
  const screen=sandbox({transfers:[tr('t1','c','a',75),tr('t2','d','b',50)]});screen.setMode('participant');const html=screen.expensesView();
  assert((html.match(/class="bal-bar-mid"/g)||[]).length===4,'a centre line on every person row');
  assert(html.includes('<span class="bal-bar-fill pos" style="width:50.0%"></span>')&&html.includes('<span class="bal-bar-fill neg" style="width:50.0%"></span>')&&(html.match(/class="bal-bar-fill/g)||[]).length===2,'דנה: green, to the right, the largest balance fills its half; יוסי: terracotta, to the left; the settled two show the line only');
  assert(html.includes('יש לקבל <bdi dir="ltr">+₪25</bdi>')&&html.includes('יש להעביר <bdi dir="ltr">−₪25</bdi>')&&(html.match(/אין יתרה פתוחה <bdi dir="ltr">₪0<\/bdi>/g)||[]).length===2,'the balance in words, never colour alone');
  assert(html.includes('class="bal-words pos"')&&html.includes('class="bal-words neg"')&&html.includes('class="bal-words zero"'));
  assert(html.includes('<b class="exp-paid"><bdi dir="ltr">₪150</bdi></b>')&&html.includes('<b class="exp-paid"><bdi dir="ltr">₪0</bdi></b>')&&html.includes('שולם <bdi dir="ltr">₪150</bdi> · עבור'),'the big figure is still what the person paid, and the sub-line is kept');
  assert(!html.includes('exp-fill')&&!html.includes('bal-tag'),'the paid bar and the small tag are gone');
  assert(/aria-label="דנה\. שולם ₪150, עבור ₪[\d.]+\. יתרה: יש לקבל ₪25"/.test(html)&&/aria-label="יוסי\. שולם ₪0, עבור ₪[\d.]+\. יתרה: יש להעביר ₪25"/.test(html)&&/aria-label="אייל\. [^"]*יתרה: אין יתרה פתוחה"/.test(html),'the row\'s accessible name includes the balance in words');
  const none=html.slice(html.indexOf('exp-nopayer'));assert(!none.includes('bal-bar')&&none.includes('ללא משלם · מחירי פריטים')&&none.includes('לא נכלל ביתרות')&&none.includes('≈ ₪'),'"ללא משלם": its amount and "לא נכלל ביתרות", no bar');
  // bar length = |balance| / the largest |balance|: after c → a ₪25 and d → b ₪50 the balances are a +50, b +25, c −50, d −25
  const scaled=sandbox({transfers:[tr('t1','c','a',25),tr('t2','d','b',50)]});scaled.setMode('participant');const sized=scaled.expensesView();
  assert((sized.match(/bal-bar-fill pos" style="width:50.0%"/g)||[]).length===1&&(sized.match(/bal-bar-fill pos" style="width:25.0%"/g)||[]).length===1&&(sized.match(/bal-bar-fill neg" style="width:50.0%"/g)||[]).length===1&&(sized.match(/bal-bar-fill neg" style="width:25.0%"/g)||[]).length===1,'lengths are relative to the biggest balance (the largest fills its half, a balance half as big fills a quarter)');
  const settled=sandbox({transfers:[tr('t1','c','a',75),tr('t2','d','b',75)]});settled.setMode('participant');const flat=settled.expensesView();
  assert(!flat.includes('bal-bar-fill')&&(flat.match(/bal-bar-mid/g)||[]).length===4,'everyone settled: the centre lines only');
  assert(css.includes('.bal-bar-fill.pos{left:50%;border-radius:0 4px 4px 0;background:#2E7D52}')&&css.includes('.bal-bar-fill.neg{right:50%;border-radius:4px 0 0 4px;background:#B5562F}')&&css.includes('.bal-bar-mid{position:absolute;left:50%'),'green from the centre to the right, terracotta from the centre to the left');
});
test('render, the expense form\'s receipt row: after "עבור מי", before "שמירה"; "צילום" and "קובץ"; a thumbnail with "החלפה" / "הסרה"; a PDF shows its name; the receipt icon on the rows',()=>{
  const screen=sandbox();screen.state.modal={type:'expense',expenseId:null,draft:screen.newExpenseDraft()};
  const empty=screen.expenseModal();
  assert(empty.indexOf('name="coversScope"')<empty.indexOf('class="field receipt-field"')&&empty.indexOf('class="field receipt-field"')<empty.indexOf('id="expense-save"'),'between "עבור מי" and "שמירה"');
  assert(empty.includes('data-action="receipt-camera"')&&empty.includes('צילום')&&empty.includes('data-action="receipt-pick"')&&empty.includes('קובץ')&&empty.includes('id="receipt-camera" accept="image/*" capture="environment" hidden')&&empty.includes('id="receipt-file" accept="image/*,application/pdf" hidden'),'camera capture and a file (an image or a PDF)');
  const image=sandbox();image.state.modal={type:'expense',expenseId:'e1',draft:{...image.newExpenseDraft(),receipt:{path:'trips/t/sources/e1/receipt-1.jpg',name:'r.jpg',type:'image/jpeg',pending:true,v:1},originalReceipt:null}};
  const withImage=image.expenseModal();
  assert(withImage.includes('<img class="receipt-img" alt="קבלה" data-receipt-path="trips/t/sources/e1/receipt-1.jpg" data-type="image/jpeg">')&&withImage.includes('data-action="receipt-open"')&&withImage.includes('>החלפה</button>')&&withImage.includes('>הסרה</button>')&&withImage.includes('נשמרת במכשיר ותועלה כשיש חיבור.'),'a pending receipt shows from the device');
  const pdf=sandbox();pdf.state.modal={type:'expense',expenseId:'e1',draft:{...pdf.newExpenseDraft(),receipt:{path:'trips/t/sources/e1/receipt-2.pdf',name:'חשבונית.pdf',type:'application/pdf'},originalReceipt:null}};
  const withPdf=pdf.expenseModal();assert(withPdf.includes('class="receipt-doc"')&&withPdf.includes('חשבונית.pdf')&&!withPdf.includes('<img class="receipt-img"'),'a PDF: a document icon and its name');
  const rows=sandbox({expenses:[{...dinner,receipt:{path:'p'}},taxi]});rows.setMode('day');
  const dash=rows.expensesView(),withMarks=sandbox({expenses:[{...dinner,receipt:{path:'p'}},taxi]});withMarks.setPerson('a');const personPage=withMarks.expensePersonView();
  assert(personPage.includes('<span class="exp-receipt" role="img" aria-label="יש קבלה">')&&(personPage.match(/exp-receipt/g)||[]).length>=1,'a small receipt icon on the expense that has one');
  assert(dash.includes('exp-group'),'(the dashboard renders)');
});
test('the linked-item chip of the expense form stays inside the screen: a long title wraps instead of widening the grid field',()=>{
  assert(css.includes('.expense-linked{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;max-width:100%;'),'the chip may shrink below its content and never exceeds its field');
  assert(css.includes('.expense-linked-text{min-width:0;overflow-wrap:anywhere}')&&!css.includes('.expense-linked-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'),'the title wraps (it was a single no-wrap line that overflowed)');
});
test('wiring: the sheet and receipts actions, the listeners, the hydrate and sync hooks, the version and the suite',()=>{
  for(const action of ['transfer-mark','transfer-edit','transfer-delete','receipt-camera','receipt-pick','receipt-remove','receipt-open','receipt-view-close'])assert(app.includes(`else if(action==='${action}')`),action);
  assert(app.includes("else if(form.id==='transfer-form'){")&&app.includes("state.transfers.push({id:uid('tr'),createdAt:new Date().toISOString(),...built.transfer})"),'the sheet saves a new transfer or edits one');
  assert(app.includes("if(state.modal.type==='transfer')return transferModal();if(state.modal.type==='receipt-view')return receiptViewModal();"));
  assert(app.includes("else if(action==='close'){discardDraftReceipt();"),'what was attached and never saved leaves nothing on the device');
  assert(app.includes("fitActionRows();hydrateBingoPhotos();hydrateReceipts();syncReceipts();"));
  assert(app.includes("addEventListener('change',event=>{if(event.target?.matches?.('#receipt-camera,#receipt-file'))receiptChosen(event.target)")&&app.includes("addEventListener('online',()=>{receiptFailed.clear();syncReceipts()});"),'a chosen file, and receipts waiting for a connection');
  assert(app.includes('await ensureTripDocSynced(state.trip.id,state.trip);\n    const result=await syncPendingReceipts('),'the trip document first (the Storage rules need it), then the upload');
  assert(app.includes('uploadAttachment(state.trip.id,expense.id,new File([blob],receipt.path.split(\'/\').pop()')&&app.includes('downloadAttachment(path,type)')&&!app.slice(app.indexOf('async function receiptBlob('),app.indexOf('function hydrateReceipts(')).includes('getDownloadURL'),'through the existing upload and getBytes paths, never getDownloadURL');
  assert(app.includes("const blob=file.type.startsWith('image/')?await shrinkImage(file):file"),'photos are shrunk as Bingo\'s are; a PDF goes up as it is');
  assert(app.includes("balances(entries,state.transfers,state.participants,state.trip)")&&app.includes("expenses:[],transfers:[],view:'today'"));
  assert(css.includes('.bal-card.debt{background:#FBEDE8')&&css.includes('.bal-card.credit{background:#E6F2EB')&&css.includes('.bal-card.settled{background:#EEF3F2'));
  assert.match(pkg.version,/^(0.9.5.[45]|0.9.6|0.9.7|0.9.8|0.9.9|1.[012345])/);assert(pkg.scripts.test.includes('node tests/beta-0-9-5-4.mjs')&&pkg.scripts.check.includes('src/receipts.js'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.5.4 tests passed (${tests.length}).`);
