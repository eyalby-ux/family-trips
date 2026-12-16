// Beta 0.9.2: Bingo ("בינגו לפי מקום") -- pure logic and the static content. One game, six location themes; every participant gets their own
// shuffled 4x4 board per theme and finds a spot by photographing it. Content is hand-authored and shipped with the app (no AI, no quota).
// The DOM wiring lives in v5-app.js.
export const BINGO_ID='game-airport-bingo';
export const BINGO_SIZE=4;
const pool=(key,labels)=>labels.map((label,index)=>({id:`${key}-${index+1}`,label}));
// `icon` names an icon of the app's own set (v5-app.js TABLER); `inLabel` is the theme as used after "ב" in sentences.
export const BINGO_THEMES={
  airport:{label:'שדה תעופה',inLabel:'בשדה התעופה',icon:'plane',spots:pool('airport',['מזוודה אדומה','מטוס','מדים של אנשי צוות','מסוע מזוודות','לוח המראות','שער עלייה','עגלת מזוודות','דוכן ביקורת דרכונים','חנות פטורה ממכס','שלט לשירותים','כרטיס עלייה למטוס','חלון עם תצפית למסלול','שעון בשדה התעופה','עגלת תינוק בשדה התעופה','שלט של חברת תעופה','ברזיית מים לשתייה','מדרגות נעות','מסלול הליכה נע','מכונה לעטיפת מזוודות בניילון','מזוודה עם מדבקות','רכבת או שאטל בין טרמינלים','מגדל פיקוח','מטוס של חברת תעופה זרה','רכב תדלוק או רכב שירות על המסלול','שרוול עלייה למטוס','עמדת צ\'ק-אין עצמי','מאזניים לשקילת מזוודות','שקית שקופה לנוזלים','מגש בבידוק הביטחוני','מפת הטרמינל','עמדת טעינה לטלפון','שלט בשלוש שפות או יותר','צמח גדול בתוך הטרמינל','פסל או מיצג אמנות בטרמינל','מכונה אוטומטית לחטיפים','שלט "אבדות ומציאות"','שטר או מטבע זר','דגל של מדינה','מזוודה בצבע זוהר','מסך עם המילה Boarding','עגלה חשמלית בטרמינל','חותמת בדרכון','שורה ארוכה של כיסאות המתנה','שלט למוניות או לחניה','מטוס ממריא או נוחת','תג שם על מזוודה','חנות ממתקים בטרמינל','שלט עם מספר השער'])},
  // 0.9.3.3: "במטוס" -- sixteen things a passenger can photograph from the seat; none of them is a person (the PO's rule for every pool). Hand-authored, for PO review.
  plane:{label:'מטוס',inLabel:'במטוס',icon:'cloud',spots:pool('plane',['חלון עגול','כנף המטוס','עננים מבחוץ','מגש אוכל','חגורת בטיחות','כרטיס הוראות בטיחות','סלפי מצחיק עם נוסע לא מהמשפחה שהסכים','כפיל שלי','אונייה בים','מסך בידור','אי קטן בים','כפתור קריאה לדיילת','מנורת קריאה','שלט השירותים פנוי/תפוס','סלפי עם דייל/ת','שלט יציאת חירום','תא מטען מעל הראש','שלט "הדקו חגורות"','פתח מיזוג אוויר מעל הראש','שמיכה של חברת התעופה','אוזניות','מגזין של חברת התעופה','כיס הכיסא שמלפנים','מפת הטיסה על המסך','עגלת אוכל ושתייה','קינוח קטן בארוחה','סכו"ם עטוף','שלט "אין לעשן"','דלת השירותים במטוס','כפתור הטיית המשענת','שקיעה או זריחה מהחלון','הרים מהאוויר','עיר מלמעלה','כביש עם מכוניות קטנות מלמעלה','המסלול לפני ההמראה','קרח בכוס','שקית חטיף או בוטנים','מספר המושב שלכם','פסי תאורה ברצפה','קשת בענן מהחלון','חוף ים מהאוויר','שדות צבעוניים מהאוויר','צל המטוס על העננים','מסך עם גובה ומהירות הטיסה','ערכת נסיעה (גרביים או מסכת עיניים)','כוס קפה או תה חם','מטבחון הדיילים','מנוע המטוס מהחלון'])},
  beach:{label:'חוף',inLabel:'בחוף',icon:'beach',spots:pool('beach',['ארמון חול','שמשיית חוף','קונכייה','עץ דקל','מגדל מציל','דוכן גלידה','רשת כדורעף חוף','סירה באופק','מגבת חוף','כפכפים','מצוף בים','גלי קצף','שחף','טביעות רגליים בחול','שקיעה או זריחה מעל הים','דגל חוף','סרטן','כוכב ים','אצות על החוף','אבן חלקה ועגולה','זכוכית ים','עפיפון','גלשן','קיאק או סאפ','אופנוע ים','דלי ואת חול','משקפי שמש על החול','בקבוק קרם הגנה','כדור חוף','מקלחת חוף','כיסא נוח','ערסל','קוקוס לשתייה','מזח או רציף','גל שמתנפץ על סלע','מדוזה (רק לצלם, לא לגעת)','סירת דייגים על החול','מגדלור','שלט "אסור לרחוץ"','ציור או מילה בחול','בור שחפרתם בחול','כובע קש','עקבות של ציפור בחול','מים בצבע טורקיז','גלגל הצלה','מסכה ושנורקל','פח מיחזור בחוף','צל של דקל על החול'])},
  city:{label:'עיר',inLabel:'בעיר',icon:'city',spots:pool('city',['תחנת רכבת או רכבת תחתית','פסל או אנדרטה','שלט רחוב בשפה מקומית','אוטובוס מקומי','שוק רחוב','גרפיטי או אמנות רחוב','מוזיקאי רחוב','בית קפה עם שולחנות בחוץ','בניין היסטורי','רוכב אופניים','קיוסק או חנות ממתקים','פנס רחוב ישן','כיכר עיר','שלט תמרורים מיוחד','יונה או חתול רחוב','עגלת אוכל רחוב','גשר מעל נהר','מגדל או גורד שחקים','מזרקה','מונית בצבע מקומי','טוק טוק או ריקשה','רמזור להולכי רגל','תיבת דואר','טלפון ציבורי','שעון גדול על בניין','מקדש או בית תפילה','חלון ראווה מקושט','שלט ניאון','אופניים שכורים בעמדה','גינה ציבורית','ספסל מיוחד','מכסה ביוב מעוצב','דגל מתנופף על בניין','מפת העיר בתחנה','מדרגות ארוכות','קיר עם צמחים מטפסים','דלת צבעונית','מרפסת עם פרחים','חנות מזכרות','דוכן פירות','כלב מטייל ברצועה','פסיפס או אריחים מעוצבים','רכבת קלה או חשמלית','נהר או תעלה','גג אדום','תפריט על לוח גיר','מכונית ישנה (וינטג\')','גלגל ענק או מגדל תצפית'])},
  hotel:{label:'מלון',inLabel:'במלון',icon:'bed',spots:pool('hotel',['בריכה','שלט "אל תפריעו"','מגבת מקופלת בצורת חיה','מיני-בר','מעלית','עגלת שירות חדרים','כרטיס מפתח לחדר','שלט מספר החדר','ארוחת בוקר בופה','כיסא שיזוף לבריכה','חלוק מלון','שלט יציאת חירום','לובי המלון','שלט קבלה','מכונת קפה בחדר','נוף מהחלון','נעלי בית של המלון','סבון או שמפו קטן','פעמון בקבלה','עגלת מזוודות של המלון','שוקולד או ממתק על הכרית','קומקום חשמלי','טלפון בחדר','שלט "שימוש חוזר במגבות"','כספת בחדר','מייבש שיער','פרחים בלובי','נברשת','מספר הקומה במעלית','מגלשה בבריכה','בריכת ילדים','מגבות מגולגלות ליד הבריכה','חדר כושר','מזרקה או אגם בגן המלון','תפריט שירות חדרים','קולב עם הלוגו של המלון','מטריה של המלון','מפית מקופלת בחדר האוכל','מכונה למיץ סחוט בבופה','פנקייק או חביתה בארוחת הבוקר','עציץ גדול במסדרון','מסדרון ארוך','שטיח מיוחד','מרפסת החדר','מפת מילוט על דלת החדר','מראה גדולה','עט ופנקס של המלון','תאורת לילה בגן'])},
  // folded in from the old "ציד תמונות" game (P91-P1)
  onTheRoad:{label:'בדרכים',inLabel:'בדרכים',icon:'car',spots:pool('onTheRoad',['שלט דרך מצחיק','משאית משא גדולה','תחנת דלק','מכונית בצבע נדיר (לדוגמה סגול או תכלת)','גשר','טחנת רוח או פאנל סולארי','עדר בהמות בשטח','רכבת חוצה כביש','שלט כיוון למקום מרוחק','פינת חי בצד הדרך','שלט מגבלת מהירות יצירתי','ענן בצורה מיוחדת','שלט תחנת מנוחה','גרר או משאית תקלות','מחסום או תחנת אגרה','שלט כפר או עיר עם שם מעניין','מנהרה','כיכר תנועה','רמזור','אופנוע','אוטובוס תיירים','קרוואן או רכב קמפינג','טרקטור','שלט אזהרה מחיות בדרך','מעבר חציה','שדה פרחים או חמניות','כרם או מטע','אגם בצד הדרך','הר עם פסגה מושלגת','אוהל או חניון לילה','ציפורים על חוטי חשמל','שלט "עבודות בכביש"','קונוס תנועה כתום','מכונית עם אופניים על הגג','משאית בטון מסתובבת','דוכן פירות בצד הדרך','שלט חוצות ענק','מגדל מים','מקדש או כנסייה בכפר','דגל על עמוד גבוה','קשת בענן','שקיעה מחלון הרכב','לוחית רישוי מארץ אחרת','מכונית מדגם ישן','שלט "אין כניסה"','גשר להולכי רגל מעל הכביש','מכונת שטיפת מכוניות','שלט עם מספר הכביש'])},
  restaurant:{label:'מסעדות',inLabel:'במסעדות',icon:'utensils',spots:pool('restaurant',['תפריט בשפה מקומית','מנה שלא ניסיתם קודם','קינוח מיוחד','שולחן מעוצב או מקושט','מטבח פתוח או שף בעבודה','כלי הגשה מיוחד (לדוגמה קערת חרס, מחבת חמה)','שלט שם המסעדה','תבלינים או רטבים על השולחן','חדר אוכל עם נוף','מנה ששותפים כולם מהצלחת אחת','כוס שתייה מעוצבת','קישוט על הקיר (לדוגמה ציור, תמונה, תעודה)','שלט "ללא גלוטן"/"טבעוני" או דומה','שולחן מוגבה או ישיבה על הרצפה','חשבון או קבלה מעוצבת','קינוח שמגיע עם אש או עשן','מקלות אכילה','צלחת עם ציור או לוגו','בקבוק רוטב חריף','קערת אורז','מרק בקערה','פירות טרופיים','משקה בתוך קוקוס או אננס','מיץ בצבע זוהר','נרות על השולחן','פרחים על השולחן','מנה בצבע ירוק','גלידה בגביע','פיצה','מנה עם ביצה','לחם או פיתה טריים','צלחת ריקה אחרי ארוחה טובה','שלט "פתוח"','תפריט עם תמונות של המנות','אקווריום במסעדה','שולחן ליד המים','מנה שהגיעה על עלה','שיפודים','קשית מיוחדת','מפית מקופלת בצורה מיוחדת','מלחייה ופלפלייה מעוצבות','תנור עצים','מנה עם פירות ים','כיסא ילדים','קנקן תה','עוגה בוויטרינה','מגש פירות לקינוח','לוח "מנת היום"'])},
  // 0.9.2 (PO request): two more places. Draft content -- every item is one specific, photographable thing, none asks to photograph a person.
  nature:{label:'טבע',inLabel:'בטבע',icon:'leaf',spots:pool('nature',['עץ גבוה','פרח בצבע בולט','פרפר','נחל או מפל','סלע בצורה מעניינת','קן ציפור','פטריה','עלה גדול','חיפושית או נמלה','צמח עם קוצים','שביל בין העצים','ציפור על ענף','שורש עץ בולט מהאדמה','אגם או בריכת מים','גזע עם חור','הר או גבעה מרחוק','אצטרובל','בלוט','נוצה','חלזון','קורי עכביש','שפירית','צפרדע','לטאה','סנאי','עץ שנפל','טחב ירוק','עלה אדום או צהוב','שן הארי','גשר עץ קטן','שלט מסלול','ספסל בטבע','מערה או נקיק','קרני שמש בין העצים','אבן בצורת לב','קשת בענן','שלולית עם השתקפות','עקבות של חיה בבוץ','פרי בר על עץ','קקטוס','דבורה על פרח','במבוק','ענף בצורה מצחיקה','ענן בצורת חיה','פרח לבן','פרח סגול','ערימת אבנים','שקיעה בין ההרים'])},
  zoo:{label:'גן חיות',inLabel:'בגן החיות',icon:'paw',spots:pool('zoo',['פיל','ג\'ירפה','קוף','אריה','פינגווין','זברה','נחש או זוחל אחר','ציפור בתעופה','פלמינגו','דוב','תנין או צב','חיה שישנה','גור של חיה','שלט שמסביר על חיה','מפת הגן','פסל של חיה','נמר או טיגריס','היפופוטם','קרנף','גמל','קנגורו','תוכי צבעוני','ינשוף','טווס','לוטרה','כלב ים','דג באקווריום','צב ענק','עטלף','פנדה או פנדה אדומה','גורילה או אורנגאוטן','לָמָה','יען','עז או כבשה בפינת הליטוף','חיה שאוכלת','חיה בתוך המים','חיה עם כתמים','חיה עם זנב ארוך','קן או מחילה','בריכה עם ברווזים','שלט "אסור להאכיל"','רכבת קטנה בגן החיות','חיה שמסתכלת למצלמה','נוצה על הרצפה','פרפרייה','זיקית','ספסל בצורת חיה','חנות מזכרות עם בובות חיות'])},
};
export const BINGO_THEME_KEYS=Object.keys(BINGO_THEMES);

