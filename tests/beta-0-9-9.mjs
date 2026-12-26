// Beta 0.9.9 -- הצעות ציוד (the Smart Packing List). The rules and the screens are tested directly (packing-suggestions.js, packing-suggestions-view.js), the server kind by behaviour with a mocked model
// (_shared/packing-suggestions.mjs, and the quota give-back in _shared/smart-import-quota.mjs), and the wiring in v5-app.js / game-content.mjs / operational-data.js by source pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeOperationalState} from '../src/operational-data.js';
import {REJECTED_CAP,SUGGESTION_COUNT,addRejected,addToPacking,approvableCards,approveAll,approveAllLabel,approveCard,approveLabel,canApprove,cardsFromSuggestions,itemsForCard,normalizeRejected,normalizeText,packingRequest,rejectCard,saveEdit,setCardPeople,unreviewedCount} from '../src/packing-suggestions.js';
import {ENTRY_TITLE,FAILED_TEXT,GATE_HINT,LEAVE_NOTICE,OFFLINE_HINT,emptyScreen,failedScreen,loadingScreen,reviewScreen,sparkle,suggestEntry,suggestionMark,suggestionsScreen} from '../src/packing-suggestions-view.js';
import {PACKING_OPERATION,PACKING_SUGGESTION_COUNT,buildPackingContext,extractPackingSuggestions,normalizePackingText,packingInstruction,packingSchema,packingSystemPrompt,runPackingSuggestions} from '../netlify/functions/_shared/packing-suggestions.mjs';
import {refundCounterIn} from '../netlify/functions/_shared/smart-import-quota.mjs';
import {gameBuildGate} from '../src/games.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json')),fn=read('../netlify/functions/game-content.mjs'),client=read('../src/game-content-client.js'),data=read('../src/operational-data.js');
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const tabler=name=>`<svg class="ti" data-icon="${name}"></svg>`;
const NOW=new Date('2026-12-15T10:00:00Z');
const people=[{id:'a1',name:'אייל',active:true},{id:'a2',name:'דנה',active:true,relationship:'בת 4'},{id:'a3',name:'יוסי',active:true},{id:'a4',name:'נועה',active:false}];
const trip={id:'t1',startDate:'2027-01-10',endDate:'2027-01-20',destinationCountries:['תאילנד']};
let counter=0;const ids={makeId:()=>`i${++counter}`,makeListId:()=>`l${++counter}`};
const packingOf=()=>[{id:'l-docs',name:'מסמכים וכסף',owner:'shared',items:[{id:'d1',name:'דרכונים',done:true,suggested:true,owner:'shared'},{id:'d2',name:'ביטוח נסיעות',done:false,suggested:true,owner:'shared'}]}];
const REFS={p1:'a1',p2:'a2',p3:'a3'};
const RAW=[
  {text:'בגד ים',category:'לבוש',scope:'each',suggestedParticipantIds:[],reason:'יש לכם יום חוף'},
  {text:'חיתולים',category:'ילדים',scope:'one',suggestedParticipantIds:['p2'],reason:''},
  {text:'מתאם חשמל',category:'ציוד אלקטרוני',scope:'shared',suggestedParticipantIds:[],reason:'שקעים אחרים'}
];
const cardsOf=(raw=RAW,list=people)=>cardsFromSuggestions(raw,{participants:list,refs:REFS,makeId:()=>`c${++counter}`});
const view=(ui,over={})=>({esc,tabler,top:(title,action)=>`<div class="top" data-action="${action}">${title}</div>`,ui:{phase:'',cards:[],message:'',notice:'',...ui},active:people.filter(person=>person.active!==false),categories:['מסמכים וכסף','לבוש'],gate:{allowed:true,hint:''},online:true,palm:options=>`<div class="palm">${options.label}|${options.note}</div>`,people:card=>people.filter(person=>person.active!==false).map(person=>`<label class="checkbox-field"><input type="checkbox" data-pk-input="people" data-card="${card.id}" value="${person.id}"${card.participantIds.includes(person.id)?' checked':''}> ${person.name}</label>`).join(''),...over});

