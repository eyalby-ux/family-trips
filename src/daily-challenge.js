// Release 1.4: האתגר היומי (the Daily Challenge) -- the pure rules on the phone: what is kept on the trip, the day's state, the Today card, the history, the media rules.
// No DOM, no network: v5-app.js draws it (daily-challenge-view.js holds the markup) and game-content-client.js asks the server (netlify/functions/_shared/daily-challenge.mjs).
// Everything lives on the game's own record (game.daily), like Bingo's boards, so every family member sees the same list. The phone's location is never kept anywhere here.
import {tripProgress} from './timeline-view.js';

export const DAILY_ID='game-daily-challenge';
export const VIDEO_MAX_BYTES=50*1024*1024,VIDEO_MAX_SECONDS=65;    // "about 60 seconds": a little room for a phone's own rounding
export const PHOTO_ACCEPT='image/*',VIDEO_ACCEPT='video/*';
export const KIND_LABEL={photo:'צילום במקום',taste:'טעימה',make:'יצירה',find:'גילוי'};
export const KIND_CHIP_ICON={photo:'camera',taste:'utensils',make:'wand',find:'eye'};
export const DAILY_INSTRUCTIONS='פעם ביום אפשר ליצור אתגר אחד לכל המשפחה: מקום אמיתי במרחק הליכה, ומשימה שעושים יחד: צילום, טעימה, יצירה או גילוי. מקבלים את האתגר, הולכים, מצלמים תמונה או וידאו ולוחצים "ביצענו!". האתגרים שביצענו נשמרים כאן.';
export const STATUSES=['offered','accepted','done','skipped'];

const clip=(value,max)=>String(value??'').replace(/[ \t]+/g,' ').trim().slice(0,max);
const isObject=value=>value&&typeof value==='object'&&!Array.isArray(value);
const validDay=value=>/^\d{4}-\d{2}-\d{2}$/.test(String(value||''));
const iso=value=>{const time=Date.parse(value);return Number.isNaN(time)?'':new Date(time).toISOString()};

