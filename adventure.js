'use strict';

const STATIONS={
  world:'מפת העולם', battle:'זירת הקרב', academy:'האקדמיה של רובין',
  news:'חדר המודיעין', inspiration:'מסע ההשראה', crew:'חדר הצוות',
  mentor:'מנטור המסע', journal:'יומן הקפטן'
};
let activeStation='',stationOpener=null,stationOrigin='deck',worldIsland='',cabinMember='';
let stationTransition;
const STATION_CAPTAIN={
  journal:['journal','idle'],world:['map','thinking'],mentor:['compass','thinking'],
  academy:['reading','reading'],news:['reading','reading'],inspiration:['reading','reading'],
  crew:['crew','crew-interaction']
};

function syncStation(){
  const dialog=$('#deckStation');
  if(!dialog?.querySelectorAll)return;
  for(const room of dialog.querySelectorAll('[data-station-room]'))room.hidden=room.dataset.stationRoom!==activeStation||room.hasAttribute('data-station-secondary');
  for(const host of dialog.querySelectorAll('#deckVoyage,#deckStudy,#crewCabin')){
    host.hidden=!host.querySelector('[data-station-room]:not([hidden])');
  }
}

function openStation(id){
  if(!Object.hasOwn(STATIONS,id))return;
  const dialog=$('#deckStation');
  const switching=dialog.open&&activeStation!==id;
  if(!dialog.open){stationOpener=document.activeElement;stationOrigin=activeScreen}
  if(activeScreen!=='deck')screenRoute('deck',false);
  if(id==='world'&&activeStation!==id)worldIsland='';
  clearVoyageReaction();
  activeStation=id;
  dialog.querySelector('[data-act=stationclose]').setAttribute('aria-label',id==='news'?'חזרה לאקדמיה':'חזרה לסיפון');
  $('#deckStationTitle').textContent=STATIONS[id];
  if(['academy','news','inspiration'].includes(id))renderStudy();
  if(['world','battle','mentor'].includes(id))renderVoyage();
  if(id==='news'&&studyFeedStatus==='idle')fetchStudyFeed();
  if(id==='crew')renderCrewCabin();
  if(id==='journal')renderRest();
  syncStation();
  if(!dialog.open)dialog.showModal();
  if(id==='battle')replayBattleImpact();
  syncDeckSceneRotation();
  const content=dialog.querySelector('.station-content');
  content.scrollTop=0;
  if(switching&&!sceneMotion.matches){
    stationTransition?.cancel();
    stationTransition=content.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:230,easing:'cubic-bezier(.2,.7,.3,1)'});
  }
  const captain=$('#stationCaptain');
  stopCaptainMotion(captain);
  captain.hidden=!Object.hasOwn(STATION_CAPTAIN,id);
  if(!captain.hidden){
    const [pose,motion]=STATION_CAPTAIN[id];
    captain.src=captainStill(pose);
    playCaptainMotion(motion,captain);
  }
  dialog.querySelector('.station-header button').focus({preventScroll:true});
}

function closeStation(restore=true){
  const dialog=$('#deckStation');
  if(!dialog?.open)return;
  if(restore&&activeStation==='news'){openStation('academy');return}
  activeStation='';
  stationTransition?.cancel();
  stopCaptainMotion($('#stationCaptain'));
  stopCaptainMotion($('.encounter-captain'));
  dialog.close();
  clearVoyageReaction();
  if(restore&&stationOrigin!=='deck')screenRoute(stationOrigin,false);
  if(restore){
    syncDeckSceneRotation();
    stationOpener?.focus({preventScroll:true});
  }
  stationOpener=null;
}

function openCrewSpecialty(member){
  if(member.id==='robin'){openStation('academy');return}
  if(member.id==='nami'){openStation('world');return}
  const panel={vivi:'weekend',usopp:'goals'}[member.id];
  screenRoute(member.route,true,panel);
  if(member.id==='zoro')$('#quests').scrollIntoView({block:'start'});
}

const ISLAND_REGIONS=[
  ['ניווט','legacy','journal'],['למידה','robin','academy'],
  ['התמדה','nami','battle'],['כוח ומנוחה','zoro','journal'],
  ['יצירה','usopp','mentor'],['משפחה','vivi','inspiration'],
  ['המסע האישי','nami','mentor']
];

