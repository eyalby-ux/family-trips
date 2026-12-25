// Release 1.5: the trip summary video -- the pure rules (docs/versions/V7/1.5/). No DOM and no video library here; the screen is summary-video-screen.js.
import {BINGO_ID,BINGO_THEMES} from './bingo.js';
import {DAILY_ID,doneEntries,normalizeDaily} from './daily-challenge.js';
import {GUESS_MOMENTS_ID} from './guess-moments.js';
import {STORY_ID,normalizeStoryData} from './story.js';

export const MIN_MEDIA=5;
export const LENGTHS={30:{shots:12,sentences:3},60:{shots:26,sentences:6}};
export const OPENING_S=2,END_S=3,CARD_S=2.5,CLIP_S=3,CLIP_MIN_S=2,SHOT_MAX_S=2.5,SHOT_MIN_S=1;

// ponytail: capture times are shown in the destination's zone for the countries listed here, else in the phone's zone. Add a line per new destination.
const ZONES={'תאילנד':'Asia/Bangkok','יוון':'Europe/Athens','איטליה':'Europe/Rome','צרפת':'Europe/Paris','ספרד':'Europe/Madrid','אנגליה':'Europe/London','בריטניה':'Europe/London','יפן':'Asia/Tokyo','קפריסין':'Asia/Nicosia','הולנד':'Europe/Amsterdam','אוסטריה':'Europe/Vienna','ישראל':'Asia/Jerusalem'};
export const zoneOf=trip=>ZONES[(trip?.destinationCountries||[])[0]];
// a moment as local wall time "YYYY-MM-DDTHH:mm", comparable with the plan items' own startAt / endAt
export function wallTime(value,timeZone){
  const date=new Date(value);if(!value||Number.isNaN(date.getTime()))return '';
  const part=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]));
  return `${part.year}-${part.month}-${part.day}T${part.hour}:${part.minute}`;
}
const gameOf=(state,id)=>(state.games||[]).find(game=>game.id===id);
const nameOf=(state,id)=>(state.participants||[]).find(person=>person.id===id)?.name||'';
const tripStartDay=(trip,day)=>trip?.startDate&&day>=trip.startDate?Math.round((Date.parse(day)-Date.parse(trip.startDate))/86400000)+1:0;
export const dayNumber=tripStartDay;

// every photo or video the two games hold
export function mediaOf(state){
  const zone=zoneOf(state.trip),list=[],seen=new Set(),bingo=gameOf(state,BINGO_ID);
  for(const group of [bingo?.boards,bingo?.savedBoards])for(const [theme,byPerson] of Object.entries(group||{}))for(const [pid,entry] of Object.entries(byPerson||{}))for(const board of Array.isArray(entry)?entry:[entry])for(const [spotId,found] of Object.entries(board?.found||{})){
    if(!found?.photoPath||seen.has(found.photoPath))continue;seen.add(found.photoPath);
    const wall=wallTime(found.foundAt,zone),label=BINGO_THEMES[theme]?.spots.find(spot=>spot.id===spotId)?.label||'';
    list.push({key:found.photoPath,path:found.photoPath,kind:'bingo',type:'photo',wall,day:wall.slice(0,10),caption:[BINGO_THEMES[theme]?.label,label].filter(Boolean).join(' · '),person:nameOf(state,pid),group:theme,place:'',size:0});
  }
  for(const entry of doneEntries(normalizeDaily(gameOf(state,DAILY_ID)?.daily))){
    const media=entry.media;if(!media||seen.has(media.path))continue;seen.add(media.path);
    const wall=wallTime(media.v||entry.doneAt,zone);
    list.push({key:media.path,path:media.path,kind:'challenge',type:media.type,wall:wall.startsWith(entry.date)?wall:`${entry.date}T12:00`,day:entry.date,caption:entry.title,person:'',group:'challenge',place:entry.place?.name||entry.venueName||'',size:media.size||0});
  }
  return list.filter(shot=>shot.day).sort((a,b)=>a.wall.localeCompare(b.wall));
}