export function shuffled(list,random=Math.random){
  const copy=[...list];
  for(let index=copy.length-1;index>0;index-=1){const other=Math.floor(random()*(index+1));[copy[index],copy[other]]=[copy[other],copy[index]]}
  return copy;
}
export const BOARD_CELLS=BINGO_SIZE*BINGO_SIZE;
// 0.9.7: each place has 48 things; a board is 16 of them. `history` is this participant's record for the place, {spotId: sequence number of the board that dealt it}: things never dealt come first,
// then the least recently dealt (a lower number is older); ties are shuffled. With no history (the first board for a place) it is simply 16 at random out of the 48.
export function dealSpots(theme,history={},random=Math.random){
  const ids=(BINGO_THEMES[theme]?.spots||[]).map(spot=>spot.id),seen=history&&typeof history==='object'?history:{};
  return shuffled(ids,random).map((id,index)=>({id,index})).sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)||a.index-b.index).slice(0,BOARD_CELLS).map(entry=>entry.id);
}
// A participant's own arrangement: the dealt things, in a fresh order.
export const newBoardLayout=(theme,random=Math.random,history={})=>shuffled(dealSpots(theme,history,random),random);
export const newBoardId=(random=Math.random,now=Date.now())=>`b${now.toString(36)}${Math.floor(random()*36**3).toString(36).padStart(3,'0')}`;
const objectOf=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
// What this participant has been dealt at this place (dealtSpots[theme][participantId]); `record` stamps ids with the next sequence number unless they already have one.
export const dealtHistory=(game,theme,participantId)=>objectOf(objectOf(game?.dealtSpots)[theme])[participantId]||{};
export function recordDealt(game,theme,participantId,spotIds,onlyMissing=false){
  game.dealtSpots=objectOf(game.dealtSpots);game.dealtSpots[theme]=objectOf(game.dealtSpots[theme]);
  const history=game.dealtSpots[theme][participantId]=objectOf(game.dealtSpots[theme][participantId]);
  const todo=onlyMissing?spotIds.filter(id=>!history[id]):spotIds;
  if(!todo.length)return history;
  const next=Math.max(0,...Object.values(history).map(Number).filter(Number.isFinite))+1;
  for(const id of todo)history[id]=next;
  return history;
}

