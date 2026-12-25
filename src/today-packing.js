// Release 1.4.1: until the trip starts (the first flight's day included), Today's hero shows the packing list
// in place of the game suggestion. Read-only: counts and markup.
import {departureDay} from './daily-challenge.js';

const count=(items,name,id)=>({id,name,total:items.length,left:items.filter(item=>!item.done).length});

export function packingSummary({trip,items,todayKey,packing,participants}){
  const lastDay=departureDay({trip,items});
  if(!lastDay||todayKey>lastDay)return null;
  // items that belong only to people who are not "בטיול" are left out: no row shows them, so the list could never finish
  const going=new Set((participants||[]).filter(person=>person.active!==false).map(person=>person.id));
  const all=(packing||[]).flatMap(list=>list.items||[]).filter(item=>!(item.participantIds||[]).length||item.participantIds.some(id=>going.has(id)));
  // a row counts only its own items (Packing's participant view also lists the shared ones; this must not)
  const rows=[count(all.filter(item=>!(item.participantIds||[]).length),'משותף','shared'),
    ...(participants||[]).filter(person=>person.active!==false).map(person=>count(all.filter(item=>(item.participantIds||[]).includes(person.id)),person.name,person.id))];
  return {total:all.length,packed:all.filter(item=>item.done).length,rows};
}

export function packingHeroHtml(model,{esc}){
  if(!model)return '';
  const link='<button class="btn ghost" type="button" data-route="packing">לרשימת האריזה</button>';
  if(!model.total)return `<div class="today-packing"><p class="muted">עדיין אין פריטים באריזה</p>${link}</div>`;
  const done=model.packed===model.total,label=done?`הכול ארוז · ${model.total} מתוך ${model.total}`:`נארזו ${model.packed} מתוך ${model.total}`;
  const bar=(packed,total)=>`<span class="tp-bar" aria-hidden="true"><span style="width:${total?packed/total*100:100}%"></span></span>`;
  const head=`<div class="tp-head"><h3>רשימת האריזה</h3><span>${label}</span></div>${bar(model.packed,model.total)}`;
  if(done)return `<div class="today-packing">${head}${link}</div>`;
  const rows=model.rows.map(row=>`<button class="tp-row" type="button" data-action="today-packing" data-participant="${esc(row.id)}"><span class="tp-name">${esc(row.name)}</span>${bar(row.total-row.left,row.total)}<span class="tp-left${row.left?'':' tp-done'}">${row.left?`נשארו ${row.left}`:'הכול ארוז'}</span></button>`).join('');
  return `<div class="today-packing">${head}<div>${rows}</div><small class="muted">לחיצה על שורה פותחת את האריזה של אותו משתתף</small></div>`;
}

// Before the first day (not on it): how long until the trip, and the first thing in it.
export function countdownModel({trip,items,todayKey}){
  const firstDay=departureDay({trip,items});
  if(!firstDay||todayKey>=firstDay)return null;
  const days=Math.round((Date.parse(`${firstDay}T00:00:00Z`)-Date.parse(`${todayKey}T00:00:00Z`))/86400000);
  // insurance and contacts have dates too, but nobody starts a trip with them; earlier leftovers are not "in the trip"
  const inTrip=(items||[]).filter(item=>!['insurance','contact'].includes(item.type)&&String(item.startAt||'').slice(0,10)>=firstDay);
  // a hotel's default 12:00 must not come before the flight that gets you there (QA round 1, finding 1)
  const flightFirstDay=inTrip.some(item=>item.type==='flight'&&item.startAt.slice(0,10)===firstDay);
  const first=inTrip.filter(item=>!(flightFirstDay&&item.type==='hotel'&&item.startAt.slice(0,10)===firstDay))
    .sort((a,b)=>String(a.startAt).localeCompare(String(b.startAt)))[0]||null;
  const title=days===1?'הטיול מתחיל מחר':days===2?'הטיול מתחיל מחרתיים':`הטיול בעוד ${days} ימים`;
  return {days,title,firstDay,first};
}

const dayText=(date,options)=>new Intl.DateTimeFormat('he-IL',{...options,timeZone:'UTC'}).format(new Date(`${date}T00:00:00Z`));

export function countdownHtml(model,{esc,todayKey,icon,destination,extra}){
  if(!model)return '';
  const {first,firstDay,title}=model;
  const sub=[destination,dayText(firstDay,{weekday:'long',day:'numeric',month:'long'})].filter(Boolean).join(' · ');
  let row='';
  if(first){
    const date=first.startAt.slice(0,10),time=first.startAt.slice(11,16),away=Math.round((Date.parse(date)-Date.parse(todayKey))/86400000);
    const when=['הדבר הראשון בטיול',away===1?'מחר':away===2?'מחרתיים':dayText(date,{day:'numeric',month:'short'}),time].filter(Boolean).join(' · ');
    row=`<button class="cd-item" type="button" data-route="detail" data-id="${esc(first.id)}"><span class="cd-icon" aria-hidden="true">${icon(first.type)}</span><span class="cd-text"><small>${esc(when)}</small><b>${esc(first.title)}</b></span></button>${extra?extra(first):''}`;
  }
  return `<div class="countdown"><div><h3>${title}</h3><span class="cd-sub">${esc(sub)}</span></div>${row}</div>`;
}
