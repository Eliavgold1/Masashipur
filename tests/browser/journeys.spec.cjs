const {test,expect}=require('@playwright/test');const AxeBuilder=require('@axe-core/playwright').default;
test.beforeEach(async({page})=>{await page.clock.install({time:new Date('2026-12-01T19:00:00+02:00')});await page.goto('./');});
test.afterEach(async({page})=>{await expect(page.locator('.status')).not.toContainText('הנתונים השמורים לא נטענו');});
async function room(page,id){
  if(await page.locator('#deckStation').isVisible()){
    if(await page.locator('#deckStationTitle').textContent()==='חדר המודיעין')await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'חזרה לסיפון'}).click();
  }
  if(!(await page.locator('#screen-deck').isVisible()))await page.locator('.bottom-nav [data-v=deck]').click();
  const scene={world:'.scene-prop[data-v=world]',academy:'.scene-prop[data-v=academy]',inspiration:'.scene-prop[data-v=inspiration]',battle:'.deck-tap[data-v=boss]',journal:'.deck-tap[data-v=captain]'};
  if(scene[id])await page.locator(scene[id]).click();
  if(id==='news'){
    await page.locator(scene.academy).click();
    await page.getByRole('button',{name:'חדר המודיעין',exact:true}).click();
  }
  if(id==='crew'||id==='mentor'){
    await page.locator(scene.journal).click();
    await page.locator('#deckStation [data-station-room=journal] [data-act=station][data-v='+id+']').click();
  }
  await expect(page.locator('#deckStation')).toBeVisible();
}

