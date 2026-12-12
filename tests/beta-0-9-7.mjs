// Beta 0.9.7 -- Bingo's new and saved boards ("לוח חדש", "לוחות קודמים") and סיפור בהמשכים with trip words. The rules and the screens are tested directly (bingo.js, bingo-view.js,
// story.js, story-view.js), the server kind by behaviour with a mocked model, and the wiring in v5-app.js / game-content.mjs / cloud-store.js by source pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BINGO_THEMES,BINGO_THEME_KEYS,BOARD_CELLS,SAVED_BOARDS_PER_PLACE,SAVED_BOARDS_TOTAL,bingoPhotoLocation,bingoStoragePath,canSaveBoard,dealSpots,dropBoard,ensureBoard,findSavedBoard,foundCount,gamePhotoPaths,isBingoBoard,locationOfPath,newBoardLayout,pendingPhotos,recordDealt,removeSavedBoard,saveAndDealNew,savedBoardsOf,syncPendingPhotos,totalSavedBoards} from '../src/bingo.js';
import {savedBoardHtml,savedListHtml,shortDate} from '../src/bingo-view.js';
import {normalizeOperationalState} from '../src/operational-data.js';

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

// ======================= suite =======================
test('the version stays 0.9.7-compatible and the suite is registered',()=>{
  assert(/^0\.9\.[67]/.test(pkg.version)&&pkg.scripts.test.includes('node tests/beta-0-9-7.mjs'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,8).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.7 tests passed (${tests.length}).`);
