// Release 1.4 -- האתגר היומי (the Daily Challenge): docs/versions/V7/1.4/ and _planning_assistant_handoff/1_4_kickoff_2026-12-20/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {HOME_SAFETY,AIRPORT_SAFETY,VENUE_FALLBACKS,venueSystemPrompt,venueInstruction,buildChallengeContext,BASE_SAFETY,FALLBACKS,KID_TYPES,TASTE_SAFETY,candidatesFrom,challengeId,checkChallenge,dayIsPlausible,distanceM,fallbackChallenge,pickCandidates,runDailyChallenge,walkMinutes} from '../netlify/functions/_shared/daily-challenge.mjs';
import {challengeDayKey,claimChallengeDayIn,finishChallengeDayIn,releaseChallengeDayIn} from '../netlify/functions/_shared/smart-import-quota.mjs';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);

// ---- fakes ----
const NOW=new Date('2026-12-21T09:00:00Z'),DAY='2026-12-21',POINT={lat:32.0741,lng:34.7922};
const place=(id,name,type,dLat=0.001,extra={})=>({id,displayName:{text:name},formattedAddress:`${name} 1`,location:{latitude:POINT.lat+dLat,longitude:POINT.lng},primaryType:type,types:[type],googleMapsUri:'https://maps.google.com/?cid=1',businessStatus:'OPERATIONAL',currentOpeningHours:{openNow:true},...extra});
const memoryStore=()=>{const map=new Map();let n=0;return {map,async getWithMetadata(key){const e=map.get(key);return e?{data:structuredClone(e.data),etag:e.etag}:null},async setJSON(key,value,{onlyIfNew,onlyIfMatch}={}){const e=map.get(key);if(onlyIfNew&&e)return {modified:false};if(onlyIfMatch&&(!e||e.etag!==onlyIfMatch))return {modified:false};n+=1;map.set(key,{data:structuredClone(value),etag:`e${n}`});return {modified:true}},async delete(key){map.delete(key)}}};
function harness({places=[place('p1','פארק הירקון','park'),place('p2','מאפיית אבו','bakery',0.002)],model,store=memoryStore(),quota={count:1,limit:10},plan}={}){
  const log={quota:0,refunds:0,model:0,search:0,geocode:0,released:0,searchArgs:[]};
  const base=body=>({operation:'generate_daily_challenge',tripId:'t1',day:DAY,destinations:['ישראל'],pointType:'here',here:{lat:32.07412,lng:34.79218},offeredPlaceIds:[],offeredTitles:[],...body});
  const run=body=>runDailyChallenge({body:base(body),now:NOW,random:()=>0,
    claimDay:day=>claimChallengeDayIn(store,challengeDayKey('t1',day)),finishDay:challenge=>finishChallengeDayIn(store,challengeDayKey('t1',challenge.date),challenge),releaseDay:()=>{log.released+=1;return releaseChallengeDayIn(store,challengeDayKey('t1',DAY))},
    consumeQuota:async()=>{log.quota+=1;if(quota.fail)throw Object.assign(new Error('quota'),{status:429,code:'daily_quota_exceeded'});return quota},refundQuota:async()=>{log.refunds+=1},
    geocode:async()=>{log.geocode+=1;return plan===undefined?POINT:plan},searchNearby:async args=>{log.search+=1;log.searchArgs.push(args);return places},
    callModel:async text=>{log.model+=1;return model?model(text,log.model):{kind:'photo',title:'צילום בפארק',task:'צלמו תמונה משפחתית ליד העץ הגדול בפארק.',placeId:'p1',placeKind:'',mapsQuery:''}}});
  return {run,log,store};
}

test('version 1.4 and this file is in the suite',()=>{assert(['1.4','1.4.1','1.4.2','1.5','1.5.1'].includes(pkg.version));assert(pkg.scripts.test.includes('node tests/release-1-4.mjs'))});