export const emptyDaily=()=>({days:{}});
const cleanPlace=raw=>{
  if(!isObject(raw)||!raw.id||!raw.name)return null;
  const lat=Number(raw.lat),lng=Number(raw.lng);
  return {id:clip(raw.id,120),name:clip(raw.name,80),address:clip(raw.address,160),lat:Number.isFinite(lat)?lat:null,lng:Number.isFinite(lng)?lng:null,mapsUri:/^https:\/\//.test(String(raw.mapsUri||''))?String(raw.mapsUri).slice(0,300):'',distanceM:Math.max(0,Math.round(Number(raw.distanceM)||0)),walkMin:Math.max(1,Math.round(Number(raw.walkMin)||1)),openNow:raw.openNow===true};
};
const cleanMedia=raw=>{
  if(!isObject(raw)||!raw.path||!['photo','video'].includes(raw.type))return null;
  return {type:raw.type,path:clip(raw.path,300),pending:raw.pending===true,v:Math.floor(Number(raw.v))||0,seconds:raw.type==='video'?Math.max(0,Math.round(Number(raw.seconds)||0)):0,size:Math.max(0,Math.floor(Number(raw.size))||0)};
};
function cleanEntry(date,raw){
  if(!validDay(date)||!isObject(raw))return null;
  const status=STATUSES.includes(raw.status)?raw.status:'';if(!status)return null;
  const base={id:`dc-${date}`,date,status,createdAt:iso(raw.createdAt),acceptedAt:iso(raw.acceptedAt),doneAt:iso(raw.doneAt),skippedAt:iso(raw.skippedAt)};
  if(!raw.title){return status==='skipped'?base:null}                // a day rejected before the challenge was made has no challenge at all
  const kind=KIND_LABEL[raw.kind]?raw.kind:'find';
  const venue=['home','airport'].includes(raw.venue)?raw.venue:'';
  return {...base,pointType:venue?'venue':raw.pointType==='here'?'here':'plan',venue,venueName:venue==='airport'?clip(raw.venueName,80):'',kind,title:clip(raw.title,60),task:clip(raw.task,360),safety:clip(raw.safety,220),place:cleanPlace(raw.place),placeKind:clip(raw.placeKind,40),mapsQuery:clip(raw.mapsQuery,60),
    anchor:isObject(raw.anchor)&&Number.isFinite(Number(raw.anchor.lat))&&Number.isFinite(Number(raw.anchor.lng))?{lat:Number(raw.anchor.lat),lng:Number(raw.anchor.lng)}:null,media:cleanMedia(raw.media)};
}
// Whatever is saved is cleaned on every load: a damaged record never breaks the game page.
export function normalizeDaily(raw){
  const days={};
  for(const [date,entry] of Object.entries(isObject(raw?.days)?raw.days:{})){const clean=cleanEntry(date,entry);if(clean)days[date]=clean}
  return {days};
}

// ---- the state of a day ----
export const entryOn=(daily,date)=>daily?.days?.[date]||null;
// an offered or accepted challenge that was not finished by midnight (trip time) is "expired": the next day starts fresh
export const isExpired=(entry,todayKey)=>Boolean(entry)&&['offered','accepted'].includes(entry.status)&&entry.date<todayKey;
// none | offered | accepted | done | skipped (-> "אין אתגר היום")
export function cardState(daily,todayKey){
  const entry=entryOn(daily,todayKey);
  return entry?entry.status:'none';
}
export const doneEntries=daily=>Object.values(daily?.days||{}).filter(entry=>entry.status==='done'&&entry.title).sort((a,b)=>b.date.localeCompare(a.date));
export const doneCount=daily=>doneEntries(daily).length;
export const withMediaPending=daily=>doneEntries(daily).filter(entry=>entry.media?.pending);
// repeat prevention: everything offered on this trip, sent to the server with the next request
export function offeredHistory(daily){
  const placeIds=[],titles=[];
  for(const entry of Object.values(daily?.days||{}))if(entry.title){titles.push(entry.title);if(entry.place?.id)placeIds.push(entry.place.id)}
  return {placeIds:placeIds.slice(-200),titles:titles.slice(-200)};
}

// ---- changes (each returns a new daily; the server's challenge is joined to the day, never duplicated) ----
export function addOffer(daily,challenge,now=new Date()){
  const date=String(challenge?.date||'');if(!validDay(date))return daily;
  const current=entryOn(daily,date);
  if(current&&current.title)return daily;                       // a second phone got the same challenge: one per day
  const clean=cleanEntry(date,{...challenge,status:current?.status==='skipped'?'skipped':'offered',createdAt:now.toISOString(),skippedAt:current?.skippedAt});
  return clean?{days:{...daily.days,[date]:clean}}:daily;
}
export function accept(daily,date,now=new Date()){
  const entry=entryOn(daily,date);if(!entry||entry.status!=='offered')return daily;
  return {days:{...daily.days,[date]:{...entry,status:'accepted',acceptedAt:now.toISOString()}}};
}
// "לא היום": ends the day's challenge, before it exists or after it was offered. There is no second try that day.
export function skip(daily,date,now=new Date()){
  const entry=entryOn(daily,date);
  if(entry?.status==='done')return daily;
  return {days:{...daily.days,[date]:{...(entry||{id:`dc-${date}`,date}),status:'skipped',skippedAt:now.toISOString()}}};
}
export function complete(daily,date,media,now=new Date()){
  const entry=entryOn(daily,date);if(!entry||entry.status!=='accepted'||!cleanMedia(media))return daily;
  return {days:{...daily.days,[date]:{...entry,status:'done',doneAt:now.toISOString(),media:cleanMedia(media)}}};
}
export function setMedia(daily,date,patch){
  const entry=entryOn(daily,date);if(!entry||!entry.media)return daily;
  return {days:{...daily.days,[date]:{...entry,media:cleanMedia({...entry.media,...patch})}}};
}
// the photo or video is added while the challenge is accepted (before "ביצענו!"); it is kept on the entry
export function attachMedia(daily,date,media){
  const entry=entryOn(daily,date);if(!entry||entry.status!=='accepted'||!cleanMedia(media))return daily;
  return {days:{...daily.days,[date]:{...entry,media:cleanMedia(media)}}};
}
export const canFinish=entry=>Boolean(entry)&&entry.status==='accepted'&&Boolean(entry.media);

// ---- the Today card: only on a trip in progress; every other state of the trip shows Today exactly as in 1.3 ----
export function todayCard({trip,items,daily,todayKey,online=true}){
  const day=challengeDay({trip,items,todayKey});
  if(!day.venue&&tripProgress(trip,todayKey).phase!=='during')return null;      // the ordinary day needs a trip in progress; home and airport days are the only ones outside it
  const entry=entryOn(daily,todayKey),state=cardState(daily,todayKey);
  if(state==='none')return {state:'none',online,venue:day.venue};
  if(state==='skipped')return {state,title:'אין אתגר היום',text:'מחר מחכה לכם אתגר חדש.'};
  if(state==='offered')return {state,title:'האתגר של היום מוכן',text:entry.title,entry};
  if(state==='accepted')return {state,title:'האתגר של היום',text:[entry.title,placeLabel(entry)].filter(Boolean).join(' · '),entry};
  return {state:'done',title:'האתגר של היום בוצע',text:`${entry.title} · מחר אתגר חדש`,entry};
}
// What the day is: the day before the trip (a readiness task at home), the first or the last flight day (a task in the airport), or an ordinary day of the trip.
const dayOfIso=value=>String(value||'').slice(0,10);
const addDays=(key,n)=>new Date(Date.parse(`${key}T00:00:00Z`)+n*86400000).toISOString().slice(0,10);
// the departure airport written in a flight's location ("TLV → BKK" or "נתב\"ג"): the part before an arrow or a dash; '' when there is none
export function departureAirport(item){
  // a flight read from a ticket by Smart Import keeps the airport it leaves from (name, code, terminal) on the item: use it first
  const known=item?.details?.departureAirport,name=clip(known?.name,60),code=clip(known?.code,6);
  if(name||code)return clip(name&&code&&!name.includes(code)?`${name} (${code})`:name||code,80);
  const text=clip(item?.location,100);if(!text)return '';
  return clip(text.split(/\s*(?:→|←|->|–|—|\s-\s)\s*/)[0],60);
}
// The trip's own flights, and its first day: the first flight's day when it is on or before the trip start (a flight the evening before), else the trip start.
function tripFlights({trip,items}){
  // only the trip's own flights: a flight dated far outside the trip (a leftover, a typo) must not become the "first" or "last" one
  const from=trip?.startDate?addDays(trip.startDate,-1):'',to=trip?.endDate?addDays(trip.endDate,1):'9999-12-31';
  const flights=(items||[]).filter(item=>item.type==='flight'&&item.startAt&&dayOfIso(item.startAt)>=from&&dayOfIso(item.startAt)<=to).sort((a,b)=>String(a.startAt).localeCompare(String(b.startAt)));
  return flights;
}
export function departureDay({trip,items}){
  const first=tripFlights({trip,items})[0],outDay=first?dayOfIso(first.startAt):'';
  return outDay&&trip?.startDate&&outDay<=trip.startDate?outDay:trip?.startDate||'';
}
export function challengeDay({trip,items,todayKey}){
  const flights=tripFlights({trip,items});
  const first=flights[0],last=flights.length>1?flights[flights.length-1]:null;
  const outDay=first?dayOfIso(first.startAt):'',backDay=last&&dayOfIso(last.startAt)!==outDay?dayOfIso(last.startAt):'';
  if(outDay&&todayKey===outDay)return {venue:'airport_out',airport:departureAirport(first)};
  if(backDay&&todayKey===backDay)return {venue:'airport_back',airport:departureAirport(last)};
  // the home task is the day before the departure (the trip's first day, as departureDay says)
  const departure=departureDay({trip,items});
  if(departure&&todayKey===addDays(departure,-1))return {venue:'home',airport:''};
  return {venue:'',airport:''};
}
export const placeLabel=entry=>entry?.place?.name||entry?.placeKind||(entry?.venue==='home'?'בבית':entry?.venue==='airport'?(entry.venueName?`שדה התעופה · ${entry.venueName}`:'שדה התעופה'):'');
export const dayNumber=(trip,date)=>Math.max(1,Math.round((Date.parse(`${date}T00:00:00Z`)-Date.parse(`${trip.startDate}T00:00:00Z`))/86400000)+1);
// "3 בוצעו מתוך 3 ימים": days of the trip so far (today included, never more than the trip's length)
export function daysSoFar(trip,todayKey){const progress=tripProgress(trip,todayKey);return progress.phase==='during'?progress.day:progress.phase==='after'?progress.total:0}
export function summaryLine(daily,trip,todayKey){
  const count=doneCount(daily),days=daysSoFar(trip,todayKey);
  return count?`${count===1?'אתגר אחד בוצע':`${count} בוצעו`}${days?` מתוך ${days} ימים`:''}`:'עוד לא ביצעתם אתגר';
}

// ---- where to search ----
// today's plan items that have a place: the hotel the family sleeps in, and any item with a location (restaurant, attraction, activity)
export function planPoints(items,todayKey){
  const out=[],seen=new Set(),add=item=>{
    const name=clip(item?.title,100),address=clip(item?.location,160);
    if(!name&&!address)return;if(!address&&item.type!=='hotel'&&!/\S/.test(name))return;
    const key=`${name}|${address}`;if(seen.has(key))return;seen.add(key);out.push({name,address,type:item.type||'',title:name});
  };
  const day=item=>String(item?.startAt||'').slice(0,10);
  for(const item of items||[]){
    if(item.type==='hotel'&&day(item)&&day(item)<=todayKey&&(!item.endAt||String(item.endAt).slice(0,10)>=todayKey))add(item);
    else if(day(item)===todayKey&&item.location&&item.type!=='flight'&&item.type!=='contact'&&item.type!=='insurance')add(item);
  }
  return out;
}
export const pickPlanPoint=(points,random=Math.random)=>points.length?points[Math.min(points.length-1,Math.floor(random()*points.length))]:null;
// What one create request carries. `locate` (the phone's permission prompt) is called ONLY for "לידנו עכשיו" on an ordinary day: a home or airport day needs no point at all, so it never asks and sends neither `here` nor `plan`
// (1.4 QA round 1, finding 1). `day` is challengeDay()'s answer. A location failure is thrown as it came; locationMessage() turns it into the text on screen.
export async function challengeRequest({day,where,points,locate,random=Math.random}){
  if(day?.venue)return {pointType:'venue',venue:day.venue,airport:day.airport||'',plan:null,here:null};
  if(where!=='here'&&points.length){const point=pickPlanPoint(points,random);return {pointType:'plan',venue:'',airport:'',plan:{name:point.name,address:point.address},here:null}}
  return {pointType:'here',venue:'',airport:'',plan:null,here:await locate()};
}
// The way out it offers must be open: today's plan is suggested only when the plan has a place (1.4 QA round 1, finding 4). code 1 = the permission was refused.
export function locationMessage(code,hasPlan){
  if(code===1)return hasPlan?'לא קיבלנו גישה למיקום. אפשר לחפש לפי התכנית של היום.':'לא קיבלנו גישה למיקום. אפשר לאפשר מיקום בהגדרות הטלפון ולנסות שוב.';
  return hasPlan?'לא הצלחנו לקבוע מיקום. נסו שוב, או חפשו לפי התכנית של היום.':'לא הצלחנו לקבוע מיקום. בדקו שהמיקום מופעל בטלפון ונסו שוב.';
}

// ---- Google Maps links (the family taps; nothing is fetched from Google here) ----
export function directionsUrl(entry){
  // The NAME as destination: with coordinates, Google Maps ignores the place id and names whatever else shares the building (1.4 QA, finding 10). Coordinates only when name or id is missing.
  if(entry?.place){const {name,id,lat,lng}=entry.place;return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name&&id?name:`${lat},${lng}`)}${id?`&destination_place_id=${encodeURIComponent(id)}`:''}&travelmode=walking`}
  const phrase=entry?.mapsQuery||entry?.placeKind||'';   // near a plan item: the viewport of that (public) place; near the family: Maps uses the phone's own location, nothing of it is kept here
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(entry?.anchor?`${phrase} @${entry.anchor.lat},${entry.anchor.lng}`:phrase)}`;
}
export const distanceText=place=>place?`${place.distanceM>=1000?`${(place.distanceM/1000).toFixed(1)} ק״מ`:`${place.distanceM} מ׳`} · ${place.walkMin===1?'כדקה':`כ-${place.walkMin} דקות`} הליכה${place.openNow?' · פתוח עכשיו':''}`:'';

