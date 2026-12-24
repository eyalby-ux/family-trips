// Beta 0.9.5.5 -- Expense Tracking Phase 2: a price on every item type, an optional "מי שילם" on a price, and Smart Import reading the price from hotel, flight and insurance bookings.
// The model and the adapters are tested by behaviour, the forms and pages are RENDERED from their real source in a sandbox, plus pins for the wiring and the Smart Import function's schema and prompts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../src/expenses.js';
import * as receiptsModel from '../src/receipts.js';
import {HOME_CURRENCY,PRICED_ITEM_TYPES,balances,costEntries,currencyCodes,currencySymbol,formatAmount,personFigures,totalsOf} from '../src/expenses.js';
import {daysBetween,dayOf} from '../src/timeline-view.js';
import {additionalDetails} from '../src/ticket-card.js';
import {ITEM_TYPES,TRANSPORT_MODES,TYPE_FIELDS} from '../src/ingestion.js';
import {participantAssignments,pickerParticipants,sortItemsByStartAt} from '../src/operational-data.js';
import {isOnSiteOrPartialAmount,smartImportResultToSuggestion} from '../src/smart-import-adapter.js';
import {smartImportFlightResultToSuggestions} from '../src/flight-import-adapter.js';
import {smartImportInsuranceResultToSuggestion} from '../src/insurance-import-adapter.js';
import {smartImportTransportResultToSuggestion} from '../src/transport-import-adapter.js';
import {flightImportSchema,flightSystemPrompt,insuranceSystemPrompt,systemPrompt} from '../netlify/functions/_shared/smart-import-schema.mjs';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const between=(from,to)=>{const start=app.indexOf(from),end=app.indexOf(to,start);assert(start>-1&&end>start,from);return app.slice(start,end)};
const fnSource=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);return app.slice(start,app.indexOf('\n}\n',start)+2)};
const near=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-9,`${message||''} ${actual} !~ ${expected}`);
const plain=value=>JSON.parse(JSON.stringify(value));

const TRIP={id:'t',name:'תאילנד',startDate:'2027-02-08',endDate:'2027-02-17',currencies:[{code:'THB',rate:0.11},{code:'USD',rate:3.6}]};
const PEOPLE=[{id:'a',name:'אייל',active:true},{id:'b',name:'דנה',active:true},{id:'c',name:'נועה',active:true},{id:'d',name:'יוסי',active:true}];
const HOTEL={id:'h',type:'hotel',title:'מלון בנגקוק',startAt:'2027-02-08T15:00',endAt:'2027-02-12T11:00',details:{amount:'14,720',currency:'THB',paidBy:['b']}};
const FLIGHT={id:'f',type:'flight',title:'טיסה',startAt:'2027-02-08T08:00',details:{amount:'3,200',currency:'ILS'}};
const INSURANCE={id:'i',type:'insurance',title:'ביטוח נסיעות',schedule:'entire',details:{amount:'420',currency:'ILS',paidBy:['a']}};
const RESTAURANT={id:'r',type:'restaurant',title:'מסעדה',startAt:'2027-02-09T20:00',details:{amount:'96',currency:'USD',paidBy:['c','d']}};
const STATE={trip:TRIP,items:[HOTEL,FLIGHT,INSURANCE,RESTAURANT],participants:PEOPLE,expenses:[],transfers:[]};

