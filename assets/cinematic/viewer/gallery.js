'use strict';

const officers = [
  ['legacy','סאמי'],['luffy','לופי'],['zoro','זורו'],['nami','נאמי'],
  ['sanji','סאנג׳י'],['chopper','צ׳ופר'],['usopp','אוסופ'],['robin','רובין'],['vivi','ויוי']
];
const scenes = [
  ['dusk','סערת שקיעה','אור ענברי על הסיפון הרטוב, כשהקפטן והקצין מתקדמים לעבר תמנון הסוכר.'],
  ['waves','הגל המתנפץ','קצף נשבר מעל המעקה ועוטף את הצוות בשוט נמוך מזווית אלכסונית.'],
  ['moon','מארב לאור הירח','הצוות מתחמק מזרוע התמנון בין אור הירח לאור הפנס.']
];
const assetBase = 'assets/cinematic/duels/';
const crewControl = document.getElementById('crew');
const sceneControl = document.getElementById('scenes');
const image = document.getElementById('scene-image');
const frame = document.getElementById('frame');
const heading = document.getElementById('scene-title');
const description = document.getElementById('scene-description');
const play = document.getElementById('play');
const detail = document.getElementById('detail');
const detailImage = document.getElementById('detail-image');
const detailTitle = document.getElementById('detail-title');

function selection(){
  const params=new URLSearchParams(location.hash.slice(1));
  return [
    officers.find(([id])=>id===params.get('crew'))||officers[0],
    scenes.find(([id])=>id===params.get('scene'))||scenes[0]
  ];
}

function select(officer, scene){
  const params=new URLSearchParams({crew:officer,scene});
  history.replaceState(null,'','#'+params);
  showScene();
}

function button(label,id,callback){
  const item=document.createElement('button');
  item.type='button';
  item.dataset.id=id;
  item.textContent=label;
  item.addEventListener('click',callback);
  return item;
}

for(const [id,name] of officers){
  const item=button(name,id,()=>select(id,selection()[1][0]));
  const portrait=document.createElement('img');
  portrait.src='assets/cinematic/'+id+'-storm.webp';
  portrait.alt='';
  item.prepend(portrait);
  crewControl.append(item);
}
for(const [id,name] of scenes){
  sceneControl.append(button(name,id,()=>select(selection()[0][0],id)));
}

function stopCamera(){
  image.classList.remove('camera');
  frame.removeAttribute('data-battle-motion');
  play.textContent='נגן סצנה';
  play.setAttribute('aria-pressed','false');
}

function showScene(){
  const [[officer,name],[scene,title,caption]]=selection();
  crewControl.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.id===officer)));
  sceneControl.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.id===scene)));
  heading.textContent=name+' · '+title;
  description.textContent=caption;
  frame.dataset.scene=scene;
  stopCamera();
  image.src=assetBase+officer+'-'+scene+'.webp';
  image.alt='הקפטן ו'+name+' מול תמנון הסוכר · '+title;
}

play.addEventListener('click',()=>{
  if(image.classList.contains('camera')){stopCamera();return;}
  image.classList.add('camera');
  frame.setAttribute('data-battle-motion','');
  play.textContent='עצירת תנועה';
  play.setAttribute('aria-pressed','true');
});
image.addEventListener('animationend',stopCamera);
document.getElementById('full').addEventListener('click',()=>{
  detailImage.src=image.src;
  detailImage.alt=image.alt;
  detailTitle.textContent=heading.textContent;
  detail.showModal();
});
addEventListener('hashchange',showScene);
showScene();
