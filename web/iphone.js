/* Browser-only companion. No native iOS permissions or background tracking. */
if (!window.Android && !window.desktop) {
  const categories = {instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',otherSocial:'Otras redes',work:'Trabajo y estudio',other:'Otros usos'};
  function amounts() {
    const r=state.usage[C.day()]||{}, values={};
    for (const id of Object.keys(categories)) values[id]=Math.max(0,Number(r[id])||0);
    values.other=Math.max(values.other,(Number(r.deviceTotal)||0)-C.usageBreakdown(r).social-values.work);
    return values;
  }
  function timeCard() {
    if(view!=='home')return;
    const values=amounts(), sum=Object.values(values).reduce((a,b)=>a+b,0);
    const card=document.createElement('section');card.className='card panel';card.id='manual-card';card.style.marginBottom='24px';
    card.innerHTML=`<div class="panel-title"><h2>Tu pantalla, a mano</h2><span class="tag">Hoy · manual</span></div><strong class="streak-big">${C.minutesLabel(sum)}</strong><p>No se mide automáticamente. Añade minutos o copia los totales de Tiempo de uso.</p><div class="settings-actions">${Object.entries(categories).map(([id,label])=>`<button class="button soft" data-manual="${id}">${label} · ${C.minutesLabel(values[id])} +</button>`).join('')}</div><div class="settings-actions"><button class="button" data-manual="all">Corregir totales</button><a class="button" href="iphone.html">Configurar iPhone</a><a class="button" href="pause.html?app=instagram">Probar pausa</a></div>`;
    document.querySelector('.insights-grid').after(card);
    const note=document.querySelector('.social-overview .section-note');if(note)note.textContent='Social suma Instagram, TikTok, YouTube y Otras redes. El resto corresponde a tus otras categorías manuales.';
  }
  function editTime(id) {
    const values=amounts(), all=id==='all';
    openModal(`${modalHeader(all?'Tus totales de hoy':`Añadir a ${categories[id]}`)}<form id="manual-categories"><p class="modal-description">${all?'Introduce el total acumulado de hoy por categoría, sin contar el mismo minuto dos veces.':'Estos minutos se sumarán al registro de hoy.'}</p>${(all?Object.keys(categories):[id]).map(key=>`<div class="field"><label>${categories[key]} · minutos<input name="${key}" type="number" inputmode="numeric" min="0" max="1440" step="1" required value="${all?values[key]:15}"></label></div>`).join('')}<p role="alert" id="manual-error"></p><button class="button primary">${all?'Guardar totales':'Añadir minutos'}</button></form>`);
    document.querySelector('#manual-categories').addEventListener('submit',event=>{
      event.preventDefault();const next=amounts();
      for(const [key,value] of new FormData(event.target)) {const n=Number(value);if(!Number.isInteger(n)||n<0||n>1440)return;next[key]=all?n:next[key]+n;}
      const total=Object.values(next).reduce((a,b)=>a+b,0);
      if(total>1440){document.querySelector('#manual-error').textContent='El total no puede superar 24 horas.';return;}
      state.usage[C.day()]={...next,source:'manual',deviceTotal:total,socialTotal:next.instagram+next.tiktok+next.youtube+next.otherSocial};save();closeModal();render();
    });
  }
  const baseRender=render;
  render=function(){baseRender();timeCard();};
  document.addEventListener('click',event=>{const target=event.target.closest('[data-manual]');if(target)editTime(target.dataset.manual);});
  render();
  if(new URLSearchParams(location.search).get('record')==='1')editTime('all');
  if('serviceWorker' in navigator && window.isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