// ---- the price on every type -----------------------------------------------------------------------------
test('a price on every type: PRICED_ITEM_TYPES, TYPE_FIELDS, and every priced item is an entry in its domain',()=>{
  assert.deepEqual(PRICED_ITEM_TYPES,['flight','hotel','car','activity','insurance','restaurant']);
  for(const type of ['flight','hotel','car','activity','insurance','restaurant'])assert(TYPE_FIELDS[type].includes('price'),`${type} has the price on its form`);
  for(const type of ['contact','shoppingPlace','link'])assert(!TYPE_FIELDS[type].includes('price'),`${type} has none`);
  const entries=costEntries(STATE),byItem=Object.fromEntries(entries.filter(entry=>entry.source==='item').map(entry=>[entry.itemId,entry]));
  assert.deepEqual(['h','f','i','r'].map(id=>byItem[id].domain),['לינה','טיסות','ביטוח','אוכל']);
  near(byItem.h.amount,14720);assert.equal(byItem.h.currency,'THB');near(totalsOf(entries).home,14720*0.11+3200+420+96*3.6,'the hero counts every price');
  assert.equal(costEntries({...STATE,items:[{...HOTEL,details:{}}]}).length,0,'no price, no entry');
});
const FORM_SCREEN=['participantCheckboxes','priceFromForm','withPrice','proposalFields'].map(fnSource).join('\n');
const formSandbox=(overrides={})=>{
  const context=vm.createContext({HOME_CURRENCY,currencyCodes,currencySymbol,TYPE_FIELDS,ITEM_TYPES,TRANSPORT_MODES,pickerParticipants,state:{trip:TRIP,participants:PEOPLE,...overrides},esc:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char])),requiredLabel:label=>label,participantAssignmentField:()=>''});
  return vm.runInContext(FORM_SCREEN+';({proposalFields,priceFromForm,withPrice})',context);
};
test('the price group (and "מי שילם") is on the add and edit forms of all six types and on the review form; a contact has none',()=>{
  const {proposalFields}=formSandbox();
  for(const type of ['flight','hotel','car','activity','insurance','restaurant']){
    const edit=proposalFields({type,title:'x',details:{amount:'50',currency:'USD',paidBy:['b']}},{alwaysWebsite:true,price:true});
    assert(/name="priceAmount"[^>]*value="50"/.test(edit)&&edit.includes('<legend>מחיר</legend>'),`${type}: the price group`);
    assert(edit.includes('<option value="USD" selected>')&&edit.includes('מי שילם')&&/name="priceBy"[^>]*value="b" checked/.test(edit)&&/name="priceBy"[^>]*value="a" >/.test(edit)||/name="priceBy"[^>]*value="a"\s*>/.test(edit),`${type}: the currency, and the payers with דנה ticked`);
    assert(!proposalFields({type,title:'x'},{alwaysWebsite:true}).includes('priceAmount'),`${type}: no price group when the form does not ask for it`);
  }
  assert(!proposalFields({type:'contact',title:'x'},{price:true}).includes('priceAmount'));
  assert(!formSandbox({participants:[]}).proposalFields({type:'hotel',title:'x'},{price:true}).includes('priceBy'),'no payer picker without participants');
  assert(app.includes("proposalFields(displayP,{price:true})"),'the Smart Import review screen shows the price for every type');
});
test('"מי שילם": read with the price, kept beside it, cleared with it; the review screen accepts an explicit zero',()=>{
  const {priceFromForm,withPrice}=formSandbox();
  const data=(values,paid=[])=>({get:key=>values[key]??null,has:key=>key in values,getAll:key=>key==='priceBy'?paid:[]});
  assert.deepEqual(plain(priceFromForm(data({priceAmount:'3,680',priceCurrency:'THB'},['b','b','c']))),{amount:'3680',currency:'THB',paidBy:['b','c']},'unique participant ids');
  assert.deepEqual(plain(withPrice({duration:'2h'},{amount:'50',currency:'USD',paidBy:['a']})),{duration:'2h',amount:'50',currency:'USD',paidBy:['a']});
  assert.deepEqual(plain(withPrice({amount:'50',currency:'USD',paidBy:['a'],duration:'2h'},{amount:'',currency:'',paidBy:[]})),{duration:'2h'},'clearing the price clears the payers');
  assert.deepEqual(plain(withPrice({paidBy:['a']},{amount:'9',currency:'ILS',paidBy:[]})),{amount:'9',currency:'ILS'},'no payer chosen: none kept');
  assert(priceFromForm(data({priceAmount:'0'})).error&&priceFromForm(data({priceAmount:'abc'})).error,'a typed price must be above zero');
  assert.equal(plain(priceFromForm(data({priceAmount:'0',priceCurrency:'EUR'}),{allowZero:true})).amount,'0','an explicit 0 read from a document is valid on the review screen');
  assert(app.includes("const priceIn=data.has('priceAmount')?priceFromForm(data,{allowZero:true}):null;")&&app.includes("details:withPrice(before.details,priceIn)")&&app.includes("const reviewedPrice=data.has('priceAmount')?priceFromForm(data,{allowZero:true}):null;if(reviewedPrice?.error){notify(reviewedPrice.error);return}"),'the review form saves the edited price (and refuses a bad one before anything changes)');
  assert(app.includes("paidBy:current.getAll('priceBy').map(String)")&&app.includes("price:form.id==='edit-item-form'||form.id==='manual-form'||form.id==='suggestion-form'"),'a type switch keeps the payers');
});
test('"מי שילם" on an item price: with a payer it counts in שולם, the משתתף view and the balances like an expense; without one it stays under "ללא משלם"',()=>{
  const entries=costEntries(STATE),by=Object.fromEntries(entries.filter(entry=>entry.source==='item').map(entry=>[entry.itemId,entry]));
  assert.deepEqual([by.h.payerIds,by.f.payerIds,by.i.payerIds,by.r.payerIds],[['b'],[],['a'],['c','d']]);
  const {people,noPayer}=personFigures(entries,PEOPLE),row=Object.fromEntries(people.map(person=>[person.id,person]));
  near(row.b.paid,14720*0.11,'the hotel, paid by דנה alone');near(row.a.paid,420);near(row.c.paid,96*3.6/2);near(row.d.paid,96*3.6/2,'equal shares among payers');
  assert.deepEqual(noPayer.entries.map(entry=>entry.itemId),['f'],'the flight has no payer: ללא משלם');near(noPayer.total,3200);
  near(people.reduce((total,person)=>total+person.paid,0)+noPayer.total,totalsOf(entries).home,'the payers plus ללא משלם add up to the total');
  const result=balances(entries,[],PEOPLE,TRIP),rows=Object.fromEntries(result.people.map(person=>[person.id,person]));
  near(rows.b.paid,14720*0.11);near(rows.b.share,(14720*0.11+420+96*3.6)/4,'the covered share: the item for everyone, in equal shares');
  near(result.people.reduce((total,person)=>total+person.exact,0),0,'balances add up to zero');
  assert.equal(rows.a.leftOut.length,1,'only the flight (no payer) is left out of the balances');assert.equal(rows.a.leftOut[0].entry.itemId,'f');
  const scoped=costEntries({...STATE,items:[{...HOTEL,participantScope:'specific',participantIds:['a','b']}]}).find(entry=>entry.source==='item');assert.deepEqual(scoped.forIds,['a','b'],'the item\'s own people are who it is for');
  // a participant named only as the payer of an item price cannot be deleted
  assert.equal(participantAssignments({...STATE,expenses:[]},'c').expenses,1);assert.equal(participantAssignments({...STATE,expenses:[]},'c').total,1);assert.equal(participantAssignments({...STATE,expenses:[]},'d').total,1);
  assert.equal(participantAssignments({...STATE,expenses:[],items:[FLIGHT]},'a').total,0,'a price with no payer names nobody');
});

