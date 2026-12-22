// Release 1.4: the markup of האתגר היומי (frames 1-8 of MOCKUP_DAILY_CHALLENGE_1_4_V1.html; frame 9 is a link in today-after-trip). Markup only: v5-app.js owns the state, the actions, the camera and the server call.
// Every function takes {esc,tabler,...}; `ui` is the screen-only state (not saved): step ('' | 'where' | 'creating'), where ('plan' | 'here'), error, viewing (a date), busy.
import {DAILY_ID,DAILY_INSTRUCTIONS,KIND_CHIP_ICON,KIND_LABEL,canFinish,dayNumber,directionsUrl,distanceText,doneEntries,durationText,entryOn,mediaStateText,placeLabel,summaryLine} from './daily-challenge.js';

export const DAILY_TITLE='האתגר היומי';
export {DAILY_INSTRUCTIONS};
// a day before the trip starts (the home day) has no day number: the first day of the trip is day 1 (1.4 QA round 2, finding 6)
const dayLabel=(date,trip)=>{const label=new Intl.DateTimeFormat('he-IL',{weekday:'long',day:'numeric',month:'long'}).format(new Date(`${date}T12:00:00`));return `${trip?.startDate&&date>=trip.startDate?`יום ${dayNumber(trip,date)} · `:''}${label}`};
const timeLabel=iso=>iso?new Intl.DateTimeFormat('he-IL',{hour:'2-digit',minute:'2-digit'}).format(new Date(iso)):'';

const VENUE_LEAD={home:'משימת היערכות משפחתית, בבית',airport_out:'משימה משפחתית בשדה התעופה',airport_back:'המשימה האחרונה: בשדה התעופה, לפני החזרה'};
const VENUE_SUB={home:'היום שלפני הטיול: משהו קטן שעושים יחד בבית כדי להתכונן.',airport_out:'משימה קטנה שעושים יחד בטרמינל בזמן ההמתנה לטיסה.',airport_back:'משימה קטנה בטרמינל לפני הטיסה הביתה.'};
// ---- frames 1 and 6: the card on Today ----
export function todayCardHtml(model,{esc,tabler}){
  if(!model)return '';
  const head=`<div class="dc-card-head"><span class="dc-ico">${tabler('compass')}</span><b>${DAILY_TITLE}</b></div>`;
  if(model.state==='none'){
    // minimal: the title and the two actions only; the explanation lives on the challenge page, after they accept
    const create=model.online
      ?'<button class="btn game-primary" type="button" data-action="dc-open">יוצרים אתגר</button>'
      :'<button class="btn game-primary" type="button" disabled>יוצרים אתגר</button>';
    return `<section class="card dc-card" aria-label="${DAILY_TITLE}">${head}<div class="dc-card-actions dc-row2">${create}<button class="btn ghost" type="button" data-action="dc-skip-today">לא היום</button></div>${model.online?'':'<p class="dc-offline" role="status">צריך חיבור לאינטרנט כדי ליצור את האתגר.</p>'}</section>`;
  }
  if(model.state==='skipped')return `<section class="card dc-card dc-quiet" aria-label="${DAILY_TITLE}">${head}<b class="dc-state">${model.title}</b><p class="muted small">${model.text}</p></section>`;
  const link=model.state==='done'?'לצפייה':'לאתגר';
  return `<section class="card dc-card dc-${model.state}" aria-label="${DAILY_TITLE}">${head}<button class="dc-row" type="button" data-route="game" data-id="${DAILY_ID}"><span class="dc-row-main"><b>${esc(model.title)}</b><small>${esc(model.text)}</small></span><span class="dc-row-go">${link}</span></button></section>`;
}

