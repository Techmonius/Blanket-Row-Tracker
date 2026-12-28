"use strict";
// Keep this release in sync with APP_VERSION in index.html and version.json.
const CACHE_VERSION="4.0.0";
const CACHE_PREFIX="blanket-tracker-shell-";
const CACHE_NAME=CACHE_PREFIX+CACHE_VERSION;
const BASE=new URL("./",self.location.href);
const SHELL=["./","icon-yarn-180.png","icon-yarn-192.png","icon-yarn-512.png","icon-yarn-maskable-512.png","manifest.webmanifest"].map(p=>new URL(p,BASE).href);
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 await cache.addAll(SHELL.map(url=>new Request(url,{cache:"reload"})));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(CACHE_PREFIX)&&name!==CACHE_NAME)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 if(url.pathname===new URL("version.json",BASE).pathname||url.pathname===new URL("sw.js",BASE).pathname)return;
 if(req.mode==="navigate"){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   try{
    const r=await fetch(req,{cache:"no-store"});
    if(r.ok&&r.headers.get("content-type")?.includes("text/html"))await cache.put(BASE.href,r.clone());
    if(r.ok)return r;
    return(await cache.match(BASE.href))||r;
   }catch(e){return(await cache.match(BASE.href))||new Response("You're offline. Reconnect and reopen Yarn Project Tracker.",{status:503,headers:{"Content-Type":"text/plain;charset=utf-8"}})}
  })());return;
 }
 const asset=new URL(url.pathname,BASE.origin).href;
 if(SHELL.includes(asset))event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  try{const r=await fetch(req,{cache:"no-store"});if(r.ok)await cache.put(asset,r.clone());return r}
  catch(e){return(await cache.match(asset))||Response.error()}
 })());
});

