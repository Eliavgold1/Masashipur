'use strict';

const ISLANDS = [
  {id:'harbor',name:'נמל המוצא',art:'harbor',treasure:'מצפן היומן',goal:'השלמת משימה אחת ביומן',story:'במצפן של הקפטן התגלה חריץ מסתורי. רק סימן מדף אמיתי ביומן מצליח להדליק אותו.',next:'האור במצפן מסמן את הדרך אל מפרץ המילים.',test:c=>c.missions>=1},
  {id:'words',name:'מפרץ המילים',art:'island-mon',treasure:'מפת הגאות',goal:'תרגיל ערבית מוצלח ותובנה שבועית אחת',story:'רובין מזהה מילים חרוטות בסלע. ההערה שכתבת בספרייה נותנת לה רמז איך לחבר אותן.',next:'המפה שנחשפה מראה נתיב דרך שונית הסערה.',test:c=>c.quiz&&c.insight},
  {id:'reef',name:'שונית הסערה',art:'island-sat',treasure:'פנס השונית',goal:'הבסת הבוס השבועי וצבירת שלושה ימי חברות עם אחת הדמויות',story:'הסערה מעל השונית מחביאה את הפנס האחרון. הצוות מחזיק יחד את המפרש בזמן חציית הגלים.',next:'כשמאירים בפנס נראים איים נוספים באופק. הפרקים שכבר גילית מחכים ביומן המסע.',test:c=>c.boss&&c.bond>=3},
  {id:'ridge',name:'רכס הנשימה',art:'island-tue',treasure:'סיכת ההתמדה',goal:'14 ימי התקדמות וארבעה אימונים',story:'זורו מחכה בשביל שמוביל לתצפית. ביומנו מסומנים גם הימים שבהם נתן לגוף לנוח.',next:'מהתצפית נראים אורות הסדנה על קו החוף.',test:c=>c.days>=14&&c.workouts>=4},
  {id:'workshop',name:'אי הסדנה',art:'island-thu',treasure:'כלי הסדנה',goal:'30 ימי התקדמות ושישה מפגשי סטודיו',story:'אוסופ מצא סדנה ישנה. כל ביקור בסטודיו מוסיף עוד חלק לדגם שעל השולחן.',next:'הדגם מצייר את מפת מפרץ הקשרים.',test:c=>c.days>=30&&c.studio>=6},
  {id:'cove',name:'מפרץ הקשרים',art:'island-fri',treasure:'אות המפרץ',goal:'45 ימי התקדמות ושמונה ימי משפחה',story:'ויוי מכינה מקום סביב שולחן הנמל לכל מי שהפליג איתך בדרך.',next:'מתחת לשולחן התגלה מצפן מצויר על משטח עץ.',test:c=>c.days>=45&&c.family>=8},
  {id:'horizon',name:'אופק המצפן',art:'island-wed',treasure:'מצפן האופק',goal:'60 ימי התקדמות ו־12 צעדים ביעדים אישיים',story:'נאמי קוראת את המצפן ומוצאת עליו את המסלול שעשית, אי אחרי אי. עכשיו אפשר להביט אחורה על הדרך כולה.',next:'כל האיים והאוצרות נשמרים במפה. קרב חדש מחכה מדי שבוע.',test:c=>c.days>=60&&c.steps>=12}
];

const BATTLE_PHASES = [
  {name:'כניסה לסערה',move:'ייצוב הספינה',result:'הספינה התייצבה והצוות זיהה פתח בין הגלים.',line:'מייצבים את הספינה באימון ובמעקב אחר מים וחלבון.',metrics:['workout','water','protein']},
  {name:'פריצת ההגנה',move:'פריצת המגן',result:'המגן נפל. עכשיו אפשר לפנות דרך לצוות.',line:'מוצאים פתח באמצעות תרגול ערבית, זמן בסטודיו וצעד במסע אישי.',metrics:['arabic','studio','goal']},
  {name:'חילוץ הצוות',move:'חילוץ הצוות',result:'כל הצוות חזר לספינה. פרק הקרב נרשם ביומן.',line:'פותחים נתיב הביתה בזמן משפחה ופעילות עם הילדים.',metrics:['family','kids']}
];

const MENTOR_FOCUS = {
  next:{label:'בחירת הצעד הבא',detail:'בחרי פעולה אחת מתוך קטגוריות המסע.'},
  study:{label:'התמדה בלמידה',detail:'בחרי דרך לתרגל היום במשך חמש דקות.'},
  reflection:{label:'סיכום והתחלה מחדש',detail:'תני שאלה אחת לסיכום השבוע ופעולה אחת שאפשר להתחיל בה.'}
};