// the plan item (never a hotel: no hotel name by default) whose time range covers the capture time
const UNPLACED=new Set(['hotel','insurance','car']);
const plus2h=wall=>{const date=new Date(`${wall.slice(0,16)}:00Z`);date.setUTCHours(date.getUTCHours()+2);return date.toISOString().slice(0,16)};
export function placeFor(shot,items){
  if(shot.place)return shot.place;
  const hit=(items||[]).find(item=>{if(UNPLACED.has(item.type)||!String(item.startAt||'').includes('T'))return false;const from=item.startAt.slice(0,16),to=String(item.endAt||'').includes('T')?item.endAt.slice(0,16):plus2h(from);return shot.wall>=from&&shot.wall<=to});
  return hit?.title||'';
}
export const placeChoices=(day,items)=>[...new Set((items||[]).filter(item=>!UNPLACED.has(item.type)&&String(item.startAt||'').slice(0,10)===day).map(item=>item.title).filter(Boolean))];

// at least one per day; then days with more photos get more; challenge photos first, then the marked one; near-identical Bingo shots of one minute count once
export function selectShots(media,count,{removed=new Set(),opening=''}={}){
  const minutes=new Set(),pool=[];
  const rank=shot=>shot.key===opening?0:shot.kind==='challenge'?1:2;
  for(const shot of [...media].sort((a,b)=>rank(a)-rank(b))){
    if(removed.has(shot.key))continue;
    if(shot.kind==='bingo'&&shot.key!==opening){const minute=`${shot.group}|${shot.wall}`;if(minutes.has(minute))continue;minutes.add(minute)}
    pool.push(shot);
  }
  const days=new Map();for(const shot of pool){if(!days.has(shot.day))days.set(shot.day,[]);days.get(shot.day).push(shot)}
  const keys=[...days.keys()].sort(),taken=new Map(keys.map(day=>[day,0]));
  const spread=keys.length>count?Array.from({length:count},(_,i)=>keys[Math.round(i*(keys.length-1)/Math.max(1,count-1))]):keys;
  let total=0;for(const day of spread){taken.set(day,1);total++}
  while(total<count){
    const next=keys.filter(day=>taken.get(day)<days.get(day).length).sort((a,b)=>days.get(b).length/(taken.get(b)+1)-days.get(a).length/(taken.get(a)+1))[0];
    if(!next)break;taken.set(next,taken.get(next)+1);total++;
  }
  return keys.flatMap(day=>days.get(day).slice(0,taken.get(day))).sort((a,b)=>a.wall.localeCompare(b.wall));
}

// the chosen length is kept (QA round 1, finding 1): take fewer shots until they fit at their shortest, with room left for the sentence cards
export function fitShots(media,seconds,{cards=LENGTHS[seconds].sentences,...options}={}){
  const room=seconds-OPENING_S-END_S-cards*CARD_S;
  let count=LENGTHS[seconds].shots,shots=selectShots(media,count,options);
  while(count>1&&shots.reduce((sum,shot)=>sum+(shot.type==='video'?CLIP_MIN_S:SHOT_MIN_S),0)>room)shots=selectShots(media,--count,options);
  return shots;
}

