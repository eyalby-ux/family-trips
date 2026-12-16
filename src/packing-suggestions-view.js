// Beta 0.9.9: the screens of the Smart Packing List (mockup frames A-H of MOCKUP_SMART_PACKING_LIST_V1.html). Markup only: v5-app.js owns the state, the actions and the server call.
// Each screen takes one context object: {esc,tabler,top(title,action),ui,people(card),active(participants),categories,gate,online,palm}.
// `ui` is the screen-only state, never saved: {phase:''|'loading'|'review'|'empty'|'failed', cards, message, notice}. The pending cards are NOT kept (decision 7): leaving shows a notice instead.
import {approveAllLabel,approveLabel,approvableCards,canApprove} from './packing-suggestions.js';

export const ENTRY_TITLE='הצעות ציוד מבוססות AI';
export const ENTRY_SUBTITLE='מותאם ליעד, לתאריכים, למשתתפים ולתוכנית הטיול';
export const GATE_HINT='הוסיפו יעד לטיול כדי לקבל הצעות.';
export const OFFLINE_HINT='צריך חיבור לאינטרנט כדי לקבל הצעות.';
export const LEAVE_NOTICE='ההצעות שלא נבדקו לא נשמרו.';
export const SCREEN_TITLE='הצעות ציוד';
const MARK_LABEL='הצעה חכמה';

// the thin outline sparkle (about 10 px), drawn in the app's icon style: never an emoji
export const sparkle=tabler=>tabler('sparkle').replace('class="ti"','class="ti pk-spark"');
// the marker on an approved suggestion's row: smaller and lighter than the participant chip beside it
export const suggestionMark=tabler=>`<span class="pk-mark" role="img" aria-label="${MARK_LABEL}">${sparkle(tabler)}</span>`;

// frames A and B: the entry on the Packing page. No destination: disabled, with the hint. Offline: disabled too.
export function suggestEntry(c){
  const {esc,tabler,gate,online,ui}=c,allowed=gate.allowed&&online;
  const sub=!gate.allowed?GATE_HINT:!online?OFFLINE_HINT:ENTRY_SUBTITLE;
  const notice=ui.notice?`<p class="pk-notice" role="status"><span>${esc(ui.notice)}</span><button class="pk-notice-x" type="button" data-action="pk-notice-close" aria-label="סגירה">${tabler('x')}</button></p>`:'';
  return `${notice}<button class="pk-entry${allowed?'':' off'}" type="button" data-action="pk-open"${allowed?'':' disabled'}><span class="pk-entry-icon">${sparkle(tabler)}</span><span class="pk-entry-text"><b>${esc(ENTRY_TITLE)}</b><small>${esc(sub)}</small></span></button>`;
}

// frame D: the app's own loading indicator (the swaying palm), not a new component
export function loadingScreen(c){
  const {tabler,top,palm}=c;
  return `<section class="card pk-screen pk-loading">${top(SCREEN_TITLE,'pk-leave')}${palm({phrases:['בוחרים לפי היעד והתאריכים','מתאימים למשתתפים','מכינים טיוטה'],label:'מכינים הצעות ציוד…',note:'מתבסס על היעד, התאריכים, המשתתפים והפעילויות בתוכנית הטיול. זה יכול לקחת כמה שניות.'})}</section>`;
}

// the controls of a card by scope: shared has none; one is a single choice (cleared = shared); each is the participant checkboxes, all pre-ticked
function scopeControls(c,card){
  const {esc,people,active}=c;
  if(card.scope==='each')return `<div class="pk-people" role="group" aria-label="למי להוסיף">${people(card)}</div>`;
  if(card.scope==='one')return `<label class="pk-one"><span>משתתף:</span><select data-pk-input="one" data-card="${esc(card.id)}"><option value="">משותף</option>${(active||[]).map(person=>`<option value="${esc(person.id)}"${card.participantIds[0]===person.id?' selected':''}>${esc(person.name)}</option>`).join('')}</select></label>`;
  return '';
}
function cardMarkup(c,card){
  const {esc,tabler}=c;
  if(card.editing)return `<article class="pk-card editing" data-pk-card="${esc(card.id)}"><span class="pk-editing">בעריכה</span><label class="field"><span>שם הפריט</span><input type="text" data-pk-field="text" value="${esc(card.text)}" maxlength="60" autocomplete="off"></label><label class="field"><span>קטגוריה</span><input type="text" data-pk-field="category" list="pk-categories" value="${esc(card.category)}" maxlength="30" autocomplete="off"></label>${scopeControls(c,card)}<button class="btn game-primary st-go" type="button" data-action="pk-save" data-id="${esc(card.id)}">שמירה</button></article>`;
  return `<article class="pk-card" data-pk-card="${esc(card.id)}"><div class="pk-card-head"><span class="pk-card-title">${suggestionMark(tabler)}<b>${esc(card.text)}</b></span><span class="pk-cat">${esc(card.category)}</span></div>${card.reason?`<p class="pk-reason">${esc(card.reason)}</p>`:''}${scopeControls(c,card)}<div class="pk-card-actions"><button class="btn pk-approve" type="button" data-action="pk-approve" data-id="${esc(card.id)}"${canApprove(card)?'':' disabled'}>${esc(approveLabel(card))}</button><button class="icon-btn" type="button" data-action="pk-edit" data-id="${esc(card.id)}" aria-label="עריכה">${tabler('pencil')}</button><button class="icon-btn" type="button" data-action="pk-reject" data-id="${esc(card.id)}" aria-label="דחייה">${tabler('x')}</button></div></article>`;
}