test('deck uses real stats, five RTL tabs and accessible mobile layout',async({page})=>{
  await expect(page.locator('#captainsDeck')).toContainText('סיפון הקפטן');await expect(page.locator('.weekly-stat')).toHaveCount(8);await expect(page.locator('.bottom-nav button')).toHaveCount(5);
  await expect(page.locator('[data-shot][data-visible]')).toHaveAttribute('src','assets/cinematic/duels/legacy-dusk.webp');
  await expect(page.locator('.deck-boss-hp progress')).toHaveAttribute('value','100');
  expect(await page.locator('.captains-deck + .deck-console > .next-quest').count()).toBe(1);
  expect(await page.locator('#captainsDeck img[src]').evaluateAll(async images=>{
    await Promise.all(images.map(image=>image.decode()));
    return images.every(image=>image.naturalWidth>0);
  })).toBe(true);
  expect(await page.locator('html').getAttribute('dir')).toBe('rtl');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(const id of ['tasks','kitchen','voyages','shipyard','settings','deck']){await page.locator(`header [data-act=screen][data-v=${id}],.bottom-nav [data-act=screen][data-v=${id}]`).first().click();await expect(page.locator(`#screen-${id}`)).toBeVisible()}
  await page.screenshot({path:`test-results/deck-${test.info().project.name}.png`,fullPage:true});
});
test('premium deck keeps characters and controls distinct at all review widths',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','Responsive framing is covered in the mobile project');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{
    S.crew.unlocked.luffy=S.crew.recruited.luffy=true;
    switchMate('luffy'); renderDeck();
  });
  const shots=['dusk','waves','moon'];
  for(const width of [320,360,375,393,430,768,1440]){
    await page.setViewportSize({width,height:852});
    for(const [index,name] of shots.entries()){
      await page.evaluate(index=>chooseDeckScene(index),index);
      await expect(page.locator('.captains-deck')).toHaveAttribute('data-scene',name);
      const layout=await page.locator('.captains-deck').evaluate(scene=>{
        const image=scene.querySelector('.deck-scene-image').getBoundingClientRect();
        const destinations=scene.querySelector('.deck-shortcuts').getBoundingClientRect();
        const hold=document.querySelector('.weekly-cargo');
        const boss=hold.querySelector('.deck-boss-label').getBoundingClientRect();
        const hp=hold.querySelector('.deck-boss-hp progress').getBoundingClientRect();
        const route=hold.querySelector('.weekly-route').getBoundingClientRect();
        const shortcuts=[...scene.querySelectorAll('.deck-shortcuts button')].map(el=>el.getBoundingClientRect());
        const hotspots=[...scene.querySelectorAll('.deck-tap')].map(el=>el.getBoundingClientRect());
        return {
          noOverflow:document.documentElement.scrollWidth<=innerWidth,
          shortcutsFit:shortcuts.every((box,index)=>box.width>=44&&box.height>=44&&
            box.left>=destinations.left-1&&box.right<=destinations.right+1&&(!index||shortcuts[index-1].left-box.right>=-1)),
          artFits:hotspots.length===3&&hotspots.every(box=>box.width>=44&&box.height>=44&&
            box.left>=image.left-1&&box.right<=image.right+1&&box.bottom<=image.bottom+1),
          controlsFit:!scene.querySelector('.deck-scene-controls,.deck-boss-label')&&destinations.top>=image.bottom-1&&
            hold.getBoundingClientRect().top>=destinations.bottom-1&&boss.bottom<=route.top,
          hpFits:hp.width>=boss.width*.45
        };
      });
      expect(layout, JSON.stringify({width,name,...layout})).toMatchObject({
        noOverflow:true,shortcutsFit:true,artFits:true,controlsFit:true,hpFits:true
      });
      if(index===0||width===393){
        await page.locator('.captains-deck img[src]').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
        await page.locator('#captainsDeck').screenshot({
          path:testInfo.outputPath(`deck-${width}-${index}.jpg`),type:'jpeg',quality:84,animations:'disabled'
        });
      }
    }
  }
});
test('illustrated destinations and treasure hold respond to real progress',async({page})=>{
  await page.setViewportSize({width:393,height:852});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.deck-shortcuts button')).toHaveCount(3);
  const card=page.locator('.deck-shortcuts button').first();
  await expect(card).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(card).toHaveCSS('min-height','44px');
  await expect(page.locator('.deck-scene-image [data-shot][data-visible]')).toHaveCount(1);
  await expect(page.locator('.deck-scene-image video,.deck-scene-image .deck-actor')).toHaveCount(0);
  await expect(page.locator('.deck-scene-controls')).toHaveCount(0);
  await expect(page.locator('.weekly-cargo')).toHaveCSS('background-image',/treasure-hold\.webp/);
  const sword=page.locator('.weekly-cargo').getByRole('button',{name:'לזירת הקרב',exact:true});
  await expect(sword).toHaveText('');
  await expect(sword).toHaveCSS('height','60px');
  await expect(sword.locator('img')).toHaveCSS('width','56px');
  await expect(page.locator('.deck-boss-label')).toHaveCSS('background-image','none');
  await sword.click();
  await expect(page.locator('#deckStation [data-station-room=battle]')).toBeVisible();
  await page.getByRole('button',{name:'חזרה לסיפון'}).click();
  await expect(page.locator('.weekly-date-range')).toHaveText('29.11–5.12');
  await expect(page.locator('.weekly-route-progress')).toHaveAttribute('value','0');
  await expect(page.locator('.weekly-route [data-stage=active]')).toHaveCount(1);
  await expect(page.locator('.weekly-route [data-stage=locked]')).toHaveCount(3);
  await page.locator('#deckWeeklyGoals').click();
  await expect(page.locator('.weekly-categories')).toBeVisible();
  const incomplete=page.locator('.weekly-stat[data-done=false]').first();
  await expect(incomplete.locator('.weekly-icon img')).toHaveCSS('opacity','0.7');
  await expect(incomplete.locator('b')).toHaveCSS('opacity','1');

  const pressScale=control=>control.evaluate(button=>{
    const transform=getComputedStyle(button).transform;
    return transform==='none'?1:new DOMMatrixReadOnly(transform).a;
  });
  for(const control of [page.locator('.deck-shortcuts button').first(),page.locator('.bottom-nav button').first()]){
    await control.scrollIntoViewIfNeeded();
    const box=await control.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();
    await expect.poll(()=>pressScale(control)).toBeCloseTo(.94,2);
    await page.mouse.move(0,0);
    await page.mouse.up();
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  const control=page.locator('.bottom-nav button').first();
  const box=await control.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  expect(await pressScale(control)).toBe(1);
  await page.mouse.up();

  await page.clock.setSystemTime(new Date('2026-12-05T19:00:00+02:00'));
  await page.evaluate(()=>{
    const week=weekStart(new Date());
    for(let index=0;index<5;index++){
      const entry=day(keyOf(addDays(week,index)));
      entry.water=2500;
      entry.food=[{n:'meal',k:1550,p:115,q:'',src:'manual'}];
    }
    renderDeck();
  });
  await expect(page.locator('.weekly-goals')).toHaveAttribute('open','');
  await expect(page.locator('.weekly-route-progress')).toHaveAttribute('value','25');
  await expect(page.locator('.weekly-route [data-stage=passed]')).toHaveText(/נמל המוצא/);
  await expect(page.locator('.weekly-route [aria-current=step]')).toHaveText(/אי השונית/);
  const completed=page.locator('.weekly-stat[data-done=true]').filter({hasText:'מים'});
  await expect(completed.locator('.weekly-icon')).toHaveCSS('border-top-color','rgb(16, 185, 129)');
  await expect(completed.locator('.weekly-icon img')).toHaveCSS('opacity','1');
});

test('deck interactions, Arabic practice and weekly quotes retain their progress',async({page})=>{
  const headline='فرق الإغاثة توزع المياه في غزة';
  await page.route('**/news-feed/data/gaza-headline.json',route=>route.fulfill({json:{
    headline,link:'https://t.me/ajanews/123',published:'2026-12-01T11:00:00Z'
  }}));
  await page.route('https://generativelanguage.googleapis.com/**',route=>route.fulfill({json:{
    candidates:[{content:{parts:[{text:JSON.stringify({score:2,feedback:'המשמעות ברורה.',example:'צוותי הסיוע מחלקים מים בעזה.'})}]}}]
  }}));
  await page.evaluate(()=>{localStorage.setItem(KEYLS,'test-only');S.cfg.aiConsent=true;save()});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  await room(page,'journal');
  await expect(page.locator('#deckStationTitle')).toHaveText('יומן הקפטן');
  await page.keyboard.press('Escape');
  await expect(page.locator('.deck-tap[data-v=captain]')).toBeFocused();
  await page.locator('.deck-tap[data-v=mate]').click();
  await expect(page.locator('#screen-tasks')).toBeVisible();
  await room(page,'battle');
  await expect(page.locator('#deckStationTitle')).toHaveText('זירת הקרב');
  await room(page,'academy');

  const word=page.locator('#studyNextWord [lang=ar]');
  const original=await word.textContent();
  await page.locator('#studyNextWord').click();
  const learned=await word.textContent();
  expect(learned).not.toBe(original);
  const rightAnswer=await page.evaluate(()=>quizRound.word);
  await page.locator('#studyAnswer-'+rightAnswer).click();
  await expect(page.locator('.study-feedback')).toContainText('נכון');

  await room(page,'news');
  await expect(page.locator('.study-headline')).toHaveText(headline);
  await page.locator('#studyTranslation').fill('צוותי הסיוע חילקו מים בעזה.');
  await page.getByRole('button',{name:'בדיקת תרגום'}).click();
  await expect(page.locator('.study-result')).toContainText('ציון 2 מתוך 3 XP');

  await room(page,'inspiration');
  await page.locator('#inspirationQuotes summary').click();
  const quote=page.locator('#studyNextQuote span').first();
  const firstQuote=await quote.textContent();
  await page.locator('#studyNextQuote').click();
  const secondQuote=await quote.textContent();
  expect(secondQuote).not.toBe(firstQuote);

  await page.reload();
  await room(page,'academy');
  await expect(word).toHaveText(learned);
  await room(page,'inspiration');
  await expect(quote).toHaveText(secondQuote);
  await room(page,'news');
  await expect(page.locator('.study-result')).toBeVisible();
  expect(await page.evaluate(()=>dayXP(keyOf(new Date())))).toBe(4);
  const study=await page.evaluate(()=>day(keyOf(new Date())).study);
  expect(study.earned).toHaveLength(1);
  expect(study.solved).toHaveLength(1);
  await page.locator('#deckStudy').screenshot({path:test.info().outputPath('deck-study.png')});
});
test('the deck rotates automatically and Settings can pause the carousel',async({page})=>{
  const deck=page.locator('.captains-deck');
  await expect(deck).toHaveAttribute('data-motion-active','');
  for(const scene of ['waves','moon','dusk']){
    await page.clock.fastForward(10100);
    await expect(deck).toHaveAttribute('data-scene',scene);
    await expect(deck.locator('[data-shot][data-visible]')).toHaveAttribute('src',
      'assets/cinematic/duels/legacy-'+scene+'.webp');
  }
  await page.locator('header [data-v=settings]').click();
  await page.locator('#c-deck-autoplay').uncheck();
  await page.locator('#cfgForm button[type=submit]').click();
  await page.locator('.bottom-nav [data-v=deck]').click();
  await page.clock.fastForward(21000);
  await expect(deck).toHaveAttribute('data-scene','dusk');
  await page.reload();
  await page.locator('header [data-v=settings]').click();
  await expect(page.locator('#c-deck-autoplay')).not.toBeChecked();
  await page.locator('#c-deck-autoplay').check();
  await page.locator('#cfgForm button[type=submit]').click();
  await page.locator('.bottom-nav [data-v=deck]').click();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(deck).not.toHaveAttribute('data-motion-active','');
  await page.clock.fastForward(21000);
  await expect(deck).toHaveAttribute('data-scene','dusk');
});
test('cinematic artwork stays intact on rest days and across weekly bosses',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const deck=page.locator('.captains-deck'),frame=deck.locator('[data-visible]');
  await page.evaluate(()=>{
    S.crew.unlocked.luffy=S.crew.recruited.luffy=true;
    switchMate('luffy');
    day(keyOf(new Date())).rest=true;
    renderDeck();
  });
  await expect(frame).toHaveAttribute('src','assets/cinematic/duels/luffy-dusk.webp');
  await page.evaluate(()=>{
    const original=weekStats;
    weekStats=date=>({...original(date),beaten:true,frac:1,hp:0});
    bossFor=()=>BOSSES.find(boss=>boss.id==='doomscroll');
    renderDeck();
  });
  await expect(frame).toHaveAttribute('src','assets/cinematic/duels/luffy-dusk.webp');
  await expect(deck.locator('.deck-scene-image img:visible')).toHaveCount(1);
  await expect(deck.locator('video')).toHaveCount(0);
  await expect(page.locator('#deckBossName')).toHaveText('אדמירל גלילה');
  await page.locator('.deck-boss-link').click();
  await expect(page.locator('#voyageEncounterBoss')).toHaveText('אדמירל גלילה');
});