// ======================= the entry (frames A, B, C) =======================
test('the entry: a button on the Packing page, gated like the games (no destination: disabled with the hint), disabled offline, enabled otherwise',()=>{
  assert.deepEqual(gameBuildGate({destinationCountries:[]},''),{allowed:false,hint:gameBuildGate({destinationCountries:[]},'').hint});
  const gated=suggestEntry(view({},{gate:gameBuildGate({destinationCountries:[]},'')}));
  assert(gated.includes('data-action="pk-open"')&&gated.includes(' disabled')&&gated.includes(GATE_HINT)&&GATE_HINT==='הוסיפו יעד לטיול כדי לקבל הצעות.');
  const on=suggestEntry(view({},{gate:gameBuildGate(trip,'')}));
  assert(on.includes(ENTRY_TITLE)&&ENTRY_TITLE==='הצעות ציוד מבוססות AI'&&!on.includes(' disabled')&&on.includes('מותאם ליעד, לתאריכים, למשתתפים ולתוכנית הטיול'));
  const off=suggestEntry(view({},{online:false}));assert(off.includes(' disabled')&&off.includes(OFFLINE_HINT));
  assert(on.includes('data-icon="sparkle"'),'the entry carries the sparkle icon');
  assert(app.includes("${suggestEntry(pkContext())}")&&app.indexOf('suggestEntry(pkContext())')<app.indexOf("participantCarousel(participantOptions"),'the entry sits under "קטגוריה", before the participant carousel');
  assert(app.includes("gate:gameBuildGate(state.trip,'')"),'gated with gameBuildGate');
});
test('works whether the list is empty, partly packed or fully packed: nothing in the entry looks at the packing list',()=>{
  const entry=suggestEntry(view({},{gate:{allowed:true,hint:''}}));assert(entry.includes('data-action="pk-open"'));
  assert(/gate:gameBuildGate\(state\.trip,''\),online:navigator\.onLine/.test(app),'the gate reads the trip (and the connection) only, never the packing list');
});
test('the marker: a thin outline sparkle (an inline SVG in the icon style, never an emoji) on every suggested item, the three seeded ones included; the notice for unreviewed cards is inline',()=>{
  const mark=suggestionMark(tabler);assert(mark.includes('class="pk-mark"')&&mark.includes('data-icon="sparkle"')&&mark.includes('role="img"')&&mark.includes('aria-label="הצעה חכמה"'));
  assert(sparkle(tabler).includes('class="ti pk-spark"'));
  assert(/\.pk-mark \.pk-spark\{width:10px;height:10px/.test(css),'about 10 px');assert(/\.pk-spark\{fill:none;stroke:currentColor/.test(css),'outline, not filled');
  for(const [name,source] of [['view',read('../src/packing-suggestions-view.js')],['glue',app.slice(app.indexOf('// ---- Beta 0.9.9'),app.indexOf('function packingView()'))]])assert(!/✨/.test(source),`no emoji in the ${name}`);
  assert(!/✨/.test(css.slice(css.indexOf('Beta 0.9.9'))),'no emoji in the styles');
  assert(app.includes("<b>${item.suggested?suggestionMark(tabler):''}${esc(item.name)}</b>${label?"),'packRow draws the marker for suggested:true, before the name');
  assert(/function defaultPacking\(\)\{return \[\{id:uid\('pl'\),name:'מסמכים וכסף',owner:'shared',items:\['דרכונים','ביטוח נסיעות','כרטיסי אשראי'\]\.map\(name=>\(\{id:uid\('pi'\),name,done:false,suggested:true/.test(app),'the seeded three carry suggested:true');
  const note=suggestEntry(view({notice:LEAVE_NOTICE}));assert(note.includes('class="pk-notice"')&&note.includes(LEAVE_NOTICE)&&note.includes('data-action="pk-notice-close"')&&LEAVE_NOTICE==='ההצעות שלא נבדקו לא נשמרו.');
});
test('the carousel: an approved "each" item shows only in its participant\'s own view (the existing visiblePackingItems), and in the shared view not at all',()=>{
  const source=app.slice(app.indexOf('function visiblePackingItems(list){'));const body=source.slice(0,source.indexOf('\n}')+2);
  const visible=new Function('state',`${body};return visiblePackingItems`);
  const {packing}=approveCard(packingOf(),cardsOf()[0],ids);
  const list=packing.find(candidate=>candidate.name==='לבוש');assert.equal(list.items.length,3,'one item per active participant');
  const forView=view=>visible({packingParticipantView:view})(list).map(item=>item.id);
  assert.deepEqual(forView('shared'),[],'a personal item is not in the shared view');
  for(const id of ['a1','a2','a3']){const own=forView(id);assert.equal(own.length,1);assert.deepEqual(list.items.find(item=>item.id===own[0]).participantIds,[id])}
});

// ======================= the server kind (generate_packing) =======================
const BODY={operation:PACKING_OPERATION,destinations:['תאילנד'],items:[{title:'מלון ריברסייד',location:'בנגקוק'},{title:'צלילה באי',location:'קו טאו',confirmation:'ABC123',price:'900',phone:'050-1234567'}],startDate:'2027-01-10',endDate:'2027-01-20',
  participants:[{ref:'p1',name:'אייל',role:'אבא',phone:'050-7654321',email:'x@y.z',notes:'secret'},{ref:'p2',name:'דנה',role:'בת 4'},{id:'real-1',name:'ללא ref'}],packing:['דרכונים','תחתונים','דרכונים'],rejected:[{text:'משחק קלפים',category:'בילוי'},'כובע קש']};
const goodAnswer=()=>({suggestions:Array.from({length:14},(_,index)=>({text:`פריט ${index+1}`,category:index%2?'לבוש':'היגיינה',scope:['each','shared','one'][index%3],suggestedParticipantIds:index%3===2?['p2']:[],reason:index%4?'':'סיבה'}))});
function harness({answer=goodAnswer(),consumeError=null,modelError=null,refundError=null}={}){
  const log={consume:0,refund:0,model:0,instruction:''};
  return {log,run:body=>runPackingSuggestions({body,
    callModel:async text=>{log.model+=1;log.instruction=text;if(modelError)throw modelError;return typeof answer==='function'?answer():answer},
    consumeQuota:async()=>{log.consume+=1;if(consumeError)throw consumeError;return {count:3,limit:10}},
    refundQuota:async()=>{log.refund+=1;if(refundError)throw refundError}})};
}
test('the context: destinations, hotels and activities by title and place, the length and month, people by reference with name and role, the live item names and the rejected ones -- and nothing private',()=>{
  const context=buildPackingContext(BODY);
  assert.deepEqual(context.destinations,['תאילנד']);assert.equal(context.days,11);assert.equal(context.month,'January');
  assert.deepEqual(context.participants,[{ref:'p1',name:'אייל',role:'אבא'},{ref:'p2',name:'דנה',role:'בת 4'}],'only people with a reference; only name and role');
  assert.deepEqual(context.live,['דרכונים','תחתונים'],'every live name, once');assert.deepEqual(context.rejected,['משחק קלפים','כובע קש']);
  const text=packingInstruction(context);
  for(const needed of ['תאילנד','מלון ריברסייד (בנגקוק)','11 days','starting in January','p2 = דנה (בת 4)','דרכונים | תחתונים','משחק קלפים | כובע קש'])assert(text.includes(needed),needed);
  for(const secret of ['ABC123','900','050-1234567','050-7654321','x@y.z','secret','real-1','ללא ref'])assert(!text.includes(secret)&&!JSON.stringify(context).includes(secret),`${secret} never leaves the device`);
  assert.equal(buildPackingContext({...BODY,startDate:'nope',endDate:''}).days,null);assert.equal(buildPackingContext({...BODY,endDate:'2026-01-01'}).days,null,'an end before the start gives no length');
  assert.equal(buildPackingContext({...BODY,rejected:Array.from({length:90},(_,index)=>({text:`נדחה ${index}`}))}).rejected.length,60,'only the 60 most recent rejections are used');
});
test('the client sends that context: dates, people behind references, the live names and the rejected history; the hotels and activities are the existing trimmed shape',()=>{
  const request=packingRequest({trip,participants:people,packing:[{items:[{name:'דרכונים'},{name:'דרכונים'},{name:'כובע'}]}],rejected:[{text:'משחק קלפים',category:'בילוי',rejectedAt:'x'}]});
  assert.deepEqual(request.refs,{p1:'a1',p2:'a2',p3:'a3'},'only active people, in order; the references map back on the device');
  assert.deepEqual(request.extra.participants,[{ref:'p1',name:'אייל',role:''},{ref:'p2',name:'דנה',role:'בת 4'},{ref:'p3',name:'יוסי',role:''}]);
  assert.deepEqual(request.extra.packing,['דרכונים','כובע']);assert.deepEqual(request.extra.rejected,[{text:'משחק קלפים',category:'בילוי'}]);
  assert.equal(request.extra.startDate,'2027-01-10');assert.equal(request.extra.endDate,'2027-01-20');
  assert(!JSON.stringify(request.extra).includes('a1')&&!JSON.stringify(request.extra).includes('"phone"')&&!JSON.stringify(request.extra).includes('"notes"'),'no internal id, no phone, no notes');
  assert(client.includes("export const generatePackingSuggestions=({trip,items,extra})=>generateContent('generate_packing',{trip,items,history:[],extra});"));
  assert(client.includes('...tripContextForGames(trip,items)')&&client.includes('...(extra||{})'));
});
test('12 suggestions at most; whatever matches (normalized) a live item, a rejection or an earlier suggestion of the batch is dropped; "תחתונים (7)" is the same as "תחתונים"; there is no retry loop',async()=>{
  assert.equal(SUGGESTION_COUNT,12);assert.equal(PACKING_SUGGESTION_COUNT,12);
  const context=buildPackingContext(BODY);
  const full=extractPackingSuggestions(goodAnswer(),context);assert.equal(full.length,12,'14 came back, 12 are kept');
  assert(packingSystemPrompt.includes('exactly 12 suggestions'));
  const raw={suggestions:[
    {text:'  דרכונים!  ',category:'מסמכים',scope:'shared',suggestedParticipantIds:[],reason:''},
    {text:'תחתונים (7)',category:'לבוש',scope:'each',suggestedParticipantIds:[],reason:''},
    {text:'משחק  קלפים',category:'בילוי',scope:'shared',suggestedParticipantIds:[],reason:''},
    {text:'כובע קש.',category:'לבוש',scope:'shared',suggestedParticipantIds:[],reason:''},
    {text:'כפכפים (2)',category:'לבוש',scope:'each',suggestedParticipantIds:[],reason:'חם'},
    {text:'כפכפים',category:'לבוש',scope:'each',suggestedParticipantIds:[],reason:''},
    {text:'מטרייה',category:'לבוש',scope:'weird',suggestedParticipantIds:['p1','p9'],reason:''},
    {text:'צעצוע',category:'ילדים',scope:'one',suggestedParticipantIds:['p9','p2','p1'],reason:''},
    {text:'ספר',category:'ילדים',scope:'one',suggestedParticipantIds:[],reason:''},
    {text:'',category:'לבוש',scope:'shared',suggestedParticipantIds:[],reason:''}]};
  const kept=extractPackingSuggestions(raw,context);
  assert.deepEqual(kept.map(item=>item.text),['כפכפים (2)','מטרייה','צעצוע','ספר'],'live, rejected (with punctuation and spaces), repeated and empty ones are dropped');
  assert.equal(kept[1].scope,'shared');assert(!('suggestedParticipantIds' in kept[1]),'an unknown scope becomes shared, with no person');
  assert.deepEqual(kept[2].suggestedParticipantIds,['p2'],'"one" keeps one real reference, never an invented one');assert.deepEqual(kept[3].suggestedParticipantIds,[]);
  assert(!('suggestedParticipantIds' in kept[0]),'"each" carries no people: the device pre-ticks everybody');assert.equal(kept[0].reason,'חם');
  assert.equal(normalizePackingText('תחתונים (7)'),normalizePackingText('  תחתונים'));
  assert.equal(extractPackingSuggestions({suggestions:'x'},context).length,0);
  const h=harness({answer:goodAnswer()});await h.run(BODY);assert.equal(h.log.model,1,'ONE model call per tap: nothing is retried or topped up');
  assert(packingSchema.properties.suggestions.items.required.join()==='text,category,scope,suggestedParticipantIds,reason'&&packingSchema.properties.suggestions.items.properties.scope.enum.join()==='shared,one,each');
});
test('the quota: one tap = one call of the shared 10; a failed model call is given back; an answer with nothing new (frame G) counts; nothing is spent without a destination',async()=>{
  let h=harness();const answer=await h.run(BODY);
  assert.deepEqual([h.log.consume,h.log.refund,h.log.model],[1,0,1],'one call counted, none given back');assert.equal(answer.suggestions.length,12);assert.deepEqual(answer.quota,{remaining:7,limit:10});
  h=harness({modelError:Object.assign(new Error('boom'),{status:500})});await assert.rejects(h.run(BODY),error=>error.message==='boom'&&error.status===500);
  assert.deepEqual([h.log.consume,h.log.refund],[1,1],'the model failed: the call is given back and the original error still reaches the caller');
  h=harness({answer:{oops:true}});await assert.rejects(h.run(BODY),error=>error.code==='bad_generation'&&error.status===502);assert.deepEqual([h.log.consume,h.log.refund],[1,1],'not a list = a failure: given back');
  h=harness({answer:{suggestions:[]}});const empty=await h.run(BODY);assert.deepEqual(empty.suggestions,[]);assert.deepEqual([h.log.consume,h.log.refund],[1,0],'an empty answer is a real answer and counts');
  h=harness({answer:{suggestions:[{text:'דרכונים',category:'מסמכים',scope:'shared',suggestedParticipantIds:[],reason:''}]}});const allDuplicates=await h.run(BODY);assert.deepEqual(allDuplicates.suggestions,[]);assert.equal(h.log.refund,0,'everything dropped as a duplicate is still an answer');
  h=harness();await assert.rejects(h.run({...BODY,destinations:[]}),error=>error.code==='no_destination'&&error.status===400);assert.deepEqual([h.log.consume,h.log.refund,h.log.model],[0,0,0],'refused before anything is spent');
  h=harness({consumeError:Object.assign(new Error('limit'),{status:429,code:'daily_quota_exceeded'})});await assert.rejects(h.run(BODY),error=>error.code==='daily_quota_exceeded');assert.deepEqual([h.log.consume,h.log.refund,h.log.model],[1,0,0],'quota used up: the model is never called and nothing is given back');
  h=harness({modelError:new Error('first'),refundError:new Error('second')});await assert.rejects(h.run(BODY),error=>error.message==='first','a refund that fails never hides the real error');
});
test('the give-back: refundCounterIn lowers the day\'s count by one, never below 0, and survives a race; the daily key is shared with consumeDailyQuota',async()=>{
  const memory=()=>{const map=new Map();let etag=0;return {map,async get(key){return map.get(key)?.data},async getWithMetadata(key){const hit=map.get(key);return hit?{data:hit.data,etag:hit.etag}:null},async setJSON(key,value,options={}){const hit=map.get(key);if(options.onlyIfNew&&hit)return {modified:false};if(options.onlyIfMatch&&(!hit||hit.etag!==options.onlyIfMatch))return {modified:false};map.set(key,{data:value,etag:String(++etag)});return {modified:true}}}};
  const store=memory();assert.equal(await refundCounterIn(store,'quota/x'),false,'nothing to give back');
  await store.setJSON('quota/x',{count:3,limit:10});assert.equal(await refundCounterIn(store,'quota/x'),true);assert.equal(store.map.get('quota/x').data.count,2);assert.equal(store.map.get('quota/x').data.limit,10);
  await store.setJSON('quota/y',{count:0,limit:10},{});assert.equal(await refundCounterIn(store,'quota/y'),false);assert.equal(store.map.get('quota/y').data.count,0,'never below zero');
  await store.setJSON('quota/z',{count:5,limit:10});await Promise.all(Array.from({length:3},()=>refundCounterIn(store,'quota/z')));assert.equal(store.map.get('quota/z').data.count,2,'three racing refunds, three calls given back');
  const quota=read('../netlify/functions/_shared/smart-import-quota.mjs');
  assert(quota.includes('const key=`quota/${day}/${user.emailHash}`;')&&quota.includes('export const dailyQuotaKey=(user,day=new Date().toISOString().slice(0,10))=>`quota/${day}/${user.emailHash}`;'),'consumeDailyQuota is untouched and the refund key is the same string');assert(quota.includes('export const refundDailyQuota=(user,day)=>refundCounterIn(store(),dailyQuotaKey(user,day))'));
});
test('the function: routed by operation to its own file, the day taken before the call, the quota given back through refundDailyQuota; the other generators are untouched',()=>{
  assert.equal(PACKING_OPERATION,'generate_packing');
  assert(fn.includes("if(body.operation===PACKING_OPERATION)return await packingSuggestions(body,user,tripId,audit,started,consumeDailyQuota,refundDailyQuota);"));
  assert(fn.indexOf('PACKING_OPERATION)return await')<fn.indexOf("const remindMe=body.operation==='generate_remind_me_start'"),'routed before the generic kinds');
  const wrapper=fn.slice(fn.indexOf('async function packingSuggestions('),fn.indexOf('export const config='));
  assert(wrapper.includes('await registerOrVerifyTrip(tripId,user);')&&wrapper.includes("name:'familytrips_packing'")&&wrapper.includes('runPackingSuggestions({body,callModel,consumeQuota:()=>consume(user),refundQuota:()=>refund(user,day)})')&&wrapper.includes('writeAudit'));
  assert(fn.includes('consumeQuota:()=>consume(user)});')||fn.includes('runImposterPairs({body,callModel,consumeQuota:()=>consume(user)})'),'המתחזה is as it was');
  assert(read('../netlify/functions/_shared/packing-suggestions.mjs').includes("import {buildTripContext,normalizeForMatch} from './game-content.mjs';"),'the shared text helpers, no new dependency');
});

// ======================= the review (frames E, F) =======================
test('the cards: "each" for everybody active (all pre-ticked, an inactive person left out), "one" for the person the model named (or nobody), "shared" for nobody; a reference to nobody real is ignored',()=>{
  const cards=cardsOf();assert.equal(cards.length,3);
  assert.deepEqual(cards[0].participantIds,['a1','a2','a3'],'everybody active is ticked');assert.equal(cards[0].scope,'each');assert.equal(cards[0].reason,'יש לכם יום חוף');
  assert.equal(cards[1].scope,'one');assert.deepEqual(cards[1].participantIds,['a2'],'pre-filled with the person the model named');
  assert.equal(cards[2].scope,'shared');assert.deepEqual(cards[2].participantIds,[]);
  assert.deepEqual(cardsOf([{text:'צעצוע',category:'ילדים',scope:'one',suggestedParticipantIds:['p9']}])[0].participantIds,[]);
  assert.deepEqual(cardsOf([{text:'צעצוע',category:'ילדים',scope:'one',suggestedParticipantIds:['p3']}],people.map(person=>person.id==='a3'?{...person,active:false}:person))[0].participantIds,[],'a deactivated person is never pre-filled');
  assert.equal(cardsOf([{text:'',category:'x',scope:'shared'},{text:'x',category:'',scope:'shared'}]).length,0);
  assert(new Set(cards.map(card=>card.id)).size===3,'every card has its own id');
});
test('approving: "shared" = one item with nobody; "one" = one item for that person, or shared once cleared; "each" = ONE SEPARATE ITEM PER PERSON ticked, each with its own done, and unticking one leaves them out',()=>{
  const [each,one,shared]=cardsOf();
  let result=approveCard(packingOf(),shared,ids);assert.equal(result.added,1);let list=result.packing.find(candidate=>candidate.name==='ציוד אלקטרוני');assert.deepEqual(list.items.map(item=>({name:item.name,done:item.done,suggested:item.suggested,participantIds:item.participantIds})),[{name:'מתאם חשמל',done:false,suggested:true,participantIds:[]}]);
  result=approveCard(packingOf(),one,ids);list=result.packing.find(candidate=>candidate.name==='ילדים');assert.deepEqual(list.items.map(item=>item.participantIds),[['a2']]);
  const cleared=setCardPeople(one,[],people);assert.deepEqual(cleared.participantIds,[]);result=approveCard(packingOf(),cleared,ids);assert.deepEqual(result.packing.find(candidate=>candidate.name==='ילדים').items.map(item=>item.participantIds),[[]],'cleared to shared');
  assert.deepEqual(setCardPeople(one,['a1','a3'],people).participantIds,['a1'],'"one" never holds two people');
  result=approveCard(packingOf(),each,ids);list=result.packing.find(candidate=>candidate.name==='לבוש');assert.equal(result.added,3);assert.deepEqual(list.items.map(item=>item.participantIds),[['a1'],['a2'],['a3']],'one item per person, each with a single-element participantIds');
  assert.equal(new Set(list.items.map(item=>item.id)).size,3,'three separate items');list.items[0].done=true;assert(!list.items[1].done&&!list.items[2].done,'each with its own done');
  const fewer=setCardPeople(each,['a1','a3'],people);assert.equal(approveLabel(fewer),'הוספה ל-2 משתתפים');result=approveCard(packingOf(),fewer,ids);assert.deepEqual(result.packing.find(candidate=>candidate.name==='לבוש').items.map(item=>item.participantIds),[['a1'],['a3']],'the unticked person gets no copy');
  assert.equal(approveLabel(each),'הוספה ל-3 משתתפים');assert.equal(approveLabel(shared),'אישור');assert.equal(approveLabel(one),'אישור');
  const none=setCardPeople(each,[],people);assert(!canApprove(none),'nobody ticked: nothing to add');assert.equal(approveCard(packingOf(),none,ids).added,0);
  assert.equal(itemsForCard(each,ids.makeId).length,3);assert(itemsForCard(shared,ids.makeId).every(item=>item.owner==='shared'&&item.done===false));
});
test('edit is separate from approving: the text and category change, "שמירה" returns the card to normal, and NOTHING reaches the packing list',()=>{
  const [,,shared]=cardsOf();const before=JSON.stringify(packingOf());
  const editing={...shared,editing:true};assert(!canApprove(editing),'a card being edited cannot be approved before it is saved');
  const saved=saveEdit(editing,{text:'מתאם חשמל אוניברסלי',category:' ציוד  אלקטרוני '});
  assert.equal(saved.text,'מתאם חשמל אוניברסלי');assert.equal(saved.category,'ציוד אלקטרוני');assert.equal(saved.editing,false);assert(canApprove(saved));
  assert.equal(saveEdit(editing,{text:'   ',category:''}).text,'מתאם חשמל','an emptied field keeps the old value');
  assert.equal(JSON.stringify(packingOf()),before,'the list is as it was');
  const screen=reviewScreen(view({phase:'review',cards:[editing,...cardsOf().slice(0,2)]}));
  assert(screen.includes('class="pk-card editing"')&&screen.includes('בעריכה')&&screen.includes('data-pk-field="text"')&&screen.includes('data-pk-field="category"')&&screen.includes('data-action="pk-save"')&&screen.includes('שמירה'));
  assert(screen.includes('אישור הכול (2)'),'the card being edited is not counted (frame F)');
});
test('the category: an existing one with the same name (trimmed, any case) takes the item; otherwise a category is created; existing lists and items are never rewritten',()=>{
  const packing=[{id:'l1',name:'לבוש',owner:'shared',items:[{id:'x',name:'מעיל',done:true,suggested:false,owner:'shared'}]},{id:'l2',name:'Toiletries',owner:'shared',items:[]}];
  const added=addToPacking(packing,'  לבוש ',[{id:'n',name:'כובע'}],ids.makeListId);assert.equal(added.length,2);assert.deepEqual(added[0].items.map(item=>item.id),['x','n']);assert.strictEqual(added[0].items[0],packing[0].items[0],'the existing item is the very same object');assert.strictEqual(added[1],packing[1],'an untouched category is the same object');
  assert.equal(addToPacking(packing,'toiletries',[{id:'n2'}],ids.makeListId)[1].items.length,1,'case-insensitive');
  const created=addToPacking(packing,'ציוד אלקטרוני',[{id:'n3'}],()=>'new-list');assert.equal(created.length,3);assert.deepEqual({id:created[2].id,name:created[2].name,owner:created[2].owner,items:created[2].items.length},{id:'new-list',name:'ציוד אלקטרוני',owner:'shared',items:1});
  assert.equal(packing.length,2,'the original array is not changed');
});
test('rejecting: no confirmation, the card leaves the batch, it is remembered (newest last, the same text moved to the end, never more than 60); deleting an approved item is not a rejection',()=>{
  const cards=cardsOf();let result=rejectCard(cards,[],cards[1].id,NOW);
  assert.equal(result.cards.length,2);assert(!result.cards.some(card=>card.id===cards[1].id));assert.deepEqual(result.rejected,[{text:'חיתולים',category:'ילדים',rejectedAt:NOW.toISOString()}]);
  assert.deepEqual(rejectCard(cards,[{text:'x',category:'',rejectedAt:''}],'no-such-id',NOW).cards,cards,'nothing changes for an unknown card');
  let list=[];for(let index=0;index<75;index+=1)list=addRejected(list,{text:`נדחה ${index}`,category:'c'},NOW);
  assert.equal(list.length,REJECTED_CAP);assert.equal(REJECTED_CAP,60);assert.equal(list[0].text,'נדחה 15','the 60 most recent');assert.equal(list.at(-1).text,'נדחה 74');
  list=addRejected(list,{text:'נדחה 20!',category:'c'},NOW);assert.equal(list.length,60);assert.equal(list.at(-1).text,'נדחה 20!','the same text again moves to the end');assert.equal(list.filter(entry=>normalizeText(entry.text)===normalizeText('נדחה 20')).length,1);
  assert.equal(normalizeRejected(Array.from({length:90},(_,index)=>({text:`t${index}`}))).length,60);assert.deepEqual(normalizeRejected('x'),[]);assert.deepEqual(normalizeRejected([{text:''},null,{text:'ok'}]).map(entry=>entry.text),['ok']);
  const pkDelete=app.slice(app.indexOf("else if(action==='pack-delete')"),app.indexOf("else if(action==='pack-delete')")+260);assert(!pkDelete.includes('rejectedPackingSuggestions'),'a deleted item is not added to the rejections');
  assert(app.includes("else if(action==='pk-reject'){const done=rejectCard(pkUi.cards,state.rejectedPackingSuggestions,id);pkUi.cards=done.cards;state.rejectedPackingSuggestions=done.rejected;save();pkRender()}"),'rejecting asks nothing and saves');
  assert(!app.slice(app.indexOf('function pkAction('),app.indexOf('function packingView(){')).includes('confirm('),'no confirm() on this screen');
});
test('"אישור הכול (N)": approves every card left (the "each" ones fan out), counts live, needs no confirmation; a card being edited or with nobody ticked stays',()=>{
  const cards=cardsOf();assert.equal(approveAllLabel(cards),'אישור הכול (3)');
  const result=approveAll(packingOf(),cards,ids);assert.equal(result.added,5,'3 copies + 1 + 1');assert.deepEqual(result.left,[]);
  assert.deepEqual(result.packing.map(list=>list.name),['מסמכים וכסף','לבוש','ילדים','ציוד אלקטרוני']);
  const mixed=[{...cards[0],editing:true},setCardPeople(cards[0],[],people),cards[2]];assert.equal(approveAllLabel(mixed),'אישור הכול (1)');
  const partial=approveAll(packingOf(),mixed,ids);assert.equal(partial.added,1);assert.equal(partial.left.length,2);assert.equal(approvableCards(mixed).length,1);
  assert.equal(approveAll(packingOf(),[],ids).added,0);assert.equal(unreviewedCount(cards),3);
  assert(app.includes("else if(action==='pk-approve-all'){const done=approveAll(state.packing,pkUi.cards,pkIds);if(!done.added)return;state.packing=done.packing;pkUi.cards=done.left;save();pkRender()}"));
});
test('additive only: generating again only adds cards; what is already on the list -- packed or not, typed or approved -- is neither touched, reordered nor removed',()=>{
  const packing=packingOf(),snapshot=JSON.stringify(packing),firstItem=packing[0].items[0];
  const first=approveAll(packing,cardsOf(),ids).packing;
  const second=approveAll(first,cardsOf([{text:'שמפו',category:'היגיינה',scope:'each'},{text:'כובע',category:'לבוש',scope:'shared'}]),ids).packing;
  assert.equal(JSON.stringify(packing),snapshot,'the list the family had is exactly as it was');
  assert.strictEqual(second[0].items[0],firstItem,'a packed item stays the same object, in place');assert.equal(second[0].items[0].done,true);
  assert.deepEqual(second[1].items.slice(0,3).map(item=>item.id),first[1].items.map(item=>item.id),'earlier approved items keep their order');assert.equal(second[1].items.at(-1).name,'כובע','the new one goes at the end');
  assert.deepEqual(second.map(list=>list.name),['מסמכים וכסף','לבוש','ילדים','ציוד אלקטרוני','היגיינה'],'categories keep their order; a new one is appended');
  const glue=app.slice(app.indexOf('async function pkGenerate()'),app.indexOf('// a checkbox or the single choice changed'));assert(!/state\.packing\s*=/.test(glue),'generating never writes the list');
});
test('the review batch is not saved, and leaving it with cards left shows a notice once; finishing with none left shows none',()=>{
  const glue=app.slice(app.indexOf('const pkUi='),app.indexOf('function packingView(){'));
  assert(glue.includes("const pkUi={phase:'',cards:[],message:'',notice:'',run:0};"));assert(!/pkUi\.cards[^;]*save\(\)/.test(glue.replace(/pk-approve|pk-reject/g,'')),'only an approval or a rejection saves');
  assert(glue.includes("function pkLeave(){const lost=pkUi.phase==='review'&&unreviewedCount(pkUi.cards)>0;pkUi.run+=1;Object.assign(pkUi,{phase:'',cards:[],message:'',notice:lost?LEAVE_NOTICE:''});return lost}"));
  assert(glue.includes("else if(action==='pk-leave'){pkLeave();pkRender(0)}"));
  assert(/function route\(view,options=\{\}\)\{gamePlaying=null;extraOpenFor=null;participantDeleteArmed=null;gameSetup=null;gmReset\(\);pkRouteAway\(view\);/.test(app),'leaving by a tab drops the batch too');
  assert(glue.includes("if(lost&&view==='packing')return;")&&glue.includes('state.toast=LEAVE_NOTICE'),'by a tab: the notice on the Packing page, or a toast anywhere else');
  assert(!data.includes('pkUi')&&!/rejectedPackingSuggestions[^;]*cards/.test(glue),'nothing of the batch is in the saved data');
  assert(glue.includes('if(pkUi.run!==run)return;'),'an answer that arrives after the family left is ignored');
});
test('a card: text with the marker, the category tag, a muted reason, and the controls of its scope (checkboxes / a single choice / none); the approve button reads like the mockup',()=>{
  const cards=cardsOf();const screen=reviewScreen(view({phase:'review',cards}));
  assert(screen.includes('הצעות ציוד')&&screen.includes('מבוסס על היעד, התאריכים, המשתתפים והפעילויות בתוכנית הטיול')&&screen.includes('שימוש בקריאת AI אחת מתוך המכסה היומית המשותפת · שום דבר לא נוסף לרשימה בלי אישור'));
  assert.equal((screen.match(/class="pk-card"/g)||[]).length,3);assert((screen.match(/class="pk-mark"/g)||[]).length===3);
  for(const text of ['בגד ים','לבוש','יש לכם יום חוף','הוספה ל-3 משתתפים','משתתף:','משותף','מתאם חשמל','ציוד אלקטרוני','שקעים אחרים','אישור','אישור הכול (3)','סיום — חזרה לרשימת האריזה'])assert(screen.includes(text),text);
  assert.equal((screen.match(/type="checkbox"/g)||[]).length,3,'checkboxes only on the "each" card');assert.equal((screen.match(/data-pk-input="one"/g)||[]).length,1,'a single choice only on the "one" card');
  assert((screen.match(/data-action="pk-edit"/g)||[]).length===3&&(screen.match(/data-action="pk-reject"/g)||[]).length===3&&screen.includes('aria-label="עריכה"')&&screen.includes('aria-label="דחייה"'));
  assert(screen.includes('<option value="a2" selected>דנה</option>'),'pre-filled');assert(screen.includes('<option value="">משותף</option>'),'it can be cleared to shared');
  assert(screen.includes('<datalist id="pk-categories">')&&screen.includes('value="לבוש"'),'the categories that exist are offered when editing');
  const noEach=reviewScreen(view({phase:'review',cards:[setCardPeople(cards[0],[],people)]}));assert(/data-action="pk-approve"[^>]* disabled/.test(noEach)&&!noEach.includes('pk-approve-all'),'nobody ticked: the button is off, and there is nothing for "אישור הכול"');
  const done=reviewScreen(view({phase:'review',cards:[]}));assert(done.includes('עברתם על כל ההצעות.')&&done.includes('data-action="pk-leave"')&&!done.includes('pk-approve-all'));
  assert(!/<script|onclick=/i.test(screen));
});

// ======================= the states (frames D, G, H) and the frames A-H =======================
test('loading (frame D): the app\'s own loading indicator (the palm); nothing else on the screen to tap but the way back',()=>{
  const screen=loadingScreen(view({phase:'loading'}));assert(screen.includes('מכינים הצעות ציוד…')&&screen.includes('מתבסס על היעד, התאריכים, המשתתפים והפעילויות בתוכנית הטיול. זה יכול לקחת כמה שניות.')&&screen.includes('class="palm"'));
  assert(app.includes('palm:largePalm')&&app.includes("import {importStatusPill,largePalm,"),'it is largePalm of import-status.js');
  assert.equal((screen.match(/data-action=/g)||[]).length,1);
});
test('nothing new (frame G): a calm empty state with one way back and NO retry; it is a real answer, so it counted',()=>{
  const screen=emptyScreen(view({phase:'empty'}));
  for(const text of ['אין הצעות חדשות כרגע','בדקנו מול היעד, התאריכים והמשתתפים שלכם — נראה שהרשימה כבר מכילה את מה שמתאים. אפשר לנסות שוב בהמשך התכנון, למשל אחרי שמוסיפים פעילויות או משתתפים.','חזרה לרשימת האריזה'])assert(screen.includes(text),text);
  assert(!screen.includes('pk-retry')&&!screen.includes('נסו שוב'));assert(screen.includes('data-icon="check"'));
  assert(app.includes("phase:cards.length?'review':'empty'"),'no card left = frame G');
});
test('failure (frame H): says the daily quota was not used (true now: the server gives the call back), "נסו שוב" and a way back; a used-up day says that instead',()=>{
  const screen=failedScreen(view({phase:'failed'}));
  for(const text of ['לא הצלחנו להכין הצעות',FAILED_TEXT,'נסו שוב','חזרה לרשימת האריזה'])assert(screen.includes(text),text);
  assert.equal(FAILED_TEXT,'קרתה תקלה זמנית וההצעות לא נוצרו. המכסה היומית שלכם לא נוצלה בניסיון הזה.');
  assert(screen.includes('data-action="pk-retry"')&&screen.includes('data-action="pk-leave"')&&screen.includes('data-icon="alert"'));
  const used=failedScreen(view({phase:'failed',message:'מכסת הניתוח היומית הסתיימה.'}));assert(used.includes('מכסת הניתוח היומית הסתיימה.')&&!used.includes('לא נוצלה')&&used.includes('data-action="pk-retry"'),'no false promise when the quota is simply used up');
  assert(app.includes("message:error?.code==='daily_quota_exceeded'?String(error.message||''):''"));
  assert(client.includes("{code:payload.error||''}"),'the client keeps the server\'s error code');
});
test('frames A-H all render, and the screen follows the phase (nothing on the Packing page itself)',()=>{
  const frames={A:suggestEntry(view({},{gate:{allowed:false,hint:'x'}})),B:suggestEntry(view({})),C:suggestEntry(view({})),D:suggestionsScreen(view({phase:'loading'})),E:suggestionsScreen(view({phase:'review',cards:cardsOf()})),F:suggestionsScreen(view({phase:'review',cards:[{...cardsOf()[0],editing:true}]})),G:suggestionsScreen(view({phase:'empty'})),H:suggestionsScreen(view({phase:'failed'}))};
  for(const [name,html] of Object.entries(frames))assert(html.length>80,`frame ${name}`);
  assert.equal(suggestionsScreen(view({phase:''})),'');
  assert(app.includes("const pkScreen=suggestionsScreen(pkContext());if(pkScreen)return pkScreen;return `<section class=\"card packing-card\">"));
  for(const html of [frames.D,frames.E,frames.F,frames.G,frames.H])assert(html.includes('data-action="pk-leave"'),'every screen has a way back');
});

// ======================= data, wiring, version =======================
test('the rejected suggestions are synced like other trip fields, capped at 60, and default to none on every existing trip',()=>{
  assert(data.includes("export const TRIP_TOP_LEVEL_FIELDS=['timelineCursor','packedCollapsed','packingCollapsed','shoppingPurchasedCollapsed','rejectedPackingSuggestions'];"));
  assert(/packingParticipantView:'shared',rejectedPackingSuggestions:\[\]\};/.test(app));
  const old=normalizeOperationalState({trip:{id:'t'}});assert.deepEqual(old.rejectedPackingSuggestions,[],'absent on an old trip = none');
  const kept=normalizeOperationalState({trip:{id:'t'},rejectedPackingSuggestions:[...Array.from({length:70},(_,index)=>({text:`n${index}`,category:'c',rejectedAt:'x'})),{text:'',category:''},null]});
  assert.equal(kept.rejectedPackingSuggestions.length,60);assert.equal(kept.rejectedPackingSuggestions.at(-1).text,'n69');
  assert.deepEqual(normalizeOperationalState({trip:{id:'t'},rejectedPackingSuggestions:'x'}).rejectedPackingSuggestions,[]);
  assert(!/rejectedPackingSuggestions/.test(JSON.stringify(Object.keys(normalizeOperationalState({trip:{id:'t'}}).packing||[]))),'the packing items themselves keep their shape');
});
test('the wiring: every pk- action exists and is routed, the checkboxes and the single choice are handled, the manual flow keeps working on the separate items of one "each" suggestion',()=>{
  assert(app.includes("else if(action.startsWith('pk-'))pkAction(action,button);"));
  for(const action of ['pk-open','pk-retry','pk-notice-close','pk-leave','pk-approve','pk-approve-all','pk-reject','pk-edit','pk-save'])assert(app.includes(`'${action}'`),action);
  assert(app.includes("addEventListener('change',event=>{\n  const input=event.target?.closest?.('[data-pk-input]');"),'the change handler for the ticks and the single choice');
  assert(app.includes("participantCheckboxes(card.participantIds,{name:'pkPeople',attrs:`data-pk-input=\"people\" data-card=\"${esc(card.id)}\"`})"),'the existing participantCheckboxes, all ticked by default');
  assert(app.includes("if(!list.items.some(candidate=>candidate.id===form.dataset.itemId&&candidate.name===name)&&packingDuplicate(state.packing,name,form.dataset.itemId||'')){alert("),'editing one of the separate items (same name) is not refused as a duplicate');
  assert(app.includes("sparkle:'<path d=\"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z\"/>"));
  const glue=app.slice(app.indexOf('async function pkGenerate()'),app.indexOf('// a checkbox or the single choice changed'));
  assert(glue.includes("gameBuildGate(state.trip,'').allowed")&&glue.includes('!navigator.onLine')&&glue.includes('generatePackingSuggestions({trip:state.trip,items:state.items,extra:request.extra})')&&glue.includes('packingRequest({trip:state.trip,participants:state.participants,packing:state.packing,rejected:state.rejectedPackingSuggestions})'));
  assert(glue.indexOf("phase:'loading'")<glue.indexOf('await generatePackingSuggestions'),'the loading screen is up before the call');
});
test('styles exist for every screen, and the version and the suite are registered',()=>{
  for(const selector of ['.pk-entry','.pk-spark','.pk-mark','.pk-notice','.pk-screen','.pk-card','.pk-card.editing','.pk-cat','.pk-reason','.pk-people','.pk-one','.pk-card-actions','.pk-state','.pk-state-actions','.pk-all-done'])assert(css.includes(selector),selector);
  assert.match(pkg.version,/^(0\.9\.9|1\.([012345]|4\.[12]|5\.1))$/);assert(pkg.scripts.test.includes('node tests/beta-0-9-9.mjs')&&pkg.scripts.check.includes('node tests/beta-0-9-9.mjs')||pkg.scripts.check.includes('npm test'));
  for(const file of ['netlify/functions/_shared/packing-suggestions.mjs','src/packing-suggestions.js','src/packing-suggestions-view.js'])assert(pkg.scripts.check.includes(`node --check ${file}`),file);
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log('PASS:',name)}catch(error){failed+=1;console.error('FAIL:',name);console.error(error)}}
if(failed){console.error(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.9 tests passed (${tests.length}).`);
