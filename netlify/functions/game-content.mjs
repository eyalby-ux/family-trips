// Beta 0.9.1: per-trip AI game content. A sibling of smart-import.mjs, not another entry in its OPERATIONS map: that map is
// built around reading a document (prepareSource, place validation, classification), none of which applies to "write
// questions". It reuses the same _shared/ auth, the SAME daily quota pool (one build tap = one of the 10 calls; the bounded
// top-up inside a build is not a second tap) and the same audit log. Pantomime (0.9.3) adds a `generate_pantomime` kind here.
import crypto from 'node:crypto';
import OpenAI from 'openai';
import {authorize,httpError} from './_shared/smart-import-auth.mjs';
import {claimChallengeDay,consumeAccountCounter,consumeDailyQuota,finishChallengeDay,releaseChallengeDay,consumeTripCounter,readAccountCounter,readTripCounter,refundDailyQuota,registerOrVerifyTrip,writeAudit} from './_shared/smart-import-quota.mjs';
import {ANSWER_CALLS_PER_DAY,TWENTY_ONE_OPERATIONS,gameDailyLimit,runTwentyOne,withAccountCeiling} from './_shared/twenty-one.mjs';
import {STORY_WORDS_OPERATION,runStoryWords,storyWordsSchema,storyWordsSystemPrompt} from './_shared/story-words.mjs';
import {IMPOSTER_PAIRS_OPERATION,imposterPairsSchema,imposterPairsSystemPrompt,runImposterPairs} from './_shared/imposter-pairs.mjs';
import {DAILY_CHALLENGE_OPERATION,KID_TYPES,FIELD_MASK,TEXT_MASK,challengeSchema,challengeSystemPrompt,venueSystemPrompt,runDailyChallenge} from './_shared/daily-challenge.mjs';
import {PACKING_OPERATION,packingSchema,packingSystemPrompt,runPackingSuggestions} from './_shared/packing-suggestions.mjs';
import {REMIND_ME_MODES,cleanStartHistory,extractRemindMe,remindMeInstruction,remindMeSchema,remindMeSystemPrompt,PANTOMIME_COUNT,PANTOMIME_FIELDS,TRIVIA_COUNT,TRIVIA_FIELDS,buildPantomimeContext,buildTripContext,clampCount,cleanHistory,generateWithRepeatGuard,pantomimeAccept,pantomimeInstruction,pantomimeSchema,pantomimeSystemPrompt,triviaInstruction,triviaSchema,triviaSystemPrompt} from './_shared/game-content.mjs';

