'use strict';
const crypto=require('node:crypto');
/**
 * Memory-only route adapter. Inject existing account verification, request parsing,
 * response handling and queue. Never register this route in production until a
 * durable datastore and real scheduler have been verified.
 */
function createMemoryReminderRoutes({queue,identify,read,allow,origin,dispatchSecret='',health}){
 if(!queue||typeof queue.api!=='function'||typeof queue.dispatch!=='function'||typeof identify!=='function'||typeof read!=='function'||typeof allow!=='function'||typeof health!=='function')throw TypeError('Missing reminder route dependency');
 const path='/memory/reminders',dispatchPath=path+'/dispatch',healthPath=path+'/health';
 function authDispatch(header){
  if(typeof dispatchSecret!=='string'||dispatchSecret.length<32||typeof header!=='string')return false;
  const a=Buffer.from(header),b=Buffer.from('Bearer '+dispatchSecret);
  return a.length===b.length&&crypto.timingSafeEqual(a,b);
 }
 async function readiness(){
  // The deployment must supply verified persistent storage and independent scheduling.
  const s=await health();
  const persistent=s?.persistent===true,scheduler=s?.scheduler===true;
  return {app:'memory',persistent,scheduler,ready:persistent&&scheduler&&s?.queue===true};
 }
 async function handle(req,requestPath,send){
  if(![path,dispatchPath,healthPath].includes(requestPath))return false;
  if(requestPath===dispatchPath){
   if(req.method!=='POST'){send(405,{error:'method'});return true}
   if(!authDispatch(req.headers.authorization)){send(401,{error:'unauthorized'});return true}
   try{const status=await readiness();if(!status.ready){send(503,{error:'reminder service not ready'});return true}const result=await queue.dispatch();send(200,{app:'memory',...result})}catch{send(503,{error:'queue unavailable'})}
   return true;
  }
  if(req.headers.origin!==origin){send(403,{error:'origin not allowed'});return true}
  if(req.method==='OPTIONS'){send(204,{});return true}
  if(requestPath===healthPath){
   if(req.method!=='GET'){send(405,{error:'method'});return true}
   try{const status=await readiness();send(status.ready?200:503,status)}catch{send(503,{app:'memory',ready:false})}return true;
  }
  if(req.method!=='POST'||!/^application\/json(?:;|$)/i.test(String(req.headers['content-type']||''))){send(405,{error:'method'});return true}
  let body,uid;
  try{body=await read(req);if(!body||Array.isArray(body)||body.app!=='memory'){send(400,{error:'app route mismatch'});return true}}catch{send(400,{error:'invalid request'});return true}
  try{uid=await identify(body.idToken);if(typeof uid!=='string'||!uid)throw Error('unauthorized')}catch{send(401,{error:'sign-in required'});return true}
  if(!allow('memory-reminder:'+uid,30,60000)){send(429,{error:'too many requests'});return true}
  if(!['schedule','cancel','status'].includes(body.action)){send(400,{error:'invalid action'});return true}
  try{
   // Allow cancellation/status even when new scheduling is paused.
   if(body.action==='schedule'&&!(await readiness()).ready){send(503,{error:'reminder service not ready',app:'memory'});return true}
   const [status,result]=await queue.api(uid,body);send(status,{...result,app:'memory'});
  }catch{send(503,{app:'memory',error:'queue unavailable'})}
  return true;
 }
 return Object.freeze({handle,readiness});
}
module.exports={createMemoryReminderRoutes};
