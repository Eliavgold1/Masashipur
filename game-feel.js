'use strict';

const BATTLE_PHASE_LINES=[
  'הצוות מחזיק במפרשים. בואו נמצא פתח בין הגלים.',
  'שריון הבוס נסדק. זה הרגע ללחוץ קדימה!',
  'החוליה האחרונה חוזרת לספינה. עוד דחיפה אחת!'
];
const GAME_AUDIO_KEY='voyage-game-muted';
const GAME_TONES={
  tap:[[420,0,.055]],complete:[[523,0,.09],[659,.07,.11],[784,.15,.15]],
  hit:[[165,0,.14]],team:[[130,0,.18],[261,.09,.14]],
  phase:[[392,0,.11],[523,.09,.11],[698,.18,.15]],
  answer:[[587,0,.09],[784,.07,.13]],retry:[[320,0,.105],[277,.07,.11]],
  word:[[740,0,.07],[988,.055,.13]],lesson:[[440,0,.11],[554,.08,.11],[659,.16,.13],[880,.26,.18]],
  level:[[523,0,.11],[659,.09,.11],[784,.18,.14],[1047,.29,.22]],
  treasure:[[523,0,.14],[659,.09,.14],[784,.18,.14],[1047,.27,.21]],
  victory:[[392,0,.13],[523,.10,.13],[659,.20,.13],[784,.30,.23]],
  water:[[850,0,.065],[510,.055,.125]],
  purchase:[[784,0,.075],[1047,.062,.095],[1568,.13,.145]],
  locked:[[294,0,.08],[220,.055,.10]]
};
let gameAudio,gameVolume,gameMuted=false;
try{gameMuted=localStorage.getItem(GAME_AUDIO_KEY)==='1'}catch{}
function syncGameSound(){
  for(const button of document.querySelectorAll('[data-act=gameaudio]')){
    button.setAttribute('aria-pressed',String(gameMuted));
    button.textContent=gameMuted?'סאונד מושתק':'השתקת סאונד';
  }
}
function toggleGameSound(){
  gameMuted=!gameMuted;
  try{localStorage.setItem(GAME_AUDIO_KEY,gameMuted?'1':'0')}catch{}
  if(gameVolume)gameVolume.gain.value=gameMuted?0:1;
  syncGameSound();
  if(!gameMuted)playGameSound('tap');
}
function playGameSound(cue){
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(gameMuted||!Engine||!GAME_TONES[cue])return;
  try{
    if(!gameAudio){
      gameAudio=new Engine();
      gameVolume=gameAudio.createGain();
      gameVolume.connect(gameAudio.destination);
    }
    if(gameAudio.state==='suspended')gameAudio.resume().catch(()=>{});
    const now=gameAudio.currentTime;
    for(const [frequency,delay,duration] of GAME_TONES[cue]){
      const oscillator=gameAudio.createOscillator(),gain=gameAudio.createGain(),start=now+delay;
      oscillator.type=cue==='hit'||cue==='team'?'triangle':'sine';
      oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(.001,start);
      gain.gain.exponentialRampToValueAtTime(cue==='tap'?.025:.055,start+.016);
      gain.gain.exponentialRampToValueAtTime(.001,start+duration);
      oscillator.connect(gain);
      gain.connect(gameVolume);
      oscillator.start(start);oscillator.stop(start+duration+.01);
    }
  }catch{}
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button:not(:disabled)');
  if(event.isTrusted&&button&&!['gameaudio','done','deckdone','v3teamstrike','v3treasure','water','shoplocked','crewdetails'].includes(button.dataset.act)){
    playGameSound('tap');
  }
},true);
document.addEventListener('DOMContentLoaded',syncGameSound,{once:true});

