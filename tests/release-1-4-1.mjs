// Release 1.4.1 -- before the trip, Today shows the packing list instead of the game suggestion.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {countdownHtml,countdownModel,packingSummary,packingHeroHtml} from '../src/today-packing.js';
import {departureDay} from '../src/daily-challenge.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8').replace(/\r/g,'');
const app=read('../src/v5-app.js'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);

const trip={startDate:'2027-01-07',endDate:'2027-01-26'};
const flight=startAt=>({type:'flight',startAt});
const people=[{id:'a',name:'אבי'},{id:'b',name:'בר'},{id:'c',name:'גל',active:false}];
const item=(participantIds,done=false)=>({participantIds,done});
const packing=[{items:[item([]),item(undefined,true),item(['a'],true)]},{items:[item(['a','b']),item(['c'])]}];
const model=(over={})=>packingSummary({trip,items:[flight('2027-01-07T13:00'),flight('2027-01-26T09:00')],todayKey:'2026-12-25',packing,participants:people,...over});
const esc=value=>String(value);

test('version 1.4.1, or 1.5 which includes it, and this file is in the suite',()=>{assert(['1.4.1','1.4.2','1.5','1.5.1'].includes(pkg.version));assert(pkg.scripts.test.includes('node tests/release-1-4-1.mjs'))});
test('the day rule: before the trip and on the first flight day; the day after is the 1.4 Today again',()=>{
  for(const todayKey of ['2026-12-25','2027-01-06','2027-01-07'])assert(model({todayKey}),todayKey);
  for(const todayKey of ['2027-01-08','2027-01-26','2027-02-01'])assert.equal(model({todayKey}),null,todayKey);
});
test('a flight the evening before the trip is day one; a later flight or a stray date changes nothing',()=>{
  const evening=[flight('2027-01-06T22:00')];
  assert.equal(departureDay({trip,items:evening}),'2027-01-06');
  assert(model({items:evening,todayKey:'2027-01-06'}));assert.equal(model({items:evening,todayKey:'2027-01-07'}),null);
  assert.equal(departureDay({trip,items:[flight('2027-01-09T10:00')]}),'2027-01-07');
  assert.equal(departureDay({trip,items:[flight('2025-03-01T10:00')]}),'2027-01-07');
  assert.equal(departureDay({trip,items:[]}),'2027-01-07');
  assert.equal(model({trip:{}}),null,'no dates');
});
test('counts: shared alone, each participant only their own, two people share one item, inactive left out',()=>{
  const m=model();
  assert.deepEqual([m.total,m.packed],[4,2],'the item of the person who is not going is not counted');
  assert.deepEqual(m.rows.map(r=>[r.id,r.total,r.left]),[['shared',2,1],['a',2,1],['b',1,1]]);
  const html=packingHeroHtml(m,{esc});
  assert(html.includes('נארזו 2 מתוך 4')&&html.includes('נשארו 1')&&html.includes('לחיצה על שורה פותחת את האריזה של אותו משתתף'));
  assert(!html.includes('גל'));
});
test('everything packed: one button, no rows; a participant with nothing left reads "הכול ארוז"',()=>{
  const all=packingHeroHtml(model({packing:[{items:[item([],true),item(['a'],true)]}]}),{esc});
  assert(all.includes('הכול ארוז · 2 מתוך 2')&&all.includes('לרשימת האריזה')&&all.includes('width:100%')&&!all.includes('tp-row'));
  assert(packingHeroHtml(model({packing:[{items:[item([]),item(['a'],true)]}]}),{esc}).includes('tp-left tp-done">הכול ארוז'));
});
test('no packing items: one line and the link; outside the period: nothing',()=>{
  const none=packingHeroHtml(model({packing:[]}),{esc});
  assert(none.includes('עדיין אין פריטים באריזה')&&none.includes('data-route="packing"')&&!none.includes('tp-row'));
  assert.equal(packingHeroHtml(null,{esc}),'');
});
test('wiring: it replaces the game suggestion, a tap opens Packing on that row, quick access is unchanged',()=>{
  const view=app.slice(app.indexOf('function todayView(){'),app.indexOf('// Beta 0.9.4.1: ציר הזמן redesign'));
  assert(view.includes('const suggestedGame=!leading&&state.games.length?')&&view.includes('${doneBlock}${packing}${!packing&&suggestedGame?'));
  assert(app.includes("action==='today-packing'){state.packingParticipantView=button.dataset.participant;route('packing')}"));
  assert(view.includes('<button class="btn ghost" data-route="tasks">משימות</button><button class="btn ghost" data-route="shopping">קניות (${unboughtCount})</button><button class="btn ghost" data-route="packing">אריזה</button>'));
});

