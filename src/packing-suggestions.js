// Beta 0.9.9: the rules of the Smart Packing List ("הצעות ציוד"), apart from the screens (packing-suggestions-view.js) and the glue (v5-app.js). No DOM, no network: a suggestion becomes a card, a card is approved
// (into one packing item, or into one item per person), edited, or rejected -- and nothing here ever touches an item that is already on the list. The review batch itself is never saved.
export const SUGGESTION_COUNT=12;      // what the server asks the model for
export const REJECTED_CAP=60;          // the rejected suggestions remembered per trip (the most recent)
export const SCOPES=['shared','one','each'];
export const MAX_TEXT=60,MAX_CATEGORY=30;

const clip=(value,max)=>String(value??'').replace(/\s+/g,' ').trim().slice(0,max);
// the same normalization as the server's (a quantity in brackets never makes an item new)
export const normalizeText=text=>String(text??'').replace(/\([^)]*\)/g,' ').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
export const activePeople=participants=>(participants||[]).filter(person=>person.active!==false);

// ---- what is sent -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Names and free-text roles of the ACTIVE participants, each behind a short reference (p1, p2, ...) so no internal id leaves the device; the name of every packing item on the list (all categories); the rejected suggestions.
// Dates give the length and the month; hotels and activities are added by the client (tripContextForGames).
export function packingRequest({trip,participants,packing,rejected}){
  const people=activePeople(participants).slice(0,12),refs={};
  const names=[],seen=new Set();
  for(const list of packing||[])for(const item of list.items||[]){
    const name=clip(item?.name,MAX_TEXT),key=normalizeText(name);
    if(!key||seen.has(key))continue;seen.add(key);names.push(name);
  }
  people.forEach((person,index)=>{refs[`p${index+1}`]=person.id});
  return {
    refs,
    extra:{
      startDate:trip?.startDate||'',endDate:trip?.endDate||'',
      participants:people.map((person,index)=>({ref:`p${index+1}`,name:clip(person.name,40),role:clip(person.relationship||person.role||'',40)})),
      packing:names.slice(0,300),
      rejected:normalizeRejected(rejected).map(entry=>({text:entry.text,category:entry.category}))
    }
  };
}

// ---- rejected suggestions (state.rejectedPackingSuggestions) -------------------------------------------------------------------------------------------------------------------------------------------------
export function normalizeRejected(list){
  const out=[];
  for(const entry of Array.isArray(list)?list:[]){
    const text=clip(entry?.text,MAX_TEXT);if(!text)continue;
    out.push({text,category:clip(entry?.category,MAX_CATEGORY),rejectedAt:String(entry?.rejectedAt||'')});
  }
  return out.slice(-REJECTED_CAP);
}
// The newest rejection last; the same text rejected again moves to the end instead of repeating; only the most recent REJECTED_CAP are kept.
export function addRejected(list,card,now=new Date()){
  const key=normalizeText(card.text),kept=normalizeRejected(list).filter(entry=>normalizeText(entry.text)!==key);
  return [...kept,{text:clip(card.text,MAX_TEXT),category:clip(card.category,MAX_CATEGORY),rejectedAt:now.toISOString()}].slice(-REJECTED_CAP);
}

// ---- cards --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// A card is one suggestion on the review screen. `participantIds` is who it will be added for: for "each" every active participant (all pre-checked); for "one" the person the model named, or nobody (= shared); for "shared" nobody.
export function cardsFromSuggestions(suggestions,{participants,refs,makeId}){
  const active=activePeople(participants),activeIds=active.map(person=>person.id),cards=[];
  for(const entry of Array.isArray(suggestions)?suggestions:[]){
    const text=clip(entry?.text,MAX_TEXT),category=clip(entry?.category,MAX_CATEGORY);if(!text||!category)continue;
    const scope=SCOPES.includes(entry?.scope)?entry.scope:'shared';
    let participantIds=[];
    if(scope==='each')participantIds=[...activeIds];
    else if(scope==='one'){const id=(entry?.suggestedParticipantIds||[]).map(ref=>refs?.[ref]).find(candidate=>activeIds.includes(candidate));participantIds=id?[id]:[]}
    cards.push({id:makeId(),text,category,scope,participantIds,reason:clip(entry?.reason,90),editing:false});
  }
  return cards;
}
// "each" needs at least one person ticked (the button would add nothing); a card being edited waits for "שמירה" first.
export const canApprove=card=>Boolean(card)&&!card.editing&&Boolean(clip(card.text,MAX_TEXT))&&(card.scope!=='each'||card.participantIds.length>0);
export const approvableCards=cards=>(cards||[]).filter(canApprove);
export const approveLabel=card=>card.scope==='each'?`הוספה ל-${card.participantIds.length} משתתפים`:'אישור';
export const approveAllLabel=cards=>`אישור הכול (${approvableCards(cards).length})`;

