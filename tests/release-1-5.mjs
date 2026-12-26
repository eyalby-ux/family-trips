// Release 1.5 -- the trip summary video: docs/versions/V7/1.5/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {fitShots,LENGTHS,fileName,hasName,mediaOf,pickSentences,placeFor,playable,selectShots,sentencesOf,storySentence,storyboard,wallTime,wrapLines} from '../src/summary-video.js';
import {afterTripModel} from '../src/today-after-trip.js';

let count=0;
const test=async(name,fn)=>{try{await fn();count++}catch(error){console.error(`FAIL ${name}`);throw error}};
const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8').replace(/\r/g,'');
const pkg=JSON.parse(read('../package.json')),app=read('../src/v5-app.js'),screen=read('../src/summary-video-screen.js');

await test('names: off on every open, the box sits with the content choices, and the preview says when they are on',async()=>{
  const screen=(await import('node:fs/promises')).readFile(new URL('../src/summary-video-screen.js',import.meta.url),'utf8');
  const source=await screen;
  assert.match(source,/names:false/);
  assert.ok(source.indexOf('name="names"')<source.indexOf('<h3>אורך</h3>'),'the names box must not sit by the music or the main button');
  assert.match(source,/\$\{s\.names\?'<p class="sv-note" role="status">שמות מוצגים בסרטון<\/p>':''\}/);
});
await test('version 1.5 and this file is in the suite',()=>{assert(['1.5','1.5.1'].includes(pkg.version));assert(pkg.scripts.test.includes('node tests/release-1-5.mjs'))});

const found=(path,foundAt)=>({photoPath:path,foundAt});
const state={trip:{id:'t',name:'תאילנד',startDate:'2027-01-07',endDate:'2027-01-26',destinationCountries:['תאילנד']},
  participants:[{id:'p1',name:'נועה'},{id:'p2',name:'איתי'}],
  items:[{id:'a',type:'attraction',title:'שוק הלילה',startAt:'2027-01-08T19:00',endAt:'2027-01-08T21:00'},{id:'h',type:'hotel',title:'מלון סודי',startAt:'2027-01-07T14:00',endAt:'2027-01-12T11:00'}],
  games:[
    {id:'game-airport-bingo',boards:{beach:{p1:{found:{'beach-3':found('a.jpg','2027-01-08T12:30:00Z'),'beach-5':found('b.jpg','2027-01-08T12:30:20Z')}}}},savedBoards:{city:{p2:[{found:{'city-1':found('c.jpg','2027-01-09T03:00:00Z')}}]}}},
    {id:'game-daily-challenge',daily:{days:{'2027-01-10':{status:'done',title:'טעם חדש',place:{id:'x',name:'גלידה'},doneAt:'2027-01-10T05:00:00Z',media:{type:'video',path:'v.mp4',v:Date.parse('2027-01-10T04:00:00Z'),size:7}},'2027-01-11':{status:'skipped',title:'x'}}}},
    {id:'game-guess-moments',sessions:[{playedAt:'2027-01-09T15:00:00Z',sentences:[{id:'1',text:'ראינו פיל קטן בנהר',authorId:'p1'},{id:'2',text:'נועה קפצה לים',authorId:'p2'}]},{playedAt:'2027-01-10T15:00:00Z',sentences:[{id:'1',text:'ראינו פיל קטן בנהר',authorId:'p1'}]}]},
    {id:'game-road-story',story:{stories:[{id:'s',date:'2027-01-12T15:00:00Z',title:'המפה',parts:['פעם אחת מצאנו מפה. אחר כך הלכנו הרבה מאוד זמן בתוך היער הגדול והחשוך עד שהגענו סוף סוף לבית']},{id:'e',date:'2027-01-13T15:00:00Z',title:'ריק',parts:[]}],pool:{words:['מילה של AI'],openings:['פתיחה של AI']}}},
  ]};

