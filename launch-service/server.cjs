'use strict';
const http=require('node:http'),crypto=require('node:crypto'),webpush=require('web-push');
const brandConfig=require('../shared/chrome/current/goldy-brand-registry.js');
const origin='https://goldy-apps.github.io',apps=new Set(Object.values(brandConfig.apps).filter(a=>a.wakeEnabled).map(a=>a.id));
const Redis=require('ioredis'),db=new Redis(process.env.REDIS_URL||'redis://red-dchmortbedkc73fffb3g:6379',{connectTimeout:4000,commandTimeout:4000,maxRetriesPerRequest:1,enableOfflineQueue:false});
db.on('error',()=>{});
const project='goldy-apps-account',firebaseKey='AIzaSyApRDV2p1FXiQ_HjxpqFaRog2Su6ITc-lk';
async function identify(token){
 if(typeof token!=='string'||token.length>8192)throw Error('unauthorized');
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+firebaseKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(6000)});
 if(!r.ok)throw Error('unauthorized');
 const {users}=await r.json(),u=users?.[0];
 if(!u?.localId||u.disabled||!u.emailVerified)throw Error('unauthorized');
 return u.localId;
}
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const userKey=(app,uid)=>'goldy:launch:'+app+':'+hash(uid);
const recipientLocaleKey=(app,uid,sub)=>userKey(app,uid)+':locale:'+hash(sub.endpoint);
const ownerValue=(app,uid)=>app==='english'?hash(uid):app+':'+hash(uid);
const deviceKey=s=>'goldy:launch:owner:'+hash(s.endpoint);
const deviceTtl=30*86400;