// ---- the hotel's nightly line, and the person page --------------------------------------------------------------
const DETAILS_SCREEN=fnSource('additionalDetailsBlock');
const detailsSandbox=(item,overrides={})=>{
  const state={trip:TRIP,items:[item],participants:PEOPLE,expenses:[],transfers:[],...overrides};
  const context=vm.createContext({state,costEntries,additionalDetails,daysBetween,dayOf,formatAmount,esc:value=>String(value??''),tabler:name=>`<i data-i="${name}"></i>`,mapsUrl:value=>value,extraOpenFor:item.id,participantName:id=>PEOPLE.find(person=>person.id===id)?.name||''});
  return vm.runInContext(DETAILS_SCREEN+';additionalDetailsBlock',context)(item);
};
test('render, the item page: every type shows its price row; a hotel adds "≈ … ללילה" from the nights; who paid is listed',()=>{
  const hotel=detailsSandbox(HOTEL);
  assert(hotel.includes('<dt>מחיר</dt>')&&hotel.includes('<bdi>14,720 THB</bdi>'),'the price row shows the stored text');
  assert(hotel.includes('<bdi dir="ltr">≈ THB 3,680 ללילה</bdi>'),'14,720 over four nights');
  assert(hotel.includes('<dt>שולם ע״י</dt>')&&hotel.includes('דנה'),'the payer is listed');
  assert(!detailsSandbox({...HOTEL,endAt:'2027-02-09T11:00'}).includes('ללילה'),'one night: no nightly line');assert(!detailsSandbox({...HOTEL,endAt:''}).includes('ללילה'),'no check-out: none');
  assert(!detailsSandbox({...HOTEL,details:{}}).includes('מחיר'),'no price, no row');
  for(const item of [FLIGHT,INSURANCE,RESTAURANT]){const html=detailsSandbox(item);assert(html.includes('<dt>מחיר</dt>')&&!html.includes('ללילה'),`${item.type}: the price row, no nightly line`)}
  assert(detailsSandbox(FLIGHT).includes('פרט אחד')&&!detailsSandbox(FLIGHT).includes('שולם ע״י'),'a price with no payer: one row');
  assert(detailsSandbox({id:'c1',type:'car',title:'רכבת',details:{amount:'79.9',currency:'USD',duration:'2h'}}).includes('פרט אחד'),'Transport still shows only its price');
  assert(detailsSandbox({id:'a1',type:'activity',title:'שייט',details:{amount:'90',currency:'USD',duration:'2h'}}).includes('2 פרטים'),'an Activity still shows its other rows');
});
const SCREEN=[fnSource('participantCheckboxes'),fnSource('itemPickGroups'),between('// ==== Beta 0.9.5','function modal(){')].join('\n');
const screenSandbox=(overrides={})=>{
  const state={...STATE,modal:null,view:'expenses',...overrides};
  const context=vm.createContext({...model,...receiptsModel,state,ITEM_TYPES,pickerParticipants,sortItemsByStartAt,currentEmail:()=>'a@x.il',today:()=>'2027-02-12',uid:prefix=>prefix+'-1',
    esc:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char])),tabler:name=>`<svg class="ti" data-i="${name}"></svg>`,typeIcon:type=>`[${type}]`,requiredLabel:text=>text,fmt:value=>String(value).slice(0,10),
    emptyState:()=>'',backRow:(route,cat,chip,title)=>`<div class="detail-top"><h2>${title}</h2></div>`,empty:()=>'EMPTY'});
  return {state,...vm.runInContext(SCREEN+';({expensesView,expensePersonView,itemCostsCard,setMode:value=>{expenseGroupMode=value},setPerson:value=>{expensePersonId=value}})',context)};
};
test('render, the person page: an item price with a payer lists under "שולם" with the other entries, tagged "מחיר הפריט", opening the item; the item card shows it',()=>{
  const screen=screenSandbox();screen.setPerson('b');const html=screen.expensePersonView();
  const paid=html.slice(html.indexOf('<h3>שולם</h3>'),html.indexOf('<h3>עבור</h3>'));
  assert(paid.includes('מלון בנגקוק')&&paid.includes('data-route="detail" data-id="h"')&&paid.includes('מחיר הפריט')&&paid.includes('≈ ₪1,619.2')&&paid.includes('THB 14,720'),'under שולם, opening the item, the price in its own currency');
  screen.setPerson('none');const none=screen.expensePersonView();assert(none.includes('data-id="f"')&&!none.includes('data-id="h"'),'"ללא משלם" lists only the unpaid price (the flight)');
  screen.setMode('participant');const main=screen.expensesView();assert(main.includes('שולם <bdi dir="ltr">₪1,619.2</bdi>'),'the משתתף view counts it in דנה\'s שולם');
  const card=screen.itemCostsCard(HOTEL);assert(card.includes('מחיר הפריט')&&card.includes('THB 14,720')&&!card.includes('סה״כ לפריט'),'the item card: the price, no total without a linked expense (C18)');
  const both=screenSandbox({expenses:[{id:'e1',amount:500,currency:'THB',domain:'לינה',linkedItemId:'h',date:'2027-02-08',label:'מס עירוני',paidBy:['b'],covers:['a','b','c','d']}]}).itemCostsCard(HOTEL);assert(both.includes('THB 14,720')&&both.includes('מס עירוני')&&both.includes('סה״כ לפריט')&&both.includes('THB 15,220'),'a hotel price plus a linked expense: both shown, the total per currency');
});

