// Beta 0.9.7: the screens of סיפור בהמשכים (design frames 1-6 of MOCKUP_GAMES_0_9_7_STORY_BINGO_V1.html). Markup only: v5-app.js owns the state, the actions and the server calls.
// Each screen takes one context object: {esc, tabler, top(title, action), game, story, participants, online, speech, ui, ...}; `ui` is the screen-only state (what is open, what is busy).
import {WORDS_PER_TURN_CHOICES,canSwap,familyCount,firstNameOf,hasPool,hasWrittenText,inProgress,playerFor,playerName,poolCount,poolExamples,shareText,storyLine,storySoFar,storyText,storyTitle,tickedCount,turnLabel,wordsCount,wordsIn,wordsLeft} from './story.js';
import {shortDate} from './bingo-view.js';

export const GAME_TITLE='סיפור בהמשכים';
const DESCRIPTION='מספרים סיפור יחד, כל אחד בתורו. בכל תור האפליקציה נותנת מילים מהטיול שצריך להכניס לסיפור.';

const paragraphs=(esc,parts)=>parts.map(part=>`<p>${esc(part)}</p>`).join('');
const builtText=(story,now=new Date())=>{
  if(!story.pool.builtAt)return '';
  const built=new Date(story.pool.builtAt),same=built.toDateString()===now.toDateString();
  return same?'נבנה היום':`נבנה ב־${shortDate(story.pool.builtAt)}`;
};

// frame 1: the game page
export function gamePage(c){
  const {esc,tabler,top,story,participants,online,ui,game}=c,active=participants.filter(person=>(c.activeIds||[]).includes(person.id)),everyone=participants.filter(person=>person.active!==false).length;
  const resume=inProgress(story)
    ?`<div class="st-resume"><div><b>יש סיפור באמצע</b><small>${esc(turnLabel(story.session))} · ${wordsIn(familyCount(story.session))}</small></div><button class="btn" type="button" data-action="st-resume">להמשיך</button></div>`:'';
  const nums=`<div class="st-nums" role="group" aria-label="כמה מילים בכל תור?">${WORDS_PER_TURN_CHOICES.map(n=>`<button class="st-num${n===story.wordsPerTurn?' on':''}" type="button" data-action="st-words" data-n="${n}" aria-pressed="${n===story.wordsPerTurn}">${n}</button>`).join('')}</div>`;
  const pool=hasPool(story)
    ?`<div class="st-pool"><b>${poolCount(story)} מילים</b><p>${poolExamples(story).map(esc).join(' · ')}…</p><small>${[builtText(story),'מהיעד, מהמלונות ומהפעילויות.','עובד גם בלי חיבור.'].filter(Boolean).map(esc).join(' ')}</small></div>`
    :`<div class="st-pool empty"><b>עוד אין מאגר מילים</b><p>${online?'המאגר נבנה מהיעד, מהמלונות ומהפעילויות של הטיול כשמתחילים סיפור.':'צריך חיבור כדי לבנות מילים'}</p></div>`;
  // 0.9.7 round 2 (PO): who takes part is chosen like in the other games (the shared "מי משחק?" screen); a row shows the choice and opens it
  const chevron=tabler('chevron').replace('class="ti"','class="ti icon-directional"');
  const names=active.length?`<button class="srow" type="button" data-action="game-setup-open" data-id="${esc(game.id)}"><span class="srow-text"><b>${active.length} מתוך ${everyone} משתתפים</b><span class="srow-sub">${active.map(person=>esc(String(person.name).split(' ')[0])).join(', ')}. הסדר נקבע בהגרלה.</span></span>${chevron}</button>`:'<p class="st-players muted">אין עדיין משתתפים. הוסיפו משתתפים בהגדרות הטיול.</p>';
  // always there, so the family can see where finished stories go (an empty list says so)
  // 0.9.7 round 2 (PO): the list of earlier stories is folded by default (there may be many); tapping the heading opens and closes it
  const rows=story.stories.map(saved=>`<li><button class="st-saved-row" type="button" data-action="st-open" data-id="${esc(saved.id)}"><span class="st-saved-text"><b>${esc(storyTitle(saved))}</b><small>${esc(storyLine(saved,shortDate(saved.date)))}</small></span>${tabler('chevron')}</button></li>`).join('');
  const open=Boolean(ui.savedOpen);
  const previous=story.stories.length?`<div class="st-section st-previous"><button class="st-previous-head" type="button" data-action="st-saved-toggle" aria-expanded="${open}"><h3>סיפורים קודמים (${story.stories.length})</h3>${tabler('chevron')}</button>${open?`<ul class="st-list">${rows}</ul>`:''}</div>`:'<div class="st-section"><h3>סיפורים קודמים</h3><p class="st-hint">עוד אין סיפורים שמורים. סיפור שמסיימים נשמר כאן.</p></div>';
  const cannotStart=!active.length||(!hasPool(story)&&!online);
  const busy=ui.building?`<p class="st-busy" role="status"><span class="tq-spin"></span>בונים מילים לטיול…</p>`:'';
  const start=`<button class="btn game-primary st-go" type="button" data-action="st-start"${cannotStart||ui.building?' disabled':''}>${tabler('book')} מתחילים סיפור</button>${!hasPool(story)&&!online?'<p class="st-hint">צריך חיבור כדי לבנות מילים</p>':''}`;
  return `<section class="card st-page">${top(`${tabler('book')} ${GAME_TITLE}`,'')}<p class="game-description">${esc(c.game.instructions||DESCRIPTION)}</p>${resume}<div class="st-section"><h3>כמה מילים בכל תור?</h3>${nums}</div><div class="st-section"><h3>מאגר המילים של הטיול</h3>${pool}</div><div class="st-section"><h3>משתתפים</h3>${names}</div>${previous}${busy}${start}</section>`;
}

