// Beta 0.9.8: המתחזה (The Imposter) -- the pure rules of the game, with no DOM and no network (v5-app.js draws it, imposter-view.js holds the markup, game-content-client.js talks to the server).
// One phone is passed around. Everybody gets the same WORD (from the trip) except one player, the imposter, who is told so and sees only a HINT linked to the word. In turn everyone
// says one word out loud; then the family points at someone and the app reveals who it was. No vote, no score. Everything a game needs lives on the game document (game.imposter), so it
// resumes on any device. The list of pairs is hidden: the UI only ever shows how many are left.
export const IMPOSTER_ID='game-imposter';
export const IMPOSTER_MIN_PLAYERS=3;
export const LAPS_CHOICES=Object.freeze([1,2,3,4,5,6,7,8,9,10]);
export const UNLIMITED=0;               // laps === 0 means "בלי הגבלה"
export const DEFAULT_LAPS=3;
export const POOL_MAX_PAIRS=24,WORD_MAX=30,HINT_MAX=30;
export const RECENT_CAP=120;            // words of pairs played, remembered per trip and sent with the next build so a new list differs (like Trivia's askedQuestions)

const clip=(value,max)=>String(value??'').replace(/[ \t]+/g,' ').trim().slice(0,max);
const isObject=value=>value&&typeof value==='object'&&!Array.isArray(value);
export function shuffled(list,random=Math.random){
  const copy=[...list];
  for(let index=copy.length-1;index>0;index-=1){const other=Math.floor(random()*(index+1));[copy[index],copy[other]]=[copy[other],copy[index]]}
  return copy;
}
export const clampLaps=value=>{const n=Number(value);return n===UNLIMITED?UNLIMITED:LAPS_CHOICES.includes(n)?n:DEFAULT_LAPS};

// ---- what the game keeps on the trip: game.imposter ----
export const emptyImposter=()=>({laps:DEFAULT_LAPS,clue:true,pool:{pairs:[],builtAt:''},recent:[],lastImposterId:'',session:null});
const cleanPairs=list=>{
  const seen=new Set(),out=[];
  for(const entry of Array.isArray(list)?list:[]){
    const word=clip(entry?.word,WORD_MAX),hint=clip(entry?.hint,HINT_MAX);
    if(!word||!hint||seen.has(word))continue;
    seen.add(word);out.push({word,hint,used:entry?.used===true});if(out.length>=POOL_MAX_PAIRS)break;
  }
  return out;
};
const cleanWords=(list,max)=>[...new Set((Array.isArray(list)?list:[]).map(word=>clip(word,WORD_MAX)).filter(Boolean))].slice(-max);
const cleanIds=list=>(Array.isArray(list)?list:[]).map(String);
const PHASES=['pass','round','reveal','result'];
function normalizeSession(raw){
  if(!isObject(raw))return null;
  const passOrder=cleanIds(raw.passOrder),order=cleanIds(raw.order).filter(id=>passOrder.includes(id));
  const word=clip(raw.word,WORD_MAX),hint=clip(raw.hint,HINT_MAX),imposterId=String(raw.imposterId||'');
  if(passOrder.length<IMPOSTER_MIN_PLAYERS||order.length!==passOrder.length||!word||!hint||!passOrder.includes(imposterId))return null;
  const phase=PHASES.includes(raw.phase)?raw.phase:'pass';
  return {
    id:String(raw.id||''),startedAt:String(raw.startedAt||''),laps:clampLaps(raw.laps),
    names:isObject(raw.names)?Object.fromEntries(Object.entries(raw.names).map(([id,name])=>[String(id),clip(name,40)])):{},
    passOrder,order,imposterId,word,hint,phase,clue:raw.clue!==false,
    seen:Math.min(passOrder.length,Math.max(0,Math.floor(Number(raw.seen))||0)),
    turn:Math.max(0,Math.floor(Number(raw.turn))||0),
    caught:raw.caught===true?true:raw.caught===false?false:null
  };
}
// Whatever is saved is cleaned on every load: a damaged record never breaks the game page, caps always hold.
export function normalizeImposterData(raw){
  const base=emptyImposter();
  if(!isObject(raw))return base;
  return {
    laps:clampLaps(raw.laps),clue:raw.clue!==false,
    pool:{pairs:cleanPairs(raw.pool?.pairs),builtAt:String(raw.pool?.builtAt||'')},
    recent:cleanWords(raw.recent,RECENT_CAP),
    lastImposterId:String(raw.lastImposterId||''),
    session:normalizeSession(raw.session)
  };
}

// ---- the list (never shown: only these counts reach the screen) ----
export const poolTotal=data=>data.pool.pairs.length;
export const poolLeft=data=>data.pool.pairs.filter(pair=>!pair.used).length;
export const hasPool=data=>poolTotal(data)>0;
export const poolExhausted=data=>hasPool(data)&&poolLeft(data)===0;
// Stores a freshly built list (the server already cleaned it; this keeps the caps) in a random order; it replaces the unused pairs. The words of the old list that were played are already
// in `recent`; the words of the new pairs are never sent back to the server as "recent" before they are played.
export const setPool=(data,{pairs},now=new Date(),random=Math.random)=>({...data,pool:{pairs:shuffled(cleanPairs((pairs||[]).map(pair=>({...pair,used:false}))),random),builtAt:now.toISOString()}});
export const rememberWord=(data,word)=>({...data,recent:cleanWords([...data.recent,word],RECENT_CAP)});