function waterFeedback(button,previous,next){
  playGameSound('water');
  if(!sceneMotion.matches)navigator.vibrate?.(12);
  const amount=next-previous,quantity=`<bdi dir="ltr">+${amount}</bdi> מ״ל`;
  const meter=$('#food [data-meter=water]');
  if(activeScreen==='kitchen')$('#food .nutrition-feedback').innerHTML=quantity+' נוספו';
  if(sceneMotion.matches)return;
  button?.animate([
    {transform:'scale(.93)'},{transform:'scale(1.06)',offset:.62},{transform:'scale(1)'}
  ],{duration:320,easing:'cubic-bezier(.2,.8,.3,1)'});
  if(activeScreen!=='kitchen'||!meter)return;
  meter.querySelector('.f').animate([
    {transform:'scaleX('+Math.min(previous/3000,1)+')'},
    {transform:'scaleX('+Math.min(next/3000,1)+')'}
  ],{duration:340,easing:'cubic-bezier(.2,.77,.28,1)'});
  const tag=document.createElement('span');
  tag.className='water-float';tag.setAttribute('aria-hidden','true');tag.innerHTML=quantity;
  meter.append(tag);
  tag.animate([{transform:'translateY(7px)',opacity:0},{opacity:1,offset:.18},
    {opacity:1,offset:.65},{transform:'translateY(-19px)',opacity:0}],
    {duration:770,easing:'ease-out'}).onfinish=()=>tag.remove();
  const glint=document.createElement('span');
  glint.className='water-glint';glint.setAttribute('aria-hidden','true');
  meter.querySelector('.mbar').append(glint);
  glint.animate([{transform:'translateX(150%)',opacity:0},{opacity:.8,offset:.3},
    {transform:'translateX(-340%)',opacity:0}],{duration:480,easing:'ease-out'})
    .onfinish=()=>glint.remove();
}

function showNutritionMilestones(first){
  const goals=first.filter(key=>key!=='water');
  if(activeScreen!=='kitchen'||!goals.length)return;
  const labels={calories:'קלוריות',protein:'חלבון'};
  $('#food .nutrition-feedback').textContent='בטווח היומי: '+goals.map(key=>labels[key]).join(' ו');
  if(sceneMotion.matches)return;
  for(const key of goals){
    const meter=$('#food [data-meter="'+key+'"] .mbar');
    meter?.animate([{transform:'scale(1)'},{transform:'scale(1.032,1.11)',offset:.48},{transform:'scale(1)'}],
      {duration:470,easing:'cubic-bezier(.18,.75,.3,1)'});
    if(meter)celebrationBurst(meter.closest('.mt'));
  }
}

function lockedFeedback(button){
  playGameSound('locked');
  if(!sceneMotion.matches)button.animate([
    {transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},
    {transform:'translateX(-2px)'},{transform:'translateX(0)'}
  ],{duration:240,easing:'ease-out'});
}

function battleHealth(hp,week){
  return `<div class="battle-health" data-health-week="${week}">
    <progress max="100" value="${hp}" aria-label="נקודות החיים שנותרו לבוס"></progress>
    <i aria-hidden="true" style="--hp:${hp/100}"></i>
  </div>`;
}

function battleVictory(week){
  const [xp,gold]=bossReward(weekHull(week));
  return `<div class="arena-victory" role="status"><img src="assets/img/icon-gold.webp" alt="" width="38" height="38">
    <div><strong>ניצחון! השלל עלה לסיפון</strong><span><bdi dir="ltr">+${xp} XP</bdi> · ${gold} זהב</span></div>
  </div>`;
}