test('a slow cinematic image never reveals the old scene layers',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const deck=page.locator('.captains-deck');
  await page.evaluate(()=>{
    const original=HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode=function(){
      const decoded=original.call(this);
      return this.dataset.shot==='waves'?decoded.then(()=>new Promise(resolve=>{window.revealWaves=resolve;})):decoded;
    };
    chooseDeckScene(1);
  });
  await expect(deck.locator('.deck-scene-image img:visible')).toHaveAttribute('data-shot','dusk');
  await expect(deck.locator('.deck-scene-image img:visible')).toHaveCount(1);
  await expect.poll(()=>page.evaluate(()=>typeof window.revealWaves)).toBe('function');
  await page.evaluate(()=>window.revealWaves());
  await expect(deck.locator('.deck-scene-image img:visible')).toHaveAttribute('data-shot','waves');
  await expect(deck.locator('.deck-scene-image img:visible')).toHaveCount(1);
});

test('each first mate can play every short cinematic battle',async({page})=>{
  await page.setViewportSize({width:393,height:852});
  await page.emulateMedia({reducedMotion:'no-preference'});
  const shots=await page.evaluate(async()=>{
    const shots=[];
    for(const mate of CREW){
      S.crew.unlocked[mate.id]=S.crew.recruited[mate.id]=true;
      switchMate(mate.id);
      renderDeck();
      for(const [index,scene] of DECK_SCENES.entries()){
        chooseDeckScene(index);
        const deck=document.querySelector('.captains-deck');
        const art=deck.querySelector('.deck-duel [data-shot='+scene.id+']');
        await art.decode();
        const effects=deck.querySelector('[data-fx='+scene.id+']');
        const animations=[art,...effects.children].map(el=>el.getAnimations()[0]);
        shots.push({
          source:art.getAttribute('src'),expected:mate.id+'-'+scene.id+'.webp',
          visible:art.hasAttribute('data-visible')&&deck.querySelectorAll('[data-shot][data-visible]').length===1,
          running:animations.every(animation=>animation?.playState==='running'),
          lengths:animations.map(animation=>animation?.effect.getTiming().duration)
        });
      }
    }
    return shots;
  });
  expect(shots).toHaveLength(27);
  for(const shot of shots){
    expect(shot.source).toContain('/'+shot.expected);
    expect(shot.visible).toBe(true);
    expect(shot.running).toBe(true);
    expect(shot.lengths.every(length=>length>=5000&&length<=6000)).toBe(true);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('[data-shot=moon]')).toHaveCSS('animation-name','none');
  await expect(page.locator('[data-fx=moon] i')).toHaveCSS('opacity','0');
  await expect(page.locator('.captains-deck')).not.toHaveAttribute('data-battle-motion','');
});

