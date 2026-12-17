'use strict';
// Calendar recurrence candidate. Does not enqueue or send notifications.
function makeRecurrence(){
 const units=new Set(['none','daily','weekly','monthly','yearly']);
 const DAY=86400000,MAX_DATE=8640000000000000;
 const formatters=new Map();
 function fmt(zone){
  if(typeof zone!=='string'||zone.length>100)throw Error('invalid time zone');
  if(!formatters.has(zone)){
   if(formatters.size>=64)formatters.clear();
   formatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}));
  }
  return formatters.get(zone);
 }
 function parts(at,zone){
  const p={};for(const x of fmt(zone).formatToParts(new Date(at)))if(x.type!=='literal')p[x.type]=Number(x.value);
  return [p.year,p.month,p.day,p.hour,p.minute,p.second,((at%1000)+1000)%1000];
 }
 function wall(p){return Date.UTC(p[0],p[1]-1,p[2],p[3],p[4],p[5],p[6]);}
 function zoned(p,zone){
  const target=wall(p),offsets=new Set();
  for(const delta of [-2*DAY,-DAY,0,DAY,2*DAY]){
   const guess=target+delta;
   offsets.add(wall(parts(guess,zone))-guess);
  }
  const candidates=[...offsets].map(offset=>{const at=target-offset;return {at,delta:wall(parts(at,zone))-target};});
  const exact=candidates.filter(x=>x.delta===0).sort((a,b)=>a.at-b.at);
  if(exact.length)return exact[0].at;
  // DST gap: shift forward by the gap, preserving minutes and seconds.
  const forward=candidates.filter(x=>x.delta>0).sort((a,b)=>a.delta-b.delta||a.at-b.at);
  if(forward.length)return forward[0].at;
  throw Error('local time cannot be resolved');
 }
 function rule(input){
  if(!input||!units.has(input.repeat))throw Error('unsupported frequency');
  const interval=input.interval??1;
  if(!Number.isSafeInteger(interval)||interval<1||interval>365)throw Error('invalid interval');
  if(input.repeat==='none'&&interval!==1)throw Error('invalid once-only interval');
  const timeZone=input.timeZone;fmt(timeZone);
  const endAt=input.endAt??null;
  if(endAt!==null&&(!Number.isSafeInteger(endAt)||endAt<0||endAt>MAX_DATE))throw Error('invalid end time');
  return {repeat:input.repeat,interval,timeZone,endAt};
 }
 function occurrence(anchorAt,input,afterAt){
  if(!Number.isSafeInteger(anchorAt)||!Number.isSafeInteger(afterAt)||anchorAt<0||anchorAt>MAX_DATE||afterAt<0||afterAt>MAX_DATE)throw Error('invalid timestamp');
  const r=rule(input);
  if(r.endAt!==null&&r.endAt<anchorAt)throw Error('end time precedes first reminder');
  if(anchorAt>afterAt)return anchorAt;
  if(r.repeat==='none'||(r.endAt!==null&&r.endAt<=afterAt))return null;
  const p=parts(anchorAt,r.timeZone),q=parts(afterAt,r.timeZone);
  const monthStep=r.interval*(r.repeat==='yearly'?12:1);
  const dayStep=r.interval*(r.repeat==='weekly'?7:1);
  const monthBased=r.repeat==='monthly'||r.repeat==='yearly';
  const approximate=monthBased?Math.floor(((q[0]-p[0])*12+q[1]-p[1])/monthStep):Math.floor((wall(q)-wall(p))/(DAY*dayStep));
  for(let i=Math.max(1,approximate-2);i<=Math.max(1,approximate)+5;i++){
   let target;
   if(monthBased){
    const monthIndex=p[0]*12+p[1]-1+i*monthStep,y=Math.floor(monthIndex/12),m=monthIndex%12+1;
    const last=new Date(Date.UTC(y,m,0)).getUTCDate();
    target=[y,m,Math.min(p[2],last),...p.slice(3)];
   }else{
    const d=new Date(wall(p)+i*dayStep*DAY);
    target=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),...p.slice(3)];
   }
   const at=zoned(target,r.timeZone);
   if(at>afterAt)return r.endAt!==null&&at>r.endAt?null:at;
  }
  throw Error('next occurrence unavailable');
 }
 return {rule,occurrence};
}
module.exports=makeRecurrence();
