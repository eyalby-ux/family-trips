// Beta 0.9.8: the screens of המתחזה (design frames 1-9 of MOCKUP_GAMES_0_9_8_IMPOSTER_V1.html). Markup only: v5-app.js owns the state, the actions and the server calls.
// Each screen takes one context object: {esc, tabler, top(title, action), game, data, participants, activeIds, online, ui, playing}; `ui` is the screen-only state (what is open, what is busy):
// building, looking (the private screen is open), peek ('' | 'pick' | a player id), exhausted (frame 9). None of it is saved, so a reload never shows a secret.
import {IMPOSTER_MIN_PLAYERS,LAPS_CHOICES,UNLIMITED,afterText,currentSpeaker,firstNameOf,hasPool,inProgress,isLastWord,lapLabel,lapsText,lookingPlayer,nameOf,nextSpeaker,poolLeft,poolTotal,secretFor} from './imposter.js';

export const GAME_TITLE='המתחזה';
const DESCRIPTION='כולם מקבלים מילה מהטיול, חוץ ממתחזה אחד שמקבל רק רמז. כל אחד בתורו אומר מילה שקשורה למילה. מי המתחזה?';
const HOW_TO=['מעבירים את הטלפון. כל אחד מסתכל לבד על המילה שלו.','בתורו, כל אחד אומר בקול מילה שקשורה למילה.','סדר המשחק נקבע אקראית ע"י האפליקציה ונשאר קבוע בכל הסבבים; אחרי המילה האחרונה עוברים לגילוי','בסוף מצביעים יחד על החשוד ומגלים מי המתחזה.'];
const head=(tabler)=>`${tabler('users')} ${GAME_TITLE}`;

// frame 1: the game page
export function gamePage(c){
  const {esc,tabler,top,game,data,participants,online,ui}=c,players=participants.filter(person=>(c.activeIds||[]).includes(person.id)),everyone=participants.filter(person=>person.active!==false).length;
  const enough=players.length>=IMPOSTER_MIN_PLAYERS;
  const chevron=tabler('chevron').replace('class="ti"','class="ti icon-directional"');
  const resume=inProgress(data)
    ?`<div class="st-resume im-resume"><div><b>יש משחק באמצע</b><small>${data.session.phase==='pass'?'מעבירים את הטלפון':lapLabel(data.session)}</small></div><button class="btn" type="button" data-action="im-resume">להמשיך</button></div>`:'';
  const names=players.length
    ?`<button class="srow" type="button" data-action="game-setup-open" data-id="${esc(game.id)}"><span class="srow-text"><b>${players.length} נבחרו: ${players.map(person=>esc(String(person.name).split(' ')[0])).join(', ')}</b>${enough?'':`<span class="srow-sub need">צריך לפחות ${IMPOSTER_MIN_PLAYERS} משתתפים.</span>`}</span>${chevron}</button>`
    :'<p class="st-players muted">אין עדיין משתתפים. הוסיפו משתתפים בהגדרות הטיול.</p>';
  const laps=`<div class="im-laps" role="group" aria-label="כמה סבבים?">${[...LAPS_CHOICES,UNLIMITED].map(n=>`<button class="st-num${n===data.laps?' on':''}${n===UNLIMITED?' wide':''}" type="button" data-action="im-laps" data-n="${n}" aria-pressed="${n===data.laps}">${n===UNLIMITED?'בלי הגבלה':n}</button>`).join('')}</div><p class="st-hint">בכל סבב כל אחד אומר מילה אחת. אפשר לגלות את המתחזה גם לפני הסוף.</p>`;
  const withClue=data.clue!==false,clueChoice=`<div class="im-laps im-clue" role="group" aria-label="רמז למתחזה">${[[true,'עם רמז'],[false,'בלי רמז']].map(([value,label])=>`<button class="st-num wide${withClue===value?' on':''}" type="button" data-action="im-clue" data-v="${value}" aria-pressed="${withClue===value}">${label}</button>`).join('')}</div><p class="st-hint">המתחזה רואה רמז (קטגוריה) או לא רואה כלום.${withClue?'':' בלי רמז, המתחזה לא מתחיל את הסבב.'}</p>`;
  // the list is never shown: only how many pairs are left
  const pool=hasPool(data)
    ?`<div class="st-pool im-pool"><div class="im-pool-head"><b>${poolLeft(data)} מתוך ${poolTotal(data)} נשארו</b></div><small>נבנה מהיעד, מהמלונות ומהפעילויות. המילים מוסתרות, ככה שכולם יכולים לשחק. עובד גם בלי חיבור.</small><button class="st-link" type="button" data-action="im-new-list"${ui.building||!online?' disabled':''}>רשימה חדשה</button>${online?'':'<small>צריך חיבור כדי לבנות רשימה חדשה.</small>'}</div>`
    :`<div class="st-pool empty im-pool"><b>עוד אין רשימת מילים</b><p>${online?'הרשימה נבנית מהיעד, מהמלונות ומהפעילויות של הטיול כשמתחילים משחק.':'צריך חיבור כדי לבנות מילים'}</p>${online?`<button class="btn" type="button" data-action="im-new-list"${ui.building?' disabled':''}>בניית רשימה</button>`:''}</div>`;
  const busy=ui.building?'<p class="st-busy" role="status"><span class="tq-spin"></span>בונים רשימת מילים לטיול…</p>':'';
  const cannotStart=!enough||ui.building||(!hasPool(data)&&!online);
  const start=`<button class="btn game-primary st-go" type="button" data-action="im-start"${cannotStart?' disabled':''}>משחק חדש</button>${!enough&&players.length?`<p class="st-hint">צריך לפחות ${IMPOSTER_MIN_PLAYERS} משתתפים</p>`:''}`;
  return `<section class="card st-page im-page">${top(head(tabler),'')}<details class="game-rules"><summary>איך משחקים</summary><p class="game-description">${esc(game.instructions||DESCRIPTION)}</p><ol class="im-how">${HOW_TO.map(line=>`<li>${esc(line)}</li>`).join('')}</ol></details>${resume}<div class="st-section"><h3>משתתפים</h3>${names}</div><div class="st-section"><h3>כמה סבבים?</h3>${laps}</div><div class="st-section"><h3>רמז למתחזה</h3>${clueChoice}</div><div class="st-section"><h3>מאגר המילים של הטיול</h3>${pool}</div>${busy}${start}</section>`;
}

