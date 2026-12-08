'use strict';
/* Book learning: a log of books with a short summary, key principles and ways to apply them.
   Stored in S.books on the phone. Gemini (optional) can write a summary for a title; it may be inexact. */

const BOOK_SEED=[{id:'letthem',title:'The Let Them Theory',author:'Mel Robbins',status:'reading',added:'2026-12-08',src:'built-in',
 summary:'הרעיון המרכזי: אי אפשר לשלוט בהתנהגות של אחרים, ומנסים לעשות זאת עולה הרבה אנרגיה. כשמישהו לא מזמין, מאחר או חושב אחרת, אומרים "תן להם", ואז מחליטים מה לעשות בשלך. הספר מחבר בין שני צעדים: להרפות ממה שלא בשליטה, ולהתמקד במה שכן.',
 principles:['תן להם: אנשים יבחרו ויתנהגו כרצונם, וזה לא עניין שלי לתקן.','תן לי: אחרי שהרפיתי, אני בוחר איך אני מגיב ומה אני עושה עכשיו.','להפסיק לנהל את הרגשות והדעות של אחרים.','להשקיע בקשרים שמחזירים, ולהניח לאלה שלא.','תשומת לב היא משאב מוגבל, כדאי לבחור עליו.'],
 apply:['כשמשהו מעצבן אותי, לכתוב משפט אחד: "תן להם" ומיד אחריו "תן לי: אני אעשה...".','לפני תגובה בקבוצה או במשפחה, לשאול אם זה בשליטתי.','לבחור הערב אדם אחד שרוצים להשקיע בו זמן ולקבוע איתו.'],
 note:'סיכום כללי שנכתב מהידע שלי על הספר, ייתכנו אי דיוקים. כדאי לעדכן לפי מה שקראת.'}];