function worldChart(progress){
  const nextIndex=ISLANDS.findIndex(island=>!S.voyage.treasures[island.id]);
  const defaultIndex=nextIndex<0?ISLANDS.length-1:nextIndex;
  const selected=worldIsland?Math.max(0,ISLANDS.findIndex(island=>island.id===worldIsland)):defaultIndex;
  const island=ISLANDS[selected],claimed=S.voyage.treasures[island.id];
  const [region,guide,station]=ISLAND_REGIONS[selected];
  const unlocked=selected===0||!!S.voyage.treasures[ISLANDS[selected-1].id];
  const objectives=islandObjectives(island,progress);
  const remaining=objectives.find(goal=>!goal.done);
  const available=unlocked&&!remaining;
  const visited=Object.keys(S.voyage.treasures).length;
  return `<div class="world-chart" role="group" aria-label="איי המסע">
    ${ISLANDS.map((stop,i)=>{
      const cleared=!!S.voyage.treasures[stop.id];
      const ready=i===nextIndex&&islandReady(stop,progress);
      const state=cleared?'האוצר נאסף':ready?'האוצר מוכן לגילוי':i===nextIndex?'היעד הנוכחי':'עדיין נעול';
      return `<button class="world-stop" type="button" data-act="adventureisland" data-v="${stop.id}"
        aria-label="${stop.name} · ${state}" aria-pressed="${selected===i}" data-cleared="${cleared}" data-ready="${ready}">
        <img src="assets/img/${stop.art}.webp" alt=""><span>${stop.name}</span></button>`;
    }).join('')}
    </div><article class="world-discovery">
      <img class="world-landmark" src="assets/img/${island.art}.webp" alt="">
      <div><p class="sub">${region} · ${visited} מתוך ${ISLANDS.length} אוצרות</p><h3>${island.name}</h3><p>${island.story}</p></div>
      <div class="world-details">
        ${claimed?`<p class="voyage-treasure"><img src="assets/img/icon-gold.webp" alt="">${island.treasure} · ${dm(parse(claimed))}</p><p>${island.next}</p>`:
          `${unlocked?`<ul class="voyage-objectives">${objectives.map(goal=>`<li data-complete="${goal.done}"><span>${goal.label}</span><b>${goal.value}/${goal.target}</b></li>`).join('')}</ul>`:
            `<p class="sub">קודם מגלים את האוצר ב${ISLANDS[selected-1].name}.</p>`}
          <button type="button" class="deck-action" data-act="v3treasure" data-v="${island.id}" ${available?'':'disabled'}>גילוי האוצר</button>`}
        ${claimed&&ISLANDS[selected+1]?`<button type="button" class="deck-action" data-act="adventureisland" data-v="${ISLANDS[selected+1].id}">לאי הבא</button>`:''}
        ${unlocked&&!claimed&&remaining?`<button type="button" class="deck-action" data-act="adventurefollow" data-v="${remaining.destination}">${remaining.action}</button>`:''}
        <button type="button" class="deck-action deck-action-soft" data-act="station" data-v="${station}">מפגש עם ${esc(crewName(crewMember(guide)))}</button>
      </div></article><button type="button" class="deck-action deck-action-soft" data-act="screen" data-v="voyages" data-panel="weekly">מפת השבוע</button>`;
}

