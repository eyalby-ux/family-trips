// Beta 0.9.5.2 -- Expense Tracking corrections: C13 one decimal, C14 half-day tint, C5 the משתתף view by who paid and a person's page, C7 the item page's costs.
// The model and the stay logic are tested by behaviour; the screens are RENDERED from their real source in a sandbox. Display only: no data, rules or schema change.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../src/expenses.js';
import * as receiptsModel from '../src/receipts.js';
import {HOME_CURRENCY,buildExpense,costEntries,entryPeople,formatAmount,groupEntries,personFigures,setCurrency,shareOf,totalsOf,tripTotalText} from '../src/expenses.js';
import * as view from '../src/timeline-view.js';
import {stayChangeover,stayHalves,stayList} from '../src/timeline-view.js';
import {ITEM_TYPES,ITEM_TYPE_PLURALS} from '../src/ingestion.js';
import {pickerParticipants,sortItemsByStartAt} from '../src/operational-data.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json')),rules=read('../firestore.rules');
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const between=(from,to)=>{const start=app.indexOf(from),end=app.indexOf(to,start);assert(start>-1&&end>start,from);return app.slice(start,end)};
const fnSource=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);return app.slice(start,app.indexOf('\n}\n',start)+2)};
const money=(value,currency='ILS')=>formatAmount(value,currency);

// the mockup's sample: four people, a dinner for all paid by two, the night train's own price (THB 1,400 at 0.1487), a taxi and a souvenir each for the payer alone
const TRIP={id:'t',name:'תאילנד',startDate:'2027-02-08',endDate:'2027-02-17',currencies:[{code:'THB',rate:0.1487},{code:'USD',rate:3.6}]};
const PEOPLE=[{id:'a',name:'אייל',active:true},{id:'b',name:'דנה',active:true},{id:'c',name:'נועה',active:true},{id:'d',name:'יוסי',active:true}];
const TRAIN={id:'train',type:'car',title:'רכבת לילה בנגקוק ← צ׳יאנג מאי',startAt:'2027-02-12T20:00',details:{amount:'1,400',currency:'THB'}};
const HOTEL={id:'hotel',type:'hotel',title:'מלון בנגקוק',startAt:'2027-02-08T15:00',endAt:'2027-02-13T11:00'};
const ACT={id:'act',type:'activity',title:'שייט',startAt:'2027-02-10T09:00',details:{amount:'90',currency:'USD'},participantScope:'specific',participantIds:['a','b']};
const dinner={id:'e1',amount:300,currency:'ILS',domain:'אוכל',linkedItemId:'',date:'2027-02-09',label:'ארוחת ערב',paidBy:['a','b'],covers:['a','b','c','d']};
const taxi={id:'e2',amount:40.1,currency:'ILS',domain:'תחבורה',linkedItemId:'',date:'2027-02-10',label:'מונית',paidBy:['c'],covers:['c']};
const souvenir={id:'e3',amount:120,currency:'ILS',domain:'קניות',linkedItemId:'',date:'2027-02-11',label:'מזכרת',paidBy:['d'],covers:['d']};
const STATE={trip:TRIP,items:[TRAIN,HOTEL],participants:PEOPLE,expenses:[dinner,taxi,souvenir]};
const near=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-9,`${message||''} ${actual} !~ ${expected}`);

// ---- C13 ----------------------------------------------------------------------------------------
test('C13: at most one decimal, no trailing ".0", display only',()=>{
  assert.deepEqual([2880,315.1,6806.14,6806.15,0.04,40.149,1200].map(value=>money(value)),['₪2,880','₪315.1','₪6,806.1','₪6,806.2','₪0','₪40.1','₪1,200']);
  assert.equal(money(1200,'THB'),'THB 1,200');assert.equal(money(879.94,'USD'),'$879.9');assert.equal(money(0),'₪0');
  // three rows of ₪40.149 under a total of ₪120.447: the rows read ₪40.1 and the total ₪120.4 (a visible sum of 120.3 against 120.4 is accepted, never re-rounded per entry)
  const entries=[1,2,3].map(index=>({key:'k'+index,source:'expense',currency:'ILS',amount:40.149,homeAmount:40.149,date:'',domain:'אוכל',payerIds:['a'],forIds:null,label:''}));
  const total=totalsOf(entries).home;near(total,120.447);assert.equal(money(total),'₪120.4');assert.deepEqual(entries.map(entry=>money(entry.homeAmount)),['₪40.1','₪40.1','₪40.1']);
});