// ---- frame 2: "ליד איפה?" ----
function whereHtml({esc,tabler,top,planList,ui,online,venue}){
  if(venue&&venue.venue)return `<section class="card dc-page">${top(DAILY_TITLE,'dc-back')}<h2 class="dc-h">${VENUE_LEAD[venue.venue]}</h2><p class="muted">${VENUE_SUB[venue.venue]}</p>${venue.venue!=='home'&&venue.airport?`<p class="dc-plan"><b>${esc(venue.airport)}</b></p>`:''}${ui.error?`<p class="dc-error" role="alert">${esc(ui.error)}</p>`:''}<div class="dc-safe"><b>בטוח ומתאים לילדים</b><span>${venue.venue==='home'?'בבית, עם מבוגר.':'בתוך הטרמינל, עם מבוגר, בלי לצלם אנשים זרים ובלי לצלם בבדיקות הביטחון.'}</span></div><button class="btn game-primary st-go" type="button" data-action="dc-create"${online?'':' disabled'}>יצירת האתגר</button><p class="dc-foot">${online?'אתגר אחד ביום · משתמש בקריאת AI אחת מתוך המכסה היומית המשותפת':'צריך חיבור לאינטרנט כדי ליצור את האתגר'}</p></section>`;
  const hasPlan=planList.length>0,where=ui.where==='here'||!hasPlan?'here':'plan';
  const option=(value,title,text,disabled=false)=>`<button class="dc-option${where===value?' on':''}" type="button" data-action="dc-where" data-v="${value}" aria-pressed="${where===value}"${disabled?' disabled':''}><span class="dc-radio" aria-hidden="true"></span><span class="dc-option-main"><b>${title}</b><small>${text}</small></span></button>`;
  const planText=hasPlan?`היום בתכנית: ${planList.slice(0,4).map(point=>esc(point.name||point.address)).join(' · ')}`:'אין היום פריט בתכנית שיש לו מקום.';
  return `<section class="card dc-page">${top(DAILY_TITLE,'dc-back')}<h2 class="dc-h">ליד איפה לחפש?</h2><p class="muted">נחפש מקום מעניין במרחק הליכה, עד קילומטר בערך.</p><div class="dc-options" role="group" aria-label="נקודת החיפוש">${option('plan','לפי התכנית של היום','האפליקציה בוחרת באקראי מקום אחד מהיום: המלון, מסעדה, אטרקציה או פעילות אחרת.',!hasPlan)}<p class="dc-plan muted small">${planText}</p>${option('here','לידנו עכשיו','לפי המיקום של הטלפון עכשיו. המיקום משמש לחיפוש הזה בלבד ולא נשמר.')}</div>${ui.error?`<p class="dc-error" role="alert">${esc(ui.error)}</p>`:''}<div class="dc-safe"><b>בטוח ומתאים לילדים</b><span>עם מבוגר, בלי מים, כבישים, גובה או בעלי חיים, ובלי לצלם אנשים זרים.</span></div><button class="btn game-primary st-go" type="button" data-action="dc-create"${online?'':' disabled'}>יצירת האתגר</button><p class="dc-foot">${online?'אתגר אחד ביום · משתמש בקריאת AI אחת מתוך המכסה היומית המשותפת':'צריך חיבור לאינטרנט כדי ליצור את האתגר'}</p></section>`;
}
function creatingHtml({top}){
  return `<section class="card dc-page">${top(DAILY_TITLE,'')}<p class="st-busy" role="status"><span class="tq-spin"></span>מחפשים מקום ומכינים את האתגר…</p></section>`;
}

// ---- frame 3: the offer ----
// The offer and the challenge page fit one phone screen (1.4 QA round 1, finding 2): `dc-fit` is the compact layout, the kind chip sits on the title row, the place is one block of text, and the safety line and the
// main buttons are in `dc-bar`, which stays above the bottom navigation: a very long task can scroll under it, the safety line and the buttons cannot. The task and the safety line are never shortened.
function placeBlock(entry,{esc,tabler}){
  const line=(name,detail)=>`<p class="dc-where"><span class="dc-pin">${tabler('pin')}</span><span><b>${esc(name)}</b>${detail?` <small>${detail}</small>`:''}</span></p>`;
  if(entry.venue)return line(placeLabel(entry),'');
  if(entry.place)return line(entry.place.name,`${esc(distanceText(entry.place))} · <span class="dc-verified">${tabler('check')} המקום נבדק ב-Google Maps</span>`);
  return line(entry.placeKind,'סוג מקום · הכפתור "איך מגיעים" פותח חיפוש ב-Google Maps');
}
function chipHtml(entry,c){return `<span class="dc-chip">${c.tabler(KIND_CHIP_ICON[entry.kind]||'compass')} ${KIND_LABEL[entry.kind]||''}</span>`}
const isLongTask=entry=>String(entry.task||'').length>120;
const fitClass=entry=>`card dc-page dc-fit${isLongTask(entry)?' dc-long':''}`;
function offerHtml(entry,c){
  const {esc,top}=c;
  return `<section class="${fitClass(entry)}">${top(DAILY_TITLE,'dc-back',chipHtml(entry,c))}<p class="dc-lead dc-extra">האתגר של היום מוכן</p><h2 class="dc-h">${esc(entry.title)}</h2><p class="dc-task">${esc(entry.task)}</p>${placeBlock(entry,c)}<p class="muted small dc-extra">מה צריך: טלפון למצלמה, ומבוגר איתכם.</p><div class="dc-bar"><p class="dc-safety">${esc(entry.safety)}</p><div class="dc-row2 dc-card-actions"><button class="btn game-primary st-go" type="button" data-action="dc-accept">מקבלים את האתגר</button><button class="btn ghost" type="button" data-action="dc-skip">לא היום</button></div></div><p class="dc-foot dc-extra">אתגר אחד ביום: בלי אתגר היום, מחר מחכה לכם אתגר חדש.</p></section>`;
}