const MODEL='gpt-5.6-luna';
const KINDS={
  generate_trivia:{schemaName:'familytrips_trivia',schema:triviaSchema,systemPrompt:triviaSystemPrompt,instruction:triviaInstruction,fields:TRIVIA_FIELDS,count:TRIVIA_COUNT,listKey:'questions',needsDestination:true,context:buildTripContext,size:[5,20]},
  // 0.9.3: destination-only phrases for Pantomime; the same engine, the same quota, the same audit
  generate_pantomime:{schemaName:'familytrips_pantomime',schema:pantomimeSchema,systemPrompt:pantomimeSystemPrompt,instruction:pantomimeInstruction,fields:PANTOMIME_FIELDS,count:PANTOMIME_COUNT,listKey:'phrases',needsDestination:true,context:buildPantomimeContext,accept:pantomimeAccept,size:[6,40]},
};
export default async function handler(request){
  if(request.method!=='POST')return json({error:'method_not_allowed'},405);
  let audit={attemptId:crypto.randomUUID(),status:'failed'};const started=Date.now();
  try{
    const user=await authorize(request);const body=await request.json();const tripId=String(body.tripId||'').trim();if(!tripId)throw httpError(400,'invalid_trip','tripId is required.');
    audit={...audit,userEmailHash:user.emailHash,tripId,sourceKind:body.operation};
    // 0.9.6: 21 שאלות -- its own per-trip allowance (a game = one secret picked), NOT the per-account pool below
    if(TWENTY_ONE_OPERATIONS.includes(body.operation))return await twentyOne(body,user,tripId,audit,started);
    // 0.9.7: סיפור בהמשכים -- one call builds the trip's word pool; it spends one of the shared 10 daily calls (consumeDailyQuota), like Trivia, and never touches the 21 שאלות games allowance
    if(body.operation===STORY_WORDS_OPERATION)return await storyWords(body,user,tripId,audit,started,consumeDailyQuota);
    // 0.9.8: המתחזה -- one call builds the trip's list of word-and-hint pairs; one of the shared 10 daily calls, like Trivia and the story words
    if(body.operation===IMPOSTER_PAIRS_OPERATION)return await imposterPairs(body,user,tripId,audit,started,consumeDailyQuota);
    // 0.9.9: הצעות ציוד -- one call returns about 12 suggested packing items; one of the shared 10 daily calls, GIVEN BACK when the model fails (the failure screen promises a failed try is not counted)
    if(body.operation===PACKING_OPERATION)return await packingSuggestions(body,user,tripId,audit,started,consumeDailyQuota,refundDailyQuota);
    // 1.4: האתגר היומי -- one call creates the trip's challenge for the day (real places from Google Places + one model call); one of the shared 10 daily calls, given back on any failure
    if(body.operation===DAILY_CHALLENGE_OPERATION)return await dailyChallenge(body,user,tripId,audit,started,consumeDailyQuota,refundDailyQuota);
    // 0.9.3: מזכיר לי's smart start is one suggestion for ONE mode (word or song) -- a single call, no deck, no dedup guard
    const remindMe=body.operation==='generate_remind_me_start';
    if(remindMe&&!REMIND_ME_MODES.includes(body.mode))throw httpError(400,'invalid_mode','mode must be word or song.');
    const kind=remindMe?{schemaName:`familytrips_remind_me_${body.mode}`,schema:remindMeSchema(body.mode),systemPrompt:remindMeSystemPrompt(body.mode),instruction:(ctx,request)=>remindMeInstruction(ctx,{mode:body.mode,exclude:request.exclude}),needsDestination:true,context:buildPantomimeContext,single:true}:KINDS[body.operation];
    if(!kind)throw httpError(400,'invalid_operation','Unsupported operation.');
    const context=kind.context(body);if(kind.needsDestination&&!context.destinations.length)throw httpError(400,'no_destination','The trip has no destination yet.');
    await registerOrVerifyTrip(tripId,user);const quota=await consumeDailyQuota(user);
    const client=new OpenAI();let usage={inputTokens:0,outputTokens:0};
    const callModel=async request=>{
      const response=await client.responses.create({model:MODEL,store:false,reasoning:{effort:'low',context:'current_turn'},safety_identifier:user.emailHash,max_output_tokens:4000,input:[{role:'system',content:kind.systemPrompt},{role:'user',content:[{type:'input_text',text:kind.instruction(context,request)}]}],text:{format:{type:'json_schema',name:kind.schemaName,strict:true,schema:kind.schema}}});
      usage={inputTokens:usage.inputTokens+Number(response.usage?.input_tokens||0),outputTokens:usage.outputTokens+Number(response.usage?.output_tokens||0)};
      const parsed=JSON.parse(response.output_text);return kind.single?parsed:parsed[kind.listKey]||[];
    };
    if(kind.single){
      const suggestion=extractRemindMe(body.mode,await callModel({exclude:cleanStartHistory(body.history,body.mode)}));
      if(!suggestion)throw httpError(502,'empty_generation','No suggestion was generated.');
      const latencyMs=Date.now()-started;audit={...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))};await writeAudit(audit);
      return json({mode:body.mode,...suggestion,latencyMs,quota:{remaining:Math.max(0,quota.limit-quota.count),limit:quota.limit}},200);
    }
    const result=await generateWithRepeatGuard({callModel,history:cleanHistory(body.history,kind.fields),count:kind.size?clampCount(body.count,kind.count,...kind.size):kind.count,fields:kind.fields,accept:kind.accept?kind.accept(context):undefined});
    const latencyMs=Date.now()-started;audit={...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))};await writeAudit(audit);
    return json({[kind.listKey]:result.items,shortBy:result.shortBy,calls:result.calls,latencyMs,quota:{remaining:Math.max(0,quota.limit-quota.count),limit:quota.limit}},200);
  }catch(error){audit={...audit,status:error.code||'failed',latencyMs:Date.now()-started};if(audit.userEmailHash)await writeAudit(audit).catch(()=>{});console.error('FamilyTrips game content failed',{code:error?.code||'',message:String(error?.message||error)});return json({error:error?.code||'game_content_failed',message:Number(error?.status)>=500||!error?.status?'Game content could not be generated.':String(error.message)},Number(error?.status)||500)}
}
// ---- Beta 0.9.6: 21 שאלות. A small, fast model call per step (the model is the same small one as above, reasoning kept low and the answers capped at 200 tokens). The rules live in
// _shared/twenty-one.mjs (runTwentyOne); this only wires the real model, the per-TRIP counters and the audit log around them. ----
async function twentyOne(body,user,tripId,audit,started){
  await registerOrVerifyTrip(tripId,user);
  const limit=gameDailyLimit(Netlify.env.get('FAMILYTRIPS_GAME_DAILY_LIMIT'));
  let usage={inputTokens:0,outputTokens:0};
  const callModel=async(step,text)=>{
    const response=await new OpenAI().responses.create({model:MODEL,store:false,reasoning:{effort:step.effort||'low',context:'current_turn'},safety_identifier:user.emailHash,max_output_tokens:step.maxTokens,input:[{role:'system',content:step.systemPrompt},{role:'user',content:[{type:'input_text',text}]}],text:{format:{type:'json_schema',name:step.name,strict:true,schema:step.schema}}});
    usage={inputTokens:usage.inputTokens+Number(response.usage?.input_tokens||0),outputTokens:usage.outputTokens+Number(response.usage?.output_tokens||0)};
    return JSON.parse(response.output_text);
  };
  const tripAllowance={used:()=>readTripCounter('gamequota',tripId),consumeGame:()=>consumeTripCounter('gamequota',tripId,limit,'game_allowance_exceeded','The trip has used its games for today.'),consumeCall:()=>consumeTripCounter('gamecalls',tripId,ANSWER_CALLS_PER_DAY,'game_calls_exceeded','Too many game calls today.')};
  // REVIEW.md #2: the same allowance, also counted per account
  const accountAllowance={usedGames:()=>readAccountCounter('gamequota',user),consumeGame:max=>consumeAccountCounter('gamequota',user,max,'game_allowance_exceeded','The trip has used its games for today.'),consumeCall:max=>consumeAccountCounter('gamecalls',user,max,'game_calls_exceeded','Too many game calls today.')};
  const allowance=withAccountCeiling(tripAllowance,accountAllowance,limit);
  const payload=await runTwentyOne({body,callModel,allowance});
  const latencyMs=Date.now()-started;
  await writeAudit({...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))});
  return json({...payload,latencyMs},200);
}
// ---- Beta 0.9.7: סיפור בהמשכים. The pure rules are in _shared/story-words.mjs (runStoryWords); this wires the trip check, the SHARED daily quota (one call of the 10), the model and the audit log. ----
async function storyWords(body,user,tripId,audit,started,consume){
  await registerOrVerifyTrip(tripId,user);
  let usage={inputTokens:0,outputTokens:0};
  const callModel=async text=>{
    const response=await new OpenAI().responses.create({model:MODEL,store:false,reasoning:{effort:'low',context:'current_turn'},safety_identifier:user.emailHash,max_output_tokens:4000,input:[{role:'system',content:storyWordsSystemPrompt},{role:'user',content:[{type:'input_text',text}]}],text:{format:{type:'json_schema',name:'familytrips_story_words',strict:true,schema:storyWordsSchema}}});
    usage={inputTokens:usage.inputTokens+Number(response.usage?.input_tokens||0),outputTokens:usage.outputTokens+Number(response.usage?.output_tokens||0)};
    return JSON.parse(response.output_text);
  };
  const payload=await runStoryWords({body,callModel,consumeQuota:()=>consume(user)});
  const latencyMs=Date.now()-started;
  await writeAudit({...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))});
  return json({...payload,latencyMs},200);
}
// ---- Beta 0.9.8: המתחזה. The pure rules are in _shared/imposter-pairs.mjs (runImposterPairs); same wiring as the story words: trip check, the SHARED daily quota, the model, the audit log. ----
async function imposterPairs(body,user,tripId,audit,started,consume){
  await registerOrVerifyTrip(tripId,user);
  let usage={inputTokens:0,outputTokens:0};
  const callModel=async text=>{
    const response=await new OpenAI().responses.create({model:MODEL,store:false,reasoning:{effort:'low',context:'current_turn'},safety_identifier:user.emailHash,max_output_tokens:4000,input:[{role:'system',content:imposterPairsSystemPrompt},{role:'user',content:[{type:'input_text',text}]}],text:{format:{type:'json_schema',name:'familytrips_imposter_pairs',strict:true,schema:imposterPairsSchema}}});
    usage={inputTokens:usage.inputTokens+Number(response.usage?.input_tokens||0),outputTokens:usage.outputTokens+Number(response.usage?.output_tokens||0)};
    return JSON.parse(response.output_text);
  };
  const payload=await runImposterPairs({body,callModel,consumeQuota:()=>consume(user)});
  const latencyMs=Date.now()-started;
  await writeAudit({...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))});
  return json({...payload,latencyMs},200);
}
// ---- Beta 0.9.9: הצעות ציוד. The pure rules are in _shared/packing-suggestions.mjs (runPackingSuggestions); this wires the trip check, the SHARED daily quota (spent first, given back when the model fails), the model and the audit log. ----
async function packingSuggestions(body,user,tripId,audit,started,consume,refund){
  await registerOrVerifyTrip(tripId,user);
  let usage={inputTokens:0,outputTokens:0};
  const day=new Date().toISOString().slice(0,10);
  const callModel=async text=>{
    const response=await new OpenAI().responses.create({model:MODEL,store:false,reasoning:{effort:'low',context:'current_turn'},safety_identifier:user.emailHash,max_output_tokens:4000,input:[{role:'system',content:packingSystemPrompt},{role:'user',content:[{type:'input_text',text}]}],text:{format:{type:'json_schema',name:'familytrips_packing',strict:true,schema:packingSchema}}});
    usage={inputTokens:usage.inputTokens+Number(response.usage?.input_tokens||0),outputTokens:usage.outputTokens+Number(response.usage?.output_tokens||0)};
    return JSON.parse(response.output_text);
  };
  const payload=await runPackingSuggestions({body,callModel,consumeQuota:()=>consume(user),refundQuota:()=>refund(user,day)});
  const latencyMs=Date.now()-started;
  await writeAudit({...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))});
  return json({...payload,latencyMs},200);
}
// ---- Release 1.4: האתגר היומי. The pure rules are in _shared/daily-challenge.mjs (runDailyChallenge); this wires the trip check, the day marker (one challenge per trip per day), the shared daily quota (given back on failure), Google Places, the model and the audit log.
// The phone's location is only ever an argument of the search below: it is not put in the audit record, the log or the stored marker. ----
async function placesPost(path,mask,body){
  const key=Netlify.env.get('FAMILYTRIPS_GOOGLE_PLACES_API_KEY');if(!key)throw Object.assign(new Error('places not configured'),{status:503,code:'places_unavailable'});
  const response=await fetch(`https://places.googleapis.com/v1/${path}`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key,'x-goog-fieldmask':mask},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  if(!response.ok){const detail=await response.json().catch(()=>({}));console.warn('FamilyTrips daily challenge places call failed',{path,status:response.status,reason:String(detail?.error?.status||'').slice(0,40),message:String(detail?.error?.message||'').slice(0,200)});throw Object.assign(new Error(`places ${response.status}`),{status:502,code:'places_unavailable',placesStatus:`${response.status} ${String(detail?.error?.status||'')} ${String(detail?.error?.message||'').slice(0,160)}`.trim()})}
  return response.json();
}
async function dailyChallenge(body,user,tripId,audit,started,consume,refund){
  await registerOrVerifyTrip(tripId,user);
  let usage={inputTokens:0,outputTokens:0},placesCalls=0,placesNote='';const day=String(body.day||'');const quotaDay=new Date().toISOString().slice(0,10);
  const callModel=async (text,options={})=>{
    const response=await new OpenAI().responses.create({model:MODEL,store:false,reasoning:{effort:'low',context:'current_turn'},safety_identifier:user.emailHash,max_output_tokens:2000,input:[{role:'system',content:options.venue?venueSystemPrompt:challengeSystemPrompt},{role:'user',content:[{type:'input_text',text}]}],text:{format:{type:'json_schema',name:'familytrips_daily_challenge',schema:challengeSchema,strict:true}}});
    usage={inputTokens:usage.inputTokens+Number(response.usage?.input_tokens||0),outputTokens:usage.outputTokens+Number(response.usage?.output_tokens||0)};
    return JSON.parse(response.output_text);
  };
  const geocode=async query=>{placesCalls+=1;const result=await placesPost('places:searchText',TEXT_MASK,{textQuery:query,maxResultCount:1});const place=result.places?.[0];return place?{lat:Number(place.location?.latitude),lng:Number(place.location?.longitude)}:null};
  const searchNearby=async ({point,radius,includedTypes})=>{placesCalls+=1;try{const result=await placesPost('places:searchNearby',FIELD_MASK,{includedTypes,maxResultCount:20,rankPreference:'DISTANCE',languageCode:'he',locationRestriction:{circle:{center:{latitude:point.lat,longitude:point.lng},radius}}});placesNote=`ok ${(result.places||[]).length}`;return result.places||[]}catch(error){placesNote=error.placesStatus||String(error.message||'');throw error}};
  const payload=await runDailyChallenge({body,callModel,geocode,searchNearby,consumeQuota:()=>consume(user),refundQuota:()=>refund(user,quotaDay),claimDay:()=>claimChallengeDay(tripId,day),finishDay:challenge=>finishChallengeDay(tripId,day,challenge),releaseDay:()=>releaseChallengeDay(tripId,day)});
  const latencyMs=Date.now()-started;
  await writeAudit({...audit,status:'completed',model:MODEL,latencyMs,estimatedVariableCostUsd:Number(((usage.inputTokens*0.25+usage.outputTokens*2)/1_000_000).toFixed(6))});
  return json({...payload,latencyMs,placesCalls,placesNote},200);
}
export const config={path:'/api/familytrips-game-content',method:'POST'};
function json(value,status){return Response.json(value,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}})}
