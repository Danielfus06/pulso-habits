/* Local companion tools. No background service, network calls or new permissions. */
const J=PulsoJourney;
let progressTab='summary';
J.ensure(state);
const journeyButton=(label,action,extra='',primary=false)=>`<button class="button ${primary?'primary':'soft'}" data-journey="${action}" ${extra}>${label}</button>`;
const journeyTabs=()=>`<div class="tabs journey-tabs" aria-label="Secciones de progreso">${[['summary','Resumen'],['week','Mi semana'],['time','Tiempo recuperado']].map(([id,label])=>`<button class="tab ${progressTab===id?'active':''}" data-journey="tab" data-tab-id="${id}" aria-pressed="${progressTab===id}">${label}</button>`).join('')}</div>`;
const originalProgressView=progressView;
progressView=function(){
  if(progressTab==='summary')return originalProgressView().replace('<section class="metrics">',journeyTabs()+'<section class="metrics">');
  return sectionTitle(progressTab==='week'?'Mi semana.':'Tiempo recuperado.',progressTab==='week'?'Mira lo que has construido, sin exigirte una semana perfecta.':'Dale un destino al tiempo que eliges proteger.')+journeyTabs()+(progressTab==='week'?weekView():timeView());
};
function weekView(){
  const current=J.week(state),previous=J.week(state,C.shiftDay(C.day(),-7));
  const difference=(value,before,unit)=>`${value===before?'Igual que':value>before?`${value-before} ${unit} más que`:`${before-value} ${unit} menos que`} los 7 días anteriores.`;
  return `<section class="card panel"><div class="panel-title"><h2>Últimos 7 días</h2><span class="tag">Hasta hoy</span></div><div class="journey-stats"><div><strong>${current.habits}</strong><span>Hábitos completados</span><small>${difference(current.habits,previous.habits,'cumplimientos')}</small></div><div><strong>${C.minutesLabel(current.focus)}</strong><span>Tiempo de enfoque</span><small>${difference(Math.floor(current.focus),Math.floor(previous.focus),'min')}</small></div><div><strong>${current.activeDays} / 7</strong><span>Días con algún hábito cumplido</span><small>Un día difícil no borra los demás.</small></div></div><div class="journey-week">${current.dates.map(d=>{const n=state.habits.filter(h=>h.logs.includes(d)).length;return `<div class="${n?'achieved':''}"><span>${new Intl.DateTimeFormat('es',{weekday:'short'}).format(new Date(d+'T12:00:00'))}</span><strong>${n}</strong><small>${new Date(d+'T12:00:00').getDate()}</small></div>`;}).join('')}</div><p class="section-note">Cada número indica hábitos completados ese día. Se cuentan los hábitos que conservas en Pulso; los registros no existentes no prueban un incumplimiento.</p></section><section class="card panel journey-spaced"><h2>Tu uso social</h2><strong class="journey-number">${current.socialDays.length?C.minutesLabel(current.social):'Sin registros'}</strong><p>${current.socialDays.length} de 7 días con datos, manuales o de Android.</p><p>${current.socialDays.length===7 && previous.socialDays.length===7?difference(Math.floor(current.social),Math.floor(previous.social),'min'):'La comparación aparecerá cuando ambos periodos tengan 7 días con datos. Un día sin registro no cuenta como cero.'}</p><p class="section-note">El enfoque mide sesiones, no una reducción demostrada del uso social.</p></section>`;
}
function timeView(){
  const t=J.available(state),logs=state.journey.allocations.filter(x=>x.day===C.day());
  return `<section class="card panel"><div class="panel-title"><h2>Hoy quiero dedicarme a…</h2>${journeyButton("Actualizar minutos","refresh-time")}</div><form id="purpose-form"><div class="field"><label for="time-purpose">Tu destino para ese tiempo</label><input id="time-purpose" name="purpose" maxlength="80" required value="${e(state.journey.purpose)}" list="purpose-options"><datalist id="purpose-options">${['Leer','Entrenar','Estudiar','Descansar','Estar con mi gente'].map(x=>`<option value="${x}">`).join('')}</datalist></div><button class="button soft">Guardar destino</button></form><div class="journey-stats"><div><strong>${C.minutesLabel(t.earned)}</strong><span>Enfoque realizado hoy</span></div><div><strong>${C.minutesLabel(t.used)}</strong><span>Dedicación confirmada por ti</span></div><div><strong>${C.minutesLabel(t.remaining)}</strong><span>Disponibles para asignar</span></div></div><p class="section-note">Confirma solo lo que realmente hiciste durante tus sesiones. Estos minutos no se suman otra vez al enfoque ni demuestran cuánto uso de móvil has evitado.</p>${t.remaining?`<form id="allocation-form"><div class="journey-fields"><div class="field"><label for="time-activity">¿Qué has hecho?</label><input id="time-activity" name="activity" required maxlength="80" value="${e(state.journey.purpose)}"></div><div class="field"><label for="time-minutes">Minutos de hoy</label><input id="time-minutes" name="minutes" type="number" min="1" max="${t.remaining}" step="1" required value="${Math.min(15,t.remaining)}"></div></div><p id="allocation-error" role="alert"></p><button class="button primary">Confirmar tiempo dedicado</button></form>`:`<p>${t.earned?'Ya has asignado el enfoque de hoy.':'Empieza con una sesión de enfoque. Cuando hayas acumulado un minuto podrás asignarlo.'}</p>${button('Ir a Enfoque','go-focus','primary')}`}</section><section class="card panel journey-spaced"><h2>Lo que has elegido hoy</h2>${logs.length?logs.map(x=>`<div class="journey-row"><div><strong>${e(x.activity)}</strong><p>${C.minutesLabel(x.minutes)} · confirmado por ti</p></div>${journeyButton('Deshacer','remove-allocation',`data-id="${e(x.id)}"`)}</div>`).join(''):'<p>Aquí aparecerán tus actividades confirmadas.</p>'}<details><summary>Ver días anteriores</summary>${state.journey.allocations.filter(x=>x.day!==C.day()).slice(-30).reverse().map(x=>`<div class="journey-row"><div><strong>${e(x.activity)}</strong><p>${e(x.day)} · ${C.minutesLabel(x.minutes)}</p></div>${journeyButton('Deshacer','remove-allocation',`data-id="${e(x.id)}"`)}</div>`).join('')||'<p>Aún no hay registros anteriores.</p>'}</details></section>`;
}
function challengesView(){
  return `<div class="journey-challenges"><p>Un compromiso de 7, 14 o 30 días. Cada día cumplido cuenta, aunque otros no salgan.</p>${state.journey.challenges.length?state.journey.challenges.map(item=>{const st=J.challengeStatus(item);return `<article class="card panel"><div class="panel-title"><h2>${e(item.name)}</h2><span class="tag">${item.days} días</span></div><p>${e(item.why)}</p><p class="section-note">${e(item.start)} → ${st.end}</p><div class="journey-row"><strong>${st.completed} de ${item.days} días cumplidos</strong><span>${st.percent}%</span></div><progress max="${item.days}" value="${st.completed}" aria-label="Progreso de ${e(item.name)}"></progress><div class="settings-actions">${st.active?journeyButton(st.done?'Desmarcar hoy':'He cumplido hoy','toggle-challenge',`data-id="${e(item.id)}" aria-pressed="${st.done}"`,!st.done):`<span>${C.day()>st.end?'Reto finalizado. Lo conseguido sigue contando.':'Este reto todavía no ha empezado.'}</span>`}${journeyButton('Editar','edit-challenge',`data-id="${e(item.id)}"`)}${journeyButton('Eliminar','delete-challenge',`data-id="${e(item.id)}"`)}</div></article>`;}).join(''):'<div class="card panel empty">Todavía no tienes retos. Elige algo pequeño que quieras repetir.</div>'}</div>`;
}
const originalHabitsView=habitsView;
habitsView=function(){
  if(habitTab!=='challenges')return originalHabitsView();
  return sectionTitle('Mis retos.','Tu progreso no vuelve a cero por fallar un día.',journeyButton('Nuevo reto','new-challenge','',true))+`<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="false" data-tab="habits">Mis hábitos</button><button class="tab" role="tab" aria-selected="false" data-tab="routines">Mis rutinas</button></div>`+challengesView();
};
function challengeForm(id){
  const item=state.journey.challenges.find(x=>x.id===id);
  openModal(`${modalHeader(item?'Editar reto':'Tu próximo reto')}<form id="challenge-form" data-id="${e(item?.id||'')}"><div class="field"><label for="challenge-name">¿Cuál es tu compromiso?</label><input id="challenge-name" name="name" required maxlength="80" placeholder="Cenar sin móvil" value="${e(item?.name||'')}"></div><div class="field"><label for="challenge-why">¿Por qué te importa?</label><textarea id="challenge-why" name="why" required maxlength="160">${e(item?.why||'')}</textarea></div>${item?'<p>La duración y los días registrados se conservan.</p>':`<div class="field"><label for="challenge-days">Duración</label><select id="challenge-days" name="days">${[7,14,30].map(n=>`<option value="${n}">${n} días</option>`).join('')}</select></div><p>Empieza hoy. Marcarás cada día que cumplas; no hay reinicios automáticos.</p>`}<button class="button primary">${item?'Guardar cambios':'Crear reto'}</button></form>`);
}
function supportForm(){
  if(state.journey.active)return supportPause();
  openModal(`${modalHeader('Necesito una pausa')}<p class="modal-description">No tienes que resolverlo todo ahora. Date un minuto y elige tu siguiente paso.</p><form id="support-form"><div class="field"><label for="support-habit">¿Con qué quieres ayuda?</label><select id="support-habit" name="habit"><option value="">Un impulso de abrir redes</option>${state.habits.map(h=>`<option value="${e(h.id)}">${e(h.name)}</option>`).join('')}</select></div><div class="field"><label for="support-reason">Recuerda por qué te importa</label><textarea id="support-reason" name="reason" maxlength="300" required>Quiero recuperar mi atención para lo que me importa.</textarea></div><div class="field"><label for="support-alternative">¿Qué harás en su lugar?</label><input id="support-alternative" name="alternative" required maxlength="160" value="${e(state.journey.alternative)}"></div><button class="button primary">Darme 60 segundos</button><p class="section-note">Una pausa voluntaria para elegir. No marca ningún hábito como cumplido.</p></form>`);
}
function supportPause(){
  const a=state.journey.active;if(!a)return supportForm();
  openModal(`${modalHeader('Este minuto es para ti')}<div class="support-pause"><span class="tag">${e(a.name)}</span><p class="support-quote">${e(a.phrase)}</p><p><strong>Tu motivo:</strong> ${e(a.reason)}</p><div id="support-count" class="support-count" aria-label="Tiempo restante">${C.countdown(C.remainingSeconds(a.deadline))}</div><p>Después: ${e(a.alternative)}</p>${journeyButton('He elegido mi alternativa','finish-support','id="support-finish" disabled',true)}${journeyButton('Necesito otra pausa','repeat-support','id="support-repeat" disabled')}<p class="section-note" id="support-hint">Puedes cerrar y volver; el minuto continúa según el reloj.</p></div>`);updateSupportClock();schedulePulse();
}
function updateSupportClock(){
  const a=state.journey.active;if(!a||!$('#support-count'))return;
  const remaining=C.remainingSeconds(a.deadline);$('#support-count').textContent=C.countdown(remaining);
  $('#support-finish').disabled=remaining>0;$('#support-repeat').disabled=remaining>0;
  if(!remaining)$('#support-hint').textContent='La pausa ha terminado. ¿Quieres dar ese pequeño paso?';
}
const originalJourneyRender=render;
render=function(){
  J.ensure(state);originalJourneyRender();
  $('.header-right').insertAdjacentHTML('afterbegin',`<button class="button support-entry" data-journey="support" aria-label="Necesito una pausa">${icon('heart')}<span>Necesito una pausa</span></button>`);
  if(view==='habits')$('.tabs').insertAdjacentHTML('beforeend',`<button role="tab" aria-selected="${habitTab==='challenges'}" class="tab ${habitTab==='challenges'?'active':''}" data-tab="challenges">Mis retos</button>`);
  if(view==='home')$('.hero').insertAdjacentHTML('afterend',`<div class="journey-shortcuts">${journeyButton('Mi semana','open-week')}${journeyButton('Tiempo recuperado','open-time')}${journeyButton('Mis retos','open-challenges')}</div>`);
  if(view==='focus')$('.focus-summary').insertAdjacentHTML('beforeend',journeyButton('Dar un destino a mi tiempo','open-time'));
};
document.addEventListener('change',event=>{
  if(event.target.id==='support-habit'){const h=state.habits.find(x=>x.id===event.target.value);$('#support-reason').value=h?.why||'Quiero recuperar mi atención para lo que me importa.';}
});
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-journey]');if(!target)return;
  const action=target.dataset.journey,id=target.dataset.id;
  if(action==='support')supportForm();
  if(action==='open-week'||action==='open-time'){progressTab=action==='open-week'?'week':'time';navigate('progress');}
  if(action==='open-challenges'){habitTab='challenges';navigate('habits');}
  if(action==='tab'){progressTab=target.dataset.tabId;render();}
  if(action==='refresh-time')render();
  if(action==='new-challenge'||action==='edit-challenge')challengeForm(id);
  if(action==='toggle-challenge'){const item=state.journey.challenges.find(x=>x.id===id);if(item&&J.toggleChallenge(item)){save();render();if(item.logs.includes(C.day()))toast('Un día que cuenta. Tu esfuerzo se queda contigo.');}}
  if(action==='delete-challenge'){openModal(`${modalHeader('¿Eliminar este reto?')}<p>Se borrarán el reto y sus registros. Tus hábitos no cambian.</p>${journeyButton('Conservar','cancel')}${journeyButton('Eliminar reto','confirm-delete-challenge',`data-id="${e(id)}"`)}`);}
  if(action==='cancel')closeModal();
  if(action==='confirm-delete-challenge'){state.journey.challenges=state.journey.challenges.filter(x=>x.id!==id);save();closeModal();render();}
  if(action==='remove-allocation'){state.journey.allocations=state.journey.allocations.filter(x=>x.id!==id);save();render();}
  if(action==='finish-support'&&state.journey.active&&C.remainingSeconds(state.journey.active.deadline)===0){state.journey.active=null;state.journey.supportCount++;save();closeModal();render();toast('Has elegido tu siguiente paso. Ahora hazlo por ti.');}
  if(action==='repeat-support'&&state.journey.active&&C.remainingSeconds(state.journey.active.deadline)===0){state.journey.active.deadline=Date.now()+60000;save();supportPause();}
});
document.addEventListener('submit',event=>{
  const form=event.target;if(!['challenge-form','support-form','purpose-form','allocation-form'].includes(form.id))return;
  event.preventDefault();const data=new FormData(form);
  if(form.id==='challenge-form'){
    const name=String(data.get('name')||'').trim().slice(0,80),why=String(data.get('why')||'').trim().slice(0,160);if(!name||!why)return;
    const item=state.journey.challenges.find(x=>x.id===form.dataset.id);
    if(item)Object.assign(item,{name,why});else{const days=Number(data.get('days'));if(![7,14,30].includes(days))return;state.journey.challenges.push({id:crypto.randomUUID(),name,why,days,start:C.day(),logs:[]});}
    save();closeModal();render();
  }
  if(form.id==='support-form'){
    const h=state.habits.find(x=>x.id===data.get('habit')),reason=String(data.get('reason')||'').trim(),alternative=String(data.get('alternative')||'').trim();if(!reason||!alternative)return;
    state.journey.alternative=alternative;state.journey.active={deadline:Date.now()+60000,name:h?.name||'Recuperar mi atención',reason,alternative,phrase:C.localQuote(h?.category||'screen',state.tone)};save();supportPause();
  }
  if(form.id==='purpose-form'){const purpose=String(data.get('purpose')||'').trim();if(!purpose)return;state.journey.purpose=purpose.slice(0,80);save();render();toast('Tu tiempo ya tiene un destino.');}
  if(form.id==='allocation-form'){if(!J.allocate(state,String(data.get('activity')||''),Number(data.get('minutes')))){$('#allocation-error').textContent='Revisa los minutos: no pueden superar el enfoque de hoy que queda por asignar.';return;}save();render();toast('Tiempo confirmado. No se cuenta dos veces.');}
});
document.addEventListener('pulso:tick',updateSupportClock);
render();
