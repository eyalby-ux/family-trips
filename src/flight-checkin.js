// Release 1.4.2: online check-in from the app. The link is typed by hand or read from the booking by Smart Import -- never built or guessed.
export const CHECKIN_LINK_ERROR='הקישור אינו תקין — למשל https://example.com';

// https only. A bare "airline.com/checkin" gets https://, like the other link fields; '' is fine (no link).
export function checkinLink(raw){
  const text=String(raw??'').trim();
  if(!text)return {ok:true,value:''};
  try{
    const url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(text)?text:`https://${text}`);
    return url.protocol==='https:'&&url.hostname.includes('.')&&!/\s/.test(text)?{ok:true,value:url.href}:{ok:false,value:''};
  }catch{return {ok:false,value:''}}
}
// what the screens may link to: stored values are checked again, any trip member can write an item
export const checkinUrlOf=item=>item?.type==='flight'?checkinLink(item.checkinUrl).value:'';

export function checkinButton(item,{esc,online,label='צ׳ק-אין לטיסה',variant=''}){
  const url=checkinUrlOf(item);
  if(!url)return '';
  if(!online)return `<button class="ci-btn ${variant}" type="button" disabled>צריך חיבור לאינטרנט</button>`;
  return `<a class="ci-btn ${variant}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`;
}
// the airline's page asks for it
export function bookingRow(item,{esc,canCopy},{bare=false}={}){ // bare: the details page already names the row
  const number=String(item?.confirmationNumber||'').trim();
  if(!number)return '';
  return `<div class="ci-booking${bare?' bare':''}"><span>${bare?'':'מספר הזמנה '}<bdi class="ci-number">${esc(number)}</bdi></span>${canCopy?`<button class="ci-copy" type="button" data-action="copy-booking" data-id="${esc(item.id)}">העתקה</button>`:''}</div>`;
}
// the day before: every flight of tomorrow that has a link, whatever else comes first that day (QA round 1, finding 1)
export const flightsTomorrow=(items,tomorrow,shownId)=>(items||[]).filter(item=>item.id!==shownId&&String(item.startAt||'').slice(0,10)===tomorrow&&checkinUrlOf(item))
  .sort((a,b)=>String(a.startAt).localeCompare(String(b.startAt)));
// the whole block under a flight on Today
export function checkinBlock(item,deps){
  const button=checkinButton(item,deps);
  if(!button)return '';
  return `<div class="ci-block">${button}${bookingRow(item,deps)}<small>נפתח באתר של חברת התעופה</small></div>`;
}
