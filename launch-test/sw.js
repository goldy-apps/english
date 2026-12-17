'use strict';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',event=>{
 if(event.notification.data?.test!=='goldy-launch-lab')return;
 event.notification.close();
 const target=new URL('./?via=notification',self.registration.scope).href;
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(c=>c.url.startsWith(self.registration.scope));
  if(existing){try{const next=await existing.navigate(target);if(next){await next.focus();return}}catch{}}
  await self.clients.openWindow(target);
 })());
});