// Beta 0.9.1: asks the server to build a game's content for the trip (Trivia now; Pantomime joins in 0.9.3). Same endpoint
// family, auth token and daily Smart Import quota as the document import -- one build tap is one of the day's calls.
import {auth} from './firebase.js';
import {resolveSmartImportErrorMessage} from './operational-data.js';

const ENDPOINT='/api/familytrips-game-content';
// Only title + location of hotels / activities leave the device -- never confirmation numbers, phones, participants or notes.
export const tripContextForGames=(trip,items)=>({destinations:(trip?.destinationCountries||[]).map(String),items:(items||[]).filter(item=>['hotel','activity'].includes(item.type)).map(item=>({title:item.title||'',location:item.location||''}))});

export const generateTrivia=({trip,items,history,count})=>generateContent('generate_trivia',{trip,items,history,count});
// 0.9.3: Pantomime is destination-only -- the items are never even sent
export const generatePantomime=({trip,history,count})=>generateContent('generate_pantomime',{trip,items:[],history,count});
// 0.9.3: one suggestion for one mode (word | song); `history` is that mode's recent suggestions
export const generateRemindMeStart=({trip,mode,history})=>generateContent('generate_remind_me_start',{trip,items:[],history,mode});
// 0.9.7: סיפור בהמשכים -- the trip's word pool and a few opening lines in ONE call (one of the shared 10 a day); `recent` = the words used lately, so a new pool differs
export const generateStoryWords=({trip,items,recent})=>generateContent('generate_story_words',{trip,items,history:[],recent});
// 0.9.8: המתחזה -- the trip's list of about 20 word-and-hint pairs in ONE call (one of the shared 10 a day); `recent` = the words of the pairs played lately, so a new list differs
export const generateImposterPairs=({trip,items,recent})=>generateContent('generate_imposter_pairs',{trip,items,history:[],recent});
// 0.9.9: הצעות ציוד -- about 12 suggested packing items in ONE call (one of the shared 10 a day, given back by the server when the model fails). `extra` = the dates, the people (names and roles behind short references), the names on the packing list and the rejected suggestions.
export const generatePackingSuggestions=({trip,items,extra})=>generateContent('generate_packing',{trip,items,history:[],extra});
async function generateContent(operation,{trip,items,history,mode,count,recent,extra}){
  const user=auth.currentUser;
  if(!user)throw new Error('נדרשת התחברות פעילה כדי לבנות תוכן למשחק.');
  if(!navigator.onLine)throw new Error('בניית תוכן למשחק דורשת חיבור לאינטרנט. אפשר לשחק במשחק שכבר נבנה גם בלי חיבור.');
  const tripId=String(trip?.id||'').trim();if(!tripId)throw new Error('לא נמצא טיול פעיל.');
  const token=await user.getIdToken();
  const response=await fetch(ENDPOINT,{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({operation,tripId,...tripContextForGames(trip,items),history:history||[],...(mode?{mode}:{}),...(recent?{recent}:{}),...(count?{count}:{}),...(extra||{})})});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok)throw Object.assign(new Error(payload.error==='no_destination'?'הוסיפו יעד לטיול כדי לבנות את המשחק.':resolveSmartImportErrorMessage(payload.error,response.status,'הבנייה נכשלה. נסו שוב בעוד רגע.')),{code:payload.error||''});
  return payload;
}

// ---- Release 1.4: האתגר היומי. One call creates the day's challenge; `plan` is one of today's plan items (name + address), `here` the device's position, used for this one search only and never stored. ----
const CHALLENGE_ERRORS={daily_quota_exceeded:'נגמרו הקריאות החכמות להיום. נסו מחר.',challenge_in_progress:'האתגר נוצר עכשיו במכשיר אחר.',point_not_found:'לא מצאנו את המקום מהתכנית של היום במפה. נסו "לידנו עכשיו".',invalid_day:'תאריך המכשיר לא תואם. בדקו את השעון ונסו שוב.'};
export async function generateDailyChallenge({trip,day,pointType,venue,airport,plan,here,offered}){
  const user=auth.currentUser;
  if(!user)throw Object.assign(new Error('נדרשת התחברות פעילה כדי ליצור אתגר.'),{code:'auth'});
  if(!navigator.onLine)throw Object.assign(new Error('צריך חיבור לאינטרנט כדי ליצור את האתגר.'),{code:'offline'});
  const tripId=String(trip?.id||'').trim();if(!tripId)throw Object.assign(new Error('לא נמצא טיול פעיל.'),{code:'trip'});
  const token=await user.getIdToken();
  const response=await fetch(ENDPOINT,{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({operation:'generate_daily_challenge',tripId,day,destinations:(trip?.destinationCountries||[]).map(String),pointType,...(venue?{venue,airport:airport||''}:{}),...(plan?{plan}:{}),...(here?{here}:{}),offeredPlaceIds:offered?.placeIds||[],offeredTitles:offered?.titles||[]})});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok)throw Object.assign(new Error(CHALLENGE_ERRORS[payload.error]||resolveSmartImportErrorMessage(payload.error,response.status,'יצירת האתגר נכשלה. נסו שוב בעוד רגע.')),{code:payload.error||'failed'});
  return payload;
}

// ---- Beta 0.9.6: 21 שאלות. Three small calls, all through the same endpoint: pick the secret (one of the trip's 10 games a day), answer one question, check one guess. ----
// Unlike the builders above, these carry no trip context at all -- only the category, and for an answer the secret and the questions so far.
export class GameError extends Error{constructor(message,code){super(message);this.code=code||''}}
const GAME_ERRORS={game_allowance_exceeded:'נגמרו המשחקים להיום — נסו מחר',unsuitable_category:'בחרו קטגוריה אחרת',game_calls_exceeded:'נגמרו השאלות שה-AI יכול לענות היום — נסו מחר'};
async function twentyOneCall(operation,body){
  const user=auth.currentUser;
  if(!user)throw new GameError('נדרשת התחברות פעילה כדי לשחק עם האפליקציה.','auth');
  if(!navigator.onLine)throw new GameError('צריך חיבור לאינטרנט כדי שהאפליקציה תענה.','offline');
  const tripId=String(body.trip?.id||'').trim();if(!tripId)throw new GameError('לא נמצא טיול פעיל.','trip');
  const {trip,...rest}=body;
  const token=await user.getIdToken();
  const response=await fetch(ENDPOINT,{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({operation,tripId,...rest})});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok)throw new GameError(GAME_ERRORS[payload.error]||resolveSmartImportErrorMessage(payload.error,response.status,'משהו השתבש. נסו שוב בעוד רגע.'),payload.error||'failed');
  return payload;
}
export const pickSecret=({trip,category,recent})=>twentyOneCall('twentyone_pick_secret',{trip,category,recent});
export const answerQuestion=({trip,category,secret,question,history})=>twentyOneCall('twentyone_answer',{trip,category,secret,question,history});
export const checkGuess=({trip,category,secret,guess})=>twentyOneCall('twentyone_check_guess',{trip,category,secret,guess});
