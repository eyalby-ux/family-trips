// Beta 0.9.4.1 -- the ציר הזמן redesign, Phase A (spec: docs/versions/V7/0.9.4.1/TIMELINE_REDESIGN_SPEC_V1.md). The pure view logic in src/timeline-view.js is tested by behavior;
// the screens in v5-app.js / styles.css are asserted from source. UI only: no data, Firestore or rules change.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as view from '../src/timeline-view.js';
import {CATEGORY,TRIP_GRID_MAX_ROWS,calendarRows,categoryOf,stayStrip,swipeCursor,dayChips,dayEntries,dayGaps,dayPart,durationText,entryMinutes,entryStates,isFreeDay,nextEntry,stayList,tripProgress,tripStats,tripWeekRows,weekMatrix,weekBands} from '../src/timeline-view.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const fn=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);const end=app.indexOf('\n}\n',start);return app.slice(start,end>start?end:start+4000)};

// the sample trip of the design: Sun 13 -> Sat 19, Sun 20 -> Sat 26, Sun 27 Dec 2026 (14-27 Dec)
const TRIP={startDate:'2026-12-14',endDate:'2026-12-27'};
const item=(id,type,startAt,extra={})=>({id,type,title:id,schedule:'single',startAt,...extra});
const ITEMS=[
  item('flight-out','flight','2026-12-14T07:30'),
  item('hotel-bkk','hotel','2026-12-14T22:00',{schedule:'range',endAt:'2026-12-17T11:00'}),
  item('palace','activity','2026-12-15T09:00',{endAt:'2026-12-15T11:00'}),
  item('noodles','restaurant','2026-12-15T13:00'),
  item('boat','activity','2026-12-15T16:00'),
  item('market','shoppingPlace','2026-12-15T19:30'),
  item('lunch','restaurant','2026-12-16T12:30',{endAt:'2026-12-16T14:00'}),
  item('shop','shoppingPlace','2026-12-16T15:00'),
  item('flight-cnx','flight','2026-12-17T13:20'),
  item('hotel-cnx','hotel','2026-12-17T16:00',{schedule:'range',endAt:'2026-12-21T11:00'}),
  item('rental','car','2026-12-21T12:00',{schedule:'range',endAt:'2026-12-27T10:00'}),
  item('flight-home','flight','2026-12-27T19:20'),
  item('insurance','insurance','2026-12-14',{schedule:'entire'})
];
const STAYS=stayList(ITEMS.filter(entry=>!['none','entire'].includes(entry.schedule)));

