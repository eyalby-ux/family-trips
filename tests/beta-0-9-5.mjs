// Beta 0.9.5 -- Expense Tracking, Phase 1: the pure model (src/expenses.js) is tested by behaviour; the screens in v5-app.js are RENDERED from their real source in a sandbox
// (with stubs for the app's helpers) and asserted from the markup, plus source pins for the wiring. Cost visibility only: no splitting, no settling up, no rules change.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../src/expenses.js';
import {CURRENCY_PRESETS,EXPENSE_DOMAINS,HOME_CURRENCY,PRICED_ITEM_TYPES,activeIds,buildExpense,costEntries,coversEveryone,currencyCodes,currencyUseCount,defaultPayerId,domainForItem,formatAmount,groupEntries,normalizeCurrency,parseAmount,rateOf,setCurrency,toHome,totalsOf,tripTotalText} from '../src/expenses.js';
import {SYNCED_COLLECTIONS,TRIP_NESTED_FIELDS,normalizeOperationalState,participantAssignments,pickerParticipants,sortItemsByStartAt} from '../src/operational-data.js';
import {ITEM_TYPES,ITEM_TYPE_PLURALS} from '../src/ingestion.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json')),rules=read('../firestore.rules');
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const fn=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);const end=app.indexOf('\n}\n',start);return app.slice(start,end>start?end:start+4000)};

// a small Thai trip: 14-day, THB and USD configured, four participants (one is "me" by e-mail), items with and without prices
const TRIP={id:'t1',name:'תאילנד',startDate:'2026-12-01',endDate:'2026-12-14',currencies:[{code:'THB',rate:0.1},{code:'USD',rate:3.6}]};
const PEOPLE=[{id:'a',name:'אייל',email:'Eyal@Example.com ',active:true},{id:'b',name:'דנה',active:true},{id:'c',name:'יוסי',active:true},{id:'d',name:'נועה',active:false}];
const ITEMS=[
  {id:'h1',type:'hotel',title:'מלון קו סמוי',startAt:'2026-12-03T15:00',endAt:'2026-12-07T11:00',schedule:'range'},
  {id:'act1',type:'activity',title:'שייט באיים',startAt:'2026-12-04T09:00',details:{amount:'1,200',currency:'THB'},participantScope:'specific',participantIds:['a','b']},
  {id:'act2',type:'activity',title:'מוזיאון',startAt:'2026-12-05T10:00',details:{amount:'45',currency:'€'}},
  {id:'act3',type:'activity',title:'ללא מחיר',startAt:'2026-12-05T11:00',details:{}},
  {id:'car1',type:'car',title:'מעבורת לקו פנגן',startAt:'2026-12-08T10:00',endAt:'2026-12-08T11:30',schedule:'range',details:{amount:'350',currency:'฿'}},
  {id:'fl1',type:'flight',title:'טיסה',startAt:'2026-12-01T08:00'}
];
const EXPENSES=[
  {id:'e1',amount:500,currency:'ILS',domain:'אוכל',linkedItemId:'',date:'2026-12-02',label:'שוק לילה',paidBy:['a'],covers:['a','b','c']},
  {id:'e2',amount:150,currency:'ILS',domain:'לינה',linkedItemId:'h1',date:'2026-12-07',label:'מלון קו סמוי — דמי שדרוג',paidBy:['b'],covers:['a','b','c']},
  {id:'e3',amount:200,currency:'THB',domain:'תחבורה',linkedItemId:'',date:'2026-12-03',label:'טוק־טוק',paidBy:['a'],covers:['a','b']},
  {id:'e4',amount:40,currency:'USD',domain:'אחר',linkedItemId:'gone',date:'2026-11-30',label:'ויזה',paidBy:['c'],covers:['c']},
  {id:'e5',amount:30,currency:'GBP',domain:'קניות',linkedItemId:'',date:'2026-12-20',label:'מזכרות',paidBy:['a'],covers:['a','b','c']}
];
const STATE={trip:TRIP,items:ITEMS,participants:PEOPLE,expenses:EXPENSES};