test('a named place is kept only if Google returned it; an invented place is refused and the family gets a kind of place',async()=>{
  const h=harness({model:()=>({kind:'photo',title:'מסעדת פלא',task:'צלמו תמונה במסעדה המצוינת הזאת ברחוב.',placeId:'invented-1',placeKind:'',mapsQuery:''})});
  const result=await h.run({});
  assert.equal(h.log.model,2,'one retry');assert.equal(result.challenge.place,null,'never an invented place');assert.equal(result.challenge.source,'fallback');
  assert(result.challenge.placeKind&&result.challenge.mapsQuery);
  const ok=await harness().run({});
  assert.equal(ok.challenge.place.id,'p1');assert.equal(ok.challenge.source,'ai');assert(ok.challenge.place.walkMin>=1&&ok.challenge.place.distanceM>0);
  assert.equal(checkChallenge({kind:'photo',title:'כותרת',task:'משימה ארוכה מספיק לבדיקה',placeId:'zzz',placeKind:'',mapsQuery:''},[]),null);
});
test('kind must be one of the four; text must be Hebrew and long enough; the retry can fix it',async()=>{
  const good={kind:'photo',title:'צילום בפארק',task:'צלמו תמונה משפחתית ליד העץ הגדול בפארק.',placeId:'p1',placeKind:'',mapsQuery:''};
  assert.equal(checkChallenge({...good,kind:'dance'},[]),null);
  assert.equal(checkChallenge({...good,task:'x'},[]),null);
  assert.equal(checkChallenge({...good,title:'English only',task:'English only text for the task here'},[]),null);
  const h=harness({model:(text,n)=>n===1?{...good,kind:'dance'}:good});
  const result=await h.run({});assert.equal(h.log.model,2);assert.equal(result.challenge.source,'ai');assert.equal(result.challenge.place.id,'p1');
});
test('a taste challenge always carries "מבוגר מאשר את האוכל לפני שטועמים"; others do not',async()=>{
  const taste=await harness({model:()=>({kind:'taste',title:'טעימה חדשה',task:'טעמו משהו קטן שעוד לא ניסיתם במאפייה.',placeId:'p2',placeKind:'',mapsQuery:''})}).run({});
  assert(taste.challenge.safety.includes(TASTE_SAFETY));
  const photo=await harness().run({});assert(!photo.challenge.safety.includes(TASTE_SAFETY));assert.equal(photo.challenge.safety,BASE_SAFETY);
  assert(fallbackChallenge([],()=>0.99).safety.includes(TASTE_SAFETY),'the taste fallback too');
  for(const fallback of FALLBACKS)assert(fallback.task.length>20&&!/(^|\s)(בר|אלכוהול)(\s|$)/.test(fallback.task));
});
test('candidates: no bars, nothing closed, nothing already offered, nothing beyond ~1 km, kid-suitable kinds only',()=>{
  const far=place('far','רחוק','park',0.02),list=[place('a','בר','bar'),place('b','סגור','park',0.001,{currentOpeningHours:{openNow:false}}),place('c','נסגר','park',0.001,{businessStatus:'CLOSED_PERMANENTLY'}),place('d','כבר הוצע','park'),far,place('e','חנות רכב','car_dealer'),place('f','מקום טוב','park'),place('g','מועדון','park',0.001,{types:['park','night_club']})];
  const out=candidatesFrom(list,{point:POINT,offeredPlaceIds:['d'],offeredTitles:[]});
  assert.deepEqual(out.map(p=>p.id),['f']);
  assert.deepEqual(candidatesFrom([place('x','פארק הירקון','park')],{point:POINT,offeredTitles:['פארק הירקון']}),[],'a title already offered');
  assert(KID_TYPES.includes('park')&&!KID_TYPES.includes('bar'));
  assert.equal(pickCandidates(Array.from({length:10},(_,i)=>({id:'p'+i,type:'park',distanceM:i}))).length,6);
});
test('no repeats: the places and titles already offered on this trip are excluded from the search results sent to the model',async()=>{
  let seen='';const h=harness({model:text=>{seen=text;return {kind:'photo',title:'צילום בפארק',task:'צלמו תמונה משפחתית ליד העץ הגדול בפארק.',placeId:'p2',placeKind:'',mapsQuery:''}}});
  const result=await h.run({offeredPlaceIds:['p1'],offeredTitles:['משהו אחר']});
  assert(!seen.includes('p1 =')&&seen.includes('p2 ='));assert(seen.includes('משהו אחר'));assert.equal(result.challenge.place.id,'p2');
});
test('the phone location never reaches the returned challenge or the stored record; it is rounded before use',async()=>{
  const h=harness();const result=await h.run({here:{lat:32.074123456,lng:34.792198765}});
  const text=JSON.stringify(result)+JSON.stringify([...h.store.map.values()]);
  assert(!text.includes('32.074123')&&!text.includes('34.792198')&&!text.includes('32.0741,')&&!text.includes('"anchor":{'),'no coordinates of the family');
  assert.equal(result.challenge.anchor,null);
  assert.deepEqual(h.log.searchArgs[0].point,{lat:32.074,lng:34.792});
  const plan=await harness().run({pointType:'plan',plan:{name:'מלון',address:'תל אביב'},here:undefined});
  assert.equal(plan.challenge.pointType,'plan');assert(plan.challenge.anchor&&plan.challenge.anchor.lat===32.074);
});
test('one challenge per trip per day: the second phone gets the same one; a phone that arrives while it is being made waits',async()=>{
  const store=memoryStore(),a=harness({store}),b=harness({store});
  const first=await a.run({});assert.equal(first.existing,false);
  const second=await b.run({});assert.equal(second.existing,true);assert.deepEqual(second.challenge,first.challenge);assert.equal(b.log.model,0);assert.equal(b.log.quota,0,'no quota spent for the second tap');
  // at the same moment
  const s2=memoryStore(),x=harness({store:s2}),y=harness({store:s2});
  const results=await Promise.allSettled([x.run({}),y.run({})]);
  assert.equal(results.filter(r=>r.status==='fulfilled'&&r.value.existing===false).length,1,'exactly one creates');
  const loser=results.find(r=>r.status==='rejected'||r.value.existing===true);assert(loser.status==='rejected'?loser.reason.code==='challenge_in_progress':true);
  assert.equal(x.log.model+y.log.model,1);
  // a new day is a new challenge; a stale marker is taken over
  const s3=memoryStore();s3.map.set(challengeDayKey('t1',DAY),{data:{status:'creating',startedAt:Date.now()-200000},etag:'old'});
  assert.equal((await harness({store:s3}).run({})).existing,false);
  const nextDay=await harness({store:s3}).run({day:'2026-12-22'});assert.equal(nextDay.existing,false);assert.equal(nextDay.challenge.id,challengeId('2026-12-22'));
});
test('quota: one call of the shared 10 per challenge, refunded and the day freed when anything fails after it',async()=>{
  const h=harness();await h.run({});assert.equal(h.log.quota,1);assert.equal(h.log.refunds,0);
  const bad=harness({model:()=>{throw Object.assign(new Error('model down'),{status:502,code:'x'})}});
  await assert.rejects(bad.run({}));assert.equal(bad.log.refunds,1);assert.equal(bad.log.released,1);
  assert.equal((await bad.store.getWithMetadata(challengeDayKey('t1',DAY))),null,'the day is free again, so the family can try once more');
  const over=harness({quota:{fail:true}});await assert.rejects(over.run({}),error=>error.code==='daily_quota_exceeded');assert.equal(over.log.refunds,0);assert.equal(over.log.released,1);assert.equal(over.log.model,0);
  const nopoint=harness({plan:null});await assert.rejects(nopoint.run({pointType:'plan',plan:{name:'x',address:''}}),error=>error.code==='point_not_found');assert.equal(nopoint.log.refunds,1);
});
test('Places unavailable: a kind-of-place challenge, never an invented place; no places at all is the same',async()=>{
  const h=harness({places:[]});const result=await h.run({});assert.equal(result.challenge.place,null);assert(result.challenge.placeKind);
  const down=harness();const body={...{operation:'generate_daily_challenge',tripId:'t1',day:DAY,destinations:[],pointType:'here',here:{lat:32.07,lng:34.79}}};
  const out=await runDailyChallenge({body,now:NOW,claimDay:()=>({state:'claimed'}),finishDay:()=>{},releaseDay:()=>{},consumeQuota:async()=>({count:1,limit:10}),refundQuota:async()=>{},geocode:async()=>POINT,searchNearby:async()=>{throw Object.assign(new Error('x'),{code:'places_unavailable'})},callModel:async()=>({kind:'find',title:'דוכן פירות',task:'מצאו פרי אחד שאף אחד מכם לא ראה.',placeId:'',placeKind:'דוכן פירות',mapsQuery:'דוכן פירות'})});
  assert.equal(out.challenge.place,null);assert.equal(out.challenge.mapsQuery,'דוכן פירות');
});
test('the day and the point are validated',async()=>{
  assert(dayIsPlausible('2026-12-21',NOW)&&dayIsPlausible('2026-12-22',NOW)&&!dayIsPlausible('2026-12-31',NOW)&&!dayIsPlausible('yesterday',NOW));
  await assert.rejects(harness().run({day:'2025-01-01'}),error=>error.code==='invalid_day');
  await assert.rejects(harness().run({here:{lat:'x',lng:1}}),error=>error.code==='invalid_point');
  await assert.rejects(harness().run({pointType:'plan',plan:{name:'',address:''}}),error=>error.code==='invalid_point');
  assert(distanceM(POINT,{lat:POINT.lat+0.009,lng:POINT.lng})>900&&walkMinutes(1000)>=10);
});
test('the function: the operation is wired, audit carries no location, the key stays on the server, the Places calls ask only for the fields used',()=>{
  const fn=read('../netlify/functions/game-content.mjs');
  assert(fn.includes('body.operation===DAILY_CHALLENGE_OPERATION')&&fn.includes('refundDailyQuota'));
  const block=fn.slice(fn.indexOf('async function dailyChallenge'),fn.indexOf('export const config'));
  assert(!/audit\s*=\s*\{[^}]*(here|lat|lng|point)/.test(block)&&!block.includes('console.log'));
  assert(block.includes('FIELD_MASK')&&block.includes("rankPreference:'DISTANCE'"));
  assert(!fs.readFileSync(new URL('../src/v5-app.js',import.meta.url),'utf8').includes('GOOGLE_PLACES_API_KEY'));
  assert(read('../netlify/functions/_shared/daily-challenge.mjs').includes('currentOpeningHours.openNow'));
});

