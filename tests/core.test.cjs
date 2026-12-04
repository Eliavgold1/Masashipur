const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
function app(){const nodes=new Map();const c=vm.createContext({console,Date,Math,JSON,Set,Map,DOMException,AbortController,setTimeout,clearTimeout,matchMedia:()=>({matches:true}),localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:s=>{if(!nodes.has(s))nodes.set(s,{textContent:'',style:{}});return nodes.get(s)}},fetch:()=>{throw Error('unexpected network')}});vm.runInContext(fs.readFileSync('game-feel.js','utf8')+'\n'+fs.readFileSync('crew.js','utf8')+'\n'+fs.readFileSync('deck.js','utf8')+'\n'+fs.readFileSync('study-content.js','utf8')+'\n'+fs.readFileSync('study.js','utf8')+'\n'+fs.readFileSync('v3.js','utf8')+'\n'+fs.readFileSync('adventure.js','utf8')+'\n'+fs.readFileSync('academy.js','utf8')+'\n'+fs.readFileSync('inspiration.js','utf8')+'\n'+fs.readFileSync('arabic-tutor.js','utf8'),c);vm.runInContext(fs.readFileSync('app.js','utf8').split('/* ---------- events ---------- */')[0].replace(/^\{/,''),c);return x=>vm.runInContext(x,c)}
test('legacy profile and original equipment migrate without losing history',()=>{const run=app();run(`applyData({S:{owned:{bandana:'2026-01-01'},eq:{hat:'bandana'},cfg:{mate:'סאמי'},goals:[]},DD:{'2026-01-01':{done:{arabic:true},water:750}}});`);assert.equal(run('S.eq.hat'),'bandana');assert.equal(run("DD['2026-01-01'].water"),750);assert.equal(run('S.v'),3)});
test('invalid import is atomic, including null food and invalid real dates',()=>{const r=app();r(`DD['2026-01-01']=normDay({water:500});S.cfg.mate='original';`);for(const day of [{food:[null]},{water:-1},{water:'bad'}]){assert.throws(()=>r(`applyData({S:{cfg:{mate:'changed'}},DD:{'2026-01-01':${JSON.stringify(day)}}})`));assert.equal(r('S.cfg.mate'),'original');assert.equal(r("DD['2026-01-01'].water"),500)}assert.throws(()=>r(`applyData({S:{},DD:{'2026-02-30':{}}})`));assert.throws(()=>r(`applyData({S:{},DD:null})`))});
test('migration tolerates null food and clamps bad numeric data',()=>{const r=app();assert.equal(r('normDay({food:[null],water:-3}).food.length'),0);assert.equal(r('normDay({water:-3}).water'),0);assert.equal(r('normDay({water:Infinity}).water'),0)});
test('real date validation rejects overflow',()=>{const r=app();assert.equal(r("isDate('2026-02-30')"),false);assert.equal(r("isDate('2024-02-29')"),true);assert.equal(r("isDate('2026-13-01')"),false)});
test('imported IDs and equipment cannot inject HTML attributes',()=>{const r=app();r(`S=normProfile({eq:{hat:'x" onerror="alert(1)'},goals:[{id:'" autofocus onfocus="x',title:'A',milestones:[{id:'bad"',title:'M',tasks:[{id:'x"',title:'T'}]}]}]});`);assert.equal(r('S.eq.hat'),'tricorn');assert.equal(r('/^[a-zA-Z0-9_-]+$/.test(S.goals[0].id)'),true);assert.equal(r('/^[a-zA-Z0-9_-]+$/.test(S.goals[0].milestones[0].tasks[0].id)'),true)});
test('decimal comma food portions are not split into two items',()=>{const r=app();assert.equal(r("localFood('1,5 כוסות חלב').length"),1);assert.equal(r("localFood('1,5 כוסות חלב')[0].k"),216);assert.equal(r("localFood('2 ביצים, כוס חלב').length"),2)});
test('unknown food does not grant logging reward',()=>{const r=app();r(`DD['2026-01-01']=normDay({food:localFood('משהו לא מזוהה')});`);assert.equal(r("dayXP('2026-01-01')"),0);r(`DD['2026-01-01'].food[0]={n:'manual',k:100,p:5,src:'manual'};`);assert.equal(r("dayXP('2026-01-01')"),10)});
test('future records cannot grant XP, gold or weekly category progress',()=>{const r=app();r(`DD['2099-01-01']=normDay({closed:true,done:{arabic:true},water:2500});`);assert.equal(r("dayXP('2099-01-01')"),0);assert.equal(r('totals().gold'),0);assert.equal(r("weekStats(weekStart(parse('2099-01-01'))).c.water"),0)});
test('undo after a purchase clamps spendable gold and retains shortfall',()=>{const r=app();r(`S.owned.bandana='2026-01-01';`);assert.equal(r('totals().gold'),0);assert.equal(r('totals().debt'),80);r(`DD['2026-01-01']=normDay({done:{arabic:true}});`);assert.equal(r('totals().gold'),0);assert.equal(r('totals().debt'),70)});
test('replanning partial milestones preserves steps without false bonus',()=>{const r=app();r(`S.goals=[normGoal({title:'Goal',milestones:[{title:'M',tasks:[{title:'Done',done:'2026-01-01'},{title:'Later'}]}]})];S.goals[0].milestones=[...completedHistory(S.goals[0]),...fromTpl([['New',['todo']]])];`);assert.equal(r("ledger().xp['2026-01-01']"),25)});
test('replanning completed milestones retains earned bonus',()=>{const r=app();r(`S.goals=[normGoal({title:'Goal',milestones:[{title:'M',tasks:[{title:'Done',done:'2026-01-01'}]}]})];S.goals[0].milestones=[...completedHistory(S.goals[0]),...fromTpl([['New',['todo']]])];`);assert.equal(r("ledger().xp['2026-01-01']"),100)});
test('empty milestone cannot falsely complete a voyage',()=>{const r=app();r(`S.goals=[normGoal({title:'Goal',milestones:[{title:'M',tasks:[{title:'Done',done:'2026-01-01'}]},{title:'Empty',tasks:[]}]})];`);assert.equal(r("ledger().xp['2026-01-01']"),100)});
test('Gemini requires explicit consent before any network request',async()=>{const r=app();await assert.rejects(r("gemini('test')"),/Gemini/)});
module.exports={app};
test('all eight recruits unlock from real achievements and remain switchable',()=>{const r=app();r(`for(let i=0;i<28;i++){const dt=addDays(parse('2026-11-01'),i),k=keyOf(dt);DD[k]=normDay({closed:true,done:Object.fromEntries(blocksFor(dt).map(b=>[b.id,true])),food:[{n:'meal',k:1550,p:115}],water:2500,acts:[{title:'family outing',status:'done'}]})}S.goals=[normGoal({title:'Long goal',milestones:[{title:'M',tasks:[1,2,3].map(i=>({title:'step '+i,done:'2026-11-01'}))}]})];syncCrew();`);assert.equal(r('CREW.every(c=>S.crew.unlocked[c.id])'),true);r(`for(const c of CREW)if(c.id!=='legacy')recruit(c.id)`);assert.equal(r('S.crew.events.length'),8);r(`DD={};LEDGER=null;`);assert.equal(r("switchMate('robin')"),true);assert.equal(r('S.crew.selected'),'robin');assert.equal(r('totals().gold'),0)});
test('crew cannot recruit from unearned or future achievements',()=>{const r=app();assert.equal(r("recruit('zoro')"),false);r(`DD['2099-01-01']=normDay({closed:true,water:2500});syncCrew();`);assert.equal(r('!!S.crew.unlocked.luffy'),false)});
test('friendship is capped across switching, undo and redo',()=>{const r=app();r(`const today=keyOf(new Date());DD[today]=normDay({closed:true});creditFriendship(today);syncCrew();recruit('luffy');creditFriendship(today);DD[today].closed=false;creditFriendship(today);DD[today].closed=true;creditFriendship(today);`);assert.equal(r('S.crew.friendship.legacy'),1);assert.equal(r('S.crew.friendship.luffy||0'),0);assert.equal(r('Object.keys(S.crew.bondDays).length'),1)});
test('crew save roundtrip retains recruitment and friendship',()=>{const r=app();r(`S.crew.recruited.robin=true;S.crew.unlocked.robin=true;S.crew.selected='robin';S.crew.friendship.robin=7;applyData(JSON.parse(JSON.stringify({S,DD})));`);assert.equal(r('S.crew.selected'),'robin');assert.equal(r('S.crew.friendship.robin'),7)});
test('nested invalid dates reject an import before replacing data',()=>{const r=app();assert.throws(()=>r(`applyData({S:{goals:[{title:'x',due:'2026-02-30'}]},DD:{}})`));assert.throws(()=>r(`applyData({S:{owned:{bandana:'broken'}},DD:{}})`))});
test('long goal steps survive backups with missing day shells',()=>{const r=app();r(`applyData({S:{goals:[{title:'x',milestones:[{title:'m',tasks:[{title:'step',done:'2026-01-01'},{title:'next'}]}]}]},DD:{}});`);assert.equal(r("dayXP('2026-01-01')"),25)});