const BOND_LEVELS=[
  {days:0,label:'היכרות'}, {days:3,label:'חברים לסיפון'}, {days:7,label:'שותפים למסע'},
  {days:15,label:'צוות של ממש'}, {days:30,label:'חברות לכל מסע'}
];
const CREW_MISSIONS={
  legacy:['סוגרים יומן בשני ימים שונים','יומן הסיפון','icon-quote','closed'],
  luffy:['סוגרים יומן בשני ימים שונים','דגל ההרפתקה','flag-compass','closed'],
  zoro:['מתאמנים בשני ימים שונים','בנדנת האימון','captain-bandana','workout'],
  nami:['מתקדמים לעבר יעד בשני ימים שונים','מצפן הנווטת','flag-compass','goal'],
  sanji:['רושמים ארוחה בשני ימים שונים','כפות המטבח','flag-spoons','food'],
  chopper:['מתעדים שתייה בשני ימים שונים','בקבוק ההתאוששות','icon-water','drink'],
  usopp:['עובדים בסטודיו בשני ימים שונים','חותם הסדנה','icon-studio','studio'],
  robin:['פותרים תרגיל בערבית בשני ימים שונים','מגילת הלמידה','icon-arabic','academy'],
  vivi:['מקדישים זמן למשפחה בשני ימים שונים','אות המשפחה','icon-family','family']
};
const CREW_STORIES={
  legacy:'בלילה הראשון בספינה רשמתי את הכיוון בשולי היומן. בבוקר גיליתי שדווקא ההערה הקטנה עזרה לנו למצוא את הנמל.',
  luffy:'פעם הגעתי לאי בלי מפה ועם מעט צידה. מצאתי את הדרך כששאלתי את הצוות מה כל אחד כבר הבחין בו.',
  zoro:'יום אחד הנחתי את האימון בצד כדי לנוח. למחרת גיליתי שההפוגה הייתה חלק מהדרך חזרה לכוח.',
  nami:'על מפה ישנה מצאתי שני קווים סותרים. בחרתי להתקדם עד לנקודה הראשונה שאפשר היה לזהות מהסיפון.',
  sanji:'במסע הראשון נשארו לנו רק כמה מצרכים. כשביקשתי מהצוות לחלוק רעיונות, מצאנו ארוחה שהספיקה לכולם.',
  chopper:'כשהים היה שקט, הזכרתי לכולם להצטייד במים. כשהגיעו הגלים, הודינו לעצמנו על ההכנה הקטנה.',
  usopp:'בניתי דגם רעוע מפריטים שמצאתי בסיפון. הוא נשבר מיד, אבל חשף בדיוק איפה צריך לחזק את הדגם הבא.',
  robin:'פתחתי מפה שהכרתי מזמן ושמתי לב למילה שמעולם לא שאלתי עליה. אותה מילה הפכה את כל הדרך לקריאה מחדש.',
  vivi:'כשניסינו לקבוע מסלול אחד לכולם, כל חבר צוות הציע תחנה אחרת. רק אחרי ששמענו את כולם נולדה דרך שאפשר להפליג בה יחד.'
};

function crewMissionDays(member,from='',today=keyOf(new Date())){
  const kind=CREW_MISSIONS[member.id][3],steps=kind==='goal'?ledger().cnt:null;
  return Object.keys(DD).filter(key=>{
    if(key<from||key>today)return false;
    const entry=DD[key];
    if(kind==='goal')return !!steps[key];
    if(kind==='food')return entry.food.some(item=>item.src!=='unknown'&&(item.k>0||item.p>0));
    if(kind==='drink')return entry.water>0;
    if(kind==='academy')return !!entry.study.solved.length||entry.study.drills;
    if(kind==='family')return !!entry.done.family||entry.acts.some(act=>act.status==='done');
    if(kind==='closed')return entry.closed;
    return !!entry.done[kind];
  });
}

function crewBond(member){
  const recruited=!!S.crew.recruited[member.id];
  const joined=S.crew.events.find(event=>event.id===member.id)?.date||'';
  const shared=recruited?crewMissionDays(member,joined).filter(key=>S.crew.bondDays[key]!==member.id).length:0;
  const days=(S.crew.friendship[member.id]||0)+shared;
  const rank=BOND_LEVELS.findLastIndex(level=>days>=level.days);
  return {days,rank};
}

function friendshipDays(days){
  return days===1?'יום חברות אחד':fmt(days)+' ימי חברות';
}

function crewBondMeter(member){
  if(!S.crew.recruited[member.id])return '';
  const {days,rank}=crewBond(member),level=BOND_LEVELS[rank],next=BOND_LEVELS[rank+1];
  return `<div class="crew-bond-meter">
    <div><strong>${level.label}</strong><span>${friendshipDays(days)}</span></div>
    ${next?`<progress max="${next.days-level.days}" value="${days-level.days}" aria-label="התקדמות לדרגת ${next.label}"></progress>
      <small>עוד ${friendshipDays(next.days-days)} לדרגת ${next.label}</small>`:
      '<small>הגעת לדרגת החברות הגבוהה ביותר.</small>'}
  </div>`;
}

