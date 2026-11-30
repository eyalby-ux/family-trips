import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeDateRange,quickAccessTasks,uniqueRecordsById} from '../src/operational-data.js';

const app=fs.readFileSync('src/v5-app.js','utf8');
const main=fs.readFileSync('src/main.js','utf8');
const styles=fs.readFileSync('src/styles.css','utf8');
const netlify=fs.readFileSync('netlify.toml','utf8');

// V6-F52: this assertion used to hardcode the exact version string ("Alpha 0.6.5"), which is
// exactly the bug that let the sign-in screen drift from the shipped build in the first place --
// this line itself had already silently been hand-updated once before, from an even older
// "V4 — Smart Ingestion" literal, with nobody noticing it was encoding the defect as correct.
// Now checks the auth-kicker renders from the shared, build-injected source instead of any
// literal; see tests/v6-52-53-correction.mjs for the full regression coverage.
// Beta 0.8 Phase 2 (P12-F1): the label is now wrapped in <bdi> so it can never render bidi-scrambled; still the shared source.
assert(main.includes('<p class="auth-kicker"><bdi>${appVersionLabel()}</bdi></p>'));
assert(!main.includes('V4 — Smart Ingestion'));

const flight={id:'flight-1',type:'flight'};
const insurance={id:'insurance-1',type:'insurance'};
assert.deepEqual(uniqueRecordsById([undefined,flight,null,insurance,flight],5),[flight,insurance]);
assert.deepEqual(uniqueRecordsById([undefined,insurance],5),[insurance]);
assert(app.includes('uniqueRecordsById([op.currentHotel,op.nextTransport,...op.critical].filter'));

assert(app.includes('function timelineCalendar(items,stays)')); // Beta 0.8 Phase 3.1 (P3-F15): the calendar is built from the items and the stays
assert(app.includes("if(view==='timeline'&&state.view!=='timeline')"));
assert(app.includes("state.timelineMode='day'"));
assert(app.includes("['all','month','week','day'].includes(state.timelineMode)")); // 0.9.4.1 (QA P94.1-P3): the pointer drag covers day and week (like the tickets)
assert(!app.includes("['calendar','📅','Calendar']"));
assert(!app.includes('function calendar()'));

assert(app.includes('requiredLabel'));
assert(app.includes('aria-required="true"'));
assert(styles.includes('.required-note'));

assert.deepEqual(normalizeDateRange('2026-01-12T10:00','2026-01-10T10:00'),{start:'2026-01-12T10:00',end:'2026-01-12T10:00'});
assert.deepEqual(normalizeDateRange('2026-01-12T10:00','2026-01-12T10:00'),{start:'2026-01-12T10:00',end:'2026-01-12T10:00'});
assert.deepEqual(normalizeDateRange('2026-01-12T10:00','2026-01-15T10:00'),{start:'2026-01-12T10:00',end:'2026-01-15T10:00'});

assert(app.includes('data-action="reset-trip-data"'));
assert(app.includes('data-action="delete-current-trip"'));
assert(app.includes('async function resetCurrentTrip(removeTrip)'));
// 0.7.2: trip deletion/reset now deletes the real shared Firestore/Storage records
// (deleteTripCompletely/clearAllTripContent, cloud-store.js) instead of only clearing the local
// blob -- see tests/v7-2-firestore-migration.mjs for the full 0.7.2 regression coverage.
assert(app.includes('if(removeTrip)await deleteTripCompletely(tripId)'));
assert(app.includes('else await clearAllTripContent(tripId)'));

assert(app.includes("if(action==='create'){state.modal={type:'intake',source:'manual'};render()}"));
// 0.7.1 (V5-F09): category-level Add now presets the current category's item type instead of
// always defaulting to 'hotel' -- state.category is only ever a genuine ITEM_TYPES key when this
// form renders from inside a category view (route() resets it to null on every other navigation),
// so it's safe to use directly, falling through to the original 'hotel' default when unset (the
// global "+" case). See tests/v6-91-correction.mjs for the full regression coverage.
assert(app.includes("proposalFields({type:state.category||'hotel'"));

const orderedTasks=quickAccessTasks([
  {id:'undated',done:false,dueDate:''},
  {id:'future-later',done:false,dueDate:'2026-08-20'},
  {id:'today',done:false,dueDate:'2026-08-06'},
  {id:'overdue',done:false,dueDate:'2026-08-05'},
  {id:'future-near',done:false,dueDate:'2026-08-07'},
  {id:'complete',done:true,dueDate:'2026-08-04'},
],'2026-08-06',4);
assert.deepEqual(orderedTasks.map(task=>task.id),['overdue','today','future-near','future-later']);
assert(app.includes("quickAccessTasks(eligibleTasks,today(),3)"));
assert(app.includes('כל המשימות'));
assert(app.includes("else if(action==='task-edit')"));
assert(app.includes("existing=state.tasks.find(task=>task.id===form.dataset.id)"));
assert(app.includes("proposalFields(item,{alwaysWebsite:true,price:true})"));
assert(!app.includes('פעולה זו אינה משפיעה על טיולים אחרים'));
assert(styles.includes('overflow-wrap:anywhere'));
assert.match(netlify,/Cross-Origin-Opener-Policy\s*=\s*"same-origin-allow-popups"/);
// 0.7.4: 'participant' also excluded now -- see SYNCED_COLLECTIONS' own comment
// (operational-data.js) for why the old generic ITEM_TYPES.participant stub no longer gets a Trip
// Center tile once real participant management (Trip Settings) exists.
// 0.7.7: 'shoppingPlace' also excluded -- see that candidate's own test file
// (tests/v7-7-shopping-places.mjs) for why; narrowed here to just the two original exclusions this
// test actually cares about, not the exact full line, so a further addition doesn't break this again.
const visibleTypesStart=app.indexOf('const visibleTypes=');
const visibleTypesLine=app.slice(visibleTypesStart,app.indexOf('\n',visibleTypesStart));
assert(visibleTypesStart>-1);
assert(visibleTypesLine.includes("'link'"));
assert(visibleTypesLine.includes("'participant'"));
assert(!app.includes("['locations','📍','מיקומים'"));
assert(!app.includes('source-link-title'));
// Beta 0.8 Phase 2.1 (P2-F6): the Add dialog's options are [key, Tabler icon, label] -- no emoji.
assert(app.includes("['link','link','קישור']"));
assert(app.includes('function smartImportPanel(source)'));
assert(app.includes('function confirmOutOfRangeSave(values)'));
assert(app.includes("if(!confirmOutOfRangeSave(values)){if(form.id==='edit-item-form')"));
assert(main.includes('if (!navigator.onLine && hasLocalTrip())'));
assert(main.includes("window.addEventListener('online'"));

console.log('V5 Alpha 0.5.4 correction tests passed.');
