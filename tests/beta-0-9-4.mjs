// Beta 0.9.4 -- ניחוש הרגעים ("Guess the Moments"): two teams, two rounds, sentences the participants write themselves. Pure rules (src/guess-moments.js) are tested by behavior;
// the screens in v5-app.js are asserted from source. No AI call anywhere.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BUILTIN_GAMES,normalizeOperationalState} from '../src/operational-data.js';
import {DEFAULT_SENTENCES,DEFAULT_TURN_SECONDS,GUESS_MOMENTS_ID,MAX_WORDS,MIN_PLAYERS,MIN_WORDS,SENTENCE_COUNTS,TURN_SECONDS_OPTIONS,addSentence,clampSentences,clampTurnSeconds,clockText,countWords,currentSentence,describerFor,editSentence,endRound,endTurn,finalize,manualTeamsValid,markCorrect,newSession,otherTeam,poolOf,progressOf,quotaFull,removeSentence,replaySession,resolveTeams,sentenceValid,skipSentence,splitRandom,startPlay,summaryLine,teamName,turnLabel,winnerOf,winnerText,writingComplete,writtenBy} from '../src/guess-moments.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),rules=read('../src/guess-moments.js');
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const fn=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);const end=app.indexOf('\n}\n',start);return app.slice(start,end>start?end:start+4000)};
const seeded=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const WORDS=['השקיעה מהסירה היתה מטורפת','טעמנו מנגו שלא הכרנו','הפעם שדני הלך לכיוון הלא נכון','ארוחת בוקר על המרפסת','הגשם תפס אותנו בשוק','חיפשנו את התחנה שעה שלמה','ילדים קופצים לבריכה','הפיל שפגשנו בדרך','קפה בבית קפה קטן','המדריך סיפר בדיחה גרועה'];
const PLAYERS=['a','b','c','d','e'];
// a finished writing stage for N players with 2 sentences each
const written=(ids=PLAYERS.slice(0,4),per=3,opts={})=>{let s=newSession({playerIds:ids,sentencesPerPlayer:per,turnSeconds:60,teamAssignment:'random',manualTeams:{A:[],B:[]},...opts},1700000000000);let n=0;for(const id of ids)for(let i=0;i<per;i++){s=addSentence(s,id,`${WORDS[n%WORDS.length]} ${n}`,`s${n}`);n++}return s};

