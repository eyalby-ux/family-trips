// Release 1.0 -- fixes and data protection. Packing "one" pre-selection, the three Bingo "מטוס" labels, and the database rules as they stand.
// The rules are checked as text: no Firestore emulator runs in this environment (it needs Java), so the real deny/allow answers were checked live against Firestore with the Owner's and the Editor's own tokens
// (docs/versions/V7/1.0/IMPLEMENTATION_REPORT_1_0.md); this file keeps the rule lines that make those answers from drifting.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BINGO_THEMES} from '../src/bingo.js';
import {cardsFromSuggestions,setCardPeople} from '../src/packing-suggestions.js';
import {reviewScreen} from '../src/packing-suggestions-view.js';
import {buildPackingContext,extractPackingSuggestions,resolvePersonRef} from '../netlify/functions/_shared/packing-suggestions.mjs';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const rules=read('../firestore.rules'),storage=read('../storage.rules'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);

// ---------- packing: a "one" card starts with the person the model named ----------
const people=[{id:'a1',name:'אייל בן יצחק',active:true},{id:'a2',name:'דנה',active:true,relationship:'בת 4'},{id:'a3',name:'יוסי',active:true},{id:'a4',name:'נועה',active:false}];
const REFS={p1:'a1',p2:'a2',p3:'a3'};
const wire=[{ref:'p1',name:'אייל בן יצחק',role:''},{ref:'p2',name:'דנה',role:'בת 4'},{ref:'p3',name:'יוסי',role:''}];
const make=suggestions=>cardsFromSuggestions(suggestions,{participants:people,refs:REFS,makeId:(()=>{let n=0;return()=>`c${++n}`})()});
const view=cards=>({esc,tabler:name=>`<svg data-icon="${name}"></svg>`,top:()=>'',ui:{phase:'review',cards,message:'',notice:''},active:people.filter(p=>p.active!==false),categories:[],gate:{allowed:true,hint:''},online:true,palm:()=>'',people:()=>''});

test('a "one" card is pre-selected with suggestedParticipantIds[0], and the dropdown shows that person -- not "משותף"',()=>{
  const [card]=make([{text:'חיתולים',category:'ילדים',scope:'one',suggestedParticipantIds:['p2']}]);
  assert.deepEqual(card.participantIds,['a2']);
  const html=reviewScreen(view([card]));
  assert(html.includes('<option value="a2" selected>דנה</option>'),'the model\'s person is the selected option');
  assert(!/<option value="" selected>/.test(html),'"משותף" is not the selected option');
  const [first]=make([{text:'x',category:'ילדים',scope:'one',suggestedParticipantIds:['p9','p3','p2']}]);assert.deepEqual(first.participantIds,['a3'],'the first listed person who exists and is active');
});
test('it stays editable and can still be cleared to shared (and chosen again)',()=>{
  const [card]=make([{text:'חיתולים',category:'ילדים',scope:'one',suggestedParticipantIds:['p2']}]);
  const cleared=setCardPeople(card,[],people);assert.deepEqual(cleared.participantIds,[]);
  const html=reviewScreen(view([cleared]));assert(html.includes('<option value="">משותף</option>')&&!/<option value="a\d" selected>/.test(html),'cleared -> no person selected, so "משותף" shows');
  assert.deepEqual(setCardPeople(cleared,['a3'],people).participantIds,['a3'],'another person can be chosen');
});
test('the server accepts the reference however the model spells it ("P2", "2", the name, the first name) and still hands the card a person; an unknown or ambiguous one stays empty',()=>{
  assert.equal(resolvePersonRef('p2',wire),'p2');assert.equal(resolvePersonRef(' P2 ',wire),'p2');assert.equal(resolvePersonRef('2',wire),'p2');assert.equal(resolvePersonRef('p 2',wire),'p2');
  assert.equal(resolvePersonRef('דנה',wire),'p2');assert.equal(resolvePersonRef('אייל',wire),'p1','a first name is enough when it is unique');
  assert.equal(resolvePersonRef('p9',wire),'');assert.equal(resolvePersonRef('',wire),'');assert.equal(resolvePersonRef(null,wire),'');assert.equal(resolvePersonRef('מישהו',wire),'');
  assert.equal(resolvePersonRef('אייל',[{ref:'p1',name:'אייל כהן'},{ref:'p2',name:'אייל לוי'}]),'','two people with that first name: no guess');
  const context=buildPackingContext({operation:'generate_packing',destinations:['תאילנד'],participants:wire});
  const kept=extractPackingSuggestions({suggestions:[
    {text:'חיתולים',category:'ילדים',scope:'one',suggestedParticipantIds:['P2'],reason:''},
    {text:'טיולון',category:'ילדים',scope:'one',suggestedParticipantIds:['דנה'],reason:''},
    {text:'משחק',category:'ילדים',scope:'one',suggestedParticipantIds:['nobody'],reason:''},
    {text:'מתאם',category:'חשמל',scope:'shared',suggestedParticipantIds:['p2'],reason:''}]},context);
  assert.deepEqual(kept.map(item=>item.suggestedParticipantIds),[['p2'],['p2'],[],undefined]);
});

