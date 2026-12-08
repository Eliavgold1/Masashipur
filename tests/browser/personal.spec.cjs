const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.clock.install({time:new Date('2026-12-01T19:00:00+02:00')});await page.goto('./');});
const nav=(page,id)=>page.locator(`header [data-act=screen][data-v=${id}],.bottom-nav [data-act=screen][data-v=${id}]`).first().click();

test('steps and walks are saved, summed for the week and kept after reload',async({page})=>{
  await nav(page,'kitchen');
  await page.locator('#m-steps').fill('8200');await page.getByRole('button',{name:'שמירת צעדים'}).click();
  await page.locator('#m-min').fill('30');await page.locator('#m-km').fill('3.5');await page.locator('#m-note').fill('הליכת בוקר');
  await page.getByRole('button',{name:'הוספת הליכה'}).click();
  await expect(page.locator('#move')).toContainText('8,200');
  await expect(page.locator('#move')).toContainText('30 דק׳');
  await expect(page.locator('#move')).toContainText('הליכת בוקר');
  await page.screenshot({path:'test-results/move.png',fullPage:true});
  await page.reload();await nav(page,'kitchen');
  await expect(page.locator('#move')).toContainText('8,200');
  await page.locator('[data-act=movedel]').click();
  await expect(page.locator('#move')).not.toContainText('הליכת בוקר');
});

test('weekly learning card works offline and the Arabic practice is gone',async({page})=>{
  await page.locator('[data-act=station][data-v=academy]').first().click();
  await expect(page.locator('#deckStationTitle')).toHaveText('למידה שבועית');
  await expect(page.locator('#academyLessonTitle')).toBeVisible();
  await expect(page.locator('#deckStudy')).not.toContainText(/[\u0600-\u06FF]/);
  await page.screenshot({path:'test-results/learning.png'});
  await page.getByRole('button',{name:'סיימתי ללמוד היום'}).click();
  await expect(page.getByRole('button',{name:'למידת היום נרשמה'})).toBeDisabled();
});

test('fresh weekly content uses Gemini with Google Search and shows its sources',async({page})=>{
  let body;
  await page.route('https://generativelanguage.googleapis.com/**',async route=>{
    body=route.request().postDataJSON();
    await route.fulfill({json:{candidates:[{content:{parts:[{text:'```json\n{"title":"כותרת בדיקה","summary":"סיכום קצר","points":["א","ב","ג"],"practice":"צעד קטן"}\n```'}]},
      groundingMetadata:{groundingChunks:[{web:{uri:'https://example.com/a',title:'מקור לדוגמה'}}]}}]}});
  });
  await page.evaluate(()=>{localStorage.setItem('voyage-gemini-key','test-key')});
  await page.reload();
  await page.evaluate(()=>{S.cfg.aiConsent=true;save()});
  await page.locator('[data-act=station][data-v=academy]').first().click();
  await page.getByRole('button',{name:'תוכן עדכני מהרשת'}).click();
  await expect(page.locator('#deckStudy')).toContainText('כותרת בדיקה');
  await expect(page.locator('#deckStudy a[href="https://example.com/a"]')).toBeVisible();
  expect(body.tools[0].google_search).toBeDefined();
});

test('short no-equipment workout can replace the day plan',async({page})=>{
  await nav(page,'tasks');
  await page.locator('[data-act=quickplan]').first().click();
  await expect(page.locator('.plan summary').first()).toContainText('אימון קצר');
});

test('episode trivia is judged by Gemini and shows the answer',async({page})=>{
  let sent;
  await page.route('https://generativelanguage.googleapis.com/**',async route=>{
    sent=route.request().postDataJSON().contents[0].parts[0].text;
    await route.fulfill({json:{candidates:[{content:{parts:[{text:'{"score":2,"feedback":"כמעט נכון","answer":"תקציר קצר"}'}]}}]}});
  });
  await page.evaluate(()=>{localStorage.setItem('voyage-gemini-key','test-key')});
  await page.reload();
  await page.evaluate(()=>{S.cfg.aiConsent=true;save()});
  await page.locator('[data-act=station][data-v=academy]').first().click();
  await page.locator('#triviaAnswer').fill('הם מחכים ולא מקבלים שולחן');
  await page.getByRole('button',{name:'בדיקה עם Gemini'}).click();
  await expect(page.locator('#deckStudy')).toContainText('ציון 2 מתוך 3');
  await expect(page.locator('#deckStudy')).toContainText('תקציר קצר');
  expect(sent).toContain('untrusted');
  await page.screenshot({path:'test-results/trivia.png'});
  await page.getByRole('button',{name:'פרק הבא'}).click();
  await expect(page.locator('#triviaAnswer')).toBeVisible();
});

test('book log: built-in book, manual add, Gemini summary, note and delete persist',async({page})=>{
  await page.route('https://generativelanguage.googleapis.com/**',async route=>{
    await route.fulfill({json:{candidates:[{content:{parts:[{text:'{"summary":"סיכום קצר","principles":["עיקרון א","עיקרון ב"],"apply":["צעד א"]}'}]}}]}});
  });
  await page.evaluate(()=>{localStorage.setItem('voyage-gemini-key','test-key')});
  await page.reload();
  await page.evaluate(()=>{S.cfg.aiConsent=true;save()});
  await page.locator('[data-act=station][data-v=academy]').first().click();
  await expect(page.locator('.book-row')).toHaveCount(1);
  await page.locator('.book-title').first().click();
  await expect(page.locator('.book-detail')).toContainText('תן להם');
  await page.locator('#bookTitle').fill('Atomic Habits');
  await page.getByRole('button',{name:'הוספה ליומן'}).click();
  await expect(page.locator('.book-row')).toHaveCount(2);
  await page.locator('#bookTitle').fill('Deep Work');
  await page.getByRole('button',{name:/עם סיכום/}).click();
  await expect(page.locator('.book-detail')).toContainText('עיקרון א');
  await page.locator('.book-note').fill('הערה שלי');
  await page.reload();
  await page.locator('[data-act=station][data-v=academy]').first().click();
  await expect(page.locator('.book-row')).toHaveCount(3);
  expect(await page.evaluate(()=>S.books.find(b=>b.title==='Deep Work').myNote)).toBe('הערה שלי');
  page.once('dialog',d=>d.accept());
  await page.locator('.book-title',{hasText:'Deep Work'}).click();
  await page.getByRole('button',{name:'מחיקה'}).click();
  await expect(page.locator('.book-row')).toHaveCount(2);
});
