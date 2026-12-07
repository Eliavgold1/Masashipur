'use strict';

/* Weekly learning card (self-improvement and time management) and the weekly inspiration journey.
   The learning card works offline from a built-in rotation. With a Gemini key and consent it can
   fetch fresh, search-grounded content once a week. */

let studyFeed=null,studyFeedStatus='idle',studyFeedback='',studyDay='',headlineDraft='';
let learnBusy=false,learnMsg=null;

const LEARN_TOPICS=[
  'ניהול זמן וקביעת עדיפויות','שיפור עצמי והרגלים קטנים','ריכוז עמוק והפחתת הסחות','שינה, אנרגיה והתאוששות',
  'קבלת החלטות ותכנון שבועי','התמדה ומוטיבציה','למידה יעילה וזיכרון','איזון בין עבודה, בריאות ומשפחה'];

const LEARN_LIBRARY=[
  {title:'שלוש משימות ליום',summary:'במקום רשימה ארוכה, בוחרים בבוקר שלוש משימות בלבד. מה שנגמר, נגמר. השאר הוא בונוס.',points:['לכתוב בבוקר שלוש משימות, אחת מהן חשובה באמת.','להתחיל מהחשובה לפני שפותחים הודעות.','בערב לסמן מה נעשה ומה עובר למחר.'],practice:'כתוב עכשיו את שלוש המשימות של מחר.'},
  {title:'כלל שתי הדקות',summary:'אם משימה לוקחת פחות משתי דקות, עושים אותה מיד. אם היא ארוכה יותר, מתחילים רק שתי דקות.',points:['לזהות דבר קטן שנדחה כבר שבוע.','להפעיל טיימר לשתי דקות ולהתחיל.','לשים לב כמה פעמים זה נמשך מעבר לשתי דקות.'],practice:'בחר דבר אחד שדחית ועשה אותו עכשיו.'},
  {title:'בלוקים של ריכוז',summary:'25 עד 50 דקות בלי טלפון, אחר כך הפסקה של 5 דקות. ריכוז עמוק בנוי מבלוקים קצרים וחוזרים.',points:['הטלפון בחדר אחר או על שקט.','בלוק אחד למשימה אחת.','בהפסקה לקום, למלא מים ולזוז.'],practice:'הפעל בלוק של 25 דקות על המשימה החשובה.'},
  {title:'סקירה שבועית של 15 דקות',summary:'פעם בשבוע בודקים מה הושג, מה נתקע ומה שלוש העדיפויות של השבוע הבא.',points:['לעבור על מה שנעשה השבוע.','לרשום דבר אחד שתקע ולמה.','לבחור שלוש עדיפויות ולשבץ להן זמן ביומן.'],practice:'קבע ביומן 15 דקות סקירה שבועית קבועה.'},
  {title:'הרגל קטן שנדבק להרגל קיים',summary:'הרגל חדש נשאר כשהוא נקשר למשהו שכבר קורה כל יום, כמו קפה בבוקר או צחצוח שיניים.',points:['לבחור הרגל קיים כעוגן.','להצמיד אליו פעולה של דקה אחת.','להגדיל רק אחרי שבוע יציב.'],practice:'כתוב משפט: אחרי ש־[הרגל קיים] אני [פעולה של דקה].'},
  {title:'ללמוד ולא רק לקרוא',summary:'מה שמנסים לשחזר מהזיכרון נשאר יותר מזמן. בסוף קריאה סוגרים ומספרים לעצמך את העיקר.',points:['לקרוא קטע קצר.','לסגור ולכתוב שלוש נקודות מהזיכרון.','לבדוק מה פספסת ולחזור לזה.'],practice:'בסוף הלימוד הבא כתוב שלוש נקודות בלי להסתכל.'},
  {title:'אנרגיה לפני זמן',summary:'המשימות הקשות עוברות לשעות שבהן יש לך אנרגיה, ולא לשעות שבהן ריק ביומן.',points:['לשים לב באילו שעות הכי קל לך להתרכז.','לשריין אותן למשימה הכי קשה.','משימות קלות וניהול הודעות לשעות החלשות.'],practice:'סמן ביומן של מחר את שעת האנרגיה הגבוהה שלך.'},
  {title:'להגיד לא ולחסוך זמן',summary:'כל כן לדבר אחד הוא לא לדבר אחר. אפשר לענות "אחזור אליך מחר" ולא להתחייב מיד.',points:['לפני שאומרים כן, לשאול מה יידחה.','להשתמש בניסוח קבוע ונעים.','לבדוק בסוף השבוע על מה ויתרת בזכות הסירוב.'],practice:'כתוב ניסוח אחד שאתה יכול להשתמש בו כשמבקשים ממך משהו.'}];

