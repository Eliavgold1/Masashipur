'use strict';

const ISLANDS = [
  {id:'harbor',name:'נמל המוצא',art:'harbor',treasure:'מצפן היומן',goals:{missions:1},story:'במצפן של הקפטן התגלה חריץ מסתורי. רק סימן מדף אמיתי ביומן מצליח להדליק אותו.',next:'האור במצפן מסמן את הדרך אל מפרץ המילים.'},
  {id:'words',name:'מפרץ המילים',art:'island-mon',treasure:'מפת הגאות',goals:{quiz:1,insight:1},story:'רובין מזהה מילים חרוטות בסלע. ההערה שכתבת בספרייה נותנת לה רמז איך לחבר אותן.',next:'המפה שנחשפה מראה נתיב דרך שונית הסערה.'},
  {id:'reef',name:'שונית הסערה',art:'island-sat',treasure:'פנס השונית',goals:{boss:1,bond:3},story:'הסערה מעל השונית מחביאה את הפנס האחרון. הצוות מחזיק יחד את המפרש בזמן חציית הגלים.',next:'כשמאירים בפנס נראים איים נוספים באופק. הפרקים שכבר גילית מחכים ביומן המסע.'},
  {id:'ridge',name:'רכס הנשימה',art:'island-tue',treasure:'סיכת ההתמדה',goals:{days:14,workouts:4},story:'זורו מחכה בשביל שמוביל לתצפית. ביומנו מסומנים גם הימים שבהם נתן לגוף לנוח.',next:'מהתצפית נראים אורות הסדנה על קו החוף.'},
  {id:'workshop',name:'אי הסדנה',art:'island-thu',treasure:'כלי הסדנה',goals:{days:30,studio:6},story:'אוסופ מצא סדנה ישנה. כל ביקור בסטודיו מוסיף עוד חלק לדגם שעל השולחן.',next:'הדגם מצייר את מפת מפרץ הקשרים.'},
  {id:'cove',name:'מפרץ הקשרים',art:'island-fri',treasure:'אות המפרץ',goals:{days:45,family:8},story:'ויוי מכינה מקום סביב שולחן הנמל לכל מי שהפליג איתך בדרך.',next:'מתחת לשולחן התגלה מצפן מצויר על משטח עץ.'},
  {id:'horizon',name:'אופק המצפן',art:'island-wed',treasure:'מצפן האופק',goals:{days:60,steps:12},story:'נאמי קוראת את המצפן ומוצאת עליו את המסלול שעשית, אי אחרי אי. עכשיו אפשר להביט אחורה על הדרך כולה.',next:'כל האיים והאוצרות נשמרים במפה. קרב חדש מחכה מדי שבוע.'}
];

const TREASURE_XP=20;

function treasureXP(today){
  return TREASURE_XP*Object.keys(S.voyage.treasureRewards).filter(id=>S.voyage.treasures[id]<=today).length;
}

const WORLD_GOALS={
  missions:['משימות שהושלמו','tasks','למשימות היום'],
  quiz:['תרגיל ערבית מוצלח','academy','לתרגול עם רובין'],
  insight:['תובנה שנשמרה','inspiration','למסע ההשראה'],
  boss:['בוס שבועי שהובס','battle','לזירת הקרב'],
  bond:['ימי חברות עם דמות אחת','crew','לחדר הצוות'],
  days:['ימי התקדמות','tasks','למשימות היום'],
  workouts:['אימונים','tasks','לתוכנית האימונים'],
  studio:['מפגשי סטודיו','tasks','למשימות הסטודיו'],
  family:['ימי משפחה','weekend','לתכנון סוף השבוע'],
  steps:['צעדים ביעדים אישיים','goals','ליעדים האישיים']
};

function islandObjectives(island,progress){
  return Object.entries(island.goals).map(([id,target])=>{
    const [label,destination,action]=WORLD_GOALS[id];
    const value=Math.min(Number(progress[id]||0),target);
    return {id,label,destination,action,value,target,done:value===target};
  });
}

function islandReady(island,progress){
  return islandObjectives(island,progress).every(goal=>goal.done);
}

