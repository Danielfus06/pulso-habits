const apps={instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube'};
const requested=new URLSearchParams(location.search).get('app');
const app=Object.hasOwn(apps,requested)?requested:'instagram';
document.querySelector('#app-label').textContent='ANTES DE ABRIR '+apps[app].toUpperCase();
let tone='directo';try{tone=JSON.parse(localStorage.getItem('pulso-state'))?.tone||tone;}catch{}
document.querySelector('#phrase').textContent=PulsoCore.localQuote('screen',tone,Math.floor(Math.random()*100));
const key='pulso-pause-'+app, enter=document.querySelector('#enter');
let deadline=0,timer;
try{const saved=Number(sessionStorage.getItem(key));if(saved>0&&saved<=Date.now()+60000)deadline=saved;}catch{}
function update(){
  const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
  document.querySelector('#seconds').textContent=PulsoCore.countdown(remaining);
  enter.disabled=remaining>0;enter.textContent=remaining?'Espera un momento…':'Entrar a '+apps[app];
  if(!remaining){clearInterval(timer);document.querySelector('#hint').textContent='Has esperado el minuto. Tú decides.';}
}
function start(){update();if(deadline>Date.now())timer=setInterval(update,500);}
enter.addEventListener('click',()=>{
  if(!deadline){deadline=Date.now()+60000;try{sessionStorage.setItem(key,String(deadline));}catch{}start();return;}
  if(Date.now()<deadline)return;
  try{sessionStorage.removeItem(key);}catch{}
  location.href='shortcuts://run-shortcut?name='+encodeURIComponent('Pulso entrar '+apps[app]);
});
if(deadline)start();
document.addEventListener('visibilitychange',()=>{clearInterval(timer);if(!document.hidden&&deadline)start();});