test('world progress lifts from real saved missions, learning, insight and friendship',()=>{
  const r=app();
  r("applyData({S:{crew:{friendship:{legacy:3}}},DD:{'2026-11-29':{done:{arabic:true},study:{solved:[0]}}}})");
  assert.equal(r("islandReady(ISLANDS[0],voyageProgress('2026-12-01'))"),true);
  assert.equal(r("islandReady(ISLANDS[1],voyageProgress('2026-12-01'))"),false);
  r("S.voyage.insights['2026-11-29']='Take one small step';");
  assert.equal(r("islandReady(ISLANDS[1],voyageProgress('2026-12-01'))"),true);
  assert.equal(r("islandReady(ISLANDS[2],voyageProgress('2026-12-01'))"),false);
  r("S.voyage.treasures.harbor='2026-12-01';const copy=JSON.parse(JSON.stringify({S,DD}));applyData(copy)");
  assert.equal(r("S.voyage.treasures.harbor"),'2026-12-01');
  assert.equal(r("S.voyage.insights['2026-11-29']"),'Take one small step');
});
test('world feedback is shown only when the active island gains progress',()=>{
  const run=app();
  run("const today=keyOf(new Date());S.voyage.treasures.harbor=today;const start=voyageCheckpoint()");
  assert.equal(run("voyageCheckpointUpdate(start)"),null);
  run("day(today).study.drills=true");
  assert.equal(run("voyageCheckpointUpdate(start).text"),'מפרץ המילים · תרגיל ערבית מוצלח');
  run("const practiced=voyageCheckpoint();S.voyage.insights[keyOf(weekStart(new Date()))]='abc'");
  assert.equal(run("voyageCheckpointUpdate(practiced).label"),'למפת העולם');
  assert.equal(run("voyageCheckpointUpdate(voyageCheckpoint())"),null);
});
test('battle stages count each underlying completed objective once',()=>{
  const r=app();
  const status="battlePhases({c:stats},played).map(p=>p.status).join(',')";
  r("const stats={arabic:100,studio:100,goal:100};let played=0");
  assert.equal(r(status),'active,ahead,ahead');
  assert.equal(r("battlePhases({c:stats},played).some(p=>p.ready)"),false);
  r("Object.assign(stats,{workout:100,water:100,protein:100})");
  assert.equal(r("battlePhases({c:stats},played).findIndex(p=>p.ready)"),0);
  r("played=1");
  assert.equal(r(status),'passed,active,ahead');
  assert.equal(r("battlePhases({c:stats},played).findIndex(p=>p.ready)"),1);
  r("Object.assign(stats,{family:100,kids:100})");
  r("played=3");
  assert.equal(r(status),'passed,passed,passed');
  assert.equal(r("battlePhases({c:stats},played).every(p=>p.hits===p.total&&!p.ready)"),true);
});
test('Arabic review prioritizes misses until a later success',()=>{
  const r=app();
  r("DD['2026-11-29']=normDay({study:{missed:[0,0,999],solved:[1]}});");
  assert.equal(r("academyReview('2026-12-01',[0,1,2]).join(',')"),'0');
  r("DD['2026-11-30']=normDay({study:{solved:[0]}});");
  assert.equal(r("academyReview('2026-12-01',[0,1,2]).join(',')"),'2');
  assert.equal(r("academyReview('2026-12-01',[0,1]).join(',')"),'1');
});