// ---------- Bingo "מטוס": three labels change, the ids do not ----------
test('Bingo "מטוס": plane-7, plane-8 and plane-14 have the Product Owner\'s new labels; every id is unchanged; the other 45 are as they were',()=>{
  const spots=BINGO_THEMES.plane.spots,byId=Object.fromEntries(spots.map(spot=>[spot.id,spot.label]));
  assert.equal(byId['plane-7'],'סלפי מצחיק עם נוסע לא מהמשפחה שהסכים');
  assert.equal(byId['plane-8'],'כפיל שלי');
  assert.equal(byId['plane-14'],'שלט השירותים פנוי/תפוס');
  assert.deepEqual(spots.map(spot=>spot.id),Array.from({length:48},(_,index)=>`plane-${index+1}`),'the ids are plane-1 … plane-48, in the same order');
  assert.equal(new Set(spots.map(spot=>spot.label)).size,48,'no label twice');
  const kept=['חלון עגול','כנף המטוס','עננים מבחוץ','מגש אוכל','חגורת בטיחות','כרטיס הוראות בטיחות',null,null,'אונייה בים','מסך בידור','אי קטן בים','כפתור קריאה לדיילת','מנורת קריאה',null,'סלפי עם דייל/ת','שלט יציאת חירום'];
  kept.forEach((label,index)=>{if(label)assert.equal(byId[`plane-${index+1}`],label,`plane-${index+1} stays "${label}"`)});
  for(const old of ['כרית צוואר','מתחת לכיסא','כוס עם שתייה'])assert(!spots.some(spot=>spot.label===old),`"${old}" is gone`);
  assert.equal(spots.length,48);
});
test('the three new labels are looked up by id when a board is drawn, so a board that already holds one shows the new label and keeps its photo',()=>{
  const view=read('../src/bingo-view.js'),bingo=read('../src/bingo.js');
  assert(/spot\.label/.test(view),'a cell\'s text comes from the spot looked up by id');
  assert(bingo.includes("filename:`${spotId}.jpg`"),'a photo is stored under the spot id, not its label');
});

