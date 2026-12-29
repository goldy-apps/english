/* Gem-only progressive narration using the existing verified provider and its
 * account-isolated cache. Native audio element, original selected voice, no
 * cross-app or browser-speech fallback. At most one future clip is prepared. */
(function(g){
 'use strict';
 const Base=g.GoldyAudio;
 if(!Base)return;
 const abort=()=>new DOMException('Stopped','AbortError');
 class GoldyGemSpeech extends Base{
  constructor(options={}){
   super(options);this.queue=null;
   // Replace only end/error handling of this subclass's audio element.
   const retained=[];
   for(const [type,fn] of this.handlers){if(type==='ended'||type==='error')this.audio.removeEventListener(type,fn);else retained.push([type,fn])}
   this.handlers=retained;
   this.listen('ended',()=>{if(!this.url||!this.audio.ended)return;if(this.queue)void this.advance();else this.stop()});
   this.listen('error',()=>{if(this.session&&this.url){this.stop();this.onError(Error('Audio playback failed'))}});
  }
  stop(){this.queue=null;super.stop()}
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
  async start(items,{privacy='private',rate=1,title='Goldy Apps'}={}){
   // Existing public narration and background/cache semantics outside Gem are unchanged.
   if(privacy==='public')return super.start(items,{privacy,rate,title});
   if(this.session||this.url)this.stop();
   if(!items.length){this.stop();return}
   if(!this.privateProvider){this.stop();this.onError(Error('Private voice provider unavailable'));return}
   const session=new AbortController(),queue={session,items:items.slice(),index:-1,next:null,rate,title,advancing:false};
   this.session=session;this.queue=queue;this.set('loading');
   await this.advance();
  }
  async advance(){
   const queue=this.queue;if(!queue||queue.advancing||this.session!==queue.session)return;
   queue.advancing=true;
   const i=queue.index+1;
   if(i>=queue.items.length){this.stop();return}
   try{
    this.set('loading');
    const result=await this.load(queue,i);
    if(this.queue!==queue||queue.session.signal.aborted)return;
    if(result.error)throw result.error;
    queue.next=null;queue.index=i;
    const old=this.url;this.url=URL.createObjectURL(result.blob);
    this.audio.src=this.url;this.audio.playbackRate=queue.rate;
    if(old)URL.revokeObjectURL(old);
    if(this.unlockURL){URL.revokeObjectURL(this.unlockURL);this.unlockURL=null}
    if(i===0)this.media(queue.title);
    // Reuse the same native media element. If Safari rejects delayed auto-play,
    // base.resume preserves this prepared URL and the original speaker can resume it.
    await this.resume();
    // Only one clip ahead: no request burst and no wait for the whole lesson.
    if(this.queue===queue&&i+1<queue.items.length&&this.state==='playing')void this.load(queue,i+1);
   }catch(error){if(this.queue===queue){this.stop();if(error?.name!=='AbortError')this.onError(error)}}
   finally{queue.advancing=false}
  }
  async resume(){
   await super.resume();
   const q=this.queue;
   if(q&&!q.advancing&&this.state==='playing'&&q.index+1<q.items.length)void this.load(q,q.index+1)
  }
 }
 g.GoldyGemSpeech=GoldyGemSpeech;
})(window);