test('C13: rates and the stored amount keep their precision; the item "מחיר" row still shows the stored text',()=>{
  assert.deepEqual(setCurrency(TRIP,'THB',0.1487).currencies.find(entry=>entry.code==='THB'),{code:'THB',rate:0.1487});
  const built=buildExpense({amount:'12.345',currency:'ILS',domain:'אוכל',date:'2027-02-10',paidBy:['a']},{items:[],participants:PEOPLE,today:'2027-02-10',currencies:['ILS']});assert.equal(built.expense.amount,12.345);
  assert(app.includes("const price=details.amount?`${details.amount}${details.currency?` ${details.currency}`:''}`:'';"),'the item row is the stored text');
  near(costEntries(STATE).find(entry=>entry.key==='item:train').homeAmount,1400*0.1487);
});

// ---- C14 ----------------------------------------------------------------------------------------
const hotel=(id,start,end,type='hotel')=>({id,type,title:id,startAt:start+'T15:00',endAt:end?end+'T11:00':''});
const BKK=hotel('bkk','2027-02-08','2027-02-13'),CNX=hotel('cnx','2027-02-13','2027-02-17'),RENTAL=hotel('rental','2027-02-09','2027-02-12','car');
const ids=halves=>[halves.morning?.id||null,halves.afternoon?.id||null,halves.full];
test('C14: the check-in day tints the afternoon, the check-out day the morning, a change-over both, a night in the middle all of it',()=>{
  const stays=[BKK,CNX];
  assert.deepEqual(ids(stayHalves(stays,'2027-02-07')),[null,null,false],'before the first hotel');
  assert.deepEqual(ids(stayHalves(stays,'2027-02-08')),[null,'bkk',false],'check-in: the afternoon half only');
  assert.deepEqual(ids(stayHalves(stays,'2027-02-10')),['bkk','bkk',true],'a night in the middle: the whole day');
  assert.deepEqual(ids(stayHalves(stays,'2027-02-12')),['bkk','bkk',true],'the last night');
  assert.deepEqual(ids(stayHalves(stays,'2027-02-13')),['bkk','cnx',false],'check-out and check-in: two halves, each its own hotel');
  assert.deepEqual(ids(stayHalves(stays,'2027-02-17')),['cnx',null,false],'the trip\'s last day: the morning half only (it had no tint before)');
  assert.deepEqual(ids(stayHalves(stays,'2027-02-18')),[null,null,false]);
});
test('C14: a same-day stay takes the afternoon; a hotel checking out that day keeps the morning; a rental car and a stay with no end date are never tinted',()=>{
  const sameDay=hotel('day','2027-02-14','2027-02-14'),leaving=hotel('leaving','2027-02-12','2027-02-14');
  assert.deepEqual(ids(stayHalves([sameDay],'2027-02-14')),[null,'day',false]);
  assert.deepEqual(ids(stayHalves([leaving,sameDay],'2027-02-14')),['leaving','day',false]);
  assert.deepEqual(ids(stayHalves([RENTAL],'2027-02-10')),[null,null,false],'rental cars keep their lane, not the tint');
  assert.deepEqual(ids(stayHalves([hotel('open','2027-02-10','')],'2027-02-11')),[null,null,false]);
  const changeover=stayChangeover([BKK,CNX],'2027-02-13');assert.deepEqual([changeover.out.id,changeover.in.id],['bkk','cnx']);
  assert.deepEqual([stayChangeover([BKK,CNX],'2027-02-17').out.id,stayChangeover([BKK,CNX],'2027-02-17').in],['cnx',null]);
  assert.deepEqual([stayChangeover([BKK,CNX],'2027-02-08').out,stayChangeover([BKK,CNX],'2027-02-08').in.id],[null,'bkk']);
  assert.deepEqual([stayChangeover([BKK,CNX],'2027-02-10').out,stayChangeover([BKK,CNX],'2027-02-10').in],[null,null]);
});