function openCrewDetails(id,opener){
  const member=CREW.find(crew=>crew.id===id),dialog=$('#crewDetails');
  if(!member||dialog.open)return;
  const unlocked=!!S.crew.unlocked[id],recruited=!!S.crew.recruited[id];
  const count=Math.min(member.target,crewAchievements()[member.category]||0);
  const [challenge,treasure]=CREW_MISSIONS[id];
  const benefits=['גישה ליכולת וקיצור הדרך','תגובות אישיות','סיפור אישי מהסיפון',
    `משימה אישית: ${challenge}. פריט לאוסף: ${treasure}`,'דיאלוג מיוחד'];
  dialog.innerHTML=`<div class="crew-details-heading"><img src="${crewImage(member)}" alt="">
    <div><h2 id="crewDetailsTitle">${esc(crewName(member))}</h2><p>${member.role}</p></div></div>
    <p><strong>יכולת</strong> · ${member.ability}</p>
    <p>${member.line}</p>
    ${recruited?crewBondMeter(member):
      `<p><strong>${unlocked?'מוכן לגיוס':'דרישת גיוס'}</strong> · ${member.requirement}</p>
      ${unlocked?'<p>אפשר לגייס את הדמות מהכרטיס שלה במספנה.</p>':
        `<progress max="${member.target}" value="${count}" aria-label="התקדמות לגיוס"></progress>
          <p>${count} מתוך ${member.target} · נותרו ${member.target-count}</p>`}`}
    <p class="sub">אחרי הגיוס, יום עם התקדמות נספר לקצין הראשון. אפשר לצבור עם הדמות יום חברות גם כש${challenge.replace(' בשני ימים שונים','')}, עד יום חברות אחד ליום.</p>
    <ol class="crew-benefits">${BOND_LEVELS.map((level,index)=>`<li>
      <strong>${level.label} · ${friendshipDays(level.days)}</strong><span>${benefits[index]}</span></li>`).join('')}</ol>
    <form method="dialog"><button class="btn sea" type="submit">חזרה לצוות</button></form>`;
  dialog.addEventListener('close',()=>{
    const button=opener.isConnected?opener:$('#crewRoster [data-act=crewdetails][data-v="'+id+'"]');
    button?.focus({preventScroll:true});
  },{once:true});
  dialog.showModal();
  if(unlocked)playGameSound('tap');
  else lockedFeedback(opener);
}

function renderCrewCabin(){
  const host=$('#crewCabin');
  if(!host)return;
  const member=crewMember(cabinMember||S.crew.selected);
  const {days,rank}=crewBond(member);
  const [challenge,treasure,art]=CREW_MISSIONS[member.id];
  const recruited=!!S.crew.recruited[member.id], record=S.voyage.crewQuests[member.id];
  const count=record?crewMissionDays(member,record.started).length:0;
  const shortcut=member.id==='robin'?'לאקדמיה':member.ability;
  const portrait=`<img src="${crewImage(member)}" alt="">`;
  host.innerHTML=`<div data-station-room="crew">
    <div class="cabin-roster" role="group" aria-label="חברי הצוות">${CREW.map(c=>`<button type="button" class="scene-prop" data-act="adventurecrew" data-v="${c.id}" aria-pressed="${c.id===member.id}"><span class="crew-thumbnail"><img src="${crewImage(c)}" alt=""></span><span>${esc(crewName(c))}</span></button>`).join('')}</div>
    <article class="cabin-profile">
    ${recruited&&rank>=1?`<button type="button" class="cabin-portrait cabin-reaction" data-act="adventurecheer" data-v="${member.id}" aria-label="תגובה של ${esc(crewName(member))}">${portrait}</button>`:`<div class="cabin-portrait">${portrait}</div>`}
    <div><h3>${esc(crewName(member))}</h3><p>${member.role}</p>
    <ol class="bond-levels" aria-label="דרגות החברות">${BOND_LEVELS.map((level,i)=>`<li ${i===rank?'aria-current="step"':''}>${level.label}<small>${level.days}</small></li>`).join('')}</ol>
    <p class="sub">${recruited?friendshipDays(days):`לגיוס · ${member.requirement}`}</p>
    <p>${member.line}</p>
    ${recruited&&rank>=2?`<details><summary>סיפור מהסיפון</summary><p>${CREW_STORIES[member.id]}</p></details>`:''}
    ${recruited&&rank>=3?`<p><strong>משימה אישית</strong> · ${challenge}</p>
      ${record?.completed?`<p class="voyage-treasure"><img src="assets/img/${art}.webp" alt="">${treasure} נוסף לאוסף</p>`:
      `<button class="deck-action" data-act="adventurequest" data-v="${member.id}" ${record&&count<2?'disabled':''}>${record?count>=2?'איסוף הפריט':`${count} מתוך 2 ימים`:'קבלת המשימה'}</button>`}`:''}
    ${recruited&&rank===4?`<p>״גם כשמפליגים בנפרד, אנחנו זוכרים את הדרך שעשינו יחד.״</p>`:''}
    <div class="study-actions"><button type="button" class="deck-action" data-act="adventurespecialty" data-v="${member.id}">${shortcut}</button>
    <button type="button" class="deck-action deck-action-soft" data-act="screen" data-v="shipyard" data-panel="crew">גיוס וניהול הצוות</button></div></div></article></div>`;
  syncStation();
}

