(() => {
'use strict';
// Verified production English-only endpoint, 20261229. Authenticated status returned HTTP 200, billingFreeVerified=true, available=true. No URL/storage/query override.
const VERIFIED_ENDPOINT='https://goldy-three-model-pilot.442599013.workers.dev';
const MODEL='@cf/openai/gpt-oss-120b', POLICY='20261228-english-pilot-6', RULES_REVISION='20261228-2145';
const revisionOK=value=>value===RULES_REVISION;
// Report only a bounded allowlist, the normal action and HTTP status.
// Never retain raw response bodies, prompts, tokens, URLs, or private provider data.
const CODES=new Set(['not_configured','auth_required','auth_revoked','auth_unavailable','owner_only','bad_body','method_denied','origin_denied','not_found','free_plan_unverified','billing_read_unconfigured','billing_read_unavailable','billing_pagination_unverified','free_plan_identity_unverified','daily_limit','provider_free_limit','provider_busy','provider_blocked','provider_unavailable','rate_limit','request_replay','consent_required','consent_revoked','explicit_consent_required','ledger_unavailable','unconfirmed_or_truncated_reply','bilingual_format_invalid','translation_invalid','http_response_invalid','network_unavailable','request_timeout','input_too_long','session_changed']);
const safeCode=(value,fallback='provider_unavailable')=>typeof value==='string'&&CODES.has(value)?value:fallback;
const failure=(code,action,httpStatus)=>{const e=Error(safeCode(code));e.phase=['status','consent','revoke','chat'].includes(action)?action:null;e.httpStatus=Number.isInteger(httpStatus)&&httpStatus>=100&&httpStatus<=599?httpStatus:null;return e};
const url=(()=>{try{const u=new URL(VERIFIED_ENDPOINT);return u.protocol==='https:'&&u.origin===VERIFIED_ENDPOINT&&u.hostname.endsWith('.workers.dev')&&!u.username&&!u.password?u.origin:''}catch{return ''}})();
// Every API action belongs to English only. The account token is obtained fresh
// from the existing verified Goldy Account and never persisted or logged here.
const len=text=>new TextEncoder().encode(text).length;
const preference=uid=>'goldy.english.gem.cloud-choice.v1:'+encodeURIComponent(uid);
const store=(uid,value)=>{try{if(value===undefined)return localStorage.getItem(preference(uid))===POLICY;if(value)localStorage.setItem(preference(uid),POLICY);else localStorage.removeItem(preference(uid));return true}catch{return false}};
function make(owner, guard, account) {
 let chosen=!!url&&!!account&&owner()?.emailVerified===true&&store(account),storedChoice=chosen,confirmed=false,consented=false,context=[],thread=null;
 const clear=()=>{context=[];thread=null};
 const selected=()=>{if(chosen&&storedChoice&&!store(account)){chosen=false;storedChoice=false;confirmed=false;consented=false;clear()}return chosen};
 const verify=()=>{guard();const u=owner();if(!u||u.emailVerified!==true||u.uid!==account||typeof u.getIdToken!=='function')throw Error('auth_required');return u};
 async function request(action,body,signal) {
  if(!url)throw Error('not_configured');
  const u=verify();if(signal?.aborted)throw Error('session_changed');
  const controller=new AbortController(),cancel=()=>controller.abort();
  const timer=setTimeout(cancel,65000);signal?.addEventListener('abort',cancel,{once:true});
  try{
   const token=await u.getIdToken();verify();if(signal?.aborted||controller.signal.aborted)throw Error('session_changed');
   if(typeof token!=='string'||!token)throw Error('auth_required');
   let response;
   try{response=await fetch(url+'/v1/english/'+action,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal})}
   catch{verify();if(signal?.aborted)throw Error('session_changed');throw failure(controller.signal.aborted?'request_timeout':'network_unavailable',action)}
   verify();if(signal?.aborted)throw Error('session_changed');
   let b;try{b=await response.json()}catch{verify();if(signal?.aborted)throw Error('session_changed');throw failure(response.ok?'unconfirmed_or_truncated_reply':'http_response_invalid',action,response.status)}
   verify();if(signal?.aborted)throw Error('session_changed');
   if(!response.ok)throw failure(safeCode(b?.code),action,response.status);
   if(b?.model!==MODEL)throw failure('unconfirmed_or_truncated_reply',action,response.status);
   return b;
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
 }
 async function status(signal){
  confirmed=false;consented=false;
  const b=await request('status',{},signal);
  if(b.policy!==POLICY||!revisionOK(b.rulesRevision)||typeof b.consented!=='boolean'||typeof b.available!=='boolean')throw Error('unconfirmed_or_truncated_reply');
  consented=b.consented;confirmed=b.available===true&&Number.isFinite(b.pilotBudgetRemaining)&&b.pilotBudgetRemaining>0;
  const unavailableCode=confirmed?null:safeCode(b.unavailableCode,'free_plan_unverified');
  return {available:confirmed,consented,unavailableCode};
 }
 async function enable(signal){
  if(!confirmed)throw Error('free_plan_unverified');
  if(!consented){const b=await request('consent',{revision:POLICY,adult:true,consent:true},signal);if(b.consented!==true||b.policy!==POLICY)throw Error('consent_required');consented=true}
  verify();chosen=true;storedChoice=store(account,true);clear();return true;
 }
 async function revoke(signal){
  // Stop on this device immediately; successful remote receipt is separate.
  chosen=false;storedChoice=false;store(account,false);clear();confirmed=false;consented=false;
  const b=await request('revoke',{},signal);if(b.revoked!==true)throw Error('consent_revoked');return true;
 }
 async function chat(text,threadId,signal,translate=false) {
  if(!selected())throw Error('consent_required');
  verify();
  if(typeof text!=='string'||!text.trim()||len(text)>2800)throw Error('input_too_long');
  const s=await status(signal);
  if(!s.available)throw failure(s.unavailableCode,'status',200);
  if(!s.consented||!selected())throw Error('consent_required');
  if(thread!==threadId){clear();thread=threadId}
  let turns=translate?[]:context.slice(-4);
  const wire=translate?'TRANSLATE_ONLY\n'+text:'CHAT\n'+text;
  const hints=translate?[]:[...(window.GoldyLanguage?.refs(text)||[])].slice(0,3);
  while(hints.length>1&&len(JSON.stringify(hints))>1150)hints.pop();
  const payload=hints.length&&len(JSON.stringify(hints))<1200?wire+'\nLEXICON_DATA='+JSON.stringify(hints):wire;
  while(turns.length&&len(payload)+turns.reduce((sum,m)=>sum+len(m.content),0)>4096)turns=turns.slice(2);
  if(len(payload)>4096)throw Error('input_too_long');
  const requestId=crypto.randomUUID();
  // No existing persisted chat, learning progress, attached files, other App data
  // or user-selected model/rules override enters this request.
  const b=await request('chat',{requestId,revision:POLICY,text:payload,turns},signal);
  if(!selected())throw Error('consent_revoked');
  if(b.requestId!==requestId||typeof b.text!=='string'||!b.text.trim()||len(b.text)>8192||!revisionOK(b.rulesRevision)||Object.hasOwn(b,'action'))throw Error('unconfirmed_or_truncated_reply');
  // The app may display an accurate model identity only after this validated receipt.
  if(!translate)context=[...turns,{role:'user',content:text},{role:'assistant',content:b.text}].slice(-4);
  return {ok:true,text:b.text,sourceModel:MODEL,rulesRevision:b.rulesRevision};
 }
 return Object.freeze({enabled:!!url,selected,status,enable,revoke,chat,clear});
}
window.EnglishCloudGem=Object.freeze({create:make,enabled:!!url});
})();
