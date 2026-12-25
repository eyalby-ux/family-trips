// Release 1.4.1 -- before the trip, Today shows the packing list instead of the game suggestion.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {packingSummary,packingHeroHtml} from '../src/today-packing.js';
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

test('version 1.4.1, or 1.5 which includes it, and this file is in the suite',()=>{assert(['1.4.1','1.5'].includes(pkg.version));assert(pkg.scripts.test.includes('node tests/release-1-4-1.mjs'))});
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
  assert.deepEqual([m.total,m.packed],[5,2]);
  assert.deepEqual(m.rows.map(r=>[r.id,r.total,r.left]),[['shared',2,1],['a',2,1],['b',1,1]]);
  const html=packingHeroHtml(m,{esc});
  assert(html.includes('נארזו 2 מתוך 5')&&html.includes('נשארו 1')&&html.includes('לחיצה על שורה פותחת את האריזה של אותו משתתף'));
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

let failed=0;
for(const [name,fn] of tests){try{await fn();console.log('ok -',name)}catch(error){failed++;console.error('FAIL -',name,'\n',error.message)}}
console.log(`${tests.length-failed}/${tests.length} passed`);if(failed)process.exit(1);
