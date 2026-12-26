// Release 1.5.1 -- on Today, the daily challenge comes before anything of a later day.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8').replace(/\r/g,'');
const app=read('../src/v5-app.js'),pkg=JSON.parse(read('../package.json'));
const from=app.indexOf('function todayWithChallenge(){'),source=app.slice(from,app.indexOf('\n}\n',from)+2);
assert(from>=0);
const page=(base,card='[challenge]')=>new Function('todayView','state','dcGame','dcTodayCardHtml','dcTodayCard','dcDaily','today','navigator','esc','tabler',`${source};return todayWithChallenge()`)(
  ()=>base,{trip:{},items:[]},()=>({}),()=>card,()=>({}),()=>({}),()=>'2027-01-06',{onLine:true});
assert.equal(pkg.version,'1.5.1');assert(pkg.scripts.test.includes('node tests/release-1-5-1.mjs'));
for(const later of ['<div class="countdown">','<div class="today-section-label">הבא בתור</div>','<div class="up-next-card">','<button class="up-next" data-id="f">']){
  assert.equal(page(`<section>today${later}tomorrow</section><section>quick</section>`),`<section>today[challenge]${later}tomorrow</section><section>quick</section>`,later);
}
assert.equal(page('<section>today</section><section>quick</section>'),'<section>today</section>[challenge]<section>quick</section>','nothing later: under the first block, as before');
assert.equal(page('<section><div class="countdown"></div></section>',''),'<section><div class="countdown"></div></section>','no card: unchanged');
console.log('release 1.5.1 tests passed');
assert.match(read('../src/foundation.css'),/\.preserve-lines\{white-space:pre-wrap;overflow-wrap:anywhere\}/,'a long link in notes wraps instead of widening the page');