function voyageCheckpoint(){
  const island=ISLANDS.find(stop=>!S.voyage.treasures[stop.id]);
  if(!island)return null;
  const progress=voyageProgress(keyOf(new Date()),Object.hasOwn(island.goals,'boss'));
  return {island,objectives:islandObjectives(island,progress)};
}

function voyageCheckpointUpdate(before){
  if(!before)return null;
  const after=voyageCheckpoint();
  if(after?.island!==before.island)return null;
  const change=after.objectives.find((goal,index)=>goal.value>before.objectives[index].value);
  if(!change)return null;
  if(after.objectives.every(goal=>goal.done)){
    return {text:'האוצר ב'+after.island.name+' מוכן לגילוי.',destination:'world',label:'למפת העולם'};
  }
  const count=change.target===1?'':` ${change.value}/${change.target}`;
  return {text:after.island.name+' · '+change.label+count,destination:'world',label:'להתקדמות במפה'};
}

function followVoyage(destination){
  if(Object.hasOwn(STATIONS,destination))openStation(destination);
  if(['tasks','kitchen'].includes(destination))screenRoute(destination);
  if(['weekend','goals'].includes(destination))screenRoute('voyages',true,destination);
}

const BATTLE_PHASES = [
  {name:'כניסה לסערה',move:'ייצוב הספינה',result:'הספינה התייצבה והצוות זיהה פתח בין הגלים.',line:'מייצבים את הספינה באימון ובמעקב אחר מים וחלבון.',metrics:['workout','water','protein']},
  {name:'פריצת ההגנה',move:'פריצת המגן',result:'המגן נפל. עכשיו אפשר לפנות דרך לצוות.',line:'מוצאים פתח באמצעות תרגול ערבית, זמן בסטודיו וצעד במסע אישי.',metrics:['arabic','studio','goal']},
  {name:'חילוץ הצוות',move:'חילוץ הצוות',result:'כל הצוות חזר לספינה. פרק הקרב נרשם ביומן.',line:'פותחים נתיב הביתה בזמן משפחה ופעילות עם הילדים.',metrics:['family','kids']}
];

const BATTLE_ACTIONS={
  workout:['tasks','למשימות האימון'],water:['kitchen','ליומן המטבח'],protein:['kitchen','ליומן המטבח'],
  arabic:['academy','לתרגול עם רובין'],studio:['tasks','למשימות הסטודיו'],goal:['goals','ליעדים האישיים'],
  family:['tasks','למשימות המשפחה'],kids:['weekend','לתכנון סוף השבוע']
};

const MENTOR_FOCUS = {
  next:{label:'בחירת הצעד הבא',detail:'בחרי פעולה אחת מתוך קטגוריות המסע.',destination:'tasks',action:'למשימות היום'},
  study:{label:'התמדה בלמידה',detail:'בחרי דרך לתרגל היום במשך חמש דקות.',destination:'academy',action:'לאקדמיה של רובין'},
  reflection:{label:'סיכום והתחלה מחדש',detail:'תני שאלה אחת לסיכום השבוע ופעולה אחת שאפשר להתחיל בה.',destination:'journal',action:'ליומן הקפטן'}
};

function normVoyage(raw){
  const voyages={treasures:{},treasureRewards:{},arabicTutorState:normTutor(raw?.arabicTutorState),insights:{},battles:{},crewQuests:{},academy:normAcademy(raw?.academy),mentorFocus:'next'};
  for(const island of ISLANDS){
    const date=raw?.treasures?.[island.id];
    if(!date||!isDate(date))break;
    voyages.treasures[island.id]=date;
    if(raw?.treasureRewards?.[island.id]===true)voyages.treasureRewards[island.id]=true;
  }
  for(const [key,note] of Object.entries(raw?.insights||{})){
    if(isDate(key)&&parse(key).getDay()===0&&typeof note==='string'&&note.trim()){
      voyages.insights[key]=note.trim().slice(0,400);
    }
  }
  for(const [key,count] of Object.entries(raw?.battles||{})){
    if(isDate(key)&&parse(key).getDay()===0&&Number.isInteger(count)&&count>0&&count<=BATTLE_PHASES.length){
      voyages.battles[key]=count;
    }
  }
  for(const member of CREW){
    const quest=raw?.crewQuests?.[member.id];
    if(quest&&isDate(quest.started)){
      voyages.crewQuests[member.id]={started:quest.started};
      if(isDate(quest.completed)&&quest.completed>=quest.started)voyages.crewQuests[member.id].completed=quest.completed;
    }
  }
  if(Object.hasOwn(MENTOR_FOCUS,raw?.mentorFocus))voyages.mentorFocus=raw.mentorFocus;
  return voyages;
}