// Participants of a card, kept inside the people that exist (a person who was deactivated while the card was open is dropped).
export function setCardPeople(card,ids,participants){
  const activeIds=new Set(activePeople(participants).map(person=>person.id)),wanted=(ids||[]).filter(id=>activeIds.has(id));
  return {...card,participantIds:card.scope==='one'?wanted.slice(0,1):card.scope==='each'?[...new Set(wanted)]:[]};
}
// "שמירה": the edited text and category go back on the card, which stays a card (it is not approved).
export function saveEdit(card,{text,category}){
  const nextText=clip(text,MAX_TEXT),nextCategory=clip(category,MAX_CATEGORY);
  return {...card,text:nextText||card.text,category:nextCategory||card.category,editing:false};
}

// ---- approving ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The packing items one card becomes: "shared" -> one item with nobody; "one" -> one item for that person (or shared, when cleared); "each" -> ONE SEPARATE ITEM PER PERSON, each with its own `done`.
export function itemsForCard(card,makeId){
  const base={name:clip(card.text,MAX_TEXT),done:false,suggested:true,owner:'shared'};
  if(card.scope==='each')return card.participantIds.map(id=>({id:makeId(),...base,participantIds:[id]}));
  if(card.scope==='one')return [{id:makeId(),...base,participantIds:card.participantIds.slice(0,1)}];
  return [{id:makeId(),...base,participantIds:[]}];
}
const sameName=(a,b)=>String(a||'').trim().toLocaleLowerCase('he')===String(b||'').trim().toLocaleLowerCase('he');
// An existing category with the same name (trimmed, case-insensitive) takes the item; otherwise a category with the card's name is created. Existing lists are copied only where they change; no existing item is touched.
export function addToPacking(packing,category,items,makeListId){
  const name=clip(category,MAX_CATEGORY),index=(packing||[]).findIndex(list=>sameName(list.name,name));
  if(index>=0)return packing.map((list,position)=>position===index?{...list,items:[...(list.items||[]),...items]}:list);
  return [...(packing||[]),{id:makeListId(),name,owner:'shared',items}];
}
// Approves one card: returns the new packing list and how many items were added.
export function approveCard(packing,card,{makeId,makeListId}){
  if(!canApprove(card))return {packing,added:0};
  const items=itemsForCard(card,makeId);
  return {packing:addToPacking(packing,card.category,items,makeListId),added:items.length};
}
// "אישור הכול": every card that can be approved, in order; the ones that cannot (being edited, nobody ticked) stay. Returns the packing, the cards left and the number of items added.
export function approveAll(packing,cards,ids){
  let next=packing,added=0;const left=[];
  for(const card of cards||[]){
    if(!canApprove(card)){left.push(card);continue}
    const result=approveCard(next,card,ids);next=result.packing;added+=result.added;
  }
  return {packing:next,left,added};
}
// A card rejected: it leaves the batch and is remembered; nothing was created, so nothing is asked.
export function rejectCard(cards,rejected,id,now=new Date()){
  const card=(cards||[]).find(candidate=>candidate.id===id);
  if(!card)return {cards,rejected:normalizeRejected(rejected)};
  return {cards:cards.filter(candidate=>candidate.id!==id),rejected:addRejected(rejected,card,now)};
}
export const unreviewedCount=cards=>(cards||[]).length;
