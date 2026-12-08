/* Keep REVISION aligned with the script and stylesheet URLs in index.html. */
const REVISION=50;
const VERSION='v'+REVISION+'-personal';
const CACHE='voyage-log-'+VERSION;
const CREW_ACTORS=['legacy','zoro','luffy','nami','sanji','chopper','usopp','robin','vivi'];
const BOSS_PHASE_ART=['snooze','kraken','doomscroll','later']
  .flatMap(boss=>['dusk','waves'].map(scene=>`assets/cinematic/${boss}-${scene}.webp`));
const SHELL=['game-feel.js','app.js','chars.js','crew.js','deck.js','deck.css','assets/cinematic/duel-effects.css','study-content.js','study.js','v3.js','v3.css','adventure.js','me.js','trivia.js','books.js','inspiration.js'];
const CORE=[
  './',
  'index.html',
  ...SHELL.map(path=>path+'?v='+REVISION),
  'assets/cinematic/sea-dusk.webp',
  ...BOSS_PHASE_ART,
  'assets/deck/boss-cutlass.webp',
  ...['map','book','bottle'].map(asset=>`assets/deck/destinations/${asset}.webp`),
  'assets/deck/treasure-hold.webp','assets/fonts/rubik-hebrew-700.woff2',
  ...CREW_ACTORS.flatMap(actor=>['dusk','waves','moon'].map(scene=>`assets/cinematic/duels/${actor}-${scene}.webp`)),
  ...CREW_ACTORS.map(actor=>`assets/reactions/${actor}.webp`),
  'assets/deck/weekly-workout.webp','assets/deck/weekly-protein.webp','assets/deck/weekly-water.webp',
  'assets/deck/weekly-arabic.webp','assets/deck/weekly-studio.webp','assets/deck/weekly-family.webp',
  'assets/deck/weekly-kids.webp','assets/deck/weekly-goal.webp',
  'assets/crew/luffy.webp','assets/crew/zoro.webp','assets/crew/nami.webp','assets/crew/sanji.webp','assets/crew/chopper.webp','assets/crew/usopp.webp','assets/crew/robin.webp','assets/crew/vivi.webp',
  'manifest.webmanifest?v='+REVISION,
  'assets/boss-doomscroll-poster.jpg',
  'assets/boss-doomscroll.mp4',
  'assets/boss-kraken-defeat-end.jpg',
  'assets/boss-kraken-defeat.mp4',
  'assets/boss-kraken-poster.jpg',
  'assets/boss-kraken.mp4',
  'assets/boss-later-poster.jpg',
  'assets/boss-later.mp4',
  'assets/boss-snooze-poster.jpg',
  'assets/boss-snooze.mp4',
  'assets/sea-loop.mp4',
  'assets/sea-poster.jpg',
  'assets/thumbnail.jpg',
  'assets/img/ability-iron-belly.webp',
  'assets/img/ability-second-wind.webp',
  'assets/img/ability-tailwind.webp',
  'assets/img/boss-doomscroll-defeated.webp',
  'assets/img/boss-doomscroll.webp',
  'assets/img/boss-kraken-defeated.webp',
  'assets/img/boss-kraken.webp',
  'assets/img/boss-later-defeated.webp',
  'assets/img/boss-later.webp',
  'assets/img/boss-snooze-defeated.webp',
  'assets/img/boss-snooze.webp',
  'assets/img/captain-bandana.webp',
  'assets/img/captain-bicorne.webp',
  'assets/img/captain-kelp.webp',
  'assets/img/captain-tricorn.webp',
  'assets/img/flag-compass.webp',
  'assets/img/flag-spoons.webp',
  'assets/img/harbor.webp',
  'assets/img/icon-arabic.webp',
  'assets/img/icon-family.webp',
  'assets/img/icon-food.webp',
  'assets/img/icon-gold.webp',
  'assets/img/icon-quote.webp',
  'assets/img/icon-streak.webp',
  'assets/img/icon-studio.webp',
  'assets/img/icon-water.webp',
  'assets/img/icon-work.webp',
  'assets/img/icon-workout.webp',
  'assets/img/icon-xp.webp',
  'assets/img/island-fri.webp',
  'assets/img/island-mon.webp',
  'assets/img/island-sat.webp',
  'assets/img/island-sun.webp',
  'assets/img/island-thu.webp',
  'assets/img/island-tue.webp',
  'assets/img/island-wed.webp',
  'assets/img/mate.webp',
  'assets/img/pet-crab.webp',
  'assets/img/pet-parrot.webp',
  'assets/img/scene-evening.webp',
  'assets/img/scene-morning.webp',
  ...['front','storm','dusk','waves','rest','face-neutral','face-joy','journal','map','compass','reading','crew','sword-ready','victory','level-up']
    .map(pose=>'assets/captain/webp/'+pose+'.webp'),
  'assets/img/ship-coral.webp',
  'assets/img/ship-drift.webp',
  'assets/img/ship-hull-midnight.webp',
  'assets/img/ship-midnight.webp',
  'assets/icons/apple-touch-icon-v43.png?v='+REVISION,
  'assets/icons/icon-192-v43.png?v='+REVISION,
  'assets/icons/icon-512-v43.png?v='+REVISION,
  'assets/icons/icon-maskable-512-v43.png?v='+REVISION
];
self.addEventListener('install',event=>{
  // A new version must fetch its own shell even if the old files have a fresh HTTP cache entry.
  const requests=CORE.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}));
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(requests)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('voyage-log-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const cached=request=>caches.open(CACHE).then(cache=>cache.match(request));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return; /* Gemini and fonts go straight to the network */
  if(req.headers.has('range'))return; /* let the browser stream video ranges itself */
  if(req.mode==='navigate'&&['','index.html'].includes(url.pathname.slice(new URL(self.registration.scope).pathname.length))){ /* network first for the page, so updates arrive; cache when offline */
    e.respondWith(fetch(req).then(r=>{if(r.ok&&r.type==='basic'){const c=r.clone();caches.open(CACHE).then(x=>x.put('./',c))}return r}).catch(()=>cached('./').then(r=>r||cached('index.html'))));
    return;
  }
  e.respondWith(cached(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok&&r.type==='basic'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r})));
});
