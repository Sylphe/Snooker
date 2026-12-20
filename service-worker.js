const CACHE_VERSION = "9.0.0-mobile-design";
const PREFIX = "snooker-practice-log:" + self.registration.scope + ":";
const CACHE_NAME = PREFIX + CACHE_VERSION;
const ASSETS = [
  "./modules/practice88.js?v=9.0.0", "./modules/score88.js?v=9.0.0", "./practice88.css?v=9.0.0", "./theme90.css?v=9.0.0", "./modules/score88.css?v=9.0.0",
  "./modules/browse87.js?v=9.0.0", "./quick87.css?v=9.0.0", "./browse87.css?v=9.0.0",
  "./index.html?v=9.0.0",
  "./modules/challenge83.js?v=9.0.0",
  "./modules/logging84.js?v=9.0.0",
  "./modules/tables84.js?v=9.0.0",
  "./modules/pockets84.js?v=9.0.0",
  "./modules/tables84.css?v=9.0.0",
  "./modules/ui84.css?v=9.0.0",
  "./styles.css?v=9.0.0",
  "./app.js?v=9.0.0",
  "./early-theme.js?v=9.0.0",
  "./modules/development.js?v=9.0.0",
  "./modules/matches.js?v=9.0.0",
  "./modules/journal.js?v=9.0.0",
  "./modules/experiments.js?v=9.0.0",
  "./refine.css?v=9.0.0",
  "./scorer.css?v=9.0.0",
  "./practice77.css?v=9.0.0",
  "./modules/preferences77.js?v=9.0.0",
  "./modules/session78.css?v=9.0.0",
  "./modules/session78.js?v=9.0.0",
  "./modules/scratch78.js?v=9.0.0",
  "./modules/exchange79.js?v=9.0.0",
  "./coach79.css?v=9.0.0",
  "./modules/review81.css?v=9.0.0",
  "./modules/update81.js?v=9.0.0",
  "./modules/library81.js?v=9.0.0",
  "./modules/review81.js?v=9.0.0",
  "./modules/media81.js?v=9.0.0",
  "./stages81.css?v=9.0.0",
  "./modules/table.js?v=9.0.0",
  "./modules/diagram-data.js?v=9.0.0",
  "./modules/designer.js?v=9.0.0",
  "./modules/practice72.js?v=9.0.0",
  "./modules/coach.js?v=9.0.0",
  "./modules/health.js?v=9.0.0",
  "./modules/app-core.js?v=9.0.0",
  "./modules/version.js?v=9.0.0",
  "./interface.css?v=9.0.0",
  "./modules/interface.js?v=9.0.0",
  "./modules/experience.js?v=9.0.0",
  "./modules/comeback.js?v=9.0.0",
  "./modules/smart-plan.js?v=9.0.0",
  "./modules/forecast.js?v=9.0.0",
  "./modules/history.js?v=9.0.0",
  "./modules/backup.js?v=9.0.0",
  "./modules/performance.js?v=9.0.0",
  "./modules/store.js?v=9.0.0",
  "./modules/utils.js?v=9.0.0",
  "./modules/settings.js?v=9.0.0",
  "./modules/analytics.js?v=9.0.0",
  "./modules/bayesian.js?v=9.0.0",
  "./modules/session.js?v=9.0.0",
  "./modules/pressure.js?v=9.0.0",
  "./modules/recommendations.js?v=9.0.0",
  "./modules/render.js?v=9.0.0",
  "./modules/inference.js?v=9.0.0",
  "./manifest.json?v=8.1.0",
  "./routine-packs/curated-snooker-routine-pack-v1.json?v=9.0.0",
  "./routine-packs/nolan-benchmark-pack-v1.json?v=9.0.0",
  "./modules/scoring82.css?v=9.0.0",
  "./modules/scoring82.js?v=9.0.0",
  "./rack84-192.png",
  "./rack84-512.png",
  "./icon.svg?v=9.0.0"
];


const assets = ASSETS.map(path => new URL(path, self.registration.scope));
async function fetchAsset(url) {
  const response = await fetch(url, {cache:"no-store"});
  const type = response.headers.get("content-type") || "";
  const expected = url.pathname.endsWith(".json") ? /json/i :
    url.pathname.endsWith(".js") ? /javascript/i :
    url.pathname.endsWith(".css") ? /text\/css/i :
    url.pathname.endsWith(".png") ? /image\/png/i : url.pathname.endsWith(".svg") ? /image\/svg/i : /text\/html/i;
  if (response.status !== 200 || !expected.test(type)) throw Error("Invalid app asset " + url.pathname);
  return response;
}
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const required = assets.filter(url => !url.pathname.includes("/routine-packs/"));
    await Promise.all(required.map(async url => cache.put(url, await fetchAsset(url))));
    await Promise.allSettled(assets.filter(url => !required.includes(url)).map(async url =>
      cache.put(url, await fetchAsset(url))));
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  if (url.pathname.endsWith("/sw-version.json")) {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      const required=assets.filter(u=>!u.pathname.includes("/routine-packs/"));
      const hits=await Promise.all(required.map(u=>cache.match(u)));
      return Response.json({version:CACHE_VERSION,cache:CACHE_NAME,complete:hits.every(Boolean),files:required.length});
    })());
    return;
  }
  const asset = url.pathname === new URL(self.registration.scope).pathname ? assets[0] :
    assets.find(item => item.pathname === url.pathname);
  if (!asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Chrome checks the original manifest URL even when the app shell is cached.
    if(url.pathname.endsWith("/manifest.json")){
      try{const response=await fetchAsset(asset);await cache.put(asset,response.clone());return response}catch{}
    }
    const hit = await cache.match(asset);
    if (hit) return hit;
    const response = await fetchAsset(asset);
    await cache.put(asset, response.clone());
    return response;
  })());
});