function weekKeyOf(date){return keyOf(weekStart(date))}
function currentLearning(date=new Date()){
  const wk=weekKeyOf(date),saved=S.learn?.[wk];
  if(saved)return {...saved,wk};
  const n=Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/6048e5);
  return {...LEARN_LIBRARY[((n%LEARN_LIBRARY.length)+LEARN_LIBRARY.length)%LEARN_LIBRARY.length],src:'library',sources:[],wk};
}
function normLearn(v){
  const out={},weeks=Object.keys(v||{}).filter(isDate).sort().slice(-8);
  for(const w of weeks){
    const l=v[w];if(!l||typeof l!=='object'||!l.title||!l.summary)continue;
    out[w]={title:str(l.title,100),summary:str(l.summary,500),points:arr(l.points,5,220),practice:str(l.practice,200),src:l.src==='gemini'?'gemini':'library',
      topic:str(l.topic,80),
      sources:(Array.isArray(l.sources)?l.sources:[]).slice(0,5).map(s=>({t:str(s?.t,120),u:str(s?.u,300)})).filter(s=>/^https:\/\//i.test(s.u))};
  }
  return out;
}
function learnTopic(date=new Date()){
  const n=Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/6048e5);
  return LEARN_TOPICS[((n%LEARN_TOPICS.length)+LEARN_TOPICS.length)%LEARN_TOPICS.length];
}
function extractJson(text){
  const a=text.indexOf('{'),b=text.lastIndexOf('}');
  if(a<0||b<=a)throw new Error('לא התקבל תוכן תקין. אפשר לנסות שוב.');
  return JSON.parse(text.slice(a,b+1));
}
/* Gemini with Google Search grounding. Search cannot be combined with JSON mode, so the reply is plain text with one JSON object. */
async function geminiSearch(prompt){
  const key=getKey();if(!key||!S.cfg.aiConsent)throw new Error('כדי לקבל תוכן עדכני מהרשת צריך להוסיף מפתח Gemini ולאשר שיתוף בהגדרות.');
  const epoch=aiEpoch,controller=new AbortController();aiControllers.add(controller);
  const timeout=setTimeout(()=>controller.abort(),30000);
  try{
    const model=(S.cfg.model||DEF_CFG.model).trim();
    const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',signal:controller.signal,
      headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],tools:[{google_search:{}}],generationConfig:{temperature:.4}})});
    if(!r.ok)throw new Error('Gemini לא זמין כרגע ('+r.status+'). הכרטיס המובנה נשאר זמין.');
    const j=await r.json();if(epoch!==aiEpoch)throw new DOMException('Stale request','AbortError');
    const cand=j.candidates?.[0],text=(cand?.content?.parts||[]).map(p=>p.text||'').join('');
    const sources=(cand?.groundingMetadata?.groundingChunks||[]).map(c=>({t:c.web?.title||'מקור',u:c.web?.uri||''})).filter(s=>/^https:\/\//i.test(s.u));
    return {data:extractJson(text),sources};
  }catch(e){if(epoch!==aiEpoch)throw new DOMException('Stale request','AbortError');if(e.name==='AbortError')throw new Error('הבקשה ארכה יותר מדי. אפשר לנסות שוב.');throw e}
  finally{clearTimeout(timeout);aiControllers.delete(controller)}
}
async function fetchLearning(){
  if(learnBusy)return;
  const date=new Date(),wk=weekKeyOf(date),topic=learnTopic(date),epoch=aiEpoch;
  learnBusy=true;learnMsg=null;renderStudy();
  const prompt=`Use Google Search to find one recent, reputable and practical article or study on this topic: ${topic}.
Write a short weekly lesson in natural Hebrew for one adult. Be practical, not preachy. Do not give medical advice. Only use claims that the sources support.
Return one JSON object only, no other text, in this shape:
{"title":"short title","summary":"2-3 sentences","points":["3 concrete points"],"practice":"one small action for today, one sentence"}`;
  try{
    const {data,sources}=await geminiSearch(prompt);
    const l=normLearn({[wk]:{...data,src:'gemini',topic,sources}})[wk];
    if(!l||!l.points.length)throw new Error('התוכן שהתקבל היה חלקי. אפשר לנסות שוב.');
    S.learn={...(S.learn||{}),[wk]:l};save();learnMsg={t:'תוכן חדש נשמר לשבוע הזה.'};
  }catch(e){if(e.name!=='AbortError')learnMsg={t:e.message,err:1}}
  finally{if(epoch===aiEpoch){learnBusy=false;renderStudy()}}
}

function studyCardHeading(icon,title,detail='',id=''){
  return `<header class="study-card-heading">
    <span class="next-quest-icon"><img src="${icon}" alt=""></span>
    <div><h3${id?` id="${id}" tabindex="-1"`:''}>${title}</h3>${detail?`<p class="sub">${detail}</p>`:''}</div>
  </header>`;
}

