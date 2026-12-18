// Beta 0.9.6: the screens of "21 שאלות" (design frames 1-7 of MOCKUP_GAMES_21_QUESTIONS_V1.html). Markup only: v5-app.js owns the state, the clicks and the server calls and
// hands this module a context -- {esc, tabler, top(titleHtml, action), game, data, session, participants, online, speech, ui} -- so the screens can be rendered and
// pinned by the suite without the rest of the app. `ui` is the screen-only state that is never saved: {draft:{mode,choice,custom,hostId}, input, guessing, busy,
// listening, secretShown, showHistory, ownSecret, endSecret}.
import {ANSWERS,ANSWER_LABEL,CATEGORIES,CUSTOM_KEY,CUSTOM_TILE,TOTAL_QUESTIONS,canUndo,categoryIcon,inProgress,numbered,questionsLeft,nextNumber,recordFor,tally} from './twenty-one.js';

export const GAME_TITLE='21 שאלות';
const first=name=>String(name||'').trim().split(/\s+/)[0]||'המשתתף';
export const hostName=(participants,session)=>first((participants||[]).find(person=>person.id===session?.hostId)?.name);
const AVATAR_COLOURS=['#2F6B8F','#9C4F6E','#1F5C3B','#8A5A12','#6B4E9B','#A4442A'];
export const effectiveMode=(draft,online)=>draft.mode==='app'&&!online?'person':draft.mode;

function tiles(c,{start}){
  const {esc,tabler,data,ui}=c,draft=ui.draft;
  const tile=category=>{
    const record=category.key===CUSTOM_KEY?0:recordFor(data,category.key),on=draft.choice===category.key;
    return `<button class="tq-tile${on?' on':''}${category.key===CUSTOM_KEY?' own':''}" type="button" data-action="tq-cat" data-cat="${category.key}" aria-pressed="${on}"${ui.busy?' disabled':''}><span class="tq-ico">${tabler(category.icon)}</span><span class="tq-name">${esc(category.label)}</span>${record?`<small class="tq-rec">שיא: ${record}</small>`:''}</button>`;
  };
  const own=draft.choice===CUSTOM_KEY?`<div class="tq-own"><label for="tq-custom">איזו קטגוריה?</label><input id="tq-custom" data-tq-input="custom" type="text" maxlength="40" value="${esc(draft.custom)}" placeholder="למשל: זמרים ישראלים">${start?`<button class="btn game-primary" type="button" data-action="tq-start"${ui.busy?' disabled':''}>התחילו</button>`:''}</div>`:'';
  return `<div class="tq-grid">${[...CATEGORIES,CUSTOM_TILE].map(tile).join('')}</div>${own}<p class="tq-hint">רוצים מפורסמים? כתבו ב"קטגוריה משלכם", למשל "זמרים ישראלים" או "כדורגלנים".</p>`;
}

