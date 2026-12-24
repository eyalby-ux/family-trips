// Beta 0.9.5.1 -- QA round 1 small changes: C8 editable Transport price, C9 centred label, C10 Games in the bottom nav, C11 "אריזה" in the Today quick row.
// The price helpers and the form field are exercised from their real source in a sandbox; the rest are source and CSS pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {HOME_CURRENCY,currencyCodes,currencySymbol} from '../src/expenses.js';
import {ITEM_TYPES,TRANSPORT_MODES,TYPE_FIELDS} from '../src/ingestion.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/v5-app.js'),css=read('../src/styles.css'),pkg=JSON.parse(read('../package.json'));
const tests=[];const test=(name,fn)=>tests.push([name,fn]);
const fn=name=>{const start=app.indexOf(`function ${name}(`);assert(start>-1,name);const end=app.indexOf('\n}\n',start);return app.slice(start,end>start?end+2:start+4000)};
const plain=value=>JSON.parse(JSON.stringify(value));
const form=entries=>({get:key=>entries[key]??null,has:key=>key in entries,getAll:key=>Array.isArray(entries[key])?entries[key]:entries[key]!=null?[entries[key]]:[]});

const sandbox=(extra={})=>{const context=vm.createContext({HOME_CURRENCY,currencyCodes,currencySymbol,TYPE_FIELDS,ITEM_TYPES,TRANSPORT_MODES,state:{trip:{currencies:[{code:'THB',rate:0.1}]},participants:[]},esc:value=>String(value??''),requiredLabel:label=>label,participantAssignmentField:()=>'',...extra});
  vm.runInContext([fn('priceFromForm'),fn('withPrice'),fn('proposalFields')].join('\n')+';globalThis.out={priceFromForm,withPrice,proposalFields}',context);return context.out};

test('C8: the typed price is read as a decimal, never as a thousands separator, and must be positive',()=>{
  const {priceFromForm}=sandbox();
  assert.deepEqual(plain(priceFromForm(form({priceAmount:'79,90',priceCurrency:'EUR'}))),{amount:'79.9',currency:'EUR',paidBy:[]},'a decimal comma is a decimal');
  assert.deepEqual(plain(priceFromForm(form({priceAmount:'1,250',priceCurrency:'THB'}))),{amount:'1250',currency:'THB',paidBy:[]},'a thousands comma is dropped');
  assert.deepEqual(plain(priceFromForm(form({priceAmount:' 350 ',priceCurrency:'THB'}))),{amount:'350',currency:'THB',paidBy:[]});
  assert.deepEqual(plain(priceFromForm(form({priceAmount:''}))),{amount:'',currency:'',paidBy:[]},'empty clears the price');
  for(const bad of ['0','-5','abc','12abc'])assert(priceFromForm(form({priceAmount:bad})).error,`"${bad}" is refused`);
  assert.equal(priceFromForm(form({priceAmount:'5'})).currency,'ILS','no currency chosen: the home currency');
});

test('C8: withPrice writes and clears details.amount / details.currency and keeps every other detail',()=>{
  const {withPrice}=sandbox();
  assert.deepEqual({...withPrice({duration:'2h',amount:'9',currency:'USD'},{amount:'350',currency:'THB'})},{duration:'2h',amount:'350',currency:'THB'});
  assert.deepEqual({...withPrice({duration:'2h',amount:'9',currency:'USD'},{amount:'',currency:''})},{duration:'2h'});
  assert.deepEqual({...withPrice(undefined,{amount:'1',currency:'ILS'})},{amount:'1',currency:'ILS'});
});

