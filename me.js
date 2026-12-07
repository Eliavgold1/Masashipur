'use strict';

/* Steps and walk log, entered by hand. Data lives in each day record (steps, walks) in the phone's storage. */

function normWalks(list){
  return (Array.isArray(list)?list:[]).slice(0,10).map(w=>({
    m:Math.max(0,Math.min(600,Math.round(+w?.m)||0)),
    km:Math.max(0,Math.min(200,Math.round((+w?.km||0)*10)/10)),
    note:str(w?.note,60)})).filter(w=>w.m>0||w.km>0);
}

function moveWeek(ws){
  let steps=0,minutes=0,km=0,walks=0,days=0;
  for(let i=0;i<7;i++){
    const d=DD[keyOf(addDays(ws,i))];if(!d)continue;
    steps+=d.steps||0;
    for(const w of d.walks||[]){minutes+=w.m;km+=w.km;walks++}
    if(d.steps||d.walks?.length)days++;
  }
  return {steps,minutes,km:Math.round(km*10)/10,walks,days};
}

function renderMove(){
  const host=$('#move');if(!host)return;
  const k=keyOf(viewDate),d=DD[k],fut=k>keyOf(new Date()),wk=moveWeek(weekStart(viewDate));
  const steps=d?.steps||0,walks=d?.walks||[];
  const nf=n=>Number(n).toLocaleString('he-IL');
  host.innerHTML=`<div class="hd"><div><h2>צעדים והליכה</h2><div class="sub">${esc(fmtDay(viewDate))}. הכנסה ידנית, הנתונים נשמרים רק בטלפון.</div></div></div>
<div class="meters"><div class="sub">היום: <b>${nf(steps)}</b> צעדים${walks.length?` · ${walks.reduce((s,w)=>s+w.m,0)} דק׳ הליכה`:''}</div>
<div class="sub">השבוע: <b>${nf(wk.steps)}</b> צעדים · ${wk.walks} הליכות · ${wk.minutes} דק׳${wk.km?` · ${wk.km} ק״מ`:''} · ${wk.days}/7 ימים</div></div>
${fut?'<p class="hint">אפשר לרשום רק ימים שכבר התחילו.</p>':`
<form class="ftext" id="moveStepsForm"><label for="m-steps">צעדים היום (סה״כ מהשעון או מהטלפון)<input id="m-steps" type="number" min="0" max="100000" inputmode="numeric" value="${steps||''}" placeholder="למשל 8200"></label>
<div class="row-btns" style="margin-top:0"><button class="btn" type="submit">שמירת צעדים</button></div></form>
<form class="ftext" id="moveWalkForm"><label for="m-min">הליכה: כמה דקות<input id="m-min" type="number" min="1" max="600" inputmode="numeric" required placeholder="למשל 30"></label>
<label for="m-km">ק״מ (לא חובה)<input id="m-km" type="number" min="0" max="200" step="0.1" inputmode="decimal" placeholder="למשל 3.5"></label>
<label for="m-note">הערה (לא חובה)<input id="m-note" maxlength="60" placeholder="למשל: הליכת בוקר"></label>
<div class="row-btns" style="margin-top:0"><button class="btn sea" type="submit">הוספת הליכה</button></div></form>`}
${walks.length?`<ul class="foods">${walks.map((w,i)=>`<li><div><b>${w.m} דק׳</b>${w.note?`<small>${esc(w.note)}</small>`:''}</div><span>${w.km?w.km+' ק״מ':''}</span><span class="fbtns"><button class="x" data-act="movedel" data-v="${i}" aria-label="מחיקת הליכה ${i+1}">${ic('minus')}</button></span></li>`).join('')}</ul>`:''}`;
}

document.addEventListener('submit',e=>{
  const id=e.target.id;
  if(id!=='moveStepsForm'&&id!=='moveWalkForm')return;
  e.preventDefault();
  const k=keyOf(viewDate);if(k>keyOf(new Date()))return;
  const d=day(k);
  if(id==='moveStepsForm'){
    d.steps=Math.max(0,Math.min(100000,Math.round(+e.target.elements['m-steps'].value)||0));
  }else{
    const w=normWalks([{m:e.target.elements['m-min'].value,km:e.target.elements['m-km'].value,note:e.target.elements['m-note'].value}]);
    if(!w.length)return;
    d.walks=normWalks([...(d.walks||[]),...w]);
  }
  touch();renderMove();
});
document.addEventListener('click',e=>{
  const t=e.target.closest?.('[data-act="movedel"]');if(!t)return;
  const k=keyOf(viewDate),d=DD[k];if(!d?.walks)return;
  d.walks.splice(+t.dataset.v,1);touch();renderMove();
});