// The board of one participant in one theme, created the first time it is opened (never pre-generated for every theme x participant).
// A new board has an id (its photos live under it, so a second board never overwrites the first) and a start time. A board saved before 0.9.7 has neither and keeps its old photo path.
export function ensureBoard(game,theme,participantId,random=Math.random,now=new Date()){
  game.boards=objectOf(game.boards);
  game.boards[theme]=objectOf(game.boards[theme]);
  const existing=game.boards[theme][participantId];
  if(existing&&Array.isArray(existing.layout)&&existing.layout.length===BOARD_CELLS){existing.found=objectOf(existing.found);return existing}
  const layout=newBoardLayout(theme,random,dealtHistory(game,theme,participantId));
  recordDealt(game,theme,participantId,layout);
  return game.boards[theme][participantId]={id:newBoardId(random,now.getTime()),startedAt:now.toISOString(),layout,found:{}};
}

// Rows and columns only (no diagonals) plus the whole board. Cell indexes are positions in `layout`.
export const LINE_CELLS=(()=>{
  const lines={};
  for(let row=0;row<BINGO_SIZE;row+=1)lines[`row-${row}`]=Array.from({length:BINGO_SIZE},(_,col)=>row*BINGO_SIZE+col);
  for(let col=0;col<BINGO_SIZE;col+=1)lines[`col-${col}`]=Array.from({length:BINGO_SIZE},(_,row)=>row*BINGO_SIZE+col);
  lines.board=Array.from({length:BINGO_SIZE*BINGO_SIZE},(_,index)=>index);
  return lines;
})();
export function completedLines(board){
  const found=board?.found||{},layout=board?.layout||[];
  return Object.entries(LINE_CELLS).filter(([,cells])=>cells.every(index=>layout[index]&&found[layout[index]])).map(([key])=>key);
}
export const foundCount=board=>Object.keys(board?.found||{}).length;
// Completions that have not celebrated yet, and the one caption to show (a photo can finish a row AND a column at once).
export function freshCompletions(board,celebrated=[]){
  const fresh=completedLines(board).filter(key=>!celebrated.includes(key));
  if(!fresh.length)return {keys:[],caption:'',big:false};
  if(fresh.includes('board'))return {keys:fresh,caption:'הלוח הושלם!',big:true};
  const rows=fresh.filter(key=>key.startsWith('row-')).length,cols=fresh.filter(key=>key.startsWith('col-')).length;
  return {keys:fresh,caption:rows&&cols?'שורה ועמודה הושלמו!':rows>1?'כמה שורות הושלמו!':cols>1?'כמה עמודות הושלמו!':rows?'שורה הושלמה!':'עמודה הושלמה!',big:false};
}
// Photos live inside the Storage layout the security rules already allow: trips/{tripId}/sources/{sourceId}/{file}. A board with an id puts it in the source id.
export const bingoPhotoLocation=(theme,participantId,spotId,boardId='')=>({sourceId:`bingo_${theme}_${participantId}${boardId?`_${boardId}`:''}`,filename:`${spotId}.jpg`});
export const boardPhotoPaths=board=>Object.values(board?.found||{}).map(entry=>entry?.photoPath).filter(Boolean);
// every photo a Bingo game document holds: the current boards and the saved ones (the trip erase and a board delete sweep these)
export function gamePhotoPaths(gameData){
  const paths=[];
  for(const group of [gameData?.boards,gameData?.savedBoards])for(const byParticipant of Object.values(objectOf(group)))for(const entry of Object.values(objectOf(byParticipant))){
    for(const board of Array.isArray(entry)?entry:[entry])paths.push(...boardPhotoPaths(board));
  }
  return paths;
}
// Reset = delete the board and its celebrations outright; the next render recreates it fresh (dealt from the 48) through ensureBoard.
export function dropBoard(game,theme,participantId){
  if(game.boards?.[theme])delete game.boards[theme][participantId];
  if(game.celebratedLines?.[theme])delete game.celebratedLines[theme][participantId];
}

