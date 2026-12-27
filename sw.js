"use strict";
// Every published app change must bump CACHE_VERSION, APP_VERSION in index.html, and version.json.
const CACHE_VERSION="3.0.1";
const CACHE_PREFIX="blanket-tracker-shell-";
const CACHE_NAME=CACHE_PREFIX+CACHE_VERSION;
const SHELL=["/","/manifest.webmanifest","/icon-yarn-180.png","/icon-yarn-192.png","/icon-yarn-512.png","/icon-yarn-maskable-512.png"];
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map(path=>new Request(path,{cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith(CACHE_PREFIX)&&name!==CACHE_NAME)await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=="GET"||url.origin!==self.location.origin)return;
  // Version discovery and the worker's own script must never be served from the offline cache.
  if(url.pathname==="/version.json"||url.pathname==="/sw.js")return;
  if(req.mode==="navigate"){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      try{
        const response=await fetch(req,{cache:"no-store"});
        if(response.ok&&response.headers.get("content-type")?.includes("text/html"))await cache.put("/",response.clone());
        if(response.ok)return response;
        const cached=await cache.match("/");
        return cached||response;
      }catch(e){
        const cached=await cache.match("/");
        return cached||new Response("You're offline. Reconnect and reopen Blanket Row Tracker.",{status:503,headers:{"Content-Type":"text/plain;charset=utf-8"}});
      }
    })());return;
  }
  if(SHELL.includes(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      try{
        const response=await fetch(req,{cache:"no-store"});
        if(response.ok)await cache.put(url.pathname,response.clone());
        return response;
      }catch(e){
        return (await cache.match(url.pathname))||Response.error();
      }
    })());
  }
});