// ---- a game ----
// players: [{id,name}] in the order of the participants list (that is the order the phone is passed). Returns the new data, or null when the game cannot start.
export function newGame(data,{players,laps,random=Math.random,now=new Date()}){
  const people=(players||[]).filter(person=>person&&person.id);
  if(people.length<IMPOSTER_MIN_PLAYERS)return null;
  const index=data.pool.pairs.findIndex(pair=>!pair.used);
  if(index<0)return null;
  const pair=data.pool.pairs[index],ids=people.map(person=>String(person.id));
  // one imposter, at random, not the same as last game when there is a choice (Pantomime's lastActorId rule)
  const choices=ids.filter(id=>id!==data.lastImposterId),imposterId=(choices.length?choices:ids)[Math.floor(random()*(choices.length?choices:ids).length)];
  // Release 1.3: "בלי רמז" -- the imposter sees no hint, and (owner rule, 19 Dec) never starts the word round: if the shuffle put the imposter first, swap them with the second speaker.
  const clue=data.clue!==false,order=shuffled(ids,random);
  if(!clue&&order[0]===imposterId)[order[0],order[1]]=[order[1],order[0]];
  const session={
    clue,id:`imposter-${now.getTime().toString(36)}${Math.floor(random()*1296).toString(36)}`,startedAt:now.toISOString(),laps:clampLaps(laps),
    names:Object.fromEntries(people.map(person=>[String(person.id),clip(person.name,40)])),
    passOrder:ids,order,imposterId,word:pair.word,hint:pair.hint,phase:'pass',seen:0,turn:0,caught:null
  };
  const pairs=data.pool.pairs.map((entry,at)=>at===index?{...entry,used:true}:entry);
  return {...rememberWord({...data,laps:session.laps,pool:{...data.pool,pairs},lastImposterId:imposterId,session},pair.word)};
}
export const inProgress=data=>Boolean(data.session)&&data.session.phase!=='result';
export const abandon=data=>({...data,session:null});

// the secret look: every player in turn, in the order of the participants list
export const lookingPlayer=session=>session.phase==='pass'?session.passOrder[session.seen]||'':'';
export const looksLeft=session=>Math.max(0,session.passOrder.length-session.seen);
// "הסתרה והעברה": the next player looks; after the last one the word round starts
export function hideAndPass(session){
  if(session.phase!=='pass')return session;
  const seen=session.seen+1;
  return seen>=session.passOrder.length?{...session,seen,phase:'round',turn:0}:{...session,seen};
}
// What a player sees privately. The imposter and everybody else get the SAME shape -- only the label and the text differ.
export const secretFor=(session,pid)=>pid===session.imposterId
  ?(session.clue===false
    ?{kind:'hint',label:'אתם המתחזה',text:'בלי רמז',note:'נסו לגלות את המילה מהמילים של האחרים, ואל תיתפסו.'}
    :{kind:'hint',label:'אתם המתחזה · הרמז',text:session.hint,note:'נסו לגלות את המילה מהמילים של האחרים, ואל תיתפסו.'})
  :{kind:'word',label:'המילה שלכם',text:session.word,note:'אמרו בתורכם מילה שקשורה אליה, בלי לגלות אותה.'};

// the word round: the same order every lap; anybody can be first, the imposter too
export const speakerAt=(session,turn)=>session.order[turn%session.order.length];
export const currentSpeaker=session=>speakerAt(session,session.turn);
export const nextSpeaker=session=>speakerAt(session,session.turn+1);
export const lapOf=session=>Math.floor(session.turn/session.order.length)+1;
export const lapLabel=session=>session.laps===UNLIMITED?`סבב ${lapOf(session)}`:`סבב ${lapOf(session)} מתוך ${session.laps}`;
export const isLastWord=session=>session.laps!==UNLIMITED&&session.turn+1>=session.laps*session.order.length;
// "הבא": the next player says a word; after the last word of the last lap the app goes to the reveal
export function nextTurn(session){
  if(session.phase!=='round')return session;
  return isLastWord(session)?{...session,turn:session.turn+1,phase:'reveal'}:{...session,turn:session.turn+1};
}
// "מוכנים? גלו מי המתחזה": the family can reveal at any time
export const revealNow=session=>session.phase==='round'?{...session,phase:'reveal'}:session;
// after the reveal the family says whether they caught the imposter
export const setCaught=(session,caught)=>session.phase==='reveal'?{...session,phase:'result',caught:Boolean(caught)}:session;
export const nameOf=(session,pid,participants=[])=>participants.find(person=>person.id===pid)?.name||session.names?.[pid]||'';
const firstName=name=>String(name||'').trim().split(/\s+/)[0]||'';
export const firstNameOf=(session,pid,participants)=>firstName(nameOf(session,pid,participants));
// "אחרי 3 סבבים" when the laps ran out, "באמצע סבב 2" when the family revealed earlier
export function afterText(session){
  const size=session.order.length,full=Math.floor(session.turn/size);
  if(session.turn%size)return `באמצע סבב ${full+1}`;
  return full===0?'לפני הסבב הראשון':full===1?'אחרי סבב אחד':`אחרי ${full} סבבים`;
}
export const lapsText=laps=>laps===UNLIMITED?'בלי הגבלה':String(laps);