const count=(todayKey,items=[])=>countdownModel({trip,items,todayKey});
test('countdown: the three wordings, and none on the first day or after',()=>{
  assert.equal(count('2026-12-25').title,'הטיול בעוד 13 ימים');assert.equal(count('2027-01-04').title,'הטיול בעוד 3 ימים');
  assert.equal(count('2027-01-05').title,'הטיול מתחיל מחרתיים');assert.equal(count('2027-01-06').title,'הטיול מתחיל מחר');
  for(const todayKey of ['2027-01-07','2027-01-08','2027-02-01'])assert.equal(count(todayKey),null,todayKey);
  assert.equal(countdownModel({trip:{},items:[],todayKey:'2026-12-25'}),null);
  assert.equal(count('2027-01-05',[flight('2027-01-06T22:00')]).title,'הטיול מתחיל מחר','a flight the evening before is day one');
});
test('countdown: the first thing in the trip, not insurance, a contact or an old leftover',()=>{
  const items=[{id:'i',type:'insurance',startAt:'2027-01-07T00:00'},{id:'old',type:'hotel',startAt:'2026-03-01T10:00'},{id:'h',type:'hotel',startAt:'2027-01-08T15:00'},{id:'f',type:'flight',title:'LY081',startAt:'2027-01-07T13:00'}];
  const model=count('2027-01-06',items);assert.equal(model.first.id,'f');
  const html=countdownHtml(model,{esc,todayKey:'2027-01-06',icon:type=>type,destination:'תאילנד'});
  assert(html.includes('הדבר הראשון בטיול · מחר · 13:00')&&html.includes('data-id="f"')&&html.includes('תאילנד · '));
  assert(!countdownHtml(count('2026-12-25'),{esc,todayKey:'2026-12-25',icon:()=>'',destination:''}).includes('cd-item'),'no items: the countdown alone');
  assert.equal(countdownHtml(null,{esc}),'');
  assert(app.includes('${countdown?countdown:`${upNextBlock}${emptyNote}`}'),'it replaces "next in line" and "no plans today"');
});

test('QA 1: a hotel on the first day never comes before that day\'s flight; an earlier train still does',()=>{
  const hotel={id:'h',type:'hotel',startAt:'2027-01-07T12:00'},plane={id:'f',type:'flight',startAt:'2027-01-07T13:00'},train={id:'t',type:'transport',startAt:'2027-01-07T09:00'};
  assert.equal(count('2026-12-25',[hotel,plane]).first.id,'f');
  assert.equal(count('2026-12-25',[hotel,plane,train]).first.id,'t');
  assert.equal(count('2026-12-25',[hotel]).first.id,'h','no flight: the hotel is the first thing');
});
test('QA 2: the list finishes even when someone not going has unpacked items; an item shared with someone going counts',()=>{
  const done=model({packing:[{items:[item([],true),item(['c']),item(['gone'])]}]});
  assert.deepEqual([done.total,done.packed],[1,1]);assert(packingHeroHtml(done,{esc}).includes('הכול ארוז · 1 מתוך 1'));
  assert.equal(model({packing:[{items:[item(['a','c'])]}]}).total,1);
});

let failed=0;
for(const [name,fn] of tests){try{await fn();console.log('ok -',name)}catch(error){failed++;console.error('FAIL -',name,'\n',error.message)}}
console.log(`${tests.length-failed}/${tests.length} passed`);if(failed)process.exit(1);