const seed=Buffer.from(process.env.GOLDY_LAUNCH_SECRET||'','base64url');
if(seed.length!==32)throw Error('GOLDY_LAUNCH_SECRET must be a 32-byte secret');
const derive=label=>crypto.createHmac('sha256',seed).update(label).digest();
const ecdh=crypto.createECDH('prime256v1');let priv;
for(let i=0;i<100;i++){try{priv=derive('vapid:'+i);ecdh.setPrivateKey(priv);break}catch{priv=null}}
if(!priv)throw Error('VAPID derivation failed');
const publicKey=ecdh.getPublicKey().toString('base64url');
webpush.setVapidDetails('mailto:goldyyangapps@gmail.com',publicKey,priv.toString('base64url'));
const rates=new Map();
const now=()=>Date.now();
function validate(s){if(!s||typeof s.endpoint!=='string'||s.endpoint.length>2048)throw Error('invalid subscription');const u=new URL(s.endpoint);const host=u.hostname;const allowed=host==='fcm.googleapis.com'||host==='updates.push.services.mozilla.com'||host==='web.push.apple.com'||host.endsWith('.push.apple.com')||host.endsWith('.notify.windows.com');if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!allowed)throw Error('unsupported push service');const keys=s.keys;if(!keys||typeof keys.p256dh!=='string'||typeof keys.auth!=='string'||! /^[A-Za-z0-9_-]+$/.test(keys.p256dh)||! /^[A-Za-z0-9_-]+$/.test(keys.auth)||Buffer.from(keys.p256dh,'base64url').length!==65||Buffer.from(keys.auth,'base64url').length!==16)throw Error('invalid keys');return {endpoint:u.href,keys:{p256dh:keys.p256dh,auth:keys.auth}}}
function allow(key,count,ms){const t=now(),old=rates.get(key);if(old&&old.until>t){if(old.n>=count)return false;old.n++;return true}if(rates.size>=20000)return false;rates.set(key,{n:1,until:t+ms});return true}
setInterval(()=>{const t=now();for(const [k,v]of rates)if(v.until<t)rates.delete(k)},30000).unref();
function read(req){return new Promise((resolve,reject)=>{let n=0,parts=[];req.on('data',b=>{n+=b.length;if(n>10000){reject(Error('body too large'));req.destroy()}else parts.push(b)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(parts).toString()))}catch(e){reject(e)}});req.on('error',reject)})}
const server=http.createServer(async(req,res)=>{
 const send=(status,obj)=>{if(!res.headersSent){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(req.headers.origin===origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}:{})});res.end(JSON.stringify(obj))}};
 const requestPath=new URL(req.url,'http://localhost').pathname;
 const app=requestPath.startsWith('/memory/')?'memory':'english';
 const path=app==='memory'?requestPath.slice('/memory'.length):requestPath;
 if(path==='/healthz'&&req.method==='GET'){try{await db.ping();return send(200,{ok:true,version:'20261217-1821',devices:'ready',apps:['english','memory'],routing:'app-path-v1',brandRevision:brandConfig.revision,languagePriority:'recipient'})}catch{return send(503,{ok:false,devices:'unavailable'})}}
 if(req.headers.origin!==origin)return send(403,{error:'origin not allowed'});
 if(req.method==='OPTIONS')return send(204,{});
 if(path==='/key'&&req.method==='GET')return send(200,{publicKey});
 if(req.method!=='POST'||!String(req.headers['content-type']).startsWith('application/json'))return send(405,{error:'method'});
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'unknown').split(',').pop().trim();
 if(!allow('ip:'+ip,25,60000))return send(429,{error:'too many requests'});
 try{
  const body=await read(req);
  if(!['/authorize','/revoke','/open'].includes(path))return send(404,{error:'not found'});
  let uid;try{uid=await identify(body.idToken)}catch{return send(401,{error:'sign-in required'})}
  if(!apps.has(app)||(app==='memory'?body.app!=='memory':body.app!==undefined&&body.app!=='english'))return send(400,{error:'app route mismatch'});
  const k=userKey(app,uid),ownerId=ownerValue(app,uid);
  if(path==='/authorize'){
   const sub=validate(body.subscription),encoded=JSON.stringify(sub);
   const owner=deviceKey(sub);
   // Single latest authorized device per account; reverse owner checked before dispatch.
   await db.multi().set(owner,ownerId,'EX',deviceTtl).set(k,encoded,'EX',deviceTtl).exec().then(results=>{if(results.some(([error])=>error))throw Error('storage')});
   if(['zh','en'].includes(body.lang))await db.set(recipientLocaleKey(app,uid,sub),body.lang,'EX',deviceTtl);
   return send(200,{authorized:true,app});
  }
  if(path==='/revoke'){
   const sub=validate(body.subscription);
   const owner=deviceKey(sub);
   await db.eval("if redis.call('GET',KEYS[1])==ARGV[1] then redis.call('DEL',KEYS[1]); if redis.call('GET',KEYS[2])==ARGV[2] then redis.call('DEL',KEYS[2]); end; end; return 1",2,owner,k,ownerId,JSON.stringify(sub));
   return send(200,{revoked:true,app});
  }
  if(path==='/open'){
   const raw=await db.get(k);if(!raw)return send(404,{error:'no authorized app'});
   const sub=validate(JSON.parse(raw));if(await db.get(deviceKey(sub))!==ownerId)return send(404,{error:'no authorized app'});
   const id=hash(sub.endpoint);
   if(!allow('push:'+id,2,60000))return send(429,{error:'too many requests'});
   const preferred=await db.get(recipientLocaleKey(app,uid,sub));const locale=['zh','en'].includes(preferred)?preferred:body.lang==='en'?'en':'zh';
   try{await webpush.sendNotification(sub,JSON.stringify({type:'goldy-open',app,id:crypto.randomUUID(),exp:now()+120000,lang:locale,brand:brandConfig.apps[app].brand[locale]}),{TTL:120,urgency:'high',timeout:12000});return send(202,{accepted:true,app})}
   catch(e){if(e.statusCode===404||e.statusCode===410){await db.eval("if redis.call('GET',KEYS[1])==ARGV[1] then redis.call('DEL',KEYS[1]);end;return 1",1,k,raw);return send(410,{error:'device subscription expired'})}return send(502,{error:'push service unavailable'})}
  }
  return send(404,{error:'not found'});
 }catch{return send(400,{error:'invalid request'})}
});
server.requestTimeout=20000;server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
