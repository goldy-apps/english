'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createReminderQueue}=require('./memory-reminders.cjs');
// Emulates only the Redis operations used by this queue. Not a real Redis or device test.
function fixture(){
 let time=Date.UTC(2026,11,17),failure=null;const records=new Map(),sets=new Map(),sent=[];
 const z=k=>{if(!sets.has(k))sets.set(k,new Map());return sets.get(k)};
 const db={get:async k=>records.get(k)??null,zremrangebyscore:async(k,a,b)=>{for(const [m,s] of z(k))if(s<=Number(b))z(k).delete(m)},zrangebyscore:async(k,a,b,limit,offset,count)=>[...z(k)].filter(([,s])=>s<=Number(b)).sort((a,b)=>a[1]-b[1]).slice(offset,offset+count).map(([m])=>m),eval:async(script,n,...args)=>{
 const [k,q,i]=args.slice(0,n),[a,b,c,d]=args.slice(n);
 if(script.includes('ZCARD')){if(!z(i).has(k)&&z(i).size>=200)return 0;records.set(k,a);z(q).set(k,+b);z(i).set(k,+b);return 1}
 if(script.includes('local t=')){if(!z(k).has(q)||z(k).get(q)>+a)return null;const raw=records.get(q);if(!raw){z(k).delete(q);return null}z(k).set(q,+b);return raw}
 if(script.includes('~=ARGV[1]')){if(records.get(k)!==a)return 0;records.set(k,b);if(d===''){z(q).delete(k);z(i).delete(k)}else z(q).set(k,+d);return 1}
 if(script.includes("redis.call('ZREM',KEYS[2],KEYS[1])")){z(q).delete(k);z(i).delete(k);records.set(k,a);return 1}throw Error('unrecognized script');}};
 const userKey=(app,u)=>app+':'+u,deviceKey=s=>'device:'+s.endpoint,ownerValue=(app,u)=>app+':'+u,recipientLocaleKey=(app,u,s)=>'locale:'+u;
 function authorize(u){const sub={endpoint:u};records.set(userKey('memory',u),JSON.stringify(sub));records.set(deviceKey(sub),ownerValue('memory',u));records.set('locale:'+u,'en')}
 const webpush={sendNotification:async(s,p)=>{if(failure)throw failure;sent.push({s,p:JSON.parse(p)})}};
 const queue=createReminderQueue({db,webpush,userKey,deviceKey,ownerValue,recipientLocaleKey,validate:s=>s,brandConfig:{},now:()=>time});
 return {queue,authorize,sent,records,advance:n=>time+=n,fail:e=>failure=e,at:()=>time+1000,schedule:(u,id='note')=>queue.api(u,{action:'schedule',id,at:time+1000,repeat:'none'}),status:(u,id='note')=>queue.api(u,{action:'status',id}),cancel:(u,id='note')=>queue.api(u,{action:'cancel',id})};
}
test('requires valid future date, once-only and authorized device',async()=>{const f=fixture();assert.equal((await f.schedule('a'))[0],409);f.authorize('a');for(const input of [{id:'bad id'},{at:0},{repeat:'daily'}])assert.equal((await f.queue.api('a',{action:'schedule',id:'note',at:f.at(),repeat:'none',...input}))[0],400)});
test('queues, dispatches once at due time, exposes accepted not delivered',async()=>{const f=fixture();f.authorize('a');assert.equal((await f.schedule('a'))[0],201);await f.queue.dispatch();assert.equal(f.sent.length,0);f.advance(1000);await f.queue.dispatch();await f.queue.dispatch();assert.equal(f.sent.length,1);assert.equal(f.sent[0].p.type,'goldy-reminder');assert.equal(f.sent[0].p.lang,'en');assert.equal((await f.status('a'))[1].state,'accepted');assert.equal('uid' in (await f.status('a'))[1],false)});
test('cancel prevents pending delivery; same ID isolated by account',async()=>{const f=fixture();f.authorize('a');f.authorize('b');await f.schedule('a');assert.equal((await f.status('b'))[0],404);await f.schedule('b');await f.cancel('a');f.advance(1000);await f.queue.dispatch();assert.equal(f.sent.length,1);assert.equal(f.sent[0].s.endpoint,'b');assert.equal((await f.status('a'))[1].state,'cancelled')});
test('replacement uses latest time and revision',async()=>{const f=fixture();f.authorize('a');const [,a]=await f.schedule('a');f.advance(500);const [,b]=await f.schedule('a');assert.notEqual(a.revision,b.revision);f.advance(500);await f.queue.dispatch();assert.equal(f.sent.length,0);f.advance(500);await f.queue.dispatch();assert.equal(f.sent[0].p.revision,b.revision)});
test('temporary push failure retries, expired device stops',async()=>{const f=fixture();f.authorize('a');await f.schedule('a');f.advance(1000);f.fail(Error('temporary'));await f.queue.dispatch();assert.equal((await f.status('a'))[1].state,'retrying');f.fail(null);f.advance(60000);await f.queue.dispatch();assert.equal((await f.status('a'))[1].state,'accepted');await f.schedule('a','second');f.advance(1000);f.fail(Object.assign(Error('expired'),{statusCode:410}));await f.queue.dispatch();assert.equal((await f.status('a','second'))[1].state,'no-device')});
test('revoked or reassigned device prevents dispatch',async()=>{const f=fixture();f.authorize('a');await f.schedule('a');f.records.set('device:a','memory:b');f.advance(1000);await f.queue.dispatch();assert.equal(f.sent.length,0);assert.equal((await f.status('a'))[1].state,'no-device')});
