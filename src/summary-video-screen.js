// Release 1.5: the trip summary video's screen and builder. Loaded only when the card is tapped (dynamic import in v5-app.js), with the video library.
// Everything happens on the phone: nothing is sent to a server, and the finished video is not stored.
import {Output,Mp4OutputFormat,BufferTarget,CanvasSource,AudioBufferSource,Input,BlobSource,MP4,QTFF,CanvasSink,canEncodeAudio,canEncodeVideo} from 'mediabunny';
import {downloadAttachment} from './cloud-store.js';
import {getLocalPhoto,hasLocalPhoto,putLocalPhoto} from './local-photos.js';
import {LENGTHS,dayNumber,fileName,fitShots,mediaOf,pickSentences,placeChoices,placeFor,playable,sentencesOf,storyboard,wrapLines} from './summary-video.js';
import './summary-video.css';
import appleCider from './music/apple-cider.m4a?url';
import ciderCourse from './music/cider-course-1.m4a?url';

const W=1080,H=1920,FPS=30,FONT='Heebo,"Noto Sans Thai",Arial,sans-serif';
// Both by Zane Little Music, CC0. Sources: opengameart.org/content/apple-cider and /apple-cider-juiced
export const MUSIC=[{id:'cider',title:'Apple Cider',url:appleCider},{id:'course',title:'Apple Cider Juiced',url:ciderCourse}];
const SHARE_SEEN='familytrips-video-share-notice';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const longDate=day=>new Intl.DateTimeFormat('he-IL',{day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(`${day}T12:00:00Z`));

let host=null,s=null;
export function openSummaryVideo(state,{rangeText}){
  close(false);
  const trip=state.trip;
  s={state:JSON.parse(JSON.stringify(state)),rangeText,step:'setup',games:true,words:true,names:false,seconds:30,music:'',media:mediaOf(state),sentences:sentencesOf(state),
    blobs:new Map(),urls:new Map(),removed:new Set(),dropped:new Set(),added:new Set(),swapped:{},captions:{},opening:'',shots:[],error:'',progress:0,abort:null,file:null,fileUrl:'',notice:false,trip};
  host=document.createElement('div');host.id='summary-video';host.dir='rtl';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','סרטון מהטיול');
  host.addEventListener('click',onClick);host.addEventListener('change',onChange);
  document.body.append(host);
  history.pushState({summaryVideo:true},'');
  addEventListener('popstate',onBack);
  document.addEventListener('visibilitychange',onHidden);
  render();
}
function onBack(){close(false)}
// a locked screen or a switch to another app stops the build, and says so
function onHidden(){
  if(!document.hidden||s?.step!=='building')return;
  s.abort.abort();s.step='preview';
  s.error='היצירה נעצרה כי המסך ננעל או שעברתם לאפליקציה אחרת. נסו שוב והשאירו את המסך פתוח.';
  render();
}
function close(goBack){
  if(!host)return;
  removeEventListener('popstate',onBack);
  document.removeEventListener('visibilitychange',onHidden);
  s.abort?.abort();
  for(const url of s.urls.values())URL.revokeObjectURL(url);
  if(s.fileUrl)URL.revokeObjectURL(s.fileUrl);
  host.remove();host=null;s=null;
  if(goBack&&history.state?.summaryVideo)history.back();
}

// ---------- screens ----------
const head=title=>`<header class="sv-head"><h2>${title}</h2><button type="button" class="sv-x" data-sv="close" aria-label="סגירה">✕</button></header>`;
const check=(name,label,count,on)=>`<label class="sv-source"><input type="checkbox" name="${name}" ${on?'checked':''}><span>${label}</span><b>${count}</b></label>`;
const choice=(name,value,label,on)=>`<label class="sv-choice"><input type="radio" name="${name}" value="${value}" ${on?'checked':''}><span>${label}</span></label>`;
function setupScreen(){
  return `${head('יוצרים סרטון מהטיול')}<h3>מה נכנס</h3>${check('games','מהמשחקים',s.media.length,s.games)}${check('words','משפטים שכתבתם',s.sentences.length,s.words)}<label class="sv-source"><input type="checkbox" name="names" ${s.names?'checked':''}><span>להציג שמות</span></label>
<h3>אורך</h3><div class="sv-row">${choice('seconds',30,'30 שניות',s.seconds===30)}${choice('seconds',60,'דקה',s.seconds===60)}</div>
<h3>מוזיקה</h3><div class="sv-row">${choice('music','','בלי מוזיקה',!s.music)}${MUSIC.map(track=>choice('music',track.id,esc(track.title),s.music===track.id)).join('')}</div>
${navigator.onLine?'':'<p class="sv-note">צריך חיבור לאינטרנט כדי להוריד את התמונות. תמונות שנמצאות בטלפון הזה ייכנסו.</p>'}
${s.error?`<p class="sv-error" role="alert">${esc(s.error)}</p>`:''}
<button type="button" class="sv-main" data-sv="prepare" ${s.games&&s.media.length?'':'disabled'}>לתצוגה מוקדמת</button>`;
}
function sentenceList(){
  if(!s.words)return [];
  const sentences=onShownDays();
  const picked=pickSentences(sentences,LENGTHS[s.seconds].sentences,{showNames:s.names,removed:s.removed,swapped:s.swapped});
  const added=sentences.filter(x=>s.added.has(x.id)&&!s.removed.has(x.id));
  return [...added,...picked.filter(x=>!added.includes(x))].filter(x=>cardFits(x.text)).slice(0,LENGTHS[s.seconds].sentences);
}
// a day with no photo in the video is not shown, so its sentences are not used either
const onShownDays=()=>{const days=new Set(shownShots().map(shot=>shot.day));return s.sentences.filter(x=>days.has(x.day))};
const shownShots=()=>s.shots.filter(shot=>!s.removed.has(shot.key)&&!s.dropped.has(shot.key));
function shotCaption(shot){
  const place=s.captions[shot.key]??placeFor(shot,s.state.items);
  return [shot.caption,place,s.names?shot.person:''].filter(Boolean).join(' · ');
}
const dayTitle=day=>dayNumber(s.trip,day)?`יום ${dayNumber(s.trip,day)} · ${longDate(day)}`:longDate(day);
function shotTile(shot,isOpening){
  const url=s.urls.get(shot.key),gone=s.dropped.has(shot.key);
  const mark=gone?'<p class="sv-mark">לא ייכנס בטלפון הזה · בטלפון שצילם אותו הסרטון ייכנס</p>':shot.still?'<p class="sv-mark">יוצג כתמונה · בטלפון שצילם אותו הסרטון ייכנס כמו שהוא</p>':'';
  const choices=shot.kind==='bingo'?placeChoices(shot.day,s.state.items):[];
  const current=s.captions[shot.key]??placeFor(shot,s.state.items);
  return `<li class="sv-shot">${url?(shot.type==='video'&&!shot.still?`<video src="${url}#t=0.5" muted playsinline preload="metadata"></video>`:`<img src="${url}" alt="">`):'<span class="sv-blank"></span>'}
<div class="sv-shot-main"><p>${esc(shotCaption(shot))}</p>${shot.type==='video'?'<small>וידאו</small>':''}${mark}
${choices.length||current&&shot.kind==='bingo'?`<label class="sv-place">לא נכון? בחרו מקום <select name="place" data-key="${esc(shot.key)}"><option value="">בלי מקום</option>${[...new Set([current,...choices])].filter(Boolean).map(c=>`<option ${c===current?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`:''}
${gone?'':`<div class="sv-row"><button type="button" data-sv="open" data-key="${esc(shot.key)}" aria-pressed="${isOpening}">${isOpening?'★ תמונת הפתיחה':'☆ לפתיחה'}</button><button type="button" data-sv="remove" data-key="${esc(shot.key)}">להוציא</button></div>`}</div></li>`;
}
function previewScreen(){
  const shots=shownShots(),sentences=sentenceList(),listed=s.shots.filter(shot=>!s.removed.has(shot.key));
  const opening=shots.find(shot=>shot.key===s.opening)?.key||shots[0]?.key;
  const spare=s.words&&s.added.size<LENGTHS[s.seconds].sentences?onShownDays().filter(x=>x.named&&!s.names&&!s.added.has(x.id)&&!s.removed.has(x.id)):[];
  const days=[...new Set([...listed,...sentences,...spare].map(x=>x.day))].sort();
  return `${head('תצוגה מוקדמת')}${s.names?'<p class="sv-note" role="status">שמות מוצגים בסרטון</p>':''}${days.map(day=>`<h3>${dayTitle(day)}</h3><ul class="sv-list">${listed.filter(x=>x.day===day).map(shot=>shotTile(shot,shot.key===opening)).join('')}
${sentences.filter(x=>x.day===day).map(x=>`<li class="sv-card"><p>"${esc(x.text)}"</p><div class="sv-row">${onShownDays().some(o=>o.day===day&&o.id!==x.id&&!s.removed.has(o.id)&&(s.names||!o.named))?`<button type="button" data-sv="swap" data-day="${day}">משפט אחר</button>`:''}<button type="button" data-sv="remove" data-key="${x.id}">להוציא</button></div></li>`).join('')}
${spare.filter(x=>x.day===day).map(x=>`<li class="sv-card sv-spare"><p>"${esc(x.text)}"</p><small>יש כאן שם</small><button type="button" data-sv="add" data-key="${x.id}">להוסיף</button></li>`).join('')}</ul>`).join('')}
${s.error?`<p class="sv-error" role="alert">${esc(s.error)}</p>`:''}
<div class="sv-bar"><button type="button" data-sv="back">חזרה</button><button type="button" class="sv-main" data-sv="build" ${shots.length?'':'disabled'}>יוצרים את הסרטון</button></div>`;
}
function doneScreen(){
  const file=s.file,canShare=Boolean(navigator.canShare?.({files:[file]}));
  return `${head('הסרטון מוכן')}<video class="sv-result" src="${s.fileUrl}" controls playsinline></video>
${file.type.includes('webm')?'<p class="sv-note">הסרטון נשמר בפורמט WebM. ייתכן שאינסטגרם לא תקבל אותו.</p>':''}
${s.noMusic?'<p class="sv-note">המוזיקה לא ירדה, והסרטון נוצר בלי מוזיקה. עם חיבור לאינטרנט אפשר ליצור מחדש.</p>':''}
${s.notice?'<p class="sv-note" role="alert">בסרטון יש תמונות של ילדים ומשפטים שכתבתם. כדאי לבדוק אותו לפני שמשתפים ברשת פתוחה</p><button type="button" class="sv-main" data-sv="share-now">ממשיכים לשיתוף</button>':canShare?'<button type="button" class="sv-main" data-sv="share">שיתוף</button>':'<p class="sv-note">שמרו את הסרטון ושתפו אותו מהגלריה</p>'}
<button type="button" data-sv="save">שמירה בטלפון</button><button type="button" data-sv="again">יצירה מחדש</button>`;
}
function render(){
  if(!host)return;
  const scroll=host.scrollTop;
  host.innerHTML=`<div class="sv-page">${s.step==='setup'?setupScreen():s.step==='preview'?previewScreen():s.step==='done'?doneScreen()
    :s.step==='data'?`${head('הורדה')}<p class="sv-note">ההורדה כ־${s.downloadMb}MB. עדיף Wi‑Fi</p><button type="button" class="sv-main" data-sv="download">ממשיכים בכל זאת</button><button type="button" data-sv="back">חזרה</button>`
    :`${head(s.step==='loading'?'מכינים את התצוגה':'יוצרים את הסרטון')}<progress max="100" value="${s.progress}"></progress><p class="sv-percent" role="status">${s.progress}%</p><p class="sv-note">להשאיר את המסך פתוח.</p><button type="button" data-sv="cancel">ביטול</button>`}</div>`;
  host.scrollTop=scroll;
}
const progress=value=>{if(!host||s.progress===value)return;s.progress=value;const bar=host.querySelector('progress');if(bar){bar.value=value;host.querySelector('.sv-percent').textContent=`${value}%`}};

// ---------- loading the chosen photos and videos ----------
async function startPrepare(confirmed){
  s.shots=fitShots(s.media,s.seconds,{cards:s.words?Math.min(LENGTHS[s.seconds].sentences,s.sentences.length):0});s.error='';
  if(!confirmed){
    const connection=navigator.connection;
    let bytes=0;for(const shot of s.shots)if(!await hasLocalPhoto(shot.path))bytes+=shot.size||300000;
    if(!host)return;
    if(bytes>50e6&&(connection?.type==='cellular'||connection?.saveData)){s.step='data';s.downloadMb=Math.round(bytes/1e6);render();return}
  }
  const run=s,controller=s.abort=new AbortController();
  s.step='loading';s.progress=0;render();
  let done=0,missing=0;
  for(const shot of s.shots){
    if(controller.signal.aborted||s!==run)return;
    if(!s.blobs.has(shot.key)&&!s.dropped.has(shot.key))try{
      let blob=await getLocalPhoto(shot.path);
      if(!blob){blob=await downloadAttachment(shot.path,shot.type==='video'?'video/mp4':'image/jpeg');putLocalPhoto(shot.path,blob,{keepInMemory:false})}
      if(shot.type==='video'){
        const usable=await playable(blob,{canDecode,stillFrame});
        if(usable){shot.still=usable.still;blob=usable.blob}else run.dropped.add(shot.key);
      }
      if(s!==run)return;
      if(!s.dropped.has(shot.key)){s.blobs.set(shot.key,blob);s.urls.set(shot.key,URL.createObjectURL(blob))}
    }catch(error){console.warn('Summary video: could not load',shot.path,error);missing++}
    if(s!==run)return;
    progress(Math.round(++done/s.shots.length*100));
  }
  s.shots=s.shots.filter(shot=>s.blobs.has(shot.key)||s.dropped.has(shot.key));
  s.step=s.shots.length?'preview':'setup';
  s.error=s.shots.length?(missing?`${missing} קבצים לא ירדו ולא ייכנסו. בדקו את החיבור.`:''):'לא הצלחנו להוריד תמונות. בדקו את החיבור ונסו שוב.';
  render();
}
const openVideo=blob=>new Input({formats:[MP4,QTFF],source:new BlobSource(blob)});
async function canDecode(blob){
  if(!('VideoDecoder' in window))return false;
  try{const track=await openVideo(blob).getPrimaryVideoTrack();return Boolean(track&&await track.canDecode())}catch{return false}
}
// the safety net: one frame the phone can pull out of a video it cannot otherwise read
function stillFrame(blob){
  return new Promise(resolve=>{
    const video=document.createElement('video'),url=URL.createObjectURL(blob);
    const done=frame=>{clearTimeout(timer);URL.revokeObjectURL(url);resolve(frame)},timer=setTimeout(()=>done(null),8000);
    video.muted=true;video.playsInline=true;video.preload='auto';
    video.onloadedmetadata=()=>{video.currentTime=video.duration/2||0};
    video.onseeked=()=>{
      const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;
      if(!canvas.width)return done(null);
      const ctx=canvas.getContext('2d');ctx.drawImage(video,0,0);
      const sample=ctx.getImageData(0,0,Math.min(64,canvas.width),Math.min(64,canvas.height)).data;
      if(!sample.some((value,i)=>i%4!==3&&value>8))return done(null);
      canvas.toBlob(done,'image/jpeg',.85);
    };
    video.onerror=()=>done(null);video.src=url;
  });
}

// ---------- drawing ----------
function setText(ctx,size){ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font=`700 ${size}px ${FONT}`}
function fitLines(ctx,text,{size,min,max,lines}){
  for(let px=size;px>=min;px-=4){setText(ctx,px);const rows=wrapLines(text,value=>ctx.measureText(value).width,max);if(rows.length<=lines&&rows.every(row=>ctx.measureText(row).width<=max))return {px,rows}}
  return null;
}
let measureCtx=null;
function cardFits(text){
  measureCtx=measureCtx||document.createElement('canvas').getContext('2d');
  return Boolean(fitLines(measureCtx,`"${text}"`,{size:84,min:56,max:950,lines:3}));
}
// text stays between the top 14% and the bottom 35% of the frame
function writeAt(ctx,text,centre,options){
  const fit=fitLines(ctx,text,{max:950,lines:2,min:36,...options});if(!fit)return;
  ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=20;
  fit.rows.forEach((row,i)=>ctx.fillText(row,W/2,centre+(i-(fit.rows.length-1)/2)*fit.px*1.35+fit.px*.35));
  ctx.shadowBlur=0;
}
function drawFill(ctx,image,zoom){
  const scale=Math.max(W/image.width,H/image.height)*zoom,w=image.width*scale,h=image.height*scale;
  ctx.drawImage(image,(W-w)/2,(H-h)/2,w,h);
}
// a blur that works on every phone (Safari has no canvas filter): draw tiny, then stretch
function blurred(image){
  const small=document.createElement('canvas');small.width=36;small.height=64;
  const ctx=small.getContext('2d'),scale=Math.max(36/image.width,64/image.height);
  ctx.drawImage(image,(36-image.width*scale)/2,(64-image.height*scale)/2,image.width*scale,image.height*scale);
  return small;
}
// a tall photo fills the frame; a wide one is shown whole over its own blur
function drawPhoto(ctx,image,back,t){
  const zoom=1+.1*t;
  if(image.width/image.height<.8)return drawFill(ctx,image,zoom);
  drawFill(ctx,back,1);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);
  const scale=Math.min(W/image.width,H/image.height)*zoom,w=image.width*scale,h=image.height*scale;
  ctx.drawImage(image,(W-w)/2,(H-h)/2,w,h);
}
// stands behind a card or title when a video gives no picture to use
function plainBitmap(){
  const canvas=document.createElement('canvas');canvas.width=108;canvas.height=192;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#123F42';ctx.fillRect(0,0,108,192);
  return canvas;
}
async function loadBitmap(blob){
  const full=await createImageBitmap(blob,{imageOrientation:'from-image'}),scale=1080/Math.max(full.width,full.height);
  if(scale>=1)return full;
  const small=await createImageBitmap(full,{resizeWidth:Math.round(full.width*scale),resizeHeight:Math.round(full.height*scale),resizeQuality:'high'});
  full.close();return small;
}

// ---------- building ----------
async function soundtrack(seconds){
  const rate=48000,ctx=new OfflineAudioContext(2,Math.ceil(rate*seconds),rate),track=MUSIC.find(item=>item.id===s.music);
  if(track)try{
    const response=await fetch(track.url);if(!response.ok)throw new Error(`music ${response.status}`);
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=await ctx.decodeAudioData(await response.arrayBuffer());source.loop=true;
    gain.gain.setValueAtTime(1,Math.max(0,seconds-2));gain.gain.linearRampToValueAtTime(0,seconds);
    source.connect(gain).connect(ctx.destination);source.start();
  }catch(error){console.warn('Summary video: no music',error);s.noMusic=true}   // the video is still made
  return ctx.startRendering();   // silent without a track: the file still carries an AAC stream
}
// WebCodecs writes the MP4 frame by frame; a phone without it records the canvas in real time instead
async function createWriter(canvas,seconds){
  if('VideoEncoder' in window&&await canEncodeVideo('avc',{width:W,height:H,bitrate:6e6})){
    const output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()});
    const video=new CanvasSource(canvas,{codec:'avc',bitrate:6e6});output.addVideoTrack(video,{frameRate:FPS});
    let audio=null;
    if(await canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000,bitrate:128000})){audio=new AudioBufferSource({codec:'aac',bitrate:128000});output.addAudioTrack(audio)}
    await output.start();
    if(audio){await audio.add(await soundtrack(seconds));audio.close()}
    return {decodes:true,add:frame=>video.add(frame/FPS,1/FPS),async finish(){video.close();await output.finalize();return new Blob([output.target.buffer],{type:'video/mp4'})},cancel:()=>output.cancel()};
  }
  const type=['video/mp4;codecs=avc1','video/mp4','video/webm'].find(value=>window.MediaRecorder?.isTypeSupported(value));
  if(!type||!canvas.captureStream)throw Object.assign(new Error('unsupported'),{unsupported:true});
  const recorder=new MediaRecorder(canvas.captureStream(FPS),{mimeType:type,videoBitsPerSecond:6e6}),parts=[];
  recorder.ondataavailable=event=>parts.push(event.data);
  const stopped=new Promise(resolve=>{recorder.onstop=resolve});
  recorder.start();
  const started=performance.now();
  return {decodes:false,add:frame=>new Promise(resolve=>setTimeout(resolve,Math.max(0,started+(frame+1)*1000/FPS-performance.now()))),
    async finish(){recorder.stop();await stopped;return new Blob(parts,{type:type.split(';')[0]})},cancel(){if(recorder.state!=='inactive')recorder.stop()}};
}

async function build(){
  const run=s,controller=s.abort=new AbortController(),aborted=()=>controller.signal.aborted||s!==run;
  const shots=shownShots(),sentences=sentenceList();
  s.step='building';s.progress=0;s.error='';s.noMusic=false;render();
  let writer=null,lock=null;
  try{
    lock=await navigator.wakeLock?.request('screen').catch(()=>null);
    await document.fonts.load(`700 84px Heebo`,'אבג abc');
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d');
    // a video this writer cannot decode is shown as its still frame
    const board=storyboard(shots.map(shot=>({...shot,type:shot.type==='video'&&!shot.still?'video':'photo'})),sentences,s.seconds,{opening:s.opening});
    const total=board.reduce((sum,part)=>sum+Math.round(part.seconds*FPS),0);
    writer=await createWriter(canvas,total/FPS);
    let frame=0;
    const emit=async(count,draw)=>{for(let i=0;i<count;i++){if(aborted())throw new Error('aborted');draw(count>1?i/(count-1):0);await writer.add(frame++);progress(Math.min(99,Math.round(frame/total*100)))}};
    for(const part of board){
      const count=Math.round(part.seconds*FPS),title=part.kind==='shot'&&part.first?[dayNumber(s.trip,part.shot.day)?`יום ${dayNumber(s.trip,part.shot.day)}`:longDate(part.shot.day),s.captions[part.shot.key]??placeFor(part.shot,s.state.items)].filter(Boolean).join(' · '):'';
      const overlay=()=>{if(part.kind!=='shot')return;if(title)writeAt(ctx,title,360,{size:72});writeAt(ctx,shotCaption(part.shot),1150,{size:52})};
      if(part.kind==='end'){
        const counts=[`${new Set(shots.map(x=>x.day)).size} ימים`,`${s.media.filter(x=>x.kind==='challenge').length} אתגרים`,`${s.media.filter(x=>x.kind==='bingo').length} משבצות בינגו`].join(' · ');
        await emit(count,()=>{ctx.fillStyle='#123F42';ctx.fillRect(0,0,W,H);writeAt(ctx,s.trip.name,620,{size:84});writeAt(ctx,counts,860,{size:56});writeAt(ctx,'נוצר ב־FamilyTrips',1190,{size:40,min:36})});
        continue;
      }
      const blob=s.blobs.get(part.shot.key);
      if(part.kind==='shot'&&part.shot.type==='video'&&writer.decodes){
        const track=await openVideo(blob).getPrimaryVideoTrack(),length=await track.computeDuration(),from=Math.max(0,length/2-part.seconds/2);
        const sink=new CanvasSink(track,{width:W,height:H,fit:'cover',poolSize:2}),times=Array.from({length:count},(_,i)=>Math.min(from+i/FPS,Math.max(0,length-.05)));
        let last=null;
        for await(const wrapped of sink.canvasesAtTimestamps(times)){last=wrapped?.canvas||last;await emit(1,()=>{if(last)ctx.drawImage(last,0,0,W,H);overlay()})}
        continue;
      }
      // one image in memory at a time
      const picture=part.shot.type==='video'&&!part.shot.still?await stillFrame(blob):blob;
      const image=picture?await loadBitmap(picture):plainBitmap(),back=blurred(image);
      try{
        if(part.kind==='card'){
          const text=`"${part.sentence.text}"`;
          await emit(count,()=>{drawFill(ctx,back,1);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);writeAt(ctx,text,H*.42,{size:84,min:56,lines:3})});
        }else await emit(count,t=>{
          drawPhoto(ctx,image,back,t);
          if(part.kind==='opening'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);writeAt(ctx,s.trip.name,H*.38,{size:110,min:56});writeAt(ctx,s.rangeText(s.trip.startDate,s.trip.endDate),H*.52,{size:56})}
          else overlay();
        });
      }finally{image.close?.()}
    }
    const blob=await writer.finish();writer=null;
    if(aborted())return;
    s.file=new File([blob],fileName(s.trip).replace(/mp4$/,blob.type.includes('webm')?'webm':'mp4'),{type:blob.type});
    if(s.fileUrl)URL.revokeObjectURL(s.fileUrl);
    s.fileUrl=URL.createObjectURL(s.file);s.step='done';render();
  }catch(error){
    Promise.resolve(writer?.cancel()).catch(()=>{});
    if(aborted())return;
    console.warn('Summary video failed',error);
    s.step='preview';
    s.error=error.unsupported?'הטלפון הזה לא יכול ליצור סרטון. אפשר לנסות בטלפון אחר במשפחה':'יצירת הסרטון נעצרה. השאירו את המסך פתוח ונסו שוב.';
    s.retryShort=!error.unsupported&&s.seconds===60;
    render();
    if(s.retryShort)host.querySelector('.sv-error').insertAdjacentHTML('afterend','<button type="button" data-sv="short">ננסה 30 שניות</button>');
  }finally{lock?.release().catch(()=>{})}
}

async function share(){
  try{await navigator.share({files:[s.file],title:s.trip.name})}
  catch(error){if(error.name!=='AbortError')console.warn('Share failed',error)}
}
function onClick(event){
  const button=event.target.closest('[data-sv]');if(!button||!s)return;
  const {sv,key,day}=button.dataset;
  if(sv==='close')return close(true);
  if(sv==='prepare')return startPrepare(false);
  if(sv==='download')return startPrepare(true);
  if(sv==='build')return build();
  if(sv==='share'){if(localStorage.getItem(SHARE_SEEN))return share();localStorage.setItem(SHARE_SEEN,'1');s.notice=true}
  else if(sv==='share-now'){s.notice=false;share()}
  else if(sv==='save'){const link=document.createElement('a');link.href=s.fileUrl;link.download=s.file.name;link.click();return}
  else if(sv==='cancel'){s.abort?.abort();s.step=s.step==='building'?'preview':'setup'}
  else if(sv==='again'||sv==='back'){s.step=sv==='again'?'preview':'setup';s.error=''}
  else if(sv==='short'){s.seconds=30;s.error='';return startPrepare(true)}
  else if(sv==='open')s.opening=key;
  else if(sv==='remove'){s.removed.add(key);s.added.delete(key)}
  else if(sv==='add')s.added.add(key);
  else if(sv==='swap')s.swapped[day]=(s.swapped[day]||0)+1;
  render();
}
function onChange(event){
  const {name,value,checked,dataset}=event.target;
  if(name==='games')s.games=checked;
  else if(name==='words')s.words=checked;
  else if(name==='names')s.names=checked;
  else if(name==='seconds')s.seconds=Number(value);
  else if(name==='music')s.music=value;
  else if(name==='place')s.captions[dataset.key]=value;
  render();
}