// ---- frame 4: the challenge page ----
function mediaPreview(entry,c){
  const media=entry.media;if(!media)return '';
  const url=c.mediaUrls.get(media.path);
  const inner=media.type==='video'
    ?`<span class="dc-media-box video" data-media-path="${c.esc(media.path)}" data-media-type="video">${url?`<video src="${url}" playsinline controls preload="metadata"></video>`:'<span class="dc-media-wait">הסרטון נשמר</span>'}</span>`
    :`<span class="dc-media-box" data-media-path="${c.esc(media.path)}" data-media-type="photo">${url?`<img src="${url}" alt="התמונה של האתגר">`:''}</span>`;
  return `<div class="dc-media">${inner}${media.pending?`<small class="dc-pending">${mediaStateText(media)}</small>`:''}</div>`;
}
// the same photo or video as a small button on the challenge page; a tap opens it full screen (the viewer of the history list)
function mediaThumb(entry,c){
  const media=entry.media;if(!media)return '';
  const url=c.mediaUrls.get(media.path),video=media.type==='video';
  return `<button class="dc-mini" type="button" data-action="dc-view" data-date="${c.esc(entry.date)}" aria-label="${video?'צפייה בסרטון':'צפייה בתמונה'} במסך מלא"><span class="dc-mini-box" data-media-path="${c.esc(media.path)}" data-media-type="${media.type}">${url?(video?`<video src="${url}" playsinline muted preload="metadata"></video><i class="dc-play" aria-hidden="true">${c.tabler('camera')}</i>`:`<img src="${url}" alt="">`):''}</span><span class="dc-mini-text"><b>${video?'הסרטון נשמר':'התמונה נשמרה'}</b><small>${media.pending?`<span class="dc-pending">${mediaStateText(media)}</span> · `:''}לחיצה פותחת במסך מלא</small></span></button>`;
}
function acceptedHtml(entry,c){
  const {esc,tabler,top,ui}=c;
  const hasMedia=Boolean(entry.media);
  const how=entry.venue?esc(placeLabel(entry)):entry.place?`${esc(entry.place.name)} · ${esc(distanceText(entry.place))}`:`${esc(entry.placeKind)} · חיפוש ב-Google Maps`;
  return `<section class="${fitClass(entry)}">${top(DAILY_TITLE,'dc-back',chipHtml(entry,c))}<h2 class="dc-h">${esc(entry.title)}</h2><p class="muted small dc-extra">האתגר של היום${entry.acceptedAt?` · קיבלתם אותו ב-${timeLabel(entry.acceptedAt)}`:''}</p>
<ol class="dc-steps">${entry.venue?`<li><b>איפה: ${how}</b></li>`:`<li><div class="dc-go"><b>מגיעים למקום</b><a class="btn ghost dc-maps" href="${esc(directionsUrl(entry))}" target="_blank" rel="noopener noreferrer" aria-label="איך מגיעים (Google Maps${entry.place?', הליכה':''})">${tabler('pin')} איך מגיעים</a></div><p class="dc-how">${how}</p></li>`}
<li><b>המשימה</b><p class="dc-task">${esc(entry.task)}</p></li>
<li class="dc-last${hasMedia||ui.mediaError?'':' dc-empty'}"><b>מצלמים ומסיימים</b>${hasMedia?mediaThumb(entry,c):'<p class="dc-hint">"ביצענו!" נפתח אחרי שמוסיפים תמונה או וידאו</p>'}${ui.mediaError?`<p class="dc-error" role="alert">${esc(ui.mediaError)}</p>`:''}</li></ol>
<div class="dc-bar"><p class="dc-safety">${esc(entry.safety)}</p><div class="dc-capture"><button class="btn ghost" type="button" data-action="dc-photo"${ui.busy?' disabled':''}>${tabler('camera')} ${hasMedia&&entry.media.type==='photo'?'צילום מחדש':'צילום תמונה'}</button><button class="btn ghost" type="button" data-action="dc-video"${ui.busy?' disabled':''}>${tabler('camera')} ${hasMedia&&entry.media.type==='video'?'צילום מחדש':'צילום וידאו'}</button></div><button class="btn game-primary st-go" type="button" data-action="dc-done"${canFinish(entry)?'':' disabled'}>ביצענו!</button></div><input type="file" id="dc-video-file" accept="video/*" capture="environment" hidden><input type="file" id="dc-photo-file" accept="image/*" capture="environment" hidden></section>`;
}

