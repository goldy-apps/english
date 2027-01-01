(()=>{
const rows=window.GoldyLexicon||[], index=new Map();
for(const r of rows)for(const k of [r.en,r.phrase?.[0],r.sentence?.[0],r.passage?.[0],r.phrase?.[1],r.sentence?.[1],r.passage?.[1],...r.zh.split(/[：:，、；,]/).filter(x=>x.length>1)])if(k&&!index.has(k.toLowerCase()))index.set(k.toLowerCase(),r);
for(const r of rows)index.set(r.en.toLowerCase(),r);
const lookup=q=>index.get(q.trim().toLowerCase().replace(/^(请问|查询|查一下|解释一下|翻译一下|翻译)\s*/,'').replace(/(是什么意思|什么意思|怎么读|的意思|的用法|[？?])+$ /,'').replace(/(是什么意思|什么意思|怎么读|的意思|的用法|[？?])+$/,'').trim());
function refs(q){
 const hits=new Set([lookup(q)]);
 const stage=Number(q.match(/(?:第\s*|stage\s*)(\d{1,3})\s*(?:关|\b)/i)?.[1]);
 if(stage>=1&&stage<=200)for(const r of rows.slice((stage-1)*50,(stage-1)*50+3))hits.add(r);
 for(const w of q.toLowerCase().match(/[a-z]{3,}/g)||[])if(!/^(what|does|mean|the|how|please|use|tell|about|translate)$/.test(w))hits.add(index.get(w));
 return [...hits].filter(Boolean).slice(0,3).map(r=>[r.en,r.zh.slice(0,90),r.phrase,r.sentence].filter(Boolean));
}
function local(q,translate){
 if(translate){
 const parts=q.split(/(?<=[。！？!?])\s*|(?<=\.)\s+|\n+/).filter(Boolean);
 if(parts.length>1){const texts=parts.map(x=>local(x,true));return texts.every(Boolean)?texts.join(/[一-龥]/.test(q)?' ':''):''}
 }
 const r=lookup(q);if(!r)return '';
 if(translate){
 const zh=/[\u3400-\u9fff]/.test(q);
 for(const pair of [r.sentence,r.phrase,r.passage])if(pair?.[zh?1:0]?.toLowerCase()===q.trim().toLowerCase())return pair[zh?0:1];
 return zh?r.en:r.short;
 }
 return [[r.en,r.zh],r.phrase,r.sentence].filter(Boolean).map(p=>p[1]+'\n'+p[0]).join('\n\n');
}
window.GoldyLanguage={refs,local,lookup};
})();
