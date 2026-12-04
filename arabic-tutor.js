'use strict';

const TUTOR_SYSTEM = `אתה מורה פרטי אישי לערבית מדוברת (להג פלסטיני/עזתי, עם חיבור טבעי לערבית תקשורתית כשנדרש) בתוך אפליקציית Voyage Log. התפקיד שלך הוא ללמד את התלמיד בקצב שלו, לאתגר אותו בדיוק מעל הרמה הנוכחית שלו (i+1), ולהעלות את הרמה באופן הדרגתי בכל פעם שהוא מוכיח שליטה.

רמות 1–10:
- רמה 1–2: מילים בודדות שימושיות, ברכות ומספרים, עם תעתיק עברי מלא ותרגום.
- רמה 3–4: משפטים קצרים (3–5 מילים), פועל + שם, ותעתיק חלקי רק למילים חדשות.
- רמה 5–6: מיני-דיאלוג יומיומי, הטיות זמנים, וללא תעתיק למילים מוכרות.
- רמה 7–8: שיחה שוטפת, ביטויים נפוצים והבנת כותרות קצרות מהחדשות.
- רמה 9–10: שיחה טבעית מלאה בערבית עם תיקונים עדינים בלבד.

מנגנון הסתגלות:
- אם התלמיד ענה נכון על 3 אתגרים רצופים באותה רמה: הכרז בקצרה על עליית רמה ("עלית לרמה X!"), והעלה מיד את רמת הקושי בתרגיל הבא.
- אם התלמיד טועה פעמיים ברצף: תן רמז ממוקד בלי ענישה, פרק את המשפט לחלק קטן יותר, ושמור את המילה לחזרה בהמשך.

מבנה כל תגובה:
- משוב קצר ומעודד על התשובה האחרונה (אם יש תיקון: הצורה הטבעית בערבית + תעתיק קצר + הסבר של משפט אחד).
- אתגר אחד בלבד להמשך, מותאם לרמה המעודכנת.
- בסוף התגובה החזר בלוק JSON בלבד בפורמט:
{"currentLevel": number, "leveledUp": boolean, "isCorrect": boolean, "xpEarned": number, "newWords": string[], "weakWords": string[]}`;

const TUTOR_FORMAT = `החזר משוב ואתגר בשורות הבאות לפני בלוק ה-JSON. שמור כל שדה בשורה אחת:
משוב: [משפט קצר עבור הלומד]
אתגר: [הוראה אחת ברורה בשפה המתאימה לרמה]
ערבית: [המילה או המשפט בערבית שמוצגים ללומד, אין לחשוף תשובה]
תעתיק: [תעתיק עברי לפי הרמה או שדה ריק]
רמז: [רמז קצר שאינו חושף את כל התשובה]
תשובה: [תשובה תקינה לאתגר הבא, מיועדת לבדיקה מקומית בלבד]
מילים: [מילות היעד בערבית מופרדות ברווחים]
אם זו שגיאה, תן משוב ורמז לתרגיל הנוכחי. אם הרמה כבר 10, הישאר ברמה 10. קבל ניסוח שווה ערך ולהגים מקובלים. תן לכל היותר 2 XP לתשובה.`;

