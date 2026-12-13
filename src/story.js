// Beta 0.9.7: סיפור בהמשכים -- the pure rules of the game, with no DOM and no network (v5-app.js draws it, story-view.js holds the markup, game-content-client.js talks to the server).
// The family tells one story together, in turns. On a turn the app gives the player a few words from the trip's pool and they fit them into their part; afterwards the family ticks the
// words that really went in. One family count, no per-player points and no winner. Everything a story needs lives on the game document, so it resumes on any device.
export const STORY_ID='game-road-story';
export const WORDS_PER_TURN_CHOICES=Object.freeze([2,3,4,5]);
export const DEFAULT_WORDS_PER_TURN=3;
export const POOL_MAX_WORDS=80,POOL_MAX_OPENINGS=4,WORD_MAX=30,OPENING_MAX=170;
export const RECENT_WORDS_CAP=120;     // words remembered per trip, sent with the next build so a new pool differs (like Trivia's askedQuestions)
export const STORIES_CAP=30;           // finished stories kept on the trip; the oldest go first
export const TURN_TEXT_MAX=500;        // what one player may write (or dictate) in one turn
export const STORY_TEXT_MAX=5000;      // what a saved story keeps in total (about 10 KB at most, so 30 stories stay far under Firestore's 1 MB)
export const TITLE_MAX=60;

const clip=(value,max)=>String(value??'').replace(/[ \t]+/g,' ').trim().slice(0,max);
const isObject=value=>value&&typeof value==='object'&&!Array.isArray(value);
export function shuffled(list,random=Math.random){
  const copy=[...list];
  for(let index=copy.length-1;index>0;index-=1){const other=Math.floor(random()*(index+1));[copy[index],copy[other]]=[copy[other],copy[index]]}
  return copy;
}
export const clampWordsPerTurn=value=>WORDS_PER_TURN_CHOICES.includes(Number(value))?Number(value):DEFAULT_WORDS_PER_TURN;

// ---- what the game keeps on the trip: game.story ----
export const emptyStory=()=>({wordsPerTurn:DEFAULT_WORDS_PER_TURN,pool:{words:[],openings:[],builtAt:''},recentWords:[],stories:[],session:null});
const cleanList=(list,max,length)=>[...new Set((Array.isArray(list)?list:[]).map(entry=>clip(entry,length)).filter(Boolean))].slice(0,max);
function normalizeSession(raw){
  if(!isObject(raw)||!Array.isArray(raw.order)||!raw.order.length||!isObject(raw.current))return null;
  const words=cleanList(raw.current.words,5,WORD_MAX);
  return {
    id:String(raw.id||''),startedAt:String(raw.startedAt||''),wordsPerTurn:clampWordsPerTurn(raw.wordsPerTurn),
    order:raw.order.map(String),names:isObject(raw.names)?Object.fromEntries(Object.entries(raw.names).map(([id,name])=>[String(id),clip(name,40)])):{},
    turn:Math.max(1,Math.floor(Number(raw.turn))||1),...(typeof raw.prev==='string'?{prev:raw.prev}:{}),used:cleanList(raw.used,400,WORD_MAX),total:Math.max(0,Math.floor(Number(raw.total))||0),dealt:Math.max(0,Math.floor(Number(raw.dealt))||0),
    turnsDone:Math.max(0,Math.floor(Number(raw.turnsDone))||0),parts:(Array.isArray(raw.parts)?raw.parts:[]).map(part=>({turn:Math.max(1,Math.floor(Number(part?.turn))||1),pid:String(part?.pid||''),text:clip(part?.text,TURN_TEXT_MAX)})).filter(part=>part.text),
    opening:clip(raw.opening,OPENING_MAX),phase:raw.phase==='tick'?'tick':'turn',needMore:raw.needMore===true,
    current:{pid:String(raw.current.pid||''),words,text:String(raw.current.text||'').slice(0,TURN_TEXT_MAX),swapUsed:raw.current.swapUsed===true,swapped:isObject(raw.current.swapped)?{from:clip(raw.current.swapped.from,WORD_MAX),to:clip(raw.current.swapped.to,WORD_MAX)}:null,ticks:isObject(raw.current.ticks)?Object.fromEntries(Object.entries(raw.current.ticks).filter(([,value])=>value===true)):{}}
  };
}
const normalizeSaved=raw=>isObject(raw)&&raw.id?{id:String(raw.id),title:clip(raw.title,TITLE_MAX),date:String(raw.date||''),playerNames:cleanList(raw.playerNames,12,40),total:Math.max(0,Math.floor(Number(raw.total))||0),dealt:Math.max(0,Math.floor(Number(raw.dealt))||0),turns:Math.max(0,Math.floor(Number(raw.turns))||0),parts:(Array.isArray(raw.parts)?raw.parts:[]).map(part=>String(part||'').trim()).filter(Boolean)}:null;
// Whatever is saved is cleaned on every load: a damaged story never breaks the game page, caps always hold.
export function normalizeStoryData(raw){
  const base=emptyStory();
  if(!isObject(raw))return base;
  return {
    wordsPerTurn:clampWordsPerTurn(raw.wordsPerTurn),
    pool:{words:cleanList(raw.pool?.words,POOL_MAX_WORDS,WORD_MAX),openings:cleanList(raw.pool?.openings,POOL_MAX_OPENINGS,OPENING_MAX),builtAt:String(raw.pool?.builtAt||'')},
    recentWords:cleanList(raw.recentWords,RECENT_WORDS_CAP,WORD_MAX).slice(-RECENT_WORDS_CAP),
    stories:(Array.isArray(raw.stories)?raw.stories:[]).map(normalizeSaved).filter(Boolean).slice(0,STORIES_CAP),
    session:normalizeSession(raw.session)
  };
}