test('domains, the item-type mapping and the currency presets',()=>{
  assert.deepEqual(EXPENSE_DOMAINS,['לינה','טיסות','תחבורה','פעילויות','ביטוח','אוכל','קניות','אחר']);
  assert.deepEqual(['hotel','flight','car','activity','insurance','restaurant'].map(type=>domainForItem({type})),['לינה','טיסות','תחבורה','פעילויות','ביטוח','אוכל']);
  assert.equal(domainForItem({type:'contact'}),'','קניות and אחר have no item type');
  assert.deepEqual(PRICED_ITEM_TYPES,['activity','car']);
  assert(CURRENCY_PRESETS.some(preset=>preset.code==='THB')&&!CURRENCY_PRESETS.some(preset=>preset.code==='ILS'),'the home currency is not an addable preset');
});

test('currency and amount parsing and formatting',()=>{
  assert.deepEqual(['$','€','฿','₪','thb','USD','NIS','','xyz','12'].map(normalizeCurrency),['USD','EUR','THB','ILS','THB','USD','ILS','','XYZ','']);
  assert.deepEqual(['1,140.50 THB',1200,'45','',null,'abc'].map(parseAmount),[1140.5,1200,45,null,null,null]);
  assert.equal(formatAmount(5840,'ILS'),'₪5,840');assert.equal(formatAmount(120,'USD'),'$120');assert.equal(formatAmount(94200,'THB'),'THB 94,200');assert.equal(formatAmount(12.345,'EUR'),'€12.35');assert.equal(formatAmount(7,''),'7');
});

test('currency settings: one rate per currency, the home currency fixed, a rate must be positive, a code must be valid',()=>{
  assert.deepEqual(currencyCodes(TRIP),['ILS','THB','USD']);assert.deepEqual(currencyCodes({}),['ILS']);
  assert.equal(rateOf('ILS',TRIP),1);assert.equal(rateOf('THB',TRIP),0.1);assert.equal(rateOf('GBP',TRIP),null,'no guessed rate');
  assert.equal(toHome(1000,'THB',TRIP),100);assert.equal(toHome(10,'GBP',TRIP),null);assert.equal(toHome(7,'',TRIP),null);
  const added=setCurrency(TRIP,'gbp','4.6');assert(added.ok);assert.deepEqual(added.currencies.map(entry=>entry.code),['THB','USD','GBP']);
  const edited=setCurrency(TRIP,'THB',0.11);assert.deepEqual(edited.currencies,[{code:'THB',rate:0.11},{code:'USD',rate:3.6}],'an edit keeps the order');
  for(const [code,rate,error] of [['ILS',1,'code'],['',2,'code'],['THB',0,'rate'],['THB','x','rate'],['THB',-1,'rate']])assert.equal(setCurrency(TRIP,code,rate).error,error);
  assert.equal(TRIP.currencies.length,2,'the trip itself is not mutated');
  assert.equal(currencyUseCount('THB',EXPENSES),1);assert.equal(currencyUseCount('USD',EXPENSES),1);assert.equal(currencyUseCount('EUR',EXPENSES),0);
});

test('"אני": the active participant whose e-mail matches (trimmed, lower case); none = no default',()=>{
  assert.equal(defaultPayerId(PEOPLE,' eyal@example.COM'),'a');
  assert.equal(defaultPayerId(PEOPLE,'someone@else.com'),null);assert.equal(defaultPayerId(PEOPLE,''),null);assert.equal(defaultPayerId(PEOPLE,undefined),null);
  assert.equal(defaultPayerId([{id:'z',name:'z',email:'x@y.z',active:false}],'x@y.z'),null,'an inactive participant is never "me"');
  assert.deepEqual(activeIds(PEOPLE),['a','b','c']);
  assert(coversEveryone(['a','b','c'],PEOPLE)&&!coversEveryone(['a','b'],PEOPLE)&&!coversEveryone([],[]));
});