let renderedBattle=null,lastBattleImpact=null,renderedImpact=null;
function resetBattleFeedback(){
  renderedBattle=lastBattleImpact=renderedImpact=null;
  if($('#combatNotice'))$('#combatNotice').hidden=true;
}
function animateBattleHealth(previous,hp,week){
  if(sceneMotion.matches||previous===hp)return;
  for(const fill of document.querySelectorAll('[data-health-week="'+week+'"] i')){
    if(!fill.getClientRects().length)continue;
    fill.animate([{transform:`scaleX(${previous/100})`},{transform:`scaleX(${hp/100})`}],
      {duration:430,easing:'cubic-bezier(.18,.74,.31,1)'});
  }
}
function syncBattleFeedback(impact){
  renderedImpact=null;
  const week=weekStart(new Date()),key=keyOf(week),{hp}=weekStats(week);
  const previous=renderedBattle;
  renderedBattle={key,hp};
  if(previous?.key!==key||previous.hp===hp)return;
  animateBattleHealth(previous.hp,hp,key);
  if(previous.hp<hp){lastBattleImpact=null;return}
  const damage=Math.round((previous.hp-hp)*10)/10;
  const phaseChange=battlePhaseFor(previous.hp)!==battlePhaseFor(hp);
  renderedImpact=lastBattleImpact={key,damage,phaseChange,won:hp===0,team:impact==='team',time:performance.now()};
  showBattleImpact(lastBattleImpact);
  playGameSound(hp===0?'victory':phaseChange?'phase':impact==='team'?'team':'hit');
  if(hp===0&&activeStation!=='battle')showVictoryNotice(week);
}
function replayBattleImpact(){
  if(!lastBattleImpact||performance.now()-lastBattleImpact.time>4500)return;
  showBattleImpact(lastBattleImpact);
}
function showBattleImpact(event){
  const arena=$('[data-arena-week="'+event.key+'"]');
  const inArena=activeStation==='battle'&&arena&&!arena.closest('[hidden]');
  const target=inArena?arena:activeStation?null:
    activeScreen==='deck'?$('.deck-scene-image'):activeScreen==='voyages'?$('#bossFig'):null;
  if(!target)return;
  const boss=inArena?target.querySelector('.encounter-boss'):
    target.querySelector('.bossvid img,.bossvid video');
  target.querySelector('.battle-damage')?.remove();
  const damage=document.createElement('bdi');
  damage.className='battle-damage';
  damage.dir='ltr';
  damage.textContent='−'+event.damage+' HP';
  target.append(damage);
  if(inArena){
    damage.setAttribute('role','status');
    if(event.won)celebrationBurst(target);
    if(event.won||event.team)playCaptainMotion(event.won?'victory':'attack',$('.encounter-captain'));
  }
  if(!sceneMotion.matches){
    const flash=document.createElement('span');
    flash.className='battle-impact-flash';
    flash.setAttribute('aria-hidden','true');
    target.append(flash);
    flash.animate([{opacity:0},{opacity:.88,offset:.16},{opacity:0}],{duration:350}).onfinish=()=>flash.remove();
    (inArena?boss:target)?.animate([
      {transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},
      {transform:'translateX(-2px)'},{transform:'translateX(0)'}
    ],{duration:275,easing:'ease-out'});
    damage.animate([{transform:'translateY(9px) scale(.86)',opacity:0},
      {transform:'translateY(-4px) scale(1.08)',opacity:1,offset:.25},
      {transform:'translateY(-18px) scale(1)',opacity:1,offset:.75},
      {transform:'translateY(-30px)',opacity:0}],{duration:920,easing:'ease-out'});
    if(inArena&&event.phaseChange){
      target.querySelector('.arena-phase').animate([{transform:'scale(.9)',opacity:.45},{transform:'scale(1)',opacity:1}],{duration:400});
    }
  }
  setTimeout(()=>damage.remove(),950);
}
let victoryNoticeTimer;
function showVictoryNotice(week){
  const notice=$('#combatNotice');
  notice.innerHTML=battleVictory(week);
  notice.hidden=false;
  celebrationBurst(notice);
  clearTimeout(victoryNoticeTimer);
  victoryNoticeTimer=setTimeout(()=>{notice.hidden=true;notice.replaceChildren()},4400);
}