// frame 2: passing the phone -- nothing secret on this screen
export function passScreen(c){
  const {esc,tabler,top,data,participants}=c,session=data.session,pid=lookingPlayer(session),name=nameOf(session,pid,participants);
  const list=session.passOrder.map((id,index)=>`<li${index===session.seen?' class="now"':index<session.seen?' class="done"':''}>${index+1} · ${esc(firstNameOf(session,id,participants))}</li>`).join('');
  return `<section class="card im-pass">${top(head(tabler),'im-leave')}<div class="st-turn-head"><h2>כל אחד מסתכל לבד</h2></div><div class="im-phone"><span class="im-eye">${tabler('eye')}</span><small>העבירו את הטלפון ל</small><b>${esc(firstNameOf(session,pid,participants))}</b><span>שאף אחד אחר לא יסתכל!</span></div><ol class="im-order">${list}</ol><button class="btn game-primary st-go" type="button" data-action="im-show">${tabler('eye')} אני ${esc(firstNameOf(session,pid,participants))}, הצגה</button></section>`;
}

// frames 3 and 4: the private screen. ONE template for the word and for the hint: the same layout, colours, sizes and button, so nobody can tell who the imposter is from across the table.
// Only the label, the secret and the note change. mode 'pass' (the secret look) or 'peek' ("הצצה למילה שלי").
export function privateScreen(c,pid,mode){
  const {esc,tabler,top,data,participants}=c,session=data.session,secret=secretFor(session,pid);
  const first=firstNameOf(session,pid,participants);
  const position=mode==='pass'?`${session.seen+1} מתוך ${session.passOrder.length} · מסך פרטי`:'מסך פרטי';
  let button;
  if(mode==='peek')button='הסתרה וחזרה לסבב';
  else if(session.seen+1>=session.passOrder.length)button='הסתרה, ומתחילים את הסבב';
  else button=`הסתרה והעברה ל${esc(firstNameOf(session,session.passOrder[session.seen+1],participants))}`;
  return `<section class="card im-private">${top(head(tabler),'im-leave')}<div class="im-who"><b>${esc(first)}</b><small>${position}</small></div><div class="im-secret${String(secret.text).length>12?' long':''}${secret.text?'':' bare'}"><small>${esc(secret.label)}</small>${secret.text?`<b>${esc(secret.text)}</b>`:''}</div><p class="im-note">${esc(secret.note)}</p><button class="btn game-primary st-go" type="button" data-action="im-hide">${button}</button></section>`;
}

// "הצצה למילה שלי": the player picks their name, then sees the same private screen again
export function peekPicker(c){
  const {esc,tabler,top,data,participants}=c,session=data.session;
  const rows=session.passOrder.map(id=>`<li><button class="im-pick" type="button" data-action="im-peek-who" data-id="${esc(id)}">${esc(firstNameOf(session,id,participants))}</button></li>`).join('');
  return `<section class="card im-peek">${top(head(tabler),'im-peek-cancel')}<div class="st-turn-head"><h2>מי מציץ?</h2><p>בחרו את השם שלכם. שאר המשתתפים לא מסתכלים.</p></div><ul class="im-picks">${rows}</ul><button class="st-link" type="button" data-action="im-peek-cancel">חזרה לסבב</button></section>`;
}