const words=text=>String(text||'').trim().split(/\s+/).filter(Boolean);
export const hasName=(text,participants)=>{
  const clean=` ${String(text).replace(/[^\p{L}\p{N}]+/gu,' ')} `;
  return (participants||[]).some(person=>{const name=String(person.name||'').trim().split(/\s+/)[0];return name.length>1&&new RegExp(` [ובלמשהכ]{0,2}${name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')} `,'u').test(clean)});
};
// one whole sentence of up to about 12 words from a story, else its title
export function storySentence(story){
  const pieces=(story.parts||[]).flatMap(part=>String(part).split(/(?<=[.!?…])\s+|\n+/)).map(piece=>piece.trim().replace(/[.…]+$/,'')).filter(piece=>words(piece).length>=3&&words(piece).length<=12);
  return pieces.sort((a,b)=>words(a).length-words(b).length)[0]||(words(story.parts?.join(' ')).length?String(story.title||'').trim():'');
}
// only text the family wrote: finished ניחוש הרגעים games and saved stories
export function sentencesOf(state){
  const zone=zoneOf(state.trip),out=[],seen=new Set();
  const add=(text,when,source)=>{
    const clean=String(text||'').trim().replace(/\s+/g,' '),day=wallTime(when,zone).slice(0,10);
    if(!clean||!day||seen.has(clean)||day<(state.trip?.startDate||'')||(state.trip?.endDate&&day>state.trip.endDate))return;
    seen.add(clean);out.push({id:`s${out.length}`,text:clean,day,source,named:hasName(clean,state.participants)});
  };
  for(const session of gameOf(state,GUESS_MOMENTS_ID)?.sessions||[])for(const sentence of session.sentences||[])add(sentence.text,session.playedAt,'moments');
  for(const story of normalizeStoryData(gameOf(state,STORY_ID)?.story).stories||[])add(storySentence(story),story.date,'story');
  return out;
}
// at most one per day, spread over the trip, short ones first; a sentence with a name is never picked unless names are shown
export function pickSentences(sentences,count,{showNames=false,removed=new Set(),swapped={}}={}){
  const byDay=new Map();
  for(const sentence of sentences.filter(s=>(showNames||!s.named)&&!removed.has(s.id)).sort((a,b)=>words(a.text).length-words(b.text).length)){if(!byDay.has(sentence.day))byDay.set(sentence.day,[]);byDay.get(sentence.day).push(sentence)}
  const days=[...byDay.keys()].sort();
  const chosen=days.length>count?Array.from({length:count},(_,i)=>days[Math.floor((i+.5)*days.length/count)]):days;
  return chosen.map(day=>{const list=byDay.get(day);return list[(swapped[day]||0)%list.length]});
}

// the whole video in order. Shot length is what is left of the chosen length after the opening, the sentence cards and the end.
export function storyboard(shots,sentences,seconds,{opening=''}={}){
  const open=shots.find(shot=>shot.key===opening)||shots[0];if(!open)return [];
  const videos=shots.filter(shot=>shot.type==='video').length,stills=shots.length-videos;
  const room=seconds-OPENING_S-END_S-sentences.length*CARD_S;
  // challenge clips get 3 s, and give up to 1 s back when the photos would not fit otherwise
  const clip=Math.min(CLIP_S,Math.max(CLIP_MIN_S,(room-stills*SHOT_MIN_S)/Math.max(1,videos)));
  const still=Math.min(SHOT_MAX_S,Math.max(SHOT_MIN_S,(room-videos*clip)/Math.max(1,stills)));
  const days=[...new Set([...shots.map(s=>s.day),...sentences.map(s=>s.day)])].sort(),out=[{kind:'opening',seconds:OPENING_S,shot:open}];
  for(const day of days){
    const today=shots.filter(shot=>shot.day===day);
    today.forEach((shot,index)=>out.push({kind:'shot',shot,first:index===0,seconds:shot.type==='video'?clip:still}));
    for(const sentence of sentences.filter(s=>s.day===day))out.push({kind:'card',sentence,shot:today.at(-1)||shots.reduce((best,s)=>Math.abs(Date.parse(s.day)-Date.parse(day))<Math.abs(Date.parse(best.day)-Date.parse(day))?s:best),seconds:CARD_S});
  }
  out.push({kind:'end',seconds:END_S,shot:open});
  return out;
}

// the safety net for a challenge video this phone cannot read: one still frame if the phone can pull one, else the video is left out
export async function playable(blob,{canDecode,stillFrame}){
  if(await canDecode(blob))return {blob,still:false};
  const frame=await stillFrame(blob);
  return frame?{blob:frame,still:true}:null;
}
// word wrapping that keeps a run of English words on one line ("Good night Bangkok"), unless the run alone is wider than the line
export function wrapLines(text,measure,max){
  const latin=word=>/[A-Za-z]/.test(word)&&!/[֐-׿]/.test(word),tokens=[];
  for(const word of words(text)){const last=tokens.at(-1);if(last&&latin(word)&&latin(last)&&measure(`${last} ${word}`)<=max)tokens[tokens.length-1]=`${last} ${word}`;else tokens.push(word)}
  const lines=[];let line='';
  for(const token of tokens){const next=line?`${line} ${token}`:token;if(line&&measure(next)>max){lines.push(line);line=token}else line=next}
  return line?[...lines,line]:lines;
}
export const fileName=trip=>`FamilyTrips-${String(trip?.name||'trip').trim().replace(/[\\/:*?"<>|\s]+/g,'-')}-${String(trip?.endDate||trip?.startDate||'').slice(0,4)}.mp4`;
