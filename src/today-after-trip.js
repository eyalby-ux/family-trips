// Release 1.3, Part D: "Today" for a trip whose end date has passed (docs/versions/V7/1.3/FAMILY_TRIPS_TODAY_AFTER_TRIP_SCOPE_V1.md, mockup frame "נבחר").
// Pure functions: the screen (v5-app.js) passes in what the app already has and renders the model. Nothing here is saved, deleted or locked.
// A trip that has NOT ended (before, during, no dates) gets null, so Today stays exactly as it was in 1.2.
import {daysBetween,tripProgress} from './timeline-view.js';

export const endedAgoText=days=>days<=1?'הטיול הסתיים אתמול':`הטיול הסתיים לפני ${days} ימים`;
const countText=(count,one,many)=>count===1?one:`${count} ${many}`;

// "ברוכים השבים מ{היעד}": the trip's one destination country; with several (or none) the trip's name; with neither, no place.
export function welcomeText(trip){
  const countries=(trip?.destinationCountries||[]).filter(Boolean);
  const place=countries.length===1?countries[0]:String(trip?.name||'').trim();
  return place?`ברוכים השבים מ${place}`:'ברוכים השבים';
}

// The next trip suggested at the bottom: another trip of the user that has not ended, the one with the nearest start date (one in progress sorts first).
export function nextTripOf(trips,currentId,todayKey){
  const open=(trips||[]).filter(trip=>trip&&trip.id!==currentId&&(!trip.endDate||trip.endDate>=todayKey));
  open.sort((a,b)=>String(a.startDate||'9999-99-99').localeCompare(String(b.startDate||'9999-99-99')));
  const trip=open[0];if(!trip)return null;
  const started=Boolean(trip.startDate)&&trip.startDate<=todayKey;
  const until=trip.startDate&&!started?daysBetween(todayKey,trip.startDate):null;
  const label=started?'הטיול הבא · מתקיים עכשיו':until===1?'הטיול הבא · מחר':until!==null?`הטיול הבא · בעוד ${until} ימים`:'הטיול הבא';
  return {id:trip.id,name:String(trip.name||'טיול'),label};
}

// input: {trip,todayKey,participants,items,expenses,tasks,totalHome,hasEntries,suggestions,money,bingoBoards,stories,trips,rangeText}
//   suggestions = balances(...).suggestions ({fromId,toId,amount}), money(amount) formats a home-currency amount, rangeText(from,to) formats the dates.
export function afterTripModel(input){
  const {trip,todayKey}=input,progress=tripProgress(trip,todayKey);
  if(progress.phase!=='after')return null;
  const participants=input.participants||[],active=participants.filter(person=>person.active!==false);
  const nameOf=id=>participants.find(person=>person.id===id)?.name||'';
  const header={
    welcome:welcomeText(trip),
    ago:endedAgoText(daysBetween(trip.endDate,todayKey)),
    facts:[input.rangeText(trip.startDate,trip.endDate),countText(progress.total,'יום אחד','ימים'),countText(active.length,'משתתף אחד','משתתפים')].join(' · '),
  };
  const rows=[];
  const suggestions=input.suggestions||[];
  if(suggestions.length){
    const lines=suggestions.slice(0,2).map(entry=>`${nameOf(entry.fromId)} ← ${nameOf(entry.toId)} ${input.money(entry.amount)}`);
    if(suggestions.length>2)lines.push(`+${suggestions.length-2}`);
    rows.push({key:'settle',title:'להתחשבן',detail:lines.join(' · '),value:input.money(suggestions.reduce((sum,entry)=>sum+entry.amount,0))});
  }
  const noReceipt=(input.expenses||[]).filter(expense=>!expense.receipt).length;
  if(noReceipt>0)rows.push({key:'receipts',title:'הוצאות בלי קבלה',detail:'',value:String(noReceipt)});
  const openTasks=(input.tasks||[]).filter(task=>!task.done).length;
  if(openTasks>0)rows.push({key:'tasks',title:'משימות פתוחות',detail:'',value:String(openTasks)});
  const items=input.items||[],hotels=items.filter(item=>item.type==='hotel').length,flights=items.filter(item=>item.type==='flight').length;
  const tiles=[];
  if(hotels)tiles.push({key:'hotels',value:String(hotels),label:'מלונות'});
  if(flights)tiles.push({key:'flights',value:String(flights),label:'טיסות'});
  if(input.hasEntries)tiles.push({key:'total',value:input.money(input.totalHome),label:'הוצאות'});
  const links=[];
  if(input.bingoBoards>0)links.push({key:'bingo',title:'לוחות בינגו',value:countText(input.bingoBoards,'לוח אחד','לוחות')});
  if(input.challengesDone>0)links.push({key:'challenges',title:'האתגרים שביצענו',value:`${countText(input.challengesDone,'אתגר אחד','אתגרים')} · תמונות וסרטונים מהטיול`});
  if(input.stories>0)links.push({key:'stories',title:'סיפורים שמורים',value:countText(input.stories,'סיפור אחד','סיפורים')});
  // Release 1.5: the summary video card, only with at least 5 photos or videos from the games
  const video=input.gameMedia>=5?{count:input.gameMedia}:null;
  return {header,video,closed:rows.length===0,heading:rows.length===1?'נשאר דבר אחד לסגור':rows.length?`נשארו ${rows.length} דברים לסגור`:'',rows,tiles,links,next:nextTripOf(input.trips,trip.id,todayKey)};
}
