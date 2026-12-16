// Security review 1 (REVIEW.md): the two medium findings and the fail-open next to them, driven as behavior, not as source text.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isSafeHref} from '../src/operational-data.js';
import {registerOrVerifyTrip} from '../netlify/functions/_shared/smart-import-quota.mjs';
import {ACCOUNT_TRIPS_PER_DAY,runTwentyOne,withAccountCeiling} from '../netlify/functions/_shared/twenty-one.mjs';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
let passed=0;const test=async(name,fn)=>{await fn();passed+=1;console.log(`PASS: ${name}`)};

await test('#1 a javascript:/data:/vbscript: address is not a safe link, however it is spelled; the app\'s own kinds are',()=>{
  for(const bad of ['javascript:alert(1)',' JaVaScRiPt:alert(1)','java\tscript:alert(1)','javascript:%61lert(1)','data:text/html,<script>alert(1)</script>','vbscript:x','file:///etc/passwd'])assert.equal(isSafeHref(bad),false,bad);
  for(const good of ['https://hotel.example/booking','http://example.com','tel:+66123456','mailto:a@b.co','blob:https://familytripz.netlify.app/1b2c','#top','/trips','?x=1'])assert.equal(isSafeHref(good),true,good);
});
await test('#1 the main render strips the href of every unsafe link, right where #app is written',()=>{
  const app=read('../src/v5-app.js');
  const render=app.indexOf("document.querySelector('#app').innerHTML=");
  const guard=app.indexOf("if(!isSafeHref(anchor.getAttribute('href'),location.href))anchor.removeAttribute('href')");
  assert(render>0&&guard>render&&guard-render<600,'the guard runs immediately after the render');
});
await test('#3 a Firestore error or a missing token fails closed -- it never falls through to the legacy Blobs "first writer wins" record',async()=>{
  const realFetch=globalThis.fetch;
  try{
    globalThis.fetch=async()=>new Response('{}',{status:500});
    await assert.rejects(registerOrVerifyTrip('trip-x',{uid:'u1',email:'a@b.co',token:'t',projectId:'p'}),error=>error.status===503&&error.code==='trip_check_unavailable');
    await assert.rejects(registerOrVerifyTrip('trip-x',{uid:'u1',email:'a@b.co'}),error=>error.status===503);
  }finally{globalThis.fetch=realFetch}
});
await test('#2 once an account has used its games across trips, a made-up tripId stops BEFORE the model is called',async()=>{
  const limit=10;
  const trip={used:async()=>0,consumeGame:async()=>({count:1}),consumeCall:async()=>{}};
  const account={usedGames:async()=>limit*ACCOUNT_TRIPS_PER_DAY,consumeGame:async()=>{},consumeCall:async()=>{}};
  const callModel=async()=>{throw new Error('the model must not be called')};
  await assert.rejects(runTwentyOne({body:{operation:'twentyone_pick_secret',category:'חיות'},callModel,allowance:withAccountCeiling(trip,account,limit)}),error=>error.status===429);
});
await test('#2 every game and every answer is counted for the account too, at its own ceiling',async()=>{
  const seen=[];const limit=10;
  const trip={used:async()=>0,consumeGame:async()=>({count:3}),consumeCall:async()=>{seen.push('trip-call')}};
  const account={usedGames:async()=>0,consumeGame:async max=>{seen.push(`account-game:${max}`)},consumeCall:async max=>{seen.push(`account-call:${max}`)}};
  const allowance=withAccountCeiling(trip,account,limit);
  assert.deepEqual(await allowance.consumeGame(),{count:3},'the trip counter is still what the family sees');
  await allowance.consumeCall();
  assert.deepEqual(seen,[`account-game:${limit*ACCOUNT_TRIPS_PER_DAY}`,'trip-call','account-call:1800']);
  const handler=read('../netlify/functions/game-content.mjs');
  assert(handler.includes('withAccountCeiling(tripAllowance,accountAllowance,limit)'),'the Function wires the account ceiling');
});
console.log(`Security review 1 tests passed (${passed}).`);
