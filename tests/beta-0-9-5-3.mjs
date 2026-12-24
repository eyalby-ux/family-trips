// Beta 0.9.5.3 -- QA round 3 corrections: C15 the packing add button on the left, C16 no month view, C17 no empty weeks before or after the trip, C18 "סה״כ לפריט" with any linked expense.
// Pure logic by behaviour, screens RENDERED from their real source, plus source and CSS pins. Display only: no data, rules or schema change.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../src/expenses.js';
import * as receiptsModel from '../src/receipts.js';
import * as view from '../src/timeline-view.js';
import {TRIP_GRID_MAX_ROWS,calendarRows,monthWeeks,swipeCursor,tripWeekRows} from '../src/timeline-view.js';
import {availableTimelineModes} from '../src/operational-data.js';
import {ITEM_TYPES,ITEM_TYPE_PLURALS} from '../src/ingestion.js';
import {pickerParticipants,sortItemsByStartAt} from '../src/operational-data.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const between=(from,to)=>{const start=app.indexOf(from),end=app.indexOf(to,start);assert(start>-1&&end>start,from);return app.slice(start,end)};
const fnSource=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);return app.slice(start,app.indexOf('\n}\n',start)+2)};

// ---- C15 ----------------------------------------------------------------------------------------
test('C15: the packing list\'s add button is pushed to the end (left, in RTL) by a rule scoped to the packing page; the other .add-dashed buttons keep their place',()=>{
  assert(css.includes('.packing-card .add-dashed{align-self:flex-end;display:block;width:fit-content;margin-inline-start:auto}'),'the scoped rule: the packing list is a block, so the button is a fit-content block pushed to the end (the left) by an auto start margin');
  assert(/\.add-dashed\{align-self:flex-start;/.test(css),'the base rule, and so every other use, is untouched');
  const packing=app.slice(app.indexOf('function packingView('),app.indexOf('\n',app.indexOf('function packingView(')));
  assert(packing.includes('class="card packing-card"')&&packing.includes('<button class="add-dashed" data-action="pack-add" data-list="${list.id}">+ הוספת פריט</button>'),'the same label and action, inside the packing card');
  assert(packing.includes('<h2>אריזה</h2><button class="btn ghost small-btn" data-action="add-list">'),'the "+ קטגוריה" button of the page head is unchanged');
  const others=app.split('\n').filter(line=>line.includes('class="add-dashed"')&&!line.includes('function packingView('));
  assert(others.length===1&&others[0].includes('data-action="currency-add"')&&!others[0].includes('packing-card'),'the only other .add-dashed (the currency page) is outside the packing card');
});

// ---- C16 ----------------------------------------------------------------------------------------
const trip=days=>({startDate:'2027-01-10',endDate:new Date(Date.UTC(2027,0,10+days-1)).toISOString().slice(0,10)});
test('C16: the modes are טיול · שבוע · יום (טיול · יום up to 7 days) and never month, for 7, 8, 31, 32 and 45 days',()=>{
  assert.deepEqual(availableTimelineModes(trip(7)),['all','day']);
  for(const days of [8,31,32,45])assert.deepEqual(availableTimelineModes(trip(days)),['all','day','week'],days+' days');
  for(const days of [1,7,8,31,32,45,120])assert(!availableTimelineModes(trip(days)).includes('month'),days+' days');
  assert(app.includes("const TL_MODES=[['all','טיול'],['week','שבוע'],['day','יום']];")&&!/TL_SHIFT_LABEL=\{[^}]*month/.test(app),'the control and the arrow labels have no month');
  assert(!app.includes("timelineMode==='month'")&&!app.includes("mode==='month'")&&!read('../src/timeline-view.js').includes("mode==='month'")&&!read('../src/operational-data.js').includes("mode==='month'"),'no month branch is left in the render, the swipe, the legend or the helpers');
});
const NOW='2027-01-12T11:50:00';
const render=(mode,cursor,items,tripValue)=>{
  const state={trip:{name:'תאילנד',...tripValue},items,timelineMode:mode,timelineCursor:cursor,modal:null};
  const context=vm.createContext({...view,availableTimelineModes,state,Date:class extends Date{constructor(...args){args.length?super(...args):super(NOW)}},
    today:()=>'2027-01-12',tabler:name=>'<svg class="ti" data-i="'+name+'"></svg>',esc:value=>String(value),empty:()=>'EMPTY',emptyState:(icon,headline)=>'<div class="empty-state">'+headline+'</div>',
    itemRow:entry=>'<button class="row" data-id="'+entry.id+'"></button>',relativeTimeLabel:()=>'בעוד 40 דק׳',mapsUrl:value=>value?'https://maps/'+value:''});
  const source=app.slice(app.indexOf('const TL_MODES='),app.indexOf('// Beta 0.8 Phase 3.1 (P3-F13)'));
  return vm.runInContext(source+';timeline()',context);
};
test('C16, render: a saved or in-memory "month" falls back to the trip view; a long trip still pages by month there, with the arrows and the stays strip',()=>{
  const long=trip(45),html=render('month','2027-01-12',[],long);
  assert(html.includes('data-mode="all"')&&!html.includes('data-mode="month"'),'the month mode renders as the trip view');
  const control=html.match(/data-action="timeline-mode" data-mode="(\w+)"/g).map(part=>part.split('"')[3]);assert.deepEqual(control,['all','week','day'],'the mode control');
  assert(!html.includes('>חודש<'),'no "חודש" button');
  assert(html.includes('class="tl-cal-head"')&&html.includes('data-dir="-1"')&&html.includes('data-dir="1"')&&html.includes('ינואר 2027'),'paged by calendar month, with arrows');
  assert.equal(swipeCursor('all','2027-01-12',long,1),'2027-02-01','the swipe still pages the trip view by month');assert.equal(swipeCursor('month','2027-01-12',long,1),null,'and has no month mode');
  const short=render('month','2027-01-12',[],trip(7));assert.deepEqual(short.match(/data-action="timeline-mode" data-mode="(\w+)"/g).map(part=>part.split('"')[3]),['all','day'],'a 7-day trip: טיול and יום only');
});

// ---- C17 ----------------------------------------------------------------------------------------
const item=(id,date)=>({id,type:'activity',title:id,schedule:'single',startAt:date+'T10:00'});
const keys=rows=>rows.map(row=>row.filter(Boolean));
test('C17: on a long trip, the first page starts at the trip\'s first row and the last page ends with the row of its last day (the 45-day QA trip)',()=>{
  const long=trip(45),jan=calendarRows('all',long,'2027-01-10'),feb=calendarRows('all',long,'2027-02-10');
  assert.equal(jan.paged,true);assert.equal(jan.rows.length,4,'1–9 January go: two rows');
  assert.equal(jan.rows[0][0],'2027-01-10','the page starts with the row of Sunday 10 Jan, directly under א׳');assert.equal(jan.rows[3].filter(Boolean)[0],'2027-01-31');
  assert.equal(feb.rows.length,4,'28 February goes');assert.equal(feb.rows[feb.rows.length-1].filter(Boolean).at(-1),'2027-02-27','the last row is 21–27 Feb, the row of Tuesday 23 Feb');
  assert(feb.rows[feb.rows.length-1].includes('2027-02-23')&&!keys(feb.rows).flat().includes('2027-02-28'));
  assert.equal(feb.rows[0][0],null,'a row that holds trip days keeps its blank cells: 1 Feb is a Monday, under ב׳');assert.equal(feb.rows[0][1],'2027-02-01');
});
test('C17: a row with a trip day keeps its blank cells (the weekday columns never shift); a trip starting on a Wednesday keeps that day under ד׳',()=>{
  const wed={startDate:'2027-01-13',endDate:'2027-03-05'},jan=calendarRows('all',wed,'2027-01-13');
  assert.equal(jan.rows[0].indexOf('2027-01-13'),3,'13 Jan is a Wednesday: the fourth column');assert.deepEqual(jan.rows[0].slice(0,3),['2027-01-10','2027-01-11','2027-01-12'],'its row keeps the days before it (they render blank outside the trip)');
  const mar=calendarRows('all',wed,'2027-03-05');assert.equal(mar.rows[mar.rows.length-1].indexOf('2027-03-05'),5,'a Friday end keeps its row, with the Saturday cell');
  const sat={startDate:'2027-01-02',endDate:'2027-02-20'};assert.equal(calendarRows('all',sat,'2027-01-02').rows[0].indexOf('2027-01-02'),6,'a Saturday start: its row stays');
});
test('C17: a dated entry before or after the trip keeps its row (and the rows between); the other pages and a short trip are unchanged',()=>{
  const long=trip(45);
  const before=calendarRows('all',long,'2027-01-10',[item('visa','2027-01-05')]);assert.equal(before.rows[0][0],'2027-01-03','5 Jan: its row (3–9 Jan) stays; the 1–2 Jan row still goes');assert.equal(before.rows.length,5);
  const early=calendarRows('all',long,'2027-01-10',[item('passport','2027-01-01')]);assert.equal(early.rows.length,6,'1 Jan: every row from it on stays');
  const after=calendarRows('all',long,'2027-02-10',[item('refund','2027-02-28')]);assert.equal(after.rows.length,5,'28 Feb has an entry: its row stays');
  assert.deepEqual(calendarRows('all',long,'2027-01-10',[item('x','2027-01-20')]).rows.length,4,'an entry inside the trip changes nothing');
  // a page in the middle of the trip is the whole month, as before
  const mid={startDate:'2026-11-20',endDate:'2027-02-10'};assert.deepEqual(calendarRows('all',mid,'2026-12-20').rows,monthWeeks(2026,11),'December of a trip that spans it: untouched');
  const shortTrip={startDate:'2026-12-14',endDate:'2026-12-27'},result=calendarRows('all',shortTrip,'2026-12-14');
  assert.equal(result.paged,false);assert.deepEqual(result.rows,tripWeekRows(shortTrip),'a trip of at most four weeks is unchanged');assert(result.rows.length<=TRIP_GRID_MAX_ROWS);
});
test('C17, render: the 45-day trip\'s January page starts on 10 Jan and its February page ends with 23 Feb\'s row; nothing renders for 1–9 Jan or 28 Feb',()=>{
  const long=trip(45),jan=render('all','2027-01-10',[],long),feb=render('all','2027-02-10',[],long);
  assert.equal((jan.match(/class="tl-week"/g)||[]).length,4);assert.equal((feb.match(/class="tl-week"/g)||[]).length,4);
  assert(!jan.includes('data-date="2027-01-09"')&&jan.includes('data-date="2027-01-10"'));assert(feb.includes('data-date="2027-02-23"')&&!feb.includes('data-date="2027-02-28"'));
  assert(jan.includes('ינואר 2027')&&feb.includes('פברואר 2027'),'the month title and arrows do not change');
});

// ---- C18 ----------------------------------------------------------------------------------------
const SCREEN=[fnSource('participantCheckboxes'),fnSource('itemPickGroups'),between('// ==== Beta 0.9.5','function modal(){')].join('\n');
const sandbox=(overrides={})=>{
  const state={trip:{id:'t',startDate:'2027-02-08',endDate:'2027-02-17',currencies:[{code:'THB',rate:0.1487}]},items:[],participants:[{id:'a',name:'אייל',active:true},{id:'b',name:'דנה',active:true}],expenses:[],transfers:[],modal:null,view:'detail',...overrides};
  const context=vm.createContext({...model,...receiptsModel,state,ITEM_TYPES,ITEM_TYPE_PLURALS,pickerParticipants,sortItemsByStartAt,currentEmail:()=>'a@x.il',today:()=>'2027-02-10',uid:prefix=>prefix+'-1',
    esc:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char])),
    tabler:name=>`<svg data-i="${name}"></svg>`,typeIcon:type=>`[${type}]`,requiredLabel:text=>`${text} *`,fmt:value=>String(value).slice(0,10),
    emptyState:()=>'',backRow:()=>'',empty:()=>'EMPTY'});
  return {state,...vm.runInContext(SCREEN+';({itemCostsCard})',context)};
};
const expense=(id,item,amount,currency='ILS')=>({id,amount,currency,domain:'אוכל',linkedItemId:item,date:'2027-02-10',label:'הוצאה '+id,paidBy:['a'],covers:['a','b']});
test('C18: "סה״כ לפריט" shows with at least one linked expense, with or without a price; a price alone shows no repeated total',()=>{
  const restaurant={id:'r',type:'restaurant',title:'מסעדה',startAt:'2027-02-09T20:00'},activity={id:'x',type:'activity',title:'שייט',startAt:'2027-02-10T09:00',details:{amount:'90',currency:'THB'}};
  const oneLink=sandbox({items:[restaurant],expenses:[expense('e1','r',120)]}).itemCostsCard(restaurant);
  assert(oneLink.includes('סה״כ לפריט')&&oneLink.includes('₪120')&&!oneLink.includes('מחיר הפריט'),'one linked expense, no price: the total');
  const priceOnly=sandbox({items:[activity]}).itemCostsCard(activity);
  assert(priceOnly.includes('מחיר הפריט')&&!priceOnly.includes('סה״כ לפריט')&&!priceOnly.includes('הוצאות מקושרות'),'a price and no link: the price row only');
  const both=sandbox({items:[activity],expenses:[expense('e2','x',30,'THB')]}).itemCostsCard(activity);
  assert(both.includes('סה״כ לפריט')&&both.includes('THB 120'),'a price and one link: the total (THB 90 + 30)');
  const mixed=sandbox({items:[restaurant],expenses:[expense('e3','r',100),expense('e4','r',20,'THB')]}).itemCostsCard(restaurant);
  assert(mixed.includes('₪100 · THB 20')||mixed.includes('THB 20 · ₪100'),'per currency, as before');
  const none=sandbox({items:[restaurant]}).itemCostsCard(restaurant);assert(!none.includes('סה״כ')&&!none.includes('מחיר הפריט')&&none.includes('expense-add-for-item'),'nothing: only the button');
  assert(app.includes('${linked.length>0?`<div class="ic-row ic-total">'),'the rule in the source');
});

test('the version is 0.9.5.3 and the suite is registered',()=>{
  assert.match(pkg.version,/^(0.9.5.[345]|0.9.6|0.9.7|0.9.8|0.9.9|1.[012345])/);assert(pkg.scripts.test.includes('node tests/beta-0-9-5-3.mjs'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.5.3 tests passed (${tests.length}).`);
