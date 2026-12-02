const {test,expect}=require('@playwright/test');const AxeBuilder=require('@axe-core/playwright').default;
test.beforeEach(async({page})=>{await page.clock.install({time:new Date('2026-12-01T19:00:00+02:00')});await page.goto('./');});
test.afterEach(async({page})=>{await expect(page.locator('.status')).not.toContainText('הנתונים השמורים לא נטענו');});
test('deck uses real stats, five RTL tabs and accessible mobile layout',async({page})=>{
  await expect(page.locator('#captainsDeck')).toContainText('סיפון הקפטן');await expect(page.locator('.weekly-stat')).toHaveCount(8);await expect(page.locator('.bottom-nav button')).toHaveCount(5);
  await expect(page.locator('.deck-captain')).toHaveAttribute('src','assets/cinematic/captain-storm.webp');
  await expect(page.locator('.deck-boss-hp progress')).toHaveAttribute('value','100');
  expect(await page.locator('.captains-deck + .deck-console > .next-quest').count()).toBe(1);
  expect(await page.locator('#captainsDeck img').evaluateAll(async images=>{
    await Promise.all(images.map(image=>image.decode()));
    return images.every(image=>image.naturalWidth>0);
  })).toBe(true);
  expect(await page.locator('html').getAttribute('dir')).toBe('rtl');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(const id of ['tasks','kitchen','voyages','shipyard','settings','deck']){await page.locator(`header [data-act=screen][data-v=${id}],.bottom-nav [data-act=screen][data-v=${id}]`).first().click();await expect(page.locator(`#screen-${id}`)).toBeVisible()}
  await page.screenshot({path:`test-results/deck-${test.info().project.name}.png`,fullPage:true});
});
test('mobile keeps all three characters above the controls at phone widths',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','Mobile framing');
  await page.evaluate(()=>{
    S.crew.unlocked.luffy=S.crew.recruited.luffy=true;
    switchMate('luffy'); renderDeck();
  });
  const shots=['סערה כפולה','סערת שקיעה','גלי הסערה'];
  for(const width of [320,360,393,430]){
    await page.setViewportSize({width,height:852});
    for(const [index,name] of shots.entries()){
      await page.getByRole('button',{name}).click();
      const layout=await page.locator('.captains-deck').evaluate(scene=>{
        const area=scene.getBoundingClientRect();
        const footer=scene.querySelector('.deck-scene-footer').getBoundingClientRect().top;
        const boss=scene.querySelector('.deck-boss-label').getBoundingClientRect();
        const controls=scene.querySelector('.deck-scene-controls').getBoundingClientRect();
        const art=[...scene.querySelectorAll('.deck-actor,.deck-boss-art')].map(el=>el.getBoundingClientRect());
        return {
          noOverflow:document.documentElement.scrollWidth<=innerWidth,
          artFits:art.every(box=>box.left>=area.left-1&&box.right<=area.right+1&&box.bottom<=footer+1),
          controlsFit:boss.left>=controls.right+4&&boss.top>=footer&&controls.top>=footer
            &&controls.left>=area.left&&boss.right<=area.right,
          sizes:art.map(box=>box.width)
        };
      });
      expect(layout.noOverflow).toBe(true);
      expect(layout.artFits).toBe(true);
      expect(layout.controlsFit, JSON.stringify({width,name,...layout})).toBe(true);
      expect(layout.sizes.every(size=>size>=width*.33)).toBe(true);
      expect(layout.sizes[0]).toBeGreaterThan(Math.max(...layout.sizes.slice(1)));
      if((width===320&&index===0)||(width===393&&index===2)){
        await page.locator('.captains-deck').locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
        await page.locator('.captains-deck').screenshot({
          path:testInfo.outputPath(`mobile-deck-${width}.jpg`),type:'jpeg',quality:56,animations:'disabled'
        });
      }
    }
  }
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
  for(const actor of ['captain','mate','boss']){
    const tap=page.locator('.deck-tap[data-v='+actor+']');
    await tap.click();
    await expect(tap).toHaveClass(/deck-tap-active/);
  }

  const word=page.locator('#studyNextWord [lang=ar]');
  const original=await word.textContent();
  await page.locator('#studyNextWord').click();
  const learned=await word.textContent();
  expect(learned).not.toBe(original);
  const rightAnswer=await page.evaluate(()=>quizRound.word);
  await page.locator('#studyAnswer-'+rightAnswer).click();
  await expect(page.locator('.study-feedback')).toContainText('נכון');

  await expect(page.locator('.study-headline')).toHaveText(headline);
  await page.locator('#studyTranslation').fill('צוותי הסיוע חילקו מים בעזה.');
  await page.getByRole('button',{name:'בדיקת תרגום'}).click();
  await expect(page.locator('.study-result')).toContainText('ציון 2 מתוך 3 XP');

  const quote=page.locator('#studyNextQuote span').first();
  const firstQuote=await quote.textContent();
  await page.locator('#studyNextQuote').click();
  const secondQuote=await quote.textContent();
  expect(secondQuote).not.toBe(firstQuote);

  await page.reload();
  await expect(word).toHaveText(learned);
  await expect(quote).toHaveText(secondQuote);
  await expect(page.locator('.study-result')).toBeVisible();
  expect(await page.evaluate(()=>dayXP(keyOf(new Date())))).toBe(4);
  const study=await page.evaluate(()=>day(keyOf(new Date())).study);
  expect(study.earned).toHaveLength(1);
  expect(study.solved).toHaveLength(1);
  await page.locator('#deckStudy').screenshot({path:test.info().outputPath('deck-study.png')});
});
test('deck rotates backgrounds and camera angles, and manual choice stops rotation',async({page})=>{
  const deck=page.locator('.captains-deck');
  await page.clock.fastForward(12100);
  await expect(deck).toHaveAttribute('data-scene','dusk');
  await expect(page.locator('.deck-captain')).toHaveAttribute('src','assets/cinematic/captain-dusk.webp');
  await expect(page.locator('.first-mate')).toHaveAttribute('src','assets/cinematic/legacy-dusk.webp');
  await page.getByRole('button',{name:'גלי הסערה'}).click();
  await page.clock.fastForward(12100);
  await expect(deck).toHaveAttribute('data-scene','waves');
  await expect(page.getByRole('button',{name:'גלי הסערה'})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'הפעלת החלפת הסצנות'}).click();
  await page.clock.fastForward(12100);
  await expect(deck).toHaveAttribute('data-scene','storm');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.scene-play')).toBeHidden();
  await page.clock.fastForward(12100);
  await expect(deck).toHaveAttribute('data-scene','storm');
});
test('deck media follows the scene, motion controls and weekly outcome',async({page},testInfo)=>{
  await page.evaluate(()=>{
    S.crew.unlocked.luffy=S.crew.recruited.luffy=true;
    switchMate('luffy'); renderDeck();
  });
  const boss=page.locator('.deck-boss-art video');
  const mate=page.locator('.deck-actor-mate video');
  await expect(boss).toHaveAttribute('src','assets/cinematic/motion-kraken.webm');
  await expect(mate).toHaveAttribute('src','assets/cinematic/motion-luffy.webm');
  // Exercise the same automatic transition that changes the live home screen.
  await page.clock.fastForward(12100);
  await expect(page.locator('.captains-deck')).toHaveAttribute('data-scene','dusk');
  if(testInfo.project.name==='desktop'){
    await expect(boss).toHaveAttribute('data-ready','');
    await expect(mate).toHaveAttribute('data-ready','');
  }
  const viewport=page.viewportSize();
  await page.setViewportSize({width:393,height:852});
  await expect.poll(()=>boss.evaluate(v=>v.paused)).toBe(true);
  await expect.poll(()=>mate.evaluate(v=>v.paused)).toBe(true);
  await expect(mate).not.toHaveAttribute('data-ready','');
  await expect(boss).not.toHaveAttribute('data-ready','');
  const matePortrait=page.locator('.first-mate');
  await expect(matePortrait).toHaveAttribute('src','assets/cinematic/luffy-dusk.webp');
  await expect(matePortrait).toHaveCSS('opacity','1');
  await expect(page.locator('.deck-boss-art img')).toHaveCSS('opacity','1');
  if(testInfo.project.name==='desktop'){
    await page.setViewportSize(viewport);
    await expect(boss).toHaveAttribute('data-ready','');
    await expect(mate).toHaveAttribute('data-ready','');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>boss.evaluate(v=>v.paused)).toBe(true);
  await expect(boss).not.toHaveAttribute('data-ready','');
  await page.evaluate(()=>{
    const original=weekStats;
    weekStats=date=>({...original(date),beaten:true,frac:1});
    renderDeck();
  });
  await expect(boss).toHaveAttribute('src','assets/cinematic/motion-kraken-defeat.webm');
  await expect(mate).toHaveAttribute('src','assets/cinematic/motion-luffy-victory.webm');
  expect(await boss.evaluate(v=>v.paused&&!v.loop)).toBe(true);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(boss).toHaveAttribute('data-ready','');
  await expect(mate).toHaveAttribute('data-ready','');
  await boss.evaluate(v=>{v.pause();v.dispatchEvent(new Event('ended'));});
  await page.evaluate(()=>showDeckScene());
  await expect(boss).not.toHaveAttribute('data-ready','');
  expect(await boss.evaluate(v=>v.paused)).toBe(true);
});
test('every crew member and weekly boss has an asset for every shot',async({page})=>{
  const portraits=await page.evaluate(async()=>{
    const actors=[...CREW.map(member=>member.id),...BOSSES.map(boss=>boss.id)];
    return Promise.all(actors.flatMap(actor=>DECK_SCENES.map(async(_,scene)=>{
      const image=new Image();
      image.src=scenePortrait(actor,scene);
      await image.decode();
      return image.naturalWidth;
    })));
  });
  expect(portraits).toHaveLength(39);
  expect(portraits.every(width=>width>0)).toBe(true);
  const boss=page.locator('.deck-boss-art img');
  const first=await boss.getAttribute('data-portraits');
  await page.getByRole('button',{name:'גלי הסערה'}).click();
  await expect(boss).toHaveAttribute('src',`assets/cinematic/${first}-waves.webp`);
});
test('quest, kitchen, undo, day closure, recruitment and reload preserve data',async({page})=>{
  await page.locator('[data-act=deckdone]').click();await expect(page.locator('#xptxt')).toContainText('20 XP');
  await page.locator('header [data-act=screen][data-v=kitchen],.bottom-nav [data-act=screen][data-v=kitchen]').first().click();await page.locator('#f-text').fill('1,5 כוסות חלב');await page.locator('#foodForm button[type=submit]').click();await expect(page.locator('.foods li')).toHaveCount(1);await expect(page.locator('.foods')).toContainText('216');await page.locator('[data-act=water][data-v="500"]').click();
  await page.locator('header [data-act=screen][data-v=deck],.bottom-nav [data-act=screen][data-v=deck]').first().click();await page.locator('#m-debrief').click();await page.locator('[data-act=close][data-v="1"]').click();
  await page.locator('header [data-act=screen][data-v=shipyard],.bottom-nav [data-act=screen][data-v=shipyard]').first().click();await page.locator('[data-act=recruit][data-v=luffy]').click();await expect(page.locator('#recruitEvent')).toBeVisible();await page.locator('[data-act=closerecruit]').click();
  await page.locator('[data-act=selectmate][data-v=legacy]').click();await page.locator('[data-act=selectmate][data-v=luffy]').click();await page.reload();await expect(page.locator('.first-mate')).toHaveAttribute('data-mate','luffy');await expect(page.locator('.first-mate')).toHaveAttribute('src','assets/cinematic/luffy-storm.webp');
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('voyage-log-v1')));expect(state.S.crew.recruited.luffy).toBe(true);expect(state.DD['2026-12-01'].water).toBe(500);expect(state.DD['2026-12-01'].food[0].k).toBe(216);
});
test('future closing is unavailable and equipment avatar refreshes',async({page})=>{
  await page.locator('header [data-act=screen][data-v=tasks],.bottom-nav [data-act=screen][data-v=tasks]').first().click();await page.locator('[data-act=nav][data-v="1"]').click();await page.locator('header [data-act=screen][data-v=deck],.bottom-nav [data-act=screen][data-v=deck]').first().click();await page.locator('#m-debrief').click();await expect(page.locator('[data-act=close]')).toHaveCount(0);
  await page.evaluate(()=>{S.owned.bandana='2026-01-01';save();render()});await page.locator('header [data-act=screen][data-v=shipyard],.bottom-nav [data-act=screen][data-v=shipyard]').first().click();await page.locator('[data-act=tab][data-v=hat]').click();await page.locator('[data-act=equip][data-v=bandana]').click();await expect(page.locator('#avatarImg')).toHaveAttribute('src','assets/img/captain-bandana.webp');
  await page.locator('.bottom-nav [data-v=deck]').click();
  await expect(page.locator('.deck-gear-hat')).toHaveAttribute('src','assets/img/captain-bandana.webp');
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
  await page.getByRole('button',{name:'גלי הסערה'}).click();
  for(const selector of ['[data-backdrop=waves]','.deck-captain','.first-mate']){
    expect(await page.locator(selector).evaluate(async image=>{
      await image.decode();
      return image.naturalWidth;
    })).toBeGreaterThan(0);
  }
  await page.locator('header [data-act=screen][data-v=shipyard],.bottom-nav [data-act=screen][data-v=shipyard]').first().click();await expect(page.locator('.crew-card')).toHaveCount(9);await context.setOffline(false);
});
test('keyboard, reduced motion and contrast audit across screens',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.keyboard.press('Tab');await expect(page.locator('.skip-link')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('#appMain')).toBeFocused();
  for(const id of ['deck','tasks','kitchen','voyages','shipyard','settings']){await page.locator(`header [data-act=screen][data-v=${id}],.bottom-nav [data-act=screen][data-v=${id}]`).first().click();const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))).toEqual([])}
  expect(await page.locator('.deck-boss-art img').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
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
  await page.evaluate(()=>{localStorage.setItem('voyage-log-v1',JSON.stringify({S:{v:2,owned:{bandana:'2026-11-01'},eq:{hat:'bandana'},cfg:{mate:'הקצין הוותיק'}},DD:{'2026-11-30':{done:{arabic:true},water:500,food:[{n:'ארוחה',k:500,p:20}],refl:{win:'הצלחתי'},closed:true}}}));localStorage.setItem('voyage-gemini-key','never-export-this')});await page.reload();await expect(page.locator('#avatarImg')).toHaveAttribute('src','assets/img/captain-bandana.webp');expect(await page.evaluate(()=>DD['2026-11-30'].refl.win)).toBe('הצלחתי');
  await page.locator('header [data-v=settings]').click();const download=page.waitForEvent('download');await page.locator('[data-act=export]').click();const stream=await(await download).createReadStream();let out='';for await(const b of stream)out+=b;expect(out).not.toContain('never-export-this');expect(JSON.parse(out).S.crew.selected).toBe('legacy');
});