test('buildExpense: the linked item sets and locks the domain, the label pre-fills, a payer is required, covers default to everyone',()=>{
  const context={items:ITEMS,participants:PEOPLE,today:'2026-12-09',currencies:['ILS','THB','USD']};
  const linked=buildExpense({amount:'150',currency:'ILS',domain:'אוכל',linkedItemId:'h1',date:'',label:'',paidBy:['a'],covers:[]},context);
  assert(linked.ok);assert.equal(linked.expense.domain,'לינה','the typed domain is overridden by the item\'s');assert.equal(linked.expense.label,'מלון קו סמוי');assert.equal(linked.expense.date,'2026-12-09');assert.deepEqual(linked.expense.covers,['a','b','c'],'everyone (active)');
  const own=buildExpense({amount:12.5,currency:'THB',domain:'קניות',linkedItemId:'',date:'2026-12-02',label:' מנגו ',paidBy:['b','b'],covers:['c']},context);
  assert(own.ok);assert.deepEqual([own.expense.domain,own.expense.label,own.expense.paidBy,own.expense.covers,own.expense.linkedItemId],['קניות','מנגו',['b'],['c'],'']);
  assert.equal(buildExpense({amount:'0',currency:'ILS',paidBy:['a']},context).error,'amount');assert.equal(buildExpense({amount:'',currency:'ILS',paidBy:['a']},context).error,'amount');
  assert.equal(buildExpense({amount:5,currency:'ILS',paidBy:[]},context).error,'payer','never without a payer');
  assert.equal(buildExpense({amount:5,currency:'GBP',paidBy:['a']},context).error,'currency','a currency not in the settings');
  assert.equal(buildExpense({amount:5,currency:'ILS',domain:'nonsense',paidBy:['a']},context).expense.domain,'אחר');
  assert.equal(buildExpense({amount:5,currency:'ILS',linkedItemId:'gone',paidBy:['a']},context).expense.linkedItemId,'','a link to a missing item is dropped');
});

test('the dashboard entries: item prices (Activity and Transport) and expenses, linked or not, in one flat list',()=>{
  const entries=costEntries(STATE),byKey=Object.fromEntries(entries.map(entry=>[entry.key,entry]));
  assert.deepEqual(Object.keys(byKey).sort(),['expense:e1','expense:e2','expense:e3','expense:e4','expense:e5','item:act1','item:act2','item:car1'],'no entry for an item without a price, nor for a hotel with none');
  assert.deepEqual([byKey['item:act1'].amount,byKey['item:act1'].currency,byKey['item:act1'].domain,byKey['item:act1'].homeAmount],[1200,'THB','פעילויות',120]);
  assert.deepEqual([byKey['item:act2'].currency,byKey['item:act2'].homeAmount],['EUR',null],'EUR has no rate: shown, never converted');
  assert.deepEqual([byKey['item:car1'].currency,byKey['item:car1'].domain,byKey['item:car1'].homeAmount],['THB','תחבורה',35],'Transport\'s price: ฿ is THB');
  assert.deepEqual(byKey['item:act1'].forIds,['a','b']);assert.equal(byKey['item:act2'].forIds,null,'an item with no participants is for everyone');
  assert(byKey['expense:e2'].linked&&byKey['expense:e2'].itemId==='h1'&&byKey['expense:e2'].domain==='לינה');
  assert(!byKey['expense:e4'].linked&&byKey['expense:e4'].itemId==='','a deleted linked item: the expense stays, unlinked, with its own label and last domain');assert.equal(byKey['expense:e4'].label,'ויזה');assert.equal(byKey['expense:e4'].domain,'אחר');
  assert.equal(byKey['expense:e1'].forIds,null,'covers = everyone active');assert.deepEqual(byKey['expense:e3'].forIds,['a','b']);
  assert.deepEqual(entries.map(entry=>entry.date),[...entries.map(entry=>entry.date)].sort(),'chronological');
});

test('totals: the home sum, the actual amounts by currency, and what has no rate',()=>{
  const totals=totalsOf(costEntries(STATE));
  assert.equal(Math.round(totals.home*100)/100,500+150+20+144+120+35,'e1 + e2 + 200 THB + 40 USD + 1200 THB + 350 THB');
  assert.deepEqual(totals.original,{ILS:650,THB:1750,USD:40,GBP:30,EUR:45});
  assert.equal(totals.unconverted,2,'the GBP expense and the EUR attraction are left out of the home total');
  assert.deepEqual(totalsOf([]),{home:0,unconverted:0,original:{},count:0});
  assert.equal(tripTotalText(STATE),'₪969');assert.equal(tripTotalText({trip:TRIP,items:[],participants:[],expenses:[]}),'₪0');
});