const NOW='2027-02-10T11:50:00';
const renderCalendar=(mode,cursor,items,trip)=>{
  const state={trip:{name:'תאילנד',...trip},items,timelineMode:mode,timelineCursor:cursor,modal:null};
  const context=vm.createContext({...view,state,Date:class extends Date{constructor(...args){args.length?super(...args):super(NOW)}},
    today:()=>'2027-02-10',tabler:name=>'<svg class="ti" data-i="'+name+'"></svg>',esc:value=>String(value),empty:()=>'EMPTY',emptyState:(icon,headline)=>'<div class="empty-state">'+headline+'</div>',
    itemRow:entry=>'<button class="row" data-id="'+entry.id+'"></button>',relativeTimeLabel:()=>'בעוד 40 דק׳',mapsUrl:value=>value?'https://maps/'+value:'',availableTimelineModes:()=>['all','month','week','day']});
  const source=app.slice(app.indexOf('const TL_MODES='),app.indexOf('// Beta 0.8 Phase 3.1 (P3-F13)'));
  return vm.runInContext(source+';timeline()',context);
};
const cellOf=(html,date)=>{const match=html.match(new RegExp(`<button class="tl-cell[^"]*"[^>]*data-date="${date}"[^>]*>`));assert(match,date);return match[0]};
test('C14, render: the trip view tints the halves; the label names the change-over; no rounded end cells',()=>{
  const items=[{...BKK,schedule:'range'},{...CNX,schedule:'range'},{id:'rental',type:'car',title:'רכב',startAt:'2027-02-09T09:00',endAt:'2027-02-12T09:00',schedule:'range'}];
  for(const mode of ['all']){ // 0.9.5.3 (C16): the month view is gone; the trip view is the one calendar
    const html=renderCalendar(mode,'2027-02-08',items,TRIP);
    const bkkHue=view.stayHue(stayList(items),stayList(items).find(stay=>stay.id==='bkk')),cnxHue=view.stayHue(stayList(items),stayList(items).find(stay=>stay.id==='cnx'));
    const checkIn=cellOf(html,'2027-02-08'),night=cellOf(html,'2027-02-10'),changeOver=cellOf(html,'2027-02-13'),last=cellOf(html,'2027-02-17');
    assert(checkIn.includes('tl-cell stayed-half')&&checkIn.includes('--am:transparent')&&checkIn.includes(`--pm:${bkkHue}`),mode+': check-in = afternoon half');
    assert(/class="tl-cell stayed[ "]/.test(night)&&night.includes(`--stay:${bkkHue}`)&&!night.includes('stayed-half'),mode+': a night = the whole day');
    assert(changeOver.includes('stayed-half')&&changeOver.includes(`--am:${bkkHue}`)&&changeOver.includes(`--pm:${cnxHue}`),mode+': two halves');
    assert(changeOver.includes('יציאה ממלון bkk, כניסה למלון cnx'),mode+': the label names the change-over, so colour is never the only signal');
    assert(last.includes('stayed-half')&&last.includes(`--am:${cnxHue}`)&&last.includes('--pm:transparent')&&last.includes('יציאה ממלון cnx')&&!last.includes('כניסה'),mode+': the last day, morning only');
    assert(checkIn.includes('כניסה למלון bkk')&&!checkIn.includes('יציאה'));
    assert(!html.includes('stay-start')&&!html.includes('stay-end'),'the rounded end cells are gone');
  }
});
test('C14, styles: the half cell is a two-colour gradient (morning on the right, afternoon on the left) with its own top stripe',()=>{
  assert(/\.tl-cell\.stayed-half\{background:linear-gradient\(to left,var\(--am\) 50%,var\(--pm\) 50%\) top\/100% 3px no-repeat border-box,linear-gradient\(to left,color-mix\(in srgb,var\(--am\) 9%,transparent\) 50%,color-mix\(in srgb,var\(--pm\) 9%,transparent\) 50%\) border-box\}/.test(css));
  assert(css.includes('.tl-cell.stayed{border-top-color:var(--stay)')&&!css.includes('.tl-cell.stay-start'));
});