test('rest preserves the hull and streak without spending an anchor',()=>{
  const r=app();
  r(`const now=new Date(),yesterday=keyOf(addDays(now,-1)),earlier=keyOf(addDays(now,-2));
    DD[earlier]=normDay({closed:true,done:Object.fromEntries(blocksFor(parse(earlier)).map(block=>[block.id,true]))});DD[yesterday]=normDay({rest:true});S.anchorsBought=1;applyAnchors()`);
  assert.equal(r('streak()'),1);
  assert.equal(r('anchorInv()'),1);
  assert.equal(r('weekHull(weekStart(parse(yesterday)))'),100);
});
test('spaced review separates exposure from mastery and blocks same-day promotion',()=>{
  const r=app();
  r("reviewWord('w0',true,parse('2026-12-01'));reviewWord('w0',true,parse('2026-12-01'));");
  assert.equal(r("S.voyage.academy.reviews.w0.level"),1);
  assert.equal(r("S.voyage.academy.reviews.w0.due"),'2026-12-02');
  r("reviewWord('w0',true,parse('2026-12-02'));reviewWord('w0',false,parse('2026-12-03'));");
  assert.equal(r("S.voyage.academy.reviews.w0.level"),0);
  assert.equal(r("S.voyage.academy.reviews.w0.due"),'2026-12-04');
});
test('news review preserves the high score and accepts only words in the original source',()=>{
  const r=app();
  r("const grade=normalizeNewsGrade({score:1,bestScore:3,headline:'أين الميناء؟',words:[{word:'أين',meaning:'איפה'},{word:'ماء',meaning:'מים'}]});");
  assert.equal(r('grade.words.length'),1);
  assert.equal(r('grade.words[0].word'),'أين');
  assert.equal(r('studyXP(normStudy({grade}))'),3);
});
test('a recruited crewmate develops friendship from specialty work while another is selected',()=>{
  const r=app();
  r("S.crew.recruited.zoro=true;for(const key of ['2026-11-29','2026-12-01','2026-12-04'])DD[key]=normDay({done:{workout:true}});");
  assert.equal(r("crewMissionDays(crewMember('zoro'),'2026-11-29','2026-12-04').length"),3);
  assert.equal(r("S.crew.selected"),'legacy');
  assert.equal(r("S.crew.friendship.zoro||0"),0);
});