// frame 1 (and 5): the game page -- "מי עונה?", then the categories (or, for "משתתף עונה", who keeps the secret)
export function gamePage(c){
  const {esc,tabler,top,game,session,participants,online,ui}=c,draft=ui.draft,mode=effectiveMode(draft,online);
  const resume=inProgress(session)?`<div class="tq-resume"><div><b>יש משחק באמצע</b><span>${esc(session.category.label)} · ${session.mode==='app'?'האפליקציה עונה':`${esc(hostName(participants,session))} עונה`} · נשארו ${questionsLeft(session)} שאלות</span></div><button class="btn game-primary" type="button" data-action="tq-resume">להמשיך</button></div>`:'';
  const seg=(key,title,sub,disabled)=>`<button class="tq-seg${mode===key?' on':''}${disabled?' off':''}" type="button" data-action="tq-mode" data-mode="${key}" aria-pressed="${mode===key}"${disabled?' aria-disabled="true"':''}><b>${title}</b><small>${sub}</small></button>`;
  const who=`<section class="tq-section"><h3>מי עונה?</h3><div class="tq-segs" role="group" aria-label="מי עונה">${seg('app','האפליקציה עונה','צריך חיבור',!online)}${seg('person','משתתף עונה','רק הוא רואה את הסוד',false)}</div></section>`;
  if(ui.busy)return `<section class="card tq-page">${top(`${tabler('dice')} ${GAME_TITLE}`,'')}<div class="tq-busy" role="status"><span class="tq-spin" aria-hidden="true"></span><b>${esc(ui.busy)}</b></div></section>`;
  let body;
  if(mode==='app')body=`<section class="tq-section"><h3>בחרו קטגוריה</h3>${tiles(c,{start:true})}</section>`;
  else{
    const host=participants.find(person=>person.id===draft.hostId),category=draft.choice?[...CATEGORIES,CUSTOM_TILE].find(entry=>entry.key===draft.choice):null;
    const roster=participants.length?`<div class="tq-roster">${participants.map((person,index)=>`<label class="tq-person${person.id===draft.hostId?' on':''}"><input type="radio" name="tq-host" data-action="tq-host" data-id="${person.id}"${person.id===draft.hostId?' checked':''}><span class="tq-av" style="background:${AVATAR_COLOURS[index%AVATAR_COLOURS.length]}">${esc(first(person.name).slice(0,1))}</span><span class="tq-pname">${esc(person.name)}</span></label>`).join('')}</div>`:`<p class="muted small">הוסיפו משתתפים בהגדרות הטיול כדי לשחק.</p>`;
    const picked=category&&draft.choice!==CUSTOM_KEY?`<button class="tq-chosen" type="button" data-action="tq-cat-clear"><span class="tq-ico">${tabler(category.icon)}</span><span class="tq-name">${esc(category.label)}</span><span class="tq-change">שינוי</span></button>`:tiles(c,{start:false});
    const ready=host&&category;
    body=`<section class="tq-section"><h3>מי שומר את הסוד ועונה?</h3>${roster}<p class="tq-hint">כל השאר שואלים בקול. התשובות מסומנות בטלפון, בהקשה, על ידי ${host?esc(first(host.name)):'המשתתף'}.</p></section><section class="tq-section"><h3>קטגוריה</h3>${picked}</section><button class="btn game-primary tq-go" type="button" data-action="tq-start"${ready?'':' disabled'}>${tabler('eye')} ${host?`תנו את הטלפון ל${esc(first(host.name))}`:'בחרו מי עונה'}</button>${ready?'':`<p class="muted small game-hint">${host?'בחרו קטגוריה כדי להתחיל.':'בחרו מי עונה וקטגוריה כדי להתחיל.'}</p>`}`;
  }
  const offlineNote=!online&&draft.mode==='app'?'<p class="muted small game-hint">אין חיבור — האפליקציה לא יכולה לענות. אפשר לשחק עם משתתף שעונה.</p>':'';
  return `<section class="card tq-page">${top(`${tabler('dice')} ${GAME_TITLE}`,'')}<details class="game-rules"><summary>איך משחקים</summary><p class="game-description">${esc(game.instructions)}</p></details>${resume}${who}${offlineNote}${body}</section>`;
}

// frame 6: the secret, shown only to the participant who keeps it (also reachable again from the playing screen)
export function privateScreen(c){
  const {esc,tabler,session,participants,online,ui}=c,name=hostName(participants,session),viewing=session.status==='playing';
  const have=Boolean(session.secret);
  const card=have?`<div class="tq-secret-card"><span>הסוד הוא</span><b>${esc(session.secret)}</b>${session.line?`<small>${esc(session.line)}</small>`:''}</div>`
    :`<div class="tq-secret-card own"><span>חשבו על משהו בקטגוריה</span><b>${esc(session.category.label)}</b><label for="tq-own">אפשר לכתוב כאן מה בחרתם (לא חובה) — כך אפשר יהיה להראות את הסוד בסוף.</label><input id="tq-own" data-tq-input="own" type="text" maxlength="60" value="${esc(ui.ownSecret)}"></div>`;
  const other=!viewing&&session.source==='ai'&&online?`<button class="tq-ghost" type="button" data-action="tq-other-secret">סוד אחר</button>`:'';
  return `<section class="card tq-private"><div class="tq-private-top"><span class="tq-lock">${tabler('lock')} רק ל${esc(name)}</span><p>ודאו שאף אחד אחר לא מסתכל.</p></div><div class="tq-private-mid"><span class="tq-cat-name">${esc(session.category.label)}</span>${card}<p class="tq-note">${have?'אפשר לראות שוב את הסוד בכל רגע, מתוך המשחק.':'בלי חיבור האפליקציה לא בוחרת סוד — ואין צורך, אפשר לשחק גם ככה.'}</p></div><div class="tq-private-actions"><button class="tq-light" type="button" data-action="${viewing?'tq-hide':'tq-begin'}">${viewing?'הסתירו וחזרו למשחק':'זכרתי, הסתירו ונתחיל'}</button>${other}</div></section>`;
}

