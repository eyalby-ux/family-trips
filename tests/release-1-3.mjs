// Release 1.3 -- Today after the trip, plus the fixes listed in docs/versions/V7/1.3/PROMPT_FOR_CLAUDE_CODE_1_3_...KICKOFF_V1.md (Parts A-D).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {isPrivateIp,convertTiffToPng,MAX_TIFF_PIXELS} from '../netlify/functions/smart-import.mjs';
import {ADDRESS_PATTERN} from '../netlify/functions/admin-delete-account.mjs';
import UTIF from 'utif2';
import {emptyImposter,newGame as imNewGame,secretFor as imSecret,setPool as imSetPool,normalizeImposterData} from '../src/imposter.js';
import {tripStats} from '../src/timeline-view.js';
import {afterTripModel,endedAgoText,nextTripOf,welcomeText} from '../src/today-after-trip.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/release-1-1.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);

test('the version is 1.3 and this file is in the suite',()=>{
  assert(['1.3','1.4','1.4.1','1.4.2','1.5','1.5.1'].includes(pkg.version));assert(pkg.scripts.test.includes('node tests/release-1-3.mjs'));
});

test('Part B1: every game page that prints its rules has the closed "איך משחקים" row, whatever the length',()=>{
  assert(app.includes("function gameDescription(game){const text=String(game.instructions||'');return text?`<details class=\"game-rules\"><summary>איך משחקים</summary>"));
  assert(!/text\.length>200/.test(app));
});
test('Part B2: the Imposter secret card is bigger, with ONE rule for imposter and players (0.9.8)',()=>{
  const small=/\.im-secret small\{font-size:(\d+)px\}/.exec(css),big=/\.im-secret b\{font-size:(\d+)px/.exec(css);// the plain 56px rule stays as the cap of the clamp() below it
  assert(small&&Number(small[1])>=20&&big&&Number(big[1])>=48);
  assert(!/\.im-secret\.hint|\.im-private\.imposter|\.im-secret\[/.test(css),'nothing selects the imposter apart');
  assert(read('../src/styles.css').includes('overflow-wrap:anywhere'),'a long word still wraps');
});

test('Part C: L1 Hebrew comma, L4 "מחיקת הטיול", L6 next-step texts, L7 loader wording and no disabled button, L8 one spelling',()=>{
  assert(!app.includes('،')&&app.includes(".join(', ')"));
  assert(app.includes("settingsRow('מחיקת הטיול','',{page:'delete',danger:true})"));
  assert(app.includes('אין הוצאות עדיין. כדי להוסיף: כפתור ההוספה (+) בתחתית המסך, ואז "הוצאה".')&&app.includes('עדיין לא סומנו העברות. כשמעבירים כסף, אפשר לסמן כאן שההעברה בוצעה.'));
  assert(!app.includes('אין צורך לסגור את המסך')&&app.split('אפשר להמתין כאן.').length-1===3);
  const analyzing=app.slice(app.indexOf('function analyzingModal'),app.indexOf('function analyzingModal')+900);assert(!analyzing.includes('disabled'));
  assert(!/קניה|קנייה/.test(app),'one spelling of קניות in the screens');
});
test('Part C: L2 text sizes and a 44px-wide stay chip, L3 the fade on the Documents chips',()=>{
  assert(/\.tl-stat-l,\.tl-stays-names,\.tl-lane-text\{font-size:13px\}/.test(css)&&/\.wk-more\{font-size:13px/.test(css)&&css.includes('.tl-seg::after{inset:-9px -7px}'));
  assert(css.includes('.doc-filters{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 16px)'));
});
test('Part C: L9 every game has its own icon, all from the icon set the app has',()=>{
  const map=/GAME_ICON_NAMES=\{([^}]*)\}/.exec(app)[1];const names=[...map.matchAll(/:'([a-z]+)'/g)].map(m=>m[1]);
  assert.equal(names.length,9);assert.equal(new Set(names).size,9,'nine different icons (1.4 added the Daily Challenge)');
  for(const name of names)assert(new RegExp('\\n  '+name+':').test(app),name+' exists in TABLER');
  assert(app.includes("tabler(GAME_ICON_NAMES[game.id]||'dice')"));
});

// ---------- Part D: Today after the trip ----------
const people=[{id:'a',name:'אייל'},{id:'b',name:'נועה'},{id:'c',name:'יוסי'},{id:'d',name:'מיכל',active:false}];
const money=value=>'₪'+Math.round(value);
const base=over=>({trip:{id:'t1',name:'תאילנד 2027',startDate:'2027-01-07',endDate:'2027-01-28',destinationCountries:['תאילנד']},todayKey:'2027-02-02',participants:people,items:[{type:'hotel'},{type:'hotel'},{type:'flight'}],
  expenses:[{id:'e1',receipt:{path:'x'}},{id:'e2'},{id:'e3'}],tasks:[{done:false},{done:true}],totalHome:48350,hasEntries:true,suggestions:[{fromId:'c',toId:'b',amount:840},{fromId:'a',toId:'b',amount:400}],money,
  bingoBoards:9,stories:2,trips:[],rangeText:(from,to)=>from+' – '+to,...over});
test('Part D: a trip that has NOT ended gets no after-trip model (before, during, no dates, no end date)',()=>{
  for(const todayKey of ['2026-12-20','2027-01-07','2027-01-15','2027-01-28'])assert.equal(afterTripModel(base({todayKey})),null,todayKey);
  assert.equal(afterTripModel(base({trip:{id:'t',name:'x'}})),null);
  assert.equal(afterTripModel(base({trip:{id:'t',name:'x',startDate:'2027-01-07'}})),null);
});
test('Part D regression: todayView is byte-for-byte the 1.2 one apart from the guard (and the L1 comma), so a trip that has not ended looks exactly as in 1.2',()=>{
  const cut=s=>{const a=s.indexOf('function todayView(){');return s.slice(a,s.indexOf('// Beta 0.9.4.1: ציר הזמן redesign',a))};
  const guard="  const afterTrip=afterTripToday();if(afterTrip)return afterTrip; // Release 1.3: only a trip whose end date has passed; any other trip falls through to Today exactly as in 1.2\n";
  const now=cut(app).replace(/\r/g,'');assert(now.includes(guard),'the guard is there');
  const restored=now.replace(guard,'').replace(".join(', ')",".join('، ')") // L1 (Part C) changed the comma between several destination countries
    .replace("  // never the Daily Challenge: it has its own card on Today (1.4 QA round 2, finding 8)\n",'').replace("state.games.filter(game=>game.id!==DAILY_ID).sort(","[...state.games].sort(")
    .replace(/  const packing=packingHeroHtml\(.*\n/,'').replace('!packing&&','').replace('${packing}','')
    .replace(/  const countdown=countdownHtml\(.*\n/,'').replace('${countdown?countdown:`${upNextBlock}${emptyNote}`}','${upNextBlock}${emptyNote}'); // 1.4 finding 8: the free-day game is never the Daily Challenge; nothing else
  assert.equal(crypto.createHash('sha256').update(restored).digest('hex'),'7f2ecc8cfc102f33babf440c28d2d20e78ca66e76242516c9ea41a05cbb8cda9');
  assert(app.includes("function afterTripToday(){")&&app.includes("if(!model)return '';"),'no model, no change');
});
test('Part D: the header (days ago, dates, days, people marked "בטיול")',()=>{
  const m=afterTripModel(base({todayKey:'2027-02-02'}));
  assert.equal(m.header.welcome,'ברוכים השבים מתאילנד');assert.equal(m.header.ago,'הטיול הסתיים לפני 5 ימים');
  assert.equal(m.header.facts,'2027-01-07 – 2027-01-28 · 22 ימים · 3 משתתפים','the inactive participant is not counted');
  assert.equal(afterTripModel(base({todayKey:'2027-01-29'})).header.ago,'הטיול הסתיים אתמול');assert.equal(endedAgoText(2),'הטיול הסתיים לפני 2 ימים');
  assert.equal(welcomeText({name:'פסח ביוון',destinationCountries:['יוון','בולגריה']}),'ברוכים השבים מפסח ביוון');assert.equal(welcomeText({}),'ברוכים השבים');
});
test('Part D: all three rows to close, in order, with the settle lines (2 at most, then "+N") and the total on the chip',()=>{
  const m=afterTripModel(base());
  assert.equal(m.heading,'נשארו 3 דברים לסגור');assert.deepEqual(m.rows.map(r=>r.key),['settle','receipts','tasks']);
  assert.equal(m.rows[0].detail,'יוסי ← נועה ₪840 · אייל ← נועה ₪400');assert.equal(m.rows[0].value,'₪1240');
  assert.equal(m.rows[1].value,'2','expenses with no receipt');assert.equal(m.rows[2].value,'1','open tasks');
  const three=afterTripModel(base({suggestions:[{fromId:'a',toId:'b',amount:1},{fromId:'b',toId:'c',amount:2},{fromId:'c',toId:'a',amount:3}]}));
  assert(three.rows[0].detail.endsWith(' · +1'));
});
test('Part D: a row that does not apply is left out; "הכול סגור" when nothing is left',()=>{
  const one=afterTripModel(base({suggestions:[],expenses:[{receipt:{}}],tasks:[{done:false}]}));assert.deepEqual(one.rows.map(r=>r.key),['tasks']);assert.equal(one.heading,'נשאר דבר אחד לסגור');
  const none=afterTripModel(base({suggestions:[],expenses:[{receipt:{}}],tasks:[{done:true}]}));assert.equal(none.closed,true);assert.equal(none.rows.length,0);assert.equal(none.heading,'');
});
test('Part D: no expenses at all, no saved Bingo boards, no saved stories: those parts are left out',()=>{
  const m=afterTripModel(base({expenses:[],suggestions:[],hasEntries:false,bingoBoards:0,stories:0,tasks:[]}));
  assert(!m.tiles.some(t=>t.key==='total')&&m.links.length===0&&m.rows.length===0);
  const bare=afterTripModel(base({items:[],hasEntries:false,bingoBoards:0,stories:0}));assert.equal(bare.tiles.length,0);
  const full=afterTripModel(base());assert.deepEqual(full.tiles.map(t=>t.key),['hotels','flights','total']);assert.equal(full.tiles[2].value,'₪48350');
  assert.deepEqual(full.links.map(l=>l.title+' '+l.value),['לוחות בינגו 9 לוחות','סיפורים שמורים 2 סיפורים']);
});
test('Part D: the next-trip card (upcoming, in progress, none, ended ones ignored; the nearest start wins)',()=>{
  const trips=[{id:'t1',name:'עצמו',startDate:'2027-01-07',endDate:'2027-01-28'},{id:'old',name:'ישן',startDate:'2026-01-01',endDate:'2026-01-10'},{id:'far',name:'רחוק',startDate:'2027-06-01',endDate:'2027-06-09'},{id:'near',name:'פסח ביוון',startDate:'2027-03-20',endDate:'2027-03-27'}];
  assert.deepEqual(afterTripModel(base({trips})).next,{id:'near',name:'פסח ביוון',label:'הטיול הבא · בעוד 46 ימים'});
  assert.equal(nextTripOf([...trips,{id:'now',name:'עכשיו',startDate:'2027-01-30',endDate:'2027-02-10'}],'t1','2027-02-02').label,'הטיול הבא · מתקיים עכשיו');
  assert.equal(nextTripOf([{id:'m',name:'מחר',startDate:'2027-02-03',endDate:'2027-02-05'}],'t1','2027-02-02').label,'הטיול הבא · מחר');
  assert.equal(afterTripModel(base({trips:[trips[0],trips[1]]})).next,null);
});
test('Part D: the screen is wired: rows and links go to the right place, the app never switches trips by itself, nothing is deleted',()=>{
  assert(app.includes('data-action="after-trip-balances"')&&app.includes("action==='after-trip-balances'){route('expenses');expenseGroupMode='participant'"));
  assert(app.includes('data-route="expenses"')&&app.includes('data-route="tasks"')&&app.includes('data-action="switch-trip" data-id="${esc(model.next.id)}"'));
  const body=app.slice(app.indexOf('function afterTripToday'),app.indexOf('function todayView'));assert(!/state\.[a-zA-Z]+\s*=[^=]|delete |splice|\.filter\(.*state\./.test(body.replace(/state\.view/g,'')),'the screen only reads');
  assert(!body.includes('switchTrip(')&&!body.includes('openTrip('));
  assert(css.includes('.ta-hero{')&&css.includes('.ta-next{'));
});

// ---------- Part A (approved by the PO 2026-12-17: findings 4, 5, 9, 6a, 6b) ----------
test('Part A #4: IPv4-in-IPv6, NAT64, carrier-grade NAT and benchmark ranges are private; public addresses are not',()=>{
  for(const a of ['::ffff:127.0.0.1','::ffff:7f00:1','::ffff:10.1.2.3','64:ff9b::a00:1','100.64.0.1','100.127.255.255','198.18.0.1','198.19.9.9','::127.0.0.1','::1','10.0.0.1','192.168.1.1','169.254.169.254','fd00::1'])assert.equal(isPrivateIp(a),true,a);
  for(const a of ['8.8.8.8','100.63.0.1','100.128.0.1','198.20.0.1','2606:4700::1111','::ffff:8.8.8.8','64:ff9b::808:808','2001:db8::1'])assert.equal(isPrivateIp(a),false,a);
});
const tiff=(w,h)=>{const buf=new Uint8Array(UTIF.encodeImage(new Uint8Array(2*2*4).fill(200),2,2)),dv=new DataView(buf.buffer),le=buf[0]===0x49,off=dv.getUint32(4,le),n=dv.getUint16(off,le);
  for(let i=0;i<n;i++){const e=off+2+i*12,tag=dv.getUint16(e,le);if(tag===256)dv.setUint16(e+8,w,le);if(tag===257)dv.setUint16(e+8,h,le)}return buf};
test('Part A #5: a TIFF that declares more than 40 megapixels is refused before it is decoded; a normal one still converts',async()=>{
  assert.equal(MAX_TIFF_PIXELS,40_000_000);
  await assert.rejects(()=>convertTiffToPng(tiff(60000,60000)),error=>error.status===422&&/too large/.test(error.message));
  const png=await convertTiffToPng(tiff(2,2).slice());assert(png&&png.length>0||png?.byteLength>0);
});
test('Part A #9: admin-delete-account accepts one plain address only and never returns raw text on a 500',()=>{
  for(const a of ['a@b.co','first.last+tag@mail.example.com','x_y%z@sub.domain.org'])assert(ADDRESS_PATTERN.test(a),a);
  for(const a of ['a/b@x.com','a@b.com/../x','a b@x.com','a@b','a@@b.com','','a@b.com\n','../../trips@x.com'])assert(!ADDRESS_PATTERN.test(a),JSON.stringify(a));
  const fn=fs.readFileSync(new URL('../netlify/functions/admin-delete-account.mjs',import.meta.url),'utf8');
  assert(fn.includes("status>=500?'Account deletion could not be completed.'")&&fn.includes('ADDRESS_PATTERN.test(targetEmail)'));
});
test('Part A #6a/#6b: framing refused (enforced) and a full CSP in Report-Only form, no enforced CSP beyond frame-ancestors',()=>{
  const toml=fs.readFileSync(new URL('../netlify.toml',import.meta.url),'utf8');
  assert(toml.includes('X-Frame-Options = "DENY"')&&toml.includes('Content-Security-Policy = "frame-ancestors \'none\'"'));
  const ro=/Content-Security-Policy-Report-Only = "([^"]*)"/.exec(toml)?.[1]||'';
  for(const part of ["default-src 'self'","script-src","connect-src","frame-ancestors 'none'","object-src 'none'"])assert(ro.includes(part),part);
  assert.equal((toml.match(/^\s*Content-Security-Policy = /gm)||[]).length,1,'the only enforced policy is frame-ancestors');
});

// ---------- QA round 1 fixes (docs/versions/V7/1.3/QA_RESULTS_1_3_ROUND1_V1.md, section A) ----------
test('QA r1 #19: the hotels chip counts a hotel that has a date but no check-out',()=>{
  const trip={startDate:'2026-12-10',endDate:'2026-12-16'};const hotel=n=>({id:'h'+n,type:'hotel',startAt:'2026-12-10T14:00'});
  assert.equal(tripStats([1,2,3,4].map(hotel),[],trip).hotels,4);
  assert.equal(tripStats([hotel(1)],[{type:'hotel'},{type:'hotel'}],trip).hotels,2,'never fewer than the real stays');
  assert.equal(tripStats([{id:'h',type:'hotel',startAt:'2027-05-01T14:00'}],[],trip).hotels,0,'a hotel outside the trip is not counted');
});
test('QA r1 #18/#16/#26/#7e/cache: comma, closed rules rows with a chevron, wrapping rules, full-width cards, live trips list',()=>{
  assert(app.includes("return countries.map(esc).join(', ')")&&!app.includes("const arrow="));
  for(const f of ['imposter-view','twenty-one-view'])assert(read('../src/'+f+'.js').includes('<details class="game-rules"><summary>איך משחקים</summary>'),f);
  assert(app.includes("'game-20-questions':'wand'"),'21 שאלות no longer has an ⓘ icon that looks like a help button');
  for(const rule of ['.game-rules>summary::after','.warning-row{flex-wrap:wrap','.review-doc bdi{display:inline-block}','.ta-row,.ta-link,.ta-next{width:100%'])assert(css.includes(rule),rule);
  assert(app.includes('const mine=myTrips.find(entry=>entry.id===tripId);if(mine)Object.assign(mine,{name:state.trip.name,startDate:state.trip.startDate'));
});
test('Imposter: ONE "איך משחקים" row holds the description and the numbered steps; no second section below',()=>{
  const v=read('../src/imposter-view.js');
  assert.equal(v.split('<summary>איך משחקים</summary>').length-1,1);
  assert.equal(v.split('<h3>איך משחקים</h3>').length-1,0,'the lower section is gone');
  assert(/<summary>איך משחקים<\/summary><p class="game-description">[^]*?<ol class="im-how">[^]*?<\/ol><\/details>/.test(v),'steps inside the row');
});
test('Imposter round 2: "עם רמז" is the default; "בלי רמז" shows the imposter no hint and the imposter never starts the round',()=>{
  const players=[1,2,3].map(i=>({id:'p'+i,name:'n'+i})),pool=()=>imSetPool(emptyImposter(),{pairs:[{word:'ים',hint:'מים'},{word:'הר',hint:'גובה'}]});
  assert.equal(emptyImposter().clue,true);assert.equal(normalizeImposterData({}).clue,true);assert.equal(normalizeImposterData({clue:false}).clue,false);
  const withClue=imNewGame(pool(),{players,laps:2});assert.equal(withClue.session.clue,true);assert.equal(imSecret(withClue.session,withClue.session.imposterId).text,withClue.session.hint);
  for(let i=0;i<400;i++){
    const data={...pool(),clue:false},game=imNewGame(data,{players,laps:2,random:Math.random}),s=game.session;
    assert.equal(s.clue,false);assert.notEqual(s.order[0],s.imposterId,'the imposter does not start');assert.equal(s.order.length,3);assert.equal(new Set(s.order).size,3);
    const secret=imSecret(s,s.imposterId);assert.equal(secret.text,'');assert(!secret.text.includes(s.hint)&&!secret.label.includes('הרמז'));
    assert.equal(imSecret(s,s.order[0]).text,s.word,'a player still sees the word');
  }
  const v=read('../src/imposter-view.js');
  assert(v.includes('המתחזה רואה רמז (קטגוריה) או לא רואה כלום.')&&v.includes('בלי רמז, המתחזה לא מתחיל את הסבב.')&&v.includes('data-action=\"im-clue\"'));
  assert(app.includes("action==='im-clue')imCommit({...data,clue:button.dataset.v!=='false'})"));
  assert(v.includes("session.clue===false?'':"),'the reveal and result screens do not print a hint that was never given');
});
test('Imposter round 2: the action button clears the bottom bar, a long word shrinks, the title is bigger and bold',()=>{
  for(const rule of ['padding-bottom:calc(28px + env(safe-area-inset-bottom))','.im-secret b{font-size:clamp(30px,13vw,56px)}','bottom:calc(98px + env(safe-area-inset-bottom))','font-size:32px;font-weight:800'])assert(css.includes(rule),rule);
});
test('QA round 3 finding 1: a long participant name wraps and the row keeps its width',()=>{
  for(const rule of ['.participant-item{grid-template-columns:minmax(0,1fr);min-width:0}','.participant-main b{white-space:normal;overflow-wrap:anywhere}'])assert(css.includes(rule),rule);
});
test('QA round 3 finding 4: ניקוד only where needed; matching ignores it; room for it',async()=>{
  const {extractImposterPairs,hintGivesAway,imposterPairsSystemPrompt}=await import('../netlify/functions/_shared/imposter-pairs.mjs');
  assert(imposterPairsSystemPrompt.includes('ONLY to a word or hint that could be read two ways'));
  assert(hintGivesAway('סֵפֶר','ספר'),'a hint equal to the word still gives it away with ניקוד');
  const raw={pairs:Array.from({length:10},(_,i)=>({word:'מִילָה'+'אבגדהוזחטי'[i],hint:'רמז'+'אבגדהוזחטי'[i]}))};
  assert.equal(extractImposterPairs(raw,[]).pairs.length,10);
  assert.equal(extractImposterPairs(raw,['מילהא']).pairs.length,9,'the recent list matches the plain word');
});
//@@TESTS@@

let failed=0;
for(const [name,fn] of tests){try{await fn();console.log('PASS:',name)}catch(error){failed++;console.error('FAIL:',name,'\n',error.message)}}
if(failed){console.error(`${failed} failed`);process.exit(1)}
console.log(`release-1-3: ${tests.length} tests passed`);
