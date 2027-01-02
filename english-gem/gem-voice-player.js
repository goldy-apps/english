/* Gem-only progressive narration. Reuse the same Microsoft provider/cache.
 * Native playback is preferred; a Web Audio route, primed by the user's
 * actual gesture, plays the very same received audio if iOS rejects a later
 * native play() after an asynchronous model/voice response. */
(function(g){
 'use strict';
 const Base=g.GoldyAudio;
 if(!Base)return;
 const abort=()=>new DOMException('Stopped','AbortError');
 class GoldyGemSpeech extends Base{
  constructor(options={}){
   super(options);this.queue=null;this.readingRate=1;this.context=null;this.webMode=false;this.webSource=null;this.webBuffer=null;this.webOffset=0;this.webStarted=0;this.contextPrimed=false;this.contextUnlock=null;
   const retained=[];
   for(const [type,fn] of this.handlers){if(['ended','error','play','pause'].includes(type))this.audio.removeEventListener(type,fn);else retained.push([type,fn])}
   this.handlers=retained;
   this.listen('play',()=>{if(!this.webMode&&this.session&&this.url){this.audio.playbackRate=this.readingRate;this.set('playing')}});
   this.listen('pause',()=>{if(!this.webMode&&this.session&&this.url&&!this.audio.ended)this.set('paused')});
   this.listen('ended',()=>{if(this.webMode||!this.url||!this.audio.ended)return;if(this.queue)void this.advance();else this.stop()});
   this.listen('error',()=>{if(!this.webMode&&this.session&&this.url){this.stop();this.onError(Error('Audio playback failed'))}});
  }
  unlock({contextOnly=false}={}){
   // Never attempt to manufacture activation by programmatic button.click().
   // Prime the native element and Web Audio during a real click/touch/key
   // before the network request. Keep the unlocked context for later replies.
   if(g.navigator.userActivation?.isActive===false)return;
   if(!contextOnly&&(!this.unlockURL||this.session))super.unlock();
   const Context=g.AudioContext||g.webkitAudioContext;
   if(!Context)return;
   try{
    if(!this.context||this.context.state==='closed'){this.context=new Context();this.contextPrimed=false;this.contextUnlock=null}
    const c=this.context;
    const mark=()=>{if(this.context===c&&c.state==='running')this.contextPrimed=true};
    if(this.contextPrimed&&c.state==='running')return;
    // A silent, one-frame node unlocks legacy iOS Web Audio. No speech,
    // network request, or audible sample is produced in this gesture.
    const warm=c.createBufferSource();warm.buffer=c.createBuffer(1,1,c.sampleRate);warm.connect(c.destination);warm.onended=()=>warm.disconnect();warm.start(0);
    if(c.state==='running')mark();
    else this.contextUnlock=Promise.resolve(c.resume()).then(mark,()=>{});
   }catch{}
  }
  stopWeb(){
   const source=this.webSource;this.webSource=null;
   if(source){source.onended=null;try{source.stop()}catch{}try{source.disconnect()}catch{}}
  }
  stop(){this.queue=null;this.stopWeb();this.webMode=false;this.webBuffer=null;this.webOffset=0;super.stop()}
  releaseOutput(){const c=this.context;this.context=null;this.contextPrimed=false;this.contextUnlock=null;if(c)try{void Promise.resolve(c.close()).catch(()=>{})}catch{}}
  destroy(){super.destroy();this.releaseOutput()}
  setRate(rate){
   rate=Number(rate);if(!Number.isFinite(rate)||rate<0.5||rate>1.5)return;
   // Preserve the current position when the playback rate changes mid-clip.
   if(this.webMode&&this.webSource){this.webOffset=this.webPosition();this.webStarted=this.context.currentTime;this.webSource.playbackRate.value=rate}
   this.readingRate=rate;if(this.queue)this.queue.rate=rate;
   this.audio.playbackRate=rate;this.position();
  }
  webPosition(){const q=this.queue,c=this.context;return Math.min(this.webBuffer?.duration||0,Math.max(0,this.webOffset+(this.webSource&&c?(c.currentTime-this.webStarted)*(q?.rate||1):0)))}
  position(){
   if(!this.webMode)return super.position();
   try{if(this.webBuffer?.duration>0)g.navigator.mediaSession?.setPositionState({duration:this.webBuffer.duration,position:this.webPosition(),playbackRate:this.queue?.rate||1})}catch{}
  }
  media(title){
   super.media(title);
   try{g.navigator.mediaSession?.setActionHandler('seekto',d=>{
    if(!Number.isFinite(d.seekTime))return;
    if(!this.webMode){if(Number.isFinite(this.audio.duration))this.audio.currentTime=Math.min(this.audio.duration,Math.max(0,d.seekTime));return}
    if(!this.webBuffer)return;const wasPlaying=!!this.webSource;
    this.stopWeb();this.webOffset=Math.min(this.webBuffer.duration,Math.max(0,d.seekTime));if(wasPlaying)void this.resume();else this.position();
   })}catch{}
  }
  pause(){
   if(!this.webMode)return super.pause();
   if(this.webSource){this.webOffset=this.webPosition();this.stopWeb();this.set('paused');this.position()}
  }
  async playWeb(queue,blob){
   const c=this.context;
   if(!c||(!this.contextPrimed&&!this.contextUnlock)||!blob)throw new DOMException('Playback route not activated','NotAllowedError');
   if(!this.contextPrimed&&this.contextUnlock){let timer;try{await Promise.race([this.contextUnlock,new Promise(resolve=>{timer=setTimeout(resolve,750)})])}finally{clearTimeout(timer)}}
   if(!this.contextPrimed)throw new DOMException('Playback route not activated','NotAllowedError');
   g.WMMicrosoftVoice?.restoreOutput?.();
   if(c.state!=='running'){
    // A previously authorized route may have been interrupted by system audio.
    // Never wait unbounded for a new user gesture.
    let timer;try{await Promise.race([c.resume(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new DOMException('Playback route interrupted','NotAllowedError')),750)})])}finally{clearTimeout(timer)}
   }
   if(c.state!=='running')throw new DOMException('Playback route interrupted','NotAllowedError');
   if(this.queue!==queue||queue.session.signal.aborted)return;
   this.webMode=true;
   this.audio.pause();
   if(!this.webBuffer){const buffer=await c.decodeAudioData(await blob.arrayBuffer());if(this.queue!==queue||queue.session.signal.aborted)return;this.webBuffer=buffer}
   if(this.queue!==queue||queue.session.signal.aborted||this.webSource)return;
   if(this.webOffset>=this.webBuffer.duration){this.webOffset=0}
   const source=c.createBufferSource();source.buffer=this.webBuffer;source.playbackRate.value=queue.rate;source.connect(c.destination);
   this.webSource=source;this.webStarted=c.currentTime;
   source.onended=()=>{if(this.webSource!==source||this.queue!==queue)return;source.disconnect();this.webSource=null;void this.advance()};
   try{source.start(0,this.webOffset)}catch(e){if(this.webSource===source)this.stopWeb();throw e}
   this.set('playing');this.position();
  }
  load(queue,index){
   if(queue.next?.index===index)return queue.next.promise;
   if(queue.session.signal.aborted)return Promise.resolve({error:abort()});
   const item=queue.items[index];if(!item)return Promise.resolve({error:Error('No segment')});
   const promise=Promise.resolve().then(async()=>{
    if(queue.session.signal.aborted)throw abort();
    if(!item.text||item.text.length>1500)throw Error('Invalid speech segment');
    const blob=await this.privateProvider(item,queue.session.signal);
    if(queue.session.signal.aborted)throw abort();
    if(!blob?.size||!blob.type.startsWith('audio/'))throw Error('Invalid audio');
    return {blob}
   }).catch(error=>({error}));
   queue.next={index,promise};return promise;
  }
  async start(items,{privacy='private',rate=1,title='Goldy Apps',progressive=false}={}){
   this.readingRate=rate;
   // Existing public narration and background/cache semantics outside Gem are unchanged.
   if(privacy==='public')return super.start(items,{privacy,rate,title});
   if(this.session||this.url)this.stop();
   if(!items.length){this.stop();return}
   if(!this.privateProvider){this.stop();this.onError(Error('Private voice provider unavailable'));return}
   const session=new AbortController(),queue={session,items:items.slice(),index:-1,next:null,rate,title,advancing:false,blob:null,narrationResuming:false,open:progressive,waiting:false};
   this.session=session;this.queue=queue;this.set('loading');
   await this.advance();
  }
  appendProgressive(items){
   const q=this.queue;if(!q?.open||q.session.signal.aborted||!Array.isArray(items)||!items.length)return false;
   q.items.push(...items);
   if(q.waiting){q.waiting=false;void this.advance()}
   else if(this.state==='playing'&&q.index+1<q.items.length)void this.load(q,q.index+1);
   return true;
  }
  finishProgressive(){
   const q=this.queue;if(!q?.open)return;q.open=false;
   if(q.waiting){q.waiting=false;this.stop()}
  }
  async advance(){
   const queue=this.queue;if(!queue||queue.advancing||this.session!==queue.session)return;
   queue.advancing=true;
   const i=queue.index+1;
   if(i>=queue.items.length){queue.advancing=false;if(queue.open){queue.waiting=true;this.set('loading');return}this.stop();return}
   try{
    this.set('loading');
    const result=await this.load(queue,i);
    if(this.queue!==queue||queue.session.signal.aborted)return;
    if(result.error)throw result.error;
    queue.next=null;queue.index=i;queue.blob=result.blob;this.stopWeb();this.webBuffer=null;this.webOffset=0;
    const old=this.url;this.url=URL.createObjectURL(result.blob);
    this.audio.src=this.url;this.audio.playbackRate=queue.rate;
    if(old)URL.revokeObjectURL(old);
    if(this.unlockURL){URL.revokeObjectURL(this.unlockURL);this.unlockURL=null}
    if(i===0)this.media(queue.title);
    await this.resume();
    // Only one clip ahead: no request burst and no wait for the whole lesson.
    if(this.queue===queue&&i+1<queue.items.length&&this.state==='playing')void this.load(queue,i+1);
   }catch(error){if(this.queue===queue){this.stop();if(error?.name!=='AbortError')this.onError(error)}}
   finally{queue.advancing=false}
  }
  async resume(){
   const q=this.queue;if(!q){this.audio.playbackRate=this.readingRate;return super.resume()}
   if(!q.blob||!this.url||q.narrationResuming)return;
   q.narrationResuming=true;
   try{
    if(this.webMode)await this.playWeb(q,q.blob);
    else{
     try{g.WMMicrosoftVoice?.restoreOutput?.();await this.audio.play();if(this.queue===q)this.set('playing')}
     catch(error){
      if(this.queue!==q)return;
      // Preserve ordinary native errors. Only autoplay restrictions use the
      // gesture-primed route; exact same fetched MP3, no retry quota.
      if(error?.name!=='NotAllowedError'||(!this.contextPrimed&&!this.contextUnlock))throw error;
      await this.playWeb(q,q.blob);
     }
    }
    if(this.queue===q&&!q.advancing&&this.state==='playing'&&q.index+1<q.items.length)void this.load(q,q.index+1);
   }catch(error){if(this.queue===q){this.set('paused');this.onError(error)}}
   finally{q.narrationResuming=false}
  }
 }
 g.GoldyGemSpeech=GoldyGemSpeech;
})(window);