test('normalizing long journals preserves every goal, milestone, step and meal',()=>{
  const run=app();
  run(`const milestones=Array.from({length:13},(_,i)=>({title:'Phase '+i,tasks:Array.from({length:18},(_,j)=>({title:'Step '+j}))}));
    const state=prepareData({v:3,S:{goals:Array.from({length:14},(_,i)=>({title:'Goal '+i,milestones}))},
      DD:{'2026-01-01':{food:Array.from({length:501},(_,i)=>({n:'Meal '+i,k:1,p:1}))}}});
    const restored=prepareData(JSON.parse(JSON.stringify(state)));`);
  assert.equal(run('restored.S.goals.length'),14);
  assert.equal(run('restored.S.goals[13].milestones.length'),13);
  assert.equal(run('restored.S.goals[13].milestones[12].tasks.length'),18);
  assert.equal(run("restored.DD['2026-01-01'].food[500].n"),'Meal 500');
});

test('a weekend idea can be scheduled only once per weekend',()=>{
  const run=app();
  run(`const week=parse('2026-11-29'),[friday,saturday]=weekendKeys(week);
    const idea={title:'טיול קצר'};`);
  assert.equal(run("planWeekendActivity(week,'2026-12-03',idea)"),false);
  assert.equal(run('planWeekendActivity(week,friday,idea)'),true);
  assert.equal(run("planWeekendActivity(week,saturday,{title:'  טיול   קצר  '})"),false);
  assert.equal(run('DD[friday].acts.length'),1);
});

test('new vocabulary XP is capped daily without subtracting old earned XP',()=>{
  const run=app();
  run(`const now=new Date(),key=keyOf(now);for(let i=0;i<15;i++)nextStudyWord(now)`);
  assert.equal(run('day(key).study.earned.length'),5);
  assert.equal(run('day(key).study.seen.length'),16);
  assert.equal(run('studyXP(normStudy({seen:[0,1,2,3,4,5],earned:[0,1,2,3,4,5]}))'),6);
});