const chip=answer=>`<span class="tq-chip ${answer}">${ANSWER_LABEL[answer]}</span>`;
function history(c){
  const {esc,session,ui}=c;
  const rows=numbered(session).map(entry=>{
    if(entry.type==='guess'&&entry.answer==='wrong')return `<div class="tq-row wrong"><span class="n">${entry.number}</span><span class="q"><span>ניחוש: ${esc(entry.text)}</span><small>לא, זה לא ${esc(entry.text)}. הניחוש עלה שאלה.</small></span></div>`;
    if(entry.type==='guess')return `<div class="tq-row right"><span class="n">${entry.number}</span><span class="q"><span>ניחוש: ${esc(entry.text)}</span></span><span class="tq-chip yes">נכון</span></div>`;
    if(!entry.counted)return `<div class="tq-row skipped"><span class="n" aria-label="לא נספרה">–</span><span class="q"><span>${esc(entry.text)}</span><small>זו לא שאלת כן/לא — נסחו מחדש. לא נספרה.</small></span></div>`;
    return `<div class="tq-row"><span class="n">${entry.number}</span><span class="q">${esc(entry.text)}</span>${chip(entry.answer)}</div>`;
  });
  if(ui.busy&&ui.pendingText)rows.push(`<div class="tq-row pending"><span class="n">…</span><span class="q">${esc(ui.pendingText)}</span><span class="tq-chip wait">בודק…</span></div>`);
  return rows.join('')||'<p class="tq-empty">עוד לא שאלתם כלום. שאלו משהו שאפשר לענות עליו בכן או לא.</p>';
}

// frame 2: the app answers
export function appPlay(c){
  const {esc,tabler,top,session,speech,ui}=c,left=questionsLeft(session);
  const field=ui.guessing
    ?`<div class="tq-input"><label class="sr-only" for="tq-guess">הניחוש שלכם</label><input id="tq-guess" data-tq-input="guess" type="text" maxlength="60" placeholder="מה זה לדעתכם?" value="${esc(ui.input)}"${ui.busy?' disabled':''}><button class="tq-send" type="button" data-action="tq-guess-send"${ui.busy?' disabled':''}>בדיקה</button></div><button class="tq-link" type="button" data-action="tq-guess-cancel">חזרה לשאלות</button>`
    :`<div class="tq-input"><label class="sr-only" for="tq-ask">שאלה</label><input id="tq-ask" data-tq-input="ask" type="text" maxlength="200" placeholder="שאלו שאלה של כן או לא" value="${esc(ui.input)}"${ui.busy?' disabled':''}>${speech?`<button class="tq-mic${ui.listening?' on':''}" type="button" data-action="tq-mic" aria-label="${ui.listening?'עצירת ההקלטה':'הקלטת שאלה'}" aria-pressed="${ui.listening?'true':'false'}"${ui.busy?' disabled':''}>${tabler('mic')}</button>`:''}<button class="tq-send" type="button" data-action="tq-send"${ui.busy?' disabled':''}>שליחה</button></div><div class="tq-actions"><button class="tq-outline" type="button" data-action="tq-guess-open"${ui.busy?' disabled':''}>אני רוצה לנחש</button><button class="tq-quiet" type="button" data-action="tq-giveup"${ui.busy?' disabled':''}>אנחנו מוותרים</button></div>`;
  return `<section class="card tq-play">${top(`<span class="tq-title"><b>${GAME_TITLE}</b><small>${esc(session.category.label)} · האפליקציה עונה</small></span>`,'tq-exit')}<div class="tq-counter" role="status"><span>נשארו</span><b>${left}</b><small>מתוך ${TOTAL_QUESTIONS} שאלות</small></div><div class="tq-list" id="tq-list" aria-live="polite">${history(c)}</div>${field}</section>`;
}