// ---------- the client model (src/daily-challenge.js) ----------
const dc=await import('../src/daily-challenge.js');
const live={startDate:'2026-12-10',endDate:'2026-12-16'};
const challenge=(date,over={})=>({id:'dc-'+date,date,pointType:'plan',kind:'photo',title:'צלמו משהו עגול',task:'מצאו משהו עגול וצלמו אותו יחד.',safety:'בשעות היום, עם מבוגר.',place:{id:'p1',name:'פארק',address:'א',lat:32,lng:34,mapsUri:'https://maps.google.com/x',distanceM:300,walkMin:4,openNow:true},placeKind:'',mapsQuery:'',anchor:null,...over});
test('1.4 client: one challenge per day, a second phone joins the same one, never a duplicate',()=>{
  let d=dc.addOffer(dc.emptyDaily(),challenge('2026-12-12'));
  assert.equal(dc.cardState(d,'2026-12-12'),'offered');
  const again=dc.addOffer(d,challenge('2026-12-12',{title:'אחר'}));
  assert.equal(again.days['2026-12-12'].title,'צלמו משהו עגול');
});
test('1.4 client: accept, finish only with media, done list newest first, counts',()=>{
  let d=dc.addOffer(dc.emptyDaily(),challenge('2026-12-12'));d=dc.accept(d,'2026-12-12');
  assert.equal(dc.canFinish(d.days['2026-12-12']),false);
  assert.equal(dc.complete(d,'2026-12-12',null).days['2026-12-12'].status,'accepted','no media, no "ביצענו"');
  const media={type:'photo',path:'trips/t/sources/dc-2026-12-12/p.jpg',pending:true};
  d=dc.attachMedia(d,'2026-12-12',media);assert.equal(dc.canFinish(d.days['2026-12-12']),true);
  d=dc.complete(d,'2026-12-12',media);d=dc.addOffer(d,challenge('2026-12-13',{title:'שני'}));d=dc.accept(d,'2026-12-13');d=dc.complete(d,'2026-12-13',{...media,path:'trips/t/sources/dc-2026-12-13/p.jpg'});
  assert.deepEqual(dc.doneEntries(d).map(e=>e.date),['2026-12-13','2026-12-12']);assert.equal(dc.doneCount(d),2);
  assert.match(dc.summaryLine(d,live,'2026-12-14'),/^2 בוצעו מתוך 5 ימים$/);
  assert.equal(dc.withMediaPending(d).length,2);
});
test('1.4 client: "לא היום" ends the day before or after the challenge exists; a finished day cannot be skipped',()=>{
  let d=dc.skip(dc.emptyDaily(),'2026-12-12');assert.equal(dc.cardState(d,'2026-12-12'),'skipped');
  assert.equal(dc.addOffer(d,challenge('2026-12-12')).days['2026-12-12'].status,'skipped','no second try that day');
  let e=dc.addOffer(dc.emptyDaily(),challenge('2026-12-13'));e=dc.skip(e,'2026-12-13');assert.equal(e.days['2026-12-13'].status,'skipped');
  const media={type:'photo',path:'x/y.jpg'};let f=dc.accept(dc.addOffer(dc.emptyDaily(),challenge('2026-12-14')),'2026-12-14');f=dc.complete(dc.attachMedia(f,'2026-12-14',media),'2026-12-14',media);
  assert.equal(dc.skip(f,'2026-12-14').days['2026-12-14'].status,'done');
});
test('1.4 client: expires at midnight; the next day starts fresh',()=>{
  const d=dc.accept(dc.addOffer(dc.emptyDaily(),challenge('2026-12-12')),'2026-12-12');
  assert.equal(dc.isExpired(d.days['2026-12-12'],'2026-12-13'),true);assert.equal(dc.isExpired(d.days['2026-12-12'],'2026-12-12'),false);
  assert.equal(dc.cardState(d,'2026-12-13'),'none');
});
test('1.4 client: no repeats -- offered places and titles are sent back to the server',()=>{
  const d=dc.addOffer(dc.addOffer(dc.emptyDaily(),challenge('2026-12-12')),challenge('2026-12-13',{title:'שני',place:{...challenge('x').place,id:'p2'}}));
  assert.deepEqual(dc.offeredHistory(d),{placeIds:['p1','p2'],titles:['צלמו משהו עגול','שני']});
});
test('1.4 client: the Today card shows only on a trip in progress; before and after the trip nothing is added',()=>{
  const d=dc.emptyDaily();
  assert.equal(dc.todayCard({trip:live,daily:d,todayKey:'2026-12-08'}),null,'two days before (the day before is the home task, tested below)');
  assert.equal(dc.todayCard({trip:live,daily:d,todayKey:'2026-12-17'}),null,'after: the 1.3 screen is untouched');
  assert.equal(dc.todayCard({trip:{},daily:d,todayKey:'2026-12-12'}),null,'no dates');
  assert.equal(dc.todayCard({trip:live,daily:d,todayKey:'2026-12-12',online:false}).state,'none');
  assert.equal(dc.todayCard({trip:live,daily:dc.skip(d,'2026-12-12'),todayKey:'2026-12-12'}).title,'אין אתגר היום');
});
test('1.4 client: Today and the ended-trip screen are not changed by the card (glue only appends it)',()=>{
  const app=fs.readFileSync(new URL('../src/v5-app.js',import.meta.url),'utf8');
  const i=app.indexOf('function todayWithChallenge()');const body=app.slice(i,app.indexOf('\nfunction dcRowText',i));
  assert(body.includes('const base=todayView();')&&body.includes('base.slice(0,cut+10)+card+base.slice(cut+10)')&&body.includes('if(!card)return base;'),'todayView() output kept whole; the card is only inserted under its first block, and nothing changes when there is no card');
  assert(body.includes('dcTodayCard('),'the model decides: null on an ended trip');
});
test('1.4 client: location is never kept; plan points; Maps links',()=>{
  const app=fs.readFileSync(new URL('../src/v5-app.js',import.meta.url),'utf8'),model=fs.readFileSync(new URL('../src/daily-challenge.js',import.meta.url),'utf8');
  assert(!/localStorage|sessionStorage|indexedDB/.test(model),'the model stores nothing itself');
  const create=app.slice(app.indexOf('async function dcCreate'),app.indexOf('// the photo: the same viewfinder'));
  assert(create.includes('here=null;')&&!/save\(\)|localStorage|dcCommit\([^)]*here/.test(create),'here is a local variable, cleared, never put on state');
  const items=[{type:'hotel',title:'המלון',location:'רחוב 1',startAt:'2026-12-10T12:00',endAt:'2026-12-16T10:00'},{type:'restaurant',title:'מסעדה',location:'רחוב 2',startAt:'2026-12-12T19:00'},{type:'flight',title:'טיסה',location:'נתב"ג',startAt:'2026-12-12T08:00'},{type:'activity',title:'מחר',location:'x',startAt:'2026-12-13T10:00'}];
  assert.deepEqual(dc.planPoints(items,'2026-12-12').map(p=>p.name),['המלון','מסעדה']);
  assert.equal(dc.pickPlanPoint([],()=>0),null);
  assert.match(dc.directionsUrl(challenge('2026-12-12')),/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=p1&travelmode=walking$/);
  assert.match(dc.directionsUrl({placeKind:'פארק',mapsQuery:'פארק',anchor:{lat:1,lng:2}}),/maps\/search\/\?api=1&query=/);
});
test('1.4 client: media rules -- 50 MB / about a minute; photos up at once; videos wait on cellular, unknown type uploads',()=>{
  assert.equal(dc.checkVideo({size:10e6,seconds:55}).ok,true);assert.equal(dc.checkVideo({size:51*1048576,seconds:30}).reason,'size');assert.equal(dc.checkVideo({size:1e6,seconds:90}).reason,'seconds');
  assert.equal(dc.mayUploadVideoNow({online:true,connection:{type:'cellular'}}),false);assert.equal(dc.mayUploadVideoNow({online:true,connection:{saveData:true}}),false);
  assert.equal(dc.mayUploadVideoNow({online:true,connection:{type:'wifi'}}),true);assert.equal(dc.mayUploadVideoNow({online:true}),true,'iPhone Safari: type unknown');assert.equal(dc.mayUploadVideoNow({online:false}),false);
  assert.equal(dc.mayUploadPhotoNow({online:true}),true);
  assert.match(dc.mediaPath('t1','2026-12-12','video','mp4',1),/^trips\/t1\/sources\/dc-2026-12-12\/video-1\.mp4$/);
  assert.equal(dc.mediaStateText({pending:true}),'ממתין להעלאה');
});
test('1.4 client: the game is registered first, normalised, and the 1.3 look-back link only shows with a finished challenge',async()=>{
  const {BUILTIN_GAMES}=await import('../src/operational-data.js');assert.equal(BUILTIN_GAMES[0].id,'game-daily-challenge');
  assert.deepEqual(dc.normalizeDaily({days:{'2026-12-12':{status:'bogus'},bad:{status:'done'}}}).days,{});
  const t=fs.readFileSync(new URL('../src/today-after-trip.js',import.meta.url),'utf8');assert(t.includes('input.challengesDone>0'));
});