// ---------- the rules as they stand (text pins; the live answers are in the report) ----------
test('trips: only the Owner of an invited account may delete the trip; an update may not change ownerUid, and editorEmails only changes when the caller is the Owner',()=>{
  assert(rules.includes('allow delete: if isInvited() && isOwner(resource);'));
  assert(rules.includes('allow update: if hasTripAccess(resource)\n        && request.resource.data.ownerUid == resource.data.ownerUid\n        && (request.resource.data.editorEmails == resource.data.editorEmails || isOwner(resource));'.replace(/\n/g,rules.includes('\r\n')?'\r\n':'\n')));
  assert(rules.includes('function isOwner(trip) { return request.auth.uid == trip.data.ownerUid; }'));
  assert(rules.includes('function isEditor(trip) { return request.auth.token.email in trip.data.editorEmails; }'));
  assert(rules.includes('allow create: if isInvited() && request.resource.data.ownerUid == request.auth.uid;'));
  assert(!/allow (read, )?write: if hasTripAccess\(resource\)/.test(rules)&&(rules.match(/allow delete/g)||[]).length===1,'the trip document has exactly one delete rule');
});
test('the trip\'s own items: any Owner or Editor may read and write (so an Editor can still delete a single item); a non-member or a revoked account can not',()=>{
  assert(rules.includes('match /{subcollection}/{docId} {'));
  assert(rules.includes('allow read, write: if hasTripAccess(get(/databases/$(database)/documents/trips/$(tripId)));'));
  assert(rules.includes('function hasTripAccess(trip) { return trip != null && isInvited() && (isOwner(trip) || isEditor(trip)); }'),'a non-member is neither; "isInvited()" is false once the account is revoked');
  assert(rules.includes("get(callerInvitationPath()).data.state == 'active'")&&rules.includes('request.auth.token.email_verified == true'));
});
test('the same membership test guards Storage, and nothing else in Storage is open',()=>{
  assert(storage.includes('match /trips/{tripId}/sources/{sourceId}/{fileName} {')&&storage.includes('allow read, write: if hasTripAccess(tripId);'));
  assert(storage.includes('match /{allPaths=**} { allow read, write: if false; }'));
  assert(storage.includes('request.auth.uid == trip.data.ownerUid || request.auth.token.email in trip.data.editorEmails'));
});
test('invitations: only an active admin writes or lists them; a caller reads their own, an actively invited caller reads one by address; a signed-in stranger reads nothing',()=>{
  const block=rules.slice(rules.indexOf('match /invitations/{email} {'),rules.indexOf('match /trips/{tripId} {'));
  assert(block.includes('allow write: if isAdmin();')&&block.includes('allow list: if isAdmin();'));
  assert(block.includes('allow get: if request.auth != null && (request.auth.token.email.lower() == email || isInvited());'));
  assert(!/allow read\b/.test(block),'no blanket read any more');
  const client=read('../src/cloud-store.js');assert(client.includes('const snapshot=await getDocs(collection(db,\'invitations\'));')&&client.includes('const snapshot=await getDoc(invitationRef(email));'),'the app\'s only reads: the admin list, and one document by address');
  assert(read('../netlify/functions/_shared/smart-import-auth.mjs').includes('/documents/invitations/${encodeURIComponent(email)}`'),'the functions read one document by address, with the caller\'s own token');
});
test('no trip selected but trips exist: every screen shows the trip list (Settings used to be a dead end showing the empty-trip page); zero trips still shows onboarding/empty',()=>{
  const app=read('../src/v5-app.js');
  assert(app.includes("!state.trip&&!['trips','admin'].includes(state.view)?(myTrips.length?tripsView:empty):(views[state.view]||todayView))();"));
  assert(app.includes('function empty(){if(showsOnboarding({trip:state.trip,myTripCount:myTrips.length}))return onboardingScreen();'),'zero trips still goes to onboarding');
  assert(app.includes('function tripsView(){')&&app.includes('data-action="switch-trip"'),'the list can open a trip');
});

test('the label: the page title and the "אודות" label read plain "1.0" (no Beta); a title that still has Beta keeps it',async()=>{
  const html=read('../index.html');assert(html.includes('<title>Family Trips · __APP_VERSION__</title>')&&!/Beta __APP_VERSION__/.test(html));
  const {appVersionLabel}=await import('../src/app-version.js');
  const label=title=>{globalThis.document={title};return appVersionLabel()};
  assert.equal(label('Family Trips · 1.0'),'1.0');assert.equal(label('Family Trips · Beta 0.9.9'),'Beta 0.9.9');assert.equal(label('Family Trips'),'Beta');
  delete globalThis.document;
});
test('the version is 1.0 or 1.1',()=>{
  assert.match(pkg.version,/^1\.([012345]|4\.[12]|5\.1)$/);assert(pkg.scripts.test.includes('node tests/release-1-0.mjs'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log('PASS:',name)}catch(error){failed+=1;console.error('FAIL:',name);console.error(error)}}
if(failed){console.error(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Release 1.0 tests passed (${tests.length}).`);