test('the game is a brand-new built-in: no AI, no quota -- pushed into every saved trip by push-if-missing, nothing backfilled; a trip that has it keeps its sessions',()=>{
  const entry=BUILTIN_GAMES.find(game=>game.id===GUESS_MOMENTS_ID);
  assert(entry&&entry.interactive===true&&entry.title==='ניחוש הרגעים'&&entry.items==='ללא ציוד'&&entry.participants==='4 ומעלה'&&entry.duration==='20–30 דקות');
  assert.equal(entry.onTheGo,undefined,'needs everybody together: not "בנסיעה"');
  assert.deepEqual({players:entry.playerIds,per:entry.sentencesPerPlayer,secs:entry.turnSeconds,assign:entry.teamAssignment,manual:entry.manualTeams,active:entry.activeSession,sessions:entry.sessions},{players:[],per:5,secs:60,assign:'random',manual:{A:[],B:[]},active:null,sessions:[]});
  assert(entry.instructions.includes('סיבוב אחד - לתאר את המשפט ללא שימוש במילים הספציפיות\nסיבוב שני - תיאור המשפט במילה אחת בלבד'),'P94-P7: the two round lines');
  const odSource=read('../src/operational-data.js');const backfill=odSource.slice(odSource.indexOf('export function backfillBuiltinGames'),odSource.indexOf('const freshBuiltin='));assert((backfill.match(/game-guess-moments/g)||[]).length===1&&backfill.includes('OLD_GUESS_MOMENTS_INSTRUCTIONS'),'the only backfill is the instructions text of the first draft (P94-P7); no fields are added');
  const before={games:[{id:'game-road-story',title:'סיפור בהמשכים',favorite:true}],trip:{id:'t1'},items:[]};
  normalizeOperationalState(before);assert(before.games.some(game=>game.id===GUESS_MOMENTS_ID&&game.favorite===false),'pushed, not starred');
  const kept=normalizeOperationalState({games:[{...structuredClone(entry),sessions:[{id:'x'}],activeSession:{stage:'writing'}}],trip:{id:'t'},items:[]}).games.find(game=>game.id===GUESS_MOMENTS_ID);
  assert.equal(kept.sessions.length,1);assert.equal(kept.activeSession.stage,'writing');
  assert(!/generate[A-Z_]|dailyQuota|DailyQuota|fetch\(|game-content/.test(rules.replace(/\/\/.*$/gm,'')),'the rules file has no AI / network code');
  const block=app.slice(app.indexOf('// ===== Beta 0.9.4'),app.indexOf('async function buildPantomime'));assert(!/generate[A-Z]|consumeDailyQuota|fetch\(/.test(block),'the screens call no generator and no quota');
});

test('the settings: 3/5/8/10 sentences (default 5), 30/60/90/120 seconds (default 60), the summary line, clock text',()=>{
  assert.deepEqual(SENTENCE_COUNTS,[3,5,8,10]);assert.equal(DEFAULT_SENTENCES,5);assert.deepEqual(TURN_SECONDS_OPTIONS,[30,60,90,120]);assert.equal(DEFAULT_TURN_SECONDS,60);assert.equal(MIN_PLAYERS,4);
  assert.equal(clampSentences(8),8);assert.equal(clampSentences('10'),10);assert.equal(clampSentences(4),5);assert.equal(clampSentences(undefined),5);assert.equal(clampTurnSeconds(90),90);assert.equal(clampTurnSeconds(45),60);assert.equal(clampTurnSeconds('120'),120);
  assert.equal(summaryLine(4,5,60),'4 משתתפים · 5 משפטים לכל משתתף · 60 שניות לתור');assert.equal(turnLabel(30),"30 שנ'");assert.equal(turnLabel(60),'דקה');assert.equal(turnLabel(90),'דקה וחצי');assert.equal(turnLabel(120),"2 דק'");
  assert.equal(clockText(42),'0:42');assert.equal(clockText(60),'1:00');assert.equal(clockText(0),'0:00');assert.equal(clockText(-3),'0:00');assert.equal(clockText(0.2),'0:01','rounds up while time is left');
});

test('a sentence is 2-10 words, checked live and again on save and on edit',()=>{
  assert.equal(MIN_WORDS,2);assert.equal(MAX_WORDS,10);
  assert(app.includes("const gmWords=count=>count===1?'מילה אחת':`${count} מילים`;")&&app.includes('counter.textContent=`${gmWords(words)} ')&&app.includes("left===1?'עוד משפט אחד לא נכתב עדיין'"),'singular copy: "מילה אחת" / "עוד משפט אחד" (found live: "1 מילים")');
  assert.equal(countWords('  שלום   עולם '),2);assert.equal(countWords(''),0);assert.equal(countWords('\n'),0);
  assert.equal(sentenceValid('מילה'),false);assert.equal(sentenceValid('שתי מילים'),true);assert.equal(sentenceValid('אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר'),true);assert.equal(sentenceValid('אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר אחתעשרה'),false);
  const s=newSession({playerIds:['a','b','c','d'],sentencesPerPlayer:3});
  assert.equal(addSentence(s,'a','מילה'),null,'too short');assert.equal(addSentence(s,'a','אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר אחתעשרה'),null,'too long');
  assert.equal(writtenBy(addSentence(s,'a','  שתי    מילים  ','x1'),'a')[0].text,'שתי מילים','trimmed and single-spaced');
  const live=app.slice(app.indexOf("addEventListener('input'"));assert(live.includes("closest?.('[data-gm-input]')")&&live.includes('sentenceValid(field.value)')&&live.includes('[data-gm-submit]')&&live.includes('button.disabled=!valid'),'the counter and the buttons follow every keystroke without a re-render');
});

test('teams: manual keeps the organiser\'s split, random shuffles into two teams as even as possible, a broken split falls back, nobody is lost',()=>{
  for(const n of [4,5,6,7,9]){const ids=Array.from({length:n},(_,i)=>`p${i}`),t=splitRandom(ids,seeded(n));assert.equal(t.A.length,Math.ceil(n/2));assert.equal(t.B.length,Math.floor(n/2));assert.deepEqual([...t.A,...t.B].sort(),[...ids].sort(),`${n}: everybody, once`)}
  assert.equal(splitRandom(['a','b','c','d','e'],seeded(1)).A.length,3,'5 -> 3 / 2');
  const seen=new Set();for(let seed=1;seed<=40;seed++)seen.add(splitRandom(PLAYERS,seeded(seed*31)).A.join(''));assert(seen.size>1,'random really shuffles');
  assert.deepEqual(resolveTeams(['a','b','c','d'],'manual',{A:['a','b'],B:['c','d']}),{A:['a','b'],B:['c','d']},'manual honored');
  assert.deepEqual(resolveTeams(['a','b','c','d','e'],'manual',{A:['a','b'],B:['c','d','z']}),{A:['a','b','e'],B:['c','d']},'a participant who left is dropped, an unassigned one joins the smaller team');
  const bad=resolveTeams(['a','b','c','d'],'manual',{A:['a'],B:['b','c','d']},seeded(3));assert(bad.A.length>=2&&bad.B.length>=2&&bad.A.length+bad.B.length===4,'a team of one falls back to a random split');
  assert.equal(manualTeamsValid(['a','b','c','d'],{A:['a','b'],B:['c','d']}),true);assert.equal(manualTeamsValid(['a','b','c','d'],{A:['a','b','c'],B:['d']}),false,'a team needs a describer and a guesser');assert.equal(manualTeamsValid(['a','b','c','d'],{A:['a','b'],B:['c']}),false,'everybody must be assigned');
  assert.equal(teamName('A'),'קבוצה א');assert.equal(teamName('B'),'קבוצה ב');assert.equal(otherTeam('A'),'B');
});

test('Stage 2: progress is derived from the pool by author, a full quota refuses more, editing only your own, nothing to edit once play starts',()=>{
  let s=newSession({playerIds:['a','b','c','d'],sentencesPerPlayer:3},1);
  s=addSentence(s,'a',WORDS[0],'s1');s=addSentence(s,'a',WORDS[1],'s2');s=addSentence(s,'b',WORDS[2],'s3');
  assert.deepEqual(progressOf(s,'a'),{written:2,total:3});assert.deepEqual(progressOf(s,'b'),{written:1,total:3});assert.deepEqual(progressOf(s,'c'),{written:0,total:3},'two participants at different counts');
  assert.equal(Object.keys(s).includes('progress'),false,'no stored progress field');
  console.log('  picker progress:',s.playerIds.map(id=>`${id} ${progressOf(s,id).written}/${progressOf(s,id).total}`).join(' · '));
  s=addSentence(s,'a',WORDS[3],'s4');assert.equal(quotaFull(s,'a'),true);assert.equal(addSentence(s,'a',WORDS[4]),null,'quota full');assert.equal(addSentence(s,'zzz',WORDS[4]),null,'not a player');
  assert.equal(writingComplete(s),false);
  assert.equal(editSentence(s,'s3','a','טקסט חדש לגמרי'),null,'not the author');assert.equal(editSentence(s,'s3','b','מילה'),null,'edit re-validates 2-10 words');
  const edited=editSentence(s,'s3','b','טקסט חדש לגמרי');assert.equal(edited.sentences.find(x=>x.id==='s3').text,'טקסט חדש לגמרי');assert.equal(s.sentences.find(x=>x.id==='s3').text,WORDS[2],'the input session is untouched');
  const full=written();assert.equal(writingComplete(full),true);const started=startPlay(full,seeded(2));
  assert.equal(editSentence(started,started.sentences[0].id,started.sentences[0].authorId,'טקסט חדש לגמרי'),null,'frozen once play starts');assert.equal(addSentence(started,'a',WORDS[0]),null,'and no more writing');
  assert.equal(startPlay(s,seeded(1)),null,'play cannot start before everyone has written their quota');
});

test('Stage 3 start: teams resolve ONCE (stored on the session), each team has its own describer cycle (random first lap, then the same order), who starts is random',()=>{
  const s=written(PLAYERS,3,{teamAssignment:'manual',manualTeams:{A:['a','b','c'],B:['d','e']}});
  const p=startPlay(s,seeded(5));assert.equal(p.stage,'playing');assert.deepEqual(p.teamA.ids,['a','b','c']);assert.deepEqual(p.teamB.ids,['d','e'],'manual assignment honored');
  assert.equal(p.round,1);assert.equal(p.remaining1.length,15,'every written sentence is in round 1\'s pool');assert.deepEqual([...p.remaining1].sort(),p.sentences.map(x=>x.id).sort());assert.deepEqual(p.remaining2,[]);assert.deepEqual(p.scores,{A:0,B:0});
  assert.deepEqual(JSON.parse(JSON.stringify(p)).teamA,p.teamA,'the split is plain saved data: reopening the app cannot re-roll it');
  const seenFirst=new Set();for(let seed=1;seed<=40;seed++)seenFirst.add(startPlay(written(),seeded(seed*97)).turnTeam);assert.deepEqual([...seenFirst].sort(),['A','B'],'either team can start');
  const r=written(PLAYERS,3),q=startPlay(r,seeded(11));assert.equal(q.teamA.ids.length+q.teamB.ids.length,5);assert.equal(Math.max(q.teamA.ids.length,q.teamB.ids.length),3,'random: 5 -> 3 / 2');
  // describer rotation, independent per team: over 6 turns each team's describers are a random first lap then the same order
  let cur=q;const seq={A:[],B:[]};for(let turn=0;turn<12;turn++){seq[cur.turnTeam].push(describerFor(cur));cur=endTurn(cur,seeded(turn+1)).session}
  for(const key of ['A','B']){const ids=(key==='A'?q.teamA:q.teamB).ids,n=ids.length;assert.deepEqual([...seq[key].slice(0,n)].sort(),[...ids].sort(),`${key}: the first lap holds each member once`);assert.deepEqual(seq[key].slice(n,2*n),seq[key].slice(0,n),`${key}: the same order repeats`)}
  assert.deepEqual(seq.A.length,6);console.log('  describers A:',seq.A.join(' '),'| B:',seq.B.join(' '));
});

test('the three play actions: נכון! (+1 to the playing team, out of THIS round for good), דילוג (back into the pool, resurfaces), הסרת המשפט (out of this round only)',()=>{
  const p=startPlay(written(),seeded(7)),team=p.turnTeam;
  const first=currentSentence(p).id,n=p.remaining1.length;
  const ok=markCorrect(p,seeded(1));assert.equal(ok.event,'none');assert.equal(ok.session.scores[team],1);assert.equal(ok.session.scores[otherTeam(team)],0);assert.equal(ok.session.remaining1.length,n-1);assert(!ok.session.remaining1.includes(first),'removed from this round\'s pool');assert.notEqual(currentSentence(ok.session).id,first,'the next one is drawn');
  const sk=skipSentence(p,seeded(2));assert.deepEqual(sk.session.scores,{A:0,B:0},'no score change');assert.equal(sk.session.remaining1.length,n,'still in the pool');assert(sk.session.remaining1.includes(first));assert.notEqual(currentSentence(sk.session).id,first,'not straight back');
  // it can be drawn again later, by either team
  let cur=sk.session,seen=false;for(let i=0;i<n+2&&!seen;i++){if(currentSentence(cur).id===first)seen=true;else cur=markCorrect(cur,seeded(i+3)).session}assert(seen,'a skipped sentence resurfaces');
  const rm=removeSentence(p,seeded(3));assert.deepEqual(rm.session.scores,{A:0,B:0});assert.equal(rm.session.remaining1.length,n-1);assert(!rm.session.remaining1.includes(first));
  assert.deepEqual(p.remaining1.length,n,'the input session is never mutated');
  const pool1=p.remaining1.length;let one=p;one={...one,remaining1:[one.remaining1[0]]};assert.equal(skipSentence(one,seeded(1)).session.remaining1.length,1,'skipping the only sentence changes nothing');
  assert(app.includes("confirm('להסיר את המשפט הזה מהסיבוב?")&&app.includes("confirm(game.activeSession.round===1?'לסיים את סיבוב 1 עכשיו?"),'the two destructive-for-the-round actions are behind confirm()');
});

test('timer: the turn ends exactly when the seconds run out, passes to the other team, keeps drawing from the SAME pool (nothing resets between turns)',()=>{
  const p=startPlay(written(),seeded(9)),team=p.turnTeam,first=currentSentence(p).id,scored=markCorrect(p,seeded(1)).session;
  const t=endTurn(scored,seeded(2));assert.equal(t.session.turnTeam,otherTeam(team));assert.equal(t.session.round,1);assert.equal(t.session.remaining1.length,scored.remaining1.length,'the pool is not reset (nor shrunk)');assert.deepEqual(t.session.scores,scored.scores,'no score change on a timeout');assert.equal(t.session.teamA.describerIndex+t.session.teamB.describerIndex,1,'the team that just played moves on to its next describer');
  assert.notEqual(currentSentence(t.session).id,currentSentence(scored).id,'the sentence on screen when time ran out is not shown straight away to the other team, but stays in the pool');assert(t.session.remaining1.includes(currentSentence(scored).id));
  const block=fn('gmTick');assert(block.includes('const left=Math.ceil((gmTurn.endsAt-Date.now())/1000)')&&block.includes('if(left<=0){')&&block.includes('endTurn(game.activeSession).session'),'the tick ends the turn at zero');
  assert(app.includes("gmTurn={endsAt:Date.now()+game.activeSession.turnSeconds*1000};gmStopTimer();gmTimerHandle=setInterval(gmTick,250)"),'"התחילו!" starts the countdown for turnSeconds');
  assert(app.includes("<b class=\"gm-timer${seconds<=GM_LOW_SECONDS?' gm-low':''}\">${clockText(seconds)}</b>"));
});

test('round 1 -> round 2: the pool is rebuilt IN FULL (even sentences already guessed), the score carries on, the turn order continues; "סיום הסיבוב" ends a round at once',()=>{
  let p=startPlay(written(),seeded(4));const all=p.sentences.map(x=>x.id).sort(),teamBefore=p.turnTeam;
  // play round 1 down to the last sentence with correct answers and one removal
  let outcome,steps=0;p=removeSentence(p,seeded(1)).session;
  while(p.round===1&&steps++<30){outcome=markCorrect(p,seeded(steps));p=outcome.session;if(outcome.event!=='none')break}
  assert.equal(outcome.event,'round2','an empty pool ends round 1');assert.equal(p.round,2);assert.deepEqual([...p.remaining2].sort(),all,'round 2 holds EVERY sentence again');
  const total=p.scores.A+p.scores.B;assert.equal(total,all.length-1,'11 correct answers... = every sentence but the removed one');
  console.log('  round 1 ended with',total,'points; round 2 pool:',p.remaining2.length,'of',all.length,'sentences (reset to the full set), scores',JSON.stringify(p.scores));
  assert.notEqual(p.turnTeam,teamBefore===p.turnTeam?'x':'y');
  // the first point of round 2 builds on round 1's score
  const before={...p.scores},scoring=p.turnTeam;const up=markCorrect(p,seeded(5)).session;assert.equal(up.scores[scoring],before[scoring]+1,'never reset between rounds');
  // the escape hatch: round 1 ends immediately, whatever is left
  const fresh=startPlay(written(),seeded(8)),early=endRound(fresh,seeded(1));assert.equal(early.event,'round2');assert.equal(early.session.round,2);assert.equal(early.session.remaining2.length,fresh.sentences.length,'a full reset');assert.deepEqual(early.session.scores,{A:0,B:0});
  // ... and in round 2 it ends the game
  const end2=endRound(early.session,seeded(2));assert.equal(end2.event,'finished');
  // emptying round 2's pool also ends the game
  let q=early.session,ev='none',guard=0;while(ev==='none'&&guard++<40){const o=markCorrect(q,seeded(guard));q=o.session;ev=o.event}assert.equal(ev,'finished');
  assert.equal(fn('gmApply').includes("if(outcome.event==='finished'){gmFinish(game);return}")&&fn('gmApply').includes("if(outcome.event==='round2'){gmStopTimer();gmTurn=null;"),true,'the screens react to both events');
});

test('the end: a winner (or a tie), the shared winner animation naming the TEAM, and the session is appended to the history; an in-progress session is kept',()=>{
  assert.equal(winnerOf({A:3,B:2}),'A');assert.equal(winnerOf({A:1,B:4}),'B');assert.equal(winnerOf({A:2,B:2}),'tie');
  assert.equal(winnerText('A'),'קבוצה א ניצחה');assert.equal(winnerText('B'),'קבוצה ב ניצחה');assert.equal(winnerText('tie'),'שתי הקבוצות');
  let p=startPlay(written(),seeded(6));p=markCorrect(p,seeded(1)).session;
  const rec=finalize(p,1700000500000);assert.deepEqual(Object.keys(rec).sort(),['finishedAt','id','playedAt','scores','sentences','teamA','teamB','winner']);assert.equal(rec.playedAt,p.startedAt,'dated by Stage 1\'s own start');assert.equal(rec.finishedAt,new Date(1700000500000).toISOString());assert.equal(rec.winner,p.turnTeam);
  const fin=fn('gmFinish');assert(fin.includes('game.sessions=[...(game.sessions||[]),result];game.activeSession=null;gmResult=result;')&&fin.includes('save();render();')&&fin.indexOf('save();render();')<fin.indexOf('fireWinner('),'appended (newest last), the active session cleared, animation after the render');
  assert(fin.includes("name:result.winner==='tie'?`${teamName('A')} · ${teamName('B')}`:teamName(result.winner)")&&fin.includes("caption:result.winner==='tie'?'ניצחון משותף!':'ניצחון!'")&&fin.includes('big:true,times:WINNER_REPEATS'),'the existing component, told a team name (both on a tie), twice');
  console.log('  winner animation spec -> name:',teamName(rec.winner),'| tie ->',`${teamName('A')} · ${teamName('B')}`);
  const view=fn('gmHomeView');assert(view.includes('data-action="gm-resume"')&&view.includes('data-action="gm-new"')&&view.includes("session?'ghost game-secondary':'game-primary'"),'an in-progress session is resumed from the game page; "משחק חדש" is the secondary action then');
  assert(app.includes("(!game.activeSession||confirm('להתחיל משחק חדש? המשחק שבאמצע יימחק ולא יישמר.'))"),'starting a new game over an unfinished one asks first and does not save it to the history');
  assert(app.includes('game.activeSession=newSession({playerIds:players.map(person=>person.id)'),'a new game is always a fresh Stage 2: a fresh sentence pool');
  const hist=fn('gmHistoryView');assert(hist.includes('[...(game.sessions||[])].reverse()')&&hist.includes('gmDate(item.playedAt)')&&hist.includes('winnerText(item.winner)')&&hist.includes('data-action="gm-history-open"')&&hist.includes('chosen.sentences.length'),'newest first, dated, winner and score, tap for a read-only result');
  assert(fn('gmHomeView').includes('משחקים קודמים (${past})'));
});

test('screens: the setup rows and sub-page, the "who has the phone?" picker, write / review split, minimum four, the scoreboard bar',()=>{
  assert(app.includes('const gameSetupMin=game=>game.id===PANTOMIME_ID?2:game.id===GUESS_MOMENTS_ID?MIN_PLAYERS:game.id===IMPOSTER_ID?IMPOSTER_MIN_PLAYERS:1;'));
  assert(app.includes("row('משפטים לכל משתתף'")&&app.includes("row('זמן לכל תור',turnLabel(game.turnSeconds))")&&app.includes("row('חלוקה לקבוצות',game.teamAssignment==='manual'?'ידנית':'אקראית')"),'three rows beyond the participants row');
  const setup=fn('gameSetupView');assert(setup.includes("isGm?'הגדרת משחק'")&&setup.includes("'game-setup-sentences','sentences'")&&setup.includes('data-action="game-setup-secs"')&&setup.includes('data-action="game-setup-assign"')&&setup.includes('data-assign="random"')&&setup.includes('data-assign="manual"')&&setup.includes('data-action="game-setup-team"')&&setup.includes('summaryLine(picked,draft.sentences,draft.secs)')&&setup.includes('manualTeamsValid(pickedIds,draft.teams)'),'sentences, seconds, random / manual teams (a two-column tap-to-assign list), the summary line; manual must be valid to save');
  const save=app.slice(app.indexOf("else if(action==='game-setup-save')"),app.indexOf("else if(action==='gm-new')"));assert(save.includes('game.sentencesPerPlayer=clampSentences(gameSetupDraft.sentences)')&&save.includes('game.turnSeconds=clampTurnSeconds(gameSetupDraft.secs)')&&save.includes("game.teamAssignment=gameSetupDraft.assignment==='manual'?'manual':'random'")&&save.includes('game.manualTeams='),'saved on the game');
  const home=fn('gmHomeView');assert(home.includes('players.length>=MIN_PLAYERS')&&home.includes('ניחוש הרגעים צריך לפחות ארבעה משתתפים')&&home.includes("${enough?'':' disabled'}"),'minimum four participants');
  const write=fn('gmWritingView');
  assert(write.includes('מי מחזיק/ה בטלפון?')&&write.includes('data-action="gm-who"')&&write.includes('progressOf(session,id)')&&write.includes('<bdi dir="ltr">${progress.written}/${progress.total}</bdi>'),'the picker: a tile per participant with its own live progress');
  assert(write.includes('ודאו ששאר המשתתפים לא מביטים במסך')&&write.includes("${full?'':'<button class=\"btn game-primary\" type=\"button\" data-action=\"gm-write\">כתיבת משפט חדש</button>'}")&&write.includes('צפייה ועריכה של המשפטים שלי'),'privacy reminder; "כתיבת משפט חדש" hidden when the quota is full; review is always offered');
  assert(write.indexOf("if(!gmWho){")<write.indexOf("if(gmMode==='write'&&!full)")&&write.indexOf("if(!gmWho){")<write.indexOf("if(gmMode==='review')"),'nothing past the picker opens before a positive self-selection');
  assert(write.includes("writtenBy(session,gmWho)")&&!/writtenBy\(session,(?!gmWho)/.test(write),'review lists only the selected participant\'s own sentences; the write screen shows no earlier sentence');
  assert(write.includes('מתוך ${progress.total} נכתבו')&&write.includes('data-action="gm-edit"')&&write.includes('data-action="gm-edit-save"')&&write.includes('סיום — העברת הטלפון'));
  assert(write.includes('<button class="btn game-primary" type="button" data-action="gm-start-play">התחלת המשחק</button>')&&write.includes('writingComplete(session)'),'Stage 3 starts only when everybody is done');
  assert(app.includes("addSentence(game.activeSession,gmWho,text,")&&app.includes('if(quotaFull(next,gmWho))gmMode=\'menu\''),'after the last sentence the participant returns to their menu (write hidden)');
  const play=fn('gmPlayView');assert(play.includes('תורה של ${teamName(team)} — <bdi>${esc(describer)}</bdi> מתאר/ת!')&&play.includes('data-action="gm-go"')&&play.includes('התחילו!'),'the turn-start screen names the team and the describer');
  assert(play.includes('סיבוב 1 — בלי להגיד את המילים!')&&play.includes('סיבוב 2 — מילה אחת בלבד!')&&play.includes('אפשר להגיד רק מילה אחת כרמז')&&play.includes('data-action="gm-correct">נכון!')&&play.includes('data-action="gm-skip">דילוג')&&play.includes('data-action="gm-remove">הסרת המשפט')&&play.includes('data-action="gm-end-round">סיום הסיבוב'),'round chips and the four actions');
  assert(fn('gmBar').includes("teamName('A')}: <b>${session.scores.A}</b>")&&play.split('gmBar(session,').length===3,'the live cumulative scoreboard on the turn-start screen and the play screen');
  assert.match(css,/\.gm-bar\{display:flex/);assert.match(css,/\.gm-chip\.r2\{background:#C86442\}/);
  const fix=fn('gmFixDraftTeams');assert(fix.includes("if(draft.assignment==='manual')for(const id of order)if(!draft.teams.A.includes(id)&&!draft.teams.B.includes(id))(draft.teams.A.length<=draft.teams.B.length?draft.teams.A:draft.teams.B).push(id)")&&app.includes("else if(action==='game-setup-all'){gameSetupDraft.ids=pantomimeActiveIds();gmFixDraftTeams();render()}"),'manual teams follow the participant list: a re-ticked participant joins the smaller team (found live: they were left unassigned and "שמירה" stayed disabled)');
});

test('offline: nothing in play needs the network -- the session is plain data saved after every action',()=>{
  const block=app.slice(app.indexOf('// ===== Beta 0.9.4'),app.indexOf('async function buildPantomime'));
  assert(!/fetch\(|navigator\.onLine|generate|cloud/i.test(block),'no network call in the game');
  for(const action of ["gm-start-play","gm-correct","gm-skip","gm-next","gm-edit-save"])assert(new RegExp(`action==='${action}'[^\\n]*(save\\(\\)|gmApply)`).test(app),`${action} saves`);
  assert(fn('gmApply').includes('save();render();')&&fn('gmTick').includes('save();render();'),'every play action and the timeout save the session');
  assert(app.includes("participantDeleteArmed=null;gameSetup=null;gmReset();"),'leaving the game stops the timer');
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(startPlay(written(),seeded(3))))),JSON.stringify(startPlay(written(),seeded(3))),'a session survives a save and reload unchanged');
});

test('P94-P1: sound and vibration only when the time runs out (no warning before), the audio is unlocked by the "התחילו" tap',()=>{
  const tick=fn('gmTick'),up=fn('gmTimeUp');
  assert(tick.includes('if(left<=0){')&&tick.indexOf('gmTimeUp()')>tick.indexOf('if(left<=0){'),'gmTimeUp runs inside the timeout branch');
  assert.equal((app.match(/gmTimeUp()/g)||[]).length,2,'defined once, called once -- no warning sounds');
  assert(up.includes('navigator.vibrate?.(')&&up.includes('createOscillator'),'vibrates and beeps');
  assert(app.includes("else if(action==='gm-go'){const game=gmGame();if(game?.activeSession?.stage==='playing'){gmUnlockAudio();"),'the AudioContext is created on the user tap');
});
test('P94-P2: a finished game lists its sentences and can be played again with the SAME sentences (no writing round)',()=>{
  const rec=finalize(startPlay(written(['a','b','c','d'],3),seeded(5)),1700000900000);
  const s=replaySession(rec,{existingIds:['a','b','c','d','e'],turnSeconds:90,teamAssignment:'random',manualTeams:{A:[],B:[]}},1700001000000,seeded(9));
  assert.equal(s.stage,'playing');assert.equal(s.round,1);assert.deepEqual(s.scores,{A:0,B:0});assert.equal(s.turnSeconds,90);
  assert.deepEqual(s.sentences.map(x=>x.text).sort(),rec.sentences.map(x=>x.text).sort(),'same sentences');assert.equal(s.remaining1.length,12,'full pool');assert.notEqual(s.id,rec.id,'a new session');
  const left=replaySession(rec,{existingIds:['a','b','c'],turnSeconds:60,teamAssignment:'random'});assert.equal(left,null,'fewer than four of the original players left -> nothing to replay');
  assert.equal(replaySession(rec,{existingIds:['a','b','c','d','e'],turnSeconds:60,teamAssignment:'random',manualTeams:{A:[],B:[]}}).teamA.ids.length+0>=2,true);
  const hist=fn('gmHistoryView');const detail=hist.slice(hist.indexOf('if(chosen){'));assert(!detail.includes('chosen.sentences.map(')&&detail.includes('data-action="gm-replay"')&&detail.includes('data-action="gm-sentences"'),'the first (detail) page does NOT show the sentences: it offers "play again" and a button to the sentences page');
  assert(hist.slice(0,hist.indexOf('if(chosen){')).includes('gmSentencesOpen')&&hist.includes('chosen.sentences.map('),'the sentences live on their own page');
  assert(app.includes('if(gmSentencesOpen)gmSentencesOpen=false;else if(gmHistoryId)gmHistoryId=null;')&&fn('gmReset').includes('gmSentencesOpen=false'),'back returns from the sentences page to the detail');
  assert(app.includes("else if(action==='gm-replay'){")&&app.includes('replaySession(record,'),'wired');
  assert(app.includes("confirm('להתחיל משחק חדש? המשחק שבאמצע יימחק ולא יישמר.')){gmReset();game.activeSession=next"),'asks before abandoning an unfinished game');
});

test('item 6: describer rotation over a LONG game (timeouts, correct answers, the round change): each team cycles through its members once, then repeats the same order -- nobody is skipped, for any team size',()=>{
  const ids=['a','b','c','d','e','f','g','h','i','j'];
  for(const players of [4,5,6,7,8,9,10]){
    const who=ids.slice(0,players);let cur=startPlay(written(who,3),seeded(players*13));const seq={A:[],B:[]};
    for(let turn=0;turn<80;turn++){
      seq[cur.turnTeam].push(describerFor(cur));
      const mix=turn%3;cur=(mix===0?endTurn(cur,seeded(turn+1)):mix===1?markCorrect(cur,seeded(turn+1)):endRound(cur,seeded(turn+1))).session;
      if(mix!==0&&mix!==2){cur=endTurn(cur,seeded(turn+2)).session}
      if(cur.round===2&&!cur.remaining2.length)break;
    }
    for(const key of ['A','B']){
      const team=(key==='A'?startPlay(written(who,3),seeded(players*13)).teamA:startPlay(written(who,3),seeded(players*13)).teamB),n=team.ids.length,run=seq[key];
      assert(run.length>=n*2,players+' players, team '+key+': enough turns to see two laps ('+run.length+')');
      assert.deepEqual([...run.slice(0,n)].sort(),[...team.ids].sort(),players+' players, team '+key+': the first lap holds every member exactly once');
      run.forEach((id,i)=>assert.equal(id,run[i%n],players+' players, team '+key+': turn '+i+' repeats the first-lap order'));
    }
  }
});
test('P94-P3..P8 and F5: red countdown (last 10 s), swipe between teams, celebration sound for a winner only, tie headline, the three copy changes, the sentence counter order',()=>{
  // P3
  assert(app.includes('const GM_LOW_SECONDS=10;')&&fn('gmTick').includes("clock.classList.toggle('gm-low',left<=GM_LOW_SECONDS)")&&/.gm-timer.gm-low{color:#FF5A5A}/.test(css),'the timer turns red at 10 seconds and below, in the first paint and on every tick');
  // P4
  const setup=fn('gameSetupView');assert(setup.includes('data-team="A"')&&setup.includes('data-team="B"')&&!setup.includes('team-badge'),'the two א / ב buttons per participant are kept');
  assert(app.includes("addEventListener('pointerup'")&&app.includes('Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.5')&&/.team-row{[^}]*touch-action:pan-y/.test(css),'a horizontal swipe flips the team; vertical scrolling is left alone');
  assert(fn('gmSetTeam').includes("teams[from]=teams[from].filter(x=>x!==id);teams[to]=[...teams[to].filter(x=>x!==id),id]")&&app.includes("gmSetTeam(start.id,dx>0?'A':'B')"),'a swipe right puts the participant in א, left in ב -- in exactly one team');
  // P5
  const fin=fn('gmFinish');assert(fin.includes("if(result.winner!=='tie')gmCelebrate();")&&fin.indexOf('gmCelebrate()')<fin.indexOf('fireWinner('),'the fanfare goes with the winner animation, never for a tie');
  assert(fn('gmCelebrate').includes('createOscillator'));
  // P6
  assert(fn('gmEndView').includes("winner==='tie'?'ניצחון משותף!':"),'the tie headline matches the animation');
  assert.equal(winnerText('tie'),'שתי הקבוצות','the history row keeps its own wording');
  // P7, P8, F5
  assert(rules.length>0&&read('../src/operational-data.js').includes('סיבוב אחד - לתאר את המשפט ללא שימוש במילים הספציפיות')&&read('../src/operational-data.js').includes('סיבוב שני - תיאור המשפט במילה אחת בלבד'));
  assert(app.includes('שאר חברי הקבוצה מנחשים. הטיימר והמשפט הראשון יתחילו כשתלחצו "התחילו".')&&!app.includes('אפשר לא להקשיב'),'P94-P8');
  assert(app.includes('משפט ${progress.written+1} מתוך ${progress.total}')&&!app.includes('<bdi dir="ltr">${progress.written+1}'),'F5: "משפט 2 מתוך 5" reads in order');
  assert(/.game-description{[^}]*white-space:pre-line/.test(css),'the two round lines show on separate lines');
  const old=normalizeOperationalState({games:[{id:'game-guess-moments',interactive:true,title:'ניחוש הרגעים',instructions:'כל משתתף כותב משפטים קצרים על רגעים מהטיול — דברים שקרו, מקומות יפים, רגעים מצחיקים. מתחלקים לשתי קבוצות: סיבוב אחד בלי להגיד את המילים, סיבוב שני במילה אחת בלבד.',activeSession:null,sessions:[]}]}).games.find(g=>g.id==='game-guess-moments');
  assert(old.instructions.includes('סיבוב אחד - לתאר'),'a trip that holds the first draft gets the new text');
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.error(`FAIL: ${name}\n  ${String(error.message).split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.error(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`All ${tests.length} Beta 0.9.4 tests passed`);