// ---------- home and airport days ----------
test('home and airport days: one AI call, no Google call at all, no place, the right safety line, quota refunded on failure',async()=>{
  const good={kind:'find',title:'ציד צבעים בטרמינל',task:'מצאו בטרמינל חפץ בכל צבע של הקשת וצלמו אותם יחד.',placeId:'',placeKind:'',mapsQuery:''};
  for(const venue of ['home','airport_out','airport_back']){
    const h=harness({model:()=>good,store:memoryStore()});
    const r=await h.run({venue,airport:'נתב"ג',pointType:'plan',here:undefined});
    assert.equal(h.log.model,1);assert.equal(h.log.search+h.log.geocode,0,'no Places call');assert.equal(h.log.quota,1);
    assert.equal(r.challenge.place,null);assert.equal(r.challenge.anchor,null);assert.equal(r.challenge.venue,venue==='home'?'home':'airport');
    assert.equal(r.challenge.venueName,venue==='home'?'':'נתב"ג');assert.equal(r.challenge.source,'ai');
    assert.equal(r.challenge.safety,venue==='home'?HOME_SAFETY:AIRPORT_SAFETY);
  }
  const bad=harness({model:()=>({...good,placeId:'p1',kind:'dance'})});const r2=await bad.run({venue:'home'});
  assert.equal(r2.challenge.source,'fallback');assert.equal(bad.log.model,2);assert.equal(r2.challenge.safety,HOME_SAFETY);
  const failing=harness({model:()=>{throw Object.assign(new Error('boom'),{status:502})}});
  await assert.rejects(failing.run({venue:'airport_out'}));assert.equal(failing.log.refunds,1);assert.equal(failing.log.released,1);
  assert(venueSystemPrompt.includes('NO outing')&&venueInstruction({venue:'airport_back',airport:'',destinations:[],offeredTitles:[]}).includes('last flight'));
  assert.equal(buildChallengeContext({venue:'bogus',pointType:'plan',plan:{name:'x'}}).pointType,'plan','an unknown venue is ignored');
  for(const group of Object.values(VENUE_FALLBACKS))for(const f of group)assert(f.task.length>20);
});
test('home and airport days: the day type, the card outside the trip, no change inside it',()=>{
  const trip={startDate:'2027-01-07',endDate:'2027-01-28'};
  const items=[{type:'flight',title:'הלוך',location:'TLV → BKK',startAt:'2027-01-07T01:00'},{type:'flight',title:'קונקשן',location:'BKK → HKT',startAt:'2027-01-12T09:00'},{type:'flight',title:'חזור',location:'נתב"ג - HKT',startAt:'2027-01-28T22:00'}];
  assert.deepEqual(dc.challengeDay({trip,items,todayKey:'2027-01-06'}),{venue:'home',airport:''});
  assert.deepEqual(dc.challengeDay({trip,items,todayKey:'2027-01-07'}),{venue:'airport_out',airport:'TLV'});
  assert.deepEqual(dc.challengeDay({trip,items,todayKey:'2027-01-28'}),{venue:'airport_back',airport:'נתב"ג'},'the last flight, from its departure side');
  assert.equal(dc.challengeDay({trip,items,todayKey:'2027-01-12'}).venue,'','a connection is an ordinary day');
  assert.equal(dc.challengeDay({trip,items:[],todayKey:'2027-01-06'}).venue,'home','no flights: still the day before');
  assert.equal(dc.challengeDay({trip,items:[{type:'flight',startAt:'2027-01-07T01:00'}],todayKey:'2027-01-28'}).venue,'','one flight is the outbound only');
  const stray=[{type:'flight',startAt:'2026-12-10T08:00',location:'TLV → BKK'},...items,{type:'flight',startAt:'2027-03-01T08:00',location:'X → Y'}];
  assert.equal(dc.challengeDay({trip,items:stray,todayKey:'2027-01-07'}).venue,'airport_out','a flight far outside the trip is ignored');
  assert.equal(dc.challengeDay({trip,items:stray,todayKey:'2027-01-28'}).venue,'airport_back');
  assert.equal(dc.challengeDay({trip,items:stray,todayKey:'2026-12-10'}).venue,'');
  const early=[{type:'flight',startAt:'2027-01-06T22:00',location:'TLV → BKK'}];
  assert.equal(dc.challengeDay({trip,items:early,todayKey:'2027-01-06'}).venue,'airport_out','a flight the evening before the trip is the first day: the airport task');
  assert.equal(dc.challengeDay({trip,items:early,todayKey:'2027-01-05'}).venue,'home','and the home task is the day before it');
  assert.equal(dc.challengeDay({trip,items:[{type:'flight',startAt:'2027-01-09T22:00',location:'TLV'}],todayKey:'2027-01-06'}).venue,'home','a flight later in the trip does not move the home task');
  assert.equal(dc.departureAirport({location:'TLV → BKK',details:{departureAirport:{code:'TLV',name:'Ben Gurion Airport',terminal:'3'}}}),'Ben Gurion Airport (TLV)','the ticket\'s own airport wins');
  assert.equal(dc.departureAirport({location:'TLV → BKK',details:{departureAirport:{code:'TLV',name:'',terminal:''}}}),'TLV');
  const d=dc.emptyDaily();
  assert.equal(dc.todayCard({trip,items,daily:d,todayKey:'2027-01-06'}).venue,'home','card the day before, outside the trip');
  assert.equal(dc.todayCard({trip,items,daily:d,todayKey:'2027-01-05'}),null,'two days before: nothing');
  assert.equal(dc.todayCard({trip,items,daily:d,todayKey:'2027-01-29'}),null,'after the trip: nothing');
  assert.equal(dc.todayCard({trip,items,daily:d,todayKey:'2027-01-12'}).venue,'');
  assert.equal(dc.todayCard({trip,items,daily:d,todayKey:'2027-01-28'}).venue,'airport_back');
  const offer=dc.addOffer(d,{id:'dc-2027-01-06',date:'2027-01-06',pointType:'venue',venue:'home',venueName:'',kind:'make',title:'ציור לפני הטיסה',task:'כל אחד מצייר ציור קצר של מה שהוא הכי מחכה לו.',safety:'x',place:null,placeKind:'',mapsQuery:'',anchor:null});
  assert.equal(offer.days['2027-01-06'].venue,'home');assert.equal(dc.placeLabel(offer.days['2027-01-06']),'בבית');
  assert.equal(dc.placeLabel({venue:'airport',venueName:'TLV'}),'שדה התעופה · TLV');
});
// ---------- 1.4 QA round 1 ----------
test('QA round 1, finding 1: a home or airport day never asks for the location, sends no here and no plan, and the server creates the challenge',async()=>{
  const locate=()=>{throw new Error('geolocation must not be called')};
  const trip={startDate:'2026-12-21',endDate:'2026-12-28'},flight=(startAt,location)=>({type:'flight',startAt,location});
  const days={home:[{...trip,startDate:'2026-12-22'},[]],airport_out:[trip,[flight('2026-12-21T22:00','TLV → BKK'),flight('2026-12-28T10:00','BKK → TLV')]],airport_back:[{startDate:'2026-12-14',endDate:'2026-12-21'},[flight('2026-12-14T22:00','TLV → BKK'),flight('2026-12-21T10:00','BKK → TLV')]]};
  for(const [venue,[on,items]] of Object.entries(days)){
    const day=dc.challengeDay({trip:on,items,todayKey:DAY});assert.equal(day.venue,venue);
    for(const where of ['here','plan'])for(const points of [[],[{name:'מלון',address:'דיזנגוף 99'}]]){
      const request=await dc.challengeRequest({day,where,points,locate});
      assert.deepEqual(request,{pointType:'venue',venue,airport:venue==='home'?'':venue==='airport_out'?'TLV':'BKK',plan:null,here:null});
      const h=harness({model:()=>null,store:memoryStore()});
      const r=await h.run({pointType:request.pointType,venue:request.venue,airport:request.airport,plan:undefined,here:undefined});
      assert.equal(r.challenge.venue,venue==='home'?'home':'airport');assert.equal(h.log.search+h.log.geocode,0,'no Google call');
    }
  }
});
test('QA round 1, finding 1: an ordinary day asks for the location only for "לידנו עכשיו" (or with no plan item); a refusal is passed on',async()=>{
  let asked=0;const here={lat:1,lng:2},locate=async()=>{asked+=1;return here},points=[{name:'מלון',address:'דיזנגוף 99'}],day={venue:'',airport:''};
  assert.deepEqual(await dc.challengeRequest({day,where:'plan',points,locate}),{pointType:'plan',venue:'',airport:'',plan:points[0],here:null});assert.equal(asked,0);
  assert.deepEqual(await dc.challengeRequest({day,where:'here',points,locate}),{pointType:'here',venue:'',airport:'',plan:null,here});assert.equal(asked,1);
  assert.equal((await dc.challengeRequest({day,where:'plan',points:[],locate})).pointType,'here');assert.equal(asked,2);
  await assert.rejects(dc.challengeRequest({day,where:'here',points,locate:async()=>{throw Object.assign(new Error('no'),{code:1})}}),error=>error.code===1);
  const app=read('../src/v5-app.js'),create=app.slice(app.indexOf('async function dcCreate()'),app.indexOf('function dcPhotoStart()'));
  assert(create.includes('dcChallengeRequest({day:dcVenue()')&&!create.includes('dcLocate(')&&!create.includes('geolocation'),'the create flow decides through challengeRequest only');
});
test('QA round 1, finding 4: the location message suggests the plan only when the plan has a place',()=>{
  for(const code of [1,2,3]){assert.match(dc.locationMessage(code,true),/לפי התכנית של היום/);assert.doesNotMatch(dc.locationMessage(code,false),/תכנית/)}
  assert.equal(dc.locationMessage(1,false),'לא קיבלנו גישה למיקום. אפשר לאפשר מיקום בהגדרות הטלפון ולנסות שוב.');
  assert.match(dc.locationMessage(2,false),/^לא הצלחנו לקבוע מיקום\./);
});
test('QA round 1, finding 2: the offer and the challenge page use the one-screen layout; the full task, the safety line and the buttons are always there',async()=>{
  const view=await import('../src/daily-challenge-view.js'),task='מצאו יחד '.repeat(60).slice(0,359)+'ף',safety='נשארים יחד עם מבוגר, בתוך הטרמינל.';
  const base={id:'dc-2027-01-07',date:'2027-01-07',kind:'find',title:'ציד צבעים',task,safety,placeKind:'',mapsQuery:''};
  const c=entry=>({esc:value=>String(value),tabler:()=>'',top:(title,action,chip='')=>`[${chip}]`,daily:{days:{[entry.date]:entry}},trip:{startDate:'2027-01-07',endDate:'2027-01-28'},todayKey:entry.date,ui:{step:''},online:true,planList:[],mediaUrls:new Map()});
  for(const status of ['offered','accepted'])for(const where of [{venue:'home'},{venue:'airport',venueName:'TLV'},{venue:'',place:{id:'p',name:'פארק',lat:1,lng:2,distanceM:640,walkMin:10}},{venue:'',placeKind:'מאפייה',mapsQuery:'מאפייה'}]){
    const html=view.dailyPage(c({...base,...where,status})),bar=html.slice(html.indexOf('class="dc-bar"'));
    assert(html.includes('dc-fit dc-long')&&html.includes(`<p class="dc-task">${task}</p>`),'the full task');
    assert(bar.includes(`<p class="dc-safety">${safety}</p>`)&&bar.includes(status==='offered'?'data-action="dc-accept"':'data-action="dc-done"'),'the safety line and the main button are in the fixed bar');
    assert.equal(html.includes('google.com/maps'),status==='accepted'&&!where.venue,'directions only where there is a place');
  }
  const photo=view.dailyPage(c({...base,venue:'home',status:'accepted',task:'משימה קצרה',media:{type:'photo',path:'x',pending:true}}));
  assert(!photo.includes('dc-long')&&photo.includes('data-action="dc-view"')&&photo.includes('ממתין להעלאה'),'the photo is a small button that opens it full screen');
  const css=read('../src/release-1-1.css');
  assert.match(css,/\.dc-bar\{position:sticky;bottom:calc\(87px \+ env\(safe-area-inset-bottom\)\)/);
});
test('QA round 1, findings 3 and 5: Thailand is home on 6 January and airport on 7 and 26 January; before the trip the done line has no "מתוך"',()=>{
  const trip={startDate:'2027-01-07',endDate:'2027-01-26'},items=[{type:'flight',title:'LY087',location:'TLV → BKK',startAt:'2027-01-07T22:20'},{type:'flight',title:'LY084',location:'BKK → TLV',startAt:'2027-01-26T16:30'}];
  const on=todayKey=>dc.challengeDay({trip,items,todayKey});
  assert.equal(on('2027-01-05').venue,'');assert.deepEqual(on('2027-01-06'),{venue:'home',airport:''});assert.deepEqual(on('2027-01-07'),{venue:'airport_out',airport:'TLV'});assert.deepEqual(on('2027-01-26'),{venue:'airport_back',airport:'BKK'});
  const daily={days:{'2027-01-06':{date:'2027-01-06',status:'done',title:'א'}}};
  assert.equal(dc.summaryLine(daily,trip,'2027-01-06'),'אתגר אחד בוצע');
  assert.equal(dc.summaryLine(daily,trip,'2027-01-07'),'אתגר אחד בוצע מתוך 1 ימים');
});
test('QA round 2, finding 6: the home day has no day number in the history; the first day of the trip is day 1',async()=>{
  const view=await import('../src/daily-challenge-view.js');
  const trip={startDate:'2026-12-23',endDate:'2026-12-30'},done=date=>({date,status:'done',title:'א',task:'ב',safety:'ג',kind:'create',venue:'home',completedAt:`${date}T10:00:00.000Z`});
  const html=view.dailyPage({esc:String,tabler:()=>'',top:()=>'',game:{},trip,todayKey:'2026-12-24',ui:{step:''},venue:{venue:''},online:true,planList:[],mediaUrls:new Map(),daily:{days:{'2026-12-22':done('2026-12-22'),'2026-12-23':done('2026-12-23')}}});
  assert.equal((html.match(/יום 1 · /g)||[]).length,1);
  assert.match(html,/יום 1 · [^<]*23 בדצמבר/);
  assert.match(html,/22 בדצמבר/);assert.doesNotMatch(html,/יום \d+ · [^<]*22 בדצמבר/);
});
test('QA round 2, finding 7: after the challenge camera is left with Back, or its picker is cancelled, the next Bingo photo goes to Bingo',async()=>{
  const src=read('../src/v5-app.js'),cut=(from,to)=>{const a=src.indexOf(from),b=src.indexOf(to,a);assert.ok(a>=0&&b>a,from);return src.slice(a,b)};
  const code=cut('function dcPhotoStart(){','async function dcPhotoChosen')+cut('let bingoCameraStream=null','async function bingoPhotoChosen');
  const run=async({denied=false,leave})=>{
    const saved=[],on={},inputs=[];
    const video={videoWidth:640,videoHeight:480,play:async()=>{}};
    const document={querySelector:id=>id==='#bingo-video'?video:id==='#bingo-camera-host'?{innerHTML:''}:{click(){inputs.push(id)}},createElement:()=>({getContext:()=>({drawImage(){}}),toBlob:done=>done('x')})};
    const navigator={mediaDevices:{getUserMedia:async()=>{if(denied)throw new Error('denied');return {getTracks:()=>[]}}}};
    const app=new Function('document','navigator','history','addEventListener','File','notify','render','dcUi','dcPhotoChosen','bingoStorePhoto',`let bingoPending=null,bingoViewing=null;${code};return {dcPhotoStart,startBingoCapture,shootBingoPhoto}`)(
      document,navigator,{state:null,pushState(){},back(){}},(type,fn)=>{on[type]=fn},class{},()=>{},()=>{},{},async()=>saved.push('challenge'),async()=>saved.push('bingo'));
    const settle=()=>new Promise(resolve=>setTimeout(resolve,5));
    app.dcPhotoStart();await settle();
    if(leave==='shoot'){await app.shootBingoPhoto();return saved}
    if(leave==='back')on.popstate();
    app.startBingoCapture();await settle();
    if(denied)return inputs;
    await app.shootBingoPhoto();return saved;
  };
  assert.deepEqual(await run({leave:'shoot'}),['challenge']);
  assert.deepEqual(await run({leave:'back'}),['bingo']);
  assert.deepEqual(await run({denied:true}),['#dc-photo-file','#bingo-file']);
});
test('PO decision, 22 December: no daylight condition: not in the prompt, the safety line or the "ליד איפה?" note; the adult and the other rules stay',async()=>{
  const view=await import('../src/daily-challenge-view.js'),server=read('../netlify/functions/_shared/daily-challenge.mjs');
  assert.equal(BASE_SAFETY,'עם מבוגר, ובלי להתרחק מהקבוצה.');
  assert.match(server,/Safety rules, always: with an adult; walking distance; no water, roads/);assert.match(server,/do not mention the time of day or daylight/);
  const where=view.dailyPage({esc:String,tabler:()=>'',top:()=>'',game:{},trip:{startDate:'2026-12-20',endDate:'2026-12-30'},todayKey:'2026-12-22',ui:{step:'where'},venue:{venue:''},online:true,planList:[],mediaUrls:new Map(),daily:{days:{}}});
  assert.match(where,/<span>עם מבוגר, בלי מים, כבישים/);
  for(const text of [where,server])assert.doesNotMatch(text,/באור יום|בשעות היום/);
});
test('QA round 2, finding 8: Today never suggests the Daily Challenge as the free-day game, even when it is first or a favourite',()=>{
  const line=read('../src/v5-app.js').match(/const suggestedGame=(.*);/)[1];
  const pick=games=>new Function('leading','state','DAILY_ID',`return ${line}`)(null,{games},'game-daily-challenge')?.id;
  const daily={id:'game-daily-challenge',favorite:true},other={id:'game-20-questions',favorite:false},star={id:'game-airport-bingo',favorite:true};
  assert.equal(pick([daily,other]),'game-20-questions');assert.equal(pick([daily,other,star]),'game-airport-bingo');assert.equal(pick([daily]),undefined);
});
test('QA round 2, finding 10: directions name the place, so a mall does not turn it into its neighbour; coordinates only without a name or id',()=>{
  const url=place=>new URL(dc.directionsUrl({place:{lat:32,lng:34,...place}})).searchParams;
  const name='מאפיית "אבו", סניף סנטר & בניו';
  assert.equal(url({id:'p1',name}).get('destination'),name);assert.equal(url({id:'p1',name}).get('destination_place_id'),'p1');assert.equal(url({id:'p1',name}).get('travelmode'),'walking');
  assert.equal(url({id:'p1'}).get('destination'),'32,34');assert.equal(url({name}).get('destination'),'32,34');assert.equal(url({name}).has('destination_place_id'),false);
});
test('QA round 2, finding 11: neither create screen names a number of AI calls',()=>{
  const lines=read('../src/daily-challenge-view.js').split('\n').filter(line=>line.includes('אתגר אחד ביום · '));
  assert.equal(lines.length,2,'the home/airport screen and the ordinary-day screen');
  for(const line of lines){assert(line.includes('אתגר אחד ביום · משתמש בקריאת AI אחת מתוך המכסה היומית המשותפת'));assert(!/מתוך \d/.test(line))}
});
// main.js imports Firebase and CSS, so it is run here with its imports replaced by fakes.
async function bootMain({online=true}={}){
  const log={reload:0,login:0,returned:0};let listener,timers=[];
  const element=()=>({innerHTML:'',hidden:false,addEventListener(){}});
  const roots={'#auth-root':element(),'#account-bar':element(),'#app':element()};
  const auth={currentUser:null};
  const source=read('../src/main.js').replace(/^import[\s\S]*?;$/gm,'').replace("await import('./v5-app.js')","document.querySelector('#app').innerHTML='APP'").replace("await import('./cloud-store.js')","{getInvitation:async()=>({state:'active'})}");
  const fakes={dispatchEvent:event=>{if(event.type==='familytrips:user-returned')log.returned++},document:{querySelector:key=>roots[key]||null},window:{addEventListener(){}},navigator:{onLine:online},location:{reload:()=>{log.reload++}},localStorage:{getItem:()=>online?null:'trip'},
    setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout:id=>{timers[id-1]=null},auth,getRedirectResult:async()=>null,
    onAuthStateChanged:(a,fn)=>{listener=fn;return ()=>{}},appVersionLabel:()=>'x',largePalm:()=>'',console};
  new Function(...Object.keys(fakes),source)(...Object.values(fakes));
  const settle=()=>new Promise(resolve=>setImmediate(resolve));await settle();
  return {log,app:roots['#app'],login:()=>roots['#auth-root'].innerHTML.includes('google-sign-in'),
    user:async uid=>{auth.currentUser=uid?{uid,email:'a@example.com'}:null;listener(auth.currentUser);await settle()},
    wait:()=>{const due=timers;timers=[];for(const fn of due)fn?.()}};
}
test('QA round 2, finding 9: "user, no user, same user" leaves the loaded app alone; a real sign-out and another account do not',async()=>{
  const same=await bootMain();await same.user('a');assert.equal(same.app.innerHTML,'APP');
  await same.user(null);assert.equal(same.app.innerHTML,'APP');assert.equal(same.login(),false);
  await same.user('a');same.wait();assert.equal(same.app.innerHTML,'APP');assert.equal(same.log.reload,0);
  assert.equal(same.log.returned,1,'the trip is subscribed again, once');await same.user('a');assert.equal(same.log.returned,1,'not on an ordinary repeat');
  const out=await bootMain();await out.user('a');await out.user(null);out.wait();assert.equal(out.log.reload,1,'still no user: start over, which ends on the sign-in screen');
  const other=await bootMain();await other.user('a');await other.user(null);await other.user('b');assert.equal(other.log.reload,1);assert.equal(other.app.innerHTML,'','the first account\'s trip is gone at once');
  const cold=await bootMain();await cold.user(null);assert.equal(cold.login(),true,'nothing loaded yet: the sign-in screen at once');
});
// The next tests run functions cut out of v5-app.js with fakes around them.
const appFunction=name=>{const app=read('../src/v5-app.js'),start=app.search(new RegExp('^(async )?function '+name+'\\(','m'));assert(start>=0,name);
  const line=app.slice(start,app.indexOf('\n',start));return line.endsWith('}')?line:app.slice(start,app.indexOf('\n}\n',start)+2)};
test('QA round 3, finding 9: a listener error leaves an open form alone, and the returning user gets the same trip subscribed again',()=>{
  const log={renders:0,notices:0,opened:[],closed:0};let fail;
  const make=new Function('log','world',`let unsubscribeTrip=null,listeningTripId=null,bootResolved=false,bufferedRemoteState=null,state=world.state;
    const currentUid=()=>world.uid,render=()=>{log.renders++},notify=()=>{log.notices++},cloudFailureMessage=()=>'',navigator={onLine:true},mergeRemoteState=()=>{};
    const subscribeToTrip=(id,onUpdate,onError)=>{log.opened.push(id);world.fail=onError;return ()=>{log.closed++}};
    ${appFunction('listenToTrip')}\n${appFunction('resubscribeTrip')}\nreturn {listenToTrip,resubscribeTrip}`);
  const world={state:{modal:{source:'manual'}},uid:'a'},run=make(log,world);
  run.resubscribeTrip();assert.deepEqual(log.opened,[],'nothing to replace');
  run.listenToTrip('t1');world.fail({code:'permission-denied'});assert.equal(log.renders+log.notices,0,'form open');
  world.state.modal=null;world.uid=null;world.fail({code:'permission-denied'});assert.equal(log.renders+log.notices,0,'no user for a moment');
  world.uid='a';world.fail({code:'permission-denied'});assert.equal(log.notices,1,'a real refusal is still reported');
  run.resubscribeTrip();assert.deepEqual(log.opened,['t1','t1']);assert.equal(log.closed,1);
});
test('QA round 3, finding 12: a save that finishes after another trip is open does not become that trip\'s baseline',async()=>{
  const make=new Function('world',`let lastSyncedSnapshot=null,saveInFlight=Promise.resolve(),pendingSyncCount=0,myTrips=[];
    const normalizeProposalLifecycle=()=>({}),clone=v=>JSON.parse(JSON.stringify(v)),ensureTripDocSynced=async()=>false,syncTripState=async(id,base,snapshot)=>snapshot,
      render=()=>{},notify=()=>{},cloudFailureMessage=()=>'',currentUid=()=>'a',currentEmail=()=>'',listMyTrips=async()=>[];
    let state;\n${appFunction('save')}\nreturn {save:trip=>{state={trip};save()},open:trip=>{state={trip}},done:()=>saveInFlight,baseline:()=>lastSyncedSnapshot?.trip.id||null}`);
  const same=make({});same.save({id:'A'});await same.done();assert.equal(same.baseline(),'A');
  const switched=make({});switched.save({id:'A'});switched.open({id:'B'});await switched.done();assert.equal(switched.baseline(),null,'B is new: everything in it must still be created');
});
test('QA round 3, finding 13: switching or starting a trip leaves the create screen behind',async()=>{
  const make=new Function(`const dcUi={step:'where',error:'x',mediaError:'y',viewing:'z',busy:true,run:0};let unsubscribeTrip=null,lastSyncedSnapshot,bufferedRemoteState,state;
    const route=()=>{},openTrip=()=>{},notify=()=>{},render=()=>{},ensureTrip=()=>{},clone=v=>v,EMPTY={};
    ${appFunction('resetDailyScreen')}\n${appFunction('switchTrip')}\n${appFunction('startNewTripFlow')}\nreturn {dcUi,switchTrip,startNewTripFlow}`);
  for(const go of [run=>run.switchTrip('B'),run=>run.startNewTripFlow()]){const run=make();await go(run);assert.deepEqual([run.dcUi.step,run.dcUi.error,run.dcUi.viewing,run.dcUi.busy,run.dcUi.run],['','','',false,1])}
});
test('QA round 4, finding 14: a create that ends after the trip was switched changes nothing, and a create in the second trip is not disturbed',async()=>{
  const make=new Function('world',`const dcUi={step:'',where:'here',error:'',mediaError:'',busy:false,viewing:'',run:0};let state={trip:{id:'A'},items:[]};
    const navigator={onLine:true},today=()=>'2026-12-23',dcPlanPoints=()=>[],dcVenue=()=>'',dcLocate=()=>{},dcLocationMessage=()=>'',dcOffered=()=>({}),dcDaily=()=>state.trip.id,
      dcChallengeRequest=async()=>({here:null}),render=()=>{world.renders++},sleep=async()=>{},dcAddOffer=(daily,challenge)=>[daily,challenge],dcCommit=entry=>world.commits.push(entry),
      generateDailyChallenge=({trip})=>new Promise((resolve,reject)=>world.calls.push({trip:trip.id,resolve,reject}));
    ${appFunction('resetDailyScreen')}\n${appFunction('dcCreate')}\nreturn {dcUi,dcCreate,open:id=>{resetDailyScreen();state={trip:{id},items:[]}}}`);
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  for(const end of ['resolve','reject']){
    const world={renders:0,commits:[],calls:[]},run=make(world);
    const first=run.dcCreate();await tick();run.open('B');assert.equal(run.dcUi.busy,false);
    const second=run.dcCreate();await tick();assert.deepEqual(world.calls.map(c=>c.trip),['A','B']);
    const renders=world.renders;
    world.calls[0][end](end==='resolve'?{challenge:'for A'}:new Error('late'));await first;
    assert.deepEqual([world.commits.length,world.renders,run.dcUi.step,run.dcUi.busy,run.dcUi.error],[0,renders,'creating',true,''],end);
    world.calls[1].resolve({challenge:'for B'});await second;
    assert.deepEqual(world.commits,[['B','for B']]);assert.equal(run.dcUi.busy,false);
  }
});
test('QA round 4, finding 15: the sign-in is left where getAuth() keeps it, and an offline start with a saved trip still opens',async()=>{
  assert(!/setPersistence|browserLocalPersistence/.test(read('../src/main.js').replace(/\/\/.*$/gm,'')));
  assert(read('../src/firebase.js').includes('getAuth(firebaseApp)'),'default persistence: IndexedDB first');
  const offline=await bootMain({online:false});assert.equal(offline.app.innerHTML,'','waits for the saved sign-in');
  await offline.user('a');assert.equal(offline.app.innerHTML,'APP');assert.equal(offline.login(),false);
});
//@@TESTS@@

let failed=0;
for(const [name,fn] of tests){try{await fn();console.log('PASS:',name)}catch(error){failed++;console.error('FAIL:',name,'\n',error.stack||error.message)}}
if(failed){console.error(`${failed} failed`);process.exit(1)}
console.log(`release-1-4: ${tests.length} tests passed`);