// ---- the word pool ----
export const poolCount=story=>story.pool.words.length;
export const hasPool=story=>poolCount(story)>0;
export const poolExamples=(story,count=6)=>story.pool.words.slice(0,count);
// Stores a freshly built pool (the server already cleaned it; this keeps the caps).
export const setPool=(story,{words,openings},now=new Date())=>({...story,pool:{words:cleanList(words,POOL_MAX_WORDS,WORD_MAX),openings:cleanList(openings,POOL_MAX_OPENINGS,OPENING_MAX),builtAt:now.toISOString()}});
// The words dealt in the last builds are remembered per trip (capped), newest last, and sent with the next build.
export const rememberWords=(story,words)=>({...story,recentWords:[...new Set([...story.recentWords,...cleanList(words,200,WORD_MAX)])].slice(-RECENT_WORDS_CAP)});
export const wordsLeft=(session,story)=>story.pool.words.filter(word=>!session.used.includes(word));
// Offered when fewer words are left than one turn needs: one more call ("מילים חדשות") or the same pool again ("להתחיל את המאגר מחדש").
export const needsMoreWords=(session,story)=>wordsLeft(session,story).length<session.wordsPerTurn;
export const addWordsToPool=(story,{words,openings},now=new Date())=>({...story,pool:{words:cleanList([...story.pool.words,...(words||[])],POOL_MAX_WORDS,WORD_MAX),openings:cleanList([...(openings||[]),...story.pool.openings],POOL_MAX_OPENINGS,OPENING_MAX),builtAt:now.toISOString()}});