// ---- the photo or video ----
export const mediaPath=(tripId,date,type,ext,now=Date.now())=>`trips/${tripId}/sources/dc-${date}/${type}-${now.toString(36)}.${ext}`;
export const extensionOf=(file,type)=>{const fromType=String(file?.type||'').split('/')[1]?.split(';')[0]?.replace('quicktime','mov').replace('jpeg','jpg');return /^[a-z0-9]{2,5}$/.test(fromType||'')?fromType:type==='video'?'mp4':'jpg'};
export function checkVideo({size,seconds}){
  if(!(size>0))return {ok:false,reason:'empty'};
  if(size>VIDEO_MAX_BYTES)return {ok:false,reason:'size',message:`הסרטון גדול מדי (עד ${Math.round(VIDEO_MAX_BYTES/1048576)} מ״ב). צלמו סרטון קצר יותר.`};
  if(seconds>VIDEO_MAX_SECONDS)return {ok:false,reason:'seconds',message:'הסרטון ארוך מדי (עד כדקה). צלמו סרטון קצר יותר.'};
  return {ok:true};
}
// The same rule as 1.2's background document download: not on a connection the browser says is cellular or "data saver"; where it cannot tell (iPhone Safari) the video goes up as soon as the phone is online.
export const mayUploadVideoNow=({online=true,connection}={})=>Boolean(online)&&!(connection?.saveData||connection?.type==='cellular');
export const mayUploadPhotoNow=({online=true}={})=>Boolean(online);
export const mediaStateText=media=>media?.pending?'ממתין להעלאה':'';
export const durationText=seconds=>`${Math.floor(seconds/60)}:${String(Math.round(seconds%60)).padStart(2,'0')}`;
