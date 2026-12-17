'use strict';
const http=require('node:http'),crypto=require('node:crypto'),webpush=require('web-push');
const origin='https://goldy-apps.github.io',app='english';
const seed=Buffer.from(process.env.GOLDY_LAUNCH_SECRET||'','base64url');
if(seed.length!==32)throw Error('GOLDY_LAUNCH_SECRET must be a 32-byte secret');
const derive=label=>crypto.createHmac('sha256',seed).update(label).digest();
const ecdh=crypto.createECDH('prime256v1');let priv;
for(let i=0;i<100;i++){try{priv=derive('vapid:'+i);ecdh.setPrivateKey(priv);break}catch{priv=null}}
if(!priv)throw Error('VAPID derivation failed');
const publicKey=ecdh.getPublicKey().toString('base64url');
webpush.setVapidDetails('mailto:goldyyangapps@gmail.com',publicKey,priv.toString('base64url'));
const sealKey=derive('device-binding-v1'),pairs=new Map(),rates=new Map();
const now=()=>Date.now(),ttl=5*60*1000;
const seal=sub=>{const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',sealKey,iv);const b=Buffer.concat([c.update(JSON.stringify({app,sub,exp:now()+180*86400000}),'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),b]).toString('base64url')};
function unseal(token){if(typeof token!=='string'||token.length>6000||! /^[A-Za-z0-9_-]+$/.test(token))throw Error('invalid');const b=Buffer.from(token,'base64url');if(b.length<30)throw Error('invalid');const d=crypto.createDecipheriv('aes-256-gcm',sealKey,b.subarray(0,12));d.setAuthTag(b.subarray(12,28));const p=JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString());if(p.app!==app||p.exp<now())throw Error('expired');return validate(p.sub)}
function validate(s){if(!s||typeof s.endpoint!=='string'||s.endpoint.length>2048)throw Error('invalid subscription');const u=new URL(s.endpoint);const host=u.hostname;const allowed=host==='fcm.googleapis.com'||host==='updates.push.services.mozilla.com'||host==='web.push.apple.com'||host.endsWith('.push.apple.com')||host.endsWith('.notify.windows.com');if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!allowed)throw Error('unsupported push service');const keys=s.keys;if(!keys||typeof keys.p256dh!=='string'||typeof keys.auth!=='string'||! /^[A-Za-z0-9_-]+$/.test(keys.p256dh)||! /^[A-Za-z0-9_-]+$/.test(keys.auth)||Buffer.from(keys.p256dh,'base64url').length!==65||Buffer.from(keys.auth,'base64url').length!==16)throw Error('invalid keys');return {endpoint:u.href,keys:{p256dh:keys.p256dh,auth:keys.auth}}}
function allow(key,count,ms){const t=now(),old=rates.get(key);if(old&&old.until>t){if(old.n>=count)return false;old.n++;return true}if(rates.size>=20000)return false;rates.set(key,{n:1,until:t+ms});return true}
setInterval(()=>{const t=now();for(const [k,v]of pairs)if(v.exp<t)pairs.delete(k);for(const [k,v]of rates)if(v.until<t)rates.delete(k)},30000).unref();
function read(req){return new Promise((resolve,reject)=>{let n=0,parts=[];req.on('data',b=>{n+=b.length;if(n>10000){reject(Error('body too large'));req.destroy()}else parts.push(b)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(parts).toString()))}catch(e){reject(e)}});req.on('error',reject)})}
const server=http.createServer(async(req,res)=>{
 const send=(status,obj)=>{if(!res.headersSent){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(req.headers.origin===origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}:{})});res.end(JSON.stringify(obj))}};
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/healthz'&&req.method==='GET')return send(200,{ok:true,version:'20261217-1512'});
 if(req.headers.origin!==origin)return send(403,{error:'origin not allowed'});
 if(req.method==='OPTIONS')return send(204,{});
 if(path==='/key'&&req.method==='GET')return send(200,{publicKey});
 if(req.method!=='POST'||!String(req.headers['content-type']).startsWith('application/json'))return send(405,{error:'method'});
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'unknown').split(',').pop().trim();
 if(!allow('ip:'+ip,25,60000))return send(429,{error:'too many requests'});
 try{
  const body=await read(req);
  if(path==='/pair/create'){
   const sub=validate(body.subscription);
   if(pairs.size>=3000)return send(503,{error:'busy'});
   const code=crypto.randomBytes(8).toString('hex').toUpperCase();pairs.set(code,{sub,exp:now()+ttl});
   return send(200,{code,expiresIn:300});
  }
  if(path==='/pair/redeem'){
   const code=String(body.code||'').replace(/[\s-]/g,'').toUpperCase(),p=pairs.get(code);
   if(!p||p.exp<now())return send(404,{error:'pair code expired or invalid'});
   pairs.delete(code);return send(200,{binding:seal(p.sub)});
  }
  if(path==='/open'){
   let sub;try{sub=unseal(body.binding)}catch{return send(401,{error:'binding invalid or expired'})}
   const id=crypto.createHash('sha256').update(sub.endpoint).digest('hex');
   if(!allow('push:'+id,2,60000))return send(429,{error:'too many requests'});
   try{await webpush.sendNotification(sub,JSON.stringify({type:'goldy-open',id:crypto.randomUUID(),exp:now()+120000}),{TTL:120,urgency:'high',timeout:12000});return send(202,{accepted:true})}
   catch(e){if(e.statusCode===404||e.statusCode===410)return send(410,{error:'device subscription expired'});return send(502,{error:'push service unavailable'})}
  }
  return send(404,{error:'not found'});
 }catch{return send(400,{error:'invalid request'})}
});
server.requestTimeout=20000;server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