function voyageProgress(today,checkBoss=true){
  let missions=0,quiz=false,days=0,workouts=0,studio=0,family=0,steps=0;
  const journeySteps=ledger().cnt;
  const weeks=new Set();
  for(const [key,entry] of Object.entries(DD)){
    if(key>today)continue;
    const entries=blocksFor(parse(key)).filter(block=>entry.done[block.id]);
    missions+=entries.length;
    if(entries.some(block=>block.id==='workout'))workouts++;
    if(entries.some(block=>block.id==='studio'))studio++;
    const familyDay=entries.some(block=>block.id==='family')||entry.acts.some(act=>act.status==='done');
    if(familyDay)family++;
    const stepCount=journeySteps[key]||0;
    steps+=stepCount;
    const practiced=!!entry.study?.solved.length||entry.study?.drills;
    if(entries.length||familyDay||stepCount||entry.closed||practiced)days++;
    quiz||=!!practiced;
    if(checkBoss)weeks.add(keyOf(weekStart(parse(key))));
  }
  return {
    missions,days,workouts,studio,family,steps,
    quiz,
    insight:Object.keys(S.voyage.insights).some(key=>key<=today),
    boss:[...weeks].some(key=>weekStats(parse(key)).beaten),
    bond:Math.max(0,...Object.values(S.crew.friendship))
  };
}

function battlePhases(stats,played){
  return BATTLE_PHASES.map((phase,index)=>{
    const objectives=MS.filter(metric=>phase.metrics.includes(metric.id)).map(metric=>({
      ...metric,value:Math.min(metric.t,stats.c[metric.id]||0)
    }));
    const total=objectives.reduce((sum,metric)=>sum+metric.t,0);
    const hits=objectives.reduce((sum,metric)=>sum+metric.value,0);
    const status=index<played?'passed':index===played?'active':'ahead';
    return {...phase,objectives,total,hits,status,ready:status==='active'&&hits===total};
  });
}

