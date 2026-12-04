'use strict';

const ARABIC_LESSONS=[
  {title:'שלום והיכרות',topic:'ברכה והצגה עצמית בערבית ספרותית',reading:'as-salāmu ʿalaykum. ismī Nūr.',line:'السلام عليكم. اسمي نور.',meaning:'שלום. קוראים לי נור.',variant:['שלום שמי נור','שלום אני נור','שלום קוראים לי נור','שלום עליכם שמי נור'],sentence:'اسمي …',answer:'نور',prompt:'קוראים לי נור',pairs:[['سلام','שלום'],['اسم','שם'],['صباح','בוקר']]},
  {title:'שאלת דרך',topic:'שאלת מקום וזיהוי מילות כיוון',reading:'ayna al-mīnāʾ?',line:'أين الميناء؟',meaning:'איפה הנמל?',variant:['איפה הנמל','היכן הנמל','היכן נמצא הנמל','איפה נמצא הנמל'],sentence:'أين …؟',answer:'الميناء',prompt:'איפה הנמל?',pairs:[['ميناء','נמל'],['طريق','דרך'],['خريطة','מפה']]},
  {title:'שיחה יומיומית',topic:'הבעת צורך והצעת מפגש',reading:'urīdu māʾan, min faḍlik.',line:'أريد ماءً، من فضلك.',meaning:'אני רוצה מים, בבקשה.',variant:['אני רוצה מים בבקשה','אני מבקש מים בבקשה','אני מבקשת מים בבקשה','ברצוני מים בבקשה'],sentence:'أريد …، من فضلك.',answer:'ماء',prompt:'אני רוצה מים, בבקשה',pairs:[['ماء','מים'],['وقت','זמן'],['صديق','חבר']]},
  {title:'קביעת שעה',topic:'תיאום מפגש ושאלות על זמנים',reading:'naltaqī ghadan fī al-masāʾ.',line:'نلتقي غدًا في المساء.',meaning:'ניפגש מחר בערב.',variant:['ניפגש מחר בערב','נפגשים מחר בערב','אנחנו נפגשים מחר בערב'],sentence:'نلتقي غدًا في …',answer:'المساء',prompt:'ניפגש מחר בערב',pairs:[['غدًا','מחר'],['مساء','ערב'],['ساعة','שעה']]},
  {title:'בשוק',topic:'שאלות כמות ומחיר',reading:'kam siʿru hādhā al-khubz?',line:'كم سعر هذا الخبز؟',meaning:'כמה עולה הלחם הזה?',variant:['כמה עולה הלחם הזה','מה מחיר הלחם הזה','כמה הלחם הזה עולה'],sentence:'كم سعر هذا …؟',answer:'الخبز',prompt:'כמה עולה הלחם הזה?',pairs:[['سعر','מחיר'],['خبز','לחם'],['سوق','שוק']]},
  {title:'בקשת עזרה',topic:'פנייה בנימוס והסבר מה דרוש',reading:'ʾaḥtāju ilā musāʿada.',line:'أحتاج إلى مساعدة.',meaning:'אני צריך עזרה.',variant:['אני צריך עזרה','אני צריכה עזרה','אני זקוק לעזרה','אני זקוקה לעזרה'],sentence:'أحتاج إلى …',answer:'مساعدة',prompt:'אני צריך עזרה',pairs:[['مساعدة','עזרה'],['سؤال','שאלה'],['جواب','תשובה']]},
  {title:'ערבית תקשורתית',topic:'קריאת ידיעה והבחנה בין דיווח לייחוס',reading:'qāla al-mutahaddith inna al-mīnāʾ maftūḥ.',line:'قال المتحدث إن الميناء مفتوح.',meaning:'הדובר אמר שהנמל פתוח.',variant:['הדובר אמר שהנמל פתוח','אמר הדובר כי הנמל פתוח','הדובר אמר כי הנמל פתוח','הדובר מסר שהנמל פתוח'],sentence:'قال المتحدث إن الميناء …',answer:'مفتوح',prompt:'הדובר אמר שהנמל פתוח',pairs:[['خبر','ידיעה'],['عنوان','כותרת'],['مفتوح','פתוח']]},
  {title:'הקשר וייחוס',topic:'קריאה ביקורתית של דיווח ועמדת מקור',reading:'bi-ḥasabi at-taqrīr, badaʾa al-ʿamalu al-yawm.',line:'بحسب التقرير، بدأ العمل اليوم.',meaning:'לפי הדיווח, העבודה החלה היום.',variant:['לפי הדיווח העבודה החלה היום','על פי הדיווח העבודה החלה היום','לפי הדוח העבודה התחילה היום','לפי הדיווח העבודה התחילה היום'],sentence:'بحسب …، بدأ العمل اليوم.',answer:'التقرير',prompt:'לפי הדיווח, העבודה החלה היום',pairs:[['تقرير','דיווח'],['عمل','עבודה'],['يوم','יום']]}
];
const ACADEMY_MODES={choice:'בחירה',translation:'תרגום חופשי',pairs:'התאמת זוגות',sentence:'השלמת משפט',recall:'שליפה מהזיכרון',newsword:'מילים מהמודיעין'};
const LESSON_SEQUENCE=['choice','translation','pairs','sentence'];
let academyFeedback=null;
const REVIEW_INTERVALS=[1,3,7,14,30];
let academyMode='choice',lessonIndex=null,pairState=null,drillNote='',drillDraft='',newsReviewWord='',recallWord=null;

