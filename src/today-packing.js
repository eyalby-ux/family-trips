// Release 1.4.1: until the trip starts (the first flight's day included), Today's hero shows the packing list
// in place of the game suggestion. Read-only: counts and markup.
import {departureDay} from './daily-challenge.js';

const count=(items,name,id)=>({id,name,total:items.length,left:items.filter(item=>!item.done).length});

export function packingSummary({trip,items,todayKey,packing,participants}){
  const lastDay=departureDay({trip,items});
  if(!lastDay||todayKey>lastDay)return null;
  const all=(packing||[]).flatMap(list=>list.items||[]);
  // a row counts only its own items (Packing's participant view also lists the shared ones; this must not)
  const rows=[count(all.filter(item=>!(item.participantIds||[]).length),'משותף','shared'),
    ...(participants||[]).filter(person=>person.active!==false).map(person=>count(all.filter(item=>(item.participantIds||[]).includes(person.id)),person.name,person.id))];
  return {total:all.length,packed:all.filter(item=>item.done).length,rows};
}

export function packingHeroHtml(model,{esc}){
  if(!model)return '';
  const link='<button class="btn ghost" type="button" data-route="packing">לרשימת האריזה</button>';
  if(!model.total)return `<div class="today-packing"><p class="muted">עדיין אין פריטים באריזה</p>${link}</div>`;
  const done=model.packed===model.total,label=done?`הכול ארוז · ${model.total} מתוך ${model.total}`:`נארזו ${model.packed} מתוך ${model.total}`;
  const bar=(packed,total)=>`<span class="tp-bar" aria-hidden="true"><span style="width:${total?packed/total*100:100}%"></span></span>`;
  const head=`<div class="tp-head"><h3>רשימת האריזה</h3><span>${label}</span></div>${bar(model.packed,model.total)}`;
  if(done)return `<div class="today-packing">${head}${link}</div>`;
  const rows=model.rows.map(row=>`<button class="tp-row" type="button" data-action="today-packing" data-participant="${esc(row.id)}"><span class="tp-name">${esc(row.name)}</span>${bar(row.total-row.left,row.total)}<span class="tp-left${row.left?'':' tp-done'}">${row.left?`נשארו ${row.left}`:'הכול ארוז'}</span></button>`).join('');
  return `<div class="today-packing">${head}<div>${rows}</div><small class="muted">לחיצה על שורה פותחת את האריזה של אותו משתתף</small></div>`;
}
