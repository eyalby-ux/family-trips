// Beta 0.9.7: the markup of Bingo's saved boards ("לוחות קודמים", frames 7 and 9). Pure -- no DOM, no state -- so the suite can render it; v5-app.js owns the state and the actions.
import {BOARD_CELLS,foundCount,isBingoBoard} from './bingo.js';

export const shortDate=iso=>{const date=new Date(iso);return Number.isNaN(date.getTime())?'':`${date.getDate()}.${date.getMonth()+1}`};

// The list under the participant's own board for the place: newest first, folded or open; nothing at all when there are none.
export function savedListHtml({list,folded,esc,tabler}){
  if(!list.length)return '';
  const rows=list.map(saved=>{
    const full=isBingoBoard(saved);
    return `<li><button class="bingo-saved-row" type="button" data-action="bingo-saved-open" data-board="${esc(saved.id)}"><b>${esc(shortDate(saved.savedAt))}</b><small>התחיל ${esc(shortDate(saved.startedAt))} · נשמר ${esc(shortDate(saved.savedAt))}</small><span class="bingo-saved-count${full?' full':''}"><bdi dir="ltr">${foundCount(saved)}/${BOARD_CELLS}</bdi>${full?' · בינגו!':''}</span></button></li>`;
  }).join('');
  return `<div class="bingo-saved"><button class="bingo-saved-head" type="button" data-action="bingo-saved-toggle" aria-expanded="${!folded}"><b>לוחות קודמים (${list.length})</b>${tabler('chevron')}</button>${folded?'':`<ul class="bingo-saved-list">${rows}</ul>`}</div>`;
}

// A saved board: view only. Photos open large; "בינגו!" when it was full; deleting asks first (the confirm is in the app).
export function savedBoardHtml({saved,theme,personName,spots,back,viewer,esc,tabler}){
  const full=isBingoBoard(saved);
  const cells=saved.layout.map(id=>{
    const spot=spots[id],found=saved.found[id];
    if(!spot)return '';
    if(found)return `<button class="bingo-cell found" data-action="bingo-cell" data-spot="${id}" aria-label="${esc(spot.label)} — נמצא. לחצו להגדלה"><span class="bingo-photo" data-photo-path="${esc(found.photoPath)}"></span><span class="bingo-check">${tabler('check')}</span>${found.pending?`<span class="bingo-pending" title="ממתין להעלאה">${tabler('clock')}</span>`:''}<span class="bingo-label over">${esc(spot.label)}</span></button>`;
    return `<div class="bingo-cell unfound" aria-label="${esc(spot.label)} — לא נמצא"><span class="bingo-label">${esc(spot.label)}</span></div>`;
  }).join('');
  return `<section class="card bingo-card bingo-saved-board">${back(`${esc(theme.label)} · ${esc(String(personName||'').split(' ')[0])}`)}<p class="bingo-saved-meta">לוח שמור · ${esc(shortDate(saved.savedAt))} · לצפייה בלבד</p>${full?'<p class="bingo-saved-badge">בינגו!</p>':''}<p class="bingo-progress"><bdi dir="ltr">${foundCount(saved)}/${saved.layout.length}</bdi> נמצאו</p><div class="bingo-board" role="group" aria-label="לוח שמור">${cells}</div><p class="muted small bingo-saved-note">לחיצה על תמונה מגדילה אותה. את הלוח הזה כבר לא משחקים.</p><button class="btn danger bingo-saved-delete" type="button" data-action="bingo-saved-delete">מחיקת הלוח והתמונות</button><p class="muted small bingo-saved-note">לפני המחיקה תופיע שאלת אישור. אי אפשר לשחזר.</p>${viewer}</section>`;
}