// ---- C5 -----------------------------------------------------------------------------------------
test('C5: an entry with several payers counts an equal share under each; who it is for the same; everyone = the participants active now',()=>{
  const {people,noPayer}=personFigures(costEntries(STATE),PEOPLE),by=Object.fromEntries(people.map(row=>[row.id,row]));
  assert.deepEqual(people.map(row=>row.id),['a','b','c','d'],'the participants page\'s order');
  near(by.a.paid,150);near(by.b.paid,150);near(by.c.paid,40.1);near(by.d.paid,120);
  near(by.a.for,75+1400*0.1487/4);near(by.c.for,75+1400*0.1487/4+40.1);near(by.d.for,75+1400*0.1487/4+120);
  assert.deepEqual([by.a.for,by.c.for,by.d.for].map(value=>money(value)),['₪127','₪167.1','₪247'],'the mockup\'s figures');
  near(noPayer.total,1400*0.1487);assert.equal(noPayer.entries.length,1,'the item price has no payer');
  near(people.reduce((sum,row)=>sum+row.paid,0)+noPayer.total,totalsOf(costEntries(STATE)).home,'the payers plus "ללא משלם" add up to the hero total');
  near(by.a.fill,1);near(by.c.fill,40.1/150);assert.equal(by.a.paidEntries[0].count,2,'a share is one of two');
  assert.deepEqual([shareOf(costEntries(STATE).find(entry=>entry.key==='expense:e1'),2).home,shareOf(costEntries(STATE).find(entry=>entry.key==='expense:e1'),4).home],[150,75]);
});
test('C5: an item scoped to some people is for them only; inactive people count only when named; a currency with no rate is left out and counted',()=>{
  const withInactive=[...PEOPLE,{id:'x',name:'מאור',active:false},{id:'y',name:'ללא קשר',active:false}];
  const state={...STATE,participants:withInactive,items:[TRAIN,ACT],expenses:[dinner,{...taxi,paidBy:['x'],covers:['c','x']},{id:'e9',amount:30,currency:'GBP',domain:'אחר',linkedItemId:'',date:'',label:'ללא שער',paidBy:['a'],covers:['a','b']}]};
  const {people,noPayer}=personFigures(costEntries(state),withInactive),by=Object.fromEntries(people.map(row=>[row.id,row]));
  assert(by.x&&by.x.active===false&&near(by.x.paid,40.1)===undefined,'an inactive participant who paid is listed');assert(!by.y,'an inactive participant with nothing to do with any entry is not');
  assert.equal(by.a.unconverted,2,'GBP has no rate: left out of the payer paid figure and of each covered person for figure, and counted for each');
  assert.equal(by.b.unconverted,1);near(by.a.paid,150,'GBP left out of the paid figure');
  near(noPayer.total,1400*0.1487+90*3.6);
  const actNames=costEntries(state).find(entry=>entry.key==='item:act');assert.deepEqual(entryPeople(actNames,withInactive).covered,['a','b'],'a specific item: its own people');
  assert(!by.c.forEntries.some(item=>item.entry.key==='item:act'),'and nobody else');
  assert.deepEqual(entryPeople(costEntries(state).find(entry=>entry.key==='item:train'),withInactive).covered,['a','b','c','d'],'"for everyone" = the participants active now (x and y are not in it)');
});