function renderRest(){
  const host=$('#restControl');
  if(!host)return;
  const date=keyOf(viewDate),rest=!!DD[date]?.rest;
  host.innerHTML=date>keyOf(new Date())?'':`<button class="deck-action deck-action-soft" type="button" aria-pressed="${rest}" data-act="adventurerest">${rest?'יום מנוחה מסומן · ביטול':'סימון יום מנוחה'}</button><p class="sub">${fmtDay(viewDate)} · יום מנוחה שומר על הרצף והספינה.</p>`;
}

function adventureAction(action,target){
  const id=target.dataset.v;
  if(action==='adventurefollow'){followVoyage(id);return}
  if(action==='adventurebattle'){
    const current=keyOf(weekStart(new Date())),first=firstDay();
    const week=battleWeekSelection||current,offset=Number(id);
    if(first&&[-1,1].includes(offset)){
      const next=keyOf(addDays(parse(week),offset*7));
      if(next<=current&&next>=keyOf(weekStart(parse(first)))){
        battleWeekSelection=next===current?'':next;renderVoyage();
        $('#voyageBattleTitle')?.focus({preventScroll:true});
      }
    }
  }
  if(action==='adventurenextchapter')chooseInspirationDay((inspirationDay??new Date().getDay())+1,true);
  if(action==='adventurechapter')chooseInspirationDay(Number(id));
  if(action==='adventureisland'&&ISLANDS.some(island=>island.id===id)){
    worldIsland=id;renderVoyage();
    document.querySelector(`[data-act="adventureisland"][aria-pressed="true"]`)?.focus({preventScroll:true});
  }
  if(action==='adventurecrew'&&CREW.some(member=>member.id===id)){
    cabinMember=id;renderCrewCabin();
    $('.cabin-roster [aria-pressed="true"]')?.focus({preventScroll:true});
  }
  if(action==='adventurespecialty')openCrewSpecialty(crewMember(id));
  if(action==='adventurecheer'){
    const member=crewMember(id);
    target.classList.remove('cabin-cheer');void target.offsetWidth;target.classList.add('cabin-cheer');
    reactVoyage('crew',null,bondScene(member),0,null,member);
  }
  if(action==='adventurequest'&&S.crew.recruited[id]&&crewBond(crewMember(id)).rank>=3){
    const today=keyOf(new Date()),quest=S.voyage.crewQuests[id],member=crewMember(id);
    if(!quest)S.voyage.crewQuests[id]={started:today};
    else if(!quest.completed&&crewMissionDays(member,quest.started).length>=2)quest.completed=today;
    else return;
    save();renderCrewCabin();
    const line=quest?`${CREW_MISSIONS[id][1]} נוסף לאוסף.`:'המשימה האישית נפתחה. נתקדם בה יחד.';
    reactVoyage('crew',null,line,0,null,member);
  }
  if(action==='adventurerest'&&keyOf(viewDate)<=keyOf(new Date())){
    const key=keyOf(viewDate),entry=day(key);entry.rest=!entry.rest;
    if(entry.rest)delete S.anchorUsed[key];
    save();render();$('[data-act="adventurerest"]')?.focus({preventScroll:true});
    if(entry.rest){reactVoyage('rest');playCaptainMotion('breathing',$('#stationCaptain'));}
    else clearVoyageReaction();
  }
}
