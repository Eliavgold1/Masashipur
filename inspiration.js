'use strict';
let inspirationDay=null;

function inspirationChapter(date){
  const voice=weeklyVoice(date),journey=INSPIRATION_JOURNEYS[WEEKLY_VOICES.indexOf(voice)];
  const index=inspirationDay??date.getDay();
  const [quote,work,source]=voice.quotes[index===4||index===3?1:0];
  const primary=[0,1].includes(index)?journey.biography:source;
  return `<nav class="inspiration-days" aria-label="שבעת פרקי ההשראה">${DS.map((label,i)=>`<button type="button" class="deck-action deck-action-soft" data-act="adventurechapter" data-v="${i}" aria-label="${DN[i]} · ${INSPIRATION_DAYS[i]}" aria-current="${i===index?'step':'false'}">${label}</button>`).join('')}</nav>
    <h4>${DN[index]} · ${INSPIRATION_DAYS[index]}</h4>
    <p>${index===0?voice.bio:journey.chapters[index-1]}</p>
    ${index===2?`<blockquote class="study-inset">״${esc(quote)}״</blockquote>`:''}
    <div class="station-links"><a href="${esc(primary)}" target="_blank" rel="noopener noreferrer">${primary===journey.biography?'ערך ביוגרפי · Britannica':esc(work)}</a>
    ${primary!==journey.biography?`<a href="${esc(journey.biography)}" target="_blank" rel="noopener noreferrer">הקשר ביוגרפי · Britannica</a>`:''}
    ${index<6?`<button type="button" class="deck-action deck-action-soft" data-act="adventurechapter" data-v="${index+1}">לפרק הבא</button>`:''}</div>`;
}

function chooseInspirationDay(index){
  if(!Number.isInteger(index)||index<0||index>6)return;
  inspirationDay=index;renderStudy();
  $('.inspiration-days [aria-current="step"]')?.focus({preventScroll:true});
}
