/* Related exercises use verified dictionary data, never AI-invented answer keys.
 * Cloud Gem supplies the lesson when available; local study uses the public lexicon. */
(()=>{'use strict';
const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase().replace(/[’]/g,"'");
const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const han=s=>/[\u3400-\u9fff]/.test(s);
const wordOK=s=>/^[a-z]+(?:[-'][a-z]+)*$/i.test(s);
const fallback=[['garden','花园'],['river','河流'],['doctor','医生'],['window','窗户'],['train','火车'],['apple','苹果'],['music','音乐'],['school','学校']];
const unique=xs=>[...new Set(xs.filter(Boolean))];
const order=(choices,word,i)=>{const all=unique(choices),offset=([...word].reduce((n,c)=>n+c.charCodeAt(0),0)+i*3)%all.length;return all.slice(offset).concat(all.slice(0,offset))};
const literal=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function build(task){
  const word=norm(task?.word);if(!wordOK(word))return [];
  const ref=window.GoldyLanguage?.lookup?.(word),meaning=clean(task.meaning,120)||clean(ref?.short,120)||clean(ref?.zh,120);
  const validMeaning=han(meaning)?meaning:'';
  const pool=fallback.filter(([w,z])=>w!==word&&(!validMeaning||!validMeaning.includes(z)));
  const others=pool.slice(0,3).map(x=>x[0]), zh=pool.slice(0,3).map(x=>x[1]);
  const make=(zhPrompt,enPrompt,answer,distractors,i)=>({zh:zhPrompt,en:enPrompt,answer,choices:order([answer,...distractors],word,i)});
  const a=validMeaning?make('“'+word+'” 的意思是什么？','What does “'+word+'” mean?',validMeaning,zh,0):make('选择我们正在复习的单词。','Choose the word we are reviewing.',word,others,0);
  const b=make(validMeaning?'哪个单词表示“'+validMeaning+'”？':'选择该词的正确拼写：'+word,'Choose the correct English word'+(validMeaning?' for this meaning.':'.'),word,others,1);
  const taught=String(task.lesson?.text||'').split(/\r?\n/).map(x=>x.trim()).filter(x=>!han(x)&&/^[A-Za-z]/.test(x)&&/[.!]$/.test(x)&&!/\b(?:answer|question|means|word|definition|choose|complete|correct)\b/i.test(x));
  const sentence=[...taught,ref?.sentence?.[0],ref?.phrase?.[0],task.context].find(v=>typeof v==='string'&&v.length<=180&&new RegExp('\\b'+literal(word)+'\\b','i').test(v)&&norm(v)!==word);
  const cloze=sentence?sentence.replace(new RegExp('\\b'+literal(word)+'\\b','i'),'____'):'Today’s review word is ____.'; 
  const c=make('完成填空：'+cloze,'Fill in the blank.',word,others,2);
  return [a,b,c]
}
function localLesson(task){
 const word=norm(task?.word);if(!wordOK(word))return null;
 const ref=window.GoldyLanguage?.lookup?.(word);
 // Exact dictionary entries only; a phrase lookup may resolve a different headword.
 const exact=norm(ref?.en)===word?ref:null;
 const meaning=clean(exact?.zh,240)||clean(task?.meaning,120);
 if(!han(meaning))return null;
 const pairs=[[word,meaning]];
 for(const pair of [exact?.phrase,exact?.sentence]){
  if(Array.isArray(pair)&&typeof pair[0]==='string'&&typeof pair[1]==='string'&&han(pair[1])&&new RegExp('\\b'+literal(word)+'\\b','i').test(pair[0]))pairs.push(pair);
 }
 // Existing bilingual layout, with no extra prompts or fabricated examples.
 const text=pairs.map(p=>p[1]+'\n'+p[0]).join('\n\n');
 return {ok:true,text,sourceModel:'local-lexicon'};
}
window.GoldyEnglishReviewQuestions=Object.freeze({build,localLesson});
})();
