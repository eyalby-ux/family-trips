// Release 1.4.2: flight check-in link.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bookingRow,checkinBlock,checkinButton,checkinLink,checkinUrlOf,flightsTomorrow} from '../src/flight-checkin.js';
import {buildItemFormValues,suggestionToItem,TYPE_FIELDS} from '../src/ingestion.js';
import {preserveTrustedFieldsOnMerge} from '../src/smart-import-adapter.js';
import {flightImportSchema,flightSystemPrompt} from '../netlify/functions/_shared/smart-import-schema.mjs';

const read=file=>fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
const app=read('src/v5-app.js'),pkg=JSON.parse(read('package.json'));
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deps={esc,online:true,canCopy:true};
const url='https://air.example.com/checkin';
const flight={id:'f1',type:'flight',title:'LY081',checkinUrl:url,confirmationNumber:'ABC123'};
const form=fields=>new Map(Object.entries({type:'flight',title:'x',...fields}));

test('version 1.4.2, or 1.5 which includes it, and this file is in the suite',()=>{assert(['1.4.2','1.5','1.5.1'].includes(pkg.version));assert(pkg.scripts.test.includes('tests/release-1-4-2.mjs'));});

test('the link: https only, empty is fine, unsafe is refused',()=>{
  assert.deepEqual(checkinLink(''),{ok:true,value:''});
  assert.equal(checkinLink('air.example.com/checkin').value,url);
  assert.equal(checkinLink(url).value,url);
  for(const bad of ['http://air.example.com','javascript:alert(1)','data:text/html,x','not a link','https://nodot'])assert.equal(checkinLink(bad).ok,false,bad);
});

test('saved, edited and cleared by the item form; other forms leave it alone',()=>{
  assert(TYPE_FIELDS.flight.includes('checkinUrl'));
  for(const [type,fields] of Object.entries(TYPE_FIELDS))if(type!=='flight')assert(!fields.includes('checkinUrl'),type);
  assert.equal(buildItemFormValues(form({checkinUrl:url})).checkinUrl,url);
  assert.equal(buildItemFormValues(form({checkinUrl:''})).checkinUrl,'');
  assert(!('checkinUrl' in buildItemFormValues(form({}))));
});

test('a reviewed suggestion carries it to the item; a later import without one keeps it',()=>{
  const item=suggestionToItem({proposed:{type:'flight',title:'LY081',checkinUrl:url}});
  assert.equal(item.checkinUrl,url);
  assert.equal(suggestionToItem({proposed:{type:'flight',title:'LY081'}},item).checkinUrl,url);
  assert(!('checkinUrl' in suggestionToItem({proposed:{type:'flight',title:'LY081'}})));
  assert.equal(preserveTrustedFieldsOnMerge({proposed:{type:'flight',details:{},warnings:[],checkinUrl:''}},item).proposed.checkinUrl,url);
});

test('button only for a flight with a valid link, opening safely in a new tab',()=>{
  const html=checkinButton(flight,deps);
  assert(html.includes(`href="${url}"`)&&html.includes('target="_blank"')&&html.includes('rel="noopener noreferrer"'));
  for(const item of [{...flight,checkinUrl:''},{...flight,checkinUrl:undefined},{...flight,checkinUrl:'javascript:alert(1)'},{...flight,type:'hotel'}]){
    assert.equal(checkinUrlOf(item),'');assert.equal(checkinButton(item,deps),'');assert.equal(checkinBlock(item,deps),'');
  }
});

test('offline: disabled with the reason, no link',()=>{
  const html=checkinButton(flight,{...deps,online:false});
  assert(html.includes('disabled')&&html.includes('צריך חיבור לאינטרנט')&&!html.includes('href'));
});

test('booking number: copy button, plain selectable number without a clipboard, no row without a number',()=>{
  assert(bookingRow(flight,deps).includes('data-action="copy-booking"'));
  const plain=bookingRow(flight,{...deps,canCopy:false});
  assert(plain.includes('ABC123')&&!plain.includes('<button'));
  assert.equal(bookingRow({...flight,confirmationNumber:''},deps),'');
});

test('the four places are wired, and the Timeline row tap still opens details',()=>{
  const card=app.slice(app.indexOf('function dayItemCard('),app.indexOf('function doneRow('));
  assert(card.includes('${checkinBlock(item,ciDeps())}'));
  const next=app.slice(app.indexOf('function upNextLine('),app.indexOf('let doneTodayOpen'));
  assert(next.includes('addDays(today(),1)')&&next.includes('data-route="detail"'));
  assert(app.includes('extra:countdownCheckin'));
  const day=app.slice(app.indexOf('function tlDayView('),app.indexOf('function timeline()'));
  assert(day.includes('<button class="dy-main" type="button" data-route="detail"')&&day.includes('class="dy-checkin"'));
  assert(app.includes("detailFact('קישור לצ׳ק-אין'"));
  assert(app.includes("action==='copy-booking'"));
});

test('the day before: every flight of tomorrow with a link, even behind a taxi or a train',()=>{
  const at=(id,type,startAt,extra={})=>({id,type,startAt,...extra});
  const items=[at('taxi','car','2027-01-17T05:30'),at('b','flight','2027-01-17T13:00',{checkinUrl:url}),at('a','flight','2027-01-17T09:00',{checkinUrl:url}),at('nolink','flight','2027-01-17T10:00'),at('later','flight','2027-01-18T09:00',{checkinUrl:url})];
  assert.deepEqual(flightsTomorrow(items,'2027-01-17','taxi').map(item=>item.id),['a','b']);
  assert.deepEqual(flightsTomorrow(items,'2027-01-17','a').map(item=>item.id),['b']); // the one already shown is not repeated
});

test('Smart Import: the link comes only from the source',()=>{
  assert(flightImportSchema.required.includes('checkinUrl'));
  assert(flightSystemPrompt.includes('never build, complete or guess'));
  assert(read('src/flight-import-adapter.js').includes('checkinLink(draft.checkinUrl)'));
});
