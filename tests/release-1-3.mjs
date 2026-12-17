// Release 1.3 -- Today after the trip, plus the fixes listed in docs/versions/V7/1.3/PROMPT_FOR_CLAUDE_CODE_1_3_...KICKOFF_V1.md (Parts A-D).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {afterTripModel,endedAgoText,nextTripOf,welcomeText} from '../src/today-after-trip.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/release-1-1.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);

test('the version is 1.3 and this file is in the suite',()=>{
  assert.equal(pkg.version,'1.3');assert(pkg.scripts.test.includes('node tests/release-1-3.mjs'));
});

test('Part B1: every game page that prints its rules has the closed "איך משחקים" row, whatever the length',()=>{
  assert(app.includes("function gameDescription(game){const text=String(game.instructions||'');return text?`<details class=\"game-rules\"><summary>איך משחקים</summary>"));
  assert(!/text\.length>200/.test(app));
});
test('Part B2: the Imposter secret card is bigger, with ONE rule for imposter and players (0.9.8)',()=>{
  const small=/\.im-secret small\{font-size:(\d+)px\}/.exec(css),big=/\.im-secret b\{font-size:(\d+)px/.exec(css);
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
  assert.equal(names.length,8);assert.equal(new Set(names).size,8,'eight different icons');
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
  const restored=now.replace(guard,'').replace(".join(', ')",".join('، ')"); // L1 (Part C) changed the comma between several destination countries; nothing else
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
//@@TESTS@@

let failed=0;
for(const [name,fn] of tests){try{await fn();console.log('PASS:',name)}catch(error){failed++;console.error('FAIL:',name,'\n',error.message)}}
if(failed){console.error(`${failed} failed`);process.exit(1)}
console.log(`release-1-3: ${tests.length} tests passed`);