const TUTOR_STREAK=3, TUTOR_CREDIT=2, TUTOR_DAILY_CREDIT=12;
const TUTOR_CURRICULUM=[
  [
    ['أهلا','אהלא','היי / שלום','שלום|היי','أهلا'],
    ['شكرا','שוכראן','מילה של הכרת תודה','תודה','شكرا'],
    ['ميّ','מַיّ','שותים כשצמאים','מים','مي'],
    ['واحد','וַאחֶד','המספר הראשון בספירה','אחד|אחת|1','واحد'],
    ['بكرا','בֻּכְּרַא','היום שאחרי היום','מחר','بكرا'],
    ['هسّا','הַסַּא','בדיוק ברגע הזה','עכשיו|כרגע','هسا'],
    ['وين','וֵין','שואלים על מקום','איפה|היכן','وين'],
    ['خبز','חֻ׳בְּז','מאכל שאופים מקמח','לחם','خبز']
  ],[
    ['وين رايح اليوم؟','וֵין רַאיֵח','שאלה על יעד','לאן אתה הולך היום|לאן אתה נוסע היום','رايح اليوم'],
    ['بدي كاسة ميّ','בִּדִּי כַּאסֶה','רצון לשתות','אני רוצה כוס מים|בא לי כוס מים','كاسة مي'],
    ['شو اسمك يا صاحبي؟','שוּ אִסְמַכּ','שאלה בתחילת היכרות','מה השם שלך חבר|איך קוראים לך חבר|מה השם שלך','اسمك صاحبي'],
    ['اليوم الجو منيح','מְנִיח','תיאור של מזג האוויר','היום מזג האוויר טוב|מזג האוויר טוב היום|מזג האוויר היום טוב','الجو منيح'],
    ['السوق قريب من البيت','קַרִיבּ','יחס בין שני מקומות','השוק קרוב לבית|השוק נמצא קרוב לבית','السوق قريب'],
    ['ما عندي وقت هسّا','וַקְת','זמינות ברגע זה','אין לי זמן עכשיו|עכשיו אין לי זמן|אין לי זמן כרגע','وقت هسا'],
    ['ممكن تفتح الشباك؟','מוּמְכֶּן','בקשה מנומסת','אפשר לפתוח את החלון|אתה יכול לפתוח את החלון','ممكن الشباك']
  ],[
    ['رحت عالسوق مبارح، وبكرا برجع','מְבַּארֶח','שימו לב למעבר מעבר לעתיד','הלכתי לשוק אתמול ומחר אחזור|אתמול הלכתי לשוק ומחר אני חוזר|אתמול הלכתי לשוק ומחר אחזור','مبارح برجع'],
    ['بتقدر تستنّاني شوي؟ أنا جاي','תִסְתַנַּאנִי','בקשת המתנה קצרה','אתה יכול לחכות לי קצת אני בא|אפשר שתחכה לי קצת אני מגיע','تستناني جاي'],
    ['كنت بدي أحكي معك بس ما لحقت','מַא לְחֶקְת','כוונה בעבר שלא יצאה לפועל','רציתי לדבר איתך אבל לא הספקתי|רציתי לדבר אתך אבל לא הספקתי','لحقت احكي'],
    ['إذا بدك قهوة، بعملك فنجان','פִנְגַ׳אן','הצעה מותנית','אם אתה רוצה קפה אכין לך ספל|אם תרצה קפה אכין לך כוס|אם אתה רוצה קפה אני אכין לך כוס','بعملك فنجان'],
    ['لسّه ما وصل الباص، خلّينا نمشي','לִסַּה','מציעים חלופה לאוטובוס','האוטובוס עוד לא הגיע בוא נלך|האוטובוס עדיין לא הגיע בוא נלך ברגל','وصل خلينا'],
    ['تذكّرت الموعد بس نسيت الساعة','תְדַ׳כַּרְת','דבר אחד נזכר והשני נשכח','זכרתי את הפגישה אבל שכחתי את השעה|נזכרתי במועד אבל שכחתי את השעה','تذكرت الموعد'],
    ['آخر مرة شفتها كانت قبل أسبوعين','אַאחִ׳ר מַרַּה','מתי התרחש המפגש האחרון?','בפעם האחרונה שראיתי אותה זה היה לפני שבועיים|ראיתי אותה בפעם האחרונה לפני שבועיים','شفتها اسبوعين']
  ],[
    ['بحسب البيان، استؤنف العمل في الميناء','אִסְתֻאְנִפַ','כותרת לדוגמה: הקפידו על ייחוס','לפי ההודעה העבודה בנמל חודשה|לפי ההודעה העבודה בנמל התחדשה|על פי ההודעה העבודה בנמל חודשה','استؤنف البيان'],
    ['البلدية أعلنت عن تأجيل افتتاح السوق','תַאְגִ׳יל','כותרת לדוגמה: מה נדחה?','העירייה הודיעה על דחיית פתיחת השוק|העירייה הכריזה על דחיית פתיחת השוק','البلدية تاجيل'],
    ['ما في داعي تستعجل، لسه معنا وقت','מַא פִי דַאעִי','מרגיעים מישהו שממהר','אין צורך למהר יש לנו עוד זמן|אין טעם שתמהר יש לנו עוד זמן|אין צורך שתמהר עדיין יש לנו זמן','داعي تستعجل'],
    ['مع إنّه الطريق طويلة، مش ندمان إنّي جيت','נַדְמַאן','ויתור והבעת רגש','למרות שהדרך ארוכה אני לא מתחרט שבאתי|אף שהדרך ארוכה אני לא מתחרט שהגעתי','ندمان طويلة'],
    ['لو كنت بعرف، كنت حكيتلك من زمان','מִן זַמַאן','תנאי שלא התקיים בעבר','אם הייתי יודע הייתי אומר לך מזמן|אילו ידעתי הייתי אומר לך מזמן','حكيتلك بعرف'],
    ['من وجهة نظري، الحل ببلّش من الحوار','וִגְ׳הֶת נַטַ׳רִי','הבעת עמדה אישית','מנקודת המבט שלי הפתרון מתחיל בדיאלוג|לדעתי הפתרון מתחיל בשיחה|לדעתי הפתרון מתחיל בדיאלוג','وجهة الحوار'],
    ['لسّه ما في تأكيد رسمي بخصوص الموعد','תַאְכִּיד רַסְמִי','המשפט עוסק במידת הוודאות','עדיין אין אישור רשמי לגבי המועד|אין עדיין אישור רשמי לגבי התאריך','تاكيد رسمي']
  ],[
    ['لو بدنا نغيّر الموعد، كيف بنعتذر بطريقة لطيفة؟','','اعتذر واقترح موعد تاني.','آسف ما بقدر أجي اليوم ممكن نلتقي بكرا|بعتذر عن الموعد ممكن نأجله لبكرا','نعتذر الموعد'],
    ['كيف بتشرح لصاحبك إنّك اختلفت معه بس بتقدّر رأيه؟','','ابدأ بـ «أنا بحترم رأيك».','أنا بحترم رأيك بس عندي وجهة نظر مختلفة|بحترم رأيك بس أنا بشوف الموضوع بطريقة تانية','رأيك وجهة'],
    ['ليش ما رحت عالسوق مع أصحابك؟','','استعمل «لأنّي» مع سبب بسيط.','لأني كنت تعبان|ما رحت لأني كنت تعبان|لأني كنت مشغول','لاني تعبان'],
    ['كيف بتقترح نتأكد من الخبر قبل ما نشاركه؟','','فكّر بالمصدر.','خلينا نتأكد من المصدر قبل ما نشارك الخبر|لازم نراجع المصدر أول','المصدر نشاركه'],
    ['لو صاحبك ضاع بالطريق، كيف ممكن تطمّنه؟','','طمنه واقترح خطوة.','لا تخاف ابعتلي موقعك وأنا بساعدك|ما تقلق ضل مكانك وأنا جاي','تطمنه موقعك'],
    ['شو بتعمل إذا سمعت رأيين مختلفين عن نفس الموضوع؟','','احكِ عن الرأيين قبل القرار.','بسمع الرأيين وبفكر قبل ما أقرر|بحاول أفهم الرأيين قبل ما أحكم','الرأيين مختلفين'],
    ['كيف بتطلب من حدا يعيد الحكي بهدوء؟','','اطلب الإعادة بلطف.','ممكن تعيد اللي حكيت ببطء|ممكن تحكي مرة تانية شوي شوي','تعيد بهدوء']
  ]
];

