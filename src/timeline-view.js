// Beta 0.8 Phase 3.1 (P3-F15): the pure logic behind the redesigned ציר הזמן -- the month grid, the bands that stays draw under their
// dates, a day's agenda, the ribbon of days, where you sleep tonight. Dates are 'YYYY-MM-DD' keys; an item's startAt/endAt is a key or
// 'YYYY-MM-DDTHH:MM'. The DOM lives in v5-app.js.
const pad=number=>String(number).padStart(2,'0');
const at=key=>new Date(`${key}T12:00:00`);
export const keyOf=date=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
export const addDays=(key,count)=>{const date=at(key);date.setDate(date.getDate()+count);return keyOf(date)};
export const daysBetween=(from,to)=>Math.round((at(to)-at(from))/86400000);
export const dayOf=value=>value?String(value).slice(0,10):'';
export const hasTime=value=>String(value||'').length>10;
// "15:00", read straight from the stored local value (a value with an explicit zone is converted to local time).
export function timeText(value){
  if(!hasTime(value))return '';
  const text=String(value);
  if(/[zZ]$|[+-]\d\d:?\d\d$/.test(text)){const date=new Date(text);return `${pad(date.getHours())}:${pad(date.getMinutes())}`}
  return text.slice(11,16);
}

// Weeks of one month, Sunday first; days outside the month are null.
export function monthWeeks(year,month){
  const first=new Date(year,month,1),last=new Date(year,month+1,0),weeks=[];
  let week=Array(first.getDay()).fill(null);
  for(let day=1;day<=last.getDate();day++){
    week.push(`${year}-${pad(month+1)}-${pad(day)}`);
    if(week.length===7){weeks.push(week);week=[]}
  }
  if(week.length){while(week.length<7)week.push(null);weeks.push(week)}
  return weeks;
}