function learnMarkup(date){
  const l=currentLearning(date),topic=l.topic||learnTopic(date),canAI=!!getKey()&&S.cfg.aiConsent;
  const done=!!DD[keyOf(date)]?.done?.arabic;
  return `<article class="study-card" data-station-room="academy">
    ${studyCardHeading('assets/img/icon-quote.webp','למידה שבועית',esc(l.src==='gemini'?'תוכן עדכני מהרשת · '+topic:'כרטיס מובנה · '+topic),'academyLessonTitle')}
    <div class="study-inset"><h4>${esc(l.title)}</h4><p>${esc(l.summary)}</p>
      <ul>${l.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
      ${l.practice?`<p><strong>תרגול להיום:</strong> ${esc(l.practice)}</p>`:''}</div>
    ${l.sources.length?`<p class="sub">מקורות: ${l.sources.map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a>`).join(' · ')}</p>`:''}
    <div class="study-actions">
      <button type="button" class="deck-action" data-act="studydone" ${done?'disabled':''}>${done?'למידת היום נרשמה':'סיימתי ללמוד היום'}</button>
      <button type="button" class="deck-action deck-action-soft" data-act="studylearn" ${learnBusy||!canAI?'disabled':''}>${learnBusy?'מחפש ברשת…':l.src==='gemini'?'תוכן עדכני אחר':'תוכן עדכני מהרשת'}</button>
      ${canAI?'':'<button class="deck-action deck-action-soft" type="button" data-act="screen" data-v="settings">חיבור Gemini</button>'}
    </div>
    <p class="sub">${canAI?'ל־Gemini נשלח רק נושא הלמידה. התוכן נשמר בטלפון, פעם בשבוע.':'תוכן עדכני מהרשת דורש מפתח Gemini ואישור שיתוף בהגדרות. בלי מפתח הכרטיס מתחלף כל שבוע מהספרייה המובנית.'}</p>
    ${learnMsg?`<p class="study-feedback ${learnMsg.err?'err':''}" role="status">${esc(learnMsg.t)}</p>`:''}
  </article>`;
}

function calendarIndex(date){return Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)}
function wrapIndex(index,size){return ((index%size)+size)%size}
function weeklyVoice(date){
  const offset=Math.floor((calendarIndex(weekStart(date))-calendarIndex(parse('2026-11-29')))/7);
  return WEEKLY_VOICES[wrapIndex(offset,WEEKLY_VOICES.length)];
}
/* Day records keep a "study" object so older backups still load; only the weekly quote index is used now. */
function normStudy(value){
  return {word:null,seen:[],earned:[],solved:[],missed:[],drills:false,
    quote:Math.min(10000,Math.max(0,Number.isInteger(value?.quote)?value.quote:0)),grade:null,tutorSolved:[]};
}
function studyXP(){return 0}
function recordMission(date,id,value){day(keyOf(date)).done[id]=value}
function fetchStudyFeed(){}
function gradeStudyTranslation(){}

function renderStudy(){
  const host=$('#deckStudy');if(!host||!['academy','inspiration'].includes(activeStation))return;
  const date=new Date(),key=keyOf(date);
  if(key!==studyDay){studyDay=key;studyFeedback=''}
  const study=DD[key]?.study;
  const voice=weeklyVoice(date),[quote,work,link]=voice.quotes[wrapIndex(date.getDay()+(study?.quote||0),voice.quotes.length)];
  const focus=document.activeElement;
  const focusId=host.contains(focus)?focus.id:'';
  host.innerHTML=`
  <div class="study-grid">
    ${learnMarkup(date)}
    ${triviaMarkup()}
    <article class="study-card" data-station-room="inspiration">
      ${studyCardHeading('assets/img/icon-quote.webp','מסע השראה שבועי',esc(voice.name),'inspirationTitle')}
      ${inspirationChapter(date)}
      <details id="inspirationQuotes" ${document.getElementById('inspirationQuotes')?.open?'open':''}><summary>ציטוטים ומקורות</summary>
      <button type="button" class="study-quote" id="studyNextQuote" data-act="studyquote" aria-label="הציטוט הבא של דמות השבוע">
        <span class="study-inset">״${esc(quote)}״</span><span class="deck-action">לציטוט הבא</span>
      </button>
      <a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(work)}</a></details>
      ${inspirationMarkup(date)}
    </article>
  </div>`;
  syncStation();syncGameSound();
  if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
}

function studyAction(action,target){
  const date=new Date(),key=keyOf(date);
  if(triviaAction(action))return;
  if(action==='studylearn'){fetchLearning();return}
  if(action==='studydone'){
    const mission=blocksFor(date).find(block=>block.id==='arabic');
    if(mission&&!DD[key]?.done?.arabic)completeMission(date,mission,true,target);
    renderStudy();return;
  }
  if(action==='studyquote'){
    const study=day(key).study;
    study.quote=(study.quote+1)%weeklyVoice(date).quotes.length;
    save();renderTop();renderStudy();
  }
}

/* Stubs: the removed language module used to register these hooks. */
function tutorAction(){}
function submitTutor(){}
function academyAction(){}
function submitAcademy(){}
function clearTutorTransient(){}
function clearAcademyTransient(){}
function normTutor(){return {}}
function normAcademy(){return {reviews:{},newsWords:{}}}