test('grouping by תחום: the fixed domain order, a fill proportional to the biggest group',()=>{
  const groups=groupEntries(costEntries(STATE),'domain',{trip:TRIP,participants:PEOPLE});
  assert.deepEqual(groups.map(group=>group.key),['לינה','תחבורה','פעילויות','אוכל','קניות','אחר']);
  const byKey=Object.fromEntries(groups.map(group=>[group.key,group]));
  assert.equal(byKey['אוכל'].total,500);assert.equal(byKey['אוכל'].fill,1,'the biggest group fills the bar');assert(Math.abs(byKey['לינה'].fill-0.3)<1e-9);
  assert.equal(byKey['קניות'].total,0);assert.equal(byKey['קניות'].unconverted,1);assert.equal(byKey['פעילויות'].entries.length,2);
});

test('grouping by משתתף: everyone-entries in "כולם (משותף)" first; a subset appears under each covered participant at its full amount, with a "משותף ל־N" note',()=>{
  const groups=groupEntries(costEntries(STATE),'participant',{trip:TRIP,participants:PEOPLE});
  assert.deepEqual(groups.map(group=>group.key),['all','a','b','c']);
  const all=groups[0],eyal=groups[1];
  assert.equal(all.label,'כולם (משותף)');assert.deepEqual(all.entries.map(entry=>entry.key).sort(),['expense:e1','expense:e2','expense:e5','item:act2','item:car1'],'e1 e2 e5 + the items for everyone');
  assert.deepEqual(eyal.entries.map(entry=>[entry.key,entry.note||'']).sort(),[['expense:e3','משותף ל־2'],['item:act1','משותף ל־2']]);
  assert.equal(eyal.total,20+120,'the full amount of each subset entry');
  const sole=groups[3].entries;assert.deepEqual(sole.map(entry=>[entry.key,entry.note||'']),[['expense:e4','']],'one person: no "shared" note');
  const hero=totalsOf(costEntries(STATE)).home;assert(groups.reduce((sum,group)=>sum+group.total,0)!==hero,'the groups need not add up to the hero total (intended)');
});

test('grouping by יום: day N from the trip start; "לפני הטיול" first, "אחרי הטיול" last',()=>{
  const groups=groupEntries(costEntries(STATE),'day',{trip:TRIP,participants:PEOPLE});
  assert.deepEqual(groups.map(group=>group.label),['לפני הטיול','יום 2','יום 3','יום 4','יום 5','יום 7','יום 8','אחרי הטיול']);
  assert.deepEqual(groups[0].entries.map(entry=>entry.key),['expense:e4']);assert.deepEqual(groups[groups.length-1].entries.map(entry=>entry.key),['expense:e5']);
  const undated=groupEntries([{key:'x',source:'expense',amount:1,currency:'ILS',homeAmount:1,date:'',domain:'אחר',payerIds:[],forIds:null,label:''}],'day',{trip:TRIP,participants:PEOPLE});
  assert.equal(undated[0].label,'ללא תאריך');
});

test('sync and storage: expenses are a synced collection, currencies a trip field; a new trip gets defaults; the rules are untouched',()=>{
  assert(SYNCED_COLLECTIONS.some(([key,name])=>key==='expenses'&&name==='expenses'));
  assert(TRIP_NESTED_FIELDS.includes('currencies'));
  const fresh=normalizeOperationalState({trip:{id:'x'},items:[]});assert.deepEqual(fresh.expenses,[]);assert.deepEqual(fresh.trip.currencies,[]);
  const kept=normalizeOperationalState({trip:{id:'x',currencies:[{code:'THB',rate:0.1}]},expenses:[{id:'e'}],items:[]});assert.equal(kept.trip.currencies.length,1);assert.equal(kept.expenses.length,1);
  assert(/const EMPTY=\{[^}]*expenses:\[\]/.test(app),'EMPTY has expenses');
  assert(rules.includes('match /{subcollection}/{docId}')&&!/expenses|currenc/i.test(rules),'firestore.rules: no change');
  const reset=app.slice(app.indexOf('async function resetCurrentTrip'),app.indexOf('async function resetCurrentTrip')+3500);
  assert(reset.includes('currencies:[]'),'erasing a trip\'s data clears its currency settings (the expenses go with the collections)');
  assert(fs.readFileSync(new URL('../src/cloud-store.js',import.meta.url),'utf8').includes('for(const [,collectionName] of SYNCED_COLLECTIONS)'),'clearAllTripContent walks every synced collection, so it clears expenses');
});