await test('media: found Bingo photos (saved boards too) and finished challenges, in the destination\'s time, never a skipped one',()=>{
  const media=mediaOf(state);
  assert.deepEqual(media.map(m=>m.path),['a.jpg','b.jpg','c.jpg','v.mp4']);
  assert.equal(media[0].wall,'2027-01-08T19:30');assert.equal(media[0].day,'2027-01-08');
  assert.equal(media[3].type,'video');assert.equal(media[3].place,'גלידה');
  assert.equal(wallTime('2027-01-08T20:00:00Z','Asia/Bangkok'),'2027-01-09T03:00');
});
await test('place: the challenge\'s own, else the plan item covering the time; never a hotel name',()=>{
  const media=mediaOf(state);
  assert.equal(placeFor(media[0],state.items),'שוק הלילה');assert.equal(placeFor(media[2],state.items),'');assert.equal(placeFor(media[3],state.items),'גלידה');
});
const many=Array.from({length:60},(_,i)=>({key:`k${i}`,kind:i%10===0?'challenge':'bingo',type:'photo',day:`2027-01-${String(8+i%8).padStart(2,'0')}`,wall:`2027-01-${String(8+i%8).padStart(2,'0')}T10:${String(i%60).padStart(2,'0')}`,group:'beach'}));
await test('selection: 12 for 30 s and 26 for 60 s, every day, challenge first, one per minute, removed ones out',()=>{
  for(const seconds of [30,60]){const picked=selectShots(many,LENGTHS[seconds].shots);assert.equal(picked.length,LENGTHS[seconds].shots);assert.equal(new Set(picked.map(s=>s.day)).size,8);assert.deepEqual(picked,[...picked].sort((a,b)=>a.wall.localeCompare(b.wall)))}
  assert(selectShots(many,12).some(s=>s.kind==='challenge'));
  assert.deepEqual(selectShots(mediaOf(state),12).map(s=>s.path),['a.jpg','c.jpg','v.mp4'],'b.jpg is the same minute as a.jpg');
  assert(!selectShots(many,12,{removed:new Set(['k0'])}).some(s=>s.key==='k0'));
  assert.equal(new Set(selectShots(many,5).map(s=>s.day)).size,5,'more days than places: spread over them');
});
await test('sentences: only the family\'s own text, de-duplicated, names detected, stories split',()=>{
  const list=sentencesOf(state);
  assert.deepEqual(list.map(s=>s.text),['ראינו פיל קטן בנהר','נועה קפצה לים','פעם אחת מצאנו מפה']);
  assert.deepEqual(list.map(s=>s.named),[false,true,false]);
  assert(hasName('נתנו לאיתי גלידה',state.participants)&&!hasName('ראינו קוף',state.participants));
  assert(!JSON.stringify(list).includes('AI'));
  assert.equal(storySentence({title:'כותרת',parts:[]}),'');assert.equal(storySentence({title:'כותרת',parts:['א ב ג ד ה ו ז ח ט י כ ל מ נ']}),'כותרת');
});
await test('sentence choice: one per day, short first, a named one only when names are shown, "another sentence" swaps',()=>{
  const list=[{id:'a',day:'d1',text:'אחת שתיים שלוש ארבע'},{id:'b',day:'d1',text:'אחת שתיים'},{id:'c',day:'d2',text:'שם',named:true}];
  assert.deepEqual(pickSentences(list,3).map(s=>s.id),['b']);
  assert.deepEqual(pickSentences(list,3,{showNames:true}).map(s=>s.id),['b','c']);
  assert.deepEqual(pickSentences(list,3,{swapped:{d1:1}}).map(s=>s.id),['a']);
  assert.equal(pickSentences(Array.from({length:20},(_,i)=>({id:`${i}`,day:`d${String(i).padStart(2,'0')}`,text:'x y'})),3).length,3);
});
await test('storyboard: opening, days in order, cards on their day, the end; the chosen length is kept',()=>{
  for(const seconds of [30,60]){
    const shots=selectShots(many,LENGTHS[seconds].shots),sentences=Array.from({length:LENGTHS[seconds].sentences},(_,i)=>({id:`${i}`,day:shots[i].day,text:'x'}));
    const board=storyboard(shots,sentences,seconds),total=board.reduce((sum,part)=>sum+part.seconds,0);
    assert.equal(board[0].kind,'opening');assert.equal(board.at(-1).kind,'end');assert.equal(board.filter(p=>p.kind==='card').length,sentences.length);
    assert(Math.abs(total-seconds)<0.6,`${seconds}: ${total}`);
  }
  assert.deepEqual(storyboard([],[],30),[]);
});
await test('a challenge video every day does not stretch the video (QA round 1, finding 1)',()=>{
  for(const days of [10,14,20])for(const seconds of [30,60]){
    const media=Array.from({length:days*3},(_,i)=>{const day=`2027-01-${String(10+Math.floor(i/3)).padStart(2,'0')}`,video=i%3===0;return {key:`m${i}`,kind:video?'challenge':'bingo',type:video?'video':'photo',group:'g',day,wall:`${day}T1${i%3}:00`}});
    const shots=fitShots(media,seconds),sentences=Array.from({length:LENGTHS[seconds].sentences},(_,i)=>({id:`${i}`,day:shots[i].day,text:'x'}));
    const board=storyboard(shots,sentences,seconds),total=board.reduce((sum,part)=>sum+part.seconds,0);
    assert(total<=seconds+.01,`${days} days, ${seconds} s: ${total}`);
    for(const part of board)if(part.kind==='shot')assert(part.shot.type==='video'?part.seconds>=2&&part.seconds<=3:part.seconds>=1);
  }
});
await test('wrapping keeps a run of English words on one line, and splits it only when it cannot fit',()=>{
  const measure=text=>text.length;
  assert(wrapLines('ואז אמרנו "Good night Bangkok" ונרדמנו',measure,24).some(line=>line.includes('"Good night Bangkok"')));
  assert(wrapLines('Good night Bangkok',measure,6).length===3);
  assert(wrapLines('בטיסה LY087 ראינו',measure,8).includes('LY087'));
});
await test('a video the phone cannot read: a still frame, or left out',async()=>{
  const yes=async()=>true,no=async()=>false;
  assert.deepEqual(await playable('v',{canDecode:yes,stillFrame:no}),{blob:'v',still:false});
  assert.deepEqual(await playable('v',{canDecode:no,stillFrame:async()=>'f'}),{blob:'f',still:true});
  assert.equal(await playable('v',{canDecode:no,stillFrame:async()=>null}),null);
  assert(screen.includes('לא ייכנס בטלפון הזה')&&screen.includes('יוצג כתמונה'));
});
await test('the card: only on an ended trip with at least 5 photos or videos',()=>{
  const input={trip:{id:'t',name:'x',startDate:'2027-01-07',endDate:'2027-01-26'},todayKey:'2027-02-01',rangeText:()=>''};
  assert.deepEqual(afterTripModel({...input,gameMedia:5}).video,{count:5});
  assert.equal(afterTripModel({...input,gameMedia:4}).video,null);
  assert.equal(afterTripModel({...input,gameMedia:50,todayKey:'2027-01-20'}),null);
});
await test('the video library is fetched only on the tap, and a failed fetch offers a reload',()=>{
  for(const file of fs.readdirSync(new URL('../src/',import.meta.url)).filter(f=>f.endsWith('.js')&&f!=='summary-video-screen.js')){
    const source=read(`../src/${file}`);assert(!source.includes("from 'mediabunny'")&&!/^import .*summary-video-screen/m.test(source),file);
  }
  assert(app.includes("import('./summary-video-screen.js')")&&app.includes('גרסה חדשה של האפליקציה זמינה')&&app.includes('location.reload()'));
});
await test('leaving the screen stops the build and says why; a day with no photo gets no sentence card',()=>{
  assert(screen.includes("addEventListener('visibilitychange',onHidden)")&&screen.includes('היצירה נעצרה כי המסך ננעל'));
  assert(screen.includes('const sentences=onShownDays();'));
});
await test('music: the two CC0 tracks ship with the app, small, and a failed download still makes the video',()=>{
  for(const name of ['apple-cider','cider-course-1']){assert(screen.includes(`./music/${name}.m4a?url`));const size=fs.statSync(new URL(`../src/music/${name}.m4a`,import.meta.url)).size;assert(size>1e5&&size<2e6,name)}
  assert(screen.includes('s.noMusic=true')&&screen.includes('בלי מוזיקה'));
});
await test('privacy and scope: nothing is sent or stored; the games are only read',()=>{
  assert(!/uploadAttachment|fetch\('\/|\/api\/|game-content|syncTripState|\bsave\(\)/.test(screen));
  assert(screen.includes('JSON.parse(JSON.stringify(state))'),'the screen works on a copy');
  assert.equal(fileName({name:'תאילנד 2027',endDate:'2027-01-26'}),'FamilyTrips-תאילנד-2027-2027.mp4');
});
await test('regression: Today is the 1.4 one apart from the approved 1.4.1 packing block and the 1.5.1 card position',()=>{
  const cut=(from,to)=>{const a=app.indexOf(from),b=app.indexOf(to,a);assert(a>=0&&b>a,from);return app.slice(a,b)};
  const hash=text=>crypto.createHash('sha256').update(text).digest('hex').slice(0,16);
  const today14=cut('function todayView(){','// Beta 0.9.4.1: ציר הזמן redesign').replace(/  const packing=packingHeroHtml\(.*\n/,'').replace('!packing&&','').replace('${packing}','')
    .replace(/  const countdown=countdownHtml\(.*\n/,'').replace('${countdown?countdown:`${upNextBlock}${emptyNote}`}','${upNextBlock}${emptyNote}'); // 1.4.1
  assert.equal(hash(today14),'c8605ad757a4893a');
  assert.equal(hash(cut('function todayWithChallenge(){','\n}\n')),'5d53150ab573238a');
});
console.log(`release 1.5 tests passed (${count})`);