// ---- the screens, rendered from their real source ------------------------------------------------
const SCREEN=[fnSource('participantCheckboxes'),fnSource('itemPickGroups'),between('// ==== Beta 0.9.5','function modal(){')].join('\n');
const sandbox=(overrides={})=>{
  const state={trip:TRIP,items:[TRAIN,HOTEL],participants:PEOPLE,expenses:[dinner,taxi,souvenir],transfers:[],modal:null,view:'expenses',...overrides};
  const context=vm.createContext({...model,...receiptsModel,state,ITEM_TYPES,ITEM_TYPE_PLURALS,pickerParticipants,sortItemsByStartAt,currentEmail:()=>'a@x.il',today:()=>'2027-02-10',uid:prefix=>prefix+'-1',
    esc:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char])),
    tabler:name=>`<svg data-i="${name}"></svg>`,typeIcon:type=>`[${type}]`,requiredLabel:text=>`${text} *`,fmt:value=>String(value).slice(0,10),
    emptyState:(icon,headline,line)=>`<div class="empty-state">${headline}|${line}</div>`,backRow:(route,cat,chip,title)=>`<div class="detail-top" data-back="${route}"><h2>${title}</h2></div>`,empty:()=>'EMPTY'});
  const api=vm.runInContext(SCREEN+';({expensesView,expensePersonView,itemCostsCard,expenseModal,newExpenseDraft,setMode:value=>{expenseGroupMode=value},setPerson:value=>{expensePersonId=value}})',context);
  return {state,...api};
};
test('C5, render: the main view — one row per person by who paid, a "ללא משלם" row, no "כולם (משותף)", each row opens the person page',()=>{
  const screen=sandbox();screen.setMode('participant');const html=screen.expensesView();
  assert(html.includes('data-mode="participant" aria-pressed="true"')&&!html.includes('כולם (משותף)'));
  const order=['אייל','דנה','נועה','יוסי','ללא משלם'].map(name=>html.indexOf(name));assert(order.every((position,index)=>position>-1&&(index===0||position>order[index-1])),'the participants page\'s order, then "ללא משלם" last');
  assert.equal((html.match(/data-action="expense-person"/g)||[]).length,5);assert(html.includes('data-id="none"'));
  assert(html.includes('שולם <bdi dir="ltr">₪150</bdi> · עבור <bdi dir="ltr">₪127</bdi>')&&html.includes('שולם <bdi dir="ltr">₪40.1</bdi> · עבור <bdi dir="ltr">₪167.1</bdi>')&&html.includes('שולם <bdi dir="ltr">₪120</bdi> · עבור <bdi dir="ltr">₪247</bdi>'),'the sub-line of the mockup');
  assert(html.includes('מחירי פריטים')&&html.includes('<bdi dir="ltr">≈ ₪208.2</bdi>')&&html.includes('<bdi dir="ltr">₪668.3</bdi>'),'the grey row carries the item prices; the hero is the total');
  assert(!html.includes('exp-fill')&&html.includes('class="bal-bar"'),'0.9.5.4 (C20): the paid bar is gone; the bar is the balance (tests/beta-0-9-5-4.mjs)');
  assert(html.includes('class="exp-group exp-nopayer"')&&!html.includes('data-action="expense-toggle"'));
  assert(sandbox({expenses:[dinner],items:[]}).expensesView().includes('data-mode="domain" aria-pressed="true"'),'the other modes are unchanged (the default is תחום)');
  const inactive=sandbox({participants:[...PEOPLE,{id:'x',name:'מאור',active:false},{id:'y',name:'ריק',active:false}],expenses:[{...taxi,paidBy:['x'],covers:['x']}],items:[]});inactive.setMode('participant');
  const list=inactive.expensesView();assert(list.includes('מאור · לא פעיל')&&!list.includes('ריק'),'an inactive payer is listed with "לא פעיל"; an inactive person with nothing is not');
});
test('C5, render: a person\'s page — the two figures, two lists at their share and the full amount, the co-payers, the shared count, the item price; rows open the expense or the item',()=>{
  const screen=sandbox();screen.setPerson('a');const html=screen.expensePersonView();
  assert(html.includes('data-back="expenses"')&&html.includes('<h2>אייל</h2>'),'back returns to עלות הטיול');
  assert(html.includes('class="bal-card')&&html.includes('<h3>העברות</h3>'),'0.9.5.4: the balance card and the transfers list lead the page (the two figure tiles are gone)');
  const paid=html.slice(html.indexOf('<h3>שולם</h3>'),html.indexOf('<h3>עבור</h3>')),forList=html.slice(html.indexOf('<h3>עבור</h3>'));
  assert(paid.includes('ארוחת ערב')&&paid.includes('יחד עם דנה')&&paid.includes('מתוך ₪300')&&paid.includes('<bdi dir="ltr">₪150</bdi>')&&!paid.includes('משותף ל־'),'a paid row: the share, the full amount, who else paid');
  assert(forList.includes('משותף ל־4')&&forList.includes('מתוך ₪300')&&forList.includes('מחיר הפריט')&&forList.includes('≈ ₪52')&&forList.includes('מתוך THB 1,400'),'a for-row: the share of the item price, "מחיר הפריט", the shared count');
  assert(paid.includes('data-action="expense-edit" data-id="e1"')&&forList.includes('data-route="detail" data-id="train"'),'an expense opens its form; an item price opens the item');
  screen.setPerson('none');const none=screen.expensePersonView();assert(none.includes('<h2>ללא משלם</h2>')&&none.includes('data-route="detail" data-id="train"')&&!none.includes('<h3>עבור</h3>')&&none.includes('<bdi dir="ltr">₪208.2</bdi>'),'"ללא משלם" lists only the item prices');
  screen.setPerson('nobody');assert(screen.expensePersonView().includes('exp-hero'),'an unknown person falls back to the dashboard');
  const gone=sandbox({participants:[...PEOPLE,{id:'x',name:'מאור',active:false}],expenses:[{...taxi,paidBy:['x'],covers:['x']}],items:[]});gone.setPerson('x');assert(gone.expensePersonView().includes('<h2>מאור · לא פעיל</h2>'));
});