let battleWeekSelection='';
function battleMarkup(week,stats){
  const boss=bossFor(week),key=keyOf(week),played=S.voyage.battles[key]||0;
  const now=new Date(),today=keyOf(now),phase=battlePhaseFor(stats.hp);
  const current=keyOf(weekStart(now));
  const charges=key===current?Math.max(0,teamChargeCount(now)-(DD[today]?.teamStrikes||0)):0;
  const portrait=stats.beaten?`assets/img/boss-${boss.id}-defeated.webp`:
    phase?`assets/cinematic/${boss.id}-${phase===1?'dusk':'waves'}.webp`:`assets/img/boss-${boss.id}.webp`;
  const phases=battlePhases(stats,played),activePhase=phases[played];
  const missing=activePhase?.objectives.find(metric=>metric.value<metric.t);
  const preparation=missing&&BATTLE_ACTIONS[missing.id];
  const move=activePhase?.ready
    ? `<button class="deck-action encounter-strike" id="voyageStrike" type="button" data-act="v3strike" data-v="${played}">${activePhase.move}</button>`
    : preparation
      ? `<button class="deck-action deck-action-soft" type="button" data-act="adventurefollow" data-v="${preparation[0]}">${preparation[1]}</button>`
      : '';
  const journal=Object.entries(S.voyage.battles)
    .filter(([date,count])=>date<=key&&count===BATTLE_PHASES.length)
    .sort(([a],[b])=>b.localeCompare(a));
  const first=firstDay();
  const previous=keyOf(addDays(week,-7));
  const weekNav=`<nav class="battle-weeks" aria-label="בחירת שבוע לקרב">
    <button class="deck-action deck-action-soft" type="button" data-act="adventurebattle" data-v="-1" ${first&&previous>=keyOf(weekStart(parse(first)))?'':'disabled'}>השבוע הקודם</button>
    <bdi>${dm(week)}–${dm(addDays(week,6))}</bdi>
    <button class="deck-action deck-action-soft" type="button" data-act="adventurebattle" data-v="1" ${key<current?'':'disabled'}>השבוע הבא</button>
  </nav>`;
  return weekNav+`<section class="voyage-encounter" aria-labelledby="voyageEncounterBoss">
    <div class="voyage-battle" data-hp-phase="${phase}" data-arena-week="${key}">
      <h3 id="voyageEncounterBoss">${esc(boss.name)}</h3>
      <div class="arena-phase"><strong>${BATTLE_PHASES[phase].name}</strong><span>${BATTLE_PHASE_LINES[phase]}</span></div>
      <img class="encounter-boss" width="220" height="220" src="${portrait}" alt="">
      <div class="arena-health"><bdi dir="ltr">${stats.hp}/100 HP</bdi>${battleHealth(stats.hp,key)}</div>
    </div>
    ${stats.beaten?battleVictory(week):key===current?`<div class="arena-team">
      <button class="deck-action" id="teamStrike" type="button" data-act="v3teamstrike" aria-describedby="teamStrikeHint" ${charges?'':'disabled'}>מכת צוות${charges?' · '+charges:''}</button>
      <p id="teamStrikeHint">${charges?'משחררת מכה של עד '+TEAM_DAMAGE+' HP.':'כל שתי משימות שהשלמת היום טוענות מכה.'}</p>
    </div>`:''}
    <div class="voyage-encounter-controls">
      <img class="encounter-captain" src="${captainStill(played===phases.length?'victory':'sword-ready')}" width="60" height="69" alt="">
      <p>${activePhase?esc(activePhase.name)+' · '+(played+1)+' מתוך '+phases.length:'הקרב נרשם ביומן הספינה.'}</p>
      ${move}
    </div>
  </section>`+
    '<ol class="voyage-phases">'+phases.map(phase=>{
      const confirmed=phase.status==='passed';
      const status=confirmed?'הושלם':phase.ready?'מוכנים למהלך':phase.status==='active'?'השלב הנוכחי':'בהמשך';
      const goals=phase.status==='active'?'<ul class="voyage-objectives">'+phase.objectives.map(metric=>
        '<li data-complete="'+(metric.value===metric.t)+'"><span>'+DECK_METRICS[metric.id]+'</span><b>'+metric.value+'/'+metric.t+'</b></li>'
      ).join('')+'</ul>':'';
      return '<li data-phase="'+phase.status+'"><h4>'+phase.name+'</h4><p>'+phase.line+'</p>'+
        '<progress value="'+phase.hits+'" max="'+phase.total+'" aria-label="'+phase.name+'"></progress>'+
        '<span class="sub">'+status+' · '+phase.hits+' מתוך '+phase.total+'</span>'+goals+
        (confirmed?'<p class="voyage-phase-result">'+phase.result+'</p>':'')+'</li>';
    }).join('')+'</ol>'+
    (journal.length?'<details id="voyageBattleJournal" '+($('#voyageBattleJournal')?.open?'open':'')+'><summary>יומן הקרבות ('+journal.length+')</summary>'+
      '<ul class="voyage-library">'+journal.map(([date])=>'<li>'+esc(bossFor(parse(date)).name)+' · '+fmtDay(parse(date))+' · '+parse(date).getFullYear()+'</li>').join('')+'</ul></details>':'');
}

function strikeVoyage(index){
  const week=battleWeekSelection?parse(battleWeekSelection):weekStart(new Date()),key=keyOf(week);
  const phase=battlePhases(weekStats(week),S.voyage.battles[key]||0)[index];
  if(!phase?.ready)return;
  S.voyage.battles[key]=index+1;
  save();
  reactVoyage('battle',null,phase.result);
  playCaptainMotion(['defense','attack','victory'][index],$('.encounter-captain'));
  ($('.voyage-encounter-controls button')||$('#voyageBattleTitle')).focus({preventScroll:true});
}

