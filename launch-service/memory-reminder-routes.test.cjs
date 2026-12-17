'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createMemoryReminderRoutes}=require('./memory-reminder-routes.cjs');
function fixture(){
 let ready=true,allowed=true;const events=[];
 const r=createMemoryReminderRoutes({queue:{api:async(uid,body)=>{events.push([uid,body.action]);return [200,{state:body.action==='cancel'?'cancelled':'scheduled'}]},dispatch:async()=>{events.push(['dispatch']);return {processed:1}}},identify:async token=>{if(token!=='mock-token')throw Error('invalid');return 'mock-uid'},read:async req=>req.body,allow:()=>allowed,origin:'https://goldy-apps.github.io',dispatchSecret:'test-only-dispatch-secret-not-production-123',health:async()=>({persistent:ready,scheduler:ready,queue:true})});
 const request=async(path='/memory/reminders',method='POST',body={app:'memory',idToken:'mock-token',action:'schedule'},headers={})=>{let result;const handled=await r.handle({method,body,headers:{origin:'https://goldy-apps.github.io','content-type':'application/json',...headers}},path,(status,data)=>{result={status,data}});return {handled,...result}};
 return {request,events,setReady:v=>ready=v,setAllowed:v=>allowed=v};
}
test('unrelated app routes untouched',async()=>{const f=fixture();assert.equal((await f.request('/english/open')).handled,false)});
test('rejects external origin',async()=>{const f=fixture();assert.equal((await f.request(undefined,undefined,undefined,{origin:'https://example.org'})).status,403)});
test('validates application identity',async()=>{const f=fixture();assert.equal((await f.request(undefined,undefined,{app:'english'})).status,400)});
test('rejects unauthenticated request',async()=>{const f=fixture();assert.equal((await f.request(undefined,undefined,{app:'memory',action:'schedule'})).status,401)});
test('rate limits authenticated caller',async()=>{const f=fixture();f.setAllowed(false);assert.equal((await f.request()).status,429)});
test('passes verified uid, not supplied uid',async()=>{const f=fixture();const r=await f.request(undefined,undefined,{app:'memory',idToken:'mock-token',uid:'other',action:'schedule'});assert.equal(r.status,200);assert.equal(f.events[0][0],'mock-uid')});
test('unready service rejects new reminder',async()=>{const f=fixture();f.setReady(false);assert.equal((await f.request()).status,503);assert.equal(f.events.length,0)});
test('unready service allows cancellation and status',async()=>{const f=fixture();f.setReady(false);for(const action of ['cancel','status'])assert.equal((await f.request(undefined,undefined,{app:'memory',idToken:'mock-token',action})).status,200);assert.equal(f.events.length,2)});
test('health truthfully returns unavailable',async()=>{const f=fixture();f.setReady(false);const r=await f.request('/memory/reminders/health','GET');assert.equal(r.status,503);assert.equal(r.data.ready,false)});
test('scheduler requires separate authentication',async()=>{const f=fixture();assert.equal((await f.request('/memory/reminders/dispatch')).status,401);assert.equal(f.events.length,0)});
test('authenticated scheduler runs only when ready',async()=>{const f=fixture();const h={authorization:'Bearer test-only-dispatch-secret-not-production-123'};f.setReady(false);assert.equal((await f.request('/memory/reminders/dispatch','POST',{},h)).status,503);f.setReady(true);assert.equal((await f.request('/memory/reminders/dispatch','POST',{},h)).status,200);assert.equal(f.events.length,1)});