// An event that runs over several days (a hotel, a rental, a ferry) -- drawn as a band / bar through every day it covers.
export const isStay=item=>item?.schedule==='range'&&Boolean(item.startAt)&&Boolean(item.endAt)&&dayOf(item.endAt)>dayOf(item.startAt);
export const stayList=items=>(items||[]).filter(isStay).sort((a,b)=>String(a.startAt).localeCompare(String(b.startAt)));
// Muted hues for stays (distinct from the colours the kinds use for their dots).
export const STAY_HUES=['#2F6B8F','#6E5A8C','#9C4F6E','#3E7D7A','#5B5F97','#7B6A45'];
export const stayHue=(stays,stay)=>STAY_HUES[Math.max(0,stays.findIndex(candidate=>candidate.id===stay.id))%STAY_HUES.length];
// 0.9.4.1: one icon + colour + motion per category (replaces KIND_COLOURS, a colour per type). Phase A maps the existing item types; the
// generic activity colour is amber (#946200: 4.27:1 icon on its tint, 5.24:1 white on it) because the earlier red-orange sat next to food.
// `tint` is the chip background; `anim` names a CSS motion (it only plays on hover / focus and for today and the next item).
export const CATEGORY={
  flight:{label:'טיסה',color:'#1F5FA8',tint:'#1F5FA81F',anim:'ani-fly',path:'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z'},
  hotel:{label:'לינה',color:'#5B49B0',tint:'#5B49B01F',anim:'ani-glow',path:'M3 19V5M3 10h16a2 2 0 0 1 2 2v7M3 16h18M7 10v6'},
  activity:{label:'אטרקציה',color:'#946200',tint:'#94620026',anim:'ani-pop',path:'M3 20 9 9l4 7 2.5-3.5L21 20z'},
  food:{label:'אוכל',color:'#C23B33',tint:'#C23B3320',anim:'ani-pop',path:'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8 0 2 1 3 4 3'},
  market:{label:'קניות',color:'#B02A6F',tint:'#B02A6F1F',anim:'ani-wave',path:'M3 9l2-5h14l2 5M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v8h14v-8'},
  transport:{label:'תחבורה',color:'#4A5A6A',tint:'#4A5A6A1F',anim:'ani-wave',path:'M4 16l1.5-5h13L20 16M3 16h18v3H3zM7 19v1.5M17 19v1.5M9 11l1-3h4l1 3'},
  free:{label:'יום חופשי',color:'#5B6676',tint:'#EEF1F5',anim:'ani-glow',path:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'}
};
const TYPE_CATEGORY={flight:'flight',hotel:'hotel',car:'transport',restaurant:'food',shoppingPlace:'market',activity:'activity'};
export const categoryOf=item=>TYPE_CATEGORY[item?.type]||'activity';

// The bands one week row needs: grid columns 1..7 (Sunday = 1), and whether each end is the stay's real start / end (rounded) or the
// week simply continuing (square).
export function weekBands(stays,week){
  const days=week.filter(Boolean);
  if(!days.length)return [];
  const first=days[0],last=days[days.length-1],out=[];
  for(const stay of stays){
    const from=dayOf(stay.startAt),to=dayOf(stay.endAt);
    if(to<first||from>last)continue;
    out.push({stay,start:week.indexOf(from>first?from:first)+1,end:week.indexOf(to<last?to:last)+1,roundStart:from>=first,roundEnd:to<=last});
  }
  return out;
}

// What happens on one day: single events, and a stay's check-in / check-out. Sorted by time; an item with no time comes first.
export function dayEntries(items,key){
  const entries=[];
  for(const item of items||[]){
    if(['none','entire'].includes(item.schedule)||!item.startAt)continue;
    if(isStay(item)){
      if(dayOf(item.startAt)===key)entries.push({item,role:'in',time:timeText(item.startAt)});
      if(dayOf(item.endAt)===key)entries.push({item,role:'out',time:timeText(item.endAt)});
    }else if(dayOf(item.startAt)===key)entries.push({item,role:'item',time:timeText(item.startAt)});
  }
  return entries.map((entry,index)=>({entry,index})).sort((a,b)=>a.entry.time.localeCompare(b.entry.time)||a.index-b.index).map(row=>row.entry);
}

// Where you sleep on the night that starts on `key`: a stay you have checked into and not yet out of.
export function nightStay(stays,key){
  const found=stays.filter(stay=>dayOf(stay.startAt)<=key&&key<dayOf(stay.endAt));
  const stay=found.find(candidate=>candidate.type==='hotel')||found[0];
  return stay?{stay,night:daysBetween(dayOf(stay.startAt),key)+1,nights:daysBetween(dayOf(stay.startAt),dayOf(stay.endAt))}:null;
}

// 0.9.5.2 (C14): the two halves of a calendar day. The MORNING belongs to the hotel being left (its stay began before this day and runs to this day or later),
// the AFTERNOON to the hotel being entered or slept in (it began on or before this day and ends after it); a hotel that checks in and out on the same day
// takes the afternoon when nobody else does. The halves are fixed, never read from the real times. Hotels only: other stays are not tinted.
// full = the same hotel holds both halves (a night in the middle of a stay).
export function stayHalves(stays,key){
  const hotels=(stays||[]).filter(stay=>stay.type==='hotel'&&dayOf(stay.startAt)),start=stay=>dayOf(stay.startAt),end=stay=>dayOf(stay.endAt);
  const morning=hotels.find(stay=>start(stay)<key&&key<=end(stay))||null;
  const afternoon=hotels.find(stay=>start(stay)<=key&&key<end(stay))||hotels.find(stay=>start(stay)===key&&end(stay)===key)||null;
  return {morning,afternoon,full:Boolean(morning&&afternoon&&morning.id===afternoon.id)};
}
// The change-over on a day, for the cell's accessible name: the hotel left (its end date is this day) and the hotel entered (its start date is this day).
export function stayChangeover(stays,key){
  const hotels=(stays||[]).filter(stay=>stay.type==='hotel'&&dayOf(stay.startAt));
  return {out:hotels.find(stay=>dayOf(stay.endAt)===key&&dayOf(stay.startAt)<key)||null,in:hotels.find(stay=>dayOf(stay.startAt)===key)||null};
}

// The ribbon rows for [from, to]: each day with its entries and the stays covering it. Runs of empty, stay-less days collapse when asked.
export function ribbonRows(items,stays,from,to,{collapse=false,minRun=2}={}){
  const days=[];
  for(let key=from;key<=to;key=addDays(key,1)){
    const covering=stays.filter(stay=>dayOf(stay.startAt)<=key&&key<=dayOf(stay.endAt)).map(stay=>({stay,position:dayOf(stay.startAt)===key?'start':dayOf(stay.endAt)===key?'end':'mid'}));
    days.push({key,entries:dayEntries(items,key),covering});
  }
  if(!collapse)return days;
  const rows=[];
  for(let index=0;index<days.length;){
    const day=days[index],empty=day.entries.length===0&&day.covering.length===0;
    if(!empty){rows.push(day);index++;continue}
    let end=index;while(end+1<days.length&&days[end+1].entries.length===0&&days[end+1].covering.length===0)end++;
    const count=end-index+1;
    if(count>=minRun)rows.push({collapsed:true,from:days[index].key,to:days[end].key,count});else for(let k=index;k<=end;k++)rows.push(days[k]);
    index=end+1;
  }
  return rows;
}

// The range the ribbon covers, by mode. cursor: the day / week being looked at; trip: {startDate,endDate}.
export function ribbonRange(mode,cursor,trip,items){
  const base=at(cursor);
  if(mode==='week'){const start=addDays(cursor,-base.getDay());return [start,addDays(start,6)]}
  const dated=(items||[]).map(item=>dayOf(item.startAt)).filter(Boolean).sort();
  const from=trip?.startDate||dated[0]||cursor,to=trip?.endDate||dated[dated.length-1]||cursor;
  return [from,to<from?from:to];
}

// Arrows move by the mode's own unit: a day, a week, or a calendar month (the whole trip, on a trip that pages).
export function shiftTimeline(cursor,mode,direction){
  if(mode==='day')return addDays(cursor,direction);
  if(mode==='week')return addDays(cursor,7*direction);
  const base=at(cursor);
  return keyOf(new Date(base.getFullYear(),base.getMonth()+direction,1));
}

// ---- 0.9.4.1: the redesigned views (trip calendar, week matrix, day timeline). Pure: every function takes its dates / clock as arguments.

// Sunday-first week rows that contain trip days; every cell is a date key (the UI blanks the days outside the trip).
export function tripWeekRows(trip){
  const start=trip?.startDate,end=trip?.endDate;
  if(!start||!end||end<start)return [];
  const rows=[];
  for(let key=addDays(start,-at(start).getDay());key<=end;key=addDays(key,7))rows.push(Array.from({length:7},(_,index)=>addDays(key,index)));
  return rows;
}
// The trip view shows the whole trip when it covers at most this many week rows; a longer trip pages by calendar month (the arrows).
export const TRIP_GRID_MAX_ROWS=4;
// 0.9.5.3 (C17): on a paged page, the week rows BEFORE the trip's first day and AFTER its last day in which every cell would render blank (no day of the trip, no dated entry) are dropped,
// so the page starts at the trip's first row and ends at its last. A row with a trip day or an entry stays, blank cells and all, so the weekday columns never shift. items: optional, for the entries.
export function calendarRows(mode,trip,cursor,items=[]){
  const base=at(cursor||trip?.startDate||keyOf(new Date()));
  if(mode==='all'){const rows=tripWeekRows(trip);if(rows.length&&rows.length<=TRIP_GRID_MAX_ROWS)return {rows,paged:false}}
  const rows=monthWeeks(base.getFullYear(),base.getMonth());
  if(mode==='all'&&trip?.startDate&&trip?.endDate){
    const live=key=>(key>=trip.startDate&&key<=trip.endDate)||dayEntries(items,key).length>0;
    let from=0,to=rows.length;
    while(to-from>1&&rows[from].every(key=>!key||(key<trip.startDate&&!live(key))))from++;
    while(to-from>1&&rows[to-1].every(key=>!key||(key>trip.endDate&&!live(key))))to--;
    return {rows:rows.slice(from,to),paged:true};
  }
  return {rows,paged:true};
}
// Which part of the day a time belongs to: no time or before 12:00 = morning, 12:00-16:59 = noon, 17:00 on = evening.
export function dayPart(time){
  if(!time)return 'morning';
  const hour=Number(String(time).slice(0,2));
  return hour<12?'morning':hour<17?'noon':'evening';
}
export const DAY_PARTS=['morning','noon','evening'];
// A week as 7 rows of three part-of-day cells: the earliest entry of the slot and how many more share it.
export function weekMatrix(items,weekStart){
  return Array.from({length:7},(_,index)=>{
    const key=addDays(weekStart,index),entries=dayEntries(items,key),slots=DAY_PARTS.map(()=>[]);
    for(const entry of entries)slots[DAY_PARTS.indexOf(dayPart(entry.time))].push(entry);
    return {key,entries,cells:slots.map(list=>list.length?{entry:list[0],more:list.length-1}:null)};
  });
}
// Up to `max` category chips for a day; past the cap the last slot becomes a "+N".
export function dayChips(entries,max=4){
  const cats=entries.map(entry=>categoryOf(entry.item));
  return cats.length<=max?{cats,more:0}:{cats:cats.slice(0,max-1),more:cats.length-(max-1)};
}
// "45 דק׳", "שעה", "שעה וחצי", "שעתיים", "3 שע׳", "2 שע׳ 10 דק׳".
export function durationText(minutes){
  const total=Math.round(minutes);
  if(!(total>0))return '';
  const hours=Math.floor(total/60),rest=total%60;
  if(!hours)return `${rest} דק׳`;
  if(rest===0)return hours===1?'שעה':hours===2?'שעתיים':`${hours} שע׳`;
  if(rest===30)return hours===1?'שעה וחצי':`${hours} שע׳ וחצי`;
  return `${hours} שע׳ ${rest} דק׳`;
}
const minutesOf=time=>/^\d\d:\d\d$/.test(time||'')?Number(time.slice(0,2))*60+Number(time.slice(3,5)):null;
// How long an event lasts, when it has a start and an end time on the same day.
export function entryMinutes(entry){
  if(entry?.role!=='item')return null;
  const {startAt,endAt}=entry.item;
  if(!hasTime(startAt)||!hasTime(endAt)||dayOf(startAt)!==dayOf(endAt))return null;
  const minutes=minutesOf(timeText(endAt))-minutesOf(timeText(startAt));
  return minutes>0?minutes:null;
}
// Free time after each entry (array of length n-1): only when this entry has a known end and the next one a start, and the gap is 20+ minutes.
export function dayGaps(entries){
  return entries.slice(0,-1).map((entry,index)=>{
    const next=entries[index+1],duration=entryMinutes(entry),start=minutesOf(entry.time),upcoming=minutesOf(next.time);
    if(duration===null||start===null||upcoming===null)return null;
    const gap=upcoming-(start+duration);
    return gap>=20?gap:null;
  });
}
// done / next / upcoming for each entry of `key`; only today has done and next. `now` is a Date.
export function entryStates(entries,key,now=new Date()){
  if(key!==keyOf(now))return entries.map(()=> 'upcoming');
  const nowMin=now.getHours()*60+now.getMinutes();
  const nextIndex=entries.findIndex(entry=>{const minutes=minutesOf(entry.time);return minutes!==null&&minutes>=nowMin});
  return entries.map((entry,index)=>{
    if(index===nextIndex)return 'next';
    const minutes=minutesOf(entry.time);
    return minutes!==null&&minutes<nowMin?'done':'upcoming';
  });
}
// The next entry from now on inside the trip: later today, else the first entry of the next day that has one.
export function nextEntry(items,trip,now=new Date()){
  const todayKey=keyOf(now),nowMin=now.getHours()*60+now.getMinutes(),end=trip?.endDate;
  if(!end)return null;
  let key=trip.startDate&&todayKey<trip.startDate?trip.startDate:todayKey;
  for(let guard=0;key<=end&&guard<400;guard++,key=addDays(key,1)){
    const entries=dayEntries(items,key).filter(entry=>key!==todayKey||(minutesOf(entry.time)!==null&&minutesOf(entry.time)>=nowMin));
    if(entries.length)return {entry:entries[0],key,isToday:key===todayKey};
  }
  return null;
}
// Where "today" stands against the trip: before (days until it starts), during (day N of M, days left), after.
export function tripProgress(trip,todayKey){
  if(!trip?.startDate||!trip?.endDate)return {phase:'none'};
  const total=daysBetween(trip.startDate,trip.endDate)+1;
  if(todayKey<trip.startDate)return {phase:'before',total,until:daysBetween(todayKey,trip.startDate)};
  if(todayKey>trip.endDate)return {phase:'after',total};
  const day=daysBetween(trip.startDate,todayKey)+1;
  return {phase:'during',total,day,left:total-day};
}
// A day inside the trip with nothing on it: no event, no check-in or check-out.
export const isFreeDay=(items,key)=>dayEntries(items,key).length===0;
// The three tiles of the trip view: flights, hotel stays, free days.
export function tripStats(items,stays,trip){
  const dated=(items||[]).filter(item=>item.startAt&&!['none','entire'].includes(item.schedule));
  const flights=dated.filter(item=>item.type==='flight'&&(!trip?.startDate||dayOf(item.startAt)>=trip.startDate)&&(!trip?.endDate||dayOf(item.startAt)<=trip.endDate)).length;
  let free=0;
  if(trip?.startDate&&trip?.endDate)for(let key=trip.startDate;key<=trip.endDate;key=addDays(key,1))if(isFreeDay(items,key))free++;
  // 1.3 round 1 (finding 19): a hotel saved with a date but no check-out is not a "stay" (no range) yet it is a hotel of the trip; count both, never fewer than the stays
  const hotelItems=dated.filter(item=>item.type==='hotel'&&(!trip?.startDate||dayOf(item.startAt)>=trip.startDate)&&(!trip?.endDate||dayOf(item.startAt)<=trip.endDate)).length;
  return {flights,hotels:Math.max((stays||[]).filter(stay=>stay.type==='hotel').length,hotelItems),free};
}

// ---- 0.9.4.1 (stays strip): where the nights of the trip are spent, as one proportional strip -- hotel runs and the nights with no hotel --
// plus a thin lane per non-hotel stay (a rental). Replaces the per-week stay bands under the calendar.
export function stayStrip(stays,trip,todayKey){
  if(!trip?.startDate||!trip?.endDate)return null;
  const nights=daysBetween(trip.startDate,trip.endDate);
  if(nights<1)return null;
  const hotels=(stays||[]).filter(stay=>stay.type==='hotel');
  const segments=[];
  for(let index=0;index<nights;index++){
    const key=addDays(trip.startDate,index),stay=hotels.find(candidate=>dayOf(candidate.startAt)<=key&&key<dayOf(candidate.endAt))||null,last=segments[segments.length-1];
    if(last&&(last.stay?.id||null)===(stay?.id||null))last.nights++;
    else segments.push({stay,from:key,nights:1});
  }
  for(const segment of segments)segment.to=addDays(segment.from,segment.nights);
  const lanes=(stays||[]).filter(stay=>stay.type!=='hotel').map(stay=>{
    const start=Math.max(0,daysBetween(trip.startDate,dayOf(stay.startAt))),end=Math.min(nights,daysBetween(trip.startDate,dayOf(stay.endAt)));
    return end>start?{stay,from:dayOf(stay.startAt),to:dayOf(stay.endAt),right:start/nights*100,width:(end-start)/nights*100}:null;
  }).filter(Boolean).slice(0,2);
  const todayIndex=daysBetween(trip.startDate,todayKey);
  const marker=todayKey>=trip.startDate&&todayIndex<nights?(todayIndex+0.5)/nights*100:null;
  return {nights,segments,lanes,marker,hotelCount:new Set(segments.filter(segment=>segment.stay).map(segment=>segment.stay.id)).size,hotelNights:segments.filter(segment=>segment.stay).reduce((sum,segment)=>sum+segment.nights,0)};
}

// 0.9.4.1 (QA P94.1-P3): the cursor a horizontal swipe moves to -- a day or a week at a time -- or null when that would leave the trip.
export function swipeCursor(mode,cursor,trip,direction){
  if(mode==='day'){
    const key=addDays(cursor,direction);
    return (trip?.startDate&&key<trip.startDate)||(trip?.endDate&&key>trip.endDate)?null:key;
  }
  if(mode==='week'){
    const key=addDays(cursor,7*direction),[from,to]=ribbonRange('week',key);
    return (trip?.startDate&&to<trip.startDate)||(trip?.endDate&&from>trip.endDate)?null:key;
  }
  if(mode==='all'&&calendarRows('all',trip,cursor).paged){
    const key=shiftTimeline(cursor,mode,direction);
    return (trip?.startDate&&key.slice(0,7)<trip.startDate.slice(0,7))||(trip?.endDate&&key.slice(0,7)>trip.endDate.slice(0,7))?null:key;
  }
  return null;
}