// ---- Smart Import --------------------------------------------------------------------------------------------------
const source={id:'s1',fingerprint:'f'};
const field=(key,value,certainty='exact')=>({key,label:key,rawValue:value,normalizedValue:value,evidence:'e',certainty});
const hotelResult=fields=>({draft:{acquisitionState:'acquired',proposalState:'proposed',itemType:'hotel',meaningfulTitle:'Bangkok Riverside',propertyName:'Bangkok Riverside',fields,importantNotes:[],unresolved:[],explicitlyAbsent:[],warnings:[]},attemptId:'a',usage:{},estimatedVariableCostUsd:0,latencyMs:1});
const base=[field('check_in_date','2027-02-08'),field('check_out_date','2027-02-12'),field('confirmation_number','BK123')];
test('Smart Import, hotel: the booking total and currency go to details.amount / details.currency and stay out of the notes; no price leaves both empty',()=>{
  const priced=smartImportResultToSuggestion(hotelResult([...base,field('amount','14720.00'),field('currency','THB'),field('breakfast','Included')]),source).proposed;
  assert.equal(priced.details.amount,'14720.00');assert.equal(priced.details.currency,'THB');assert(!/14720|THB/.test(priced.notes),'not repeated in the notes');assert(priced.notes.includes('Included'),'other fields still go to the notes');
  const alias=smartImportResultToSuggestion(hotelResult([...base,field('total_price','9,800'),field('currency','USD')]),source).proposed;assert.equal(alias.details.amount,'9,800');assert.equal(alias.details.currency,'USD');
  const free=smartImportResultToSuggestion(hotelResult(base),source).proposed;assert.equal(free.details.amount,'');assert.equal(free.details.currency,'');
  assert.equal(smartImportResultToSuggestion(hotelResult([...base,field('amount','0')]),source).proposed.details.amount,'0','an explicit zero is kept as typed');
});
const segment=extra=>({status:'confirmed',flightNumber:'LY084',operatingCarrier:'EL AL',marketingCarrier:'EL AL',departureAirportCode:'TLV',departureAirportName:'Tel Aviv',arrivalAirportCode:'BKK',arrivalAirportName:'Bangkok',departureDate:'2027-01-26',departureTime:'22:45',arrivalDate:'2027-01-27',arrivalTime:'16:00',...extra});
const flightResult=draft=>({attemptId:'a',usage:{},estimatedVariableCostUsd:0,latencyMs:1,draft:{acquisitionState:'acquired',bookingReference:'ABC123',amount:'',currency:'',passengers:[],segments:[segment()],unresolved:[],explicitlyAbsent:[],warnings:[],...draft}});
test('Smart Import, flight: the booking total goes to details on the FIRST segment only (never once per leg); no price leaves both empty',()=>{
  const two=smartImportFlightResultToSuggestions(flightResult({amount:'3,200.00',currency:'ILS',segments:[segment(),segment({flightNumber:'LY085',departureDate:'2027-02-05',arrivalDate:'2027-02-05',departureAirportCode:'BKK',arrivalAirportCode:'TLV'})]}),source);
  assert.equal(two.length,2);assert.equal(two[0].proposed.details.amount,'3,200.00');assert.equal(two[0].proposed.details.currency,'ILS');assert.equal(two[1].proposed.details.amount,'','the second leg carries none');assert.equal(two[1].proposed.details.currency,'');
  const none=smartImportFlightResultToSuggestions(flightResult({}),source);assert.equal(none[0].proposed.details.amount,'');assert.equal(none[0].proposed.details.currency,'');
  const old=smartImportFlightResultToSuggestions({...flightResult({}),draft:{...flightResult({}).draft,amount:undefined,currency:undefined}},source);assert.equal(old[0].proposed.details.amount,'','a response without the new keys is fine');
});
const insuranceResult=fields=>({attemptId:'a',usage:{},estimatedVariableCostUsd:0,latencyMs:1,draft:{acquisitionState:'acquired',proposalState:'proposed',insuredPersons:[],fields,importantNotes:[],unresolved:[],explicitlyAbsent:[],warnings:[]}});
test('Smart Import, insurance: the premium goes to the price, sum_insured is never the price; no premium leaves both empty',()=>{
  const policy=[field('provider','Harel'),field('policy_number','P-77'),field('start_date','2027-02-08'),field('end_date','2027-02-17')];
  const priced=smartImportInsuranceResultToSuggestion(insuranceResult([...policy,field('sum_insured','USD 500,000'),field('amount','420'),field('currency','ILS')]),source).proposed;
  assert.equal(priced.details.amount,'420','the premium');assert.equal(priced.details.currency,'ILS');assert(!/500,000/.test(String(priced.details.amount)),'the coverage amount is not the price');
  const coverageOnly=smartImportInsuranceResultToSuggestion(insuranceResult([...policy,field('sum_insured','USD 500,000')]),source).proposed;assert.equal(coverageOnly.details.amount,'','sum_insured alone gives no price');assert.equal(coverageOnly.details.currency,'');
  assert(coverageOnly.details.smartImportFields.some(entry=>entry.key==='sum_insured'),'it stays among the extracted fields, as before');
  const alias=smartImportInsuranceResultToSuggestion(insuranceResult([...policy,field('premium','88.5'),field('currency','EUR')]),source).proposed;assert.equal(alias.details.amount,'88.5');
});
test('Smart Import: Activity and Transport keep mapping their price; the function\'s schema and prompts ask for it exactly-or-empty on hotel, flight and insurance',()=>{
  const transport=smartImportTransportResultToSuggestion({draft:{transportMode:'rail',proposalState:'proposed',fields:[field('provider','DB'),field('amount','79.90'),field('currency','EUR')],importantNotes:[],warnings:[],unresolved:[]},attemptId:'a',usage:{},estimatedVariableCostUsd:0,latencyMs:1},source).proposed;
  assert.equal(transport.details.amount,'79.90');assert.equal(transport.details.currency,'EUR');
  assert(flightImportSchema.properties.amount&&flightImportSchema.properties.currency&&flightImportSchema.required.includes('amount')&&flightImportSchema.required.includes('currency'),'the flight schema asks for the booking total and its currency (both required, empty when none)');
  assert(flightSystemPrompt.includes('Price (0.9.5.5)')&&flightSystemPrompt.includes('all passengers together')&&flightSystemPrompt.includes('explicit price of zero'),'the flight prompt');
  assert(systemPrompt.includes('Price (0.9.5.5)')&&systemPrompt.includes('the TOTAL for the whole stay')&&systemPrompt.includes('never a per-night rate')&&systemPrompt.includes('key amount')&&systemPrompt.includes('key currency'),'the hotel prompt: the stay total, never a night rate');
  assert(insuranceSystemPrompt.includes('amount (the premium')&&insuranceSystemPrompt.includes('never sum_insured')&&insuranceSystemPrompt.includes('Price (0.9.5.5)')&&insuranceSystemPrompt.includes('must never be reported as the price'),'the insurance prompt: the premium, never the coverage amount');
  const function_=read('../netlify/functions/smart-import.mjs');assert(function_.includes('flightImportSchema')&&function_.includes('hotelImportSchema')&&function_.includes('insuranceImportSchema'),'the function serves these schemas, so the same deploy carries the change');
});
test('the quick-access tiles of Today are separated from their heading by the same gap as from each other',()=>{
  const css=read('../src/styles.css'),v4=read('../src/v4.css');
  assert(v4.includes('.quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}'),'the tiles are .65rem apart, in both directions');
  assert(css.includes('.quick-head+.quick-grid{margin-top:.65rem}'),'and .65rem below the heading row');
});
test('QA finding (a real Chatrium voucher): an amount payable directly at the hotel is never the booking price; real totals and the prompt rule are kept',()=>{
  // what the voucher shows: "Booked and Payable by Island Haven Co., Ltd." (an agency voucher, no total) and one amount: "3rd child payment directly at the hotel 1,000 THB for Bed and breakfast"
  const voucher=[field('check_in_date','2027-01-23'),field('check_out_date','2027-01-26'),field('confirmation_number','559506702'),
    {...field('amount','1,000'),label:'3rd child payment',evidence:'3rd child payment directly at the hotel 1,000 THB for Bed and breakfast'},field('currency','THB')];
  const read=smartImportResultToSuggestion(hotelResult(voucher),source).proposed;
  assert.equal(read.details.amount,'','the child fee is not the price');assert.equal(read.details.currency,'','and the currency goes with it');
  assert(/3rd child payment/.test(read.notes)&&/1,000/.test(read.notes),'it is kept as a note, as any other unmapped field');
  assert(smartImportResultToSuggestion(hotelResult(voucher.map(entry=>entry.key==='amount'?{...entry,label:'Payable at hotel',evidence:'1,000 THB'}:entry)),source).proposed.details.amount==='','a label alone is enough');
  assert.equal(smartImportResultToSuggestion(hotelResult([...base,{...field('amount','4,906'),evidence:'Rate per night 4,906 THB'},field('currency','THB')]),source).proposed.details.amount,'','a per-night rate is not the total');
  assert.equal(smartImportResultToSuggestion(hotelResult([...base,{...field('amount','City tax 150'),evidence:'City tax payable on arrival'},field('currency','THB')]),source).proposed.details.amount,'');
  assert.equal(smartImportResultToSuggestion(hotelResult([...base,{...field('amount','3,000'),evidence:'Deposit 3,000 THB'},field('currency','THB')]),source).proposed.details.amount,'','a deposit is not the total');
  // a real total still reads, including one that mentions a deposit or taxes
  for(const evidence of ['Total price: 14,720.00 THB (taxes included)','Grand total 14,720 THB, including deposit paid','סה"כ לתשלום 14,720 THB']){
    const priced=smartImportResultToSuggestion(hotelResult([...base,{...field('amount','14720'),evidence},field('currency','THB')]),source).proposed;
    assert.equal(priced.details.amount,'14720',evidence);assert.equal(priced.details.currency,'THB');
  }
  assert(!isOnSiteOrPartialAmount({label:'Total amount',evidence:'Total price for 3 nights incl. taxes'})&&isOnSiteOrPartialAmount({label:'Extra bed',rawValue:'500'})&&isOnSiteOrPartialAmount({evidence:'ישירות במלון 1,000'}),'the classifier');
  for(const phrase of ['directly at the hotel','3rd child payment','city or tourism tax','"booked and payable by"','usually shows NO price at all','payable_at_hotel'])assert(systemPrompt.includes(phrase),'the hotel prompt says: '+phrase);
});
test('the version is 0.9.5.5 and the suite is registered; no rules change',()=>{
  assert.match(pkg.version,/^(0.9.5.5|0.9.6|0.9.7|0.9.8|0.9.9|1.[012345])/);assert(pkg.scripts.test.includes('node tests/beta-0-9-5-5.mjs'));
  assert(!read('../firestore.rules').includes('paidBy')&&!read('../storage.rules').includes('price'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.5.5 tests passed (${tests.length}).`);