function teamStrike(){
  const now=new Date(),key=keyOf(now),week=weekStart(now);
  if(activeStation!=='battle'||battleWeekSelection&&battleWeekSelection!==keyOf(week)||weekStats(week).beaten)return;
  const entry=DD[key];
  if(!entry||teamChargeCount(now)<=(entry.teamStrikes||0))return;
  const spent=entry.teamStrikes||0;
  entry.teamStrikes=spent+1;
  if(!save()){entry.teamStrikes=spent;return}
  if(weekStats(week).beaten)render('team');
  else{
    renderDeck();
    renderBoss();
    renderVoyage();
    syncBattleFeedback('team');
  }
  const button=$('#teamStrike');
  (button&&!button.disabled?button:$('#voyageBattleTitle'))?.focus({preventScroll:true});
}

function bondScene(member){
  const days=S.crew.friendship[member.id]||0;
  if(days>=7)return 'כבר עברנו שבוע של עבודה יחד. היום נבחר צעד שאפשר להתגאות בו גם מחר.';
  if(days>=3)return 'אני מתחיל להכיר את הקצב שלך. נפליג צעד אחד בכל פעם.';
  return member.line;
}

function renderVoyage(){
  const host=$('#deckVoyage');
  if(!host||!['world','battle','mentor'].includes(activeStation))return;
  const now=new Date(),today=keyOf(now),week=weekStart(now);
  const progress=activeStation==='world'?worldChart(voyageProgress(today)):'';
  const battleWeek=battleWeekSelection?parse(battleWeekSelection):week;
  const stats=weekStats(battleWeek);
  const member=crewMember(S.crew.selected);
  const mentor=MENTOR_FOCUS[S.voyage.mentorFocus];
  const markup='<div data-station-room="world"><h3 id="voyageTitle" tabindex="-1">מסע בין האיים</h3>'+progress+'</div>'+
    '<article class="study-card" data-station-room="battle">'+studyCardHeading('assets/img/icon-streak.webp','קרב השבוע','','voyageBattleTitle')+battleMarkup(battleWeek,stats)+'</article>'+
    '<article class="study-card" data-station-room="mentor">'+studyCardHeading(crewImage(member),'שיחה עם '+esc(crewName(member)))+
    '<p class="sub">'+friendshipDays(crewBond(member).days)+'</p>'+
    '<div class="study-actions"><button type="button" class="deck-action" id="voyageTalk" data-act="v3talk">לדבר עם הקצין הראשון</button>'+
    '<button type="button" class="deck-action deck-action-soft" data-act="station" data-v="crew">צוות הספינה</button></div>'+
    '<p class="study-inset voyage-line" id="voyageDialogue">'+esc(voyageDialogue?.id===member.id?voyageDialogue.line:'')+'</p>'+
    '<h3>מנטור המסע</h3><label for="voyageMentorFocus">מה יעזור לך היום?</label>'+
    '<select id="voyageMentorFocus">'+Object.entries(MENTOR_FOCUS).map(([id,option])=>
      '<option value="'+id+'" '+(S.voyage.mentorFocus===id?'selected':'')+'>'+option.label+'</option>').join('')+'</select>'+
    '<div class="study-actions"><button type="button" class="deck-action" id="voyageMentor" data-act="v3mentor" '+(busy.mentor?'disabled':'')+'>'+
    (busy.mentor?'מכין הצעה…':'קבלת הצעה')+'</button>'+
    (getKey()&&S.cfg.aiConsent?'':'<button class="deck-action deck-action-soft" type="button" data-act="screen" data-v="settings">חיבור Gemini</button>')+'</div>'+
    '<p class="sub">'+(getKey()&&S.cfg.aiConsent?'ל־Gemini נשלחים נושא ההכוונה ומספרי ההתקדמות השבועיים.':'הצעה מקומית לפי המשימות שלך. אפשר לחבר Gemini בהגדרות.')+'</p>'+
    '<p class="study-inset voyage-line" role="status">'+esc(msgs.mentor?.t||'')+'</p>'+
    (msgs.mentor?.t?'<button type="button" class="deck-action deck-action-soft" data-act="adventurefollow" data-v="'+mentor.destination+'">'+mentor.action+'</button>':'')+'</article>';
  if(host.dataset.rendered!==markup){
    const focus=document.activeElement;
    const focusId=host.contains(focus)?focus.id:'';
    host.innerHTML=markup;
    host.dataset.rendered=markup;
    syncStation();
    if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
  }
}