test('participants: a payer or a covered participant counts as assigned (deactivate, never delete)',()=>{
  assert.equal(participantAssignments(STATE,'a').expenses,4);assert.equal(participantAssignments(STATE,'d').expenses,0);
  assert(participantAssignments(STATE,'a').total>=4);
  assert.equal(participantAssignments({participants:PEOPLE,expenses:[{paidBy:['d'],covers:[]}]},'d').total,1,'the payer alone');
  assert.equal(participantAssignments({participants:PEOPLE,expenses:[{paidBy:['a'],covers:['d']}]},'d').total,1,'the covered alone');
  assert.equal(participantAssignments({participants:PEOPLE},'d').total,0);
});

// ---- the screens, rendered from their real source with stubs for the app's helpers
const between=(from,to)=>{const start=app.indexOf(from),end=app.indexOf(to,start);assert(start>-1&&end>start,from);return app.slice(start,end)};
const fnSource=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);return app.slice(start,app.indexOf('\n}\n',start)+2)};
const SCREEN=[fnSource('participantCheckboxes'),fnSource('itemPickGroups'),between('// ==== Beta 0.9.5','function modal(){')].join('\n');
const sandbox=(overrides={})=>{
  const state={trip:TRIP,items:ITEMS,participants:PEOPLE,expenses:EXPENSES,modal:null,view:'expenses',...overrides};
  const context=vm.createContext({...model,state,ITEM_TYPES,ITEM_TYPE_PLURALS,pickerParticipants,sortItemsByStartAt,
    currentEmail:()=>overrides.email??'eyal@example.com',today:()=>'2026-12-09',uid:prefix=>prefix+'-1',
    esc:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char])),
    tabler:name=>`<svg data-i="${name}"></svg>`,typeIcon:type=>`[${type}]`,requiredLabel:text=>`${text} *`,fmt:value=>String(value).slice(0,10),
    emptyState:(icon,headline,line)=>`<div class="empty-state">${headline}|${line}</div>`,backRow:(route,cat,chip,title)=>`<div class="detail-top"><h2>${title}</h2></div>`,empty:()=>'EMPTY'});
  const api=vm.runInContext(SCREEN+';({expenseModal,expenseItemModal,currencyModal,currenciesSection,expensesView,newExpenseDraft,draftFromExpense,readExpenseForm,setMode:value=>{expenseGroupMode=value},open:value=>{expenseOpenKey=value}})',context);
  return {state,...api};
};

test('render, the form: field order, unlinked and linked, "אני" and the "נבחרים" pickers',()=>{
  const view=sandbox();
  view.state.modal={type:'expense',expenseId:null,draft:view.newExpenseDraft()};
  const html=view.expenseModal();
  const order=['name="amount"','name="currency"','קשר לפריט (אופציונלי)','name="domain"','name="date"','name="label"','name="paidScope"','name="coversScope"','id="expense-save"'].map(text=>html.indexOf(text));
  assert(order.every(position=>position>-1)&&order.every((position,index)=>index===0||position>order[index-1]),'amount and currency, the item link, domain, date, description, מי שילם, עבור מי, save');
  assert(html.includes('<option value="me" selected>אני</option>')&&html.includes('<option value="specific" >נבחרים</option>'),'a match: the payer defaults to "אני"');
  assert(html.includes('data-expense-picker="paidBy" hidden')&&html.includes('data-expense-picker="covers" hidden'),'the pickers are hidden until "נבחרים"');
  assert(html.includes('id="expense-save" >')||!html.includes('id="expense-save" disabled'),'save is enabled');
  assert(html.includes('+ בחירת פריט מהטיול')&&!html.includes('נקבע אוטומטית'),'unlinked: a picker button, a free domain');
  assert(html.includes('<option value="USD" selected>'),'the currency of the latest expense is the default (here USD)');
  assert(sandbox({expenses:[]}).newExpenseDraft().currency==='THB','with no expense yet: the first foreign currency of the trip');
  assert(html.includes('<option value="ILS" >₪</option>'));
  assert(!html.includes('data-action="expense-delete"')&&html.includes('<h2>הוצאה חדשה</h2>'));
  const linkedDraft={...view.state.modal.draft,linkedItemId:'h1',domain:'לינה',label:'מלון קו סמוי'};
  view.state.modal={type:'expense',expenseId:null,draft:linkedDraft};
  const linked=view.expenseModal();
  assert(linked.includes('<b>מלון קו סמוי</b>')&&linked.includes('data-action="expense-unlink"')&&!linked.includes('+ בחירת פריט מהטיול'),'linked: the item chip with a remove button');
  assert(/name="domain" disabled>[^]*<option selected>לינה<\/option>/.test(linked)&&linked.includes('נקבע אוטומטית מהפריט המקושר'),'the domain is the item\'s and locked');
  assert(linked.includes('value="מלון קו סמוי"'),'the description starts as the item\'s title (still editable)');
});