// frames E and F: the review. Nothing is added to the list until a card is approved.
export function reviewScreen(c){
  const {esc,tabler,top,ui,categories}=c,cards=ui.cards||[];
  const list=cards.length
    ?`${cards.map(card=>cardMarkup(c,card)).join('')}<datalist id="pk-categories">${(categories||[]).map(name=>`<option value="${esc(name)}"></option>`).join('')}</datalist>`
    :'<p class="pk-all-done" role="status">עברתם על כל ההצעות.</p>';
  const all=approvableCards(cards).length?`<button class="btn game-primary st-go" type="button" data-action="pk-approve-all">${esc(approveAllLabel(cards))}</button>`:'';
  return `<section class="card pk-screen pk-review">${top(SCREEN_TITLE,'pk-leave')}<p class="pk-sub">מבוסס על היעד, התאריכים, המשתתפים והפעילויות בתוכנית הטיול</p><p class="pk-quota">שימוש בקריאת AI אחת מתוך המכסה היומית המשותפת · שום דבר לא נוסף לרשימה בלי אישור</p>${list}${all}<button class="btn ghost" type="button" data-action="pk-leave">סיום — חזרה לרשימת האריזה</button></section>`;
}

// frame G: nothing new to suggest. A real answer (it counted); calm, one way back, no retry
export function emptyScreen(c){
  const {tabler,top}=c;
  return `<section class="card pk-screen pk-state pk-empty">${top(SCREEN_TITLE,'pk-leave')}<span class="pk-state-icon ok">${tabler('check')}</span><h3>אין הצעות חדשות כרגע</h3><p>בדקנו מול היעד, התאריכים והמשתתפים שלכם — נראה שהרשימה כבר מכילה את מה שמתאים. אפשר לנסות שוב בהמשך התכנון, למשל אחרי שמוסיפים פעילויות או משתתפים.</p><button class="btn game-primary st-go" type="button" data-action="pk-leave">חזרה לרשימת האריזה</button></section>`;
}

// frame H: the call failed. The sentence "the daily quota was not used" is true only for a failure the server gave back (a failed try); when the day's quota is simply used up, the message says that instead.
export const FAILED_TITLE='לא הצלחנו להכין הצעות';
export const FAILED_TEXT='קרתה תקלה זמנית וההצעות לא נוצרו. המכסה היומית שלכם לא נוצלה בניסיון הזה.';
export function failedScreen(c){
  const {esc,tabler,top,ui}=c,text=ui.message||FAILED_TEXT;
  return `<section class="card pk-screen pk-state pk-failed">${top(SCREEN_TITLE,'pk-leave')}<span class="pk-state-icon warn">${tabler('alert')}</span><h3>${esc(ui.message?'אי אפשר להכין הצעות עכשיו':FAILED_TITLE)}</h3><p>${esc(text)}</p><div class="pk-state-actions"><button class="btn game-primary" type="button" data-action="pk-retry">נסו שוב</button><button class="btn ghost" type="button" data-action="pk-leave">חזרה לרשימת האריזה</button></div></section>`;
}

// the screen the state calls for, or '' (= the Packing page itself)
export function suggestionsScreen(c){
  switch(c.ui.phase){
    case 'loading':return loadingScreen(c);
    case 'review':return reviewScreen(c);
    case 'empty':return emptyScreen(c);
    case 'failed':return failedScreen(c);
    default:return '';
  }
}