test('quest, kitchen, undo, day closure, recruitment and reload preserve data',async({page})=>{
  await page.locator('[data-act=deckdone]').click();await expect(page.locator('#xptxt')).toContainText('20 XP');
  await page.locator('header [data-act=screen][data-v=kitchen],.bottom-nav [data-act=screen][data-v=kitchen]').first().click();await page.locator('#f-text').fill('1,5 כוסות חלב');await page.locator('#foodForm button[type=submit]').click();await expect(page.locator('.foods li')).toHaveCount(1);await expect(page.locator('.foods')).toContainText('216');await page.locator('[data-act=water][data-v="500"]').click();
  await page.locator('header [data-act=screen][data-v=deck],.bottom-nav [data-act=screen][data-v=deck]').first().click();await room(page,'journal');await page.locator('#m-debrief').click();await page.locator('[data-act=close][data-v="1"]').click();
  await page.keyboard.press('Escape');
  await page.locator('.bottom-nav [data-v=shipyard]').click();
  await page.getByRole('button',{name:'הצוות',exact:true}).click();
  await page.locator('[data-act=recruit][data-v=luffy]').click();await expect(page.locator('#recruitEvent')).toBeVisible();await page.locator('[data-act=closerecruit]').click();
  await page.locator('[data-act=selectmate][data-v=legacy]').click();await page.locator('[data-act=selectmate][data-v=luffy]').click();await page.reload();await expect(page.locator('.captains-deck')).toHaveAttribute('data-duel-crew','luffy');await expect(page.locator('[data-shot][data-visible]')).toHaveAttribute('src','assets/cinematic/duels/luffy-dusk.webp');
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('voyage-log-v1')));expect(state.S.crew.recruited.luffy).toBe(true);expect(state.DD['2026-12-01'].water).toBe(500);expect(state.DD['2026-12-01'].food[0].k).toBe(216);
});
test('future closing is unavailable and equipment avatar refreshes',async({page})=>{
  await page.locator('header [data-act=screen][data-v=tasks],.bottom-nav [data-act=screen][data-v=tasks]').first().click();await page.locator('[data-act=nav][data-v="1"]').click();await page.locator('header [data-act=screen][data-v=deck],.bottom-nav [data-act=screen][data-v=deck]').first().click();await room(page,'journal');await page.locator('#m-debrief').click();await expect(page.locator('[data-act=close]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{S.owned.bandana='2026-01-01';save();render()});await page.locator('header [data-act=screen][data-v=shipyard],.bottom-nav [data-act=screen][data-v=shipyard]').first().click();await page.locator('[data-act=tab][data-v=hat]').click();await page.locator('[data-act=equip][data-v=bandana]').click();await expect(page.locator('#avatarImg')).toHaveAttribute('src','assets/captain/webp/face-neutral.webp');await expect(page.locator('#avatarImg')).toHaveAttribute('data-hat','bandana');
  await expect(page.getByRole('group',{name:'ציוד בשימוש'})).toContainText('בנדנה אדומה');
});
test('section pickers separate activities and preserve navigation from the game',async({page})=>{
  const old=await page.evaluate(()=>localStorage.getItem('voyage-log-v1'));
  await page.locator('.bottom-nav [data-v=voyages]').click();
  await expect(page.locator('#map')).toBeVisible();
  await page.getByRole('button',{name:'יעדים אישיים'}).click();
  await expect(page.locator('#goalForm')).toBeVisible();
  await expect(page.locator('#map')).toBeHidden();
  await page.getByRole('button',{name:'סוף השבוע'}).click();
  await expect(page.locator('#weekend')).toBeVisible();
  await expect(page.locator('#goalForm')).toBeHidden();
  await room(page,'world');
  await page.getByRole('button',{name:'מפת השבוע',exact:true}).click();
  await expect(page.locator('#map')).toBeVisible();
  await page.locator('.bottom-nav [data-v=tasks]').click();
  await page.locator('#taskNutrition summary').click();
  await page.getByRole('button',{name:'ליומן המטבח'}).click();
  await expect(page.locator('#food')).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('voyage-log-v1'))).toBe(old);
});
test('invalid import leaves storage unchanged and hostile IDs cannot inject markup',async({page})=>{
  const old=await page.evaluate(()=>localStorage.getItem('voyage-log-v1'));await page.locator('header [data-act=screen][data-v=settings],.bottom-nav [data-act=screen][data-v=settings]').click();
  await page.locator('#importFile').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'voyage-log',S:{},DD:{'2026-12-01':{food:[null]}}}))});await expect(page.locator('#importAsk')).toContainText('לא גיבוי');expect(await page.evaluate(()=>localStorage.getItem('voyage-log-v1'))).toBe(old);
  const data={app:'voyage-log',v:2,S:{goals:[{id:'" onmouseover="alert(1)',title:'מטרה',milestones:[{id:'"',title:'שלב',tasks:[{id:'"',title:'צעד'}]}]}]},DD:{}};
  await page.locator('#importFile').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await page.locator('[data-act=doimport]').click();await expect(page.locator('[onmouseover]')).toHaveCount(0);
});
test('overnight rollover follows today and respects browsing history',async({page})=>{
  await page.clock.fastForward(8*60*60*1000);await expect(page.locator('#today')).toContainText('2 בדצמבר');await page.locator('header [data-act=screen][data-v=tasks],.bottom-nav [data-act=screen][data-v=tasks]').first().click();await expect(page.locator('#dayLabel')).toContainText('2 בדצמבר');await page.locator('[data-act=nav][data-v="-1"]').click();await page.clock.fastForward(24*60*60*1000);await expect(page.locator('#dayLabel')).toContainText('1 בדצמבר');
});
test('offline PWA reloads a cached subpath and all tabs',async({page,context})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await expect(page.locator('#captainsDeck')).toContainText('סיפון הקפטן');
  await page.evaluate(()=>{
    S.crew.unlocked.robin=S.crew.recruited.robin=true;
    switchMate('robin');renderDeck();chooseDeckScene(1);
  });
  const art=page.locator('[data-shot][data-visible]');
  await expect(art).toHaveAttribute('src','assets/cinematic/duels/robin-waves.webp');
  expect(await art.evaluate(image=>image.naturalWidth)).toBeGreaterThan(0);
  await page.locator('.bottom-nav [data-v=shipyard]').click();
  await page.getByRole('button',{name:'הצוות',exact:true}).click();
  await expect(page.locator('.crew-card').first()).toBeVisible();
  await expect(page.locator('.crew-card')).toHaveCount(9);await context.setOffline(false);
});
test('keyboard, reduced motion and contrast audit across screens',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.keyboard.press('Tab');await expect(page.locator('.skip-link')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('#appMain')).toBeFocused();
  for(const id of ['deck','tasks','kitchen','voyages','shipyard','settings']){await page.locator(`header [data-act=screen][data-v=${id}],.bottom-nav [data-act=screen][data-v=${id}]`).first().click();const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))).toEqual([])}
  expect(await page.locator('[data-shot][data-visible]').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
  expect(await page.locator('video').evaluateAll(vs=>vs.every(v=>v.paused))).toBe(true);
});
test('AI timeout restores local food fallback without duplicate writes',async({page})=>{
  await page.evaluate(()=>{localStorage.setItem(KEYLS,'test-only');S.cfg.aiConsent=true;save()});
  await page.route('https://generativelanguage.googleapis.com/**',route=>new Promise(()=>{}));
  await page.locator('.bottom-nav [data-v=kitchen]').click();await page.locator('#f-text').fill('2 ביצים');await page.locator('#foodForm button[type=submit]').click();
  await page.clock.fastForward(21000);await expect(page.locator('.foods li')).toHaveCount(1);await expect(page.locator('#foodForm')).toContainText('הטבלה המובנית');await expect(page.locator('#foodForm button[type=submit]')).toBeEnabled();
});
test('stale AI food response cannot write after import/reset or date navigation',async({page})=>{
  let release;await page.route('https://generativelanguage.googleapis.com/**',async route=>{await new Promise(r=>release=r);try{await route.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify({items:[{name:'late',kcal:100,protein:10}]})}]}}]}})}catch{}});
  await page.evaluate(()=>{localStorage.setItem(KEYLS,'test-only');S.cfg.aiConsent=true;save()});await page.locator('.bottom-nav [data-v=kitchen]').click();await page.locator('#f-text').fill('late meal');await page.locator('#foodForm button[type=submit]').click();await expect.poll(()=>!!release).toBe(true);
  await page.locator('.bottom-nav [data-v=tasks]').click();await page.locator('[data-act=nav][data-v="-1"]').click();release();await page.clock.fastForward(1000);expect(await page.evaluate(()=>Object.values(DD).flatMap(d=>d.food).length)).toBe(0);
});
test('legacy migration retains data and equipment, and exports exclude keys',async({page})=>{
  await page.evaluate(()=>{localStorage.setItem('voyage-log-v1',JSON.stringify({S:{v:2,owned:{bandana:'2026-11-01'},eq:{hat:'bandana'},cfg:{mate:'הקצין הוותיק'}},DD:{'2026-11-30':{done:{arabic:true},water:500,food:[{n:'ארוחה',k:500,p:20}],refl:{win:'הצלחתי'},closed:true}}}));localStorage.setItem('voyage-gemini-key','never-export-this')});await page.reload();await expect(page.locator('#avatarImg')).toHaveAttribute('src','assets/captain/webp/face-neutral.webp');await expect(page.locator('#avatarImg')).toHaveAttribute('data-hat','bandana');expect(await page.evaluate(()=>DD['2026-11-30'].refl.win)).toBe('הצלחתי');
  await page.locator('header [data-v=settings]').click();const download=page.waitForEvent('download');await page.locator('[data-act=export]').click();const stream=await(await download).createReadStream();let out='';for await(const b of stream)out+=b;expect(out).not.toContain('never-export-this');expect(JSON.parse(out).S.crew.selected).toBe('legacy');
});