// frame 7: a participant answers
export function personPlay(c){
  const {esc,tabler,top,session,participants,ui}=c,name=hostName(participants,session),n=nextNumber(session),counts=tally(session);
  const parts=ANSWERS.map(([key,label])=>counts[key]?`${label} ${counts[key]}`:'').filter(Boolean);
  const buttons=ANSWERS.map(([key,label])=>`<button class="tq-ans ${key}" type="button" data-action="tq-mark" data-answer="${key}">${label}</button>`).join('');
  return `<section class="card tq-play person">${top(`<span class="tq-title"><b>${GAME_TITLE}</b><small>${esc(session.category.label)} · ${esc(name)} עונה</small></span><button class="tq-peek" type="button" data-action="tq-show-secret">${tabler('eye')} הסוד (ל${esc(name)})</button>`,'tq-exit')}<div class="tq-counter big" role="status"><span>שאלה</span><b>${n}</b><small>מתוך ${TOTAL_QUESTIONS} · נשארו ${TOTAL_QUESTIONS-n} אחרי זו</small></div><p class="tq-say">שאלו בקול. התשובה נבחרת כאן, בהקשה:</p><div class="tq-answers">${buttons}</div><div class="tq-tally"><span>${parts.length?`עד עכשיו: ${parts.join(' · ')}`:'עוד לא סומנו תשובות'}</span><button class="tq-link" type="button" data-action="tq-undo"${canUndo(session)?'':' disabled'}>ביטול הסימון האחרון</button></div><section class="tq-guessbox"><h3>מישהו ניחש?</h3><div class="tq-guessbtns"><button class="tq-right" type="button" data-action="tq-right">ניחוש נכון!</button><button class="tq-wrongbtn" type="button" data-action="tq-wrong">ניחוש שגוי</button></div><small>ניחוש שגוי עולה שאלה.</small></section><div class="tq-giveup"><button class="tq-quiet" type="button" data-action="tq-giveup">אנחנו מוותרים — חשפו את הסוד</button></div></section>`;
}

// frames 3 and 4: the end -- a win, or all 21 used / given up
export function endScreen(c){
  const {esc,tabler,session,participants,ui}=c,won=session.status==='won',name=hostName(participants,session);
  const noSecret=!session.secret;
  const reveal=noSecret
    ?`<div class="tq-reveal"><span>${esc(name)}, מה זה היה?</span><input id="tq-end-secret" data-tq-input="end" type="text" maxlength="60" value="${esc(ui.endSecret)}" aria-label="מה היה הסוד"><button class="tq-outline" type="button" data-action="tq-save-secret">שמירה</button></div>`
    :`<div class="tq-reveal"><span>הסוד היה</span><b>${esc(session.secret)}</b>${session.line?`<small>${esc(session.line)}</small>`:''}</div>`;
  const showList=session.mode==='app'&&(session.entries||[]).length>0;
  const list=showList?(ui.showHistory?`<div class="tq-list ended">${history({...c,ui:{...ui,busy:false}})}</div><button class="tq-link" type="button" data-action="tq-history">להסתיר את השאלות</button>`:`<button class="tq-link" type="button" data-action="tq-history">לראות את כל השאלות והתשובות</button>`):'';
  const buttons=`<div class="tq-end-actions"><button class="tq-solid" type="button" data-action="tq-again"${ui.busy?' disabled':''}>משחק נוסף באותה קטגוריה</button><button class="tq-outline wide" type="button" data-action="tq-other-cat">קטגוריה אחרת</button></div>`;
  if(won)return `<section class="card tq-end won">${c.top(`<span class="tq-cat-name">${esc(session.category.label)}</span>`,'tq-other-cat')}<div class="tq-end-body"><span class="tq-right-badge">נכון!</span><h2>ניצחתם!</h2>${reveal}<p class="tq-big">ניחשתם בשאלה <b>${session.wonAt}</b> מתוך ${TOTAL_QUESTIONS}</p>${session.recordText?`<p class="tq-rec-line">${esc(session.recordText)}</p>`:''}${list}</div>${buttons}</section>`;
  const gaveUp=session.gaveUp;
  return `<section class="card tq-end lost">${c.top(`<span class="tq-cat-name">${esc(session.category.label)}</span>`,'tq-other-cat')}<div class="tq-end-body"><span class="tq-clock">${tabler('clock')}</span><h2>${gaveUp?'ויתרתם':'נגמרו השאלות'}</h2><p class="tq-sub">${gaveUp?'הנה התשובה:':`השתמשתם בכל ${TOTAL_QUESTIONS} השאלות. הנה התשובה:`}</p>${reveal}${list}</div>${buttons}</section>`;
}

// the one entry point v5-app.js calls for this game
export function twentyOneScreen(c){
  const session=c.session;
  if(!session||!c.playing)return gamePage(c);
  if(session.status==='private')return privateScreen(c);
  if(session.status==='won'||session.status==='lost')return endScreen(c);
  if(c.ui.secretShown&&session.mode==='person')return privateScreen(c);
  return session.mode==='person'?personPlay(c):appPlay(c);
}
