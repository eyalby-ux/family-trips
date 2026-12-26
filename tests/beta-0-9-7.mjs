// Beta 0.9.7 -- Bingo's new and saved boards ("לוח חדש", "לוחות קודמים") and סיפור בהמשכים with trip words. The rules and the screens are tested directly (bingo.js, bingo-view.js,
// story.js, story-view.js), the server kind by behaviour with a mocked model, and the wiring in v5-app.js / game-content.mjs / cloud-store.js by source pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BINGO_THEMES,BINGO_THEME_KEYS,BOARD_CELLS,SAVED_BOARDS_PER_PLACE,SAVED_BOARDS_TOTAL,bingoPhotoLocation,bingoStoragePath,canSaveBoard,dealSpots,dropBoard,ensureBoard,findSavedBoard,foundCount,gamePhotoPaths,isBingoBoard,locationOfPath,newBoardLayout,pendingPhotos,recordDealt,removeSavedBoard,saveAndDealNew,savedBoardsOf,syncPendingPhotos,totalSavedBoards} from '../src/bingo.js';
import {savedBoardHtml,savedListHtml,shortDate} from '../src/bingo-view.js';
import {BUILTIN_GAMES,STORY_INSTRUCTIONS,normalizeOperationalState} from '../src/operational-data.js';
import {DEFAULT_WORDS_PER_TURN,POOL_MAX_OPENINGS,POOL_MAX_WORDS,RECENT_WORDS_CAP,STORIES_CAP,STORY_ID,STORY_TEXT_MAX,TITLE_MAX,TURN_TEXT_MAX,WORDS_PER_TURN_CHOICES,abandonSession,addWordsToPool,canSwap,clampWordsPerTurn,confirmTicks,dealAgain,deleteStory,emptyStory,familyCount,finishTurn,finishedStory,firstNameOf,hasWrittenText,inProgress,needsMoreWords,newSession as newStorySession,normalizeStoryData,playerFor,poolExamples,rememberWords,renameStory,restartPool,saveStory,setPool,setTurnText,shareText,storySoFar,storyLine,storyText,storyTitle,swapWord,tickedCount,wordsCount,wordsIn,toggleTick,turnLabel} from '../src/story.js';
import {storyScreen} from '../src/story-view.js';
import {MAX_RECENT_WORDS,MAX_WORD_PARTS,cleanRecentWords,runStoryWords,storyWordsSchema,storyWordsSystemPrompt} from '../netlify/functions/_shared/story-words.mjs';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),cloud=read('../src/cloud-store.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const plain=value=>JSON.parse(JSON.stringify(value));
const seeded=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const tabler=name=>`<svg class="ti" data-icon="${name}"></svg>`;
const NOW=new Date('2026-12-12T10:00:00Z');
const later=days=>new Date(NOW.getTime()+days*86400000);
const photo=(id,over={})=>({photoPath:`trips/t/sources/bingo_x/${id}.jpg`,foundAt:'2026-12-01T10:00:00.000Z',...over});
const fillBoard=(board,count)=>{board.layout.slice(0,count).forEach(id=>{board.found[id]=photo(id)});return board};

// ======================= Bingo =======================
test('B1: 48 things for each of the 9 places -- the 32 new ones exactly as approved and in that order; the first 16 keep their ids and labels',()=>{
  const draft=read('../docs/versions/V7/0.9.7/BINGO_NEW_ITEMS_DRAFT_V1.md').split('\n');
  const keyOf={airport:'airport',plane:'plane',beach:'beach',city:'city',hotel:'hotel','on the road':'onTheRoad',restaurants:'restaurant',nature:'nature',zoo:'zoo'};
  const approved={};let current=null;
  for(const line of draft){const head=line.match(/^## .*\((.+)\)\s*$/);if(head&&keyOf[head[1]]){current=keyOf[head[1]];approved[current]=[];continue}if(line.startsWith('## ')){current=null;continue}const item=line.match(/^(\d+)\. (.+)$/);if(current&&item)approved[current].push(item[2].trim())}
  assert.deepEqual(Object.keys(approved),BINGO_THEME_KEYS);
  const original={airport:['מזוודה אדומה','ברזיית מים לשתייה'],plane:['חלון עגול','שלט יציאת חירום'],beach:['ארמון חול','דגל חוף'],city:['תחנת רכבת או רכבת תחתית','עגלת אוכל רחוב'],hotel:['בריכה','נוף מהחלון'],onTheRoad:['שלט דרך מצחיק','שלט כפר או עיר עם שם מעניין'],restaurant:['תפריט בשפה מקומית','קינוח שמגיע עם אש או עשן'],nature:['עץ גבוה','הר או גבעה מרחוק'],zoo:['פיל','פסל של חיה']};
  for(const key of BINGO_THEME_KEYS){
    const spots=BINGO_THEMES[key].spots;
    assert.equal(spots.length,48,key);assert.equal(approved[key].length,32,`${key}: 32 approved things`);
    assert.deepEqual(spots.map(spot=>spot.id),Array.from({length:48},(_,index)=>`${key}-${index+1}`),`${key}: ids continue from the existing 16`);
    assert.deepEqual(spots.slice(16).map(spot=>spot.label),approved[key],`${key}: the approved 32, exactly and in order`);
    assert.equal(spots[0].label,original[key][0]);assert.equal(spots[15].label,original[key][1],`${key}: the original 16 are untouched`);
    assert.equal(new Set(spots.map(spot=>spot.label)).size,48,`${key}: no label twice inside a place`);
  }
  assert.equal(BINGO_THEME_KEYS.reduce((sum,key)=>sum+BINGO_THEMES[key].spots.length,0),432);
});
test('B1: a board saved before 0.9.7 stays valid -- its ids are still in the lists and nothing is migrated',()=>{
  const legacy={boards:{airport:{p1:{layout:Array.from({length:16},(_,i)=>`airport-${16-i}`),found:{'airport-3':{photoPath:'trips/t/sources/bingo_airport_p1/airport-3.jpg',foundAt:'t'}}}}}};
  const board=ensureBoard(legacy,'airport','p1');
  assert.equal(board.id,undefined,'an old board gets no id and keeps its photo path');assert.equal(foundCount(board),1);
  assert(board.layout.every(id=>BINGO_THEMES.airport.spots.some(spot=>spot.id===id)));
  const game={id:'game-airport-bingo',title:'בינגו לפי מקום',boards:legacy.boards};
  const state={games:[game]};normalizeOperationalState(state);
  const after=state.games.find(candidate=>candidate.id==='game-airport-bingo');
  assert.deepEqual(plain(after.savedBoards),{});assert.deepEqual(plain(after.dealtSpots),{},'new fields are created empty; the old board is untouched');
  assert.equal(after.boards.airport.p1.found['airport-3'].photoPath,'trips/t/sources/bingo_airport_p1/airport-3.jpg');
});
test('B2: dealing -- the first board is 16 of the 48 at random; a new board prefers things never had, then the least recently had',()=>{
  const first=dealSpots('beach',{},seeded(3));
  assert.equal(first.length,16);assert.equal(new Set(first).size,16);assert(first.some(id=>Number(id.split('-')[1])>16),'drawn from all 48, not only the original 16');
  const history={};for(const id of BINGO_THEMES.beach.spots.slice(0,32).map(spot=>spot.id))history[id]=1;
  const third=dealSpots('beach',history,seeded(4));
  assert.deepEqual([...third].sort(),BINGO_THEMES.beach.spots.slice(32).map(spot=>spot.id).sort(),'exactly the 16 never had');
  // after all 48 were dealt, the least recently dealt come first
  const seen={};BINGO_THEMES.beach.spots.forEach((spot,index)=>{seen[spot.id]=index<16?1:index<32?2:3});
  assert.deepEqual([...dealSpots('beach',seen,seeded(5))].sort(),BINGO_THEMES.beach.spots.slice(0,16).map(spot=>spot.id).sort(),'least recently used');
  // a mixed case: 8 never had + the 8 oldest of the rest
  const mixed={};BINGO_THEMES.beach.spots.slice(0,40).forEach((spot,index)=>{mixed[spot.id]=index<8?1:index<24?2:3});
  const picked=dealSpots('beach',mixed,seeded(6));
  assert.equal(picked.filter(id=>!mixed[id]).length,8);assert.equal(picked.filter(id=>mixed[id]===1).length,8,'then the oldest');
  assert.deepEqual(newBoardLayout('beach',seeded(7),history).slice().sort(),[...dealSpots('beach',history,seeded(7))].sort(),'the layout is the dealt things in a fresh order');
});
test('B2: "לוח חדש" saves the board (finished or not) with its photos and celebrations, and deals 16 things this participant has not had',()=>{
  const game={celebratedLines:{airport:{p1:['row-0']}}};
  const board=ensureBoard(game,'airport','p1',seeded(8),NOW);
  assert(board.id&&board.startedAt===NOW.toISOString());assert.equal(Object.keys(game.dealtSpots.airport.p1).length,16,'what was dealt is remembered');
  fillBoard(board,12);
  const result=saveAndDealNew(game,'airport','p1',seeded(9),later(2));
  assert.equal(result.ok,true);assert.equal(result.savedCount,12);
  const saved=savedBoardsOf(game,'airport','p1');
  assert.equal(saved.length,1);assert.equal(saved[0].id,board.id);assert.equal(saved[0].startedAt,NOW.toISOString());assert.equal(saved[0].savedAt,later(2).toISOString());
  assert.equal(foundCount(saved[0]),12,'with its photos');assert.deepEqual(saved[0].celebratedLines,['row-0'],'and its line celebrations');
  assert.deepEqual(saved[0].layout,board.layout);
  const fresh=game.boards.airport.p1;
  assert.notEqual(fresh.id,board.id);assert.equal(foundCount(fresh),0);assert.equal(fresh.layout.length,16);
  assert.equal(fresh.layout.filter(id=>board.layout.includes(id)).length,0,'none of the 16 it just had');
  assert.equal(game.celebratedLines.airport.p1,undefined,'the new board starts with no celebrations');
  // a full board is "בינגו!"
  fillBoard(fresh,16);assert.equal(isBingoBoard(fresh),true);
  saveAndDealNew(game,'airport','p1',seeded(10),later(3));
  assert.equal(isBingoBoard(savedBoardsOf(game,'airport','p1')[0]),true);assert.equal(savedBoardsOf(game,'airport','p1').length,2,'newest first');
  // by the third board all 48 have been had once; the fourth starts over with the oldest
  const third=game.boards.airport.p1.layout,all=new Set([...board.layout,...fresh.layout,...third]);assert.equal(all.size,48,'three boards cover all 48');
});
test('B2: other participants and other places are untouched; an empty board is not saved, only dealt again; a pre-0.9.7 board counts as had',()=>{
  const game={};
  const a=ensureBoard(game,'airport','p1',seeded(1),NOW),b=ensureBoard(game,'airport','p2',seeded(2),NOW);fillBoard(b,5);ensureBoard(game,'beach','p1',seeded(3),NOW);
  const bBefore=plain(b),dealtBefore=plain(game.dealtSpots.airport.p2);
  const empty=saveAndDealNew(game,'airport','p1',seeded(4),later(1));
  assert.equal(empty.ok,true);assert.equal(empty.saved,null,'nothing to keep');assert.equal(savedBoardsOf(game,'airport','p1').length,0);assert.notEqual(game.boards.airport.p1.id,a.id);
  assert.deepEqual(plain(game.boards.airport.p2),bBefore,'the other participant is untouched');assert.deepEqual(plain(game.dealtSpots.airport.p2),dealtBefore);assert(game.boards.beach.p1);
  fillBoard(game.boards.airport.p1,1);saveAndDealNew(game,'airport','p1',seeded(5),later(2));
  assert.equal(savedBoardsOf(game,'airport','p2').length,0);assert.equal(savedBoardsOf(game,'beach','p1').length,0);
  const legacy={boards:{city:{p1:{layout:BINGO_THEMES.city.spots.slice(0,16).map(spot=>spot.id),found:{'city-2':photo('city-2')}}}}};
  const out=saveAndDealNew(legacy,'city','p1',seeded(6),NOW);
  assert.equal(out.ok,true);assert(savedBoardsOf(legacy,'city','p1')[0].id,'an old board gets an id when it is saved');
  assert.equal(savedBoardsOf(legacy,'city','p1')[0].found['city-2'].photoPath,'trips/t/sources/bingo_x/city-2.jpg','its photos keep the path they were taken under');
  assert.equal(legacy.boards.city.p1.layout.filter(id=>Number(id.split('-')[1])<=16).length,0,'the original 16 counted as had: the new board is all new things');
});
test('B2: "לוח חדש" has no confirmation (nothing is lost) and "איפוס" keeps its confirmation and behaviour',()=>{
  const fn=name=>{const start=app.indexOf(`function ${name}(`),asyncStart=app.indexOf(`async function ${name}(`),from=start>=0?start:asyncStart;return app.slice(from,app.indexOf('\n}\n',from)+3)};
  const fresh=fn('bingoNewBoard');
  assert(fresh&&!fresh.includes('confirm('),'no confirmation');assert(fresh.includes('saveAndDealNew(game,game.activeTheme,pid)')&&fresh.includes('נשמר בלוחות קודמים')&&fresh.includes('דברים חדשים למצוא!'));
  assert(fresh.includes('הלוח הקודם (${result.savedCount}/${BOARD_CELLS}) נשמר בלוחות קודמים. ${BOARD_CELLS} דברים חדשים למצוא!'),'the message of frame 8');
  const reset=fn('resetBingoBoard');
  assert(reset.includes('confirm(`לאפס את הלוח של ${person.name} ${theme.inLabel}? כל התמונות שצולמו יימחקו לצמיתות.`)')&&reset.includes('dropBoard(game,game.activeTheme,pid)'),'"איפוס": the confirmation and the deletion are unchanged');
  assert(app.includes('data-action="bingo-new">${tabler(\'plus\')} לוח חדש</button><button class="btn ghost small-btn" data-action="bingo-reset">${tabler(\'refresh\')} איפוס</button>'),'"לוח חדש" beside "איפוס"');
});
test('B3: saved boards are per participant only; newest first; a saved board is view only; deleting asks first and removes its photos',()=>{
  const game={};
  for(const [n,when] of [[3,1],[9,2],[16,3]]){const board=ensureBoard(game,'zoo','p1',seeded(n),later(when-1));fillBoard(board,n);saveAndDealNew(game,'zoo','p1',seeded(n+1),later(when))}
  const list=savedBoardsOf(game,'zoo','p1');
  assert.deepEqual(list.map(saved=>foundCount(saved)),[16,9,3],'newest first');assert.equal(savedBoardsOf(game,'zoo','p2').length,0,'no family-wide view: another participant sees none');
  const html=savedListHtml({list,folded:false,esc,tabler});
  assert(html.includes('לוחות קודמים (3)')&&html.includes('16/16')&&html.includes('בינגו!')&&html.includes('9/16')&&html.includes('התחיל')&&html.includes('נשמר')&&html.includes('data-action="bingo-saved-open"'));
  assert.equal(html.split('<li>').length-1,3);assert.equal(html.split('בינגו!').length-1,1,'only the full board says בינגו!');
  assert.equal(savedListHtml({list:[],folded:false,esc,tabler}),'','hidden when there are none');
  assert(!savedListHtml({list,folded:true,esc,tabler}).includes('bingo-saved-row')&&savedListHtml({list,folded:true,esc,tabler}).includes('aria-expanded="false"'),'foldable');
  assert.equal(shortDate('2026-12-03T10:00:00Z'),'3.12');
  const target=list[1],spots=Object.fromEntries(BINGO_THEMES.zoo.spots.map(spot=>[spot.id,spot]));
  const view=savedBoardHtml({saved:target,theme:BINGO_THEMES.zoo,personName:'דנה כהן',spots,back:title=>`<div class="back">${title}</div>`,viewer:'',esc,tabler});
  assert(view.includes('לוח שמור')&&view.includes('לצפייה בלבד')&&view.includes('9/16 נמצאו'.replace('9/16','9/16'))||view.includes('9/16'),'frame 9');
  assert(view.includes('מחיקת הלוח והתמונות')&&view.includes('אי אפשר לשחזר')&&view.includes('לחיצה על תמונה מגדילה אותה')&&view.includes('דנה'));
  assert.equal(view.split('data-photo-path').length-1,9,'one photo per found cell');assert(!view.includes('data-action="bingo-replace"')&&!view.includes('capture'),'view only: no camera');
  assert(savedBoardHtml({saved:list[0],theme:BINGO_THEMES.zoo,personName:'דנה',spots,back:()=>'',viewer:'',esc,tabler}).includes('bingo-saved-badge'),'בינגו! on a full board');
  assert(!view.includes('bingo-saved-badge'));
  const removed=removeSavedBoard(game,'zoo','p1',target.id);
  assert.equal(removed.id,target.id);assert.equal(savedBoardsOf(game,'zoo','p1').length,2);assert.equal(removeSavedBoard(game,'zoo','p1','nope'),null);
  const deleteFn=app.slice(app.indexOf('async function deleteSavedBingoBoard'),app.indexOf('function hydrateBingoPhotos'));
  assert(deleteFn.includes('confirm(`למחוק את הלוח השמור')&&deleteFn.indexOf('confirm(')<deleteFn.indexOf('await deleteAttachment(entry.photoPath)')&&deleteFn.includes('removeSavedBoard(game,game.activeTheme,pid,saved.id)'),'asks first, deletes the photos, then the board');
  assert(deleteFn.includes('delete saved.found[spotId]')&&deleteFn.includes('מחיקת לוח דורשת חיבור לאינטרנט'),'part-way failures never orphan files; offline says so');
});
test('B4: photo paths -- a new board\'s photos live under its id, the current legacy board keeps its path, a retaken photo keeps its path',()=>{
  assert.deepEqual(bingoPhotoLocation('airport','p1','airport-17','bk1'),{sourceId:'bingo_airport_p1_bk1',filename:'airport-17.jpg'});
  assert.deepEqual(bingoPhotoLocation('airport','p1','airport-1'),{sourceId:'bingo_airport_p1',filename:'airport-1.jpg'},'unchanged without a board id');
  assert.equal(bingoStoragePath('t1','airport','p1','airport-17','bk1'),'trips/t1/sources/bingo_airport_p1_bk1/airport-17.jpg');
  assert.equal(bingoStoragePath('t1','airport','p1','airport-1'),'trips/t1/sources/bingo_airport_p1/airport-1.jpg');
  assert.deepEqual(plain(locationOfPath('trips/t1/sources/bingo_airport_p1_bk1/airport-17.jpg')),{sourceId:'bingo_airport_p1_bk1',filename:'airport-17.jpg'});assert.equal(locationOfPath('nonsense'),null);
  const game={};const first=ensureBoard(game,'airport','p1',seeded(1),NOW);fillBoard(first,1);saveAndDealNew(game,'airport','p1',seeded(2),later(1));
  const second=game.boards.airport.p1;assert.notEqual(bingoStoragePath('t','airport','p1','x',first.id),bingoStoragePath('t','airport','p1','x',second.id),'a second board never overwrites the first board\'s photos');
  const store=app.slice(app.indexOf('async function bingoStorePhoto'),app.indexOf('// Uploads the photos waiting'));
  assert(store.includes('existing?.photoPath||bingoStoragePath(state.trip.id,pending.theme,pending.pid,pending.spotId,board.id)'),'the path comes from the board id; a retake keeps its path');
  assert(app.includes('upload:({theme,participantId,spotId,photoPath,blob})=>{const location=locationOfPath(photoPath)||bingoPhotoLocation(theme,participantId,spotId)'),'an upload goes where the photo path says');
});
test('B4: a photo still pending when "לוח חדש" is pressed is uploaded from the saved board',async()=>{
  const game={};const board=ensureBoard(game,'airport','p1',seeded(1),NOW);
  const id=board.layout[0];board.found[id]={photoPath:bingoStoragePath('t','airport','p1',id,board.id),foundAt:'t',pending:true,v:1};
  saveAndDealNew(game,'airport','p1',seeded(2),later(1));
  const pending=pendingPhotos(game);assert.equal(pending.length,1);assert.equal(pending[0].boardId,board.id,'found on the saved board');
  const uploads=[];
  const result=await syncPendingPhotos({getGame:()=>game,getBlob:async()=>new Blob(['x']),upload:async item=>{uploads.push(item.photoPath)},online:()=>true,save:async()=>{}});
  assert.equal(result.uploaded,1);assert.equal(uploads.length,1);assert.equal(pendingPhotos(game).length,0);assert.equal(savedBoardsOf(game,'airport','p1')[0].found[id].pending,undefined,'cleared on the saved board');
});
test('B4: erasing a trip sweeps the photos of saved boards too; so does the account delete (the trips/ prefix)',()=>{
  const game={boards:{airport:{p1:{id:'a',layout:[],found:{x:photo('x')}}}},savedBoards:{airport:{p1:[{id:'b',found:{y:photo('y'),z:photo('z')}}]},zoo:{p2:[{id:'c',found:{w:photo('w')}}]}}};
  assert.deepEqual(gamePhotoPaths(game).sort(),['trips/t/sources/bingo_x/w.jpg','trips/t/sources/bingo_x/x.jpg','trips/t/sources/bingo_x/y.jpg','trips/t/sources/bingo_x/z.jpg']);
  assert.deepEqual(gamePhotoPaths({}),[]);
  assert(cloud.includes("import {gamePhotoPaths} from './bingo.js';")&&cloud.includes('for(const photoPath of gamePhotoPaths(document.data()))await deleteAttachment(photoPath)'),'deleteAllAttachments uses it');
  const account=read('../netlify/functions/admin-delete-account.mjs');
  assert(/trips\//.test(account)&&/prefix/i.test(account),'the account delete sweeps Storage by the trips/ prefix, which covers every board path (sources/bingo_...)');
  assert.equal(bingoStoragePath('t9','airport','p1','airport-17','bk1').startsWith('trips/t9/'),true,'every board path is under trips/{tripId}/');
});
test('B4: size -- caps on saved boards, and the Bingo document stays well under Firestore\'s 1 MB',()=>{
  assert.equal(SAVED_BOARDS_PER_PLACE,10);assert.equal(SAVED_BOARDS_TOTAL,120);
  // the cap is refused with a reason, never by silently deleting photos
  const game={};ensureBoard(game,'airport','p1',seeded(1),NOW);
  for(let i=0;i<SAVED_BOARDS_PER_PLACE;i+=1){fillBoard(game.boards.airport.p1,1);assert.equal(saveAndDealNew(game,'airport','p1',seeded(i+2),later(i)).ok,true)}
  fillBoard(game.boards.airport.p1,2);const before=plain(game.boards.airport.p1);
  const refused=saveAndDealNew(game,'airport','p1',seeded(99),later(50));
  assert.deepEqual(plain(refused),{ok:false,reason:'place'});assert.deepEqual(plain(game.boards.airport.p1),before,'nothing changed');assert.equal(savedBoardsOf(game,'airport','p1').length,10);
  assert.equal(canSaveBoard(game,'airport','p2').ok,true,'another participant still can');
  assert(app.includes("result.reason==='total'?'יש יותר מדי לוחות שמורים בטיול")&&app.includes('יש כבר ${SAVED_BOARDS_PER_PLACE} לוחות שמורים ${theme.inLabel} — מחקו לוח ישן ונסו שוב.'));
  // measure: the whole game document at the very caps, with long (real-length) participant ids and photo paths
  const tripId='trip-1796040261315-6547b3692626c9';
  const big={id:'game-airport-bingo',title:'בינגו לפי מקום',themes:structuredClone(BINGO_THEMES),boards:{},celebratedLines:{},savedBoards:{},dealtSpots:{},activeTheme:'airport'};
  let made=0;const people=Array.from({length:6},(_,i)=>`participant-179604026131${i}-6547b3692626c`);
  outer:for(const key of BINGO_THEME_KEYS)for(const pid of people)for(let n=0;n<SAVED_BOARDS_PER_PLACE;n+=1){
    if(made>=SAVED_BOARDS_TOTAL)break outer;
    const board=ensureBoard(big,key,pid,seeded(made+1),later(made));
    board.layout.forEach(id=>{board.found[id]={photoPath:bingoStoragePath(tripId,key,pid,id,board.id),foundAt:later(made).toISOString(),pending:false,v:1796040261315}});
    big.celebratedLines[key]=big.celebratedLines[key]||{};big.celebratedLines[key][pid]=['row-0','row-1','col-0','board'];
    if(saveAndDealNew(big,key,pid,seeded(made+500),later(made+1)).ok)made+=1;
  }
  assert.equal(totalSavedBoards(big),SAVED_BOARDS_TOTAL);
  for(const key of BINGO_THEME_KEYS)for(const pid of people)if(!big.boards[key]?.[pid])ensureBoard(big,key,pid,seeded(7),NOW);
  const bytes=Buffer.byteLength(JSON.stringify(big));
  console.log(`  Bingo document at the caps (${SAVED_BOARDS_TOTAL} saved boards, 6 participants, 9 places): ${(bytes/1024).toFixed(0)} KB; one full saved board = ${(Buffer.byteLength(JSON.stringify(savedBoardsOf(big,'airport',people[0])[0]))/1024).toFixed(1)} KB`);
  assert(bytes<700*1024,`the document at the caps is ${bytes} bytes: well under 1 MB`);
});
test('B: the Bingo screens are wired: the actions exist, the saved view is left on every way out, and the styles are there',()=>{
  for(const action of ['bingo-new','bingo-saved-toggle','bingo-saved-open','bingo-saved-close','bingo-saved-delete'])assert(app.includes(`action==='${action}'`),action);
  assert(app.includes("else if(action==='bingo-saved-close'){closeBingoViewer();bingoSavedViewing='';render()}"));
  assert(app.includes("import {savedBoardHtml,savedListHtml,shortDate} from './bingo-view.js';"));
  assert(app.includes('if(bingoSavedViewing){const savedBoard=findSavedBoard(game,game.activeTheme,selected,bingoSavedViewing);if(savedBoard)return bingoSavedView(game,theme,selected,savedBoard,spots);bingoSavedViewing=\'\'}'),'a saved board that is gone (deleted elsewhere, another participant) falls back to the board');
  assert(app.includes("if(bingoSavedViewing){if(findSavedBoard(game,game.activeTheme,pid,bingoSavedViewing)?.found?.[spotId])openBingoViewer(spotId);return}"),'a saved board\'s cells open the photo, never the camera');
  assert(app.includes('bingoViewer(game,saved,spots,pid,true)')&&app.includes('${readOnly?\'\':'),'the large photo of a saved board has no replace / erase');
  for(const selector of ['.bingo-tools','.bingo-saved-row','.bingo-saved-head','.bingo-saved-badge','.bingo-cell.unfound','.bingo-saved-delete'])assert(css.includes(selector),selector);
  assert(pkg.scripts.check.includes('node --check src/bingo-view.js'));
});

// ======================= סיפור בהמשכים =======================
const ids=['p1','p2','p3','p4'];
const people=[{id:'p1',name:'נועה כהן',active:true},{id:'p2',name:'יוסי',active:true},{id:'p3',name:'מיכל',active:true},{id:'p4',name:'איתי',active:true}];
const WORDS=Array.from({length:30},(_,index)=>`מילה${index+1}`);
const poolStory=(over={})=>setPool({...emptyStory(),...over},{words:WORDS,openings:['פעם אחת, בשוק הלילה…']},NOW);
const start=(story=poolStory(),who=people,seed=5)=>newStorySession({story,participants:who,random:seeded(seed),now:NOW});

test('S1: the pool -- words per turn 2/3/4/5 (default 3); no starting without enough words; the pool and the recent words keep their caps',()=>{
  assert.deepEqual([...WORDS_PER_TURN_CHOICES],[2,3,4,5]);assert.equal(DEFAULT_WORDS_PER_TURN,3);assert.equal(emptyStory().wordsPerTurn,3);
  assert.equal(clampWordsPerTurn(9),3);assert.equal(clampWordsPerTurn('4'),4);
  assert.equal(start(emptyStory()),null,'no pool, no story');
  assert.equal(start(poolStory(),[]),null,'nobody to play');
  const big=setPool(emptyStory(),{words:Array.from({length:200},(_,index)=>`w${index}`),openings:['א','ב','ג','ד','ה','ו']},NOW);
  assert.equal(big.pool.words.length,POOL_MAX_WORDS);assert.equal(big.pool.openings.length,POOL_MAX_OPENINGS);
  let remembered=emptyStory();for(let round=0;round<5;round+=1)remembered=rememberWords(remembered,Array.from({length:60},(_,index)=>`r${round}-${index}`));
  assert.equal(remembered.recentWords.length,RECENT_WORDS_CAP);assert.equal(remembered.recentWords.at(-1),'r4-59','the newest are kept');
  assert.equal(poolExamples(poolStory(),6).length,6);
});
test('S1: a new story draws the order at random, once; the same order repeats; a participant who left is skipped and one who joined plays at the end of the lap',()=>{
  const session=start();
  assert.deepEqual([...session.order].sort(),ids);assert(new Set([1,2,3,4,5,6,7,8].map(seed=>start(poolStory(),people,seed).order.join())).size>1,'the draw depends on the random source');
  // turns are chained: each turn's player is the next one after the previous turn's player (session.prev)
  const lapOf=(active,n,from={...session,prev:''})=>{let at=from,made=[];for(let turn=0;turn<n;turn++){const pid=playerFor(at,active);made.push(pid);at={...at,prev:pid}}return made};
  const lap=lapOf(ids,8);
  assert.deepEqual(lap.slice(0,4),session.order);assert.deepEqual(lap.slice(4),session.order,'the same order again');
  const without=ids.filter(id=>id!==session.order[1]);
  assert.deepEqual(lapOf(without,3),session.order.filter(id=>id!==session.order[1]));
  const joined=[...ids,'p5'];assert.deepEqual(lapOf(joined,5),[...session.order,'p5']);
  // QA round 3 (finding 1): a player removed in the middle of the game never makes the rotation skip or repeat anybody
  const [a,b,c]=session.order;const three=[a,b,c],mid=lapOf(three,4,{...session,order:three,prev:''});assert.deepEqual(mid,[a,b,c,a]);
  const after=playerFor({...session,order:three,prev:mid[3],turn:5},[a,c]);assert.equal(after,c,'after turn 4 (a) with b taken out, turn 5 is c, not a again');
  assert.equal(playerFor({...session,order:three,prev:b,turn:3},[a,c]),c,'the one who just played was removed: the next one after them plays');
  assert.equal(playerFor({...session,order:three,prev:a,turn:2},[a]),a,'a single player plays every turn');
  assert.equal(playerFor({...session,order:three,turn:5,prev:undefined},three),b,'a session saved before this change keeps the old count-by-turn rule');
  assert.equal(firstNameOf(session,'p1',people),'נועה');assert.equal(firstNameOf(session,'gone',[]),'');
});
test('S1: every turn deals the chosen number of words and no word comes back in the same game, not even a swapped-out one',()=>{
  for(const per of [2,3,4,5]){
    let story=poolStory({wordsPerTurn:per}),session=start(story);const seen=[];
    while(!session.needMore){assert.equal(session.current.words.length,per);seen.push(...session.current.words);session=confirmTicks(finishTurn(session),story,ids,seeded(3))}
    assert.equal(new Set(seen).size,seen.length,'no repeats');assert(seen.length>WORDS.length-per,'the whole pool is used before it runs out');
  }
  const story=poolStory(),session=start(story);
  const swapped=swapWord(session,story,0,seeded(2));
  assert.equal(swapped.current.swapUsed,true);assert.equal(swapped.current.words.length,3);assert.notEqual(swapped.current.words[0],session.current.words[0]);
  assert.deepEqual(swapped.current.words.slice(1),session.current.words.slice(1),'only the tapped word changes');
  assert(swapped.used.includes(session.current.words[0])&&swapped.used.includes(swapped.current.words[0]),'both words are used up');
  assert.equal(swapped.current.swapped.from,session.current.words[0]);assert.equal(canSwap(swapped,story),false,'once per turn');
  assert.equal(swapWord(swapped,story,1,seeded(4)),swapped,'a second swap does nothing');
  const next=confirmTicks(finishTurn(swapped),story,ids,seeded(3));assert.equal(next.current.swapUsed,false,'the swap is back on the next turn');
  assert.equal(canSwap(finishTurn(session),story),false,'no swap once the turn is finished');
});
test('S1: when fewer words are left than a turn needs the turn waits: "מילים חדשות" adds words, "להתחיל את המאגר מחדש" brings the same ones back',()=>{
  const story=poolStory({wordsPerTurn:5});let session=start(story);
  while(!session.needMore)session=confirmTicks(finishTurn(session),story,ids,seeded(8));
  assert.equal(session.phase,'turn');assert(needsMoreWords(session,story));assert.deepEqual(session.current.words,[]);
  const grown=addWordsToPool(story,{words:['חדשה1','חדשה2','חדשה3','חדשה4','חדשה5',WORDS[0]],openings:['רעיון חדש']},NOW);
  assert.equal(grown.pool.words.length,35,'the same word is not added twice');assert.equal(grown.pool.openings[0],'רעיון חדש');
  const again=dealAgain(session,grown,ids,seeded(1));assert.equal(again.needMore,false);assert.equal(again.current.words.length,5);assert.equal(again.turn,session.turn,'the same turn is dealt again');
  const restarted=dealAgain(restartPool(session),story,ids,seeded(1));assert.equal(restarted.needMore,false);assert.equal(restarted.current.words.length,5);assert.equal(restarted.total,session.total,'the family count is kept');
});
test('S2: a turn -- write or dictate, "סיימתי", tick what really went in, the words join ONE family count; the phone passes on; no timer and no per-player points',()=>{
  const story=poolStory();let session=start(story);
  assert.equal(session.turn,1);assert.equal(turnLabel(session),'פותחים את הסיפור · תור 1');
  session=setTurnText(session,'פעם היה פיל');assert.equal(session.current.text,'פעם היה פיל');
  assert.equal(setTurnText(session,'x'.repeat(900)).current.text.length,TURN_TEXT_MAX);
  const first=session.current.pid;session=finishTurn(session);assert.equal(session.phase,'tick');
  assert.equal(toggleTick(session,9),session,'a tick that is not a word is ignored');
  session=toggleTick(toggleTick(session,0),2);assert.equal(tickedCount(session),2);
  session=toggleTick(session,2);assert.equal(tickedCount(session),1,'a tick can be taken back');session=toggleTick(session,2);
  const nextPlayer=playerFor({...session,turn:2,prev:first},ids);
  const after=confirmTicks(session,story,ids,seeded(6));
  assert.equal(after.total,2);assert.equal(after.dealt,3);assert.equal(after.turn,2);assert.equal(after.turnsDone,1);assert.equal(after.phase,'turn');
  assert.equal(after.current.pid,nextPlayer);assert.notEqual(after.current.pid,first);assert.equal(after.current.text,'');assert.deepEqual(after.parts,[{turn:1,pid:first,text:'פעם היה פיל'}]);
  assert.equal(familyCount(after),2);assert.equal(turnLabel(after),'תור 2');assert.deepEqual(storySoFar(after),['פעם היה פיל']);
  const silent=confirmTicks(finishTurn(after),story,ids,seeded(6));assert.equal(silent.parts.length,1,'a turn told only aloud adds no text');assert.equal(silent.total,2);
  const keys=JSON.stringify(Object.keys(after));assert(!/score|timer|seconds|points/i.test(keys),'one family count only: '+keys);
  assert.equal(confirmTicks(after,story,ids),after,'ticking applies only to a finished turn');
});
test('S3: the end -- the total out of what was dealt, who played, the written parts only, saved automatically (newest first, capped), titled and deleted by the family',()=>{
  const story=poolStory();let session=start(story);
  session=setTurnText(session,'חלק ראשון');session=confirmTicks(toggleTick(finishTurn(session),0),story,ids,seeded(2));
  session=confirmTicks(finishTurn(session),story,ids,seeded(2));
  session=setTurnText(session,'חלק שלישי באמצע');
  const saved=finishedStory(session,{title:'  הפיל שאיבד את הדרכון  ',now:NOW});
  assert.equal(saved.id,session.id);assert.equal(saved.title,'הפיל שאיבד את הדרכון');assert.equal(saved.total,1);assert.equal(saved.dealt,6,'two turns of three; the open turn is not counted');assert.equal(saved.turns,2);
  assert.deepEqual(saved.parts,['חלק ראשון','חלק שלישי באמצע'],'the text of the turn in progress is kept, silent turns add nothing');
  assert.deepEqual(saved.playerNames.slice().sort(),['איתי','יוסי','מיכל','נועה כהן'].sort());
  assert.equal(storyText(saved),'חלק ראשון\n\nחלק שלישי באמצע');assert.equal(shareText(saved),'הפיל שאיבד את הדרכון\n\nחלק ראשון\n\nחלק שלישי באמצע');
  assert.equal(storyTitle({title:''}),'סיפור בלי שם');assert.equal(hasWrittenText({parts:[]}),false);
  const kept=saveStory(rememberWords(story,session.used),saved);assert.equal(kept.session,null);assert.equal(kept.stories[0].id,saved.id);assert(kept.recentWords.length>0);
  assert.equal(saveStory(kept,{...saved,title:'שם אחר'}).stories.length,1,'the same story is replaced, not added twice');
  let many=kept;for(let index=0;index<40;index+=1)many=saveStory(many,{...saved,id:`s${index}`,title:`סיפור ${index}`});
  assert.equal(many.stories.length,STORIES_CAP);assert.equal(many.stories[0].id,'s39','newest first');assert(!many.stories.some(entry=>entry.id===saved.id),'the oldest went first');
  assert.equal(renameStory(many,'s39','חדש').stories[0].title,'חדש');assert.equal(deleteStory(many,'s39').stories.length,STORIES_CAP-1);
  const longText=finishedStory({...session,parts:[{text:'ט'.repeat(TURN_TEXT_MAX)},...Array.from({length:30},()=>({text:'ט'.repeat(TURN_TEXT_MAX)}))],current:{...session.current,text:''}});
  assert(longText.parts.join('').length<=STORY_TEXT_MAX,'one story keeps at most '+STORY_TEXT_MAX+' characters');
  assert.equal(storyLine({...saved,date:'2026-12-04T10:00:00Z'},'4.12'),'4.12 · 4 משתתפים · מילה אחת נכנסה','one word is "מילה אחת נכנסה", never "1 מילים"');
  assert.equal(storyLine({...saved,total:22,date:'2026-12-04T10:00:00Z'},'4.12'),'4.12 · 4 משתתפים · 22 מילים נכנסו');assert.equal(wordsCount(1),'מילה אחת');assert.equal(wordsCount(0),'0 מילים');assert.equal(wordsCount(2),'2 מילים');assert.equal(wordsIn(1),'מילה אחת נכנסה');assert.equal(wordsIn(3),'3 מילים נכנסו');
  assert.equal(storyLine({...saved,parts:[],date:'x'},'2.12'),'2.12 · 4 משתתפים · בלי טקסט כתוב');
  assert.equal(inProgress({session:{}}),true);assert.equal(abandonSession(story).session,null);
});
test('S3: whatever is saved is cleaned on every load -- a damaged story never breaks the page; the document with the caps stays well under 1 MB',()=>{
  assert.deepEqual(plain(normalizeStoryData(null)),plain(emptyStory()));assert.deepEqual(plain(normalizeStoryData('x')),plain(emptyStory()));
  const broken=normalizeStoryData({wordsPerTurn:7,pool:{words:['א',' ','א','ב',5,null],openings:'no'},recentWords:'no',stories:[null,{id:''},{id:'ok',title:'t',parts:['א',' '],playerNames:['x']},'z'],session:{order:[],current:{}}});
  assert.equal(broken.wordsPerTurn,3);assert.deepEqual(broken.pool.words,['א','ב','5']);assert.deepEqual(broken.pool.openings,[]);assert.deepEqual(broken.recentWords,[]);
  assert.equal(broken.stories.length,1);assert.deepEqual(broken.stories[0].parts,['א']);assert.equal(broken.session,null,'a session without players is dropped');
  const live=start();const again=normalizeStoryData({...emptyStory(),pool:poolStory().pool,session:live});assert.deepEqual(plain(again.session),plain(live),'a good session survives the round trip');
  const full={...poolStory({recentWords:Array.from({length:RECENT_WORDS_CAP},(_,index)=>`מילה אחרונה ${index}`)}),stories:Array.from({length:STORIES_CAP},(_,index)=>({id:`s${index}`,title:'ש'.repeat(TITLE_MAX),date:NOW.toISOString(),playerNames:['נועה','יוסי','מיכל','איתי'],total:30,dealt:60,turns:20,parts:['ט'.repeat(STORY_TEXT_MAX)]})),session:{...live,used:WORDS,parts:Array.from({length:40},(_,index)=>({turn:index+1,pid:'p1',text:'ט'.repeat(TURN_TEXT_MAX)}))}};
  const bytes=Buffer.byteLength(JSON.stringify(plain({...normalizeStoryData(full)})));
  console.log(`  Story data at the caps (30 stories of 5000 characters, a game in progress, 120 recent words): ${(bytes/1024).toFixed(0)} KB (Hebrew counts two bytes a letter)`);
  assert(bytes<700*1024,`the story data at the caps is ${bytes} bytes: well under 1 MB`);
});
test('S4: the server kind -- one call, the shared 10 a day, no 21 שאלות allowance, refused without a destination BEFORE any quota is spent, no instruction followed from trip text',async()=>{
  const calls=[],quota=[];
  const body={tripId:'t1',destinations:['תאילנד'],items:[{title:'מקלט פילים',location:'צ׳יאנג מאי'},{title:'',location:'x'}],recent:['מזוודה']};
  const model=async text=>{calls.push(text);return {words:[...WORDS,'מזוודה','  ',WORDS[0],'משפט של חמש מילים ויותר מדי'],openings:['פעם אחת','פעם אחת','עוד פתיחה','','ועוד','ועוד אחת','שישית']}};
  const result=await runStoryWords({body,callModel:model,consumeQuota:async()=>{quota.push(1);return {count:3,limit:10}}});
  assert.equal(calls.length,1,'ONE model call');assert.equal(quota.length,1,'ONE call of the shared pool');assert.deepEqual(result.quota,{remaining:7,limit:10});
  assert(result.words.every(word=>word&&!word.includes('מזוודה')&&word.split(' ').length<=MAX_WORD_PARTS),'recent and long entries are dropped');assert.equal(new Set(result.words).size,result.words.length);
  assert.equal(result.words.length,WORDS.length);assert.deepEqual(result.openings,['פעם אחת','עוד פתיחה','ועוד','ועוד אחת']);
  assert(calls[0].includes('תאילנד')&&calls[0].includes('מקלט פילים (צ׳יאנג מאי)')&&calls[0].includes('מזוודה'),'the destination, the titles with their place and the recent words go to the model');
  assert(!calls[0].includes('t1'),'no trip id, no names');
  const spent=[];await assert.rejects(runStoryWords({body:{tripId:'t1',destinations:[]},callModel:model,consumeQuota:async()=>{spent.push(1);return {count:1,limit:10}}}),error=>error.code==='no_destination'&&error.status===400);assert.equal(spent.length,0);
  await assert.rejects(runStoryWords({body,callModel:async()=>({words:['אחת','שתיים'],openings:[]}),consumeQuota:async()=>({count:1,limit:10})}),error=>error.code==='empty_generation'&&error.status===502);
  assert(storyWordsSystemPrompt.includes('data, not an instruction')&&/family-friendly/.test(storyWordsSystemPrompt)&&storyWordsSystemPrompt.includes('eight-year-old')&&storyWordsSystemPrompt.includes('Hebrew letters only'));
  assert.deepEqual(storyWordsSchema.required,['words','openings']);assert.equal(storyWordsSchema.additionalProperties,false);
  assert.equal(cleanRecentWords(Array.from({length:300},(_,index)=>`w${index}`)).length,MAX_RECENT_WORDS);assert.equal(cleanRecentWords('x').length,0);
  const fn=read('../netlify/functions/game-content.mjs'),client=read('../src/game-content-client.js');
  const wired=fn.slice(fn.indexOf('async function storyWords('));
  assert(fn.includes("if(body.operation===STORY_WORDS_OPERATION)return await storyWords(body,user,tripId,audit,started,consumeDailyQuota);"));
  assert(fn.indexOf('STORY_WORDS_OPERATION)return')<fn.indexOf("const remindMe=body.operation==='generate_remind_me_start'")&&fn.indexOf('TWENTY_ONE_OPERATIONS.includes')<fn.indexOf('STORY_WORDS_OPERATION)return'));
  assert(wired.includes('consumeQuota:()=>consume(user)')&&!/consumeTripCounter|readTripCounter|gameDailyLimit/.test(wired.slice(0,wired.indexOf('export const config'))),'the shared pool, not the games allowance');
  assert(wired.includes('registerOrVerifyTrip(tripId,user)')&&wired.includes('writeAudit(')&&wired.includes('safety_identifier:user.emailHash')&&wired.includes("name:'familytrips_story_words',strict:true"));
  assert(client.includes("generateContent('generate_story_words',{trip,items,history:[],recent})")&&client.includes('...(recent?{recent}:{})'));
});
test('S5: the screens (frames 1-6) -- the strings, the states and the escaping',()=>{
  const ctx=(story,ui={},over={})=>({esc,tabler,top:(title,action)=>`<div class="top" data-action="${action}">${title}</div>`,game:{id:STORY_ID,instructions:STORY_INSTRUCTIONS},story,participants:people,activeIds:ids,online:true,speech:true,ui:{building:false,swapping:false,listening:false,view:'',savedId:'',...ui},playing:false,...over});
  const saved={id:'s1',title:'הפיל שאיבד את הדרכון',date:'2026-12-04T10:00:00Z',playerNames:['נועה','יוסי','מיכל','איתי'],total:22,dealt:36,turns:12,parts:['פעם אחת, בשוק הלילה.','נסענו בטוק טוק.']};
  const silent={...saved,id:'s2',title:'',date:'2026-12-02T10:00:00Z',playerNames:['נועה','יוסי','מיכל'],parts:[]};
  // frame 1
  const page=storyScreen(ctx({...poolStory(),stories:[saved,silent]},{savedOpen:true}));
  const folded=storyScreen(ctx({...poolStory(),stories:[saved,silent]}));
  for(const text of ['סיפור בהמשכים','מספרים סיפור יחד, כל אחד בתורו. בכל תור האפליקציה נותנת מילים מהטיול שצריך להכניס לסיפור.','כמה מילים בכל תור?','מאגר המילים של הטיול','30 מילים','מהיעד, מהמלונות ומהפעילויות.','עובד גם בלי חיבור.','משתתפים','4 מתוך 4 משתתפים','נועה, יוסי, מיכל, איתי. הסדר נקבע בהגרלה.','סיפורים קודמים','הפיל שאיבד את הדרכון','4.12 · 4 משתתפים · 22 מילים נכנסו','סיפור בלי שם','2.12 · 3 משתתפים · בלי טקסט כתוב','מתחילים סיפור'])assert(page.includes(text),text);
  assert(/נבנה (היום|ב־\d+\.\d+)/.test(page),'when the pool was built (today, or the date)');
  assert.equal((page.match(/data-action="st-words"/g)||[]).length,4);assert(page.includes('class="st-num on" type="button" data-action="st-words" data-n="3"'),'3 is the default');
  assert(page.includes('<div class="top" data-action="">'),'frame 1: the back arrow is the route to the games list');
  assert(page.includes('סיפורים קודמים (2)'),'the list says how many stories there are');
  // PO: who takes part is chosen as in the other games -- the row opens the shared "מי משחק?" screen and shows the choice
  assert(page.includes('data-action="game-setup-open" data-id="game-road-story"'),'a row opens the participants screen');
  const two=storyScreen(ctx({...poolStory(),stories:[]},{},{activeIds:ids.slice(0,2)}));
  assert(two.includes('2 מתוך 4 משתתפים')&&two.includes(people[0].name.split(' ')[0]+', '+people[1].name.split(' ')[0]+'. הסדר נקבע בהגרלה.')&&!two.includes(people[3].name.split(' ')[0]+'. הסדר'),'only the chosen players are listed');
  // QA round 2 (PO): the list is folded by default, and opens and closes from its heading
  assert(folded.includes('סיפורים קודמים (2)')&&folded.includes('data-action="st-saved-toggle" aria-expanded="false"')&&!folded.includes('st-saved-row'),'folded by default: the heading and the count, no rows');
  assert(page.includes('data-action="st-saved-toggle" aria-expanded="true"')&&(page.match(/st-saved-row/g)||[]).length===2,'unfolded: the rows');
  assert(!storyScreen(ctx(poolStory())).includes('st-saved-toggle'),'nothing to fold when there are no stories');
  assert(app.includes("else if(action==='st-saved-toggle'){stUi.savedOpen=!stUi.savedOpen;stRender()}")&&app.includes('savedOpen:false};'),'wired, folded at the start');
  const noStories=storyScreen(ctx(poolStory()));assert(noStories.includes('סיפורים קודמים')&&noStories.includes('עוד אין סיפורים שמורים. סיפור שמסיימים נשמר כאן.')&&!noStories.includes('st-saved-row'),'QA round 1: the saved-stories section is always on the game page, an empty one says where stories go');
  assert(!page.includes('st-resume'),'no game in progress, no resume card');
  assert(storyScreen(ctx({...poolStory(),session:start()})).includes('יש סיפור באמצע')&&storyScreen(ctx({...poolStory(),session:start()})).includes('data-action="st-resume"'));
  const offline=storyScreen(ctx(emptyStory(),{},{online:false}));assert(offline.includes('צריך חיבור כדי לבנות מילים')&&/data-action="st-start" disabled/.test(offline),'no pool and no connection: it says why and cannot start');
  assert(!/data-action="st-start" disabled/.test(storyScreen(ctx(poolStory(),{},{online:false}))),'a saved pool starts offline');
  assert(storyScreen(ctx(emptyStory(),{building:true})).includes('בונים מילים לטיול…'));
  // frames 2 and 4
  const story=poolStory(),session=start(story);
  const turn=storyScreen(ctx({...story,session},{},{playing:true}));
  for(const text of ['התור של','פותחים את הסיפור · תור 1','רעיון לפתיחה (לא חובה)','פעם אחת, בשוק הלילה…','המילים שלך לתור הזה','החלפת מילה','(פעם אחת בתור)','לכתוב או להקליט משפט או שניים','(לא חובה)','מה שנכתב נשמר כחלק מהסיפור. אפשר גם רק לספר בקול.','סיימתי — לתור הבא','מילים שנכנסו לסיפור: 0','סיום הסיפור'])assert(turn.includes(text),text);
  for(const word of session.current.words)assert(turn.includes(`>${word}</span>`),word);
  assert(turn.includes('data-action="st-mic"')&&!storyScreen(ctx({...story,session},{},{playing:true,speech:false})).includes('data-action="st-mic"'),'the microphone only where the browser can listen');
  assert(!/timer|שניות|seconds/i.test(turn),'no timer');
  assert(storyScreen(ctx({...story,session},{swapping:true},{playing:true})).includes('data-action="st-swap" data-i="0"'),'swapping: the words become buttons');
  const later=confirmTicks(finishTurn(setTurnText(swapWord(setTurnText(session,'ברכבת הלילה'),story,1,seeded(9)),'ברכבת הלילה')),story,ids,seeded(4));
  const swapped=swapWord(later,story,0,seeded(9));
  const middle=storyScreen(ctx({...story,session:swapped},{listening:true},{playing:true}));
  assert(middle.includes('הסיפור עד עכשיו')&&middle.includes('ברכבת הלילה')&&middle.includes('ההחלפה של התור הזה נוצלה.')&&middle.includes('מקליטים… דברו, הטקסט יופיע בתיבה')&&middle.includes('יחד עד עכשיו: 0 מילים')&&!middle.includes('data-action="st-swap-toggle"'),'frame 4');
  assert(!middle.includes('רעיון לפתיחה'),'the opening idea is only for the first turn');
  const out=storyScreen(ctx({...story,session:{...later,needMore:true,current:{...later.current,words:[]}}},{},{playing:true}));
  assert(out.includes('נגמרו המילים במאגר')&&out.includes('data-action="st-more-words"')&&out.includes('data-action="st-restart-pool"')&&out.includes('מילים חדשות')&&out.includes('להתחיל את המאגר מחדש'));
  assert(storyScreen(ctx({...story,session:{...later,needMore:true,current:{...later.current,words:[]}}},{},{playing:true,online:false})).includes('data-action="st-more-words" disabled'),'new words need a connection');
  // frame 3
  const tick=storyScreen(ctx({...story,session:toggleTick(finishTurn(session),0)},{},{playing:true}));
  for(const text of ['סמנו את המילים שנכנסו','כולם מחליטים יחד: אילו מילים','+1','מילה נכנסה לסיפור','העבירו את הטלפון ל','יחד עד עכשיו: מילה אחת'])assert(tick.includes(text),text);
  assert.equal((tick.match(/data-action="st-tick"/g)||[]).length,3);assert(tick.includes('aria-pressed="true"')&&tick.includes('data-action="st-confirm"'));
  // frame 5
  const end=storyScreen(ctx({...poolStory(),stories:[saved]},{view:'end',savedId:'s1'}));
  for(const text of ['סוף הסיפור','12 תורות · 4 משתתפים','כל הכבוד, כולם!','22','מילים','נכנסו לסיפור, מתוך 36 שקיבלתם','שם לסיפור','פעם אחת, בשוק הלילה.','הסיפור נשמר ב“סיפורים קודמים”.','שיתוף','העתקה','סיפור חדש'])assert(end.includes(text),text);
  assert(!/winner|ניצח(ת|ון)|נקודות/.test(end.replace('כל הכבוד','')),'no winner and no points');
  assert(storyScreen(ctx({...poolStory(),stories:[{...saved,turns:1}]},{view:'end',savedId:'s1'})).includes('תור 1 · 4 משתתפים'),'one turn is "תור 1", not "1 תורות"');
  assert(end.includes('value="הפיל שאיבד את הדרכון"')&&end.includes('data-st-input="title"'));
  // frame 6
  const view=storyScreen(ctx({...poolStory(),stories:[saved,silent]},{view:'saved',savedId:'s1'}));
  for(const text of ['הפיל שאיבד את הדרכון','סיפורים קודמים · 4.12','22','מילים נכנסו','נועה · יוסי · מיכל · איתי','פעם אחת, בשוק הלילה.','רק מה שנכתב או הוקלט נשמר. תורות שסופרו רק בקול לא מופיעים כאן.','שיתוף','העתקה','מחיקת הסיפור'])assert(view.includes(text),text);
  assert(storyScreen(ctx({...poolStory(),stories:[saved,silent]},{view:'saved',savedId:'s2'})).includes('בלי טקסט כתוב'));
  assert(!view.includes('data-st-input'),'a saved story is text only');
  assert(storyScreen(ctx({...poolStory(),stories:[]},{view:'saved',savedId:'gone'})).includes('מתחילים סיפור'),'a story that was deleted falls back to the game page');
  {
  // QA round 2, finding 1: the title of a saved story can be added or changed
  const both={...poolStory(),stories:[saved,silent]};
  const unnamed=storyScreen(ctx(both,{view:'saved',savedId:'s2'}));
  assert(unnamed.includes('data-action="st-title-edit"')&&unnamed.includes('aria-label="עריכת שם הסיפור"')&&!unnamed.includes('data-st-input'),'a pencil beside the title, no field yet');
  assert(unnamed.includes('סיפור בלי שם'),'an untitled story can be named');
  const editing=storyScreen(ctx(both,{view:'saved',savedId:'s1',editTitle:true}));
  assert(editing.includes('data-st-input="title"')&&editing.includes('value="הפיל שאיבד את הדרכון"')&&editing.includes('data-action="st-title-done"')&&editing.includes('maxlength="60"'));
  assert(!editing.includes('data-action="st-title-edit"'));
  assert.equal(renameStory(both,'s2','  הפיל  ').stories[1].title,'הפיל','renaming goes through the existing rule');
  }
  // escaping: what people typed never becomes markup
  const nasty={...saved,title:'<img src=x onerror=alert(1)>',parts:['<script>alert(2)</script>']};
  const html=storyScreen(ctx({...poolStory(),stories:[nasty]},{view:'saved',savedId:'s1'}))+storyScreen(ctx({...poolStory(),stories:[nasty]}))+storyScreen(ctx({...story,session:setTurnText(session,'<b>x</b>')},{},{playing:true}));
  assert(!/<img src=x|<script>alert|<b>x<\/b>/.test(html),'escaped');
});
test('S6: סיפור בהמשכים is a built-in interactive game; older records are completed, a family\'s own rule text and favourite survive; the record is cleaned on every load',()=>{
  const built=BUILTIN_GAMES.find(game=>game.id===STORY_ID);assert.equal(built.interactive,true);assert.equal(built.instructions,STORY_INSTRUCTIONS);assert.deepEqual(plain(built.story),plain(emptyStory()));assert.equal(built.title,'סיפור בהמשכים');
  const old={games:[{id:STORY_ID,title:'סיפור בהמשכים',instructions:'כל אחד מוסיף משפט אחד. אסור לבטל פרט שכבר נאמר.',favorite:true}],trip:{id:'t'},items:[]};
  normalizeOperationalState(old);const record=old.games.find(game=>game.id===STORY_ID);
  assert.equal(record.interactive,true);assert.equal(record.instructions,STORY_INSTRUCTIONS);assert.equal(record.favorite,true);assert.deepEqual(plain(record.story),plain(emptyStory()));
  const own={games:[{id:STORY_ID,title:'סיפור בהמשכים',instructions:'הכללים שלנו',story:{wordsPerTurn:4,pool:{words:['א','ב'],openings:[]},stories:[{id:'x',parts:['שלום']}]}}],trip:{id:'t'},items:[]};
  normalizeOperationalState(own);const kept=own.games.find(game=>game.id===STORY_ID);assert.equal(kept.instructions,'הכללים שלנו');assert.equal(kept.story.wordsPerTurn,4);assert.deepEqual(kept.story.pool.words,['א','ב']);assert.equal(kept.story.stories[0].parts[0],'שלום');
  normalizeOperationalState(own);assert.deepEqual(plain(own.games.find(game=>game.id===STORY_ID).story),plain(kept.story),'idempotent');
  assert.equal(BUILTIN_GAMES.filter(game=>game.id===STORY_ID).length,1,'no second copy');
});
test('S7: the story is wired into the app -- the game page, every action, the pool call, the sharing and the microphone',()=>{
  assert(app.includes("if(game.id===STORY_ID)return storyView(game);"));
  assert(app.includes("else if(action.startsWith('st-'))await stAction(action,button);"));
  for(const action of ['st-leave','st-resume','st-words','st-start','st-new','st-swap-toggle','st-swap','st-mic','st-done','st-tick','st-confirm','st-more-words','st-restart-pool','st-end','st-open','st-back','st-share','st-copy','st-delete'])assert(app.includes(`action==='${action}'`),action);
  for(const action of ['st-leave','st-back'])assert(read('../src/story-view.js').includes(`'${action}'`));
  assert(read('../src/story-view.js').includes("top(`${tabler('book')} ${GAME_TITLE}`,'')}<p class=\"game-description\">"),'the game page back arrow goes to the games list (a route), not to an action that only redraws the same page');
  const glue=app.slice(app.indexOf('// ---- Beta 0.9.7: סיפור בהמשכים.'),app.indexOf('// Beta 0.9.2: Bingo ('));
  assert(glue.includes("generateStoryWords({trip:state.trip,items:state.items,recent})"),'the pool is built from the trip and the recent words');
  assert(glue.includes("צריך חיבור כדי לבנות מילים")&&glue.includes('if(story.pool.words.length<story.wordsPerTurn){'),'a call only when the pool is missing or too small');
  assert(glue.includes("confirm('יש סיפור באמצע. להתחיל סיפור חדש? הסיפור שבאמצע לא יישמר.')"),'abandoning a game asks first');
  assert(glue.includes('rememberWords(abandonSession(story),story.session.used)')&&glue.includes('saveStory(rememberWords(story,session.used),saved)'),'dealt words are remembered for the next build');
  assert(glue.includes('recognition.lang=SPEECH_LANG')&&glue.includes('speechSupported(window)')&&glue.includes("before?`${before} ${said}`:said"),'the same speech helper as 21 שאלות; the result fills the box');
  assert(glue.includes('navigator.share')&&glue.includes('navigator.clipboard.writeText'),'share with a copy fallback');
  assert(glue.includes('function stRender(to){const y=to===undefined?scrollY:to;render();scrollTo(0,y)}')&&glue.includes('game.story=story;stRender(top?0:undefined);save();'),'QA round 1: ticking a word keeps the reader where they were (no jump), only the actions that change screen go to the top; the screen is drawn BEFORE save() so the pending-sync strip does not push it down');
  assert(glue.includes("confirm('למחוק את הסיפור? אי אפשר לשחזר אותו.')"));
  assert(glue.includes("fireWinner({name:wordsCount(saved.total),caption:'כל הכבוד, כולם!',big:true,times:WINNER_REPEATS})"),'the shared celebration, no winner');
  assert(glue.includes("addEventListener('change',event=>{if(event.target.closest?.('[data-st-input]'))save()})"),'the typed text is saved when the field loses focus');
  for(const selector of ['.st-chip','.st-num','.st-tick','.st-celebrate','.st-saved-row','.st-swapbtn','.st-text','.st-pool'])assert(css.includes(selector),selector);
  for(const file of ['src/story.js','src/story-view.js','netlify/functions/_shared/story-words.mjs'])assert(pkg.scripts.check.includes(`node --check ${file}`),file);
  assert(!/Math\.random\(\)/.test(read('../src/story.js').replace(/random=Math\.random/g,'')),'every draw goes through an injectable random');
});

test('S8: saving is silent online -- no "waiting to sync" strip, so a tick, check or toggle anywhere never moves the screen; only being offline is announced',()=>{
  const body=app.slice(app.indexOf('function syncBanner(){'),app.indexOf('function render(){',app.indexOf('function syncBanner(){')));
  assert(body.includes("if(navigator.onLine)return '';"),'online: nothing is shown, whatever is pending');
  assert(body.includes('syncStripText({online:false,pending:pendingSyncCount})')&&body.includes('<div class="offline" role="status">'),'offline: the strip, with how many changes wait');
  assert(!css.includes('.offline.pending'),'no floating variant left');
});

test('S9 (QA round 2, finding 1): the title editor is wired -- a pencil opens the field, "שמירה" closes and saves, and every other way out closes it',()=>{
  assert(app.includes("else if(action==='st-title-edit'){stUi.editTitle=true;")&&app.includes("else if(action==='st-title-done'){stUi.editTitle=false;save();"),'wired');
  assert(app.includes("editTitle:false})}")&&app.includes("savedId:button.dataset.id||'',editTitle:false"),'the field closes when the screen changes');
});

test('S9b (PO): the players of the story are the ones picked for the game -- the shared setup screen, minimum one, none picked = everybody active',()=>{
  assert(app.includes('const stActiveIds=()=>gamePlayers(state.participants,stGame()?.playerIds).map(person=>person.id);'),'every deal uses the picked players');
  assert(app.includes('game.id===STORY_ID?`${picked} משתתפים — כל אחד בתורו, הסדר נקבע בהגרלה`'),'the setup screen says what it is for');
  assert(app.includes('newStorySession({story,participants:state.participants.filter(person=>chosen.includes(person.id))})'),'a new story draws its order from the picked players only');
  const some=newStorySession({story:poolStory(),participants:people.slice(0,2),random:seeded(3),now:NOW});assert.deepEqual(some.order.slice().sort(),people.slice(0,2).map(person=>person.id).sort(),'two players picked: two in the order');
  assert(app.includes("if(game.id===STORY_ID){const current=stData(game),waiting=current.session;if(waiting&&waiting.phase==='turn'&&!waiting.current?.text&&!stActiveIds().includes(waiting.current?.pid))game.story=({...current,session:dealAgain(waiting,current,stActiveIds())})}"),'a waiting turn of a player who was taken out goes to the next player');
  {const st=poolStory(),first=start(st),waiting=first.current.pid,rest=ids.filter(id=>id!==waiting),moved=dealAgain({...first,prev:'',current:{...first.current}},st,rest);assert.notEqual(moved.current.pid,waiting);assert(rest.includes(moved.current.pid),'handed on to somebody still playing');}
  assert(app.includes("const gameSetupMin=game=>game.id===PANTOMIME_ID?2:game.id===GUESS_MOMENTS_ID?MIN_PLAYERS:game.id===IMPOSTER_ID?IMPOSTER_MIN_PLAYERS:1;"),'one player is enough, as before');
});

test('S10 (QA round 3): "יחד עד עכשיו" says "מילה אחת" on the turn screen too; the page keeps its height after a tick (shopping list jitter)',()=>{
  const view=fs.readFileSync(new URL('../src/story-view.js',import.meta.url),'utf8');
  assert(!/\$\{familyCount\(session\)\} מילים/.test(view),'no raw "N מילים" left on the turn screen');
  const next=finishTurn(confirmTicks(toggleTick(finishTurn(start()),0),poolStory(),ids));assert(next);
  assert(app.includes("function keepPageHeight(){")&&app.includes("heldPage!==")&&app.includes("removeProperty('min-height')"),'the height is held and let go when the screen changes');
  for(const toggle of ["item.purchased=event.target.checked;keepPageHeight();save();render()","item.done=event.target.checked;keepPageHeight();save();render()","task.done=event.target.checked;keepPageHeight();save();render()"])assert(app.includes(toggle),toggle);
});

test('S11 (QA round 4): the celebration popup at the end of a story says "מילה אחת" for one word, not "1 מילים"',()=>{
  assert(app.includes("fireWinner({name:wordsCount(saved.total),caption:'כל הכבוד, כולם!'"),'the popup uses the singular rule');
  assert(!app.includes('${saved.total} מילים'),'no raw count with "מילים" left in the app');
  assert.equal(wordsCount(1),'מילה אחת');assert.equal(wordsCount(22),'22 מילים');
});

test('the version stays 0.9.7-compatible and the suite is registered',()=>{
  assert.match(pkg.version,/^(0\.9\.[789]|1\.([012345]|4\.[12]|5\.1))$/);assert(pkg.scripts.test.includes('node tests/beta-0-9-7.mjs'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.7 tests passed (${tests.length}).`);