test('a task, Arabic review and weekly insight open the next two treasures',async({page})=>{
  await room(page,'world');
  await expect(page.locator('[data-act=v3treasure][data-v=harbor]')).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.locator('[data-act=deckdone]').click();
  await expect(page.locator('#deckVoyageReaction')).toContainText('נמל המוצא מוכן לגילוי');
  await page.locator('#deckVoyageReaction').getByRole('button',{name:'למפת העולם'}).click();
  await expect(page.locator('.world-stop[data-v=harbor]')).toHaveAttribute('data-ready','true');
  await page.locator('[data-act=v3treasure][data-v=harbor]').click();
  await expect(page.getByRole('dialog',{name:'מצפן היומן'})).toBeVisible();
  await expect(page.locator('#treasureReward')).toContainText('+20 XP');
  await expect(page.locator('#treasureReward')).toContainText('+10 זהב');
  await page.getByRole('button',{name:'חזרה למפה',exact:true}).click();
  await expect(page.locator('#deckVoyage')).toContainText('מצפן היומן');
  await room(page,'academy');
  await page.locator('#studyNextWord').click();
  const answer=await page.evaluate(()=>quizRound.word);
  await page.locator('#studyAnswer-'+answer).click();
  await expect(page.locator('#stationVoyageReaction')).toContainText('רובין');
  await expect(page.locator('#stationVoyageReaction')).toContainText('תרגיל ערבית מוצלח');
  await expect(page.locator('#stationVoyageReaction')).toBeInViewport();
  await expect(page.locator('#deckVoyageReaction')).toBeHidden();
  await room(page,'world');
  await page.locator('.world-stop[data-v=words]').click();
  await expect(page.locator('[data-act=v3treasure][data-v=words]')).toBeDisabled();
  await room(page,'inspiration');
  await page.locator('#voyageInsight').fill('לתרגל מילה אחת בכל ערב');
  await page.locator('#voyageSaveInsight').click();
  await expect(page.locator('#voyageInsightStatus')).toContainText('התובנה נשמרה בספרייה.');
  const inRoom=page.locator('#stationVoyageReaction');
  await expect(inRoom).toContainText('מפרץ המילים מוכן לגילוי');
  await inRoom.getByRole('button',{name:'למפת העולם'}).click();
  await page.locator('[data-act=v3treasure][data-v=words]').click();
  await expect(page.getByRole('dialog',{name:'מפת הגאות'})).toBeVisible();
  await expect(page.locator('#treasureReward')).toContainText('+20 XP');
  expect(await page.evaluate(()=>treasureXP(keyOf(new Date())))).toBe(40);
  await page.getByRole('button',{name:'חזרה למפה',exact:true}).click();
  await page.reload();
  await room(page,'world');
  await page.locator('.world-stop[data-v=words]').click();
  await expect(page.locator('#deckVoyage')).toContainText('מפת הגאות');
  await room(page,'inspiration');
  await page.locator('#voyageLibrary summary').click();
  await expect(page.locator('.voyage-library')).toContainText('לתרגל מילה אחת בכל ערב');
  await room(page,'mentor');
  await page.locator('#voyageMentorFocus').selectOption('study');
  await page.locator('#voyageMentor').click();
  await expect(page.locator('.voyage-line').last()).toContainText('משחק התרגום');
  await page.locator('#deckVoyage [data-act=adventurefollow][data-v=academy]').click();
  await expect(page.locator('#deckStationTitle')).toHaveText('האקדמיה של רובין');
  if(test.info().project.name==='mobile'){
    await room(page,'world');
    for(const width of [320,393,430]){
      await page.setViewportSize({width,height:852});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.locator('.world-stop img').evaluateAll(images=>Promise.all(images.map(image=>{image.loading='eager';return image.decode()})));
      await page.locator('#deckVoyage').screenshot({path:test.info().outputPath('voyage-'+width+'.png')});
    }
  }
});

test('weekly crew maneuvers become playable in order and are saved',async({page})=>{
  await page.clock.setSystemTime(new Date('2026-12-05T19:00:00+02:00'));
  await page.reload();
  await page.evaluate(()=>{
    const week=weekStart(new Date());
    for(let offset=0;offset<=new Date().getDay();offset++){
      const date=addDays(week,offset);
      const entry=day(keyOf(date));
      for(const block of blocksFor(date))entry.done[block.id]=true;
      entry.water=2500;
      entry.food=[{n:'meal',k:1550,p:115,q:'',src:'manual'}];
    }
    save();
    render();
  });
  await room(page,'battle');
  const encounter=page.locator('.voyage-encounter');
  const move=encounter.locator('#voyageStrike');
  await expect(move).toHaveText('ייצוב הספינה');
  await expect(page.locator('[data-act=v3strike]')).toHaveCount(1);
  await page.evaluate(()=>document.fonts.ready);
  await expect.poll(()=>encounter.evaluate(arena=>{
    const boss=arena.querySelector('.voyage-battle img').getBoundingClientRect();
    const action=arena.querySelector('#voyageStrike').getBoundingClientRect();
    return action.top>boss.bottom?
      Math.abs(boss.left+boss.width/2-action.left-action.width/2):Infinity;
  })).toBeLessThan(3);
  await move.click();
  await expect(page.locator('.encounter-captain')).toHaveAttribute('data-captain-motion','defense');
  await expect(page.locator('.voyage-phases [data-phase=passed]')).toHaveCount(1);
  await expect(page.locator('.voyage-phases [data-phase=active]')).toContainText('פריצת ההגנה');
  await page.reload();
  await room(page,'battle');
  await expect(page.locator('.voyage-phases [data-phase=passed]')).toHaveCount(1);
});
test('the Gemini mentor receives aggregate counts and keeps private insights local',async({page})=>{
  await page.evaluate(()=>{
    localStorage.setItem('voyage-gemini-key','test-key');
    S.cfg.aiConsent=true;
    S.voyage.insights[keyOf(weekStart(new Date()))]='private journal note';
    save();
    render();
  });
  await page.route('https://generativelanguage.googleapis.com/**',async route=>{
    const prompt=route.request().postDataJSON().contents[0].parts[0].text;
    expect(prompt).toContain('Weekly completed counts:');
    expect(prompt).not.toContain('private journal note');
    await route.fulfill({json:{candidates:[{content:{parts:[{text:'{"advice":"בחרו צעד קטן אחד להיום."}'}]}}]}});
  });
  await room(page,'mentor');
  await page.locator('#voyageMentor').click();
  await expect(page.locator('.voyage-line').last()).toHaveText('בחרו צעד קטן אחד להיום.');
});

test('academy unlocks the next lesson through all four interactive exercises',async({page})=>{
  await room(page,'academy');
  const next=page.locator('[data-act=academyLesson][data-v="1"]');
  await expect(next).toBeDisabled();
  await expect(page.locator('#academyModes')).not.toHaveAttribute('open','');
  await expect(page.locator('[data-act=academyLessonChoice][data-v="0"]')).toBeInViewport();
  await page.locator('[data-act=academyLessonChoice][data-v="0"]').click();
  await expect(page.locator('#lessonProgress')).toHaveAttribute('value','1');
  await page.locator('#academyNext').click();
  await page.locator('#academyAnswer').fill('שלום, קוראים לי');
  await page.locator('#academyDrill button').click();
  await expect(page.locator('#academyAnswer')).toHaveValue('שלום, קוראים לי');
  await expect(page.locator('#academyFeedback')).toContainText('רמז');
  await page.locator('#academyModes summary').click();
  await expect(page.locator('[data-act=academyMode][data-v=choice]')).toContainText('✓');
  await page.locator('#academyAnswer').fill('שלום, קוראים לי נור.');
  await page.locator('#academyDrill button').click();
  await page.locator('[data-act=academyMode][data-v=sentence]').click();
  await page.locator('#academyAnswer').fill('نُور');
  await page.locator('#academyDrill button').click();
  await page.locator('[data-act=academyMode][data-v=pairs]').click();
  for(const index of [0,1,2]){
    await page.locator(`[data-act=academyPair][data-side=ar][data-v="${index}"]`).click();
    await page.locator(`[data-act=academyPair][data-side=he][data-v="${index}"]`).click();
  }
  await expect(page.getByRole('dialog',{name:'השיעור הושלם!'})).toBeVisible();
  await page.locator('#lessonComplete button').click();
  await expect(next).toBeEnabled();
  await page.reload();
  await room(page,'academy');
  await expect(next).toHaveAttribute('aria-pressed','true');
});

