// Beta 0.9.6: "21 שאלות" -- the pure rules of the game, with no DOM and no network (v5-app.js draws it, game-content-client.js talks to the server).
// A game is ONE `session` stored on the built-in game's own record (`game.twentyOne.session`), so it survives closing the app and follows the trip to any device.
//   mode 'app'    -- the app's AI keeps the secret and answers (needs a connection)
//   mode 'person' -- one participant keeps the secret and taps the answers; the secret comes from the AI when online, from the participant when offline
// What counts as one of the 21 questions: a yes/no question that was answered, or a wrong guess. A question that is not a yes/no question does not count.
export const TWENTY_ONE_ID='game-20-questions';
export const TOTAL_QUESTIONS=21;
export const RECENT_CAP=30;
export const ANSWERS=[['yes','כן'],['no','לא'],['sometimes','לפעמים'],['unknown','לא ידוע']];
export const ANSWER_LABEL=Object.fromEntries(ANSWERS);
export const CUSTOM_KEY='custom';
// The Product Owner's eight tiles (decision 2, 12); the ninth tile, "קטגוריה משלכם", is the free-text one. `icon` names an entry of TABLER in v5-app.js.
export const CATEGORIES=[
  {key:'disney',label:'דמויות דיסני ופיקסאר',icon:'wand'},
  {key:'heroes',label:'גיבורי על',icon:'bolt'},
  {key:'books',label:'דמויות מסדרות וספרי ילדים',icon:'book'},
  {key:'animals',label:'חיות',icon:'paw'},
  {key:'sea',label:'חיות ים',icon:'fish'},
  {key:'fruit',label:'פירות וירקות',icon:'apple'},
  {key:'nature',label:'תופעות טבע',icon:'rainbow'},
  {key:'sites',label:'אתרים מפורסמים בעולם',icon:'world'}
];
export const CUSTOM_TILE={key:CUSTOM_KEY,label:'קטגוריה משלכם',icon:'pencil'};
const clip=(value,max)=>String(value??'').replace(/\s+/g,' ').trim().slice(0,max);
export const MAX_CUSTOM=40;

export const emptyTwentyOne=()=>({records:{},recent:{},session:null});
// A saved record from any older build (or none) always reads as a complete structure.
export function normalizeTwentyOne(value){
  const base=emptyTwentyOne(),raw=value&&typeof value==='object'?value:{};
  const records=raw.records&&typeof raw.records==='object'?raw.records:{},recent=raw.recent&&typeof raw.recent==='object'?raw.recent:{};
  for(const [key,entry] of Object.entries(records)){const best=Number(entry?.best);if(Number.isFinite(best)&&best>=1&&best<=TOTAL_QUESTIONS)base.records[key]={best:Math.round(best),label:clip(entry?.label,MAX_CUSTOM+20)}}
  for(const [key,list] of Object.entries(recent))if(Array.isArray(list))base.recent[key]=list.map(entry=>clip(entry,80)).filter(Boolean).slice(-RECENT_CAP);
  base.session=raw.session&&typeof raw.session==='object'&&Array.isArray(raw.session.entries)?raw.session:null;
  return base;
}

// ---- categories and the family record ----
export const customKey=text=>`custom:${clip(text,MAX_CUSTOM).toLowerCase()}`;
// draft -> the category of a game, or null when it is not chosen yet (a custom one needs its text)
export function resolveCategory(choice,customText){
  if(choice===CUSTOM_KEY){const label=clip(customText,MAX_CUSTOM);return label?{key:customKey(label),label,custom:true}:null}
  const found=CATEGORIES.find(category=>category.key===choice);
  return found?{key:found.key,label:found.label,custom:false}:null;
}
export const categoryIcon=key=>CATEGORIES.find(category=>category.key===key)?.icon||CUSTOM_TILE.icon;
export const recordFor=(data,key)=>data?.records?.[key]?.best||0;
export const recentSecrets=(data,key)=>(data?.recent?.[key]||[]).slice(-RECENT_CAP);
export function rememberSecret(data,key,secret){
  const value=clip(secret,80);if(!value)return data;
  const list=[...(data.recent[key]||[]).filter(entry=>entry!==value),value].slice(-RECENT_CAP);
  return {...data,recent:{...data.recent,[key]:list}};
}