// ---- frame 5: done ----
function doneHtml(entry,c){
  const {esc,top,trip,todayKey,daily}=c;
  return `<section class="card dc-page dc-done">${top(DAILY_TITLE,'dc-back')}<p class="dc-lead">ביצענו!</p><h2 class="dc-h">${esc(entry.title)}</h2>${mediaPreview(entry,c)}<p class="muted">${esc(placeLabel(entry))} · ${esc(dayLabel(entry.date,null))}${entry.doneAt?` · ${timeLabel(entry.doneAt)}`:''}</p><p class="dc-count"><b>${summaryLine(daily,trip,todayKey)}</b></p><p class="muted">מחר מחכה לכם אתגר חדש.</p></section>`;
}
function skippedHtml(c){
  return `<section class="card dc-page">${c.top(DAILY_TITLE,'dc-back')}<p class="dc-lead">אין אתגר היום</p><p class="muted">מחר מחכה לכם אתגר חדש.</p></section>`;
}
function noneHtml(c){
  const {top,online}=c;
  return `<section class="card dc-page">${top(DAILY_TITLE,'dc-back')}<p class="dc-lead">${VENUE_LEAD[c.venue?.venue]||'משימה משפחתית אחת להיום, ליד מקום שתבחרו'}</p><p class="muted">${VENUE_SUB[c.venue?.venue]||'מקום אמיתי במרחק הליכה, ומשימה שעושים יחד: צילום, טעימה, יצירה או גילוי.'}</p>${online?'<button class="btn game-primary st-go" type="button" data-action="dc-open">יוצרים אתגר</button>':'<p class="dc-offline" role="status">צריך חיבור לאינטרנט כדי ליצור את האתגר. נסו שוב כשיש קליטה.</p>'}<button class="btn ghost" type="button" data-action="dc-skip-today">לא היום</button><p class="dc-foot">צריך חיבור לאינטרנט · אתגר אחד ביום</p></section>`;
}

// ---- frame 8: האתגרים שביצענו (always under today's state) ----
export function historyHtml(c){
  const {esc,tabler,daily,trip,todayKey}=c,list=doneEntries(daily);
  if(!list.length)return '';
  const rows=list.map(entry=>{
    const media=entry.media,thumb=media?`<span class="dc-thumb" data-media-path="${esc(media.path)}" data-media-type="${media.type}">${media.type==='video'?`<i class="dc-play" aria-hidden="true">${tabler('camera')}</i>`:''}</span>`:'<span class="dc-thumb"></span>';
    const extra=media?.type==='video'&&media.seconds?` · וידאו ${durationText(media.seconds)}`:'';
    return `<li><button class="dc-hrow" type="button" data-action="dc-view" data-date="${esc(entry.date)}" aria-label="${esc(entry.title)}">${thumb}<span class="dc-hrow-main"><b>${esc(entry.title)}</b><small>${esc(placeLabel(entry))} · ${KIND_LABEL[entry.kind]||''}</small><small>${esc(dayLabel(entry.date,trip))}${extra}${media?.pending?` · ${mediaStateText(media)}`:''}</small></span></button></li>`;
  }).join('');
  return `<section class="dc-history" aria-labelledby="dc-history-h"><h3 id="dc-history-h">האתגרים שביצענו</h3><p class="muted small">${summaryLine(daily,trip,todayKey)}</p><ul class="dc-hlist">${rows}</ul><p class="muted small">לחיצה על שורה פותחת את התמונה או הווידאו במסך מלא.</p></section>`;
}
// full screen photo or video
export function viewerHtml(c){
  const entry=c.ui.viewing?entryOn(c.daily,c.ui.viewing):null;if(!entry?.media)return '';
  const url=c.mediaUrls.get(entry.media.path),{esc}=c;
  const body=entry.media.type==='video'?(url?`<video src="${url}" playsinline controls autoplay></video>`:'<p>הסרטון נטען…</p>'):(url?`<img src="${url}" alt="${esc(entry.title)}">`:'<p>התמונה נטענת…</p>');
  return `<div class="dc-viewer" role="dialog" aria-modal="true" aria-label="${esc(entry.title)}"><div class="dc-viewer-top"><b>${esc(entry.title)}</b><button class="dc-viewer-close" type="button" data-action="dc-view-close" aria-label="סגירה">✕</button></div><div class="dc-viewer-body" data-media-path="${esc(entry.media.path)}" data-media-type="${entry.media.type}">${body}</div></div>`;
}

// The page the game opens: the step the family is in, then the history.
export function dailyPage(c){
  const {daily,todayKey,ui}=c,entry=entryOn(daily,todayKey);
  let page;
  if(ui.step==='creating')return creatingHtml(c);
  if(ui.step==='where')page=whereHtml(c);
  else if(!entry)page=noneHtml(c);
  else if(entry.status==='offered'&&entry.title)page=offerHtml(entry,c);
  else if(entry.status==='accepted')page=acceptedHtml(entry,c);
  else if(entry.status==='done')page=doneHtml(entry,c);
  else page=skippedHtml(c);
  return `${page}${historyHtml(c)}${viewerHtml(c)}`;
}