test('news retry keeps attribution and maximum XP, and vocabulary requires a click',async({page})=>{
  const headline='قال المتحدث إن الميناء مفتوح';
  await page.route('**/news-feed/data/gaza-headline.json',route=>route.fulfill({json:{
    headline,link:'https://t.me/ajanews/123',published:'2026-12-01T11:00:00Z'
  }}));
  let calls=0;
  await page.route('https://generativelanguage.googleapis.com/**',route=>{
    const score=calls++?1:3;
    const result={score,feedback:'הקפידו על מקור האמירה.',example:'הדובר אמר שהנמל פתוח.',
      rubric:{understanding:'זוהה הדובר.',accuracy:'המידע על הנמל נשמר.',vocabulary:'ميناء פירושו נמל.',phrasing:'המשפט זורם.'},
      words:[{word:'الميناء',meaning:'הנמל'}]};
    return route.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]}});
  });
  await page.evaluate(()=>{localStorage.setItem(KEYLS,'test-only');S.cfg.aiConsent=true;save()});
  await page.reload();
  await room(page,'news');
  await expect(page.locator('.study-headline')).toHaveText(headline);
  await page.locator('#studyTranslation').fill('הדובר אמר שהנמל פתוח.');
  await page.getByRole('button',{name:'בדיקת תרגום'}).click();
  await expect(page.locator('.news-rubric dt')).toHaveCount(4);
  await expect(page.getByRole('link',{name:'המקור בטלגרם'})).toHaveAttribute('href','https://t.me/ajanews/123');
  expect(await page.evaluate(()=>Object.keys(S.voyage.academy.newsWords).length)).toBe(0);
  await page.locator('[data-act=studyaddword]').click();
  await page.locator('#studyRetry').click();
  await page.locator('#studyTranslation').fill('הנמל פתוח.');
  await page.getByRole('button',{name:'בדיקת תרגום'}).click();
  await expect(page.locator('.study-result')).toContainText('ציון 1 מתוך 3 XP');
  expect(await page.evaluate(()=>dayXP(keyOf(new Date())))).toBe(3);
  await room(page,'academy');
  await page.locator('#academyModes summary').click();
  await page.locator('[data-act=academyMode][data-v=newsword]').click();
  await expect(page.locator('#academyDrill [lang=ar]')).toHaveText('الميناء');
});

test('chapter navigation, crew collectible and rest are usable from the scene',async({page})=>{
  await room(page,'inspiration');
  await expect(page.locator('.inspiration-days button')).toHaveCount(7);
  await page.locator('[data-act=adventurechapter][data-v="4"]').click();
  await expect(page.locator('#deckStudy')).toContainText('נקודת מבט נוספת');
  await page.evaluate(()=>{
    S.crew.recruited.robin=true;
    S.crew.friendship.robin=30;
    const now=new Date(),previous=keyOf(addDays(now,-1));
    day(previous).study.solved=[0];day(keyOf(now)).study.solved=[1];
    S.voyage.crewQuests.robin={started:previous};
    save();render();
  });
  await room(page,'crew');
  await page.locator('[data-act=adventurecrew][data-v=robin]').click();
  await expect(page.locator('.bond-levels li')).toHaveCount(5);
  await page.locator('[data-act=adventurequest][data-v=robin]').click();
  await expect(page.locator('#crewCabin')).toContainText('מגילת הלמידה נוסף לאוסף');
  expect(await page.evaluate(()=>S.crew.selected)).toBe('legacy');
  await room(page,'journal');
  await page.locator('[data-act=adventurerest]').click();
  await expect(page.locator('[data-act=adventurerest]')).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await room(page,'journal');
  await expect(page.locator('[data-act=adventurerest]')).toHaveAttribute('aria-pressed','true');
});

test('quest reward keeps the scene and the visible weekly progress in place',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  await expect(page.getByRole('heading',{name:'התקדמות שבועית',exact:true})).toHaveCount(1);
  await expect(page.locator('.weekly-panel')).toBeVisible();
  await page.evaluate(()=>{document.querySelector('.captains-deck').dataset.regressionCheck='same-scene'});
  await page.locator('[data-act=deckdone]').click();
  await expect(page.locator('.captains-deck')).toHaveAttribute('data-regression-check','same-scene');
  await expect(page.locator('.weekly-panel')).toBeVisible();
  await expect(page.getByRole('heading',{name:'התקדמות שבועית',exact:true})).toHaveCount(1);
  await expect(page.locator('.earned-xp')).toHaveText('+20 XP');
  await expect(page.locator('#deckVoyageReaction img')).toHaveAttribute('src','assets/crew/robin.webp');
  await expect(page.locator('.fly')).toHaveCount(0);
});

test('captain uses real frame sequences and still illustrations with reduced motion',async({page})=>{
  await expect(page.locator('[data-shot][data-visible]')).toHaveAttribute('src','assets/cinematic/duels/legacy-dusk.webp');
  await page.evaluate(()=>chooseDeckScene(1));
  await expect(page.locator('[data-shot][data-visible]')).toHaveAttribute('src','assets/cinematic/duels/legacy-waves.webp');
  await room(page,'academy');
  const captain=page.locator('#stationCaptain');
  await expect(captain).toHaveAttribute('data-captain-motion','reading');
  await expect(captain).toHaveAttribute('src','assets/captain/motion/reading.webp');
  await page.clock.fastForward(1200);
  await expect(captain).toHaveAttribute('src','assets/captain/webp/reading.webp');
  await page.emulateMedia({reducedMotion:'reduce'});
  await room(page,'world');
  await expect(captain).toHaveAttribute('src','assets/captain/webp/map.webp');
  await expect(captain).not.toHaveAttribute('data-captain-motion','thinking');
});

test('a stale tab cannot overwrite a newer journal on the same origin',async({page,context})=>{
  const other=await context.newPage();
  await other.clock.install({time:new Date('2026-12-01T19:00:00+02:00')});
  await other.goto(page.url());
  await expect(other.locator('#xptxt')).toContainText('0 XP');
  await page.locator('[data-act=deckdone]').click();
  await expect(page.locator('#xptxt')).toContainText('20 XP');
  await other.locator('.bottom-nav [data-v=kitchen]').click();
  await other.locator('[data-act=water][data-v="500"]').click();
  await expect(other.locator('#status')).toContainText('היומן עודכן בחלון אחר');
  const saved=await other.evaluate(()=>JSON.parse(localStorage.getItem(LS)).DD[keyOf(new Date())]);
  expect(saved.done.arabic).toBe(true);
  expect(saved.water).toBe(0);
  await other.close();
});