function arabicKey(value){
  return String(value??'').normalize('NFKC').trim()
    .replace(/[\u0640\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا');
}
function practiceText(value){
  return arabicKey(value).toLowerCase().replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();
}
function validArabicWord(value){
  return typeof value==='string'&&/^[\p{Script=Arabic}\p{M}]{1,32}$/u.test(value)&&/\p{L}/u.test(value);
}
function normAcademy(raw){
  const newsWords={};
  for(const [word,meaning] of Object.entries(raw?.newsWords||{}).slice(0,300)){
    if(validArabicWord(word)&&typeof meaning==='string'&&meaning.trim())newsWords[word]=meaning.trim().slice(0,100);
  }
  const reviews={};
  for(const [id,state] of Object.entries(raw?.reviews||{})){
    const wordId=id[0]==='w'?Number(id.slice(1)):-1;
    if((id==='w'+wordId&&validWord(wordId))||(id.startsWith('n:')&&Object.hasOwn(newsWords,id.slice(2)))){
      if(!isDate(state?.due)||!isDate(state?.last))continue;
      reviews[id]={level:Math.max(0,Math.min(5,Number.isInteger(state.level)?state.level:0)),due:state.due,last:state.last,production:state.production===true};
    }
  }
  const lessons={};
  for(let i=0;i<ARABIC_LESSONS.length;i++){
    const modes=raw?.lessons?.[i];
    if(Array.isArray(modes))lessons[i]=[...new Set(modes.filter(mode=>['choice','translation','pairs','sentence'].includes(mode)))];
  }
  return {newsWords,reviews,lessons};
}

function reviewWord(id,correct,date,production=false){
  const reviews=S.voyage.academy.reviews;
  const previous=reviews[id], today=keyOf(date);
  if(correct&&previous&&(previous.last===today||previous.due>today)){
    if(production)previous.production=true;
    return;
  }
  const level=correct?Math.min(5,(previous?.level||0)+1):0;
  reviews[id]={level,last:today,production:correct&&(production||previous?.production===true),due:keyOf(addDays(date,level?REVIEW_INTERVALS[level-1]:1))};
}
function scheduledWords(today,ids){
  const reviews=S.voyage.academy.reviews;
  const due=ids.filter(id=>reviews['w'+id]?.due<=today);
  if(due.length){
    const earliest=due.reduce((oldest,id)=>minDate(oldest,reviews['w'+id].due),today);
    return due.filter(id=>reviews['w'+id].due===earliest);
  }
  const fresh=ids.filter(id=>!reviews['w'+id]);
  return academyReview(today,fresh.length?fresh:ids);
}
function minDate(a,b){return a<b?a:b}

function unlockedLesson(){
  const lessons=S.voyage.academy.lessons;
  const index=ARABIC_LESSONS.findIndex((_,i)=>(lessons[i]?.length||0)<4);
  return index===-1?ARABIC_LESSONS.length-1:index;
}

function currentLesson(){return Math.min(lessonIndex??unlockedLesson(),unlockedLesson())}
function markAcademyPractice(mode){
  const index=currentLesson();
  const modes=S.voyage.academy.lessons[index]??=[];
  if(!modes.includes(mode))modes.push(mode);
  const study=day(keyOf(new Date())).study;
  const lessonWords=new Set(ARABIC_LESSONS[index].pairs.map(([word])=>arabicKey(word)));
  const matched=WORD_BANK.flatMap(([word],id)=>lessonWords.has(arabicKey(word))?[id]:[]);
  study.seen=wordIds([...study.seen,...matched]);
  study.drills=true;
  quizRound=null;
}

function nextNewsWord(today){
  const {newsWords,reviews}=S.voyage.academy;
  const words=Object.keys(newsWords);
  const available=words.filter(word=>!reviews['n:'+word]||reviews['n:'+word].due<=today);
  return (available.length?available:words).sort((a,b)=>(reviews['n:'+a]?.due||'').localeCompare(reviews['n:'+b]?.due||''))[0]||'';
}

function academyResult(mode,id,side){
  if(academyFeedback?.mode!==mode||academyFeedback.id!==id||academyFeedback.side!==side)return '';
  return `data-learning-result="${academyFeedback.correct?'correct':'wrong'}"`;
}
function academyCheck(correct){return correct?' <span class="learning-check" aria-label="נכון">✓</span>':''}
function finishAcademyFeedback(wasComplete,target){
  const complete=S.voyage.academy.lessons[currentLesson()]?.length===LESSON_SEQUENCE.length;
  if(complete&&!wasComplete){
    const dialog=$('#lessonComplete');
    playGameSound('lesson');
    dialog.showModal();
    celebrationBurst(dialog.querySelector('.learning-medal'));
    dialog.addEventListener('close',()=>$('#academyContinue,#academyLessonTitle')?.focus(),{once:true});
  }else if(academyFeedback)learningFeedback(target,academyFeedback.correct);
}

function pairDrill(lesson){
  pairState??={selected:null,done:[]};
  const buttons=(side,items)=>items.map(([word,meaning],i)=>({text:side==='ar'?word:meaning,index:i}))
    .sort((a,b)=>a.text.localeCompare(b.text)).map(({text,index})=>`<button type="button" class="deck-action deck-action-soft" data-act="academyPair" data-side="${side}" data-v="${index}" ${pairState.done.includes(index)?'disabled':''} aria-pressed="${side==='ar'&&pairState.selected===index}" ${side==='ar'?'lang="ar"':''} ${pairState.done.includes(index)?'data-learning-result="correct"':academyResult('pairs',index,side)}>${text}${academyCheck(pairState.done.includes(index))}</button>`).join('');
  return `<div class="academy-match"><div>${buttons('ar',lesson.pairs)}</div><div>${buttons('he',lesson.pairs)}</div></div>`;
}

function academyMarkup(date){
  const today=keyOf(date),index=currentLesson(),lesson=ARABIC_LESSONS[index],academy=S.voyage.academy;
  const known=learnedWords(today).size+Object.keys(academy.newsWords).length;
  const mastered=Object.values(academy.reviews).filter(review=>review.level>=4&&review.production).length;
  const due=Object.values(academy.reviews).filter(review=>review.due<=today).length;
  const words=Object.keys(academy.newsWords).length;
  if(academyMode==='newsword'&&!Object.hasOwn(academy.newsWords,newsReviewWord))newsReviewWord=nextNewsWord(today);
  let exercise='';
  if(academyMode==='pairs')exercise=pairDrill(lesson);
  if(academyMode==='choice'){
    const options=lesson.pairs.map(([,he],i)=>({he,i})).sort((a,b)=>a.he.localeCompare(b.he));
    exercise=`<p class="study-inset study-question" lang="ar">${lesson.pairs[0][0]}</p><div class="study-answers">
    ${options.map(({he,i})=>`<button class="deck-action deck-action-soft" data-act="academyLessonChoice" data-v="${i}" ${academyResult('choice',i)}>${he}${academyCheck(academyFeedback?.mode==='choice'&&academyFeedback.id===i&&academyFeedback.correct)}</button>`).join('')}</div>`;
  }
  if(academyMode==='recall'&&recallWord===null)recallWord=scheduledWords(today,[...learnedWords(today)])[0]??null;
  if(['translation','sentence','newsword','recall'].includes(academyMode)){
    const prompt=academyMode==='sentence'?lesson.sentence:academyMode==='newsword'?newsReviewWord:academyMode==='recall'?WORD_BANK[recallWord]?.[0]:lesson.line;
    exercise=prompt?`<form id="academyDrill"><p class="study-inset study-question" lang="ar">${esc(prompt)}</p>
      <label for="academyAnswer">${academyMode==='sentence'?lesson.prompt:'תרגום לעברית'}</label>
      <input ${academyResult(academyMode,undefined)} aria-describedby="academyFeedback" id="academyAnswer" name="answer" value="${esc(drillDraft)}" maxlength="160" required ${academyMode==='sentence'?'lang="ar"':''}>
      <button class="deck-action" type="submit">בדיקה</button></form>`:
      (academyMode==='recall'?'<p>יש לעבור תחילה על מילה אחת במאגר.</p>':'<p>אפשר להוסיף מילים אחרי בדיקת תרגום בחדר המודיעין.</p>');
  }
  const completed=academy.lessons[index]||[],progress=completed.length;
  const next=completed.includes(academyMode)&&LESSON_SEQUENCE.find(mode=>!completed.includes(mode));
  const showModes=$('#academyModes')?.open;
  const showPath=$('#academyPath')?.open;
  const showExample=$('#academyExample')?.open;
  return `<article class="study-card" data-station-room="academy">
    ${studyCardHeading('assets/crew/robin.webp',lesson.title,lesson.topic,'academyLessonTitle')}
    <div class="learning-progress"><label for="lessonProgress"><bdi dir="ltr">${progress}/4</bdi> תרגילים</label><progress id="lessonProgress" max="4" value="${progress}"></progress></div>
    <details class="academy-disclosure" id="academyModes" ${showModes?'open':''}>
      <summary>סוג תרגול <span>${ACADEMY_MODES[academyMode]}</span></summary>
      <div class="academy-controls" role="group" aria-label="סוג תרגול">${Object.entries(ACADEMY_MODES).map(([mode,label])=>`<button type="button" class="deck-action deck-action-soft" data-act="academyMode" data-v="${mode}" aria-pressed="${mode===academyMode}">${label}${mode==='newsword'?` (${words})`:''}${academyCheck(completed.includes(mode))}</button>`).join('')}</div>
    </details>
    ${exercise}<p class="academy-feedback" id="academyFeedback" role="status">${esc(drillNote)}</p>
    ${next?`<button id="academyNext" type="button" class="deck-action learning-primary" data-act="academyNext" data-v="${next}">לתרגיל הבא</button>`:''}
    ${index<unlockedLesson()&&progress===4?`<button type="button" class="deck-action" id="academyContinue" data-act="academyContinue" data-v="${index+1}">לשיעור הבא · ${ARABIC_LESSONS[index+1].title}</button>`:''}
    <details class="academy-disclosure" id="academyPath" ${showPath?'open':''}>
      <summary>מסלול הלמידה <span>${progress} מתוך 4 תרגילים בשיעור</span></summary>
      <p class="sub">חשיפה ל־${known} מילים · שליטה ב־${mastered} · ${due} לחזרה היום</p>
      <div class="academy-path" role="group" aria-label="מסלול הלמידה">${ARABIC_LESSONS.map((entry,i)=>`<button type="button" class="deck-action deck-action-soft" data-act="academyLesson" data-v="${i}" aria-pressed="${i===index}" ${i>unlockedLesson()?'disabled':''}>${entry.title}</button>`).join('')}</div>
    </details>
    <details class="academy-disclosure" id="academyExample" ${showExample?'open':''}><summary>דוגמה מהשיעור</summary><p lang="ar">${lesson.line}</p><p dir="ltr">${lesson.reading}</p><p>${lesson.meaning}</p></details>
    <div class="station-links"><button type="button" class="deck-action deck-action-soft" data-act="station" data-v="news">חדר המודיעין</button></div>
  </article>`;
}

function academyAction(action,target){
  const id=target.dataset.v;
  const wasComplete=S.voyage.academy.lessons[currentLesson()]?.length===LESSON_SEQUENCE.length;
  academyFeedback=null;
  if(['academyLesson','academyContinue'].includes(action)&&Number.isInteger(Number(id))&&Number(id)>=0&&Number(id)<=unlockedLesson()){
    lessonIndex=Number(id);pairState=null;drillNote=drillDraft='';
    if(action==='academyContinue')academyMode='choice';
  }
  if(['academyMode','academyNext'].includes(action)&&Object.hasOwn(ACADEMY_MODES,id)){
    academyMode=id;pairState=null;drillNote=drillDraft='';
    if(id==='newsword')newsReviewWord=nextNewsWord(keyOf(new Date()));
    if(id==='recall')recallWord=null;
  }
  if(action==='academyLessonChoice'&&academyMode==='choice'){
    lessonIndex=currentLesson();
    const lesson=ARABIC_LESSONS[lessonIndex],correct=Number(id)===0;
    academyFeedback={mode:'choice',id:Number(id),correct};
    drillNote=correct?'נכון. התשובה נשמרה.':`התשובה היא ${lesson.pairs[0][1]}.`;
    if(correct){
      const checkpoint=voyageCheckpoint();
      markAcademyPractice('choice');save();reactVoyage('arabic',null,null,0,checkpoint);
    }
  }
  if(action==='academyPair'&&academyMode==='pairs'){
    lessonIndex=currentLesson();
    const index=Number(id);
    if(!pairState||index<0||index>=3||pairState.done.includes(index))return;
    if(target.dataset.side==='ar'){pairState.selected=index;drillNote='בחרו את התרגום המתאים.'}
    else if(pairState.selected===index){
      academyFeedback={mode:'pairs',id:index,side:'he',correct:true};
      pairState.done.push(index);pairState.selected=null;drillNote='הזוג תואם.';
      if(pairState.done.length===3){
        const checkpoint=voyageCheckpoint();
        markAcademyPractice('pairs');save();drillNote='כל הזוגות הותאמו.';reactVoyage('arabic',null,null,0,checkpoint);
      }
    }else{academyFeedback={mode:'pairs',id:index,side:'he',correct:false};drillNote='נסו שוב. מתחילים בבחירת מילה בערבית.'}
  }
  renderStudy();
  const current=document.querySelector(`[data-act="${action}"][data-v="${id}"]${target.dataset.side?`[data-side="${target.dataset.side}"]`:''}`);
  const next=$('#academyNext');
  if(['academyContinue','academyNext'].includes(action))($('#academyAnswer')||$('.study-answers button,.academy-match button'))?.focus();
  else if(academyFeedback?.correct&&next)next.focus({preventScroll:true});
  else if(current?.disabled)$('.academy-match button:not(:disabled)')?.focus({preventScroll:true});
  else current?.focus({preventScroll:true});
  finishAcademyFeedback(wasComplete,current);
}

function submitAcademy(form){
  lessonIndex=currentLesson();
  const lesson=ARABIC_LESSONS[lessonIndex],date=new Date();
  const draft=form.elements.answer.value;
  const input=practiceText(draft);
  if(!input)return;
  let correct=false,example='';
  if(academyMode==='translation'){correct=lesson.variant.some(text=>practiceText(text)===input);example=lesson.meaning}
  if(academyMode==='sentence'){correct=practiceText(lesson.answer)===input;example=lesson.answer}
  if(academyMode==='newsword'&&newsReviewWord){
    example=S.voyage.academy.newsWords[newsReviewWord];
    correct=practiceText(example)===input;
    reviewWord('n:'+newsReviewWord,correct,date,true);
  }
  if(academyMode==='recall'&&recallWord!==null){
    example=WORD_BANK[recallWord][2];
    correct=practiceText(example)===input;
    reviewWord('w'+recallWord,correct,date,true);
  }
  const wasComplete=S.voyage.academy.lessons[lessonIndex]?.length===LESSON_SEQUENCE.length;
  const checkpoint=correct?voyageCheckpoint():null;
  if(correct){
    if(['translation','sentence'].includes(academyMode))markAcademyPractice(academyMode);
    else day(keyOf(date)).study.drills=true;
  }
  drillNote=correct?'נכון. ההתקדמות נשמרה.':`רמז: התשובה מתחילה ב־${example.split(/\s+/)[0].slice(0,4)}… אפשר לתקן ולנסות שוב.`;
  academyFeedback={mode:academyMode,correct};
  drillDraft=correct?'':draft;save();renderStudy();
  if(correct)reactVoyage('arabic',null,null,0,checkpoint);
  const answer=$('#academyAnswer');
  ((correct&&$('#academyNext'))||answer)?.focus({preventScroll:true});
  finishAcademyFeedback(wasComplete,answer);
}

function clearAcademyTransient(){
  academyFeedback=null;academyMode='choice';lessonIndex=pairState=recallWord=null;drillNote=drillDraft=newsReviewWord='';
}