function normBooks(list){
  const arr=Array.isArray(list)?list:[];
  const out=arr.slice(0,60).map(b=>{
    if(!b||typeof b!=='object')return null;
    const title=str(b.title,120).trim();if(!title)return null;
    const lst=(x,n)=>(Array.isArray(x)?x:[]).slice(0,8).map(s=>str(s,240).trim()).filter(Boolean).slice(0,n);
    return {id:str(b.id,24)||('b'+Math.random().toString(36).slice(2,9)),title,author:str(b.author,80).trim(),
      status:b.status==='done'?'done':'reading',added:/^\d{4}-\d{2}-\d{2}$/.test(b.added||'')?b.added:keyOf(new Date()),
      src:b.src==='gemini'?'gemini':b.src==='built-in'?'built-in':'manual',
      summary:str(b.summary,900),principles:lst(b.principles,8),apply:lst(b.apply,6),note:str(b.note,600),myNote:b.myNote===undefined?undefined:str(b.myNote,600),
      sources:(Array.isArray(b.sources)?b.sources:[]).slice(0,4).map(s=>({t:str(s?.t,80),u:/^https:\/\//i.test(s?.u||'')?str(s.u,300):''})).filter(s=>s.u)};
  }).filter(Boolean);
  return out;
}
function booksList(){
  if(!Array.isArray(S.books)||(!S.books.length&&!S.booksSeeded)){S.books=normBooks([...(S.books||[]),...BOOK_SEED]);S.booksSeeded=true;save()}
  return S.books;
}

let bookOpen='',bookBusy=false,bookMsg=null,bookDraft={title:'',author:''};
function bookMarkup(){
  const list=booksList(),canAI=!!getKey()&&S.cfg.aiConsent;
  const li=list.map(b=>`<li class="book-row"><button type="button" class="book-title" data-act="bookopen" data-v="${esc(b.id)}" aria-expanded="${bookOpen===b.id}"><b>${esc(b.title)}</b>${b.author?` <span class="sub">${esc(b.author)}</span>`:''}<span class="book-state">${b.status==='done'?'נקרא':'בקריאה'}</span></button>${bookOpen===b.id?bookDetail(b):''}</li>`).join('');
  return `<article class="study-card" data-station-room="academy">
    ${studyCardHeading('assets/img/icon-xp.webp','ספרים','יומן ספרים: סיכום, עקרונות ויישום')}
    <ul class="book-list">${li||'<li class="sub">עוד אין ספרים.</li>'}</ul>
    <form id="bookForm"><label for="bookTitle">ספר חדש</label>
      <input id="bookTitle" maxlength="120" placeholder="שם הספר" value="${esc(bookDraft.title)}" required>
      <input id="bookAuthor" maxlength="80" placeholder="מחבר (לא חובה)" value="${esc(bookDraft.author)}">
      <div class="study-actions"><button type="submit" class="deck-action" name="mode" value="add">הוספה ליומן</button>
      <button type="submit" class="deck-action deck-action-soft" name="mode" value="ai" ${bookBusy||!canAI?'disabled':''}>${bookBusy?'כותב סיכום…':'הוספה עם סיכום מ־Gemini'}</button></div>
      ${canAI?'<p class="sub">ל־Gemini נשלחים שם הספר והמחבר בלבד. הסיכום עלול לטעות, כדאי לבדוק.</p>':'<p class="sub">סיכום אוטומטי דורש מפתח Gemini ואישור שיתוף בהגדרות. אפשר גם לכתוב ידנית.</p>'}
    </form>
    ${bookMsg?`<p class="study-feedback${bookMsg.err?' err':''}" role="status">${esc(bookMsg.t)}</p>`:''}
  </article>`;
}
function bookDetail(b){
  const ul=a=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="sub">עוד לא נכתב.</p>';
  return `<div class="study-inset book-detail">
    ${b.summary?`<p>${esc(b.summary)}</p>`:'<p class="sub">אין עדיין סיכום.</p>'}
    <h4>עקרונות מרכזיים</h4>${ul(b.principles)}
    <h4>איך מיישמים</h4>${ul(b.apply)}
    ${b.sources.length?`<p class="sub">מקורות: ${b.sources.map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t||'מקור')}</a>`).join(' · ')}</p>`:''}
    ${b.note&&b.src!=='manual'?`<p class="sub">${esc(b.note)}</p>`:''}
    <label for="bookNote-${esc(b.id)}">ההערות שלי</label>
    <textarea id="bookNote-${esc(b.id)}" class="book-note" data-id="${esc(b.id)}" maxlength="600" rows="3">${esc(b.myNote||'')}</textarea>
    <div class="study-actions"><button type="button" class="deck-action deck-action-soft" data-act="bookstatus" data-v="${esc(b.id)}">${b.status==='done'?'סימון כבקריאה':'סימון כנקרא'}</button>
    <button type="button" class="deck-action deck-action-soft" data-act="bookdel" data-v="${esc(b.id)}">מחיקה</button></div></div>`;
}
function bookAction(action,el){
  const target=el?.dataset?.v;
  if(action==='bookopen'){bookOpen=bookOpen===target?'':target;renderStudy();return true}
  if(action==='bookstatus'){const b=booksList().find(x=>x.id===target);if(b){b.status=b.status==='done'?'reading':'done';save();renderStudy()}return true}
  if(action==='bookdel'){if(confirm('למחוק את הספר מהיומן?')){S.books=booksList().filter(x=>x.id!==target);bookOpen='';save();renderStudy()}return true}
  return false;
}
function bookAdd(title,author,extra={}){
  const [nb]=normBooks([{title,author,id:'b'+Date.now().toString(36),added:keyOf(new Date()),status:'reading',...extra}]);
  if(!nb)return null;S.books=[nb,...booksList()].slice(0,60);bookOpen=nb.id;bookDraft={title:'',author:''};save();return nb;
}
async function bookSubmit(form,mode){
  const title=form.elements.bookTitle.value.trim(),author=form.elements.bookAuthor.value.trim();
  if(!title)return;
  if(mode!=='ai'){bookAdd(title,author,{src:'manual'});bookMsg={t:'הספר נוסף ליומן.'};renderStudy();return}
  if(bookBusy||!getKey()||!S.cfg.aiConsent)return;
  bookDraft={title,author};bookBusy=true;bookMsg=null;renderStudy();
  const epoch=aiEpoch;
  const prompt=`Use Google Search. Write a short learning summary in natural Hebrew of the book "${title}"${author?' by '+author:''}. If you cannot identify the book with confidence, return {"unknown":true}. Be practical and use only what you are confident about. Do not quote long passages.
Return one JSON object only: {"summary":"3-4 sentences","principles":["4 to 6 key principles"],"apply":["3 concrete ways to apply them this week"]}`;
  try{
    const {data,sources}=await geminiSearch(prompt);
    if(data&&data.unknown)throw new Error('Gemini לא הצליח לזהות את הספר. אפשר להוסיף אותו ידנית.');
    const nb=bookAdd(title,author,{src:'gemini',summary:data?.summary,principles:data?.principles,apply:data?.apply,sources,note:'הסיכום נכתב על ידי Gemini ועלול לטעות.'});
    if(!nb||!nb.principles.length)throw new Error('התוכן שהתקבל היה חלקי. אפשר לנסות שוב.');
    bookMsg={t:'הספר נוסף עם סיכום.'};
  }catch(e){if(e.name!=='AbortError')bookMsg={t:e.message,err:1}}
  finally{if(epoch===aiEpoch){bookBusy=false;renderStudy()}}
}
document.addEventListener('submit',e=>{if(e.target.id==='bookForm'){e.preventDefault();bookSubmit(e.target,e.submitter?.value||'add')}});
document.addEventListener('input',e=>{
  if(e.target.id==='bookTitle')bookDraft.title=e.target.value;
  if(e.target.id==='bookAuthor')bookDraft.author=e.target.value;
  if(e.target.classList?.contains('book-note')){const b=booksList().find(x=>x.id===e.target.dataset.id);if(b){b.myNote=str(e.target.value,600);save()}}
});