test('crew strikes spend real daily charges and keep health and gold consistent',async({page})=>{
  await page.locator('.bottom-nav [data-v=tasks]').click();
  const quest=id=>page.locator('#quests [data-mission='+id+']');
  await quest('arabic').locator('[data-act=done]').click();
  await quest('quote').locator('[data-act=done]').click();
  await page.locator('#taskNutrition summary').click();
  await page.getByRole('button',{name:/הוספת כוס מים/}).click();
  await expect(page.locator('#taskNutrition')).toBeVisible();
  await expect(page.locator('#taskNutrition')).toContainText('0.25 ליטר עד עכשיו');
  await room(page,'battle');
  const arena=page.locator('.voyage-encounter');
  const strike=arena.locator('#teamStrike');
  await expect(arena.locator('.arena-health bdi')).toHaveText('97.5/100 HP');
  await expect(strike).toBeEnabled();
  await strike.click();
  await expect(arena.locator('.arena-health bdi')).toHaveText('89.5/100 HP');
  await expect(arena.locator('.battle-damage')).toHaveText('−8 HP');
  await expect(strike).toBeDisabled();
  await page.reload();
  await expect(page.locator('.deck-boss-hp bdi')).toHaveText('89.5/100 HP');
  await page.locator('.bottom-nav [data-v=voyages]').click();
  await expect(page.locator('#bossTop')).toContainText('89.5/100 HP');
  await page.locator('#mapDayHotspots [data-act=mapday]').nth(2).click();
  const mapDay=page.locator('#mapDayDialog');
  await expect(mapDay).toBeVisible();
  await expect(mapDay.locator('li').filter({hasText:'תרגול ערבית'})).toContainText('בוצע');
  await mapDay.getByRole('button',{name:'חזרה למסע'}).click();
  await page.locator('.bottom-nav [data-v=tasks]').click();
  await quest('quote').locator('[data-act=undo]').click();
  await expect(page.locator('.deck-boss-hp bdi')).toHaveText('97.5/100 HP');
  await quest('quote').locator('[data-act=done]').click();
  await expect(page.locator('.deck-boss-hp bdi')).toHaveText('89.5/100 HP');
  const before=await page.evaluate(()=>totals().gold);
  await quest('workout').locator('[data-act=done][data-v=gym]').click();
  await expect(page.locator('#deckVoyageReaction')).toContainText('+5 זהב');
  expect(await page.evaluate(()=>totals().gold)).toBe(before+25);
  await quest('workout').locator('[data-act=undo]').click();
  expect(await page.evaluate(()=>totals().gold)).toBe(before);
  await quest('workout').locator('[data-act=done][data-v=gym]').click();
  expect(await page.evaluate(()=>totals().gold)).toBe(before+25);
  await page.locator('header [data-v=settings]').click();
  await page.getByRole('button',{name:'השתקת סאונד'}).click();
  await page.reload();
  await page.locator('header [data-v=settings]').click();
  await expect(page.getByRole('button',{name:'השתקת סאונד'})).toHaveAttribute('aria-pressed','true');
});

test('a manual blow can win the arena and credits the hull-adjusted loot once',async({page})=>{
  await page.clock.setSystemTime(new Date('2026-12-05T19:00:00+02:00'));
  await page.reload();
  const before=await page.evaluate(()=>{
    const week=weekStart(new Date());
    for(let offset=0;offset<7;offset++){
      const date=addDays(week,offset),entry=day(keyOf(date));
      for(const block of blocksFor(date))entry.done[block.id]=true;
      entry.water=2500;entry.closed=true;
      entry.food=[{n:'meal',k:1550,p:115,q:'',src:'manual'}];
      if(offset<2)entry.teamStrikes=2-offset;
    }
    save();render();
    const stats=weekStats(week);
    return {hp:stats.hp,xp:totals().xp,gold:totals().gold};
  });
  expect(before.hp).toBeGreaterThan(0);
  expect(before.hp).toBeLessThanOrEqual(8);
  await room(page,'battle');
  const arena=page.locator('.voyage-encounter');
  await expect(arena.locator('[data-hp-phase="2"]')).toContainText('חילוץ הצוות');
  await arena.locator('#teamStrike').click();
  await expect(arena.locator('.arena-health bdi')).toHaveText('0/100 HP');
  await expect(arena.locator('.arena-victory')).toContainText('+300 XP');
  await expect(arena.locator('.arena-victory')).toContainText('100 זהב');
  await expect(arena.locator('#teamStrike')).toHaveCount(0);
  expect(await page.evaluate(()=>totals().xp)).toBe(before.xp+300);
  expect(await page.evaluate(()=>totals().gold)).toBe(before.gold+250);
  await page.reload();
  expect(await page.evaluate(()=>totals().xp)).toBe(before.xp+300);
  expect(await page.evaluate(()=>totals().gold)).toBe(before.gold+250);
});

test('the galley celebrates hydration once across corrections and saves',async({page})=>{
  await page.evaluate(()=>{
    const entry=day(keyOf(new Date()));
    entry.water=2250;
    entry.food=[{n:'ארוחה',q:'',k:1400,p:100,src:'manual'}];
    save();render();
  });
  await page.locator('.bottom-nav [data-v=kitchen]').click();
  const meter=page.locator('[data-meter=water]');
  const add=page.locator('#food [data-act=water][data-v="250"]');
  const remove=page.locator('#food [data-act=water][data-v="-250"]');
  const reaction=page.locator('#deckVoyageReaction');
  await expect(meter.locator('.meter-scale')).toContainText('יעד 2.50 ליטר');
  await add.click();
  await expect(reaction.locator('.earned-xp')).toHaveText('+30 XP');
  await expect(reaction.locator('.earned-damage')).toHaveText('2.5 נזק לבוס');
  await expect(page.locator('.nutrition-feedback')).toHaveText('+250 מ״ל נוספו');
  await remove.click();
  await expect(reaction).toBeHidden();
  await page.reload();
  await page.locator('.bottom-nav [data-v=kitchen]').click();
  await add.click();
  await expect(meter).toHaveAttribute('data-in-range','true');
  await expect(reaction.locator('.earned-xp')).toHaveCount(0);
  expect(await page.evaluate(()=>[
    day(keyOf(new Date())).nutritionCelebrated.water,dayXP(keyOf(new Date()))
  ])).toEqual([true,40]);

  const editMeal=async(calories,protein)=>{
    await page.locator('#food [data-act=editfood]').click();
    await page.locator('#ef-k').fill(String(calories));
    await page.locator('#ef-p').fill(String(protein));
    await page.locator('#food [data-act=savefood]').click();
  };
  await editMeal(1550,115);
  await expect(page.locator('.nutrition-feedback')).toHaveText('בטווח היומי: קלוריות וחלבון');
  await editMeal(1400,100);
  await editMeal(1550,115);
  await expect(page.locator('.nutrition-feedback')).toBeEmpty();
});

test('shipyard fittings stay temporary and the shop explains prices and purchases',async({page})=>{
  await page.locator('.bottom-nav [data-v=shipyard]').click();
  const preview=page.locator('#shopShowcase');
  for(const [slot,id,art] of [
    ['hat','bandana','captain-bandana'],['flag','compass','flag-compass'],
    ['hull','coralhull','ship-coral'],['pet','crab','pet-crab']
  ]){
    await page.locator('#tabs [data-v='+slot+']').click();
    await page.locator('#items [data-act=shoppreview][data-v='+id+']').click();
    await expect(preview).toContainText('תצוגה מקדימה');
    await expect(preview.locator('[src*="'+art+'"],[href*="'+art+'"]')).toHaveCount(1);
    expect(await page.evaluate(({slot,id})=>S.eq[slot]!==id&&!S.owned[id],{slot,id})).toBe(true);
    await preview.getByRole('button',{name:'חזרה לציוד שלי'}).click();
    await expect(preview).toContainText('הציוד שלך');
  }
  await page.locator('#tabs [data-v=hat]').click();
  const bandana=page.locator('#items article').filter({has:page.getByRole('heading',{name:'בנדנה אדומה'})});
  await expect(bandana).toContainText('מחיר: 80 זהב');
  await bandana.getByRole('button',{name:'חסרים 80 זהב'}).click();
  await expect(bandana.getByRole('status')).toContainText('אפשר להשלים משימות או להביס את הבוס');
  await page.evaluate(()=>{
    const entry=day(keyOf(new Date()));
    entry.done.quote=true;
    entry.water=2500;entry.food=[{n:'ארוחה',k:1550,p:115,q:'',src:'manual'}];
    save();render();
  });
  await bandana.getByRole('button',{name:'קנייה ב־80 זהב'}).click();
  await bandana.getByRole('button',{name:'אישור קנייה: 80 זהב'}).click();
  await expect(bandana).toContainText('בשימוש');
  expect(await page.evaluate(()=>[S.eq.hat,totals().gold])).toEqual(['bandana',0]);
});