function normVoyage(raw){
  const voyages={treasures:{},insights:{},battles:{},crewQuests:{},academy:normAcademy(raw?.academy),mentorFocus:'next'};
  for(const island of ISLANDS){
    const date=raw?.treasures?.[island.id];
    if(!date||!isDate(date))break;
    voyages.treasures[island.id]=date;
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

function voyageProgress(today){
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
    weeks.add(keyOf(weekStart(parse(key))));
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
    const objectives=MS.filter(metric=>phase.metrics.includes(metric.id));
    const total=objectives.reduce((sum,metric)=>sum+metric.t,0);
    const hits=objectives.reduce((sum,metric)=>sum+Math.min(metric.t,stats.c[metric.id]||0),0);
    const status=index<played?'passed':index===played?'active':'ahead';
    return {...phase,total,hits,status,ready:status==='active'&&hits===total};
  });
}

let battleWeekSelection='';
function battleMarkup(week,stats){
  const boss=bossFor(week),key=keyOf(week),played=S.voyage.battles[key]||0;
  const journal=Object.entries(S.voyage.battles)
    .filter(([date,count])=>date<=key&&count===BATTLE_PHASES.length)
    .sort(([a],[b])=>b.localeCompare(a));
  const current=keyOf(weekStart(new Date())),first=firstDay();
  const previous=keyOf(addDays(week,-7));
  const weekNav=`<nav class="battle-weeks" aria-label="בחירת שבוע לקרב">
    <button class="deck-action deck-action-soft" type="button" data-act="adventurebattle" data-v="-1" ${first&&previous>=keyOf(weekStart(parse(first)))?'':'disabled'}>השבוע הקודם</button>
    <bdi>${dm(week)}–${dm(addDays(week,6))}</bdi>
    <button class="deck-action deck-action-soft" type="button" data-act="adventurebattle" data-v="1" ${key<current?'':'disabled'}>השבוע הבא</button>
  </nav>`;
  return weekNav+'<div class="voyage-battle"><img src="assets/img/boss-'+boss.id+(stats.beaten?'-defeated':'')+'.webp" alt="">'+
    '<div><h3>'+esc(boss.name)+'</h3><p>'+ (played===BATTLE_PHASES.length?'הקרב נרשם ביומן הספינה.':'משימות השבוע מכינות את המהלך של כל שלב.')+'</p></div></div>'+
    '<ol class="voyage-phases">'+battlePhases(stats,played).map((phase,index)=>{
      const confirmed=phase.status==='passed';
      const status=confirmed?'הושלם':phase.ready?'מוכנים למהלך':phase.status==='active'?'השלב הנוכחי':'בהמשך';
      return '<li data-phase="'+phase.status+'"><h4>'+phase.name+'</h4><p>'+phase.line+'</p>'+
        '<progress value="'+phase.hits+'" max="'+phase.total+'" aria-label="'+phase.name+'"></progress>'+
        '<span class="sub">'+status+' · '+phase.hits+' מתוך '+phase.total+'</span>'+
        (confirmed?'<p class="voyage-phase-result">'+phase.result+'</p>':
          phase.ready?'<button class="deck-action" id="voyageStrike" type="button" data-act="v3strike" data-v="'+index+'">'+phase.move+'</button>':'')+'</li>';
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
  $('#voyageBattleTitle').focus({preventScroll:true});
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
  const markup='<div data-station-room="world"><h3 id="voyageTitle" tabindex="-1">מסע בין האיים</h3>'+progress+'</div>'+
    '<article class="study-card" data-station-room="battle">'+studyCardHeading('assets/img/icon-streak.webp','קרב השבוע','','voyageBattleTitle')+battleMarkup(battleWeek,stats)+'</article>'+
    '<article class="study-card" data-station-room="mentor">'+studyCardHeading(crewImage(member),'שיחה עם '+esc(crewName(member)))+
    '<p class="sub">'+(S.crew.friendship[member.id]||0)+' ימי חברות</p>'+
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
    '<p class="study-inset voyage-line" role="status">'+esc(msgs.mentor?.t||'')+'</p></article>';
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

function clearVoyageTransient(){
  voyageDialogue=null;
  clearTimeout(reactionTimer);
  voyageInsightDraft=null;
  clearAcademyTransient();
  inspirationDay=null;
  retryTranslation=false;
  studyDay='';
  worldIsland='';cabinMember=battleWeekSelection='';
  delete msgs.mentor;
  $('#deckVoyageReaction').textContent='';
}

function voyageJumpButton(mission){
  return mission==='arabic'?'<button type="button" class="deck-action deck-action-soft" data-act="v3jump" data-v="deckStudyTitle">תרגול עם רובין</button>':
    '<button type="button" class="deck-action deck-action-soft" data-act="v3jump" data-v="inspirationTitle">השראה ותובנות</button>';
}

function jumpVoyage(id){
  if(!['voyageTitle','voyageBattleTitle','deckStudyTitle','inspirationTitle'].includes(id))return;
  openStation({voyageTitle:'world',voyageBattleTitle:'battle',deckStudyTitle:'academy',inspirationTitle:'inspiration'}[id]);
}

function reactVoyage(kind,id,result,points=0){
  const specialist={arabic:'robin',quote:'robin',workout:'zoro',water:'chopper',protein:'sanji',studio:'usopp',family:'vivi',goal:'nami',closed:'luffy'}[kind];
  const member=crewMember(S.crew.recruited[specialist]?specialist:S.crew.selected);
  const line=kind==='battle'?result:kind==='treasure'?'עוד אוצר נכנס ליומן המסע. נשמור עליו לסיבוב הבא.':
    kind==='arabic'?'מילה חדשה נותנת לנו עוד סימן לקרוא במפה.':
    kind==='quote'?'ניקח את הרעיון הזה איתנו להפלגה הבאה.':
    kind==='workout'?'האימון הושלם. הספינה יציבה יותר מול הגלים.':
    kind==='water'?'יעד המים הושג. הצוות מוכן להפליג.':
    kind==='protein'?'יעד החלבון הושג. האספקה לצוות מוכנה.':
    kind==='studio'?'עבודה בסדנה קירבה אותנו לפריצת המגן.':
    kind==='family'?'זמן עם המשפחה מקרב את הצוות לחוף.':
    kind==='work'?'יום העבודה מאחורינו. סימנתי את ההתקדמות ביומן.':
    kind==='closed'?'היומן סגור. נשמור את מה שלמדנו להפלגה הבאה.':
    kind==='goal'?'הצעד הזה מקרב אותנו ליעד שסימנת במפה.':bondScene(member);
  voyageDialogue={id:member.id,line};
  const tap=$('[data-act="decktap"][data-v="mate"]');
  if(tap)playDeckTap(tap);
  if(['battle','workout','water','protein'].includes(kind)){
    const bossTap=$('[data-act="decktap"][data-v="boss"]');
    if(bossTap)playDeckTap(bossTap);
  }
  renderVoyage();
  const status=$('#deckVoyageReaction');
  status.innerHTML=`<img src="${crewImage(member)}" alt=""><span>${esc(crewName(member))} · ${esc(line)}</span>${points?`<bdi class="earned-xp">+${fmt(points)} XP</bdi>`:""}`;
  clearTimeout(reactionTimer);
  reactionTimer=setTimeout(()=>{status.textContent=''},5200);
  if(kind==='battle')$('.voyage-battle img')?.classList.add('boss-responding');
  if(id)document.getElementById(id)?.focus({preventScroll:true});
}

function voyageAction(action,target){
  if(action==='v3jump'){jumpVoyage(target.dataset.v);return}
  if(action==='v3talk'){reactVoyage('talk','voyageTalk');return}
  if(action==='v3strike'){strikeVoyage(Number(target.dataset.v));return}
  if(action==='v3mentor'){askVoyageMentor();return}
  if(action!=='v3treasure')return;
  const index=ISLANDS.findIndex(island=>island.id===target.dataset.v);
  if(index<0)return;
  const island=ISLANDS[index],today=keyOf(new Date());
  if(S.voyage.treasures[island.id]||(index&&!S.voyage.treasures[ISLANDS[index-1].id])||!island.test(voyageProgress(today)))return;
  worldIsland=island.id;
  S.voyage.treasures[island.id]=today;
  save();
  reactVoyage('treasure');
  $('#voyageTitle').focus({preventScroll:true});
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
  const week=keyOf(weekStart(new Date()));
  const first=!S.voyage.insights[week];
  S.voyage.insights[week]=text;
  voyageInsightDraft=null;
  save();
  renderStudy();
  if(first)reactVoyage('quote');
  $('#voyageInsightStatus').textContent='התובנה נשמרה בספרייה.';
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