function celebrationBurst(target){
  if(sceneMotion.matches)return;
  const group=document.createElement('span');
  group.className='celebration-burst';group.setAttribute('aria-hidden','true');
  for(let index=0;index<10;index++){
    const speck=document.createElement('i');
    const angle=index*Math.PI/5,reach=46+index%3*16;
    speck.style.setProperty('--x',Math.round(Math.cos(angle)*reach)+'px');
    speck.style.setProperty('--y',Math.round(Math.sin(angle)*reach)+'px');
    group.append(speck);
  }
  target.append(group);
  setTimeout(()=>group.remove(),860);
}

function learningFeedback(target,correct){
  playGameSound(correct?'answer':'retry');
  navigator.vibrate?.(correct?12:18);
  if(!target||sceneMotion.matches)return;
  const frames=correct?['scale(.96)','scale(1.045)','scale(1)']:['translateX(0)','translateX(-4px)','translateX(4px)','translateX(-2px)','translateX(0)'];
  target.animate(frames.map(transform=>({transform})),{duration:300,easing:'cubic-bezier(.2,.7,.3,1)'});
}

function learningXP(target,points){
  if(!target||!points)return;
  const badge=document.createElement('bdi');
  badge.className='learning-xp';badge.dir='ltr';badge.textContent='+'+points+' XP';
  badge.setAttribute('aria-hidden','true');
  target.append(badge);
  setTimeout(()=>badge.remove(),1200);
}

function showTreasureReward(island,reward){
  const dialog=$('#treasureReward');
  if(dialog.open)return;
  dialog.innerHTML=`<div class="treasure-reveal">
    <div class="treasure-reveal-art"><img src="assets/img/icon-gold.webp" alt="" width="84" height="84"></div>
    <h2 id="treasureRewardTitle">${esc(island.treasure)}</h2>
    <p>האוצר נוסף לאוסף.</p>
    <p class="learning-reward"><bdi dir="ltr">+${reward.xp} XP</bdi><span>+${reward.gold} זהב</span></p>
    <form method="dialog"><button type="submit" class="deck-action">חזרה למפה</button></form>
  </div>`;
  dialog.addEventListener('close',()=>{
    if(activeStation==='world')($('#deckVoyage .world-stop[aria-pressed=true]')||$('#voyageTitle'))?.focus({preventScroll:true});
  },{once:true});
  dialog.showModal();
  celebrationBurst(dialog.querySelector('.treasure-reveal-art'));
  playGameSound('treasure');
}

function springMission(id){
  const row=$('#quests [data-mission="'+id+'"]');
  if(sceneMotion.matches||activeScreen!=='tasks'||!row)return;
  row.querySelector('.got')?.animate([
    {transform:'scale(.82)',opacity:.55},{transform:'scale(1.1)',opacity:1,offset:.62},{transform:'scale(1)',opacity:1}
  ],{duration:350,easing:'cubic-bezier(.18,.8,.28,1)'});
}

function showMapDay(key,opener){
  if(!isDate(key)||!weekStats(weekStart(viewDate)).per.some(entry=>entry.k===key))return;
  const date=parse(key),entry=DD[key],blocks=blocksFor(date);
  const dialog=$('#mapDayDialog');
  if(dialog.open)return;
  const future=key>keyOf(new Date()),nutrition=entry&&!future?goals(entry):{};
  dialog.innerHTML=`<h2 id="mapDayTitle">${esc(fmtDay(date))}</h2>
    <ul class="map-day-tasks">${blocks.map(block=>`<li><span>${esc(block.title)}</span>
      <b>${future?'מתוכנן':entry?.done[block.id]?'בוצע':'טרם בוצע'}</b></li>`).join('')}
      ${[['k','קלוריות'],['p','חלבון'],['w','מים']].map(([id,label])=>`<li><span>${label}</span>
        <b>${future?'מתוכנן':nutrition[id]?'יעד הושג':'טרם הושג'}</b></li>`).join('')}
    </ul>
    <form method="dialog"><button type="submit" class="deck-action">חזרה למסע</button></form>`;
  dialog.addEventListener('close',()=>opener.focus({preventScroll:true}),{once:true});
  dialog.showModal();
}
