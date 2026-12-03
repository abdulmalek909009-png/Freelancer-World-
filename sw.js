importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{if(e.request.method!="GET"||new URL(e.request.url).origin!=location.origin)return;
if(new URL(e.request.url).pathname.startsWith("/api/")||e.request.headers.has("range"))return;
e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open("fw1").then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