let voyageDialogue=null,reactionTimer=null;
let voyageInsightDraft=null;

function clearVoyageReaction(){
  clearTimeout(reactionTimer);
  for(const id of ['#deckVoyageReaction','#stationVoyageReaction']){
    const surface=$(id);
    surface.hidden=true;
    surface.textContent='';
  }
}

function clearVoyageTransient(){
  voyageDialogue=null;
  clearVoyageReaction();
  voyageInsightDraft=null;
  clearAcademyTransient();
  clearTutorTransient();
  inspirationDay=null;
  retryTranslation=false;
  studyDay='';
  worldIsland='';cabinMember=battleWeekSelection='';
  delete msgs.mentor;
}

function voyageJumpButton(mission){
  return mission==='arabic'?'<button type="button" class="deck-action deck-action-soft" data-act="v3jump" data-v="deckStudyTitle">תרגול עם רובין</button>':
    '<button type="button" class="deck-action deck-action-soft" data-act="v3jump" data-v="inspirationTitle">השראה ותובנות</button>';
}

function jumpVoyage(id){
  if(!['voyageTitle','voyageBattleTitle','deckStudyTitle','inspirationTitle'].includes(id))return;
  openStation({voyageTitle:'world',voyageBattleTitle:'battle',deckStudyTitle:'academy',inspirationTitle:'inspiration'}[id]);
}

const VOYAGE_REACTIONS={
  arabic:['robin','תרגול ערבית נרשם ביומן המסע.'],
  news:['robin','התרגום נבדק ונשמר בחדר המודיעין.'],
  vocabulary:['robin','המילה עוברת למחברת החזרות שלי.'],
  quote:['robin','ההשראה נשמרה בספריית התובנות.'],
  workout:['zoro','האימון הושלם. הספינה יציבה יותר מול הגלים.'],
  water:['chopper','יעד המים הושג. הצוות מוכן להפליג.'],
  protein:['sanji','יעד החלבון הושג. האספקה לצוות מוכנה.'],
  studio:['usopp','מפגש הסטודיו נרשם ביומן הסדנה.'],
  family:['vivi','עוד יום של זמן משותף נרשם במסע.'],
  work:['legacy','יום העבודה מאחורינו. סימנתי את ההתקדמות ביומן.'],
  closed:['luffy','היומן סגור. נשמור את מה שלמדנו להפלגה הבאה.'],
  goal:['nami','הצעד הזה מקרב אותנו ליעד שסימנת.'],
  rest:['chopper','מסמנים מנוחה. הספינה והרצף נשמרים.'],
  treasure:['nami','האוצר נכנס לאוסף. אפשר לבחור את האי הבא.'],
  equipment:['usopp','הציוד מוכן להפלגה.']
};

function reactVoyage(kind,id,result,points=0,checkpoint=null,speaker=null,gold=0,damage=0){
  const [specialist,message]=VOYAGE_REACTIONS[kind]||[];
  const guide=['arabic','news','vocabulary','quote','treasure'].includes(kind);
  const member=speaker||crewMember(guide||S.crew.recruited[specialist]?specialist:S.crew.selected);
  const line=result||message||bondScene(member);
  voyageDialogue={id:member.id,line};
  if(activeScreen==='deck'&&!activeStation&&!sceneMotion.matches){
    const actor=['battle','workout','water','protein'].includes(kind)?'boss':'mate';
    const tap=$('[data-act="decktap"][data-v="'+actor+'"]');
    if(tap)playDeckTap(tap);
  }
  renderVoyage();
  if(kind!=='talk'){
    clearVoyageReaction();
    const status=$(activeStation?'#stationVoyageReaction':'#deckVoyageReaction');
    const next=voyageCheckpointUpdate(checkpoint);
    const portrait=sceneMotion.matches?crewImage(member):`assets/reactions/${member.id}.webp`;
    status.innerHTML=`<span class="reaction-portrait" data-portrait="${member.id}"><img width="48" height="52" src="${portrait}" alt=""></span><div role="status"><strong>${esc(crewName(member))}</strong>
      <span>${esc(line)}</span>${next?`<small>${next.text}</small>`:''}</div>
      ${points||gold||damage?`<span class="mission-earnings">${points?`<bdi class="earned-xp">+${fmt(points)} XP</bdi>`:''}${gold?`<bdi class="earned-gold">+${gold} זהב</bdi>`:''}${damage?`<span class="earned-damage"><bdi dir="ltr">${damage}</bdi> נזק לבוס</span>`:''}</span>`:''}
      ${next&&activeStation!=='world'?`<button type="button" class="reaction-link" data-act="adventurefollow" data-v="${next.destination}">${next.label}</button>`:''}`;
    status.querySelector('img').addEventListener('error',event=>{event.target.src=crewImage(member)},{once:true});
    status.hidden=false;
    status.dataset.rewardKind=kind;
    status.toggleAttribute('data-earnings',points>0||gold>0);
    if(!activeStation)reactionTimer=setTimeout(()=>{
      if(!status.contains(document.activeElement))clearVoyageReaction();
    },next?10000:5200);
  }
  if(kind==='battle')$('.encounter-boss')?.classList.add('boss-responding');
  if(points>0&&activeStation){
    const portrait=$('#stationCaptain');
    if(portrait&&!portrait.hidden)playCaptainMotion('quest-complete',portrait);
  }
  if(kind==='crew'&&activeStation==='crew')playCaptainMotion('crew-interaction',$('#stationCaptain'));
  if(id)document.getElementById(id)?.focus({preventScroll:true});
}