const chips=(esc,session,{swapping})=>`<div class="st-chips" role="group" aria-label="המילים שלך לתור הזה">${session.current.words.map((word,index)=>swapping
  ?`<button class="st-chip swappable" type="button" data-action="st-swap" data-i="${index}">${esc(word)}</button>`
  :`<span class="st-chip">${esc(word)}</span>`).join('')}</div>`;

// frames 2 and 4: a turn
export function turnScreen(c){
  const {esc,tabler,top,story,session,participants,speech,ui}=c,current=session.current,name=firstNameOf(session,current.pid,participants);
  const head=`<div class="st-turn-head"><h2>התור של ${esc(name)}</h2><p>${esc(turnLabel(session))}</p></div>`;
  if(session.needMore){
    return `<section class="card st-play">${top(`${tabler('book')} ${GAME_TITLE}`,'st-leave')}${head}<div class="st-more"><b>נגמרו המילים במאגר</b><p>אפשר לבנות מילים חדשות לטיול, או להתחיל את המאגר מחדש (המילים יחזרו).</p>${ui.building?'<p class="st-busy" role="status"><span class="tq-spin"></span>בונים מילים לטיול…</p>':`<button class="btn" type="button" data-action="st-more-words"${c.online?'':' disabled'}>מילים חדשות</button>${c.online?'':'<p class="st-hint">צריך חיבור כדי לבנות מילים</p>'}<button class="btn ghost" type="button" data-action="st-restart-pool">להתחיל את המאגר מחדש</button>`}</div><div class="st-foot"><span>יחד עד עכשיו: ${wordsCount(familyCount(session))}</span><button class="st-link" type="button" data-action="st-end">סיום הסיפור</button></div></section>`;
  }
  const opening=session.turn===1&&session.opening?`<div class="st-opening"><small>רעיון לפתיחה (לא חובה)</small><p>“${esc(session.opening)}”</p></div>`:'';
  const so_far=session.turn>1&&storySoFar(session).length?`<details class="st-sofar"><summary>הסיפור עד עכשיו</summary>${paragraphs(esc,storySoFar(session))}</details>`:'';
  const swapNote=current.swapped?`<p class="st-swapnote">“${esc(current.swapped.from)}” הוחלפה ב“${esc(current.swapped.to)}”. ההחלפה של התור הזה נוצלה.</p>`:'';
  const swapBtn=current.swapUsed?'':`<button class="st-swapbtn${ui.swapping?' on':''}" type="button" data-action="st-swap-toggle"${canSwap(session,story)?'':' disabled'}>${tabler('refresh')} ${ui.swapping?'בחרו מילה להחלפה':'החלפת מילה'} <small>(פעם אחת בתור)</small></button>`;
  const mic=speech?`<button class="tq-mic${ui.listening?' on':''}" type="button" data-action="st-mic" aria-label="${ui.listening?'עצירת ההקלטה':'הקלטה'}">${tabler('mic')}</button>`:'';
  const field=`<div class="st-write"><label for="st-text">לכתוב או להקליט משפט או שניים <small>(לא חובה)</small></label><div class="st-write-row"><textarea id="st-text" rows="3" maxlength="500" data-st-input="text" placeholder="מה קרה בסיפור?">${esc(current.text)}</textarea>${mic}</div>${ui.listening?'<p class="st-listening" role="status">מקליטים… דברו, הטקסט יופיע בתיבה</p>':'<p class="st-hint">מה שנכתב נשמר כחלק מהסיפור. אפשר גם רק לספר בקול.</p>'}</div>`;
  const count=session.turn===1?`מילים שנכנסו לסיפור: ${familyCount(session)}`:`יחד עד עכשיו: ${wordsCount(familyCount(session))}`;
  return `<section class="card st-play">${top(`${tabler('book')} ${GAME_TITLE}`,'st-leave')}${head}${opening}${so_far}<div class="st-words"><h3>המילים שלך לתור הזה</h3>${chips(esc,session,{swapping:ui.swapping})}${swapBtn}${swapNote}</div>${field}<button class="btn game-primary st-go" type="button" data-action="st-done">סיימתי — לתור הבא</button><div class="st-foot"><span>${count}</span><button class="st-link" type="button" data-action="st-end">סיום הסיפור</button></div></section>`;
}

