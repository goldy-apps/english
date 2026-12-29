(() => {
'use strict';
const sessions=new Map();
let bank;
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\u3400-\u9fff]+/g,' ').trim();
function dictionary(){
 if(bank)return bank;
 bank=new Map();
 const add=(w)=>{if(!w?.en||!w.zh)return;for(const key of [w.en,w.zh,w.main,...w.zh.split(/[，、；]/)])if(key&&!bank.has(norm(key)))bank.set(norm(key),w)};
 const v=window.WMVocabulary4||{};
 for(const batch of [v.words,...Object.values(v.courses||{}).flatMap(c=>[c.words,c.items]),Object.values(window.WMFoundationData?.words||{}),...Object.values(window.WMNounTrainingData||{}).map(x=>x.pairs)])if(Array.isArray(batch))batch.forEach(add);
 return bank
}
const topics=[
 [/stepmom|stepmother|后妈|继母/i,'My stepmother is very kind.\n我的继母很亲切。\nIn casual conversation, you can say “stepmom”.\n日常聊天时，可以说 stepmom。'],
 [/coffee|latte|cafe|咖啡|拿铁/i,'Could I have a small latte, please?\n我想要一杯小拿铁，可以吗？\nWould you like it hot or iced?\n你要热的还是冰的？'],
 [/airport|flight|机场|登机/i,'Excuse me, where is the check-in desk?\n打扰一下，请问值机柜台在哪里？\nDo you have any bags to check in?\n你有行李要托运吗？'],
 [/bus|train|station|公交|车站|火车/i,'Does this bus go to the city centre?\n这辆车去市中心吗？\nWhere would you like to get off?\n你想在哪里下车？'],
 [/restaurant|order|menu|餐厅|点餐|吃饭|饿了/i,'May I see the menu, please?\n请给我看一下菜单，好吗？\nWhat would you like to eat?\n你想吃什么？'],
 [/hotel|room|酒店|住宿/i,'Hello, I have a reservation.\n你好，我订了房间。\nCould I have your name, please?\n请问你叫什么名字？'],
 [/shopping|price|how much|购物|买东西|多少钱/i,'How much is this one?\n这个多少钱？\nCan I try it on?\n我能试穿吗？'],
 [/weather|rain|天气|下雨/i,'It looks like rain.\n看起来要下雨了。\nWhat’s the weather like where you are?\n你那里天气怎么样？'],
 [/tired|sleepy|好累|困了|累了/i,'You sound tired.\n听起来你累了。\nWould you like to take a break?\n你想休息一下吗？'],
 [/sad|upset|难过|伤心|不开心/i,'I’m here for you.\n我在这里陪你。\nWould you like to talk about it?\n你想聊聊吗？'],
 [/happy|开心|高兴|很好|i.m fine|doing well/i,'I’m glad to hear that!\n听你这么说我很高兴！\nWhat made you smile today?\n今天有什么让你开心的事？'],
 [/hobby|hobbies|爱好|喜欢做/i,'I like taking walks after dinner.\n我喜欢晚饭后散步。\nWhat do you do for fun?\n你平时喜欢做什么？'],
 [/介绍自己|自我介绍|introduce/i,'Hi, I’m Alex.\n你好，我叫亚历克斯。\nI live in Australia, and I’m learning English.\n我住在澳大利亚，正在学英语。'],
 [/聊天|陪我|聊聊|练英语|教我英语|chat|talk to me/i,'Of course, let’s practise together.\n当然，我们一起练习吧。\nWhat did you do today?\n你今天做了什么？'],
 [/晚安|good night/i,'Good night, sleep well!\n晚安，睡个好觉！']
];
function split(text){
 const lines=text.split(/\n+/).map(s=>s.trim()).filter(Boolean),out=[];
 const parts=s=>(s.replace(/^[AB][:：]\s*/,'').match(/(?:\d[.,]\d|[.!](?=\w)|[^,，。.!！?？;；])+[,，。.!！?？;；]*[”"’]?/gu)||[]).map(x=>x.trim()).filter(Boolean);
 for(let i=0;i<lines.length;i++){
  let en=lines[i],zh='';
  if(/[一-龥]/.test(en)){if(!lines[i+1]||/[一-龥]/.test(lines[i+1]))continue;zh=en;en=lines[++i]}
  else if(/[一-龥]/.test(lines[i+1]||''))zh=lines[++i];
  const e=parts(en),z=parts(zh);
  e.forEach((x,j)=>{if(/[a-z]/i.test(x))out.push([x,z.length===e.length?z[j]:j===0&&zh?'整句：'+zh:''])})
 }
 return out
}
// A bilingual formatting request is NOT a request to change to local shadowing.
const startControl=q=>/^(?:(?:请你|请|麻烦你|帮我)\s*)?(?:(?:开始|进入)\s*)?(?:逐句跟读|逐段跟读|一句一句跟读|跟读练习|跟读|逐句练习|逐段练习|shadowing practice|start shadowing|start reading practice)(?:\s*[:：]\s*.+)?[。.!！ ]*$/i.test(q);
const stopControl=q=>/^(?:(?:请|帮我)\s*)?(?:停止跟读|退出跟读|结束跟读|退出练习|停止教学|停止逐句练习|不要逐句跟读|stop (?:shadowing|practice|lesson))[。.!！ ]*$/i.test(q);
const stepControl=q=>/^(?:上一句|上一个|上一段|重头|从头|重新开始|再读一次|再读|再说一次|重复|重来|慢一点|没听清|下一[句段个]|继续|学会了|下一步|好的?|previous|start over|again|repeat|next|go on)[。.!！ ]*$/i.test(q);
function respond(req,fallback){
 const q=req.text.trim(),key=JSON.stringify([req.uid,req.threadId]);
 let s=sessions.get(key)||{i:0,items:[]};sessions.set(key,s);
 const step=()=>{const [en,zh]=s.items[s.i];return [en,zh,'第 '+(s.i+1)+' / '+s.items.length+' 段 · 跟读后说“下一句”，也可以说“再读一次”。'].filter(Boolean).join('\n')};
 if(stopControl(q)){sessions.delete(key);return 'We can chat freely now.\n已退出逐句练习。'}
 if(startControl(q)){
  const explicit=/[:：]\s*(.+)$/.exec(q)?.[1];
  const prev=[...(req.recentMessages||[])].reverse().find(m=>m.kind==='assistant'&&!m.text.includes('段 · 跟读'));
  const topic=topics.find(([r])=>r.test(q));
  const source=explicit||topic?.[1]||prev?.text||s.last||topics[13][1];
  s.items=split(source);s.i=0;
  if(!s.items.length)return 'Please give me an English sentence.\n把想练的英文发给我，我按逗号和句号拆开教你。';
  return step()
 }
 if(s.items.length&&(stepControl(q)||norm(q)===norm(s.items[s.i][0]))){
  if(/上一句|上一个|上一段|previous/i.test(q)){s.i=Math.max(0,s.i-1);return step()}
  if(/重头|从头|重新开始|start over/i.test(q)){s.i=0;return step()}
  if(/再读|再说|重复|重来|慢一点|没听清|again|repeat/i.test(q))return step();
  if(/意思|翻译|meaning/i.test(q)&&s.items[s.i][1])return step();
  const match=norm(q)===norm(s.items[s.i][0]);
  if(match||/下一[句段个]|继续|学会了|下一步|next|go on|^好[的了]?[。！]?$/i.test(q)){
   if(s.i+1<s.items.length){s.i++;return step()}
   s.items=[];return 'Well done!\n这一组练完了。你还想练哪句话？'
  }
  if(/^[a-z ,.?!’'-]+$/i.test(q)&&!topics.some(([r])=>r.test(q)))return '再试一次，注意这段的用词。\n'+step();
 }
 const lookup=norm(q.replace(/用英语怎么说|英语怎么说|英文怎么说|是什么意思|什么意思|怎么读|翻译一下|翻译|解释一下|的英文|查单词|^what does | mean\??$/gi,''));
 const w=dictionary().get(lookup),u=w?.uses?.[0];
 const unit=window.WMFoundationData?.units.find(x=>q.length>1&&(q.includes(x.themeZh)||x.themeZh===lookup||norm(x.themeEn)===lookup));
 const answer=unit?[unit.lessons[0].en,unit.lessons[0].cn].join('\n'):w&&(!/^(hello|hi|你好|hello!|thanks|谢谢|早安|晚安|你好呀|hey)$/.test(lookup)||q.includes('意思'))?[w.en,w.zh,u?.phrase,u?.phraseZh,u?.sentence,u?.sentenceZh].filter(Boolean).join('\n'):topics.find(([r])=>r.test(q))?.[1]||fallback(q);
 s.items=[];s.last=answer;return answer
}
// Keep explicit step-by-step lesson commands in the original local tutor.
function handlesControl(req){
 const q=req.text.trim(),s=sessions.get(JSON.stringify([req.uid,req.threadId]));
 return startControl(q)||stopControl(q)||!!s?.items?.length&&(stepControl(q)||norm(q)===norm(s.items[s.i][0]))
}
window.EnglishTutor={respond,handlesControl,reset:()=>sessions.clear(),size:()=>new Set([...dictionary().values()].map(x=>x.en)).size}
})();