function voyageAction(action,target){
  if(action==='v3jump'){jumpVoyage(target.dataset.v);return}
  if(action==='v3talk'){reactVoyage('talk','voyageTalk');return}
  if(action==='v3strike'){strikeVoyage(Number(target.dataset.v));return}
  if(action==='v3teamstrike'){teamStrike();return}
  if(action==='v3mentor'){askVoyageMentor();return}
  if(action!=='v3treasure')return;
  const index=ISLANDS.findIndex(island=>island.id===target.dataset.v);
  if(index<0)return;
  const island=ISLANDS[index],today=keyOf(new Date());
  if(S.voyage.treasures[island.id]||(index&&!S.voyage.treasures[ISLANDS[index-1].id])||!islandReady(island,voyageProgress(today,Object.hasOwn(island.goals,'boss'))))return;
  worldIsland=island.id;
  const before=totals();
  S.voyage.treasures[island.id]=today;
  S.voyage.treasureRewards[island.id]=true;
  if(!save()){delete S.voyage.treasures[island.id];delete S.voyage.treasureRewards[island.id];return}
  const after=totals();
  renderTop(after);renderVoyage();
  showTreasureReward(island,{xp:after.xp-before.xp,gold:after.gold-before.gold});
}

function localMentor(focus){
  const mission=nextAvailableQuest();
  if(focus==='study')return 'בחרו מילה אחת שכבר פגשתם וחזרו עליה במשחק התרגום. נסו לומר אותה בקול במשפט קצר.';
  if(focus==='reflection')return 'איזו פעולה קטנה תרמה לך הכי הרבה השבוע? בחרו זמן קצר שבו תוכלו לחזור עליה.';
  return mission?'המשימה הזמינה הבאה היא '+mission.title+'. התחילו ממנה בפעולה אחת שאורכת חמש דקות.':'בחרו צעד שאפשר להכין לקראת המשימה הבאה, או תרגלו מילה אחת באקדמיה של רובין.';
}

async function askVoyageMentor(){
  if(busy.mentor)return;
  const focus=S.voyage.mentorFocus;
  const fallback=localMentor(focus);
  if(!getKey()||!S.cfg.aiConsent){msgs.mentor={t:fallback};renderVoyage();return}
  const epoch=aiEpoch;
  const counts=weekStats(weekStart(new Date())).c;
  busy.mentor=true;
  msgs.mentor=null;
  renderVoyage();
  try{
    const prompt='Act as a supportive personal mentor. In natural Hebrew, suggest one achievable action today. '+
      'Focus: '+MENTOR_FOCUS[focus].detail+' Weekly completed counts: '+JSON.stringify(counts)+
      '. Avoid medical or nutrition advice and do not invent information. Return only JSON {"advice":"one or two sentences"}.';
    const result=await gemini(prompt,.6);
    if(epoch===aiEpoch&&focus===S.voyage.mentorFocus)msgs.mentor={t:str(result?.advice,500).trim()||fallback};
  }catch(error){
    if(epoch===aiEpoch&&focus===S.voyage.mentorFocus&&error.name!=='AbortError'){
      msgs.mentor={t:'Gemini לא זמין כרגע. '+fallback};
    }
  }finally{
    if(epoch===aiEpoch){
      const restoreFocus=document.activeElement===document.body&&activeScreen==='deck';
      busy.mentor=false;renderVoyage();
      if(restoreFocus)$('#voyageMentor')?.focus({preventScroll:true});
    }
  }
}

