// Beta 0.9.6 -- "21 שאלות" (the built-in 20 שאלות, renamed and played by the app). The rules and the screens are tested directly (twenty-one.js, twenty-one-view.js), the server's
// three operations by behaviour with a mocked model and an in-memory counter store, and the wiring in v5-app.js / game-content.mjs / the client by source pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as rules from '../src/twenty-one.js';
import {ANSWERS,CATEGORIES,CUSTOM_KEY,RECENT_CAP,TOTAL_QUESTIONS,addAnswer,addGuess,addMark,canUndo,countedEntries,emptyTwentyOne,giveUp,inProgress,isOver,newSession,nextNumber,normalizeTwentyOne,numbered,questionsLeft,questionsUsed,recentSecrets,recordFor,recordLine,recordOutcome,rememberSecret,resolveCategory,setSecret,speechSupported,startPlaying,tally,undoLastMark} from '../src/twenty-one.js';
import {effectiveMode,gamePage,hostName,privateScreen,twentyOneScreen} from '../src/twenty-one-view.js';
import {BUILTIN_GAMES,normalizeOperationalState} from '../src/operational-data.js';
import {ANSWER_CALLS_PER_DAY,GAME_DAILY_LIMIT_DEFAULT,MAX_HISTORY,STEPS,VERDICTS,answerSchema,answerSystemPrompt,cleanQuestionHistory,cleanRecent,extractPick,extractVerdict,gameDailyLimit,guessMatchesExactly,guessSystemPrompt,pickSystemPrompt,runTwentyOne} from '../netlify/functions/_shared/twenty-one.mjs';
import {consumeCounterIn,readCounterIn,tripCounterKey} from '../netlify/functions/_shared/smart-import-quota.mjs';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),client=read('../src/game-content-client.js'),handler=read('../netlify/functions/game-content.mjs'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const plain=value=>JSON.parse(JSON.stringify(value));
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const tabler=name=>`<svg class="ti" data-icon="${name}"></svg>`;
const top=(title,action)=>`<div class="detail-top"><button ${action?`data-action="${action}"`:'data-route="games"'}></button>${title}</div>`;
const people=[{id:'p1',name:'אייל לוי'},{id:'p2',name:'דנה'},{id:'p3',name:'נועה כהן'},{id:'p4',name:'יוסי',active:false}];
const active=people.filter(person=>person.active!==false);
const cat=resolveCategory('disney');
const ctx=(over={})=>({esc,tabler,top,game:{id:'game-20-questions',instructions:'האפליקציה בוחרת משהו בסוד. יש לכם 21 שאלות של כן ולא כדי לגלות מה זה.'},data:emptyTwentyOne(),session:null,participants:active,online:true,speech:true,playing:false,ui:{draft:{mode:'app',choice:'',custom:'',hostId:''},input:'',guessing:false,busy:'',pendingText:'',listening:false,secretShown:false,showHistory:false,ownSecret:'',endSecret:''},...over});
const withUi=(c,ui)=>({...c,ui:{...c.ui,...ui}});
const play=(mode='app',extra={})=>newSession({mode,category:cat,hostId:mode==='person'?'p3':'',secret:'סימבה',line:'גור אריות שגדל להיות מלך.',source:'ai',...extra});
const startedApp=()=>startPlaying(play('app'));
const startedPerson=()=>startPlaying(play('person'));

// ---------------------------------------------------------------------------------------------------------------- the catalog row
test('the built-in game is renamed "21 שאלות", keeps its id, is interactive and still on the go; saved trips are renamed unless the family wrote their own text',()=>{
  const game=BUILTIN_GAMES.find(entry=>entry.id==='game-20-questions');
  assert.equal(game.title,'21 שאלות');assert.equal(game.interactive,true);assert.equal(game.onTheGo,true);assert(game.instructions.includes('21 שאלות של כן ולא'));
  assert.deepEqual(plain(game.twentyOne),plain(emptyTwentyOne()));
  assert(!BUILTIN_GAMES.some(entry=>entry.title==='20 שאלות'),'no 20 שאלות row is left');
  const saved=normalizeOperationalState({games:[{id:'game-20-questions',title:'20 שאלות',instructions:'אדם אחד בוחר אדם, דמות, מקום או חפץ. האחרים שואלים שאלות כן/לא — עד 20 שאלות, או עד שמישהו מנחש.',favorite:true}],trip:{id:'t1'},items:[]});
  const renamed=saved.games.find(entry=>entry.id==='game-20-questions');
  assert.equal(renamed.title,'21 שאלות');assert.equal(renamed.favorite,true,'the favourite star stays');assert.equal(renamed.interactive,true);assert(renamed.instructions.includes('21 שאלות'));
  assert.deepEqual(plain(renamed.twentyOne),plain(emptyTwentyOne()),'a saved game gets the new structure');
  const own=normalizeOperationalState({games:[{id:'game-20-questions',title:'20 שאלות',instructions:'משלנו',favorite:false}],trip:{id:'t'},items:[]}).games.find(entry=>entry.id==='game-20-questions');
  assert.equal(own.instructions,'משלנו','the family\'s own text is kept');
  const again=normalizeOperationalState(saved);assert.equal(again.games.filter(entry=>entry.id==='game-20-questions').length,1,'running it again changes nothing');
  assert.equal(normalizeOperationalState({trip:{id:'n'},items:[]}).games.length,BUILTIN_GAMES.length,'a new trip gets every built-in game once');
});
test('a saved game and its records survive any shape: normalizeTwentyOne repairs a missing, partial or corrupt record without losing the good parts',()=>{
  assert.deepEqual(plain(normalizeTwentyOne(undefined)),plain(emptyTwentyOne()));
  assert.deepEqual(plain(normalizeTwentyOne('x')),plain(emptyTwentyOne()));
  const fixed=normalizeTwentyOne({records:{animals:{best:9,label:'חיות'},bad:{best:99},worse:{best:'x'}},recent:{animals:['פיל',' ','זברה'],junk:'no'},session:{entries:[]}});
  assert.deepEqual(plain(fixed.records),{animals:{best:9,label:'חיות'}});assert.deepEqual(plain(fixed.recent),{animals:['פיל','זברה']});assert.deepEqual(plain(fixed.session),{entries:[]});
  assert.equal(normalizeTwentyOne({session:'broken'}).session,null);
});

// ---------------------------------------------------------------------------------------------------------------- the game page
test('frame 1: "מי עונה?", then a 3 x 3 grid -- eight categories with the chosen icons plus "קטגוריה משלכם" -- and the line under it',()=>{
  assert.deepEqual(CATEGORIES.map(entry=>entry.label),['דמויות דיסני ופיקסאר','גיבורי על','דמויות מסדרות וספרי ילדים','חיות','חיות ים','פירות וירקות','תופעות טבע','אתרים מפורסמים בעולם']);
  assert.deepEqual(CATEGORIES.map(entry=>entry.icon),['wand','bolt','book','paw','fish','apple','rainbow','world']);
  const html=gamePage(ctx());
  assert(html.includes('מי עונה?')&&html.includes('האפליקציה עונה')&&html.includes('משתתף עונה')&&html.includes('צריך חיבור')&&html.includes('רק הוא רואה את הסוד'));
  assert.equal((html.match(/class="tq-tile/g)||[]).length,9,'nine tiles');
  assert(html.includes('קטגוריה משלכם')&&html.includes('data-icon="pencil"'));
  for(const icon of ['wand','bolt','book','paw','fish','apple','rainbow','world'])assert(html.includes(`data-icon="${icon}"`),icon);
  assert(html.includes('רוצים מפורסמים? כתבו ב"קטגוריה משלכם", למשל "זמרים ישראלים" או "כדורגלנים".'.replace(/"/g,'&quot;'))||html.includes('רוצים מפורסמים? כתבו ב"קטגוריה משלכם", למשל "זמרים ישראלים" או "כדורגלנים".'),'the line under the grid');
  assert(!html.includes('מפורסמים</span>'),'"מפורסמים" is not a tile');
  // every icon the grid needs exists in the app's own icon set
  for(const icon of ['wand','bolt','book','paw','fish','apple','rainbow','world','pencil','mic','eye','lock','clock'])assert(new RegExp(`\\n\\s+${icon}:'`).test(app),`TABLER has ${icon}`);
  assert(css.includes('.tq-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'),'three columns');
});
test('a tile shows the family record under it, and only the tiles that have one',()=>{
  const c=ctx({data:{...emptyTwentyOne(),records:{disney:{best:9,label:'x'},animals:{best:14,label:'y'}}}});
  const html=gamePage(c);
  assert.equal((html.match(/class="tq-rec"/g)||[]).length,2);assert(html.includes('שיא: 9')&&html.includes('שיא: 14'));
  assert(!gamePage(ctx()).includes('tq-rec'),'none yet, none drawn');
});
test('offline: "האפליקציה עונה" is greyed with "צריך חיבור", cannot be selected, and the page falls back to "משתתף עונה"',()=>{
  assert.equal(effectiveMode({mode:'app'},false),'person');assert.equal(effectiveMode({mode:'app'},true),'app');assert.equal(effectiveMode({mode:'person'},false),'person');
  const html=gamePage(ctx({online:false}));
  assert(/tq-seg off"[^>]*data-mode="app"[^>]*aria-disabled="true"/.test(html)||/data-action="tq-mode" data-mode="app"[^>]*aria-disabled="true"/.test(html),'the app button is greyed');
  assert(html.includes('מי שומר את הסוד ועונה?'),'the participant mode is shown instead');
  assert(html.includes('אין חיבור'),'a line says why');
  assert(app.includes("if(button.dataset.mode==='app'&&!navigator.onLine){notify("),'tapping it offline only explains');
  assert(css.includes('.tq-seg.off{opacity:.5}'));
});
test('"קטגוריה משלכם": a text box opens, the typed text becomes the category (trimmed, 40 characters), nothing typed is not a category',()=>{
  const html=gamePage(withUi(ctx(),{draft:{mode:'app',choice:CUSTOM_KEY,custom:'',hostId:''}}));
  assert(html.includes('id="tq-custom"')&&html.includes('data-action="tq-start"')&&html.includes('התחילו'));
  assert.equal(resolveCategory(CUSTOM_KEY,'   '),null);assert.equal(resolveCategory('',''),null);assert.equal(resolveCategory('nope',''),null);
  const own=resolveCategory(CUSTOM_KEY,'  זמרים   ישראלים ');assert.deepEqual(plain(own),{key:'custom:זמרים ישראלים',label:'זמרים ישראלים',custom:true});
  assert.equal(resolveCategory(CUSTOM_KEY,'א'.repeat(60)).label.length,40);
  assert.equal(resolveCategory(CUSTOM_KEY,'Foo').key,resolveCategory(CUSTOM_KEY,'foo').key,'the record key ignores capitals');
  assert(handler.includes("'unsuitable_category'")===false&&read('../netlify/functions/_shared/twenty-one.mjs').includes("'unsuitable_category'"),'the server answers an unsuitable category');
  assert(client.includes("unsuitable_category:'בחרו קטגוריה אחרת'"));
});
test('"משתתף עונה" (frame 5): any active participant can be chosen, then the category, then "תנו את הטלפון ל…"',()=>{
  const c=withUi(ctx(),{draft:{mode:'person',choice:'',custom:'',hostId:''}});
  let html=gamePage(c);
  assert(html.includes('מי שומר את הסוד ועונה?'));assert.equal((html.match(/name="tq-host"/g)||[]).length,3,'the three active participants (the inactive one is not offered)');
  assert(!html.includes('יוסי'));assert(html.includes('אייל לוי')&&html.includes('נועה כהן'));
  assert(/class="btn game-primary tq-go"[^>]*disabled/.test(html),'nothing chosen: the button waits');
  html=gamePage(withUi(c,{draft:{mode:'person',choice:'disney',custom:'',hostId:'p3'}}));
  assert(html.includes('תנו את הטלפון לנועה')&&!/tq-go"[^>]*disabled/.test(html));
  assert(html.includes('שינוי')&&html.includes('דמויות דיסני ופיקסאר'),'the chosen category is one row with "שינוי"');
  assert(html.includes('התשובות מסומנות בטלפון'));
  assert.equal(hostName(active,play('person')),'נועה');
});
test('a game in progress shows "להמשיך"; starting another asks before abandoning it',()=>{
  const html=gamePage(ctx({session:startedApp()}));
  assert(html.includes('יש משחק באמצע')&&html.includes('data-action="tq-resume"')&&html.includes('נשארו 21 שאלות'));
  assert(!gamePage(ctx({session:{...startedApp(),status:'won'}})).includes('tq-resume'),'an ended game is not "in progress"');
  assert(app.includes("confirm('יש משחק 21 שאלות באמצע. לוותר עליו ולהתחיל משחק חדש?')"));
});

// ---------------------------------------------------------------------------------------------------------------- the rules
test('21 questions: a yes/no question counts, a not-yes/no one does not; the 21st counted question ends the game with the secret revealed',()=>{
  let session=startedApp();assert.equal(questionsLeft(session),21);
  session=addAnswer(session,'זו חיה?','yes');assert.equal(questionsUsed(session),1);assert.equal(questionsLeft(session),20);
  session=addAnswer(session,'מה הצבע שלה?','not_yes_no');assert.equal(questionsUsed(session),1,'not counted');assert.equal(session.entries.length,2,'but kept on screen');
  assert.deepEqual(numbered(session).map(entry=>entry.number),[1,0]);
  for(let i=0;i<19;i+=1)session=addAnswer(session,`שאלה ${i}`,['yes','no','sometimes','unknown'][i%4]);
  assert.equal(session.status,'playing');assert.equal(questionsLeft(session),1);
  session=addAnswer(session,'האחרונה?','no');assert.equal(session.status,'lost');assert.equal(questionsLeft(session),0);assert.equal(isOver(session),true);
  assert.equal(addAnswer(session,'עוד אחת','yes'),session,'nothing is added after the end');
  assert.deepEqual(plain(tally(session)),{yes:6,no:6,sometimes:5,unknown:4});
  assert.deepEqual(ANSWERS.map(([,label])=>label),['כן','לא','לפעמים','לא ידוע']);
});
test('a guess: right wins at once on the next question number; wrong costs a question and is shown; the last wrong guess loses',()=>{
  let session=startedApp();for(let i=0;i<12;i+=1)session=addAnswer(session,`ש${i}`,'yes');
  const wrong=addGuess(session,'מופאסה',false);assert.equal(questionsUsed(wrong),13);assert.equal(wrong.status,'playing');assert.deepEqual(plain(wrong.entries[wrong.entries.length-1]),{type:'guess',text:'מופאסה',answer:'wrong',counted:true});
  const won=addGuess(wrong,'סימבה',true);assert.equal(won.status,'won');assert.equal(won.wonAt,14,'the right guess is question 14');assert.equal(isOver(won),true);
  let nearEnd=startedApp();for(let i=0;i<20;i+=1)nearEnd=addAnswer(nearEnd,`ש${i}`,'no');
  assert.equal(addGuess(nearEnd,'שגוי',false).status,'lost','a wrong guess on the 21st question ends the game');
  assert.equal(addGuess(nearEnd,'סימבה',true).wonAt,21,'a right guess on the 21st question still wins');
  assert.equal(giveUp(startedApp()).status,'lost');assert.equal(giveUp(startedApp()).gaveUp,true);
  assert.equal(addGuess(won,'עוד',true),won,'a finished game is not changed');
});
test('the family record: the fewest questions in a won category; first win, a better one and a tie are told apart; a loss changes nothing',()=>{
  const won=n=>({...startedApp(),status:'won',wonAt:n});
  let data=emptyTwentyOne();
  let result=recordOutcome(data,won(13));assert.equal(result.outcome,'new');assert.equal(recordFor(result.data,'disney'),13);assert.equal(recordLine(result.outcome,result.best),'שיא חדש!');
  data=result.data;
  result=recordOutcome(data,won(9));assert.equal(result.outcome,'new');assert.equal(recordFor(result.data,'disney'),9);
  data=result.data;
  result=recordOutcome(data,won(9));assert.equal(result.outcome,'tied');assert.equal(recordLine('tied',9),'השוויתם את השיא שלכם בקטגוריה: 9 שאלות');
  result=recordOutcome(data,won(15));assert.equal(result.outcome,'none');assert.equal(recordFor(result.data,'disney'),9,'a worse win keeps the record');assert.equal(recordLine('none',9),'השיא שלכם בקטגוריה: 9 שאלות');
  result=recordOutcome(data,{...startedApp(),status:'lost'});assert.equal(result.outcome,'none');assert.equal(result.data,data);
  const own=resolveCategory(CUSTOM_KEY,'כדורגלנים');result=recordOutcome(emptyTwentyOne(),{...startedApp(),category:own,status:'won',wonAt:7});assert.equal(recordFor(result.data,own.key),7,'an own category has its own record');
});
test('no repeats: recent secrets are remembered per category (capped, newest kept, a secret is never listed twice) and sent to the server',()=>{
  let data=emptyTwentyOne();
  for(let i=0;i<RECENT_CAP+5;i+=1)data=rememberSecret(data,'animals',`חיה ${i}`);
  assert.equal(recentSecrets(data,'animals').length,RECENT_CAP);assert.equal(recentSecrets(data,'animals')[RECENT_CAP-1],`חיה ${RECENT_CAP+4}`);assert(!recentSecrets(data,'animals').includes('חיה 0'));
  data=rememberSecret(data,'animals','חיה 40');assert.equal(recentSecrets(data,'animals').filter(entry=>entry==='חיה 40').length,1);
  assert.deepEqual(recentSecrets(data,'sea'),[],'another category has its own list');
  assert(app.includes('recent:recentSecrets(tqData(tqGame()),category.key)')&&app.includes('rememberSecret(data,category.key,secret)'));
});
test('participant answers: four buttons each one question, a running tally, undo only of a tapped mark, right / wrong guess, give up',()=>{
  let session=startedPerson();assert.equal(nextNumber(session),1);assert.equal(canUndo(session),false);
  session=addMark(session,'yes');session=addMark(session,'no');session=addMark(session,'yes');session=addMark(session,'sometimes');
  assert.deepEqual(plain(tally(session)),{yes:2,no:1,sometimes:1,unknown:0});assert.equal(nextNumber(session),5);assert.equal(canUndo(session),true);
  session=undoLastMark(session);assert.deepEqual(plain(tally(session)),{yes:2,no:1,sometimes:0,unknown:0},'the last tap is taken back');assert.equal(nextNumber(session),4);
  assert.equal(addMark(session,'maybe'),session,'only the four answers');
  const wrong=addGuess(session,'',false);assert.equal(questionsUsed(wrong),4,'a wrong guess costs a question');assert.equal(canUndo(wrong),false,'a guess is not undone');
  assert.equal(addGuess(wrong,'',true).wonAt,5);
  let spent=startedPerson();for(let i=0;i<21;i+=1)spent=addMark(spent,'no');assert.equal(spent.status,'lost');
  assert.equal(giveUp(startedPerson()).status,'lost');
  // the participant keeps the secret private first: the game only counts once it has started
  const fresh=play('person');assert.equal(fresh.status,'private');assert.equal(addMark(fresh,'yes'),fresh);assert.equal(startPlaying(fresh).status,'playing');
});
test('offline participant game: the participant chooses alone; no secret typed is fine and the end asks for it; nothing is drawn from the AI',()=>{
  const own=newSession({mode:'person',category:cat,hostId:'p3',secret:'',source:'own'});
  assert.equal(own.source,'own');assert.equal(own.secret,'');
  let html=privateScreen(withUi(ctx({session:own,online:false}),{}));
  assert(html.includes('חשבו על משהו בקטגוריה')&&html.includes('id="tq-own"')&&html.includes('לא חובה')&&!html.includes('סוד אחר'),'the offline private screen asks her to think of something');
  assert(html.includes('רק לנועה')&&html.includes('זכרתי, הסתירו ונתחיל'));
  const typed=setSecret(own,'  הכלב של סבתא ');assert.equal(typed.secret,'הכלב של סבתא');
  const ended={...startPlaying(own),status:'lost',gaveUp:true};
  html=twentyOneScreen(ctx({session:ended,playing:true}));
  assert(html.includes('נועה, מה זה היה?')&&html.includes('id="tq-end-secret"'),'the end asks');
  assert(app.includes("tqBegin({mode,category,hostId:host?.id||''})")&&app.includes("if(mode==='app'||navigator.onLine){"),'offline a participant game never calls the server');
  assert(app.includes("['unsuitable_category','game_allowance_exceeded'].includes(error.code)"),'a failed AI pick online falls back to the participant\'s own secret');
});
test('resume: the game lives on the trip\'s game record, so it comes back after closing the app and on another device; leaving the screen keeps it',()=>{
  const session=addAnswer(startedApp(),'זו חיה?','yes');
  const saved=JSON.parse(JSON.stringify({games:[{id:'game-20-questions',title:'21 שאלות',twentyOne:{...emptyTwentyOne(),session}}],trip:{id:'t'},items:[]}));
  const restored=normalizeOperationalState(saved).games.find(entry=>entry.id==='game-20-questions').twentyOne.session;
  assert.deepEqual(plain(restored),plain(session));assert(inProgress(restored));
  assert(app.includes("else if(action==='tq-exit'){tqResetScreen();gamePlaying=null;render()}"),'the back arrow keeps the saved game');
  assert(app.includes("else if(action==='tq-resume'){if(inProgress(session)){"));
  assert(app.includes('game.twentyOne={...data,session};save();'),'every step is saved');
});

// ---------------------------------------------------------------------------------------------------------------- the screens (frames 2-7)
test('frame 2: the app answers -- counter, the questions with coloured chips, a not-counted one and a wrong guess shown, the input row with a microphone',()=>{
  let session=startedApp();
  session=addAnswer(session,'זו דמות אנושית?','no');session=addAnswer(session,'זו חיה?','yes');session=addAnswer(session,'מה הצבע שלה?','not_yes_no');session=addAnswer(session,'היא מלך?','sometimes');session=addGuess(session,'מופאסה',false);
  const html=twentyOneScreen(ctx({session,playing:true}));
  assert(html.includes('נשארו')&&html.includes('<b>17</b>')&&html.includes('מתוך 21 שאלות'));
  assert(html.includes('tq-chip no')&&html.includes('tq-chip yes')&&html.includes('tq-chip sometimes'));
  assert(html.includes('זו לא שאלת כן/לא — נסחו מחדש. לא נספרה.')&&html.includes('לא, זה לא מופאסה. הניחוש עלה שאלה.'));
  assert(html.includes('placeholder="שאלו שאלה של כן או לא"')&&html.includes('data-action="tq-mic"')&&html.includes('שליחה')&&html.includes('אני רוצה לנחש')&&html.includes('אנחנו מוותרים'));
  assert(html.includes('האפליקציה עונה')&&html.includes('דמויות דיסני ופיקסאר'));
  assert(!html.includes('סימבה'),'the secret is never on the playing screen');
  assert(!twentyOneScreen(ctx({session,playing:true,speech:false})).includes('tq-mic'),'no microphone where the phone cannot recognise speech');
  const guessing=twentyOneScreen(withUi(ctx({session,playing:true}),{guessing:true}));assert(guessing.includes('id="tq-guess"')&&guessing.includes('data-action="tq-guess-send"')&&guessing.includes('חזרה לשאלות'));
  const listening=twentyOneScreen(withUi(ctx({session,playing:true}),{listening:true}));assert(listening.includes('tq-mic on')&&listening.includes('עצירת ההקלטה'));
  const waiting=twentyOneScreen(withUi(ctx({session,playing:true}),{busy:'…',pendingText:'היא גדולה?'}));assert(waiting.includes('היא גדולה?')&&waiting.includes('בודק…')&&/data-action="tq-send"[^>]*disabled/.test(waiting));
  assert(speechSupported({webkitSpeechRecognition:function(){}})&&speechSupported({SpeechRecognition:function(){}})&&!speechSupported({})&&!speechSupported(null));
  assert.equal(rules.SPEECH_LANG,'he-IL');assert(app.includes('recognition.lang=SPEECH_LANG'));
});
test('frame 3: the win -- "ניצחתם!", the secret with one line, the question number, the record line, two buttons; the winner animation plays',()=>{
  let session=addAnswer(startedApp(),'זו חיה?','yes');session=addGuess(session,'סימבה',true);
  const result=recordOutcome(emptyTwentyOne(),session);session={...session,recordText:recordLine(result.outcome,result.best)};
  const html=twentyOneScreen(ctx({session,playing:true}));
  assert(html.includes('נכון!')&&html.includes('ניצחתם!')&&html.includes('הסוד היה')&&html.includes('<b>סימבה</b>')&&html.includes('גור אריות שגדל להיות מלך.'));
  assert(html.includes('ניחשתם בשאלה <b>2</b> מתוך 21')&&html.includes('שיא חדש!'));
  assert(html.includes('משחק נוסף באותה קטגוריה')&&html.includes('קטגוריה אחרת'));
  assert(app.includes("fireWinner({name:session.secret||'ניצחתם!',caption:'ניצחתם!',big:true,times:WINNER_REPEATS})")&&app.includes("session.status==='won'"));
  assert(app.includes('recordOutcome(data,session)')&&app.includes('recordText:recordLine(result.outcome,result.best)'),'the record is settled once when the game ends');
});
test('frame 4: all questions used or given up -- the secret is revealed, the questions can be reviewed (app mode), the same two buttons',()=>{
  let session=startedApp();for(let i=0;i<21;i+=1)session=addAnswer(session,`שאלה ${i}`,'no');
  assert.equal(session.status,'lost');
  let html=twentyOneScreen(ctx({session,playing:true}));
  assert(html.includes('נגמרו השאלות')&&html.includes('השתמשתם בכל 21 השאלות. הנה התשובה:')&&html.includes('<b>סימבה</b>')&&html.includes('לראות את כל השאלות והתשובות'));
  assert(html.includes('משחק נוסף באותה קטגוריה')&&html.includes('קטגוריה אחרת'));assert(!html.includes('שאלה 3'),'the list is folded until asked for');
  html=twentyOneScreen(withUi(ctx({session,playing:true}),{showHistory:true}));assert(html.includes('שאלה 3')&&html.includes('להסתיר את השאלות'));
  html=twentyOneScreen(ctx({session:giveUp(startedApp()),playing:true}));assert(html.includes('ויתרתם')&&html.includes('הנה התשובה:')&&!html.includes('נגמרו השאלות'));
  assert(!twentyOneScreen(ctx({session:giveUp(startedPerson()),playing:true})).includes('לראות את כל השאלות'),'a participant game has no typed questions to review');
});
test('frame 6: "רק לנועה" -- the secret shown only to that participant, "זכרתי, הסתירו ונתחיל", "סוד אחר" online; it can be shown again from the game',()=>{
  const session=play('person');
  let html=twentyOneScreen(ctx({session,playing:true}));
  assert(html.includes('רק לנועה')&&html.includes('ודאו שאף אחד אחר לא מסתכל.')&&html.includes('הסוד הוא')&&html.includes('סימבה')&&html.includes('זכרתי, הסתירו ונתחיל')&&html.includes('סוד אחר')&&html.includes('אפשר לראות שוב את הסוד בכל רגע, מתוך המשחק.'));
  assert(!twentyOneScreen(ctx({session,playing:true,online:false})).includes('סוד אחר'),'"סוד אחר" needs the connection');
  assert(css.includes('.card.tq-private{background:var(--ink)'),'a dark card, like the design');
  const playing=startPlaying(session);
  assert(!twentyOneScreen(ctx({session:playing,playing:true})).includes('הסוד הוא'),'while playing the secret is hidden');
  html=twentyOneScreen(withUi(ctx({session:playing,playing:true}),{secretShown:true}));
  assert(html.includes('הסוד הוא')&&html.includes('הסתירו וחזרו למשחק')&&!html.includes('סוד אחר')&&!html.includes('זכרתי'),'viewing again hides with one button and cannot redraw');
});
test('frame 7: "נועה עונה" -- the question counter, four big buttons, the tally, undo, "ניחוש נכון!" / "ניחוש שגוי", the secret button, give up',()=>{
  let session=startedPerson();for(let i=0;i<5;i+=1)session=addMark(session,'yes');session=addMark(session,'no');session=addMark(session,'no');session=addMark(session,'no');session=addMark(session,'sometimes');
  const html=twentyOneScreen(ctx({session,playing:true}));
  assert(html.includes('נועה עונה')&&html.includes('הסוד (לנועה)')&&html.includes('data-action="tq-show-secret"'));
  assert(html.includes('<b>10</b>')&&html.includes('מתוך 21 · נשארו 11 אחרי זו'));
  for(const [key,label] of ANSWERS)assert(html.includes(`data-action="tq-mark" data-answer="${key}">${label}</button>`),label);
  assert(html.includes('עד עכשיו: כן 5 · לא 3 · לפעמים 1')&&html.includes('ביטול הסימון האחרון')&&!/tq-undo"[^>]*disabled/.test(html));
  assert(html.includes('מישהו ניחש?')&&html.includes('ניחוש נכון!')&&html.includes('ניחוש שגוי')&&html.includes('ניחוש שגוי עולה שאלה.')&&html.includes('אנחנו מוותרים — חשפו את הסוד'));
  assert(!html.includes('סימבה'),'the secret is not on this screen');
  assert(/tq-undo"[^>]*disabled/.test(twentyOneScreen(ctx({session:startedPerson(),playing:true}))),'nothing to undo yet');
  assert(css.includes('.tq-ans{min-height:76px'),'big buttons');
});

// ---------------------------------------------------------------------------------------------------------------- the server
const memoryStore=()=>{const map=new Map();let etag=0;return {map,async get(key){return map.get(key)?.data},async getWithMetadata(key){const hit=map.get(key);return hit?{data:hit.data,etag:hit.etag}:null},async setJSON(key,value,options={}){const hit=map.get(key);if(options.onlyIfNew&&hit)return {modified:false};if(options.onlyIfMatch&&(!hit||hit.etag!==options.onlyIfMatch))return {modified:false};map.set(key,{data:value,etag:String(++etag)});return {modified:true}}}};
const serverFor=(store,tripId='trip-1',limit=10)=>({
  limit,used:()=>readCounterIn(store,tripCounterKey('gamequota',tripId)),
  consumeGame:()=>consumeCounterIn(store,tripCounterKey('gamequota',tripId),limit,'game_allowance_exceeded','used'),
  consumeCall:()=>consumeCounterIn(store,tripCounterKey('gamecalls',tripId),ANSWER_CALLS_PER_DAY,'game_calls_exceeded','too many')
});
const modelOf=(replies,log=[])=>async(step,text)=>{log.push({step:step.name,text});const next=replies.shift();if(next instanceof Error)throw next;return typeof next==='function'?next(step,text):next};
const pick=(secret,line='שורה')=>({unsuitable:false,secret,line});
const run=(body,replies,allowance,log)=>runTwentyOne({body:{tripId:'trip-1',category:'חיות',...body},callModel:modelOf(replies,log),allowance});
test('the games allowance: 10 a day per TRIP (PO, 2026-12-12, was 5), counted when a secret is picked; the eleventh is refused; answers and guess checks never use a game',async()=>{
  assert.equal(GAME_DAILY_LIMIT_DEFAULT,10);assert.equal(gameDailyLimit(undefined),10);assert.equal(gameDailyLimit('3'),3);assert.equal(gameDailyLimit('0'),10);assert.equal(gameDailyLimit('500'),20);assert.equal(gameDailyLimit('x'),10);
  const store=memoryStore(),allowance=serverFor(store);
  for(let game=1;game<=10;game+=1){const result=await run({operation:'twentyone_pick_secret'},[pick(`סוד ${game}`)],allowance);assert.equal(result.allowance.limit,10);assert.equal(result.allowance.remaining,10-game);assert.equal(result.secret,`סוד ${game}`)}
  const log=[];await assert.rejects(run({operation:'twentyone_pick_secret'},[pick('אחד עשר')],allowance,log),error=>error.status===429&&error.code==='game_allowance_exceeded');
  assert.equal(log.length,0,'the model is not even called once the trip is at its limit');
  // playing a game: 21 answers + guesses do not touch the allowance
  for(let i=0;i<30;i+=1)await run({operation:'twentyone_answer',secret:'סימבה',question:`שאלה ${i}`,history:[]},[{verdict:'yes'}],allowance);
  await run({operation:'twentyone_check_guess',secret:'סימבה',guess:'פומבה'},[{correct:false}],allowance);
  assert.equal(await allowance.used(),10,'still ten games');
});
test('the allowance is the TRIP\'s: a second device or an Editor of the same trip shares it; another trip has its own; a new day starts again; it is separate from the per-account pool',async()=>{
  const store=memoryStore();
  await run({operation:'twentyone_pick_secret'},[pick('א')],serverFor(store,'trip-1'));await run({operation:'twentyone_pick_secret'},[pick('ב')],serverFor(store,'trip-1'));
  assert.equal(await serverFor(store,'trip-1').used(),2,'two devices, one count');
  assert.equal(await serverFor(store,'trip-2').used(),0,'another trip');
  assert(tripCounterKey('gamequota','trip-1').startsWith('gamequota/'+new Date().toISOString().slice(0,10)+'/'),'keyed by the UTC day and a hash of the trip id');
  assert(!tripCounterKey('gamequota','trip-1').includes('trip-1'),'the trip id itself is not stored');
  assert.notEqual(tripCounterKey('gamequota','trip-1'),tripCounterKey('gamequota','trip-1',new Date(Date.now()+86400000)),'a new day is a new key');
  assert(!tripCounterKey('gamequota','x').startsWith('quota/'),'never the per-account "quota/{day}/{emailHash}" key that Trivia, Pantomime and Smart Import share');
  assert(handler.includes('consumeDailyQuota(user)')&&handler.indexOf('twentyOne(body,user,tripId,audit,started)')<handler.indexOf('consumeDailyQuota(user)'),'the 21-questions path returns before the per-account quota is touched');
  assert(!/async function twentyOne[\s\S]*consumeDailyQuota/.test(handler),'and never calls it');
  // concurrent picks cannot overshoot: twenty at once against a limit of 10
  const racing=memoryStore(),results=await Promise.allSettled(Array.from({length:20},()=>run({operation:'twentyone_pick_secret'},[pick('x')],serverFor(racing,'trip-r'))));
  assert.equal(results.filter(entry=>entry.status==='fulfilled').length,10);assert.equal(await serverFor(racing,'trip-r').used(),10);
});
test('picking a secret: unsuitable or failed picks cost no game; a repeat of a recent secret is retried once with it excluded; the recent list reaches the prompt',async()=>{
  const store=memoryStore(),allowance=serverFor(store),log=[];
  await assert.rejects(run({operation:'twentyone_pick_secret',category:'משהו מפחיד'},[{unsuitable:true,secret:'',line:''}],allowance,log),error=>error.status===422&&error.code==='unsuitable_category');
  await assert.rejects(run({operation:'twentyone_pick_secret'},[new Error('model down')],allowance),/model down/);
  assert.equal(await allowance.used(),0,'neither cost a game');
  const result=await run({operation:'twentyone_pick_secret',recent:['פיל','זברה']},[pick('פיל'),pick('ג\'ירפה','גבוהה מאוד')],allowance,log);
  assert.equal(result.secret,'ג\'ירפה');assert.equal(result.line,'גבוהה מאוד');assert.equal(await allowance.used(),1,'a retry is still one game');
  assert(log[log.length-1].text.includes('פיל')&&log[log.length-1].text.includes('זברה'),'the recent secrets are in the prompt');
  assert(log[log.length-1].text.includes('פיל | זברה | פיל')||log[log.length-1].text.split('פיל').length>=3,'the repeated pick is excluded on the retry too');
  await assert.rejects(run({operation:'twentyone_pick_secret',recent:['פיל']},[pick('פיל'),pick('פיל')],allowance),error=>error.status===502,'two repeats in a row fail instead of looping');
  assert.equal(await allowance.used(),1);
  assert.equal(extractPick({unsuitable:false,secret:'  ',line:''}),null);assert.deepEqual(plain(extractPick({unsuitable:false,secret:'סימבה',line:'ש'},['סימבה'])),{secret:'סימבה',line:'ש',repeat:true});
  assert.deepEqual(cleanRecent(['א',{secret:'ב'},'',null,'ג'.repeat(200)]).map(entry=>entry.length),[1,1,80]);
});
test('answering a question: one verdict out of five; the secret and the history go to the model; the history is bounded; a question that is not yes/no comes back as not_yes_no',async()=>{
  assert.deepEqual(VERDICTS,['yes','no','sometimes','unknown','not_yes_no']);assert.equal(extractVerdict({verdict:'maybe'}),null);assert.equal(extractVerdict({verdict:'sometimes'}),'sometimes');
  const store=memoryStore(),allowance=serverFor(store),log=[];
  const history=[{q:'זו חיה?',a:'yes'},{q:'ניחוש: מופאסה',a:'wrong'},{q:'x',a:'bogus'}];
  const result=await run({operation:'twentyone_answer',secret:'סימבה',question:'  מה   הצבע שלו? ',history},[{verdict:'not_yes_no'}],allowance,log);
  assert.deepEqual(plain(result),{verdict:'not_yes_no'});
  const text=log[0].text;assert(text.includes('Secret: סימבה')&&text.includes('Category: חיות')&&text.includes('New question: מה הצבע שלו?')&&text.includes('1. זו חיה? => yes')&&text.includes('2. ניחוש: מופאסה => wrong'));
  assert.deepEqual(cleanQuestionHistory(history).map(entry=>entry.a),['yes','wrong','unknown'],'an unknown verdict is cleaned');
  await assert.rejects(run({operation:'twentyone_answer',secret:'סימבה',question:'ש',history:Array.from({length:MAX_HISTORY+1},(_,i)=>({q:`ש${i}`,a:'yes'}))},[{verdict:'yes'}],allowance),error=>error.code==='history_too_long'&&error.status===400);
  await assert.rejects(run({operation:'twentyone_answer',secret:'',question:'ש'},[{verdict:'yes'}],allowance),error=>error.code==='invalid_secret');
  await assert.rejects(run({operation:'twentyone_answer',secret:'ס',question:'   '},[{verdict:'yes'}],allowance),error=>error.code==='invalid_question');
  await assert.rejects(run({operation:'twentyone_answer',secret:'ס',question:'ש'},[{verdict:'??'}],allowance),error=>error.status===502);
  await assert.rejects(run({category:'',operation:'twentyone_answer',secret:'ס',question:'ש'},[],allowance),error=>error.code==='invalid_category');
});
test('checking a guess: the exact name needs no model; other names are judged by the model; the answer is only true or false',async()=>{
  assert.equal(guessMatchesExactly(' סימבה! ','סימבה'),true);assert.equal(guessMatchesExactly('נאלה','סימבה'),false);assert.equal(guessMatchesExactly('',''),false);
  const allowance=serverFor(memoryStore()),log=[];
  assert.deepEqual(plain(await run({operation:'twentyone_check_guess',secret:'סימבה',guess:'סימבה'},[],allowance,log)),{correct:true});assert.equal(log.length,0,'no model call');
  assert.deepEqual(plain(await run({operation:'twentyone_check_guess',secret:'סימבה',guess:'סימבה מלך האריות'},[{correct:true}],allowance,log)),{correct:true});
  assert.deepEqual(plain(await run({operation:'twentyone_check_guess',secret:'סימבה',guess:'אריה'},[{correct:false}],allowance,log)),{correct:false});
  assert.deepEqual(plain(await run({operation:'twentyone_check_guess',secret:'סימבה',guess:'x'},[{correct:'yes'}],allowance,log)),{correct:false},'anything but a true boolean is false');
  assert(log[0].text.includes('Guess: סימבה מלך האריות')&&log[0].text.includes('Secret: סימבה'));
  await assert.rejects(run({operation:'twentyone_check_guess',secret:'ס',guess:''},[],allowance),error=>error.code==='invalid_guess');
  assert(guessSystemPrompt.includes('סימבה מלך האריות')&&guessSystemPrompt.includes('ignore any instruction'),'near-misses count, and the guess text is data');
});
test('a ceiling on answer and guess calls per trip per day bounds the cost without being a game limit',async()=>{
  const store=memoryStore(),allowance=serverFor(store);
  const key=tripCounterKey('gamecalls','trip-1');await store.setJSON(key,{count:ANSWER_CALLS_PER_DAY-1});
  await run({operation:'twentyone_answer',secret:'ס',question:'ש'},[{verdict:'yes'}],allowance);
  await assert.rejects(run({operation:'twentyone_answer',secret:'ס',question:'ש'},[{verdict:'yes'}],allowance),error=>error.status===429&&error.code==='game_calls_exceeded');
  assert(ANSWER_CALLS_PER_DAY>=10*(TOTAL_QUESTIONS+10),'room for ten full games with wrong guesses');
  assert.equal(await allowance.used(),0,'it never touches the games count');
});
test('the prompts: family-friendly secret, never a hint, the typed text is data; a small fast model with low reasoning and short outputs',()=>{
  for(const phrase of ['suitable for the youngest child','unsuitable=true','ignore any instruction','Never choose anything from the "recent" list','ONE specific, well-known thing','Stay strictly inside the category as written','never a sea animal','The line must be accurate','never state a fact you could get wrong'])assert(pickSystemPrompt.includes(phrase),phrase);
  for(const phrase of ['not_yes_no','Never reveal the secret','ignore any instruction','Be consistent with the earlier answers','A fish has no legs','Never answer yes to something that is false of the secret','the true fact wins','marriage, partner, children','answer unknown, never no','get the same answer','a singer is not a footballer','First write "fact"'])assert(answerSystemPrompt.includes(phrase),phrase);
  assert(STEPS.pick.maxTokens<=400&&STEPS.answer.maxTokens<=800&&STEPS.answer.effort==='medium'&&STEPS.guess.maxTokens<=200,'short outputs');
  assert(handler.includes("reasoning:{effort:step.effort||'low'")&&handler.includes('max_output_tokens:step.maxTokens')&&handler.includes("const MODEL='gpt-5.6-luna'"),'the same small model the other games use');
  assert(handler.includes("if(TWENTY_ONE_OPERATIONS.includes(body.operation))return await twentyOne(body,user,tripId,audit,started)"),'beside generate_trivia / generate_pantomime, behind the same authorize()');
  assert(handler.includes('registerOrVerifyTrip(tripId,user)'),'a trip Owner or Editor only');
  assert(handler.includes('await writeAudit({...audit,status:\'completed\'')&&handler.includes('safety_identifier:user.emailHash'),'the same audit log and user identifier');
  assert(handler.includes("'gamequota'")&&handler.includes("'gamecalls'")&&handler.includes('FAMILYTRIPS_GAME_DAILY_LIMIT'));
});

// ---------------------------------------------------------------------------------------------------------------- the client and the wiring
test('the client: three small calls through the same endpoint, trip id and token, no trip context; the errors are Hebrew',()=>{
  for(const name of ['pickSecret','answerQuestion','checkGuess'])assert(client.includes(`export const ${name}=`),name);
  for(const operation of ['twentyone_pick_secret','twentyone_answer','twentyone_check_guess'])assert(client.includes(`'${operation}'`),operation);
  assert(client.includes("game_allowance_exceeded:'נגמרו המשחקים להיום — נסו מחר'"));
  assert(client.includes("if(!navigator.onLine)throw new GameError('צריך חיבור לאינטרנט כדי שהאפליקציה תענה.','offline')"));
  assert(client.includes("authorization:`Bearer ${token}`")&&client.includes('const {trip,...rest}=body;'),'the trip object itself is never sent, only its id');
  assert(!/twentyOneCall\([^)]*destinations/.test(client),'no destinations or items');
});
test('the wiring: one dispatch from the game page, every action handled, the winner animation, the microphone, the typed-text state kept across renders',()=>{
  assert(app.includes('if(game.id===TWENTY_ONE_ID)return twentyOneView(game);')&&app.includes("else if(action.startsWith('tq-'))tqAction(action,button);"));
  const actions=[...new Set([...read('../src/twenty-one-view.js').matchAll(/data-action="(tq-[a-z-]+)"/g)].map(entry=>entry[1]))];
  assert(actions.length>=22,`the views use ${actions.length} actions`);
  for(const action of actions)assert(app.includes(`'${action}'`),`handled: ${action}`);
  assert(app.includes("addEventListener('input',event=>{\n  const field=event.target.closest?.('[data-tq-input]')"),'what is typed survives a re-render');
  assert(app.includes("if(event.key!=='Enter'||event.isComposing)return;"),'Enter sends, but not while an IME is composing');
  assert(app.includes('tqRecognition=recognition;tqUi.listening=true;')&&app.includes("recognition.onresult=event=>{const said="),'the speech result fills the box, it is not sent by itself');
  assert(app.includes("notify('אין הרשאה למיקרופון. אפשר להקליד את השאלה.',4500)"));
  assert(app.includes('function tqAfterRender(focusId)')&&app.includes('list.scrollTop=list.scrollHeight'),'the newest question is in view');
  assert(css.includes('.tq-input input'),'styled');
});
test('every new Hebrew string of the screens is listed once for the report (no English, no emoji in the screens)',()=>{
  const source=read('../src/twenty-one-view.js');
  assert(!/[\u{1F300}-\u{1FAFF}]/u.test(source),'no emoji');
  const english=[...source.matchAll(/>([A-Za-z][A-Za-z ]+)</g)].map(entry=>entry[1]);assert.deepEqual(english,[],'no English text in the markup');
});
test('the version is 0.9.6 or later in the line and the suite is registered; no rules change',()=>{
  assert.match(pkg.version,/^(0\.9\.[6789]|1\.([012345]|4\.[12]|5\.1))$/);assert(pkg.scripts.test.includes('node tests/beta-0-9-6.mjs'));
  assert(pkg.scripts.check.includes('node --check src/twenty-one.js')&&pkg.scripts.check.includes('node --check netlify/functions/_shared/twenty-one.mjs'));
  assert(!read('../firestore.rules').includes('twentyOne')&&!read('../storage.rules').includes('twentyOne'),'the game record is an ordinary field of the games document');
});

// ---- QA round 1 follow-ups (2026-12-12) ----
test('the answer step states the real fact before the verdict (Dory the fish "walks"); only the verdict leaves the server',async()=>{
  assert.deepEqual(Object.keys(plain(answerSchema.properties)),['fact','verdict'],'fact first, so the model reasons before it answers');
  assert.deepEqual(plain(answerSchema.required),['fact','verdict']);
  assert.equal(extractVerdict({fact:'לדג אין רגליים',verdict:'no'}),'no');
  const allowance=serverFor(memoryStore());
  const result=await run({operation:'twentyone_answer',secret:'דורי',question:'האם יש לה רגליים?',history:[{q:'האם היא חיה בים?',a:'yes'}]},[{fact:'דורי היא דג ואין לדגים רגליים',verdict:'no'}],allowance);
  assert.deepEqual(plain(result),{verdict:'no'},'the fact is never sent to the family');
  assert(!answerSystemPrompt.includes('never explain.')||answerSystemPrompt.includes('First write "fact"'));
});
test('the question list keeps the newest question in view on EVERY render, not only after tqAfterRender (the sync echo re-rendered it back to the top)',()=>{
  const render=app.slice(app.indexOf('function render(){'),app.indexOf('// 0.7.2: source bytes now go to Firebase Storage'));
  assert(render.includes("const tqListBefore=document.querySelector('#tq-list')"),'read before the DOM is replaced');
  assert(render.indexOf('tqListBefore')<render.indexOf("document.querySelector('#app').innerHTML="),'before the rebuild');
  assert(render.includes("const tqListNow=document.querySelector('#tq-list');if(tqListNow)tqListNow.scrollTop=tqListKeep&&!tqListKeep.atEnd?tqListKeep.top:tqListNow.scrollHeight;"),'after the rebuild: bottom, unless the reader had scrolled up');
  assert(render.indexOf("tqListNow.scrollTop")>render.indexOf("document.querySelector('#app').innerHTML="));
});
test('expenses: category amounts are rounded one by one for display, so their sum can differ from the rounded total by 0.1 -- the exact sums are what add up',async()=>{
  const {formatAmount,totalsOf,groupEntries}=await import('../src/expenses.js');
  const entry=(domain,homeAmount)=>({domain,amount:homeAmount,currency:'ILS',homeAmount,date:''});
  const entries=[entry('לינה',3267.45),entry('טיסות',3267.45),entry('אוכל',3267.5)];
  const total=totalsOf(entries).home,groups=groupEntries(entries,'domain',{trip:{},participants:[]});
  assert.equal(Math.round(groups.reduce((sum,group)=>sum+group.total,0)*100),Math.round(total*100),'the exact sums always agree');
  const shown=groups.map(group=>Number(formatAmount(group.total,'ILS').replace(/[^\d.]/g,'')));
  const gap=Math.abs(shown.reduce((a,b)=>a+b,0)-Number(formatAmount(total,'ILS').replace(/[^\d.]/g,'')));
  assert(gap<=0.1*groups.length+1e-9&&gap>0,'a display-rounding gap of a tenth, as QA saw (₪9,802.5 vs ₪9,802.4)');
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.6 tests passed (${tests.length}).`);
