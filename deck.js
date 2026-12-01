'use strict';
let activeScreen='deck';
let deckMarkup='',guideMarkup='';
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
function screenRoute(id,focus=true){
  if(!['deck','tasks','kitchen','voyages','shipyard','settings'].includes(id))return;
  activeScreen=id;document.body.dataset.activeScreen=id;for(const el of document.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==id;
  for(const b of document.querySelectorAll('.bottom-nav [data-act=screen]')){if(b.dataset.v===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
  if(id==='voyages')requestAnimationFrame(drawMap);
  for(const v of document.querySelectorAll('video')){if(RM||v.closest('[hidden]'))v.pause();else v.play().catch(()=>{})}
  if(focus){window.scrollTo({top:0,behavior:'instant'});$('#appMain').focus({preventScroll:true})}
}
function nextAvailableQuest(){const dt=new Date(),k=keyOf(dt),d=DD[k];return blocksFor(dt).find(b=>!d?.done[b.id]&&lockAt(b,k)==null)||null}
const DECK_METRICS={
  workout:'אימונים',protein:'חלבון',water:'מים',arabic:'ערבית',
  studio:'סטודיו',family:'משפחה',kids:'ילדים',goal:'צעדים'
};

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
  const markup=deckHero(mate,bossFor(week),stats,hull,next)
    +'<div class="deck-console">'+deckMission(next,locked,today)+deckWeekly(week,stats)+'</div>';
  if(markup!==deckMarkup){
    const restoreMissionFocus=deck.querySelector('.next-quest button')===document.activeElement;
    deck.innerHTML=deckMarkup=markup;
    if(restoreMissionFocus)deck.querySelector('.next-quest button')?.focus({preventScroll:true});
  }
  renderDeckGuide(mate);
}

function deckHero(mate,boss,stats,hull,next){
  const hat=['tricorn','bandana','bicorne','kelp'].includes(S.eq.hat)?S.eq.hat:'tricorn';
  const ship=HULLIMG[S.eq.hull]||'ship-drift';
  const pet=['crab','parrot'].includes(S.eq.pet)?S.eq.pet:null;
  const mateImage=['legacy','zoro'].includes(mate.id)?`assets/deck/first-mate-${mate.id}.webp`:crewImage(mate);
  const cue=stats.beaten?'ניצחנו את הבוס!':next?'ניגשים למשימה?':'ממשיכים להפליג.';
  return `<section class="captains-deck" aria-labelledby="deckTitle">
    <h1 id="deckTitle" class="deck-heading">סיפון הקפטן</h1>
    <div class="deck-ship">
      <img src="assets/img/${ship}.webp" alt="הספינה שלך">
    </div>
    ${deckBoss(boss,stats,hull)}
    <p class="deck-bubble"><b>${esc(crewName(mate))}</b> ${cue}</p>
    <div class="deck-figures">
      <div class="deck-actor deck-actor-captain">
        <img class="deck-captain" src="assets/deck/captain-${hat}.webp" alt="הקפטן שלך">
      </div>
      <div class="deck-actor deck-actor-mate" data-crew="${mate.id}">
        <img class="first-mate" data-mate="${mate.id}" src="${mateImage}" alt="${esc(crewName(mate))}, הקצין הראשון">
      </div>
      ${pet?`<div class="deck-actor deck-actor-pet"><img src="assets/img/pet-${pet}.webp" alt=""></div>`:''}
    </div>
  </section>`;
}

function deckBoss(boss,stats,hull){
  const hp=Number((100-Math.min(stats.frac,1)*100).toFixed(1));
  const reward=hull===0?[150,50]:[300,100];
  return `<section class="deck-boss${stats.beaten?' defeated':''}" aria-labelledby="deckBossName">
    <div class="deck-boss-art">
      <img src="assets/img/boss-${boss.id}${stats.beaten?'-defeated':''}.webp" alt="">
    </div>
    <div class="deck-boss-label">
      <span>${stats.beaten?'הובס השבוע':'הבוס השבועי'}</span>
      <h2 id="deckBossName">${esc(boss.name)}</h2>
      <div class="deck-boss-hp">
        <progress max="100" value="${hp}" aria-label="נקודות החיים שנותרו לבוס"></progress>
        <bdi dir="ltr">${hp}/100 HP</bdi>
      </div>
      <small><bdi dir="ltr">+${reward[0]} XP</bdi> · ${reward[1]} זהב</small>
    </div>
  </section>`;
}

function deckMission(next,locked,today){
  const mission=next||locked;
  const title=mission?esc(mission.title):'המשימות הזמינות הושלמו';
  const info=next?`<bdi dir="ltr">${hm(next.t0)}–${hm(next.t1)}</bdi> · <bdi dir="ltr">+${next.xp} XP</bdi>`
    :locked?`נפתחת ב־<bdi dir="ltr">${hm(lockAt(locked,today))}</bdi>`:'אפשר להמשיך למטבח, למסעות או לסיכום הערב.';
  const action=next?`<button class="deck-action" data-act="deckdone" data-id="${next.id}">${next.alt?'בחירת אימון':'השלמת משימה'}</button>`
    :'<button class="deck-action" data-act="screen" data-v="tasks">למשימות היום</button>';
  return `<section class="next-quest" aria-labelledby="nextQuest">
    <div class="next-quest-icon"><img src="assets/img/icon-${mission?.id||'quote'}.webp" alt=""></div>
    <div>
      <p>${mission?'המשימה הבאה':'המשך המסע היום'}</p>
      <h2 id="nextQuest">${title}</h2>
      <small>${info}</small>
    </div>
    ${action}
  </section>`;
}

function deckWeekly(week,stats){
  return `<section class="weekly-panel" aria-labelledby="weeklyTitle">
    <div class="weekly-heading">
      <h2 id="weeklyTitle">התקדמות שבועית</h2>
      <bdi dir="ltr">${dm(week)}–${dm(addDays(week,6))}</bdi>
    </div>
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
    <button class="deck-action deck-action-soft" data-act="screen" data-v="voyages">מפת המסע השבועית</button>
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
      <button class="btn soft small" data-act="screen" data-v="shipyard">החלפת קצין</button>
      <button class="btn sea small" data-act="crewAI" ${busy.crew?'disabled':''}>${busy.crew?'מכין עצה…':'עצה אישית עם Gemini'}</button>
    </div>
    <p class="hint">בקשה זו משתפת רק שם דמות ומספרי התקדמות שבועיים, ללא יומן אישי.</p>
    <div class="ai-answer" role="status">${esc(msgs.crew?.t||'')}</div>`;
  if(markup!==guideMarkup)guide.innerHTML=guideMarkup=markup;
}
function renderCrew(){const counts=syncCrew();$('#crewRoster').innerHTML=`<div class="hd"><div><h2>הצוות שלך</h2><p class="sub">מגייסים בעזרת הישגים אמיתיים. קצין ראשון אחד בכל פעם; ההחלפה חופשית.</p></div></div><p class="hint">יום עם התקדמות מוסיף יום חברות אחד לקצין שנבחר. החלפת קצין וביטול פעולה לא מכפילים חברות. יכולות הצוות הן קיצורי דרך והכוונה; הן לא משנות XP או בריאות.</p><div class="crew-grid">${CREW.map(c=>{const unlocked=S.crew.unlocked[c.id],recruited=S.crew.recruited[c.id],selected=S.crew.selected===c.id,n=counts[c.category]||0;return `<article class="crew-card${selected?' selected':''}${unlocked?'':' locked'}"><img loading="lazy" src="${crewImage(c)}" alt="${esc(crewName(c))}"><h3>${esc(crewName(c))}</h3><p>${c.role}</p><p>${c.ability}</p><p class="requirement">${c.requirement}${!unlocked?` · ${n}/${c.target}`:''}</p>${!unlocked?`<progress value="${Math.min(n,c.target)}" max="${c.target}" aria-label="התקדמות לגיוס ${esc(c.name)}"></progress>`:''}<p>${S.crew.friendship[c.id]||0} ימי חברות</p>${selected?'<button class="btn soft" disabled>הקצין הראשון שלך</button>':recruited?`<button class="btn sea" data-act="selectmate" data-v="${c.id}">בחירה ללא עלות</button>`:unlocked?`<button class="btn sea" data-act="recruit" data-v="${c.id}">גיוס לצוות</button>`:'<button class="btn soft" disabled>ההישג עוד בדרך</button>'}</article>`}).join('')}</div>${S.crew.events.length?`<details class="crew-history"><summary>יומן גיוסים (${S.crew.events.length})</summary><ul>${S.crew.events.slice().reverse().map(e=>`<li>${esc(crewName(crewMember(e.id)))} הצטרף לצוות · ${dm(parse(e.date))}</li>`).join('')}</ul></details>`:''}`}
function showRecruitment(id){const c=crewMember(id),el=$('#recruitEvent');el.innerHTML=`<img src="${crewImage(c)}" alt=""><h2 id="recruitTitle">${esc(c.name)} על הסיפון!</h2><p>${esc(c.line)}</p><p>${c.requirement} — ההישג שלך פתח מקום חדש בצוות.</p><button class="btn sea" data-act="closerecruit">מפליגים יחד</button>`;el.showModal();el.querySelector('button').focus()}
async function askCrew(){if(busy.crew)return;const epoch=aiEpoch;const member=crewMember(S.crew.selected),st=weekStats(weekStart(new Date()));busy.crew=true;msgs.crew=null;renderDeckGuide(member);
  try{const r=await gemini(`Write one brief supportive Hebrew suggestion in the friendly voice of ${member.name}, focused on ${member.role}. Weekly completed counts: ${JSON.stringify(st.c)}. Do not invent accomplishments, award points, recommend dieting or diagnose health. Suggest one optional small action. Return JSON {"advice":"one or two sentences"}.`,.6);msgs.crew={t:str(r?.advice,500)||member.line}}
  catch(e){if(e.name!=='AbortError')msgs.crew={t:e.message}}finally{if(epoch===aiEpoch){busy.crew=false;renderDeckGuide(crewMember(S.crew.selected))}}
}