function inspirationMarkup(date){
  const week=keyOf(weekStart(date));
  const voice=weeklyVoice(date);
  const history=Object.entries(S.voyage.insights).filter(([key])=>key<=week).sort(([a],[b])=>b.localeCompare(a));
  return '<form id="voyageInsightForm"><label for="voyageInsight">מה אפשר לקחת מהרעיון של '+esc(voice.name)+' לשבוע הזה?</label>'+
    '<textarea id="voyageInsight" name="insight" maxlength="400" rows="3" required>'+esc(voyageInsightDraft??S.voyage.insights[week]??'')+'</textarea>'+
    '<div class="study-actions"><button type="submit" id="voyageSaveInsight" class="deck-action">שמירה בספריית התובנות</button></div>'+
    '<p class="voyage-insight-status" id="voyageInsightStatus" role="status"></p></form>'+
    '<details id="voyageLibrary" '+(document.getElementById('voyageLibrary')?.open?'open':'')+'><summary>ספריית התובנות ('+history.length+')</summary>'+
    (history.length?'<ul class="voyage-library">'+history.map(([key,note])=>{
      const weekVoice=weeklyVoice(parse(key)),[,,source]=weekVoice.quotes[0];
      return '<li><h4>'+esc(weekVoice.name)+' · '+dm(parse(key))+' · '+parse(key).getFullYear()+'</h4><p>'+esc(note)+'</p>'+
        '<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">מקור לקריאה</a></li>';
    }).join('')+'</ul>':'<p class="sub">התובנות שתשמרו בכל שבוע יופיעו כאן.</p>')+'</details>';
}

function saveVoyageInsight(form){
  const text=form.elements.insight.value.trim().slice(0,400);
  if(!text)return;
  const date=new Date(),today=keyOf(date),week=keyOf(weekStart(date));
  const previous=S.voyage.insights[week],entry=day(today),done=entry.done.quote,checkpoint=voyageCheckpoint();
  const before=totals().xp;
  S.voyage.insights[week]=text;
  if(!done)recordMission(date,'quote',true);
  if(!save()){
    if(previous===undefined)delete S.voyage.insights[week];else S.voyage.insights[week]=previous;
    if(done===undefined)delete entry.done.quote;else entry.done.quote=done;
    $('#voyageInsightStatus').textContent='השמירה לא הצליחה. הטקסט עדיין זמין לעריכה.';
    return;
  }
  voyageInsightDraft=null;
  render();
  if(!previous||!done)reactVoyage('quote',null,null,totals().xp-before,checkpoint);
  $('#voyageInsightStatus').textContent='התובנה נשמרה בספרייה.'+(!done?' משימת ציטוט הבוקר הושלמה.':'');
}

function academyReview(today,ids){
  if(!ids.length)return ids;
  const dates=Object.keys(DD).filter(key=>key<=today).sort().reverse();
  const latest=new Map();
  for(const key of dates){
    const study=DD[key].study;
    for(const id of study?.missed||[])if(!latest.has(id))latest.set(id,{key,missed:true});
    for(const id of study?.solved||[])if(!latest.has(id))latest.set(id,{key,missed:false});
  }
  // Words still needing review come first, followed by new and least recently solved words.
  const priority=id=>latest.get(id)?.missed?0:latest.has(id)?2:1;
  const sorted=[...ids].sort((a,b)=>priority(a)-priority(b)||
    (latest.get(a)?.key||'').localeCompare(latest.get(b)?.key||''));
  const first=sorted[0];
  return sorted.filter(id=>priority(id)===priority(first)&&latest.get(id)?.key===latest.get(first)?.key);
}