// ---- turn order: shuffled once, then the same order repeats (Pantomime's actorOrder pattern). A participant who has left is skipped; one added later joins at the end of the lap. ----
// 0.9.7 round 3: the next player is the next one AFTER the player of the previous turn (session.prev) who is still playing, so changing who takes part in the middle of a
// game never skips or repeats anybody. Sessions saved before this (no `prev`) keep the old count-by-turn rule until their next turn.
export function playerFor(session,activeIds){
  const active=activeIds||[],late=active.filter(id=>!session.order.includes(id)),cycle=[...session.order,...late],playing=cycle.filter(id=>active.includes(id));
  if(typeof session.prev==='string'&&playing.length){
    const at=cycle.indexOf(session.prev);
    for(let step=1;step<=cycle.length;step++){const id=cycle[(at+step+cycle.length)%cycle.length];if(active.includes(id))return id}
  }
  return playing.length?playing[(session.turn-1)%playing.length]:session.order[(session.turn-1)%session.order.length];
}
export const playerName=(session,pid,participants=[])=>participants.find(person=>person.id===pid)?.name||session.names?.[pid]||'';
const firstName=name=>String(name||'').trim().split(/\s+/)[0]||'';
export const firstNameOf=(session,pid,participants)=>firstName(playerName(session,pid,participants));

function deal(session,story,activeIds,random){
  const pid=playerFor(session,activeIds),free=wordsLeft(session,story);
  if(free.length<session.wordsPerTurn)return {...session,phase:'turn',needMore:true,current:{pid,words:[],text:'',swapUsed:false,swapped:null,ticks:{}}};
  const words=shuffled(free,random).slice(0,session.wordsPerTurn);
  return {...session,phase:'turn',needMore:false,used:[...session.used,...words],current:{pid,words,text:'',swapUsed:false,swapped:null,ticks:{}}};
}
// A new story: every active participant plays; the order is drawn at random; the first turn is dealt. null when there is nobody to play or no pool to deal from.
export function newSession({story,participants,random=Math.random,now=new Date()}){
  const active=(participants||[]).filter(person=>person.active!==false);
  if(!active.length||story.pool.words.length<story.wordsPerTurn)return null;
  const order=shuffled(active.map(person=>person.id),random);
  const opening=story.pool.openings.length?story.pool.openings[Math.floor(random()*story.pool.openings.length)]:'';
  const session={id:`story-${now.getTime().toString(36)}${Math.floor(random()*1296).toString(36)}`,startedAt:now.toISOString(),wordsPerTurn:story.wordsPerTurn,order,names:Object.fromEntries(active.map(person=>[person.id,clip(person.name,40)])),turn:1,prev:'',used:[],total:0,dealt:0,turnsDone:0,parts:[],opening,phase:'turn',needMore:false,current:null};
  return deal(session,story,active.map(person=>person.id),random);
}
// After "מילים חדשות" or "להתחיל את המאגר מחדש" the same turn is dealt again.
export const dealAgain=(session,story,activeIds,random=Math.random)=>deal({...session,needMore:false},story,activeIds,random);
export const restartPool=session=>({...session,used:session.current?.words?.length?[...session.current.words]:[]});