test('render, no match: no default payer, the picker open, save disabled until one is chosen; no participants at all',()=>{
  const view=sandbox({email:'nobody@example.com'});
  view.state.modal={type:'expense',expenseId:null,draft:view.newExpenseDraft()};
  const html=view.expenseModal();
  assert(!html.includes('value="me"')&&html.includes('<option value="specific" selected>נבחרים</option>'),'no "אני" option');
  assert(html.includes('data-expense-picker="paidBy" >')&&/name="paidBy"\s+value="a"/.test(html),'the payer picker is open');
  assert(html.includes('id="expense-save" disabled')&&html.includes('בחרו מי שילם'),'save is disabled and says why');
  view.state.modal={type:'expense',expenseId:null,draft:{...view.state.modal.draft,paidBy:['b']}};
  assert(!view.expenseModal().includes('id="expense-save" disabled'),'one payer chosen: save is enabled');
  const empty=sandbox({participants:[],email:'nobody@example.com'});empty.state.modal={type:'expense',expenseId:null,draft:empty.newExpenseDraft()};
  assert(empty.expenseModal().includes('הוסיפו משתתפים בהגדרות')&&empty.expenseModal().includes('id="expense-save" disabled'));
  const source=app.slice(app.indexOf('function syncExpenseForm'),app.indexOf('function expenseModal'));
  assert(source.includes("input[name=\"paidBy\"]:checked")&&source.includes("save.disabled=!ok")&&source.includes("picker.hidden=select.value!=='specific'"),'the form toggles the pickers and the save button live');
});

test('render, editing: filled in, titled for editing, with a delete; "נבחרים" is open when the payers or the covered are not the default',()=>{
  const view=sandbox();
  const expense=EXPENSES[2];
  view.state.modal={type:'expense',expenseId:expense.id,draft:view.draftFromExpense(expense)};
  const html=view.expenseModal();
  assert(html.includes('<h2>עריכת הוצאה</h2>')&&html.includes('value="200"')&&html.includes('<option value="THB" selected>THB</option>')&&html.includes('value="טוק־טוק"')&&html.includes('value="2026-12-03"'));
  assert(html.includes('data-action="expense-delete" data-id="e3">מחיקת ההוצאה</button>'),'the same delete pattern as a task');
  assert(html.includes('data-expense-picker="covers" >')&&/name="covers"\s+value="a"\s+checked/.test(html)&&/name="covers"\s+value="b"\s+checked/.test(html)&&!/name="covers"\s+value="c"\s+checked/.test(html),'עבור מי: נבחרים with the two covered ticked');
  assert(html.includes('<option value="me" selected>אני</option>'),'paid by me alone: "אני"');
  const draft=view.draftFromExpense(EXPENSES[1]);assert(draft.paidScope==='specific'&&draft.coversScope==='all'&&draft.linkedItemId==='h1');
});

test('the form keeps what was typed while the item picker is open, and the picker is the shared markup',()=>{
  const view=sandbox();
  view.state.modal={type:'expense',expenseId:null,draft:{...view.newExpenseDraft(),amount:'77',label:'בדיקה',linkedItemId:'act1'}};
  const picker=(view.state.modal={...view.state.modal,type:'expense-item'},view.expenseItemModal());
  assert(picker.includes('<legend>אטרקציות</legend>')&&picker.includes('<legend>מלונות</legend>')&&picker.includes('name="itemId"'),'a fieldset per item type');
  assert(/value="act1" {2}checked/.test(picker)||/value="act1"[^>]*checked/.test(picker),'the linked item is pre-checked');
  assert(picker.includes('<h2>קישור הוצאה לפריט</h2>')&&picker.includes('id="expense-item-form"')&&picker.includes('data-action="expense-pick-cancel"'));
  assert(!picker.includes('כבר מקושר'),'the document picker\'s "already linked" note does not apply here');
  assert(app.includes("state.modal={...state.modal,type:'expense-item',draft:readExpenseForm(form,state.modal.draft)}"),'the typed values are read into the draft BEFORE the picker opens');
  assert(app.includes("if(!draft.label.trim()||draft.label===draft.autoLabel){draft.label=item.title||'';draft.autoLabel=draft.label}"),'the label pre-fills from the item unless the person wrote their own');
  assert(!picker.includes('>חזרה<'),'no labelled "חזרה" button (the app\'s rule): the header icon returns');
  // the document picker still renders through the same helper
  const link=fn('sourceLinkModal');assert(link.includes('itemPickGroups(items,{disabledNote:item=>(item.sourceIds||[]).includes(source.id)?\'כבר מקושר\':\'\'})'),'"קישור מסמך לפריט" uses the shared picker');
});

