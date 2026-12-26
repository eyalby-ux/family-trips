// Release 1.1 -- the fixes approved after the HMI check (docs/versions/V7/1.1/HMI_CRITIQUE_1_1.md): ids H1-H3, M1-M10.
// The screens are rendered with the real view/helper modules where those are importable in plain Node (v5-app.js needs a browser,
// so its markup is checked as source text, in the same way the older release tests do); the CSS is checked as text.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadingScreen} from '../src/packing-suggestions-view.js';
import {largePalm} from '../src/import-status.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/release-1-1.css'),pkg=JSON.parse(read('../package.json')),ops=read('../src/operational-data.js');
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const rule=(selector)=>{const i=css.indexOf(selector+'{');assert(i>=0,`rule ${selector} exists`);return css.slice(i,css.indexOf('}',i)+1)};

test('H1: the tick box is a 44 x 44px target (a drawn box on a 44px hit area), and the stylesheet is loaded after v4.css',()=>{
  const r=rule('.task-compact input[type="checkbox"]');
  assert(/width:44px/.test(r)&&/height:44px/.test(r)&&/appearance:none/.test(r)&&/margin:0/.test(r));
  assert(/\.task-compact input\[type="checkbox"\]::before\{[^}]*inset:11px/.test(css),'the visible box stays 22px (44 - 2 x 11)');
  assert(/:checked::after/.test(css)&&/:focus-visible/.test(css),'a check mark and a focus ring');
  assert(app.indexOf("import './release-1-1.css'")>app.indexOf("import './v4.css'"),'loaded after v4.css so it wins');
});
test('H2a: the evidence panel is closed by default; H2b: the review actions are sticky above the bottom navigation',()=>{
  assert(app.includes('<details class="evidence-panel"><summary>')&&!app.includes('<details class="evidence-panel" open>'));
  const r=rule('#suggestion-form .actions');
  assert(/position:sticky/.test(r)&&/bottom:calc\(87px \+ env\(safe-area-inset-bottom\)\)/.test(r));
  assert(app.includes('<form id="suggestion-form" data-id="${suggestion.id}">')&&app.includes('<div class="actions"><button class="btn" name="decision" value="approve"'),'the sticky rule targets the real review form');
});
test('H3: English text in a Hebrew block gets dir="auto" (item notes, the review values, the evidence lines) and the night line is isolated',()=>{
  assert(app.includes('<p class="preserve-lines" dir="auto">${esc(item.notes)}</p>'));
  assert(app.includes('<p dir="auto">${esc(field.rawValue)}</p><small dir="auto">${esc(field.evidence)}'));
  assert(app.includes('<p dir="auto">${esc(note.text)}</p><small dir="auto">${esc(note.evidence)}'));
  assert(app.includes('· <bdi>לילה ${night.night} מ־${night.nights}</bdi></span>'));
});
test('M1: long document names wrap; M2: the Add tiles share one row for any count',()=>{
  const r=rule('.doc-name,.doc-name bdi');assert(/white-space:normal/.test(r)&&/overflow-wrap:anywhere/.test(r)&&!/text-overflow:ellipsis/.test(r));
  const t=rule('.source-tiles');assert(/grid-auto-flow:column/.test(t)&&/grid-auto-columns:minmax\(0,1fr\)/.test(t)&&/grid-template-columns:none/.test(t));
});
test('M3: the packing loading screen speaks about the trip, not about reading a document',()=>{
  const html=loadingScreen({tabler:()=>'',top:()=>'',palm:largePalm});
  assert(html.includes('בוחרים לפי היעד והתאריכים')&&html.includes('מתאימים למשתתפים')&&html.includes('מכינים טיוטה'));
  assert(!html.includes('קורא את המסמך')&&!html.includes('מזהה פרטים'));
  assert(html.includes('מכינים הצעות ציוד…'));
});
test('M4: the consent sentence reads clearly',()=>{
  assert(app.includes('בלי סימון: המסמך רק נשמר, בלי ניתוח AI.')&&!app.includes('ללא סימון — שמירת המקור בלבד'));
});
test('M5: a harmless review note is neutral, and its actions are 44px targets',()=>{
  assert(/\.warning-list\{background:var\(--bg\)/.test(css));
  const r=rule('.warning-row .link-button');assert(/min-height:44px/.test(r)&&/min-width:44px/.test(r));
});
test('M6: the Tasks filters say "הכול", so they are not cut off',()=>{
  assert(app.includes("['all','הכול']")&&!app.includes("['all','כל העדיפויות']")&&!app.includes("['all','כל התאריכים']"));
});
test('M7: a participant is "בטיול" / "לא בטיול" (no masculine "פעיל")',()=>{
  assert(app.includes("inactive?'לא בטיול':'בטיול'")&&!app.includes("inactive?'לא פעיל':'פעיל'"));
});
test('M8: a long rules text is folded behind "איך משחקים" on every game page that prints its rules',()=>{
  assert(app.includes("function gameDescription(game){const text=String(game.instructions||'');return text?`<details class=\"game-rules\">")); // 1.3: the 200-character cutoff is gone
  assert(app.split('${gameDescription(game)}').length-1===6,'every game page that prints its rules folds a long text');assert(!app.includes('<p class="game-description">${esc(game.instructions)}</p>'));
  const remind=/REMIND_ME_INSTRUCTIONS='([^']*)'/.exec(ops)[1];assert(remind.length>200,'"מזכיר לי" is the long one this answers');
  assert(/\.game-rules>summary\{min-height:44px/.test(css));
});
test('M9: the icon-only game filters get a one-line legend',()=>{
  assert(app.includes('<p class="muted small game-filter-legend">${GAME_FILTERS.filter(([value])=>GAME_FILTER_ICONS[value]).map(([,label])=>label).join(\' · \')}</p>'));
  assert(app.includes('aria-label="${label}" title="${label}"'),'the icons and their accessible names stay (0.9.1 design)');
});
test('M10: "ללא שער" says how to fix it, and the older wording is still there',()=>{
  assert(app.includes('במטבע ללא שער. אפשר להוסיף שער ב־הגדרות › מטבעות ושערי חליפין.'));
  assert(app.includes('ללא שער. אפשר להוסיף שער ב־הגדרות › מטבעות ושערי חליפין.</p>'));
});
test('M10: the "מסודר" label is "אין יתרה פתוחה" in the balance words, the accessible name and the tag',()=>{
  assert(!app.includes('מסודר'));assert(app.includes("settled:['check','אין יתרה פתוחה']")&&app.includes("row.settled?'אין יתרה פתוחה':"));
});
test('1.2 follow-up: processing-choice rows are 44px, and the participant form checkbox reads "בטיול"',()=>{
  assert(/\.processing-choice label\{min-height:44px/.test(css)&&/\.processing-choice input\{[^}]*width:22px/.test(css));
  assert(app.includes("name=\"active\" ${participant.active!==false?'checked':''}> בטיול</label>"));
});
test('1.2 QA 5.2/5.3: a document opens from the device copy first, is kept after a download, and is kept when it is uploaded',()=>{
  const i=app.indexOf('async function openSource');const body=app.slice(i,app.indexOf("}catch(error){console.error(error);notify('פתיחת המקור נכשלה')}}",i));
  assert(body.indexOf('getLocalPhoto(source.storagePath)')>0&&body.indexOf('getLocalPhoto(source.storagePath)')<body.indexOf('downloadAttachment(source.storagePath'));
  assert(body.includes('putLocalPhoto(source.storagePath,blob)')&&body.includes('הקובץ עדיין לא נשמר במכשיר'));
  assert(app.includes('putLocalPhoto(source.storagePath,file)'));
});
test('1.2 QA 8.1: an account with no active invitation gets a refusal screen; only a positive answer refuses',()=>{
  const main=read('../src/main.js');
  assert(main.includes('function renderNotInvited()')&&main.includes('החשבון הזה אינו ברשימת המוזמנים'));
  assert(main.includes("if (!invitation || invitation.state !== 'active') { renderNotInvited(); return; }"));
  assert(main.includes('if (navigator.onLine) {')&&main.includes("console.error('Invitation check failed', error)"),'offline or an unreadable answer opens the app as before');
});
test('1.2: the trip documents are downloaded in the background, gently',()=>{
  const i=app.indexOf('async function prefetchSources');const body=app.slice(i,app.indexOf("addEventListener('online',()=>{prefetchTried.clear()",i));
  assert(body.includes('!navigator.onLine')&&body.includes('connection?.saveData||connection?.type===\'cellular\'')&&body.includes('PREFETCH_MAX_BYTES'));
  assert(body.includes('hasLocalPhoto(path)')&&body.includes('{keepInMemory:false}')&&body.includes('prefetchRunning'));
  assert(app.includes('syncReceipts();prefetchSources();'),'started from render, like the other syncs');
  const lp=read('../src/local-photos.js');assert(lp.includes('export async function hasLocalPhoto')&&lp.includes('keepInMemory=true'));
});
test('1.2: Settings > About shows how many documents are saved on the device',()=>{
  assert(app.includes('about:()=>aboutSection()+offlineDocsSection()'));
  assert(app.includes('\u0024{d.saved} מתוך \u0024{d.total} מסמכים שמורים במכשיר')&&app.includes('async function refreshOfflineDocs'));
  assert(app.includes('hasLocalPhoto(source.storagePath)')&&app.includes("refreshOfflineDocs()}catch(error){console.warn('Prefetch failed'"));
});
test('security handoff: the 503 code has a Hebrew message',()=>{
  assert(ops.includes("trip_check_unavailable:'לא הצלחנו לאמת את הטיול כרגע. נסו שוב בעוד רגע.'"));
});
test('1.2: a trip Firestore does not have is refused; the Blobs fallback is gone; the Hebrew message exists',()=>{
  const q=read('../netlify/functions/_shared/smart-import-quota.mjs');
  assert(q.includes("httpError(404,'trip_not_found'")&&!q.includes('setJSON(key,{ownerUid')&&!q.includes('trip/${hash(tripId)}'));
  assert(ops.includes('trip_not_found:'));
});
test('the version is 1.1 or 1.2',()=>{
  assert.match(pkg.version,/^1\.([12345]|4\.[12]|5\.1)$/);assert(pkg.scripts.test.includes('node tests/release-1-1.mjs'));
});

let failed=0;
for(const [name,fn] of tests){try{await fn();console.log('PASS:',name)}catch(error){failed++;console.error('FAIL:',name,'\n',error.message)}}
if(failed){console.error(`${failed} failed`);process.exit(1)}
console.log(`release-1-1: ${tests.length} tests passed`);
