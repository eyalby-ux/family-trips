// Beta 0.9.4: ניחוש הרגעים ("Guess the Moments") -- pure logic. A two-team, two-round description-and-guessing game built from sentences the participants write
// about the trip themselves (no AI, no quota, no network during play). Stage 1 = setup (the game's own settings), Stage 2 = writing, Stage 3 = play, then a dated
// history of finished sessions. The DOM wiring lives in v5-app.js; every rule lives here so it can be tested without a browser.
//
// A session is a plain object kept on the game: { id, startedAt, stage:'writing'|'playing', playerIds, sentencesPerPlayer, turnSeconds, teamAssignment, manualTeams,
//   sentences:[{id,text,authorId}], and once playing: teamA/teamB:{ids,describerOrder,describerIndex}, round:1|2, remaining1, remaining2, turnTeam:'A'|'B', scores:{A,B} }.
// Every function returns a NEW session (the input is never mutated) so the caller can keep or drop it.
export const GUESS_MOMENTS_ID='game-guess-moments';
export const SENTENCE_COUNTS=[3,5,8,10],DEFAULT_SENTENCES=5;
export const TURN_SECONDS_OPTIONS=[30,60,90,120],DEFAULT_TURN_SECONDS=60;
export const MIN_PLAYERS=4,MIN_WORDS=2,MAX_WORDS=10;
export const clampSentences=value=>SENTENCE_COUNTS.includes(Number(value))?Number(value):DEFAULT_SENTENCES;
export const clampTurnSeconds=value=>TURN_SECONDS_OPTIONS.includes(Number(value))?Number(value):DEFAULT_TURN_SECONDS;
export const turnLabel=seconds=>({30:"30 שנ'",60:'דקה',90:'דקה וחצי',120:"2 דק'"})[clampTurnSeconds(seconds)];
export const clockText=seconds=>{const s=Math.max(0,Math.ceil(seconds));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
export const summaryLine=(players,perPlayer,seconds)=>`${players} משתתפים · ${clampSentences(perPlayer)} משפטים לכל משתתף · ${clampTurnSeconds(seconds)} שניות לתור`;
export const teamName=team=>team==='A'?'קבוצה א':'קבוצה ב';
export const otherTeam=team=>team==='A'?'B':'A';

// ---- a sentence: 2-10 words (checked live while typing, and again before it is saved or edited) ----
export const countWords=text=>String(text??'').trim().split(/\s+/).filter(Boolean).length;
export const sentenceValid=text=>{const words=countWords(text);return words>=MIN_WORDS&&words<=MAX_WORDS};

export function shuffle(list,random=Math.random){const copy=[...list];for(let index=copy.length-1;index>0;index--){const other=Math.floor(random()*(index+1));[copy[index],copy[other]]=[copy[other],copy[index]]}return copy}

// ---- teams: as even as possible (5 -> 3 / 2); random shuffles, manual keeps the organiser's choice ----
export function splitRandom(ids,random=Math.random){const mixed=shuffle(ids,random),half=Math.ceil(mixed.length/2);return {A:mixed.slice(0,half),B:mixed.slice(half)}}
// The organiser's manual split, cleaned against who actually plays: people who left are dropped, people nobody assigned join the smaller team; a split that leaves a
// team with fewer than two (a describer AND a guesser) falls back to a random one, so a game can always start.
export function resolveTeams(playerIds,assignment,manual,random=Math.random){
  if(assignment==='manual'){
    const A=(manual?.A||[]).filter(id=>playerIds.includes(id)),B=(manual?.B||[]).filter(id=>playerIds.includes(id)&&!A.includes(id));
    for(const id of playerIds)if(!A.includes(id)&&!B.includes(id))(A.length<=B.length?A:B).push(id);
    if(A.length>=2&&B.length>=2)return {A,B};
  }
  return splitRandom(playerIds,random);
}
export const manualTeamsValid=(playerIds,manual)=>{const A=(manual?.A||[]).filter(id=>playerIds.includes(id)),B=(manual?.B||[]).filter(id=>playerIds.includes(id));return A.length>=2&&B.length>=2&&A.length+B.length===playerIds.length&&!A.some(id=>B.includes(id))};

// ---- Stage 2: writing ----
export function newSession({playerIds,sentencesPerPlayer,turnSeconds,teamAssignment,manualTeams},now=Date.now()){
  return {id:`gm-${now}`,startedAt:new Date(now).toISOString(),stage:'writing',playerIds:[...playerIds],sentencesPerPlayer:clampSentences(sentencesPerPlayer),turnSeconds:clampTurnSeconds(turnSeconds),teamAssignment:teamAssignment==='manual'?'manual':'random',manualTeams:{A:[...(manualTeams?.A||[])],B:[...(manualTeams?.B||[])]},sentences:[]};
}
// Derived live from the pool -- never a stored field.
export const writtenBy=(session,authorId)=>(session.sentences||[]).filter(sentence=>sentence.authorId===authorId);
export const progressOf=(session,authorId)=>({written:writtenBy(session,authorId).length,total:session.sentencesPerPlayer});
export const quotaFull=(session,authorId)=>writtenBy(session,authorId).length>=session.sentencesPerPlayer;
export const writingComplete=session=>session.playerIds.every(id=>quotaFull(session,id));
// Refused (returns null) for an invalid sentence, a participant who is not playing, a full quota, or any session that is not in the writing stage.
export function addSentence(session,authorId,text,id){
  if(session.stage!=='writing'||!session.playerIds.includes(authorId)||quotaFull(session,authorId)||!sentenceValid(text))return null;
  return {...session,sentences:[...session.sentences,{id:id||`s${session.sentences.length+1}-${authorId}`,text:String(text).trim().replace(/\s+/g,' '),authorId}]};
}
// Editing is frozen once play begins (the pool is captured at that moment) and only the author can edit their own sentence.
export function editSentence(session,sentenceId,authorId,text){
  if(session.stage!=='writing'||!sentenceValid(text))return null;
  const index=session.sentences.findIndex(sentence=>sentence.id===sentenceId&&sentence.authorId===authorId);
  if(index<0)return null;
  const sentences=[...session.sentences];sentences[index]={...sentences[index],text:String(text).trim().replace(/\s+/g,' ')};
  return {...session,sentences};
}

// ---- Stage 3: play ----
const team=ids=>({ids,describerOrder:ids.length?[...ids]:[],describerIndex:0});
export function startPlay(session,random=Math.random){
  if(session.stage!=='writing'||!writingComplete(session))return null;
  const split=resolveTeams(session.playerIds,session.teamAssignment,session.manualTeams,random);
  const teamA=team(split.A),teamB=team(split.B);
  // each team gets its own describer cycle: a random first lap, then the same order repeats (Pantomime's actor rule)
  teamA.describerOrder=shuffle(teamA.ids,random);teamB.describerOrder=shuffle(teamB.ids,random);
  return {...session,stage:'playing',teamA,teamB,round:1,remaining1:shuffle(session.sentences.map(sentence=>sentence.id),random),remaining2:[],turnTeam:random()<0.5?'A':'B',scores:{A:0,B:0}};
}
export const teamOf=(session,key)=>key==='A'?session.teamA:session.teamB;
export const describerFor=(session,key=session.turnTeam)=>{const t=teamOf(session,key);return t.describerOrder[t.describerIndex%t.describerOrder.length]};
export const poolOf=session=>session.round===1?session.remaining1:session.remaining2;
export const currentSentence=session=>{const id=poolOf(session)[0];return session.sentences.find(sentence=>sentence.id===id)||null};
const withPool=(session,pool)=>session.round===1?{...session,remaining1:pool}:{...session,remaining2:pool};
// The turn passes to the other team; the team that just played moves on to its next describer.
function passTurn(session){
  const key=session.turnTeam,t=teamOf(session,key),moved={...t,describerIndex:t.describerIndex+1};
  return {...session,[key==='A'?'teamA':'teamB']:moved,turnTeam:otherTeam(key)};
}
// Returns {session, event} where event is 'none' | 'round2' (round 1 just ended, round 2 starts with a full pool) | 'finished' (round 2 just ended).
function endRoundNow(session,random){
  const passed=passTurn(session);
  if(session.round===1)return {session:{...passed,round:2,remaining2:shuffle(session.sentences.map(sentence=>sentence.id),random)},event:'round2'};
  return {session:passed,event:'finished'};
}
// נכון! -- +1 to the team that is playing (the running total never resets between rounds), the sentence leaves THIS round's pool for good; an empty pool ends the round.
export function markCorrect(session,random=Math.random){
  const pool=poolOf(session);if(!pool.length)return {session,event:'none'};
  const next={...withPool(session,pool.slice(1)),scores:{...session.scores,[session.turnTeam]:session.scores[session.turnTeam]+1}};
  return poolOf(next).length?{session:next,event:'none'}:endRoundNow(next,random);
}
// דילוג -- no score; the sentence goes back into this round's pool at a random place (never straight back to the front while others remain).
export function skipSentence(session,random=Math.random){
  const pool=poolOf(session);if(pool.length<2)return {session,event:'none'};
  const [first,...rest]=pool,next=[...rest];next.splice(1+Math.floor(random()*rest.length),0,first);
  return {session:withPool(session,next),event:'none'};
}
// הסרת המשפט -- dropped from this round's pool only; it comes back when the other round's pool is rebuilt in full.
export function removeSentence(session,random=Math.random){
  const pool=poolOf(session);if(!pool.length)return {session,event:'none'};
  const next=withPool(session,pool.slice(1));
  return poolOf(next).length?{session:next,event:'none'}:endRoundNow(next,random);
}
// The timer ran out: the sentence on screen is not lost -- it goes back into the pool at a random place -- and the turn passes.
export function endTurn(session,random=Math.random){
  const pool=poolOf(session);let next=session;
  if(pool.length>1){const [first,...rest]=pool,copy=[...rest];copy.splice(1+Math.floor(random()*rest.length),0,first);next=withPool(session,copy)}
  return {session:passTurn(next),event:'none'};
}
// סיום הסיבוב -- ends the round at once, whatever is left in its pool.
export const endRound=(session,random=Math.random)=>endRoundNow(session,random);

export function winnerOf(scores){return scores.A>scores.B?'A':scores.B>scores.A?'B':'tie'}
// A finished session is the record kept in the history (newest last on the game).
export function finalize(session,now=Date.now()){
  return {id:session.id,playedAt:session.startedAt,finishedAt:new Date(now).toISOString(),teamA:{ids:session.teamA.ids},teamB:{ids:session.teamB.ids},sentences:session.sentences,scores:{...session.scores},winner:winnerOf(session.scores)};
}
export const winnerText=winner=>winner==='tie'?'שתי הקבוצות':`${teamName(winner)} ניצחה`;

// P94-P2: play a finished game again with the SAME sentences (no writing round). The record's players who still exist play; teams come from the game's settings
// (random unless the organiser picked manual teams that still fit). Null when fewer than MIN_PLAYERS of them remain.
export function replaySession(record,{existingIds,turnSeconds,teamAssignment,manualTeams},now=Date.now(),random=Math.random){
  const ids=[...record.teamA.ids,...record.teamB.ids].filter(id=>existingIds.includes(id));
  if(ids.length<MIN_PLAYERS)return null;
  const sentences=record.sentences.filter(sentence=>ids.includes(sentence.authorId)),per=sentences.filter(sentence=>sentence.authorId===ids[0]).length;
  return startPlay({...newSession({playerIds:ids,sentencesPerPlayer:per,turnSeconds,teamAssignment,manualTeams},now),sentencesPerPlayer:per,sentences},random);
}