// frame 3: tick the words that went in, then hand the phone on
export function tickScreen(c){
  const {esc,tabler,top,session,participants}=c,current=session.current,name=firstNameOf(session,current.pid,participants);
  const nextPid=playerFor({...session,turn:session.turn+1,prev:session.current.pid},c.activeIds),next=firstNameOf(session,nextPid,participants);
  const ticked=tickedCount(session);
  const toggles=current.words.map((word,index)=>{const on=Boolean(current.ticks[index]);return `<button class="st-tick${on?' on':''}" type="button" data-action="st-tick" data-i="${index}" aria-pressed="${on}"><span class="st-box">${on?tabler('check'):''}</span><span>${esc(word)}</span></button>`}).join('');
  return `<section class="card st-play">${top(`${tabler('book')} ${GAME_TITLE}`,'st-leave')}<div class="st-turn-head"><h2>סמנו את המילים שנכנסו</h2><p>התור של ${esc(name)}</p></div><p class="st-hint">כולם מחליטים יחד: אילו מילים נכנסו באמת לסיפור של ${esc(name)}?</p><div class="st-ticks">${toggles}</div><div class="st-added" role="status"><b>+${ticked}</b><span>${ticked===1?'מילה נכנסה':'מילים נכנסו'} לסיפור</span></div><p class="st-pass">העבירו את הטלפון ל${esc(next)}</p><button class="btn game-primary st-go" type="button" data-action="st-confirm">התור של ${esc(next)}</button><div class="st-foot"><span>יחד עד עכשיו: ${wordsCount(familyCount(session)+ticked)}</span><button class="st-link" type="button" data-action="st-end">סיום הסיפור</button></div></section>`;
}

