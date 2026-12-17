'use strict';
// Memory-only durable queue. Never expose note content or device endpoints to callers.
const crypto=require('node:crypto');
const {rule,occurrence}=require('./memory-recurrence.cjs');
const QUEUE='goldy:memory:reminders:v1:queue';
const MAX_DELAY=366*86400000, MAX_LATE=86400000, RETENTION=7*86400;
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const idOK=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const jobKey=(uid,id)=>'goldy:memory:reminders:v1:job:'+hash(uid)+':'+hash(id);
const indexKey=uid=>'goldy:memory:reminders:v1:user:'+hash(uid);
const UPSERT=`
local exists=redis.call('ZSCORE',KEYS[3],KEYS[1])
if not exists and redis.call('ZCARD',KEYS[3])>=200 then return 0 end
redis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[3])
redis.call('ZADD',KEYS[2],ARGV[2],KEYS[1])
redis.call('ZADD',KEYS[3],ARGV[2],KEYS[1])
return 1`;
const CANCEL=`
redis.call('ZREM',KEYS[2],KEYS[1])
redis.call('ZREM',KEYS[3],KEYS[1])
redis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[2])
return 1`;
const CLAIM=`
local t=redis.call('ZSCORE',KEYS[1],KEYS[2])
if not t or tonumber(t)>tonumber(ARGV[1]) then return nil end
local job=redis.call('GET',KEYS[2])
if not job then redis.call('ZREM',KEYS[1],KEYS[2]);return nil end
redis.call('ZADD',KEYS[1],ARGV[2],KEYS[2])
return job`;
const FINISH=`
if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3])
if ARGV[4]=='' then
 redis.call('ZREM',KEYS[2],KEYS[1])
 redis.call('ZREM',KEYS[3],KEYS[1])
else
 redis.call('ZADD',KEYS[2],ARGV[4],KEYS[1])
 redis.call('ZADD',KEYS[3],ARGV[4],KEYS[1])
end
return 1`;
function createReminderQueue({db,webpush,userKey,deviceKey,ownerValue,recipientLocaleKey,validate,brandConfig,now=Date.now}){
 let busy=false;
 const publicState=j=>({id:j.id,at:j.at,state:j.state,revision:j.revision,repeat:j.repeat||'none',interval:j.interval||1,timeZone:j.timeZone||'UTC',endAt:j.endAt??null,...(j.lastOccurrenceAt?{lastOccurrenceAt:j.lastOccurrenceAt,lastOutcome:j.lastOutcome}:{}),...(j.acceptedAt?{acceptedAt:j.acceptedAt}:{})});
 const ttlFor=(at,t)=>Math.max(RETENTION,Math.ceil((at-t+MAX_LATE)/1000)+RETENTION);
 async function api(uid,body){
  const {action,id}=body;
  if(!idOK(id))return [400,{error:'invalid reminder id'}];
  const k=jobKey(uid,id),idx=indexKey(uid);
  if(action==='status'){
   const raw=await db.get(k);return raw?[200,publicState(JSON.parse(raw))]:[404,{error:'not found'}];
  }
  if(action==='cancel'){
   const raw=await db.get(k),old=raw?JSON.parse(raw):{id,at:0};
   const job={...old,state:'cancelled',revision:crypto.randomUUID()};
   await db.eval(CANCEL,3,k,QUEUE,idx,JSON.stringify(job),RETENTION);
   return [200,publicState(job)];
  }
  if(action!=='schedule')return [400,{error:'invalid action'}];
  const at=body.at,t=now();
  if(!Number.isSafeInteger(at)||at<=t||at>t+MAX_DELAY)return [400,{error:'future reminder required'}];
  let config;
  try{
   config=rule({repeat:body.repeat,interval:body.interval,timeZone:body.repeat==='none'?(body.timeZone||'UTC'):body.timeZone,endAt:body.endAt});
   if(config.interval>30||(config.endAt!==null&&config.endAt<at))throw Error('invalid range');
   if(config.repeat==='none'&&config.endAt!==null)throw Error('once-only end date');
  }catch{return [400,{error:'invalid reminder frequency or time zone'}]}
  const subRaw=await db.get(userKey('memory',uid));
  if(!subRaw)return [409,{error:'no authorized device'}];
  const sub=validate(JSON.parse(subRaw));
  if(await db.get(deviceKey(sub))!==ownerValue('memory',uid))return [409,{error:'no authorized device'}];
  await db.zremrangebyscore(idx,'-inf',t-MAX_LATE);
  const job={id,uid,at,anchorAt:at,...config,state:'scheduled',attempt:0,revision:crypto.randomUUID()};
  const ttl=ttlFor(at,t);
  if(!await db.eval(UPSERT,3,k,QUEUE,idx,JSON.stringify(job),at,ttl))return [429,{error:'too many reminders'}];
  return [201,publicState(job)];
 }
 async function dispatch(){
  if(busy)return {busy:true};
  busy=true;let processed=0;
  try{
   const t=now(),keys=await db.zrangebyscore(QUEUE,'-inf',t,'LIMIT',0,20);
   for(const k of keys){
    const raw=await db.eval(CLAIM,2,QUEUE,k,now(),now()+60000);
    if(!raw)continue;
    const j=JSON.parse(raw);let next='',state='failed',acceptedAt;
    if(j.state!=='scheduled'&&j.state!=='retrying')continue;
    try{
     if(now()-j.at>MAX_LATE)state='expired';
     else{
      const subRaw=await db.get(userKey('memory',j.uid));
      const sub=subRaw?validate(JSON.parse(subRaw)):null;
      if(!sub||await db.get(deviceKey(sub))!==ownerValue('memory',j.uid))state='no-device';
      else if(await db.get(k)===raw){
       const lang=await db.get(recipientLocaleKey('memory',j.uid,sub))==='en'?'en':'zh';
       await webpush.sendNotification(sub,JSON.stringify({type:'goldy-reminder',app:'memory',id:j.id,revision:j.revision,scheduledAt:j.at,lang,exp:now()+3600000}),{TTL:3600,urgency:'high',timeout:12000});
       state='accepted';acceptedAt=now();
      }
     }
    }catch(e){
     if(e.statusCode===404||e.statusCode===410)state='no-device';
     else if(j.attempt<5&&now()-j.at<MAX_LATE){const retryAt=now()+Math.min(3600000,60000*2**j.attempt);if(retryAt<=j.at+MAX_LATE){state='retrying';next=String(retryAt)}}
    }
    let updated={...j,state,attempt:j.attempt+1,...(acceptedAt?{acceptedAt}:{})};
    // Repeating reminders retain the original local-calendar anchor (e.g. Jan 31 -> Feb 28 -> Mar 31).
    // After downtime, schedule the next future occurrence; never burst-send every missed occurrence.
    if(state!=='retrying'){
     updated={...updated,lastOccurrenceAt:j.at,lastOutcome:state};
     if(j.repeat&&j.repeat!=='none'&&state!=='no-device'){
      try{
       const upcoming=occurrence(j.anchorAt||j.at,j,Math.max(now(),j.at));
       if(upcoming!==null){updated={...updated,at:upcoming,state:'scheduled',attempt:0};next=String(upcoming)}
      }catch{updated.state='failed';next=''}
     }
    }
    const ttl=next===''?RETENTION:ttlFor(updated.at,now());
    await db.eval(FINISH,3,k,QUEUE,indexKey(j.uid),raw,JSON.stringify(updated),ttl,next);
    processed++;
   }
   return {processed};
  }finally{busy=false}
 }
 return {api,dispatch};
}
module.exports={createReminderQueue,idOK,jobKey};