test('crew details show recruitment conditions and the next friendship rank',async({page})=>{
  await page.evaluate(()=>{S.crew.friendship.legacy=1;save();render()});
  await page.locator('.bottom-nav [data-v=shipyard]').click();
  await page.getByRole('button',{name:'הצוות',exact:true}).click();
  const legacy=page.getByRole('button',{name:'פרטים על סאמי'});
  const zoro=page.getByRole('button',{name:'פרטים על זורו'});
  await zoro.click();
  const details=page.locator('#crewDetails');
  await expect(details).toContainText('להשלים 3 אימונים');
  await expect(details).toContainText('גישה לתוכנית האימון');
  await expect(details).toContainText('בנדנת האימון');
  await details.getByRole('button',{name:'חזרה לצוות'}).click();
  await expect(zoro).toBeFocused();
  await legacy.click();
  await expect(details).toContainText('יום חברות אחד');
  await expect(details).toContainText('עוד 2 ימי חברות לדרגת חברים לסיפון');
  await expect(details.getByRole('progressbar',{name:'התקדמות לדרגת חברים לסיפון'})).toHaveAttribute('value','1');
});

test('the tutor places, adapts, retains mistakes and persists actual XP',async({page})=>{
  await room(page,'academy');
  await page.getByRole('button',{name:'מורה פרטי',exact:true}).click();
  await page.getByRole('button',{name:/מבחן פתיחה/}).click();
  for(const index of [0,0,1])await page.locator(`[data-act=tutorPlacementAnswer][data-v="${index}"]`).click();
  await expect(page.locator('.tutor-progress strong')).toHaveText('רמה 1');
  await expect(page.locator('.tutor-connection')).toContainText('תרגול מקומי');
  const before=await page.evaluate(()=>totals().xp);
  await page.locator('#tutorAnswer').fill('אולי');
  await page.locator('#tutorGrade').click();
  await expect(page.locator('#tutorAnswer')).toHaveValue('אולי');
  await page.locator('#tutorGrade').click();
  await expect(page.locator('#tutorHintText')).toContainText('המילה המודגשת');
  for(const answer of ['שלום','תודה','מים']){
    await page.locator('#tutorAnswer').fill(answer);
    await page.locator('#tutorGrade').click();
    await expect(page.locator('#tutorStatus')).toHaveAttribute('data-learning-result','correct');
    if(answer!=='מים')await page.locator('#tutorNext').click();
  }
  await expect(page.locator('#tutorStatus')).toContainText('עלית לרמה 2!');
  expect(await page.evaluate(()=>totals().xp)).toBe(before+6);
  await page.reload();
  await room(page,'academy');
  await page.getByRole('button',{name:'מורה פרטי',exact:true}).click();
  await expect(page.locator('.tutor-progress strong')).toHaveText('רמה 2');
  await expect(page.locator('.tutor-progress small')).toContainText('6/12 XP');
  const toggle=page.locator('.learning-nav [data-act=gameaudio]');
  const muted=await toggle.getAttribute('aria-pressed');
  await toggle.click();
  expect(await page.evaluate(()=>localStorage.getItem(GAME_AUDIO_KEY))).toBe(muted==='true'?'0':'1');
});

test('Gemini tutor receives context, parses its footer and falls back on a bad reply',async({page})=>{
  await page.evaluate(()=>{localStorage.setItem(KEYLS,'test-only');S.cfg.aiConsent=true;save()});
  const requests=[];
  await page.route('https://generativelanguage.googleapis.com/**',route=>{
    requests.push(route.request().postDataJSON());
    const text=requests.length===1?[
      'משוב: תשובה יפה!', 'אתגר: מה המשמעות בעברית?', 'ערבית: باب', 'תעתיק: באב', 'רמז: פתח בבית', 'תשובה: דלת', 'מילים: باب',
      '{"currentLevel":1,"leveledUp":false,"isCorrect":true,"xpEarned":999,"newWords":["أهلا"],"weakWords":[]}'
    ].join('\n'):'שגיאה ללא JSON';
    return route.fulfill({json:{candidates:[{content:{parts:[{text}]}}]}});
  });
  await room(page,'academy');
  await page.getByRole('button',{name:'מורה פרטי',exact:true}).click();
  await page.getByRole('button',{name:'התחלת תרגול'}).click();
  await page.getByRole('button',{name:'הפעלה עם Gemini'}).click();
  await page.locator('#tutorAnswer').fill('שלום');
  await page.locator('#tutorGrade').click();
  await expect(page.locator('#tutorStatus')).toContainText('תשובה יפה!');
  await expect(page.locator('#tutorStatus')).toContainText('+2 XP');
  expect(requests[0].systemInstruction.parts[0].text).toContain('להג פלסטיני/עזתי');
  expect(JSON.parse(requests[0].contents[0].parts[0].text)).toMatchObject({level:1,consecutiveCorrect:0,masteredWords:[],weakWords:[]});
  await page.locator('#tutorNext').click();
  await expect(page.locator('.tutor-practice [lang=ar]').first()).toHaveText('باب');
  await page.locator('#tutorAnswer').fill('דלת');
  await page.locator('#tutorGrade').click();
  await expect(page.locator('#tutorStatus')).toContainText('הבדיקה נעשתה בתרגול המקומי');
  expect(JSON.parse(requests[1].contents[0].parts[0].text)).toMatchObject({consecutiveCorrect:1});
});

test('next inspiration chapter and intelligence return work with an unavailable feed',async({page})=>{
  await page.route('**/news-feed/data/gaza-headline.json',route=>route.fulfill({status:503,body:''}));
  await room(page,'inspiration');
  await page.locator('[data-act=adventurechapter][data-v="0"]').click();
  await page.locator('#voyageInsight').fill('לשמור רגע קבוע לקריאה');
  await page.getByRole('button',{name:'לפרק הבא'}).click();
  await expect(page.locator('#inspirationChapterTitle')).toContainText('שני');
  await expect(page.locator('#inspirationChapterTitle')).toBeFocused();
  await expect(page.locator('#inspirationQuotes')).not.toHaveAttribute('open','');
  await expect(page.locator('#voyageInsight')).toHaveValue('לשמור רגע קבוע לקריאה');
  await page.locator('#voyageSaveInsight').click();
  expect(await page.evaluate(()=>day(keyOf(new Date())).done.quote)).toBe(true);
  const xp=await page.evaluate(()=>totals().xp);
  await page.locator('#voyageSaveInsight').click();
  expect(await page.evaluate(()=>totals().xp)).toBe(xp);
  await room(page,'news');
  const news=page.locator('[data-station-room=news]');
  await expect(news).toContainText('אין כרגע כותרת עדכנית מטלגרם');
  await expect(news).toContainText('בדיקת תרגום דורשת מפתח Gemini');
  await news.getByRole('button',{name:'חזרה לאקדמיה'}).click();
  await expect(page.locator('#deckStationTitle')).toHaveText('האקדמיה של רובין');
});