test('C8: the price field is on the Transport add and edit forms only, keeps an imported value and an unknown currency',()=>{
  for(const type of ['car','flight','hotel','activity','restaurant','insurance'])assert(TYPE_FIELDS[type].includes('price'),`${type} offers it (0.9.5.5: every type)`);for(const type of ['contact','shoppingPlace','link'])assert(!TYPE_FIELDS[type].includes('price'),`${type} does not`);
  const {proposalFields}=sandbox();
  const car={type:'car',title:'מעבורת',details:{amount:'162.50',currency:'EUR'}};
  const edit=proposalFields(car,{alwaysWebsite:true,price:true});
  assert(/name="priceAmount"[^>]*value="162\.50"/.test(edit),'the imported amount is shown');
  assert(edit.includes('<option value="EUR" selected>'),'a currency that is not in the settings is kept as an option, never lost');
  assert(edit.includes('<option value="THB" >')||edit.includes('<option value="THB"'),'the trip\'s configured currencies are offered');
  assert(edit.includes('<legend>מחיר</legend>'));
  assert(!proposalFields(car,{alwaysWebsite:true}).includes('priceAmount'),'the Smart Import review form (no price option) shows none');
  assert(proposalFields({type:'activity',title:'x'},{price:true}).includes('priceAmount')&&!proposalFields({type:'contact',title:'x'},{price:true}).includes('priceAmount'),'an activity form shows the price (0.9.5.5); a contact has none');
  assert(proposalFields({type:'car',title:''},{price:true}).includes('<option value="ILS" selected>₪</option>'),'a new price defaults to the home currency');
});

test('C8: the three form paths carry the price (add, edit, type switch) and the review form does not',()=>{
  assert(app.includes("priceInForm=data.has('priceAmount'),price=priceInForm?priceFromForm(data):null;if(price&&price.error){notify(price.error);return}"),'validated before anything is saved');
  assert(app.includes('...(price?.amount?{details:withPrice({},price)}:{})'),'add');
  assert(app.includes('details:priceInForm?withPrice(reconciled.details,price):reconciled.details'),'edit');
  assert(app.includes("details:{amount:current.get('priceAmount')||'',currency:current.get('priceCurrency')||'',paidBy:current.getAll('priceBy').map(String)}"),'a type switch keeps what was typed');
  assert(app.includes("price:form.id==='edit-item-form'||form.id==='manual-form'"));
  assert(app.includes("proposalFields(item,{alwaysWebsite:true,price:true})")&&app.includes("notes:''},{price:true})"));
});

test('C9: the "הוצאה חדשה" label is centred; the plus sits at the edge',()=>{
  assert(app.includes('class="btn small-btn exp-new" type="button" data-action="expense-add">${tabler(\'plus\')}<span>הוצאה חדשה</span></button>'));
  assert(/\.exp-new\{position:relative;padding-inline:36px\}/.test(css)&&/\.exp-new \.ti\{position:absolute;inset-inline-start:12px/.test(css),'equal padding both sides, the icon out of the flow');
});

test('C10: the bottom nav has Games where Packing was; Packing and the games pages stay reachable',()=>{
  const nav=fn('nav');
  assert(nav.includes("tab('games','משחקים')")&&!nav.includes("tab('packing'"),'Games replaces Packing');
  assert(nav.includes("state.view==='game'&&key==='games'"),'a single game keeps the Games tab lit');
  assert(nav.includes("centerSubviews=['detail','suggestion','packing','tasks','shopping','locations','expenses','expense-person']"),'Packing lights Trip Center; the games pages light Games');
  assert(/NAV_ICONS=\{[\s\S]*games:'<svg/.test(app));
  assert(app.includes("['packing',tabler('bag'),'ציוד'")&&app.includes("['games',tabler('dice'),'משחקים ופעילויות'"),'Trip Center still has its Packing and Games tiles');
});

test('C11: Today\'s quick-access row has "אריזה" beside "משימות" and "קניות"',()=>{
  assert(app.includes('data-route="tasks">משימות</button><button class="btn ghost" data-route="shopping">קניות (${unboughtCount})</button><button class="btn ghost" data-route="packing">אריזה</button>'));
  assert(css.includes("@media(max-width:430px){.quick-head{flex-wrap:wrap}.quick-links{flex-wrap:wrap}}"),"three links wrap under the heading on a phone instead of overflowing the card");
});

test('the version is 0.9.5.1 and the suite is registered',()=>{
  assert.match(pkg.version,/^(0.9.5.[12345]|0.9.6|0.9.7|0.9.8|0.9.9|1.[012345])/);assert(pkg.scripts.test.includes('node tests/beta-0-9-5-1.mjs'));
});

let failed=0;
for(const [name,run] of tests){try{await run();console.log(`PASS: ${name}`)}catch(error){failed++;console.log(`FAIL: ${name}\n  ${error.message.split('\n').slice(0,6).join('\n  ')}`)}}
if(failed){console.log(`${failed} of ${tests.length} failed`);process.exit(1)}
console.log(`Beta 0.9.5.1 tests passed (${tests.length}).`);