// ---- 0.9.7: saved boards ("לוחות קודמים"). A saved board is {id,startedAt,savedAt,layout,found,celebratedLines}, newest first, view only. ----
export const SAVED_BOARDS_PER_PLACE=10;   // per participant, per place: about 4 KB each, so the Bingo document stays far under Firestore's 1 MB
export const SAVED_BOARDS_TOTAL=120;      // per trip: 120 x 4 KB = about 480 KB at the very most
export const savedBoardsOf=(game,theme,participantId)=>{const list=objectOf(objectOf(game?.savedBoards)[theme])[participantId];return Array.isArray(list)?list:[]};
export const totalSavedBoards=game=>Object.values(objectOf(game?.savedBoards)).reduce((sum,byParticipant)=>sum+Object.values(objectOf(byParticipant)).reduce((inner,list)=>inner+(Array.isArray(list)?list.length:0),0),0);
export function canSaveBoard(game,theme,participantId){
  if(savedBoardsOf(game,theme,participantId).length>=SAVED_BOARDS_PER_PLACE)return {ok:false,reason:'place'};
  if(totalSavedBoards(game)>=SAVED_BOARDS_TOTAL)return {ok:false,reason:'total'};
  return {ok:true,reason:''};
}
export const isBingoBoard=board=>foundCount(board)===BOARD_CELLS&&BOARD_CELLS>0;
// "לוח חדש": the current board (finished or not) goes to the saved list with its photos and its line celebrations; 16 things this participant has not had recently are dealt.
// A board with no photo has nothing to keep: it is just dealt again. Nothing is deleted here, so there is no confirmation.
export function saveAndDealNew(game,theme,participantId,random=Math.random,now=new Date()){
  const current=game.boards?.[theme]?.[participantId];
  const kept=current&&Array.isArray(current.layout)&&foundCount(current)>0;
  if(kept){
    const allowed=canSaveBoard(game,theme,participantId);if(!allowed.ok)return {ok:false,reason:allowed.reason};
  }
  let saved=null;
  if(kept){
    const stamps=Object.values(current.found||{}).map(entry=>entry?.foundAt).filter(Boolean).sort();
    saved={id:current.id||newBoardId(random,now.getTime()),startedAt:current.startedAt||stamps[0]||now.toISOString(),savedAt:now.toISOString(),layout:[...current.layout],found:current.found,celebratedLines:[...(game.celebratedLines?.[theme]?.[participantId]||[])]};
    game.savedBoards=objectOf(game.savedBoards);game.savedBoards[theme]=objectOf(game.savedBoards[theme]);
    game.savedBoards[theme][participantId]=[saved,...savedBoardsOf(game,theme,participantId)];
  }
  // a board from before 0.9.7 was never recorded as dealt: its things count as had
  if(current&&Array.isArray(current.layout))recordDealt(game,theme,participantId,current.layout,true);
  dropBoard(game,theme,participantId);
  const board=ensureBoard(game,theme,participantId,random,now);
  return {ok:true,saved,board,savedCount:saved?foundCount(saved):0};
}
export const findSavedBoard=(game,theme,participantId,boardId)=>savedBoardsOf(game,theme,participantId).find(board=>board.id===boardId)||null;
// Removes a saved board from the list and returns it (the caller deletes its photos first).
export function removeSavedBoard(game,theme,participantId,boardId){
  const list=savedBoardsOf(game,theme,participantId),index=list.findIndex(board=>board.id===boardId);
  if(index<0)return null;
  const [removed]=list.splice(index,1);
  if(!list.length&&game.savedBoards?.[theme])delete game.savedBoards[theme][participantId];
  return removed;
}