test('a task, Arabic review and weekly insight open the next two treasures',async({page})=>{
  await expect(page.locator('[data-act=v3treasure][data-v=harbor]')).toBeDisabled();
  await page.locator('[data-act=deckdone]').click();
  await expect(page.locator('#deckVoyageReaction')).toContainText('מילה חדשה');
  await page.locator('[data-act=v3treasure][data-v=harbor]').click();
  await expect(page.locator('#deckVoyage')).toContainText('מצפן היומן');
  await page.locator('#studyNextWord').click();
  const answer=await page.evaluate(()=>quizRound.word);
  await page.locator('#studyAnswer-'+answer).click();
  await expect(page.locator('[data-act=v3treasure][data-v=words]')).toBeDisabled();
  await page.locator('#voyageInsight').fill('לתרגל מילה אחת בכל ערב');
  await page.locator('#voyageSaveInsight').click();
  await expect(page.locator('#voyageInsightStatus')).toHaveText('התובנה נשמרה בספרייה.');
  await page.locator('[data-act=v3treasure][data-v=words]').click();
  await page.reload();
  await expect(page.locator('#deckVoyage')).toContainText('מפת הגאות');
  await page.locator('#voyageLibrary summary').click();
  await expect(page.locator('.voyage-library')).toContainText('לתרגל מילה אחת בכל ערב');
  await page.locator('#voyageMentorFocus').selectOption('study');
  await page.locator('#voyageMentor').click();
  await expect(page.locator('.voyage-line').last()).toContainText('משחק התרגום');
  if(test.info().project.name==='mobile'){
    for(const width of [320,393,430]){
      await page.setViewportSize({width,height:852});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.locator('.voyage-island>img').evaluateAll(images=>Promise.all(images.map(image=>{image.loading='eager';return image.decode()})));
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
  const move=page.locator('#voyageStrike');
  await expect(move).toHaveText('ייצוב הספינה');
  await move.click();
  await expect(page.locator('.voyage-phases [data-phase=passed]')).toHaveCount(1);
  await expect(page.locator('.voyage-phases [data-phase=active]')).toContainText('פריצת ההגנה');
  await page.reload();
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
  await page.locator('#voyageMentor').click();
  await expect(page.locator('.voyage-line').last()).toHaveText('בחרו צעד קטן אחד להיום.');
});