// ---- the turn ----
export const canSwap=(session,story)=>session.phase==='turn'&&!session.current.swapUsed&&session.current.words.length>0&&wordsLeft(session,story).length>0;
// "החלפת מילה", once per turn: the tapped word is replaced by another from the pool. Both words count as used, so neither comes back in this game.
export function swapWord(session,story,index,random=Math.random){
  if(!canSwap(session,story)||!Number.isInteger(index)||index<0||index>=session.current.words.length)return session;
  const replacement=shuffled(wordsLeft(session,story),random)[0],from=session.current.words[index];
  const words=session.current.words.map((word,at)=>at===index?replacement:word);
  return {...session,used:[...session.used,replacement],current:{...session.current,words,swapUsed:true,swapped:{from,to:replacement}}};
}
export const setTurnText=(session,text)=>({...session,current:{...session.current,text:String(text??'').slice(0,TURN_TEXT_MAX)}});
// "סיימתי": the family now ticks the words that really went in. No timer anywhere.
export const finishTurn=session=>session.current.words.length?{...session,phase:'tick',current:{...session.current,ticks:{}}}:session;
export const toggleTick=(session,index)=>{
  if(session.phase!=='tick'||!Number.isInteger(index)||index<0||index>=session.current.words.length)return session;
  const ticks={...session.current.ticks};if(ticks[index])delete ticks[index];else ticks[index]=true;
  return {...session,current:{...session.current,ticks}};
};
export const tickedCount=session=>Object.keys(session.current?.ticks||{}).length;
// The ticked words join the one family count; what was written becomes the next part of the story; the next player's turn is dealt.
export function confirmTicks(session,story,activeIds,random=Math.random){
  if(session.phase!=='tick')return session;
  const text=clip(session.current.text,TURN_TEXT_MAX);
  const done={...session,total:session.total+tickedCount(session),dealt:session.dealt+session.current.words.length,turnsDone:session.turnsDone+1,parts:text?[...session.parts,{turn:session.turn,pid:session.current.pid,text}]:session.parts,turn:session.turn+1,prev:session.current.pid};
  return deal(done,story,activeIds,random);
}
export const turnLabel=session=>session.turn===1?'פותחים את הסיפור · תור 1':`תור ${session.turn}`;
export const storySoFar=session=>session.parts.map(part=>part.text);
export const familyCount=session=>session.total;
// Hebrew singular: "מילה אחת" (not "1 מילים"); with the verb: "מילה אחת נכנסה" / "3 מילים נכנסו"
export const wordsCount=n=>n===1?'מילה אחת':`${n} מילים`;
export const wordsIn=n=>n===1?'מילה אחת נכנסה':`${n} מילים נכנסו`;

// ---- the end ----
// "סיום הסיפור" at any time: the words of the turn in progress were never ticked, so they are not counted; text already written in it (even before the ticking) is kept.
export function finishedStory(session,{title='',now=new Date()}={}){
  const open=clip(session.current?.text,TURN_TEXT_MAX);
  const parts=[...session.parts.map(part=>part.text),...(open?[open]:[])];
  let kept=0;const fitted=[];
  for(const part of parts){if(kept>=STORY_TEXT_MAX)break;const piece=part.slice(0,STORY_TEXT_MAX-kept);fitted.push(piece);kept+=piece.length}
  return {id:session.id,title:clip(title,TITLE_MAX),date:now.toISOString(),playerNames:cleanList(session.order.map(id=>session.names[id]),12,40),total:session.total,dealt:session.dealt,turns:session.turnsDone,parts:fitted};
}
export const hasWrittenText=saved=>saved.parts.length>0;
export const storyText=saved=>saved.parts.join('\n\n');
// A story is saved automatically at the end, newest first, capped; saving again with the same id replaces it (the title typed on the end screen).
export function saveStory(story,saved){
  const rest=story.stories.filter(entry=>entry.id!==saved.id);
  return {...story,stories:[saved,...rest].slice(0,STORIES_CAP),session:null};
}
export const deleteStory=(story,id)=>({...story,stories:story.stories.filter(entry=>entry.id!==id)});
export const renameStory=(story,id,title)=>({...story,stories:story.stories.map(entry=>entry.id===id?{...entry,title:clip(title,TITLE_MAX)}:entry)});
export const abandonSession=story=>({...story,session:null});
export const inProgress=story=>Boolean(story.session);
export const storyTitle=saved=>saved.title||'סיפור בלי שם';
// "4.12 · 4 משתתפים · 22 מילים נכנסו", or "2.12 · 3 משתתפים · בלי טקסט כתוב" when nothing was written (frame 1)
export function storyLine(saved,dateText){
  const players=`${saved.playerNames.length} משתתפים`;
  return [dateText,players,hasWrittenText(saved)?wordsIn(saved.total):'בלי טקסט כתוב'].filter(Boolean).join(' · ');
}
export const shareText=saved=>`${storyTitle(saved)}\n\n${storyText(saved)}`.trim();
