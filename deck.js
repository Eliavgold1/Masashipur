'use strict';
let activeScreen='deck';
let deckMarkup='',deckSceneKey='',bossLabelMarkup='',guideMarkup='';
const crewMember=id=>CREW.find(c=>c.id===id)||CREW[0];
const crewName=c=>c.id==='legacy'?(S.cfg.mate||c.name):c.name;
const crewImage=c=>c.id==='legacy'?'assets/img/mate.webp':`assets/crew/${c.id}.webp`;
function newCrew(){return {selected:'legacy',unlocked:{legacy:true},recruited:{legacy:true},friendship:{},bondDays:{},events:[]}}
function normalizeCrew(raw){
  const c=newCrew();if(!raw||typeof raw!=='object')return c;
  for(const m of CREW){if(raw.unlocked?.[m.id]||raw.recruited?.[m.id])c.unlocked[m.id]=true;if(raw.recruited?.[m.id])c.recruited[m.id]=true;c.friendship[m.id]=bounded(raw.friendship?.[m.id],15000)}
  for(const [k,v] of Object.entries(raw.bondDays||{}))if(isDate(k)&&CREW.some(m=>m.id===v))c.bondDays[k]=v;
  if(c.recruited[raw.selected])c.selected=raw.selected;
  c.events=(Array.isArray(raw.events)?raw.events:[]).filter(e=>e&&CREW.some(m=>m.id===e.id)&&isDate(e.date)).slice(-100).map(e=>({id:e.id,date:e.date}));return c;
}
function crewAchievements(){
  const c={closed:0,workout:0,protein:0,water:0,arabic:0,studio:0,familyKids:0,goal:0},today=keyOf(new Date());
  for(const [k,d] of Object.entries(DD)){if(k>today)continue;const g=goals(d);if(d.closed)c.closed++;if(g.p)c.protein++;if(g.w)c.water++;
    for(const b of blocksFor(parse(k)))if(d.done[b.id]){if(b.id==='family')c.familyKids++;else if(c[b.id]!=null)c[b.id]++}
    c.familyKids+=d.acts.filter(a=>a.status==='done').length;
  }
  for(const [k,n] of Object.entries(ledger().cnt))if(k<=today)c.goal+=n;
  return c;
}
function syncCrew(){S.crew||=newCrew();const counts=crewAchievements();let changed=false;
  for(const c of CREW)if(!S.crew.unlocked[c.id]&&(counts[c.category]||0)>=c.target){S.crew.unlocked[c.id]=true;changed=true}
  if(changed)save();return counts;
}
function creditFriendship(k){
  if(k!==keyOf(new Date())||S.crew.bondDays[k]||dayXP(k)<=0)return;
  const id=S.crew.selected;S.crew.bondDays[k]=id;S.crew.friendship[id]=(S.crew.friendship[id]||0)+1;
}
function recruit(id){const c=CREW.find(c=>c.id===id);syncCrew();if(!c||!S.crew.unlocked[id]||S.crew.recruited[id])return false;
  S.crew.recruited[id]=true;S.crew.selected=id;S.crew.events.push({id,date:keyOf(new Date())});save();return true;
}
function switchMate(id){if(!CREW.some(c=>c.id===id)||!S.crew.recruited[id])return false;S.crew.selected=id;save();return true}
function screenRoute(id,focus=true,panel){
  const screen=document.getElementById('screen-'+id);
  if(!screen?.matches('[data-screen]'))return;
  if(activeScreen!==id)clearVoyageReaction();
  if(id!=='deck')closeStation(false);
  activeScreen=id;document.body.dataset.activeScreen=id;for(const el of document.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==id;
  for(const b of document.querySelectorAll('.bottom-nav [data-act=screen]')){if(b.dataset.v===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
  const choices=[...screen.querySelectorAll('[data-act=screenpanel]')];
  const selected=choices.find(choice=>choice.dataset.v===panel)||
    choices.find(choice=>choice.getAttribute('aria-pressed')==='true');
  if(selected)selectScreenPanel(selected);
  syncDeckSceneRotation();
  syncScreenVideo();
  if(focus){window.scrollTo({top:0,behavior:'instant'});$('#appMain').focus({preventScroll:true})}
}

function selectScreenPanel(button){
  const screen=button.closest('[data-screen]');
  for(const choice of screen.querySelectorAll('[data-act=screenpanel]')){
    const selected=choice===button;
    choice.setAttribute('aria-pressed',String(selected));
    document.getElementById(choice.getAttribute('aria-controls')).hidden=!selected;
  }
  if(button.dataset.v==='weekly')requestAnimationFrame(drawMap);
}

function syncScreenVideo(){
  for(const video of document.querySelectorAll('video:not([data-scene-motion])')){
    if(RM||video.closest('[hidden]'))video.pause();
    else if(video.paused)video.play().catch(()=>{});
  }
}
function nextAvailableQuest(){const dt=new Date(),k=keyOf(dt),d=DD[k];return blocksFor(dt).find(b=>!d?.done[b.id]&&lockAt(b,k)==null)||null}
const DECK_METRICS={
  workout:'אימונים',protein:'חלבון',water:'מים',arabic:'ערבית',
  studio:'סטודיו',family:'משפחה',kids:'ילדים',goal:'צעדים'
};

const DECK_WEEKLY_STOPS=[
  {goal:25,name:'נמל המוצא',art:'island-sun'},
  {goal:50,name:'אי השונית',art:'island-fri'},
  {goal:75,name:'מפרץ הזהב',art:'icon-gold'},
  {goal:100,name:'מצודת הים',art:'island-wed'}
];

const CAPTAIN_ASSETS='assets/captain/';
const captainStill=name=>CAPTAIN_ASSETS+'webp/'+name+'.webp';
const CAPTAIN_SPRITE=captainStill('front');
const CAPTAIN_CLIPS={
  idle:['idle-neutral',1340],breathing:['rest',1740],walking:['walk-left',800],
  attack:['attack',640],defense:['defense',655],victory:['victory',930],
  'level-up':['level-up',1055],'quest-complete':['quest-complete',810],
  'crew-interaction':['crew',880],reading:['reading',920],thinking:['map',1050]
};
const captainPlayback=new WeakMap();

function stopCaptainMotion(portrait){
  const playback=captainPlayback.get(portrait);
  if(!playback)return;
  clearTimeout(playback.timer);
  captainPlayback.delete(portrait);
  if(portrait.getAttribute('src')!==playback.base)portrait.src=playback.base;
  delete portrait.dataset.captainMotion;
}

function playCaptainMotion(name,portrait=$('.deck-captain')){
  if(!portrait?.isConnected||document.hidden||!Object.hasOwn(CAPTAIN_CLIPS,name))return;
  stopCaptainMotion(portrait);
  const [still,duration]=CAPTAIN_CLIPS[name];
  const playback={base:portrait.getAttribute('src')};
  captainPlayback.set(portrait,playback);
  const reduced=sceneMotion.matches;
  const asset=reduced?captainStill(still):CAPTAIN_ASSETS+'motion/'+name+'.webp';
  const sprite=new Image();
  sprite.src=asset;
  sprite.decode().then(()=>{
    if(captainPlayback.get(portrait)!==playback||portrait.getAttribute('src')!==playback.base||!portrait.isConnected)return;
    if(document.hidden||(!reduced&&sceneMotion.matches)){stopCaptainMotion(portrait);return}
    portrait.dataset.captainMotion=reduced?'still-'+name:name;
    portrait.src=asset;
    playback.timer=setTimeout(()=>stopCaptainMotion(portrait),duration);
  }).catch(()=>{
    if(captainPlayback.get(portrait)===playback)stopCaptainMotion(portrait);
  });
}

const DECK_SCENES=[
  {id:'storm',name:'סערה כפולה'},
  {id:'dusk',name:'סערת שקיעה',battle:true},
  {id:'waves',name:'גלי הסערה',battle:true},
  {id:'moon',name:'מארב לאור הירח',battle:true,pose:'storm'}
];
// Normalized hit positions are tied to the artwork, before the mobile crop.
const DUEL_HIT_POINTS={
  legacy:[[.29,.52,.69,.60],[.41,.42,.70,.53],[.45,.61,.20,.50]],
  luffy:[[.32,.49,.71,.57],[.29,.42,.69,.55],[.21,.52,.72,.67]],
  zoro:[[.57,.53,.25,.47],[.29,.37,.70,.49],[.60,.53,.28,.48]],
  nami:[[.69,.47,.31,.46],[.30,.37,.67,.48],[.25,.52,.61,.46]],
  sanji:[[.31,.52,.48,.41],[.35,.37,.76,.55],[.23,.52,.50,.38]],
  chopper:[[.36,.45,.72,.63],[.31,.42,.69,.63],[.46,.58,.65,.61]],
  usopp:[[.56,.47,.18,.44],[.29,.39,.59,.52],[.42,.59,.30,.43]],
  robin:[[.57,.45,.26,.40],[.53,.43,.28,.43],[.55,.59,.30,.47]],
  vivi:[[.34,.43,.76,.46],[.30,.40,.66,.45],[.46,.44,.36,.59]]
};
const SCENE_DURATION=12000;
const sceneMotion=matchMedia('(prefers-reduced-motion: reduce)');
const compactDeck=matchMedia('(max-width:760px)');
let deckScene=0;
let deckScenePaused=false;
let deckScenePreview=false;
let deckSceneTimer;
let deckSceneVisible=true;
const finishedDeckClips=new Set();
const deckMotionObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
  if(entry.target!==$('.captains-deck')||deckSceneVisible===entry.isIntersecting)return;
  deckSceneVisible=entry.isIntersecting;
  syncDeckSceneRotation();
}):null;

function scenePortrait(id,scene=deckScene){
  const shot=DECK_SCENES[scene];
  const pose=shot.pose||shot.id;
  if(id==='captain')return captainStill(DD[keyOf(new Date())]?.rest?'rest':pose);
  return `assets/cinematic/${id}-${pose}.webp`;
}

function changeScenePortrait(actor,portrait){
  const current=actor.getAttribute('src');
  if(current===portrait)return;
  const parent=actor.parentElement;
  parent.querySelector('.deck-pose-fade')?.remove();
  if(!sceneMotion.matches&&deckSceneVisible&&actor.complete&&actor.naturalWidth){
    const outgoing=document.createElement('div');
    outgoing.className='deck-pose-fade';
    outgoing.setAttribute('aria-hidden','true');
    outgoing.style.backgroundImage=`url("${current}")`;
    actor.before(outgoing);
    actor.src=portrait;
    actor.decode().catch(()=>{}).then(()=>outgoing.classList.add('is-leaving'));
    outgoing.addEventListener('transitionend',()=>outgoing.remove(),{once:true});
    setTimeout(()=>outgoing.remove(),1500);
  }else actor.src=portrait;
}

function deckSceneControls(){
  return `<div class="deck-scene-controls" role="group" aria-label="זווית הסצנה">
    <span id="deckSceneName" class="sr-only" aria-live="off">${DECK_SCENES[0].name}</span>
    <span class="scene-compass" aria-hidden="true"></span>
    <div class="deck-scene-buttons">
      ${DECK_SCENES.map((scene,index)=>`<button type="button" class="scene-choice" data-act="scenechoice" data-v="${index}" aria-label="${scene.name}" aria-pressed="${index===0}"><span></span></button>`).join('')}
    </div>
    <button type="button" class="scene-play" data-act="sceneplay" aria-label="עצירת החלפת הסצנות">
      <span aria-hidden="true"></span>
    </button>
  </div>`;
}

function showDeckScene(){
  const hero=$('.captains-deck');
  if(!hero)return;
  const scene=DECK_SCENES[deckScene];
  hero.dataset.scene=scene.id;
  hero.querySelector('#deckSceneName').textContent=scene.name;
  const backdrop=hero.querySelector('[data-backdrop='+scene.id+']');
  if(!backdrop.hasAttribute('src'))backdrop.src=backdrop.dataset.src;
  updateDeckDuel(hero,scene);
  const tableau=hero.querySelector('.scene-tableau');
  if(scene.id==='storm'&&tableau&&!tableau.hasAttribute('src')){
    tableau.addEventListener('load',()=>tableau.setAttribute('data-ready',''),{once:true});
    tableau.src=tableau.dataset.src;
  }
  for(const actor of hero.querySelectorAll('[data-portraits]')){
    if(actor.dataset.portraits==='captain')stopCaptainMotion(actor);
    changeScenePortrait(actor,scenePortrait(actor.dataset.portraits));
  }
  for(const button of hero.querySelectorAll('.scene-choice')){
    button.setAttribute('aria-pressed',String(Number(button.dataset.v)===deckScene));
  }
  const play=hero.querySelector('.scene-play');
  play.hidden=sceneMotion.matches;
  play.setAttribute('aria-label',deckScenePaused?'הפעלת החלפת הסצנות':'עצירת החלפת הסצנות');
  play.dataset.paused=String(deckScenePaused);
  syncSceneVideo();
}

function updateDeckDuel(hero,scene){
  const point=DUEL_HIT_POINTS[hero.dataset.duelCrew]?.[deckScene-1];
  const art=hero.querySelector('.deck-duel [data-shot='+scene.id+']');
  const show=()=>{
    if(hero.dataset.scene===scene.id)hero.toggleAttribute('data-duel-ready',!!art.naturalWidth);
  };
  if(!point||!art){hero.removeAttribute('data-duel-ready');return;}
  const [capX,capY,mateX,mateY]=point;
  for(const [name,value] of Object.entries({capX,capY,mateX,mateY})){
    hero.style.setProperty('--duel-'+name,String(value));
  }
  if(!art.hasAttribute('src')){
    art.addEventListener('load',show,{once:true});
    art.src=art.dataset.src;
  }
  show();
}

function syncSceneVideo(){
  const canAnimate=!sceneMotion.matches&&!document.hidden&&deckSceneVisible&&activeScreen==='deck'&&!activeStation;
  const motionAllowed=canAnimate&&!deckScenePaused;
  const hero=$('.captains-deck');
  hero?.toggleAttribute('data-motion-active',motionAllowed);
  hero?.toggleAttribute('data-battle-motion',canAnimate&&(motionAllowed||deckScenePreview));
  for(const video of document.querySelectorAll('[data-scene-motion]')){
    const {motionScene,motionOnce,failed}=video.dataset;
    const sprite=video.classList.contains('deck-sprite-video');
    const due=motionOnce?!finishedDeckClips.has(motionOnce):motionScene===DECK_SCENES[deckScene].id;
    // The short loop footage uses tighter crops than the matched mobile portraits.
    const fitsScene=!compactDeck.matches||!sprite||motionOnce;
    if(motionAllowed&&due&&fitsScene&&failed===undefined){
      video.play().catch(()=>{});
    }else{
      video.pause();
      if(sprite)delete video.dataset.ready;
    }
  }
}

function hasVideoTransparency(video){
  try{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=12;
    const context=canvas.getContext('2d');
    context.drawImage(video,0,0,12,12);
    const {data}=context.getImageData(0,0,12,12);
    return data.some((value,index)=>index%4===3&&value<60);
  }catch{
    return false;
  }
}

function watchDeckVideo(video){
  const sprite=video.classList.contains('deck-sprite-video');
  const fail=()=>{
    video.dataset.failed='';
    delete video.dataset.ready;
    video.pause();
  };
  video.addEventListener('playing',()=>{
    if(video.paused)return;
    if(sprite&&video.dataset.alpha===undefined){
      if(!hasVideoTransparency(video)){fail();return}
      video.dataset.alpha='';
    }
    video.dataset.ready='';
  });
  video.addEventListener('error',fail);
  video.addEventListener('ended',()=>{
    if(video.dataset.motionOnce)finishedDeckClips.add(video.dataset.motionOnce);
    delete video.dataset.ready;
  });
}

function deckSpriteVideo(name,once){
  return `<video class="deck-sprite-video" data-scene-motion
    ${once?`data-motion-once="${once}:${name}"`:'data-motion-scene="dusk" loop'}
    src="assets/cinematic/motion-${name}.webm" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`;
}

function syncDeckSceneRotation(){
  clearInterval(deckSceneTimer);
  syncSceneVideo();
  if(deckScenePaused||sceneMotion.matches||document.hidden||!deckSceneVisible||activeScreen!=='deck'||activeStation)return;
  deckSceneTimer=setInterval(()=>{
    deckScene=(deckScene+1)%DECK_SCENES.length;
    showDeckScene();
  },SCENE_DURATION);
}

function chooseDeckScene(value){
  const index=Number(value);
  if(!Number.isInteger(index)||!DECK_SCENES[index])return;
  deckScene=index;
  deckScenePaused=true;
  deckScenePreview=true;
  showDeckScene();
  syncDeckSceneRotation();
}

function toggleDeckSceneRotation(){
  if(sceneMotion.matches)return;
  deckScenePaused=!deckScenePaused;
  deckScenePreview=false;
  showDeckScene();
  syncDeckSceneRotation();
}

function renderDeck(){
  const deck=$('#captainsDeck');
  if(!deck)return;
  const now=new Date();
  const today=keyOf(now);
  const week=weekStart(now);
  const stats=weekStats(week);
  const mate=crewMember(S.crew.selected);
  const next=nextAvailableQuest();
  const locked=blocksFor(now).find(b=>!DD[today]?.done[b.id]&&lockAt(b,today)!=null);
  const hull=weekHull(week);
  $('#hudHull').textContent=hull+'%';
  const boss=bossFor(week),weekKey=keyOf(week);
  const sceneKey=JSON.stringify([mate.id,crewName(mate),boss.id,stats.beaten,weekKey,S.eq.hull,!!DD[today]?.rest]);
  const label=deckBossStatus(boss,stats,hull);
  if(sceneKey!==deckSceneKey){
    const hero=deck.querySelector('.captains-deck');
    const art=deckHero(mate,boss,stats,hull,weekKey);
    if(hero){deckMotionObserver?.unobserve(hero);hero.outerHTML=art;}
    else deck.insertAdjacentHTML('afterbegin',art);
    deckMotionObserver?.observe(deck.querySelector('.captains-deck'));
    deckSceneKey=sceneKey;
    bossLabelMarkup=label;
    for(const video of deck.querySelectorAll('[data-scene-motion]'))watchDeckVideo(video);
    showDeckScene();
  }else if(label!==bossLabelMarkup){
    deck.querySelector('.deck-boss-label').outerHTML=bossLabelMarkup=label;
  }
  const markup=deckMission(next,locked,today)+deckWeekly(week,stats);
  if(markup!==deckMarkup){
    let consolePanel=deck.querySelector('.deck-console');
    if(!consolePanel){
      consolePanel=document.createElement('div');
      consolePanel.className='deck-console';
      deck.append(consolePanel);
    }
    const active=document.activeElement;
    const focused=consolePanel.contains(active);
    const action=active?.dataset.act, value=active?.dataset.v;
    const goalsOpen=consolePanel.querySelector('.weekly-goals')?.open;
    const goalsFocused=active?.id==='deckWeeklyGoals';
    consolePanel.innerHTML=deckMarkup=markup;
    consolePanel.querySelector('.weekly-goals').open=!!goalsOpen;
    if(focused){
      const equivalent=goalsFocused?consolePanel.querySelector('#deckWeeklyGoals'):
        [...consolePanel.querySelectorAll('button')].find(b=>b.dataset.act===action&&b.dataset.v===value);
      (equivalent||consolePanel.querySelector('.next-quest button'))?.focus({preventScroll:true});
    }
  }
  renderDeckGuide(mate);
}

function deckTap(kind,name){
  return `<button type="button" class="deck-tap" data-act="decktap" data-v="${kind}"
    aria-label="${esc(kind==='mate'?'תחום ההתמחות של '+name:kind==='boss'?'קרב מול '+name:'יומן הקפטן')}"><span aria-hidden="true"></span></button>`;
}

function playDeckTap(button){
  button.classList.remove('deck-tap-active');
  void button.offsetWidth;
  button.classList.add('deck-tap-active');
  clearTimeout(button.deckTapTimer);
  button.deckTapTimer=setTimeout(()=>button.classList.remove('deck-tap-active'),650);
}

function deckHero(mate,boss,stats,hull,weekKey){
  const ship=HULLIMG[S.eq.hull]||'ship-drift';
  const duel=boss.id==='kraken'&&!stats.beaten&&!DD[keyOf(new Date())]?.rest&&DUEL_HIT_POINTS[mate.id];
  const cinematic=duel&&mate.id==='legacy';
  return `<section class="captains-deck" data-scene="storm" ${duel?`data-duel-crew="${mate.id}"`:''} aria-labelledby="deckTitle">
    <div class="deck-scene-image">
    <div class="deck-scene-art" aria-hidden="true">
      ${DECK_SCENES.map(scene=>`<img class="scene-backdrop" data-backdrop="${scene.id}" ${scene.id===DECK_SCENES[deckScene].id?'src':'data-src'}="assets/cinematic/${scene.battle?'battle':'sea'}-${scene.id}.webp" alt="">`).join('')}
      ${cinematic?'<img class="scene-backdrop scene-tableau" data-src="assets/cinematic/storm-compass.webp" alt="">':
        '<video class="scene-backdrop scene-video" data-scene-motion data-motion-scene="storm" src="assets/cinematic/sea-storm.mp4" muted loop playsinline preload="none" tabindex="-1"></video>'}
    </div>
    ${duel?`<div class="deck-duel" aria-hidden="true">${DECK_SCENES.filter(scene=>scene.battle).map(scene=>
      `<img data-shot="${scene.id}" data-src="assets/cinematic/duels/${mate.id}-${scene.id}.webp" alt="" decoding="async">`
    ).join('')}</div>`:''}
    <div class="deck-scene-heading">
      <h1 id="deckTitle" class="deck-heading">סיפון הקפטן</h1>
      <nav class="deck-shortcuts" aria-label="חדרי הסיפון">
        <button type="button" class="scene-prop" data-act="station" data-v="world" aria-label="מפת העולם"><span class="shortcut-art"><img src="assets/img/${ship}.webp" alt=""></span><span>מפת העולם</span></button>
        <button type="button" class="scene-prop" data-act="station" data-v="academy" aria-label="האקדמיה של רובין"><span class="shortcut-art"><img src="assets/crew/robin.webp" alt=""></span><span>האקדמיה</span></button>
        <button type="button" class="scene-prop" data-act="station" data-v="inspiration" aria-label="מסע ההשראה"><span class="shortcut-art"><img src="assets/img/icon-quote.webp" alt=""></span><span>השראה</span></button>
      </nav>
    </div>
    ${deckBoss(boss,stats,weekKey)}
    <div class="deck-figures">
      <div class="deck-actor deck-actor-mate" data-crew="${mate.id}">
        <img class="first-mate" data-mate="${mate.id}" data-portraits="${mate.id}"
          src="${scenePortrait(mate.id)}" alt="${esc(crewName(mate))}, הקצין הראשון">
        ${mate.id==='luffy'?deckSpriteVideo(stats.beaten?'luffy-victory':'luffy',stats.beaten?weekKey:null):''}
        ${deckTap('mate',crewName(mate))}
      </div>
      <div class="deck-actor deck-actor-captain">
        <img class="deck-captain" data-portraits="captain" src="${scenePortrait('captain')}" alt="הקפטן שלך">
        ${deckTap('captain','הקפטן')}
      </div>
    </div>
    <div class="deck-battle-effects" aria-hidden="true"></div>
    ${DECK_SCENES.map(scene=>`<div class="deck-duel-effects" data-fx="${scene.id}" aria-hidden="true"><i></i><b></b></div>`).join('')}
    ${deckSceneControls()}
    </div>
    <div class="deck-scene-footer">
      ${deckBossStatus(boss,stats,hull)}
    </div>
  </section>`;
}

function deckBoss(boss,stats,weekKey){
  const portrait=stats.beaten?`assets/img/boss-${boss.id}-defeated.webp`:scenePortrait(boss.id);
  return `<div class="deck-boss${stats.beaten?' defeated':''}">
    <div class="deck-boss-art">
      <img src="${portrait}" ${stats.beaten?'':`data-portraits="${boss.id}"`} alt="">
      ${!stats.beaten?deckSpriteVideo(boss.id):boss.id==='kraken'?deckSpriteVideo('kraken-defeat',weekKey):''}
      ${deckTap('boss',boss.name)}
    </div>
  </div>`;
}

function deckBossStatus(boss,stats,hull){
  const hp=Number((100-Math.min(stats.frac,1)*100).toFixed(1));
  const reward=bossReward(hull);
  return `<section class="deck-boss-label" aria-labelledby="deckBossName">
      <div class="deck-boss-brief">
        <div>
          <p>${stats.beaten?'הובס השבוע':'הבוס השבועי'}</p>
          <h2 id="deckBossName">${esc(boss.name)}</h2>
        </div>
        <small class="deck-boss-reward"><bdi dir="ltr">+${reward[0]} XP</bdi><span>${reward[1]} זהב</span></small>
      </div>
      <div class="deck-boss-hp">
        <bdi dir="ltr">${hp}/100 HP</bdi>
        <progress max="100" value="${hp}" aria-label="נקודות החיים שנותרו לבוס"></progress>
      </div>
      <button type="button" class="deck-boss-link" data-act="station" data-v="battle">לזירת הקרב</button>
    </section>`;
}

function deckMission(next,locked,today){
  const mission=next||locked;
  const title=mission?esc(mission.title):'המשימות הזמינות הושלמו';
  const info=next?`<bdi dir="ltr">${hm(next.t0)}–${hm(next.t1)}</bdi> · <bdi dir="ltr">+${next.xp} XP</bdi>`
    :locked?`נפתחת ב־<bdi dir="ltr">${hm(lockAt(locked,today))}</bdi>`:'אפשר לסכם את היום ביומן הקפטן.';
  const action=next?`<button class="deck-action" data-act="deckdone" data-id="${next.id}">${next.alt?'בחירת אימון':'השלמת משימה'}</button>`
    :locked?'<button class="deck-action" data-act="screen" data-v="tasks">למשימות היום</button>'
      :'<button class="deck-action" data-act="station" data-v="journal">ליומן הקפטן</button>';
  return `<section class="next-quest" aria-labelledby="nextQuest">
    <div class="next-quest-icon"><img src="assets/img/icon-${mission?.id||'quote'}.webp" alt=""></div>
    <div>
      <p>${mission?'המשימה הבאה':'המשך המסע היום'}</p>
      <h2 id="nextQuest">${title}</h2>
      <small>${info}</small>
    </div>
    <div class="voyage-mission-actions">
      ${action}
      ${['arabic','quote'].includes(mission?.id)?voyageJumpButton(mission.id):''}
    </div>
  </section>`;
}

function deckWeekly(week,stats){
  const percent=stats.beaten?100:Math.floor(stats.frac*100);
  const passed=DECK_WEEKLY_STOPS.filter(stop=>percent>=stop.goal).length;
  return `<section class="weekly-panel" aria-labelledby="weeklyTitle">
    <div class="weekly-heading">
      <h2 id="weeklyTitle">התקדמות שבועית</h2>
      <bdi class="weekly-date-range" dir="ltr">${dm(week)}–${dm(addDays(week,6))}</bdi>
    </div>
    <div class="weekly-route-summary">
      <span>${passed} מתוך ${DECK_WEEKLY_STOPS.length} תחנות הושלמו</span>
      <bdi dir="ltr">${percent}%</bdi>
    </div>
    <progress class="weekly-route-progress" max="100" value="${percent}" aria-label="התקדמות שבועית במסלול"></progress>
    <ol class="weekly-route" style="--route-progress:${percent}%">${DECK_WEEKLY_STOPS.map((stop,index)=>{
      const state=index<passed?'passed':index===passed?'active':'locked';
      const label=state==='passed'?'הושלם':state==='active'?'בתהליך':'נעול';
      return `<li data-stage="${state}" ${state==='active'?'aria-current="step"':''}>
        <span class="weekly-route-token">
          <img src="assets/img/${stop.art}.webp" alt="">
          ${state==='passed'?'<span class="weekly-route-check" aria-hidden="true">✓</span>':
            state==='locked'?'<span class="weekly-route-lock" aria-hidden="true"></span>':''}
        </span>
        <strong>${stop.name}</strong>
        <small>${label} · ${stop.goal}%</small>
      </li>`;
    }).join('')}</ol>
    <details class="weekly-goals">
      <summary id="deckWeeklyGoals">יעדים שבועיים</summary>
      <ul class="weekly-categories">${MS.map(({id,label,t})=>{
        const name=DECK_METRICS[id];
        const count=stats.c[id];
        return `<li class="weekly-stat" data-done="${count>=t}">
          <div class="weekly-icon"><img src="assets/deck/weekly-${id}.webp" alt=""></div>
          <b>${name}</b>
          <bdi dir="ltr">${count}/${t}</bdi>
          <progress max="${t}" value="${Math.min(t,count)}" aria-label="${esc(label)}"></progress>
        </li>`;
      }).join('')}</ul>
      <div class="study-actions">
        <button class="deck-action deck-action-soft" data-act="v3jump" data-v="voyageBattleTitle">שלבי הקרב</button>
        <button class="deck-action deck-action-soft" data-act="screen" data-v="voyages" data-panel="weekly">מפת המסע השבועית</button>
      </div>
    </details>
  </section>`;
}

function renderDeckGuide(mate){
  const guide=$('#deckGuide');
  const name=esc(crewName(mate));
  $('#guideSummary').textContent=`הקצין הראשון · ${crewName(mate)}`;
  const markup=`<p class="eyebrow">${esc(mate.role)} · ${S.crew.friendship[mate.id]||0} ימי חברות</p>
    <h2>${name} לצידך</h2><p>${esc(mate.line)}</p>
    <div class="row-btns">
      <button class="btn soft small" data-act="guide">${mate.ability}</button>
      <button class="btn soft small" data-act="screen" data-v="shipyard" data-panel="crew">החלפת קצין</button>
      <button class="btn sea small" data-act="crewAI" ${busy.crew?'disabled':''}>${busy.crew?'מכין עצה…':'עצה אישית עם Gemini'}</button>
    </div>
    <p class="hint">בקשה זו משתפת רק שם דמות ומספרי התקדמות שבועיים, ללא יומן אישי.</p>
    <div class="ai-answer" role="status">${esc(msgs.crew?.t||'')}</div>`;
  if(markup!==guideMarkup)guide.innerHTML=guideMarkup=markup;
}
function renderCrew(counts=syncCrew()){$('#crewRoster').innerHTML=`<div class="hd"><div><h2>הצוות שלך</h2><p class="sub">מגייסים בעזרת הישגים אמיתיים. קצין ראשון אחד בכל פעם; ההחלפה חופשית.</p></div></div><p class="hint">יום עם התקדמות מוסיף יום חברות אחד לקצין שנבחר. החלפת קצין וביטול פעולה לא מכפילים חברות. יכולות הצוות הן קיצורי דרך והכוונה; הן לא משנות XP או בריאות.</p><div class="crew-grid">${CREW.map(c=>{const unlocked=S.crew.unlocked[c.id],recruited=S.crew.recruited[c.id],selected=S.crew.selected===c.id,n=counts[c.category]||0;return `<article class="crew-card${selected?' selected':''}${unlocked?'':' locked'}"><img loading="lazy" src="${crewImage(c)}" alt="${esc(crewName(c))}"><h3>${esc(crewName(c))}</h3><p>${c.role}</p><p>${c.ability}</p><p class="requirement">${c.requirement}${!unlocked?` · ${n}/${c.target}`:''}</p>${!unlocked?`<progress value="${Math.min(n,c.target)}" max="${c.target}" aria-label="התקדמות לגיוס ${esc(c.name)}"></progress>`:''}<p>${S.crew.friendship[c.id]||0} ימי חברות</p>${selected?'<button class="btn soft" disabled>הקצין הראשון שלך</button>':recruited?`<button class="btn sea" data-act="selectmate" data-v="${c.id}">בחירה ללא עלות</button>`:unlocked?`<button class="btn sea" data-act="recruit" data-v="${c.id}">גיוס לצוות</button>`:'<button class="btn soft" disabled>ההישג עוד בדרך</button>'}</article>`}).join('')}</div>${S.crew.events.length?`<details class="crew-history"><summary>יומן גיוסים (${S.crew.events.length})</summary><ul>${S.crew.events.slice().reverse().map(e=>`<li>${esc(crewName(crewMember(e.id)))} הצטרף לצוות · ${dm(parse(e.date))}</li>`).join('')}</ul></details>`:''}`}
function showRecruitment(id){const c=crewMember(id),el=$('#recruitEvent');el.innerHTML=`<img src="${crewImage(c)}" alt=""><h2 id="recruitTitle">${esc(c.name)} על הסיפון!</h2><p>${esc(c.line)}</p><p>${c.requirement} — ההישג שלך פתח מקום חדש בצוות.</p><button class="btn sea" data-act="closerecruit">מפליגים יחד</button>`;el.showModal();el.querySelector('button').focus()}
async function askCrew(){if(busy.crew)return;const epoch=aiEpoch;const member=crewMember(S.crew.selected),st=weekStats(weekStart(new Date()));busy.crew=true;msgs.crew=null;renderDeckGuide(member);
  try{const r=await gemini(`Write one brief supportive Hebrew suggestion in the friendly voice of ${member.name}, focused on ${member.role}. Weekly completed counts: ${JSON.stringify(st.c)}. Do not invent accomplishments, award points, recommend dieting or diagnose health. Suggest one optional small action. Return JSON {"advice":"one or two sentences"}.`,.6);msgs.crew={t:str(r?.advice,500)||member.line}}
  catch(e){if(e.name!=='AbortError')msgs.crew={t:e.message}}finally{if(epoch===aiEpoch){busy.crew=false;renderDeckGuide(crewMember(S.crew.selected))}}
}