test('render, the dashboard: the hero, the switcher, folded rows with a fill, expanding in place, entries that open the expense or the item',()=>{
  const view=sandbox();
  let html=view.expensesView();
  assert(html.includes('<h2>עלות הטיול</h2>')&&html.includes('<bdi dir="ltr">₪969</bdi>'),'the hero total');
  assert(html.includes('THB 1,750 · $40 · £30 · €45')||/₪650 · THB 1,750/.test(html),'the actual amounts in their own currencies');
  assert(html.includes('לא כולל 2 סכומים במטבע ללא שער'),'what has no rate is named, never guessed');
  assert(['תחום','משתתף','יום'].every(label=>html.includes(`>${label}</button>`))&&html.includes('data-mode="domain" aria-pressed="true"'));
  assert.equal((html.match(/class="exp-group/g)||[]).length,6,'six folded domain rows');assert(html.includes('class="exp-fill" style="width:100%"'));
  assert(!html.includes('class="exp-entries"'),'folded: no entries yet');
  view.open('פעילויות');html=view.expensesView();
  assert(html.includes('class="exp-group open"')&&html.includes('aria-expanded="true"'));
  assert(html.includes('data-route="detail" data-id="act1"')&&html.includes('data-route="detail" data-id="act2"'),'an item-sourced row opens the item page');
  assert(html.includes('≈ <bdi dir="ltr">₪120</bdi>')&&html.includes('ללא שער'),'THB shows its home value, EUR says "ללא שער"');
  view.open('לינה');html=view.expensesView();
  assert(html.includes('data-action="expense-edit" data-id="e2"')&&html.includes('מקושר לפריט')&&html.includes('שולם ע״י דנה'),'a freestanding row opens the form; a linked one says so and who paid');
  view.setMode('participant');view.open('all');html=view.expensesView();
  assert(html.includes('כולם (משותף)')&&html.includes('data-mode="participant" aria-pressed="true"')&&/<small class="muted">[^<]*אוכל/.test(html),'a participant row is flat, each entry tagged with its domain');
  view.setMode('participant');view.open('a');html=view.expensesView();assert(html.includes('משותף ל־2'));
  view.setMode('day');view.open('before');html=view.expensesView();assert(html.includes('לפני הטיול')&&html.includes('ויזה'));
  const none=sandbox({expenses:[],items:[]});assert(none.expensesView().includes('עוד לא נרשמו עלויות')&&none.expensesView().includes('₪0'),'no costs: an empty state, the hero at ₪0');
  assert(html.includes('data-action="expense-add"'));
});

test('render, the currency settings: the home currency fixed, one rate each, the delete blocked while an expense uses it, an add row',()=>{
  const view=sandbox();
  const html=view.currenciesSection();
  assert(html.includes('מטבע הבית — ₪')&&html.includes('קבוע'),'the home currency is listed and fixed');
  assert(html.includes('data-action="currency-rate" data-code="THB" value="0.1"')&&html.includes('data-action="currency-rate" data-code="USD" value="3.6"'),'an editable rate per currency');
  assert(/class="bin-btn blocked" type="button" disabled aria-disabled="true" aria-label="מחיקת THB אינה זמינה/.test(html)&&/class="bin-btn blocked"[^>]*aria-label="מחיקת USD/.test(html),'THB and USD are used by expenses: blocked bins with an explanation');
  const free=sandbox({expenses:[]});const freeHtml=free.currenciesSection();
  assert(freeHtml.includes('data-action="currency-delete" data-code="THB"')&&!freeHtml.includes('bin-btn blocked'),'unused: a working delete');
  assert(html.includes('data-action="currency-add"')&&html.includes('+ הוספת מטבע'));
  const modal=view.currencyModal();assert(modal.includes('<option value="GBP">GBP')&&!modal.includes('<option value="THB">'),'a currency already set is not offered again');
  assert(modal.includes('name="rate"')&&modal.includes('id="currency-form"'));
  assert(app.includes("else if(action==='currency-delete'){const code=button.dataset.code;if(!currencyUseCount(code,state.expenses)&&confirm("),'a used currency cannot be deleted even by a forged click');
});

test('wiring: the "+" tile, the form submit, edit and delete, the settings row open to every editor, the Trip Center tile, the route',()=>{
  assert(app.includes("const expenseChoice=`<button data-action=\"expense-add\">${tabler('coin')} הוצאה</button>`;")&&app.includes('${taskChoice}${expenseChoice}</div>${body}'),'a "הוצאה" tile next to "משימה"');
  assert(app.includes("else if(form.id==='expense-form'){")&&app.includes("state.expenses.push({id:uid('exp'),...built.expense})")&&app.includes('Object.assign(existing,built.expense)'),'create and edit');
  assert(app.includes("else if(action==='expense-delete'){if(confirm('למחוק את ההוצאה לצמיתות?'))"),'delete (the task form\'s pattern)');
  assert(fn('settingsHome').includes("settingsRow('מטבעות ושערי חליפין'")&&fn('settingsHome').indexOf("page:'participants'")<fn('settingsHome').indexOf("page:'currencies'"),'the row follows משתתפים');
  assert(!/isOwner\)trip\.push\(settingsRow\('מטבעות/.test(fn('settingsHome')),'not Owner-only');
  assert(app.includes("participants:participantsSection,currencies:currenciesSection,sharing:"),'its own settings page');
  assert(fn('center').includes("['expenses',tabler('coin'),'עלות הטיול',`<bdi dir=\"ltr\">${tripTotalText(state)}</bdi>`]"),'the Trip Center tile shows the running total');
  assert(app.includes('games:gamesView,game:gameView,expenses:expensesView,')&&app.includes("'locations','expenses'];"),'a view, under the Trip Center tab');
  assert(app.includes("if(state.modal.type==='expense')return expenseModal();if(state.modal.type==='expense-item')return expenseItemModal();if(state.modal.type==='currency')return currencyModal();"));
  assert(app.includes('data-route="${view}"')&&app.includes('data-route="center" data-cat="${key}"'),'the flights and hotels tiles of Trip Center keep their route (P94.1-P4 is on the timeline)');
  assert(css.includes('.participant-picker[hidden]{display:none}')&&css.includes('.exp-group.open{border-color:var(--ink);background:var(--teal-soft)}')&&css.includes('.exp-fill{position:absolute;inset-block:0;inset-inline-start:0;background:var(--accent-soft)}'),'tokens only: ink, teal-soft, accent-soft');
});

test('Transport\'s price: the same "פרטים נוספים" row as an Activity\'s "מחיר", and nothing else of an Activity\'s rows',()=>{
  const block=fn('additionalDetailsBlock');
  assert(block.includes("if(item.type!=='activity'&&item.type!=='car')return '';")&&block.includes("additionalDetails(item.details).filter(row=>item.type==='activity'||row.key==='price')"));
  const context=vm.createContext({});
  const rows=vm.runInContext(`${read('../src/ticket-card.js').replace(/export /g,'')};additionalDetails({amount:'350',currency:'THB',duration:'1h',meetingPoint:'Pier 4'})`,context);
  assert.deepEqual(JSON.parse(JSON.stringify(rows.filter(row=>row.key==='price').map(row=>[row.label,row.value]))),[['מחיר','350 THB']]);
  assert.equal(rows.filter(row=>row.key==='price'||false).length,1);
  assert(!read('../src/transport-import-adapter.js').includes('0.9.5'),'no Smart Import change');
});

test('the version is 0.9.5 and the suite is registered',()=>{
  assert.match(pkg.version,/^0\.9\.5/);
  assert(pkg.scripts.test.includes('node tests/beta-0-9-5.mjs')&&pkg.scripts.check.includes('node --check src/expenses.js'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.error(`FAIL: ${name}\n  ${String(error.message).split('\n').slice(0,10).join('\n  ')}`)}}
if(failed){console.error(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`All ${tests.length} Beta 0.9.5 tests passed`);