// ---- a session ----
// `entries`: {type:'ask'|'guess'|'mark', text, answer, counted}. answer is one of yes/no/sometimes/unknown, 'wrong' (a wrong guess) or 'not_yes_no' (did not count).
export function newSession({mode,category,hostId='',secret='',line='',source='ai',now=Date.now()}){
  return {id:`g${now}`,mode,category,hostId,secret:clip(secret,80),line:clip(line,160),source,entries:[],status:mode==='person'?'private':'playing',startedAt:now};
}
export const countedEntries=session=>(session?.entries||[]).filter(entry=>entry.counted);
export const questionsUsed=session=>countedEntries(session).length;
export const questionsLeft=session=>Math.max(0,TOTAL_QUESTIONS-questionsUsed(session));
export const isOver=session=>session?.status==='won'||session?.status==='lost';
export const inProgress=session=>Boolean(session)&&!isOver(session);
// the 1-based number of the NEXT counted question (a right guess is that question too)
export const nextNumber=session=>questionsUsed(session)+1;
// the counted entries, numbered; the not-counted ones keep no number
export function numbered(session){let n=0;return (session?.entries||[]).map(entry=>({...entry,number:entry.counted?++n:0}))}
export const tally=session=>{const counts={yes:0,no:0,sometimes:0,unknown:0};for(const entry of countedEntries(session))if(counts[entry.answer]!==undefined)counts[entry.answer]+=1;return counts};

const finishIfSpent=session=>questionsUsed(session)>=TOTAL_QUESTIONS?{...session,status:'lost',endedAt:session.endedAt||Date.now()}:session;
// verdict from the server for a typed question: yes/no/sometimes/unknown count, not_yes_no does not
export function addAnswer(session,text,verdict){
  if(!inProgress(session)||session.status!=='playing')return session;
  const counted=verdict!=='not_yes_no';
  return finishIfSpent({...session,entries:[...session.entries,{type:'ask',text:clip(text,200),answer:verdict,counted}]});
}
// the participant tapped one of the four buttons (the question is asked aloud, so it has no text)
export function addMark(session,answer){
  if(!inProgress(session)||session.status!=='playing'||!ANSWER_LABEL[answer])return session;
  return finishIfSpent({...session,entries:[...session.entries,{type:'mark',text:'',answer,counted:true}]});
}
// "ביטול הסימון האחרון": removes the last tapped mark (never a typed question, never a guess)
export function undoLastMark(session){
  if(!inProgress(session))return session;
  const last=session.entries[session.entries.length-1];
  return last?.type==='mark'?{...session,entries:session.entries.slice(0,-1)}:session;
}
export const canUndo=session=>inProgress(session)&&session.entries[session.entries.length-1]?.type==='mark';
export function addGuess(session,text,correct){
  if(session?.status!=='playing')return session;
  if(correct)return {...session,entries:[...session.entries,{type:'guess',text:clip(text,80),answer:'right',counted:true}],status:'won',wonAt:nextNumber(session),endedAt:Date.now()};
  return finishIfSpent({...session,entries:[...session.entries,{type:'guess',text:clip(text,80),answer:'wrong',counted:true}]});
}
export const giveUp=session=>session?.status==='playing'?{...session,status:'lost',gaveUp:true,endedAt:Date.now()}:session;
// "זכרתי, הסתירו ונתחיל"
export const startPlaying=session=>session?.status==='private'?{...session,status:'playing'}:session;
// the participant who chose the secret alone (offline) types it, or types it at the end
export const setSecret=(session,secret,line='')=>({...session,secret:clip(secret,80),line:clip(line,160)});

// ---- the family record: the fewest questions in which a category was won ----
// Returns the new data and what happened: 'new' (a first win, or a better one), 'tied' (the same as the record), 'none' (a loss or a worse win).
export function recordOutcome(data,session){
  if(session?.status!=='won')return {data,outcome:'none',best:recordFor(data,session?.category?.key)};
  const key=session.category.key,best=recordFor(data,key),got=session.wonAt;
  if(!best||got<best)return {data:{...data,records:{...data.records,[key]:{best:got,label:session.category.label}}},outcome:'new',best:got};
  return {data,outcome:got===best?'tied':'none',best};
}
export const recordLine=(outcome,best)=>outcome==='new'?'שיא חדש!':outcome==='tied'?`השוויתם את השיא שלכם בקטגוריה: ${best} שאלות`:best?`השיא שלכם בקטגוריה: ${best} שאלות`:'';

// ---- the speech-to-text microphone: the phone's own Hebrew recognition, where it exists ----
export const speechSupported=scope=>Boolean(scope&&(scope.SpeechRecognition||scope.webkitSpeechRecognition));
export const SPEECH_LANG='he-IL';