// frame 5: the word round
export function roundScreen(c){
  const {esc,tabler,top,data,participants}=c,session=data.session,now=currentSpeaker(session),last=isLastWord(session);
  // minimal on purpose (fits a phone without scrolling): only who speaks now and who is next; the order and the rules live on the game page
  return `<section class="card im-round">${top(head(tabler),'im-leave')}<p class="im-lap">${esc(lapLabel(session))}</p><p class="im-now"><small>התור של</small><b>${esc(firstNameOf(session,now,participants))}</b>${last?'<span>זו המילה האחרונה</span>':`<span>ואחר כך: ${esc(firstNameOf(session,nextSpeaker(session),participants))}</span>`}</p><button class="btn ghost" type="button" data-action="im-peek">הצצה למילה שלי</button><button class="btn game-primary st-go" type="button" data-action="im-next">${last?'זו המילה האחרונה, לגילוי':`הבא: ${esc(firstNameOf(session,nextSpeaker(session),participants))}`}</button><button class="st-link" type="button" data-action="im-reveal">מוכנים? גלו מי המתחזה</button></section>`;
}

const facts=(esc,session,participants)=>`<dl class="im-facts"><div><dt>המתחזה</dt><dd>${esc(firstNameOf(session,session.imposterId,participants))}</dd></div><div><dt>המילה</dt><dd>${esc(session.word)}</dd></div>${session.clue===false?'':`<div><dt>הרמז</dt><dd>${esc(session.hint)}</dd></div>`}</dl>`;

// frame 6: the reveal. No vote in the app: the family says whether they caught the imposter.
export function revealScreen(c){
  const {esc,tabler,top,data,participants}=c,session=data.session;
  return `<section class="card im-reveal">${top(head(tabler),'im-leave')}<div class="st-turn-head"><h2>גלו מי המתחזה</h2><p>${esc(afterText(session))}</p></div><div class="im-big"><small>המתחזה בסבב הזה</small><b>${esc(firstNameOf(session,session.imposterId,participants))}</b></div><dl class="im-facts"><div><dt>המילה</dt><dd>${esc(session.word)}</dd></div>${session.clue===false?'':`<div><dt>הרמז של המתחזה</dt><dd>${esc(session.hint)}</dd></div>`}</dl><h3 class="im-ask">תפסתם את המתחזה?</h3><div class="im-yesno"><button class="btn game-primary" type="button" data-action="im-caught" data-caught="1">כן, תפסנו</button><button class="btn ghost" type="button" data-action="im-caught" data-caught="0">לא</button></div></section>`;
}

// frames 7 and 8: the result. No score is kept between games.
export function resultScreen(c){
  const {esc,tabler,top,data,participants}=c,session=data.session,caught=session.caught===true,imposter=firstNameOf(session,session.imposterId,participants);
  return `<section class="card im-result ${caught?'family':'imposter'}">${top(head(tabler),'im-back')}<div class="st-turn-head"><small>סוף המשחק</small><h2>${caught?'ניצחון למשפחה!':'ניצחון למתחזה!'}</h2><p>${caught?'תפסתם את המתחזה.':`ההסוואה של ${esc(imposter)} הצליחה.`}</p></div>${facts(esc,session,participants)}<button class="btn game-primary st-go" type="button" data-action="im-again">משחק נוסף<small>אותם משתתפים, מילה חדשה ומתחזה חדש</small></button><button class="btn ghost" type="button" data-action="im-back">חזרה</button></section>`;
}
export const celebration=(session,participants)=>session.caught===true
  ?{name:'ניצחון למשפחה!',caption:'תפסתם את המתחזה'}
  :{name:'ניצחון למתחזה!',caption:`ההסוואה של ${firstNameOf(session,session.imposterId,participants)} הצליחה`};

// frame 9: every pair has been used
export function exhaustedScreen(c){
  const {esc,tabler,top,data,online,ui}=c;
  return `<section class="card im-exhausted">${top(head(tabler),'im-exhausted-close')}<div class="st-turn-head"><h2>המילים נגמרו</h2><p>שיחקתם עם כל ${poolTotal(data)} המילים ברשימה. אפשר לבנות רשימה חדשה מהטיול, עם מילים אחרות.</p></div><p class="st-hint">משתמש באחת מ-10 הפעולות החכמות של היום</p>${online?'':'<p class="st-hint need">המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה.</p>'}${ui.building?'<p class="st-busy" role="status"><span class="tq-spin"></span>בונים רשימת מילים לטיול…</p>':''}<button class="btn game-primary st-go" type="button" data-action="im-build-new"${online&&!ui.building?'':' disabled'}>בניית רשימה חדשה</button><button class="btn ghost" type="button" data-action="im-exhausted-close">לא עכשיו</button></section>`;
}

// The screen the state calls for.
export function imposterScreen(context){
  const {data,ui,playing}=context,session=data.session;
  if(ui.exhausted)return exhaustedScreen(context);
  if(playing&&session){
    if(session.phase==='pass')return ui.looking?privateScreen(context,lookingPlayer(session),'pass'):passScreen(context);
    if(session.phase==='round'){
      if(ui.peek==='pick')return peekPicker(context);
      if(ui.peek)return privateScreen(context,ui.peek,'peek');
      return roundScreen(context);
    }
    if(session.phase==='reveal')return revealScreen(context);
    if(session.phase==='result')return resultScreen(context);
  }
  return gamePage(context);
}
export {lapsText};
