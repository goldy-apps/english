/* Four distinct listening categories. Never substitute adjacent types. */
(()=>{'use strict';
const kinds=Object.freeze(['word','phrase','sentence','passage']);
const wordCount=s=>(String(s||'').match(/[A-Za-z]+(?:[-’'][A-Za-z]+)*|\d+(?:\.\d+)?/g)||[]).length;
const validPair=p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string'&&x.trim());
function parts(row,selected){
 if(!row||!Array.isArray(selected))return [];
 const passage=validPair(row.passage)?row.passage:validPair(row.sentence)&&wordCount(row.sentence[0])>8?row.sentence:null;
 const pairs={word:[row.en,row.zh],phrase:row.phrase,sentence:row.sentence,passage};
 return kinds.filter(kind=>selected.includes(kind)).flatMap(kind=>{
  const p=pairs[kind];if(!validPair(p))return [];
  const n=wordCount(p[0]);
  if(kind==='phrase'&&(n<2||n>3)||kind==='sentence'&&(n<1||n>8)||kind==='passage'&&n<=8)return [];
  return [[kind,p]];
 });
}
window.GoldyTrainingContent=Object.freeze({kinds,wordCount,parts});
})();