const actions=(esc,tabler,{share=true,remove=false}={})=>`<div class="st-actions">${share?`<button class="btn" type="button" data-action="st-share">שיתוף</button>`:''}<button class="btn ghost" type="button" data-action="st-copy">העתקה</button>${remove?'<button class="btn danger" type="button" data-action="st-delete">מחיקת הסיפור</button>':''}</div>`;

// frame 5: the end (the story is already saved)
export function endScreen(c){
  const {esc,tabler,top,saved}=c,written=hasWrittenText(saved);
  return `<section class="card st-end">${top(`${tabler('book')} ${GAME_TITLE}`,'st-back')}<div class="st-turn-head"><h2>סוף הסיפור</h2><p>${saved.turns===1?'תור 1':`${saved.turns} תורות`} · ${saved.playerNames.length} משתתפים</p></div><div class="st-celebrate"><b>כל הכבוד, כולם!</b><div class="st-total"><span class="n">${saved.total}</span><span>${saved.total===1?'מילה':'מילים'}</span></div><p>${saved.total===1?'נכנסה':'נכנסו'} לסיפור, מתוך ${saved.dealt} שקיבלתם</p></div><div class="st-title"><label for="st-title">שם לסיפור <small>(לא חובה)</small></label><input id="st-title" data-st-input="title" type="text" maxlength="60" placeholder="למשל: הפיל שאיבד את הדרכון" value="${esc(saved.title)}"></div><div class="st-text">${written?paragraphs(esc,saved.parts):'<p class="muted">לא נכתב טקסט — רק סיפרתם בקול.</p>'}</div><p class="st-hint">הסיפור נשמר ב“סיפורים קודמים”.</p>${actions(esc,tabler)}<button class="btn game-primary st-go" type="button" data-action="st-new">סיפור חדש</button></section>`;
}

// frame 6: a saved story -- text only
export function savedScreen(c){
  const {esc,tabler,top,saved,ui}=c,written=hasWrittenText(saved);
  // 0.9.7 round 2: the title can be added or changed here -- a pencil beside it opens the same field as on the end screen
  const heading=ui.editTitle?`<div class="st-title"><label for="st-title">שם לסיפור <small>(לא חובה)</small></label><div class="st-title-row"><input id="st-title" data-st-input="title" type="text" maxlength="60" placeholder="למשל: הפיל שאיבד את הדרכון" value="${esc(saved.title)}"><button class="btn" type="button" data-action="st-title-done">שמירה</button></div></div>`:`<div class="st-turn-head st-name"><h2>${esc(storyTitle(saved))}</h2><button class="icon-btn" type="button" data-action="st-title-edit" aria-label="עריכת שם הסיפור">${tabler('pencil')}</button></div>`;
  return `<section class="card st-saved">${top(`${tabler('book')} ${GAME_TITLE}`,'st-back')}${heading}<p class="st-sub">סיפורים קודמים · ${esc(shortDate(saved.date))}</p><div class="st-total small"><span class="n">${saved.total}</span><span>${saved.total===1?'מילה נכנסה':'מילים נכנסו'}</span></div><p class="st-players">${saved.playerNames.map(esc).join(' · ')}</p><div class="st-text">${written?paragraphs(esc,saved.parts):'<p class="muted">בלי טקסט כתוב.</p>'}</div><p class="st-hint">רק מה שנכתב או הוקלט נשמר. תורות שסופרו רק בקול לא מופיעים כאן.</p>${actions(esc,tabler,{remove:true})}</section>`;
}

// The screen the state calls for. `ui.view` is '' (page / the turn in progress), 'end' or 'saved' (with ui.savedId).
export function storyScreen(context){
  const {story,ui,playing}=context,c={...context,session:story.session};
  const saved=ui.savedId?story.stories.find(entry=>entry.id===ui.savedId):null;
  if(saved&&(ui.view==='saved'||ui.view==='end'))return (ui.view==='end'?endScreen:savedScreen)({...c,saved});
  if(playing&&story.session)return story.session.phase==='tick'?tickScreen(c):turnScreen(c);
  return gamePage(c);
}
export {storyText,shareText};