test('the offline shell installs the versioned page resources and launcher icons',async()=>{
  const handlers=new Map(),requests=[];
  vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{
    URL,Request,
    self:{registration:{scope:'https://example.test/voyage-log/'},addEventListener:(name,fn)=>handlers.set(name,fn),skipWaiting(){}},
    caches:{open:async()=>({addAll:async entries=>requests.push(...entries)})}
  });
  await new Promise((resolve,reject)=>handlers.get('install')({waitUntil:work=>work.then(resolve,reject)}));
  const html=fs.readFileSync('index.html','utf8');
  const resources=[...html.matchAll(/(?:src|href)="([^"\s]+\.(?:js|css|png|webmanifest)\?v=\d+)"/g)].map(match=>match[1]);
  const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
  resources.push(...manifest.icons.map(icon=>icon.src));
  assert.ok(resources.length>=11);
  for(const resource of resources){
    const cached=requests.find(request=>request.url==='https://example.test/voyage-log/'+resource);
    assert.equal(cached?.cache,'reload',resource);
  }
});
test('boss HP phases use shared decimal thresholds',()=>{
  const run=app();
  assert.equal(run('battlePhaseFor(66.1)'),0);
  assert.equal(run('battlePhaseFor(66)'),1);
  assert.equal(run('battlePhaseFor(33.1)'),1);
  assert.equal(run('battlePhaseFor(33)'),2);
  assert.equal(run('battlePhaseFor(0)'),2);
});
test('Friday workouts are solo while past plans and workout credit are preserved',()=>{
  const run=app();
  const friday=run(`(()=>{
    const date=addDays(weekStart(new Date()),5);
    return keyOf(keyOf(date)<keyOf(new Date())?addDays(date,7):date);
  })()`);
  run(`
    const nextFriday=parse('${friday}'), oldFriday=keyOf(addDays(nextFriday,-7));
    const legacy=normPlan({title:'מעגל זוגי',main:[{name:'אימון זוגי'}],src:'gemini'});
    day('${friday}').plan=legacy;
    day(oldFriday).plan=legacy;
    day(oldFriday).done.workout=true;
  `);
  assert.equal(run(`blocksFor(nextFriday).find(block=>block.id==='workout').alt[0]`),'אימון רגיל');
  assert.equal(run(`planFor('${friday}').title`),'אימון שישי פשוט');
  assert.equal(run('planFor(oldFriday).title'),'מעגל זוגי');
  assert.equal(run('dayXP(oldFriday)'),40);
  run(`day('${friday}').plan=normPlan({title:'תוכנית אישית',main:[{name:'סקוואט'}],src:'gemini',solo:true})`);
  assert.equal(run(`planFor('${friday}').title`),'תוכנית אישית');
});
test('nutrition milestones survive corrections and legacy saves infer already reached ranges',()=>{
  const run=app();
  assert.equal(run('normDay({water:2500}).nutritionCelebrated.water'),true);
  assert.equal(run(`(()=>{
    const entry=normDay({water:2250});entry.water=2500;
    if(!recordNutritionMilestones(entry).includes('water'))return false;
    entry.water=2250;
    const restored=normDay(JSON.parse(JSON.stringify(entry)));
    restored.water=2500;
    return !recordNutritionMilestones(restored).includes('water');
  })()`),true);
  assert.equal(run("normDay({food:[{k:1550,p:127}]}).nutritionCelebrated.protein"),false);
});

test('tutor progression runs on distinct correct challenges, with two mistakes restoring words to review',()=>{
  const run=app();
  assert.deepEqual(JSON.parse(run(`JSON.stringify((()=>{
    const profile=normTutor({}),exercise={words:['شكرا'],arabic:'شكرا'};
    updateTutorProgress(profile,exercise,null,true,true);
    updateTutorProgress(profile,exercise,null,true,false);
    const afterRepeat=profile.consecutiveCorrect;
    updateTutorProgress(profile,exercise,null,true,true);
    const promoted=updateTutorProgress(profile,exercise,null,true,true);
    updateTutorProgress(profile,exercise,null,false,false);
    updateTutorProgress(profile,exercise,null,false,false);
    return {afterRepeat,promoted,level:profile.level,streak:profile.consecutiveCorrect,mastered:profile.masteredWords,weak:profile.weakWords};
  })())`)),{afterRepeat:1,promoted:true,level:2,streak:0,mastered:[],weak:['شكرا']});
});

test('learning bonuses are capped and old treasure history never silently adds a grant',()=>{
  const run=app();
  assert.equal(run(`tutorDayXP(normStudy({tutorSolved:['a','b','c','d','e','f','g','g','<script>']}))`),12);
  assert.equal(run(`(()=>{
    const today=keyOf(new Date());
    S.voyage=normVoyage({treasures:{harbor:today}});
    return totals().xp;
  })()`),0);
  assert.deepEqual(JSON.parse(run(`JSON.stringify((()=>{
    const today=keyOf(new Date());
    S.voyage=normVoyage({treasures:{harbor:today},treasureRewards:{harbor:true,words:true}});
    return totals();
  })())`)),{xp:20,gold:10,debt:0});
});