// ---- Offline play (0.9.2 follow-up, PO request) -- a photo is saved on the device first and uploaded when there is a connection. ----
// The Storage path is known the moment the photo is taken; `pending:true` on a found entry means "not in Storage yet", `v` stamps each capture.
export const bingoStoragePath=(tripId,theme,participantId,spotId,boardId='')=>{const location=bingoPhotoLocation(theme,participantId,spotId,boardId);return `trips/${tripId}/sources/${location.sourceId}/${location.filename}`};
// the source id and file name of a photo, read back from its stored path (a saved board's photos keep the path they were taken under)
export function locationOfPath(photoPath){const parts=String(photoPath||'').split('/'),index=parts.indexOf('sources');return index>=0&&parts.length>=index+3?{sourceId:parts[index+1],filename:parts.slice(index+2).join('/')}:null}
// the found entry of a pending item: on the current board, or on a saved board (the participant pressed "לוח חדש" before the photo was uploaded)
export const pendingEntry=(game,item)=>item.boardId?findSavedBoard(game,item.theme,item.participantId,item.boardId)?.found?.[item.spotId]:game?.boards?.[item.theme]?.[item.participantId]?.found?.[item.spotId];
export function pendingPhotos(game){
  const list=[],visit=(theme,participantId,board,boardId)=>{for(const [spotId,entry] of Object.entries(board?.found||{}))if(entry?.pending&&entry.photoPath)list.push({theme,participantId,spotId,photoPath:entry.photoPath,v:entry.v,boardId})};
  for(const [theme,byParticipant] of Object.entries(game?.boards||{}))for(const [participantId,board] of Object.entries(byParticipant||{}))visit(theme,participantId,board,'');
  for(const [theme,byParticipant] of Object.entries(objectOf(game?.savedBoards)))for(const [participantId,boards] of Object.entries(objectOf(byParticipant)))for(const board of Array.isArray(boards)?boards:[])visit(theme,participantId,board,board.id);
  return list;
}
// Erasing a photo can un-complete a line; forget those celebrations so finishing the line again celebrates again.
export const pruneCelebrated=(board,celebrated)=>{const done=completedLines(board);return (celebrated||[]).filter(key=>done.includes(key))};
// Uploads every pending photo it can. Dependencies are injected (getGame, getBlob, upload, online, save) so the offline -> online flow is testable.
// A photo that was replaced while its upload was in flight keeps its pending flag (the stamp `v` no longer matches) and goes round again.
export async function syncPendingPhotos({getGame,getBlob,upload,online,save}){
  const result={uploaded:0,lost:0,pending:0};
  if(!online())return {...result,pending:pendingPhotos(getGame()).length};
  for(let round=0;round<3;round+=1){
    let again=false;
    for(const item of pendingPhotos(getGame())){
      const live=()=>pendingEntry(getGame(),item);
      if(!live()?.pending||live().v!==item.v)continue;
      const blob=await getBlob(item.photoPath);
      if(!blob){result.lost+=1;continue}
      await upload({...item,blob});
      const after=live();
      if(after?.pending&&after.v===item.v){delete after.pending;result.uploaded+=1;await save()}else again=true;
    }
    if(!again)break;
  }
  result.pending=pendingPhotos(getGame()).length;
  return result;
}