// ---- C7 -----------------------------------------------------------------------------------------
test('C7, render: the costs card on a Transport item, a Hotel and an Activity; the totals per currency; only the button when there is nothing',()=>{
  const linked=[{id:'u1',amount:300,currency:'THB',domain:'תחבורה',linkedItemId:'train',date:'2027-02-12',label:'שדרוג למיטה תחתונה',paidBy:['a'],covers:['a','b','c','d']},{id:'u2',amount:20,currency:'USD',domain:'תחבורה',linkedItemId:'train',date:'2027-02-12',label:'כריכים',paidBy:['b'],covers:['b']},{id:'h1',amount:9000,currency:'THB',domain:'לינה',linkedItemId:'hotel',date:'2027-02-08',label:'מלון בנגקוק',paidBy:['b'],covers:['a','b','c','d']},{id:'h2',amount:250,currency:'THB',domain:'לינה',linkedItemId:'hotel',date:'2027-02-13',label:'מס עירוני',paidBy:['b'],covers:['a','b','c','d']}];
  const screen=sandbox({expenses:linked,items:[TRAIN,HOTEL,ACT,{id:'bare',type:'restaurant',title:'מסעדה',startAt:'2027-02-09T20:00'}]});
  const train=screen.itemCostsCard(TRAIN);
  assert(train.includes('<h3>עלויות</h3>')&&train.includes('מחיר הפריט')&&train.includes('THB 1,400')&&train.includes('הוצאות מקושרות'),'the item price, then the linked expenses');
  assert(train.includes('data-action="expense-edit" data-id="u1"')&&train.includes('שולם ע״י אייל')&&train.includes('data-id="u2"'),'a row opens the expense, with its payer');
  assert(train.includes('סה״כ לפריט')&&train.includes('THB 1,700 · $20'),'the total per currency when they differ (price + upgrade in THB, the sandwiches in USD)');
  assert(train.includes('data-action="expense-add-for-item" data-id="train"')&&train.includes('+ הוסיפו הוצאה לפריט'));
  const hotelCard=screen.itemCostsCard(HOTEL);
  assert(!hotelCard.includes('מחיר הפריט')&&hotelCard.includes('THB 9,250'),'a Hotel has no price field: only its linked expenses and their total');
  const act=screen.itemCostsCard(ACT);assert(act.includes('מחיר הפריט')&&act.includes('$90')&&!act.includes('הוצאות מקושרות')&&!act.includes('סה״כ לפריט'),'an Activity with only its price: no empty linked section, no repeated total');
  const bare=screen.itemCostsCard({id:'bare',type:'restaurant',title:'מסעדה'});assert(!bare.includes('מחיר הפריט')&&!bare.includes('הוצאות מקושרות')&&!bare.includes('סה״כ')&&bare.includes('expense-add-for-item'),'no price and no expense: only the button');
  assert.equal(screen.itemCostsCard({id:'l',type:'link',title:'x'}),'','a link or a participant cannot carry an expense');
});
test('C7, wiring: the card sits on every item page, the button opens a form already linked (domain locked, description pre-filled), the "everyone" help line',()=>{
  assert(fnSource('detailView').includes('${ticketsAndDocumentsSection(item,sources)}${itemCostsCard(item)}${item.notes?'),'in the item page, before the notes');
  assert(app.includes("else if(action==='expense-add-for-item'){const item=state.items.find(candidate=>candidate.id===button.dataset.id);if(item){const draft={...newExpenseDraft(),linkedItemId:item.id,domain:domainForItem(item)||'אוכל',label:item.title||'',autoLabel:item.title||''};state.modal={type:'expense',expenseId:null,draft};render()}}"));
  const screen=sandbox();screen.setPerson('a');const form=sandbox({modal:{type:'expense',expenseId:null,draft:{...sandbox().newExpenseDraft(),linkedItemId:'train',domain:'תחבורה',label:TRAIN.title,autoLabel:TRAIN.title}}});
  const html=form.expenseModal();assert(html.includes('נקבע אוטומטית מהפריט המקושר')&&html.includes(`value="${TRAIN.title}"`)&&html.includes('<select name="domain" disabled>'),'linked: the domain is locked, the description pre-filled');
  assert(html.includes('<small class="muted">כולם = מי שבטיול עכשיו</small>'),'the help line under "עבור מי"');
});
test('C5, wiring: the person page is a view under the Trip Center tab; back keeps the משתתף mode; the row action; nothing else changes',()=>{
  assert(app.includes("'expense-person':expensePersonView,")&&app.includes("'expenses','expense-person'];"));
  assert(app.includes("if(view==='expenses'&&state.view!=='expenses'&&state.view!=='expense-person'){expenseGroupMode='domain';expenseOpenKey=''}"),'coming back from a person keeps the mode');
  assert(app.includes("else if(action==='expense-person'){expensePersonId=button.dataset.id;route('expense-person')}"));
  assert.deepEqual(groupEntries(costEntries(STATE),'participant',{trip:TRIP,participants:PEOPLE}).map(group=>group.key),['לינה','תחבורה','אוכל','קניות'].filter(key=>key!=='לינה'),'groupEntries no longer has a participant mode (it falls back to תחום)');
  assert(!rules.includes('expense-person')&&/^(0.9.5.[2345]|0.9.6|0.9.7|0.9.8|0.9.9|1.[012345])/.test(pkg.version)&&pkg.scripts.test.includes('node tests/beta-0-9-5-2.mjs')&&pkg.scripts.check.includes('src/timeline-view.js'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.5.2 tests passed (${tests.length}).`);