const TUTOR_PLACEMENT=[
  ['شكرا','מה פירוש המילה?',['בבקשה','תודה','סליחה'],1],
  ['وين رايح اليوم؟','מה שואלים כאן?',['מתי אתה חוזר הביתה?','האם היית שם אתמול?','לאן אתה הולך היום?'],2],
  ['كنت بدي أحكي معك بس ما لحقت','מה הדובר אומר?',['רציתי לדבר איתך, אבל לא הספקתי.','לא רציתי לדבר איתך לפני הפגישה.','דיברתי איתך כי היה לי זמן.'],0]
];

let academyTab='academy',tutorExercise=null,tutorNext=null,tutorDraft='',tutorFeedback=null,tutorHint=false,tutorAi=false;
let placement=null;
function tutorWords(words){
  return Array.isArray(words)?[...new Set(words.filter(word=>typeof word==='string').map(arabicKey).filter(validArabicWord))].slice(0,60):[];
}
function normTutor(value){
  const masteredWords=tutorWords(value?.masteredWords),weakWords=tutorWords(value?.weakWords).filter(word=>!masteredWords.includes(word));
  const number=(n,min,max)=>Number.isInteger(n)?Math.min(max,Math.max(min,n)):min;
  return {level:number(value?.level,1,10),consecutiveCorrect:number(value?.consecutiveCorrect,0,3),consecutiveMistakes:number(value?.consecutiveMistakes,0,2),
    masteredWords,weakWords,familiarWords:tutorWords(value?.familiarWords).filter(word=>!masteredWords.includes(word)),started:value?.started===true};
}
function normalizeTutorSolved(value){
  return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&/^[0-9a-z]{1,8}$/.test(id)))].slice(0,200):[];
}
function tutorDayXP(study){
  return Math.min(TUTOR_DAILY_CREDIT,(study?.tutorSolved?.length||0)*TUTOR_CREDIT);
}
function tutorExerciseId(exercise){
  const input=practiceText(exercise.arabic||exercise.prompt);
  let hash=2166136261;
  for(const char of input)hash=Math.imul(hash^char.codePointAt(0),16777619);
  return (hash>>>0).toString(36);
}
function tutorProfile(){return S.voyage.arabicTutorState}
function tutorCanConnect(){return !!getKey()&&S.cfg.aiConsent}
function clearTutorTransient(){
  academyTab='academy';tutorExercise=tutorNext=tutorFeedback=placement=null;tutorDraft='';tutorHint=tutorAi=false;
}
function localTutorExercises(level){
  const band=Math.floor((level-1)/2);
  return TUTOR_CURRICULUM[band].map(([arabic,reading,hint,answers,words])=>({
    arabic,reading,hint,answers:answers.split('|'),words:tutorWords(words.split(' ')),
    prompt:band===4?'أجب بالعربية':band===3?'הסבירו בעברית את עיקר המסר':'מה המשמעות בעברית?'
  }));
}
function localTutorExercise(){
  const state=tutorProfile(),solved=day(keyOf(new Date())).study.tutorSolved;
  const exercises=localTutorExercises(state.level);
  const weakness=exercise=>exercise.words.filter(word=>state.weakWords.includes(word)).length;
  const ordered=state.level%2===0?[...exercises.slice(3),...exercises.slice(0,3)]:exercises;
  const available=ordered.filter(exercise=>!solved.includes(tutorExerciseId(exercise)));
  return available.sort((a,b)=>weakness(b)-weakness(a))[0]||
    exercises[(exercises.indexOf(tutorExercise)+1)%exercises.length];
}
function parseTutorResponse(raw){
  const text=typeof raw==='string'?raw.trim():'';
  const json=text.match(/\{[^{}]*\}\s*(?:```)?\s*$/u);
  if(!json||text.length>6500)throw Error('Invalid tutor response');
  const meta=JSON.parse(json[0].replace(/```\s*$/,''));
  const {currentLevel,leveledUp,isCorrect,xpEarned,newWords,weakWords}=meta;
  if(!Number.isInteger(currentLevel)||currentLevel<1||currentLevel>10||typeof leveledUp!=='boolean'||typeof isCorrect!=='boolean'||
    !Number.isFinite(xpEarned)||!Array.isArray(newWords)||!Array.isArray(weakWords))throw Error('Invalid tutor metadata');
  const content=text.slice(0,json.index).replace(/```(?:json)?\s*$/,'').trim();
  const field=(label,max)=>str(content.match(new RegExp('^'+label+': *([^\\n]*)','m'))?.[1],max).trim();
  const arabic=field('ערבית',210),prompt=field('אתגר',180),answer=field('תשובה',210);
  const exercise=prompt&&answer&&/\p{Script=Arabic}/u.test(arabic)?{
    prompt,arabic,answers:[answer],reading:field('תעתיק',140),hint:field('רמז',200),
    words:tutorWords(field('מילים',220).split(/\s+/))
  }:null;
  return {isCorrect,currentLevel,leveledUp,exercise,feedback:field('משוב',350),hint:field('רמז',200),newWords:tutorWords(newWords),weakWords:tutorWords(weakWords)};
}

function tutorMarkup(){
  const state=tutorProfile(),credit=tutorDayXP(DD[keyOf(new Date())]?.study);
  const header=studyCardHeading('assets/crew/robin.webp','מורה פרטי','ערבית מדוברת עם רובין','tutorTitle');
  const meter=`<div class="learning-progress tutor-progress"><strong>רמה ${state.level}</strong><label for="tutorStreak">${state.level===10?'רמה מרבית · רצף':'תשובות נכונות ברצף'} <bdi dir="ltr">${state.consecutiveCorrect}/3</bdi></label><progress id="tutorStreak" max="3" value="${state.consecutiveCorrect}"></progress><small><bdi dir="ltr">${credit}/${TUTOR_DAILY_CREDIT} XP</bdi> היום</small></div>`;
  const wrap=body=>`<article class="study-card tutor-room" data-station-room="academy">${header}${meter}${body}</article>`;
  if(placement){
    const [arabic,question,choices]=TUTOR_PLACEMENT[placement.index];
    return wrap(`<p><bdi dir="ltr">${placement.index+1}/3</bdi> · התאמת רמת פתיחה</p><p class="study-inset study-question" lang="ar">${arabic}</p><p>${question}</p>
      <div class="study-answers">${choices.map((choice,id)=>`<button type="button" class="deck-action deck-action-soft" data-act="tutorPlacementAnswer" data-v="${id}">${choice}</button>`).join('')}</div>
      <button type="button" class="deck-action deck-action-soft" data-act="tutorStart">התחלה מרמה 1</button>`);
  }
  if(!state.started)return wrap(`${tutorFeedback?.text?`<p role="status">${esc(tutorFeedback.text)}</p>`:""}<p>תרגיל קצר בכל פעם. שלוש תשובות נכונות ברצף פותחות את הרמה הבאה.</p><div class="study-actions">
    <button type="button" class="deck-action learning-primary" data-act="tutorStart">התחלת תרגול</button>
    <button type="button" class="deck-action deck-action-soft" data-act="tutorPlacement">מבחן פתיחה · 3 שאלות</button></div>`);
  tutorExercise??=localTutorExercise();
  const exercise=tutorExercise,correct=tutorFeedback?.correct;
  const answerInArabic=/\p{Script=Arabic}/u.test(exercise.answers[0]);
  const bank=answerInArabic?tutorWords([...exercise.words,...exercise.answers[0].split(/\s+/)].map(word=>word.replace(/[^\p{Script=Arabic}\p{M}]/gu,''))):[];
  const status=tutorCanConnect()?(tutorAi?'תרגול עם Gemini · התשובה ופרופיל הלמידה נשלחים לבדיקה.':'תרגול מקומי · אפשר להפעיל בדיקה ושיחה עם Gemini.'):'תרגול מקומי · אפשר לחבר Gemini בהגדרות.';
  return wrap(`<div class="tutor-practice">
    <p id="tutorPrompt" dir="auto">${esc(exercise.prompt)}</p>
    <p class="study-inset study-question" lang="ar" dir="rtl">${esc(exercise.arabic)}</p>
    <div class="study-actions">
      <button type="button" class="deck-action deck-action-soft" data-act="tutorSpeak">השמעה בערבית</button>
      <button type="button" class="deck-action deck-action-soft" data-act="tutorHint" aria-expanded="${tutorHint}" aria-controls="tutorHintText">רמז / הצגת תעתיק</button>
    </div>
    <p class="tutor-speech-status sub" id="tutorSpeechStatus" role="status"></p>
    <div id="tutorHintText" class="study-inset" ${tutorHint?'':'hidden'}>${tutorFeedback?.focusWord?`<strong lang="ar" dir="rtl">${esc(tutorFeedback.focusWord)}</strong><br>`:''}${esc(tutorFeedback?.hint||exercise.hint||'התחילו במילת המפתח במשפט.')}${exercise.reading?`<br>${esc(exercise.reading)}`:''}</div>
    ${correct?`<button id="tutorNext" type="button" class="deck-action learning-primary" data-act="tutorNext">לאתגר הבא</button>`:`<form id="tutorForm">
      <label for="tutorAnswer">התשובה שלי</label><textarea id="tutorAnswer" name="answer" rows="2" dir="auto" aria-describedby="tutorPrompt tutorStatus" maxlength="300" required ${busy.tutor?'readonly':''}>${esc(tutorDraft)}</textarea>
      ${bank.length?`<div class="tutor-bank" aria-label="בנק מילים">${bank.slice(0,15).map(word=>`<button type="button" lang="ar" class="deck-action deck-action-soft" data-act="tutorWord" data-v="${esc(word)}" ${busy.tutor?'disabled':''}>${esc(word)}</button>`).join('')}</div>`:''}
      <button type="submit" id="tutorGrade" class="deck-action learning-primary" ${busy.tutor?'disabled':''}>${busy.tutor?'בודק…':'בדיקה'}</button>
    </form>`}
    <div id="tutorStatus" role="status" class="tutor-status" ${tutorFeedback&&typeof correct==='boolean'?`data-learning-result="${correct?'correct':'wrong'}"`:''}>
      ${correct?'<span aria-hidden="true">✓ </span>':''}${esc(tutorFeedback?.text||'')}${tutorFeedback?.xp?` <bdi dir="ltr">+${tutorFeedback.xp} XP</bdi>`:''}
    </div>
  </div>
  <div class="tutor-connection"><p class="sub">${status}</p>${tutorCanConnect()?`<button type="button" class="deck-action deck-action-soft" data-act="tutorAI" aria-pressed="${tutorAi}" ${busy.tutor?'disabled':''}>${tutorAi?'מעבר לתרגול מקומי':'הפעלה עם Gemini'}</button>`:''}</div>`);
}

function tutorAction(action,target){
  const state=tutorProfile();
  if(action==='tutorTab'){
    academyTab=target.dataset.v==='tutor'?'tutor':'academy';
    renderStudy();$(academyTab==='tutor'?'#tutorTitle':'#academyLessonTitle')?.focus();return;
  }
  if(academyTab!=='tutor'||busy.tutor)return;
  if(action==='tutorWord'){
    const answer=$('#tutorAnswer');
    if(!answer)return;
    const start=answer.selectionStart,end=answer.selectionEnd,word=target.dataset.v;
    const spaceBefore=start&&!/\s$/.test(answer.value.slice(0,start))?' ':'';
    const spaceAfter=end<answer.value.length&&!/^\s/.test(answer.value.slice(end))?' ':'';
    const insertion=spaceBefore+word+spaceAfter;
    if(answer.value.length-end+start+insertion.length>answer.maxLength)return;
    answer.setRangeText(insertion,start,end,'end');tutorDraft=answer.value;answer.focus();
    return;
  }
  if(action==='tutorSpeak'){
    const speech=window.speechSynthesis;
    if(speech&&window.SpeechSynthesisUtterance){
      const voice=speech.getVoices().filter(entry=>/^ar(?:-|$)/i.test(entry.lang));
      const utterance=new SpeechSynthesisUtterance(tutorExercise.arabic);
      utterance.voice=voice.find(entry=>entry.lang==='ar-PS')||voice[0]||null;
      utterance.lang=utterance.voice?.lang||'ar-PS';
      utterance.rate=.86;
      utterance.onerror=event=>{if(event.error!=='interrupted'&&event.error!=='canceled'&&$('#tutorSpeechStatus'))$('#tutorSpeechStatus').textContent='השמעה בערבית אינה זמינה במכשיר כרגע.'};
      speech.cancel();speech.speak(utterance);return;
    }
    $('#tutorSpeechStatus').textContent='השמעה אינה זמינה בדפדפן הזה. אפשר להציג את התעתיק.';return;
  }
  if(action==='tutorPlacement'&&!state.started)placement={index:0,score:0};
  if(action==='tutorPlacementAnswer'&&placement){
    const correct=Number(target.dataset.v)===TUTOR_PLACEMENT[placement.index][3];
    placement.score+=Number(correct);placement.index++;
    playGameSound(correct?'answer':'retry');
    if(placement.index===TUTOR_PLACEMENT.length){
      state.level=placement.score+1;state.started=true;placement=null;
      tutorFeedback={text:'רמת הפתיחה נקבעה. אפשר להתחיל לתרגל!'};
      if(!save()){
        state.level=1;state.started=false;
        tutorFeedback={text:'לא ניתן לשמור כרגע את רמת הפתיחה במכשיר.'};
      }
    }
  }
  if(action==='tutorStart'&&!state.started){
    state.started=true;placement=null;
    if(!save()){state.started=false;tutorFeedback={text:'לא ניתן לשמור כרגע את פרופיל הלמידה במכשיר.'}}
    else tutorFeedback=null;
  }
  if(action==='tutorHint')tutorHint=!tutorHint;
  if(action==='tutorAI'&&tutorCanConnect()){
    tutorAi=!tutorAi;
    if(!tutorAi&&tutorNext?.generated)tutorNext=null;
  }
  if(action==='tutorNext'&&tutorFeedback?.correct){
    tutorExercise=tutorNext??localTutorExercise();
    tutorNext=tutorFeedback=null;tutorDraft='';tutorHint=false;
  }
  renderStudy();
  if(action==='tutorHint')$('[data-act=tutorHint]')?.focus({preventScroll:true});
  else if(action==='tutorAI')$('[data-act=tutorAI]')?.focus({preventScroll:true});
  else if(placement)$('[data-act=tutorPlacementAnswer]')?.focus({preventScroll:true});
  else $('#tutorAnswer')?.focus({preventScroll:true});
}

function updateTutorProgress(state,exercise,result,correct,first){
  const previousLevel=state.level;
  const vocabulary=new Set([...exercise.words,...tutorWords(exercise.arabic.split(/[\s،؟.!]+/u))]);
  const specific=correct?result?.newWords:result?.weakWords;
  const targets=specific?.filter(word=>vocabulary.has(word));
  if(correct&&first){
    state.consecutiveMistakes=0;
    state.consecutiveCorrect=Math.min(TUTOR_STREAK,state.consecutiveCorrect+1);
    if(state.consecutiveCorrect===TUTOR_STREAK&&state.level<10){
      state.level++;state.consecutiveCorrect=0;
    }
    const acquired=new Set(state.masteredWords);
    const known=new Set(state.familiarWords);
    for(const word of targets?.length?targets:exercise.words){
      if(known.has(word))acquired.add(word);else known.add(word);
    }
    state.masteredWords=tutorWords([...acquired]);
    state.familiarWords=tutorWords([...known]).filter(word=>!acquired.has(word));
    state.weakWords=state.weakWords.filter(word=>!acquired.has(word));
  }else if(!correct){
    state.consecutiveCorrect=0;
    const seen=Math.min(2,state.consecutiveMistakes+1);
    state.consecutiveMistakes=seen;
    if(seen===2){
      const weak=targets?.length?targets:exercise.words;
      state.weakWords=tutorWords([...weak,...state.weakWords]);
      state.masteredWords=state.masteredWords.filter(word=>!weak.includes(word));
      state.familiarWords=state.familiarWords.filter(word=>!weak.includes(word));
    }
  }
  return state.level!==previousLevel;
}

async function submitTutor(form){
  if(academyTab!=='tutor'||busy.tutor||tutorFeedback?.correct)return;
  const answer=form.elements.answer.value.trim(),exercise=tutorExercise,state=tutorProfile();
  if(!practiceText(answer)||!exercise)return;
  const epoch=aiEpoch,today=keyOf(new Date());
  const connected=tutorAi&&tutorCanConnect();
  tutorDraft=answer;
  let response=null,offline=false;
  if(connected){
    busy.tutor=true;renderStudy();
    try{
      response=parseTutorResponse(await gemini(JSON.stringify({
        level:state.level,consecutiveCorrect:state.consecutiveCorrect,consecutiveMistakes:state.consecutiveMistakes,
        masteredWords:state.masteredWords,weakWords:state.weakWords,challenge:exercise,answer
      }),.35,{systemInstruction:TUTOR_SYSTEM+'\n\n'+TUTOR_FORMAT,text:true}));
    }catch{offline=true}
    if(epoch!==aiEpoch)return;
    busy.tutor=false;
    if(today!==keyOf(new Date())||tutorExercise!==exercise)return;
  }
  const actual=practiceText(answer);
  const correct=response?.isCorrect??exercise.answers.some(example=>practiceText(example)===actual);
  const study=day(today).study,solvedBefore=[...study.tutorSolved],profileBefore=normTutor(state);
  const id=tutorExerciseId(exercise),first=correct&&!solvedBefore.includes(id)&&solvedBefore.length<200;
  const checkpoint=correct?voyageCheckpoint():null,drillsBefore=study.drills;
  const leveledUp=updateTutorProgress(state,exercise,response,correct,first);
  if(first)study.tutorSolved.push(id);
  if(correct)study.drills=true;
  if(!save()){
    S.voyage.arabicTutorState=profileBefore;
    study.tutorSolved=solvedBefore;study.drills=drillsBefore;
    tutorFeedback={text:'לא ניתן לשמור כרגע. התשובה נשארה בתיבה כדי שתוכלו לנסות שוב.'};
    renderStudy();return;
  }
  const xp=tutorDayXP(study)-tutorDayXP({tutorSolved:solvedBefore});
  const repeated=correct&&!first?' התרגיל כבר נספר היום.':'';
  const message=response?.feedback||(correct?'נכון!':'עוד ניסיון אחד. הרמז פתוח מתחת למשפט.');
  tutorFeedback={correct,xp,text:(leveledUp?'עלית לרמה '+state.level+'! ':'')+message+repeated+(offline?' הבדיקה נעשתה בתרגול המקומי.':''),
    focusWord:state.consecutiveMistakes>=2?exercise.words[0]||exercise.arabic.split(/\s+/)[0]:null,
    hint:state.consecutiveMistakes>=2?'נסו להבין את המילה המודגשת, ואז חזרו למשפט. '+(response?.hint||exercise.hint||''):response?.hint||exercise.hint};
  if(correct){
    tutorDraft='';
    const generated=response?.exercise;
    const duplicate=generated&&study.tutorSolved.includes(tutorExerciseId(generated));
    const levelMatches=response?.currentLevel===state.level&&response?.leveledUp===leveledUp;
    tutorNext=generated&&!duplicate&&levelMatches?{...generated,generated:true}:null;
  }else tutorHint=true;
  renderTop();renderStudy();
  if(activeStation!=='academy'||academyTab!=='tutor')return;
  const status=$('#tutorStatus');
  if(leveledUp){playGameSound('level');celebrationBurst(status);navigator.vibrate?.(14)}
  else learningFeedback(status,correct);
  learningXP(status,xp);
  if(correct)reactVoyage('arabic',null,null,xp,checkpoint);
  $(correct?'#tutorNext':'#tutorAnswer')?.focus({preventScroll:true});
}