// WCAG contrast and a colour-blindness simulation (Machado 2009, severity 1) -- the measurements behind the CATEGORY colours
const rgb=hex=>[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
const lin=channel=>{channel/=255;return channel<=0.03928?channel/12.92:((channel+0.055)/1.055)**2.4};
const luminance=color=>0.2126*lin(color[0])+0.7152*lin(color[1])+0.0722*lin(color[2]);
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const over=(color,alpha,background=[255,255,255])=>color.map((channel,index)=>Math.round(channel*alpha+background[index]*(1-alpha)));
const BLIND={
  protan:[[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]],
  deutan:[[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]],
  tritan:[[1.255528,-0.076749,-0.178779],[-0.078411,0.930809,0.147602],[0.004733,0.691367,0.303900]]
};
const simulate=(color,matrix)=>{const l=color.map(lin);return matrix.map(row=>{const v=Math.min(1,Math.max(0,row[0]*l[0]+row[1]*l[1]+row[2]*l[2]));return Math.round((v<=0.0031308?12.92*v:1.055*v**(1/2.4)-0.055)*255)})};
const lab=color=>{const l=color.map(lin),x=(0.4124*l[0]+0.3576*l[1]+0.1805*l[2])/0.95047,y=0.2126*l[0]+0.7152*l[1]+0.0722*l[2],z=(0.0193*l[0]+0.1192*l[1]+0.9505*l[2])/1.08883,f=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;return [116*f(y)-16,500*(f(x)-f(y)),200*(f(y)-f(z))]};
const distance=(a,b)=>{const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};

test('the category table: one icon, colour, tint and motion per category; the generic activity is amber, clearly apart from food and the rest (also colour-blind)',()=>{
  assert.deepEqual(Object.keys(CATEGORY),['flight','hotel','activity','food','market','transport','free']);
  assert.equal(new Set(Object.values(CATEGORY).map(category=>category.color)).size,7,'seven different colours');
  for(const [key,category] of Object.entries(CATEGORY)){
    assert(category.label&&category.path&&category.anim.startsWith('ani-'),key);
    // the icon on its own tint (over white) is a graphic: 3:1
    const tint=key==='free'?rgb(category.tint.slice(0,7)):over(rgb(category.color),parseInt(category.tint.slice(7,9),16)/255);
    assert(contrast(rgb(category.color),tint)>=3,`${key} icon on its tint is at least 3:1`);
  }
  assert.equal(CATEGORY.activity.color,'#946200','amber');
  assert(contrast([255,255,255],rgb(CATEGORY.activity.color))>=4.5,'white text on the amber stays readable');
  for(const mode of ['normal','protan','deutan','tritan']){
    const see=color=>mode==='normal'?rgb(color):simulate(rgb(color),BLIND[mode]);
    for(const [key,category] of Object.entries(CATEGORY)){
      if(key==='activity')continue;
      assert(distance(see(CATEGORY.activity.color),see(category.color))>=10,`activity vs ${key} under ${mode}`);
    }
  }
});

test('categoryOf: every timeline type maps to a category; an unknown type falls back to the generic activity',()=>{
  assert.deepEqual(['flight','hotel','car','restaurant','shoppingPlace','activity'].map(type=>categoryOf({type})),['flight','hotel','transport','food','market','activity']);
  assert.equal(categoryOf({type:'something-new'}),'activity');assert.equal(categoryOf(null),'activity');
});

test('tripWeekRows: only the Sunday-first weeks that hold trip days; the trip view shows the whole trip up to 4 rows, then pages by month',()=>{
  const rows=tripWeekRows(TRIP);
  assert.equal(rows.length,3);assert.equal(rows[0][0],'2026-12-13');assert.equal(rows[0][6],'2026-12-19');assert.equal(rows[2][0],'2026-12-27');assert.equal(rows[2][6],'2027-01-02');
  assert.deepEqual(tripWeekRows({}),[]);assert.deepEqual(tripWeekRows({startDate:'2026-12-14',endDate:'2026-12-13'}),[]);
  assert.equal(TRIP_GRID_MAX_ROWS,4);
  const whole=calendarRows('all',TRIP,'2026-12-16');assert.equal(whole.paged,false);assert.equal(whole.rows.length,3);
  const long=calendarRows('all',{startDate:'2026-12-01',endDate:'2027-01-20'},'2026-12-16');
  assert.equal(long.paged,true);assert.equal(long.rows.flat().filter(Boolean)[0],'2026-12-01','a long trip pages by calendar month');
  assert.equal(calendarRows('month',TRIP,'2026-12-16').paged,true,'חודש reuses the same cells and bands, paged');
});

test('dayPart: no time and before 12:00 = morning, 12:00 to 16:59 = noon, 17:00 on = evening',()=>{
  assert.deepEqual(['','06:00','11:59','12:00','16:59','17:00','23:30'].map(dayPart),['morning','morning','morning','noon','noon','evening','evening']);
});

test('weekMatrix: seven days, three parts; the earliest entry of a slot with "more" counting the rest',()=>{
  const matrix=weekMatrix(ITEMS,'2026-12-13');
  assert.equal(matrix.length,7);assert.equal(matrix[0].key,'2026-12-13');
  const tuesday=matrix.find(row=>row.key==='2026-12-15');
  assert.equal(tuesday.cells[0].entry.item.id,'palace');assert.equal(tuesday.cells[0].more,0);
  assert.equal(tuesday.cells[1].entry.item.id,'noodles');assert.equal(tuesday.cells[1].more,1,'noodles 13:00 and the boat 16:00 share the noon slot');
  assert.equal(tuesday.cells[2].entry.item.id,'market');
  const monday=matrix.find(row=>row.key==='2026-12-14');
  assert.equal(monday.cells[0].entry.item.id,'flight-out');assert.equal(monday.cells[1],null,'an empty slot is null');assert.equal(monday.cells[2].entry.role,'in','the check-in is an evening entry');
  assert.equal(matrix[0].cells.every(cell=>cell===null),true,'the day before the trip is empty');
});

test('dayChips: up to 4 chips; a fifth item turns the last slot into "+N"',()=>{
  const entries=count=>Array.from({length:count},(_,index)=>({item:{type:['flight','restaurant','activity','hotel','car','flight'][index]}}));
  assert.deepEqual(dayChips(entries(4)),{cats:['flight','food','activity','hotel'],more:0});
  assert.deepEqual(dayChips(entries(6)),{cats:['flight','food','activity'],more:3});
  assert.deepEqual(dayChips([]),{cats:[],more:0});
});

test('durationText and entryMinutes: Hebrew durations, only from a real start and end on one day',()=>{
  assert.deepEqual([20,45,60,90,120,150,180,130].map(durationText),['20 דק׳','45 דק׳','שעה','שעה וחצי','שעתיים','2 שע׳ וחצי','3 שע׳','2 שע׳ 10 דק׳']);
  assert.equal(durationText(0),'');assert.equal(durationText(-5),'');
  const entries=dayEntries(ITEMS,'2026-12-15');
  assert.equal(entryMinutes(entries[0]),120,'palace 09:00-11:00');assert.equal(entryMinutes(entries[1]),null,'no end time');
  assert.equal(entryMinutes({role:'in',item:ITEMS[1]}),null,'a check-in has no duration');
});

test('dayGaps (O2): free time only between a known end and the next start, 20 minutes or more; never a travel time',()=>{
  assert.deepEqual(dayGaps(dayEntries(ITEMS,'2026-12-15')),[120,null,null],'the palace ends 11:00 and noodles start 13:00; noodles and the boat have no end time, so no gap after them');
  assert.deepEqual(dayGaps(dayEntries(ITEMS,'2026-12-16')),[60],'lunch ends 14:00, the shop opens 15:00');
  const closeBy=[{role:'item',time:'09:00',item:{startAt:'2026-12-16T09:00',endAt:'2026-12-16T10:00'}},{role:'item',time:'10:10',item:{startAt:'2026-12-16T10:10'}}];
  assert.deepEqual(dayGaps(closeBy),[null],'10 minutes is not a gap');
  assert.equal(dayGaps([]).length,0);
  assert(!fn('tlDayView').includes('נסיעה'),'no travel time is invented');
});

test('entryStates: only today has done / next / upcoming; next is the first entry at or after now',()=>{
  const entries=dayEntries(ITEMS,'2026-12-16');
  assert.deepEqual(entryStates(entries,'2026-12-16',new Date('2026-12-16T11:50:00')),['next','upcoming']);
  assert.deepEqual(entryStates(entries,'2026-12-16',new Date('2026-12-16T13:00:00')),['done','next']);
  assert.deepEqual(entryStates(entries,'2026-12-16',new Date('2026-12-16T20:00:00')),['done','done'],'nothing left: all done, no next');
  assert.deepEqual(entryStates(entries,'2026-12-16',new Date('2026-12-15T20:00:00')),['upcoming','upcoming'],'another day has no states');
});

test('nextEntry: later today, else the first entry of the next day with one; before the trip it is the first entry; after the trip nothing',()=>{
  const later=nextEntry(ITEMS,TRIP,new Date('2026-12-16T11:50:00'));
  assert.equal(later.entry.item.id,'lunch');assert.equal(later.isToday,true);assert.equal(later.key,'2026-12-16');
  const rolled=nextEntry(ITEMS,TRIP,new Date('2026-12-16T20:00:00'));
  assert.equal(rolled.key,'2026-12-17');assert.equal(rolled.isToday,false);assert.equal(rolled.entry.item.id,'hotel-bkk','the Bangkok check-out is the first entry of the 17th');
  const before=nextEntry(ITEMS,TRIP,new Date('2026-12-01T09:00:00'));
  assert.equal(before.key,'2026-12-14');assert.equal(before.entry.item.id,'flight-out');
  assert.equal(nextEntry(ITEMS,TRIP,new Date('2026-12-28T09:00:00')),null,'after the trip');
  assert.equal(nextEntry(ITEMS,{},new Date('2026-12-16T09:00:00')),null,'a trip without dates');
});

test('tripProgress, tripStats and free days (O5): before / during / after the trip',()=>{
  assert.deepEqual(tripProgress(TRIP,'2026-12-10'),{phase:'before',total:14,until:4});
  assert.deepEqual(tripProgress(TRIP,'2026-12-13'),{phase:'before',total:14,until:1});
  assert.deepEqual(tripProgress(TRIP,'2026-12-16'),{phase:'during',total:14,day:3,left:11});
  assert.deepEqual(tripProgress(TRIP,'2026-12-27'),{phase:'during',total:14,day:14,left:0});
  assert.deepEqual(tripProgress(TRIP,'2026-12-28'),{phase:'after',total:14});
  assert.equal(tripProgress({},'2026-12-16').phase,'none');
  const strip=fn('tlStrip');
  for(const copy of ['הטיול מתחיל מחר','הטיול מתחיל בעוד ${progress.until} ימים','הטיול הסתיים','יום ${progress.day} <span>מתוך ${progress.total}</span>'])assert(strip.includes(copy),copy);
  assert(!strip.includes('עוד ${left} ימים')&&!strip.includes('tl-strip-small'),'the "היום · … · עוד N ימים" line is gone (PO 2026-11-24)');
  const stats=tripStats(ITEMS,STAYS,TRIP);
  assert.equal(stats.flights,3);assert.equal(stats.hotels,2,'a rental is a stay but not a hotel');
  assert.equal(stats.free,isFreeDayCount());
  assert.equal(isFreeDay(ITEMS,'2026-12-16'),false);assert.equal(isFreeDay(ITEMS,'2026-12-18'),true,'a middle day of a stay with nothing on it is free');
});
function isFreeDayCount(){let count=0;for(let day=14;day<=27;day++)if(isFreeDay(ITEMS,`2026-12-${String(day).padStart(2,'0')}`))count++;return count}

test('stayStrip (option B): hotel runs and nights with no hotel sized by nights, a lane per rental, today marker',()=>{
  const strip=stayStrip(STAYS,TRIP,'2026-12-16');
  assert.equal(strip.nights,13);
  assert.deepEqual(strip.segments.map(segment=>[segment.stay?.id||null,segment.from,segment.to,segment.nights]),[['hotel-bkk','2026-12-14','2026-12-17',3],['hotel-cnx','2026-12-17','2026-12-21',4],[null,'2026-12-21','2026-12-27',6]],'Bangkok 3 nights, Chiang Mai 4, then six nights with no hotel');
  assert.equal(strip.hotelCount,2);assert.equal(strip.hotelNights,7);
  assert.equal(strip.lanes.length,1);assert.equal(strip.lanes[0].stay.id,'rental');
  assert(Math.abs(strip.lanes[0].right-(7/13*100))<1e-9&&Math.abs(strip.lanes[0].width-(6/13*100))<1e-9,'the rental lane covers 21 to 27 Dec of the 13 nights');
  assert(Math.abs(strip.marker-(2.5/13*100))<1e-9,'today (16 Dec) is the third night');
  assert.equal(stayStrip(STAYS,TRIP,'2026-12-10').marker,null,'before the trip: no marker');assert.equal(stayStrip(STAYS,TRIP,'2026-12-27').marker,null,'the last day has no night');
  assert.equal(stayStrip(STAYS,{},'2026-12-16'),null);assert.equal(stayStrip(STAYS,{startDate:'2026-12-14',endDate:'2026-12-14'},'2026-12-14'),null,'a one-day trip has no nights');
  const overlap=stayStrip([{id:'x',type:'hotel',startAt:'2026-12-14T15:00',endAt:'2026-12-18'},{id:'y',type:'hotel',startAt:'2026-12-16T15:00',endAt:'2026-12-20'}],TRIP,'2026-12-16');
  assert.deepEqual(overlap.segments.slice(0,2).map(segment=>[segment.stay?.id,segment.nights]),[['x',4],['y',2]],'overlapping hotels: the earlier stay keeps its nights');
});

test('wiring: the control, the three views, the next-up card, the "לכל הטיול" row and its sheet, the today button',()=>{
  assert(app.includes("const TL_MODES=[['all','טיול'],['month','חודש'],['week','שבוע'],['day','יום']];"));
  assert(!app.includes('function tlRibbon(')&&!app.includes('ribbonRows')&&!css.includes('.rb-row')&&!css.includes('.ag-card'),'the ribbon list and the old agenda are gone');
  const view=fn('timeline');
  assert(view.includes('tlTripView(items,stays)')&&view.includes('tlWeekView(items,stays)')&&view.includes('tlDayView(items,stays)'));
  const calendar=fn('timelineCalendar');
  assert(fn('tlStays').includes('stayStrip(stays,state.trip,today())')&&fn('tlStays').includes('<bdi>${esc(segment.stay.title)}</bdi>'),'O4 (option B): the strip names each stay by its title');
  assert(!app.includes('tl-band')&&!css.includes('.tl-band')&&!css.includes('.tl-bands')&&!app.includes('weekBands('),'the per-week bands are gone');
  assert(fn('tlTripView').includes('tlStays(stays)')&&calendar.includes('stayed')&&calendar.includes('stayed-half')&&calendar.includes('stayHalves('),'the strip sits above the calendar; the cells are tinted by the hotel you sleep in (0.9.5.2: halves on the check-in and check-out days)');
  assert(calendar.includes("entry.role!=='item'&&entry.item.type==='hotel'")&&calendar.includes('dayChips(shown,3)'),'no chip for a hotel check-in or check-out; three chip slots');
  assert(calendar.includes('dayChips(shown,3)')&&calendar.includes("tlChip('free')"),'an icon chip per item; a free day shows the sun');
  assert(fn('tlWeekView').includes('לינה אחת')&&fn('tlWeekView').includes('לינות'),'O4: the week subtitle counts nights');
  assert(fn('tlNextCard').includes('nextEntry(items,state.trip,new Date())')&&fn('tlNextCard').includes('data-action="calendar-date"'),'the next-up card opens that day');
  assert(fn('tlEntireRow').includes('לכל הטיול · ${entire.length}')&&fn('tlEntireRow').includes('data-action="timeline-entire"'),'O3');
  assert(fn('timelineEntireModal').includes('entire.map(itemRow)'),'O3: the sheet lists the same rows the group showed');
  assert(app.includes("if(state.modal.type==='timeline-entire')return timelineEntireModal();")&&app.includes("if(state.modal?.type==='timeline-entire')state.modal=null;"),'the sheet opens and a route closes it');
  assert(!app.includes('timeline-today')&&!css.includes('.tl-today{'),'the static "היום" button of the header is gone (QA F3, PO 2026-11-24)');
  assert(!fn('tlHead').includes('tl-today')&&fn('tlHead').includes('aria-pressed="${state.timelineMode===mode}"'),'the header has the title, the dates and the control only');
});

test('the today strip is the big line and the counts only: no stay-and-days-left line, no trip name',()=>{
  assert(!css.includes('.tl-strip-small')&&!css.includes('.tl-clip'));
  assert(!fn('tlStrip').includes('tl-clip')&&!fn('tlStrip').includes('nightStay('));
});

test('the day timeline names its state variable `phase` consistently (a render-time ReferenceError in 0.9.4.1-f39a6132 slipped past the source pins)',()=>{
  const day=fn('tlDayView');
  assert(day.includes(',phase=states[index],')&&!/state===/.test(day)&&!day.includes('state=states'),'one name');
  assert(day.includes("phase==='next'")&&day.includes("phase==='done'"));
  assert.equal(app.split('tlPlans(').length-1,4,'singular "תוכנית אחת" everywhere a count is spoken');
});

// Renders the real view code (the block of v5-app.js between TL_MODES and the documents section) against the sample trip, with a fixed clock: Wed 16 Dec 2026, 11:50.
const NOW='2026-12-16T11:50:00';
const render=(mode,cursor,items=ITEMS,trip=TRIP)=>{
  const state={trip:{name:'תאילנד',...trip},items,timelineMode:mode,timelineCursor:cursor,modal:null};
  const context=vm.createContext({...view,state,Date:class extends Date{constructor(...args){args.length?super(...args):super(NOW)}},
    today:()=>'2026-12-16',tabler:name=>'<svg class="ti" data-i="'+name+'"></svg>',esc:value=>String(value),empty:()=>'EMPTY',emptyState:(icon,headline)=>'<div class="empty-state">'+headline+'</div>',
    itemRow:entry=>'<button class="row" data-id="'+entry.id+'"></button>',relativeTimeLabel:()=>'בעוד 40 דק׳',mapsUrl:value=>value?'https://maps/'+value:'',availableTimelineModes:()=>['all','month','week','day']});
  const source=app.slice(app.indexOf('const TL_MODES='),app.indexOf('// Beta 0.8 Phase 3.1 (P3-F13)'));
  return vm.runInContext(source+';timeline()',context);
};
const RENDER_ITEMS=[...ITEMS,item('lunch-spot','restaurant','2026-12-16T12:30',{location:'Somtam Nua'})];
const noGarbage=html=>assert(!html.includes('NaN')&&!html.includes('undefined')&&!html.includes('[object'),'no NaN / undefined in the markup');
test('render, trip view: header, today strip, the stays strip, the calendar with chips, tinted days and legend, the next-up card, the whole-trip row',()=>{
  const html=render('all','2026-12-14',RENDER_ITEMS);
  assert(html.includes('<h2>ציר הזמן</h2>')&&!html.includes('timeline-today'));
  assert(!html.includes('תאילנד')&&html.includes('<bdi>14–27 בדצמבר 2026</bdi>'),'QA P94.1-F4: the app header already names the trip, so the timeline header carries only the dates');
  assert(html.includes('יום 3 <span>מתוך 14</span>')&&!html.includes('עוד 11 ימים')&&html.includes('>טיסות<')&&html.includes('>חופשיים<'));
  assert.equal((html.match(/class="tl-week"/g)||[]).length,3,'three week rows');
  assert(/class="tl-cell[^"]* today live"/.test(html),'today is marked and may move');
  assert(html.includes('aria-label="יום רביעי, 16 בדצמבר, 3 תוכניות"'),'the day cell says what is on it');
  assert(html.includes('class="tl-stays"')&&html.includes('<bdi>hotel-bkk</bdi>')&&html.includes('3 לילות')&&html.includes('class="tl-stays-here"')&&html.includes('ללא לינה'),'the strip: Bangkok, its nights, today marker, the nights with no hotel');
  assert(html.includes('class="tl-cell stayed"')&&html.includes('class="tl-cell stayed-half"')&&!html.includes('stay-start')&&!html.includes('stay-end'),'cells are tinted by the hotel: whole nights in the middle, a half on the check-in and check-out days (0.9.5.2, C14)');
  assert(!html.includes('class="tl-band'),'no bands');
  assert(html.includes('class="tl-lane"')&&html.includes('<bdi>rental</bdi>'),'the rental has its own thin lane');
  assert(html.includes('class="tl-next live"')&&html.includes('הדבר הבא · היום')&&html.includes('בעוד 40 דק׳')&&html.includes('data-date="2026-12-16"'),'the next-up card opens today');
  assert(html.includes('לכל הטיול · 1')&&html.includes('data-action="timeline-entire"'));
  assert(html.includes('class="tl-legend"')&&html.includes('יום חופשי')&&html.includes('class="tl-cal-head solo"'),'a legend with the free day, no month arrows on the whole-trip calendar');
  noGarbage(html);
});
test('render, week view: day rows, three parts, "+N", stay header, the trip days only, a disabled arrow at the trip start',()=>{
  const html=render('week','2026-12-15');
  assert(html.includes('שבוע 1 · <bdi>13–19 בדצמבר</bdi>'));
  assert(html.includes('<span>בוקר</span><span>צהריים</span><span>ערב</span>'));
  assert(html.includes('<i class="wk-more">+1</i>'),'noodles and the boat share the noon slot');
  assert(html.includes('class="wk-stay"')&&html.includes('<bdi>hotel-bkk</bdi>')&&html.includes('3 לילות'));
  assert(html.includes('class="wk-row today live"'));
  assert.equal((html.match(/class="wk-row/g)||[]).length,6,'only the trip days (14 to 19) have rows');
  assert(html.includes('aria-label="השבוע הקודם" disabled'),'no week before the trip');
  noGarbage(html);
});
test('render, day view: strip, header, night, timeline states, free time, the next card with its buttons, tomorrow, an empty day',()=>{
  const html=render('day','2026-12-16',RENDER_ITEMS);
  assert.equal((html.match(/class="dy-day/g)||[]).length,7,'seven days in the strip');
  assert(html.includes('class="dy-day on is-today"'));
  assert(html.includes('יום רביעי, 16 בדצמבר')&&html.includes('יום 3 מתוך 14')&&html.includes('tl-today-pill'));
  assert(html.includes('לינה הלילה:')&&html.includes('לילה 3 מ־3'));
  assert(html.includes('class="dy-row next live"')&&html.includes('class="tl-badge">בעוד 40 דק׳'),'the next item has the countdown');
  assert(html.includes('class="dy-actions"')&&html.includes('data-id="lunch">פרטים<')&&html.includes('href="https://maps/Somtam Nua"')===false,'details button; no map button for an item without a location');
  const withLocation=render('day','2026-12-16',[...ITEMS.filter(entry=>entry.id!=='lunch'),item('lunch','restaurant','2026-12-16T12:30',{endAt:'2026-12-16T14:00',location:'Somtam Nua'})]);
  assert(withLocation.includes('class="dy-nav" href="https://maps/Somtam Nua"')&&withLocation.includes('target="_blank" rel="noopener"'),'ניווט only when there is a location');
  assert(render('day','2026-12-16').includes('זמן פנוי · שעה'),'lunch ends 14:00, the shop is at 15:00');
  assert(html.includes('class="dy-tomorrow"')&&html.includes('מחר · '),'the tomorrow teaser reads "מחר" on today');
  noGarbage(html);
  const other=render('day','2026-12-15');
  assert(!other.includes('class="dy-row next')&&!other.includes('class="dy-row done'),'another day has no done or next');
  assert(render('day','2026-12-18').includes('אין תוכניות ביום הזה'),'an empty day');
});
test('render, a long trip pages by month with arrows; חודש does too; the control carries the four modes',()=>{
  const long={startDate:'2026-12-01',endDate:'2027-01-20'};
  const all=render('all','2026-12-16',[],long);
  assert(all.includes('class="tl-cal-head"')&&all.includes('data-dir="-1"')&&all.includes('data-dir="1"')&&all.includes('דצמבר 2026'),'paged: arrows and the month title');
  assert(render('month','2026-12-16').includes('data-mode="month"')&&render('month','2026-12-16').includes('data-dir="-1"'));
  const control=render('all','2026-12-16').match(/data-action="timeline-mode" data-mode="(\w+)"/g).map(part=>part.split('"')[3]);
  assert.deepEqual(control,['all','month','week','day']);
});
test('QA P94.1-P1: a hotel segment of the strip and the rental lane open that item',()=>{
  const html=render('all','2026-12-14',RENDER_ITEMS);
  assert(html.includes('<button class="tl-seg" type="button" data-route="detail" data-id="hotel-bkk"')&&html.includes('data-id="hotel-cnx"'),'each hotel segment is a button to its item');
  assert(html.includes('<span class="tl-seg gap"'),'nights with no hotel have nothing to open');
  assert(html.includes('<button class="tl-lane" type="button" data-route="detail" data-id="rental">'),'the rental lane opens the rental');
  assert(css.includes('.tl-seg::after{content:"";position:absolute;inset:-9px 0}'),'the 26px segment has a 44px tap area');
  assert(css.includes('.tl-lane{display:block;position:relative;width:100%;min-height:44px'));
  noGarbage(html);
});
test('QA P94.1-F2: the month arrows stop at the trip\'s first and last month',()=>{
  const long={startDate:'2026-12-01',endDate:'2027-01-20'};
  for(const mode of ['all','month']){
    const first=render(mode,'2026-12-16',[],long),last=render(mode,'2027-01-05',[],long);
    assert(first.includes('data-dir="-1" aria-label="החודש הקודם" disabled'),mode+': no month before the trip');
    assert(!first.includes('data-dir="1" aria-label="החודש הבא" disabled'),mode+': the next month is open');
    assert(last.includes('data-dir="1" aria-label="החודש הבא" disabled')&&!last.includes('data-dir="-1" aria-label="החודש הקודם" disabled'),mode+': no month after the trip');
  }
  const single=render('month','2026-12-16',[],{startDate:'2026-12-01',endDate:'2026-12-31'});
  assert(single.includes('data-dir="-1" aria-label="החודש הקודם" disabled')&&single.includes('data-dir="1" aria-label="החודש הבא" disabled'),'a one-month trip has neither');
});
test('QA P94.1-P3: a swipe moves a day or a week, never out of the trip, never on a vertical drag',()=>{
  assert.equal(swipeCursor('day','2026-12-16',TRIP,1),'2026-12-17');assert.equal(swipeCursor('day','2026-12-16',TRIP,-1),'2026-12-15');
  assert.equal(swipeCursor('day','2026-12-14',TRIP,-1),null,'not before the first day');assert.equal(swipeCursor('day','2026-12-27',TRIP,1),null,'not after the last day');
  assert.equal(swipeCursor('week','2026-12-16',TRIP,1),'2026-12-23');
  assert.equal(swipeCursor('week','2026-12-16',TRIP,-1),null,'the week before the trip');
  assert.equal(swipeCursor('week','2026-12-23',TRIP,1),'2026-12-30','the week that holds the last day');assert.equal(swipeCursor('week','2026-12-30',TRIP,1),null);
  assert.equal(swipeCursor('all','2026-12-16',TRIP,1),null,'a whole-trip calendar has no month to page to');
  const long={startDate:'2026-12-01',endDate:'2027-01-20'};
  assert.equal(swipeCursor('all','2026-12-16',long,1),'2027-01-01','a trip that pages by month: the next month');assert.equal(swipeCursor('all','2026-12-16',long,-1),null,'not before the first month');
  assert.equal(swipeCursor('all','2027-01-01',long,1),null,'not after the last month');assert.equal(swipeCursor('month','2027-01-01',long,-1),'2026-12-01');
  assert.equal(swipeCursor('month','2026-12-16',TRIP,1),null,'a one-month trip');assert.equal(swipeCursor('day','2026-12-16',{},1),'2026-12-17','a trip without dates is not limited');
  const drag=app.slice(app.indexOf("addEventListener('pointerdown'"),app.indexOf("addEventListener('pointerup',finishDrag)"));
  assert(drag.includes("const tline=!timelineSwiping&&['all','month','week','day'].includes(state.timelineMode)?event.target.closest('[data-timeline-swipe]'):null;")&&drag.includes("const slider=tline?tline.querySelector('[data-timeline-slide]')||tline:null;"),'the views are drag areas, one drag at a time; the content under the date header moves');
  assert(drag.includes('Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)'),'a mostly vertical drag is not a swipe (the same rule as the tickets)');
  assert(drag.includes("slider.style.transition='transform 180ms ease-out, opacity 180ms ease-out'")&&drag.includes("slider.style.transition=reduced?'none':'transform 160ms ease-out, opacity 160ms ease-out'"),'slide on 180ms, snap back 160ms: the ticket timings');
  assert(drag.includes('swipeCursor(state.timelineMode,state.timelineCursor,state.trip,dx>0?1:-1)')&&!drag.includes('state.trip,dx<0?1:-1)')&&drag.includes('Math.min(40,(slot||120)/3)'),'the ticket threshold; never out of the trip');
  assert(drag.includes('const edge=!swipeCursor(')&&drag.includes('dx*.25'),'resistance at the first and last day or week');
  assert(drag.includes('if(reduced){commit();return}')&&drag.includes('if(!reduced)timelineSlideIn('),'reduced motion: no animation');
  assert(app.includes('function timelineSlideIn(fromPx)')&&app.includes("view.style.opacity='.55'"),'the incoming view starts a slot aside at the ticket-neighbour opacity');
  assert(!app.includes("addEventListener('touchstart',event=>{if(event.target.closest('[data-timeline-calendar]'))"),'the old touch handler is gone');
  assert(render('day','2026-12-16').includes('data-timeline-swipe data-mode="day"'),'the day view is a swipe area');
  assert(render('week','2026-12-15').includes('data-timeline-swipe data-mode="week"'),'so is the week view');
  assert(render('month','2026-12-16').includes('data-timeline-calendar data-timeline-swipe data-mode="month"')&&render('all','2026-12-16',[],{startDate:'2026-12-01',endDate:'2027-01-20'}).includes('data-timeline-swipe data-mode="all"'),'so are חודש and a trip that pages by month');
  assert(!render('all','2026-12-14').includes('data-timeline-swipe'),'the whole-trip calendar has nothing to swipe to');
  assert(css.includes('.dy-swipe{touch-action:pan-y;user-select:none}')&&css.includes('touch-action:pan-y}')&&css.includes('.timeline-calendar[data-timeline-swipe]{user-select:none}'),'vertical scrolling stays the browser; text is not selected while dragging');
});
test('QA P94.1-F1 and the strip observations: visible vs bare arrows, no clipped one-letter label, dates only on a short segment, a marker that covers no label',()=>{
  assert(css.includes('.tl-arrow{width:44px;height:44px;flex:none;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:#F2EEE9;color:var(--ink)}')&&css.includes('.tl-arrow:disabled{background:transparent;opacity:.3;cursor:default}'),'F1');
  assert(css.includes('.tl-stays-here{position:absolute;top:-6px;width:12px;height:12px;'),'the marker is a dot on the top edge');
  const trip={startDate:'2026-12-01',endDate:'2027-01-09'};
  const stays=[{id:'long',type:'hotel',title:'Long Stay Hotel',schedule:'range',startAt:'2026-12-01T15:00',endAt:'2026-12-21'},{id:'short',type:'hotel',title:'Pai',schedule:'range',startAt:'2026-12-21T15:00',endAt:'2026-12-23'},{id:'mid',type:'hotel',title:'Middle Resort',schedule:'range',startAt:'2026-12-23T15:00',endAt:'2026-12-28'}];
  const html=render('all','2026-12-16',stays,trip);
  const segment=id=>html.match(new RegExp('<button class="tl-seg"[^>]*data-id="'+id+'"[^>]*>(.*?)</button>'))[1];
  assert(segment('long').includes('<bdi>Long Stay Hotel</bdi>')&&segment('mid').includes('<bdi>Middle Resort</bdi>'),'a wide segment shows its title');
  assert.equal(segment('short'),'','a 2-night segment of 39 shows no clipped letter (its title is the aria-label)');
  assert(html.includes('aria-label="Pai, 21–23"'));
  const names=html.match(/class="tl-stays-names">(.*?)<\/div>/)[1];
  assert(names.includes('20 לילות')&&!names.includes('5 לילות')&&!names.includes('2 לילות')&&names.includes('ללא לינה'),'only wide segments say their nights (the 12 nights with no hotel are wide)');
  assert(names.includes('<bdi dir="ltr">23–28</bdi></span>')&&!names.includes('21–23'),'5 nights of 39: the dates only; 2 nights: nothing');
});
test('QA swipe feedback: dragging right goes forward like the tickets; the activities move, the day / week / month label only changes; the page never scrolls sideways',()=>{
  assert(css.includes('.timeline-card{padding:12px 8px;overflow-x:clip}'),'the content slid aside is clipped, not scrolled to (the right swipe jumped)');
  const day=render('day','2026-12-16');
  assert(day.includes('<div class="dy-head"><div class="dy-strip"')&&!day.includes('dy-head" data-timeline-slide'),'day: the strip and the date header stay');
  assert(day.indexOf('class="dy-body" data-timeline-slide')>day.indexOf('class="tl-day-title"')&&day.indexOf('class="dy-body" data-timeline-slide')<day.indexOf('class="dy-row'),'day: the night card and the timeline are the moving part');
  const week=render('week','2026-12-15');
  assert(week.indexOf('class="wk-content" data-timeline-slide')>week.indexOf('class="tl-cal-head wk-head"')&&week.indexOf('class="wk-content" data-timeline-slide')<week.indexOf('class="wk-row'),'week: the rows move, the week header stays');
  const month=render('month','2026-12-16');
  assert(month.indexOf('class="tl-body" data-timeline-slide')>month.indexOf('class="tl-cal-head"')&&month.indexOf('class="tl-body" data-timeline-slide')<month.indexOf('class="tl-week"'),'month: the grid moves, the month title stays');
  assert(app.includes("document.querySelector('[data-timeline-swipe] [data-timeline-slide]')"),'the incoming content slides in');
});

test('QA P94.1-P4 and W1: the flights and hotels counts open the trip center on that category; the heading is "לינה"',()=>{
  const html=render('all','2026-12-14',RENDER_ITEMS);
  assert(html.includes('<button class="tl-stat" type="button" data-route="center" data-cat="flight"')&&html.includes('<button class="tl-stat" type="button" data-route="center" data-cat="hotel"'),'both counts are buttons to מרכז הטיול');
  assert(/<span class="tl-stat" style="[^"]*"><span class="tl-stat-n">[^]*?חופשיים/.test(html),'the free-days count is not a button');
  assert.equal((html.match(/class="tl-stat"/g)||[]).length,3);
  assert(html.includes('<b>לינה</b>')&&html.includes('aria-label="לינה"')&&!html.includes('<b>לינות</b>'),'W1: the strip heading is singular');
  assert(html.includes('<button class="tl-seg" type="button" data-route="detail"'),'hotel segments still open the hotel page');
  assert(css.includes('button.tl-stat{border:0;font:inherit;cursor:pointer}'));
});
test('Phase A only (O1): no activityKind, no item-form change, no data or rules change',()=>{
  assert(!app.includes('activityKind'));
  for(const path of ['../firestore.rules','../src/operational-data.js'])assert(!read(path).includes('activityKind'),path);
});

test('motion and colour rules: icons move only on hover / focus and for today and the next item; reduced motion stops everything; the green is the spec\'s',()=>{
  for(const name of ['tl-fly','tl-bob','tl-pop','tl-wave','tl-glow','tl-ring'])assert(css.includes(`@keyframes ${name}`),name);
  assert(css.includes(':is(.live,.tl-cell:hover,.tl-cell:focus-visible,.wk-row:hover,.wk-row:focus-visible,.dy-row:hover,.dy-row:focus-within) .ani-fly{animation:tl-fly'));
  assert(css.includes('@media (prefers-reduced-motion:reduce){.timeline-card *{animation:none!important}}'));
  assert(!/\.ico\{[^}]*animation/.test(css),'nothing animates at rest');
  assert(css.includes('.tl-cell.today .tl-num{background:#216B50;color:#fff}')&&css.includes('.tl-cell{min-height:58px'));
  assert(css.includes('.tl-modes{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)'),'two to four modes share the row');
  assert(css.includes('.tl-arrow{width:44px;height:44px'),'44px targets');
  assert(contrast([255,255,255],rgb('#216B50'))>=4.5,'white on the today green');
});

test('the version is 0.9.4.1 or later in the 0.9 line',()=>{assert.match(pkg.version,/^0.9.(4.1|5)/)});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.error(`FAIL: ${name}\n  ${String(error.message).split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.error(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`All ${tests.length} Beta 0.9.4.1 tests passed`);
