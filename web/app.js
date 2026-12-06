/* Pulso: the same interface runs in the Android WebView, Windows and browser preview. */
const C = PulsoCore;
const $ = s => document.querySelector(s);
const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, x => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[x]));
const e = escapeHtml;
const paths = {
  home:'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  focus:'M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M21 16v4a1 1 0 0 1-1 1h-4M8 21H4a1 1 0 0 1-1-1v-4M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  chart:'M4 20V13M10 20V8M16 20V4M22 20H2',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M10 3h4l1 3 3 1 3 1v4l-3 2-1 3-1 3h-4l-2-3-3-1-3-1v-4l3-2 1-3z',
  plus:'M12 5v14M5 12h14', check:'M5 12l4 4L19 6', arrow:'M5 12h14m-5-5 5 5-5 5',
  leaf:'M20 3C9 3 3 6 4 14c1 7 12 8 15-1 1-3 1-7 1-10zM4 21L15 10',
  phone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10 18h4',
  book:'M12 5c-3-2-7-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1zM12 5v15',
  fire:'M12 2c1 6-5 5-4 10-2-1-2-3-2-3-5 6-2 13 6 13 9 0 11-10 4-15 0 3-2 4-2 4 1-4-2-9-2-9z',
  clock:'M12 8v5l3 2M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0',
  shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6',
  spark:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
  heart:'M12 21S2 15 2 8c0-6 8-7 10-2 2-5 10-4 10 2 0 7-10 13-10 13z',
  refresh:'M20 7V3m0 4h-4M4 17v4m0-4h4M20 7A9 9 0 0 0 4 8M4 17a9 9 0 0 0 16-1',
  sun:'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',
  close:'M6 6l12 12M18 6 6 18', edit:'M14 5l5 5M4 20l5-1L21 7a2 2 0 0 0-4-4L5 15z',
  wine:'M8 3h8l1 7c0 6-10 6-10 0zM12 14v7M8 21h8M7 8h10',
  lock:'M6 10h12v11H6zM8 10V6a4 4 0 0 1 8 0v4M12 14v3',
  down:'M12 4v16m-5-5 5 5 5-5', upload:'M12 20V4m-5 5 5-5 5 5',
  instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M17 7h.01',
  play:'M9 5l11 7-11 7z', trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.spark}"/></svg>`;
const appNames = { instagram:'Instagram', tiktok:'TikTok', youtube:'YouTube' };
const usageName = id => id === 'otherSocial' ? 'Otras apps sociales' : state.usage[C.day()]?.socialLabels?.[id] || appName(id);
const appName = id => state?.appLabels?.[id] || appNames[id] || id;
const appIcon = id => {
  const item = deviceApps.find(x=>x.id === id);
  if (item?.icon?.startsWith('data:image/png;base64,')) return `<span class="app-icon installed"><img src="${e(item.icon)}" alt=""></span>`;
  if (!Object.hasOwn(appNames,id)) return `<span class="app-icon generic">${e(appName(id).slice(0,1).toUpperCase())}</span>`;
  return `<span class="app-icon ${id}">${id === 'tiktok' ? '♪' : icon(id === 'youtube' ? 'play' : id)}</span>`;
};
let storageIssue = false;
let state;
try { state = C.normalize(JSON.parse(window.Android ? Android.getState() : localStorage.getItem('pulso-state'))); } catch { state = C.defaults(); storageIssue = true; }
let view = 'home', habitTab = 'habits', duration = state.focusMinutes, aiBusy = false, gate = null;
let deviceApps = [], catalogLoaded = false, picker = null;
let nativeStatus = { platform: window.Android ? 'android' : window.desktop ? 'windows' : 'browser', hasKey: false, usagePermission: false, accessibility: false };
let displayedDay = C.day();
let quote = state.quote || { text: C.localQuote('screen', state.tone), source: 'local' };
const nativeRequests = new Map();
window.onNativeQuote = (id, data) => { const entry = nativeRequests.get(id); if (entry) { clearTimeout(entry.timer); nativeRequests.delete(id); entry.resolve(data); } };
function save() {
  try { const data = JSON.stringify(state); if (window.Android) Android.saveState(data); else localStorage.setItem('pulso-state', data); }
  catch { toast('No se han podido guardar los cambios. Exporta una copia desde Ajustes.'); }
}
function configure() {
  if (window.Android) Android.configure(JSON.stringify({ enabled: state.protection, apps: state.apps, tone: state.tone, focusUntil: state.focusUntil, quote: quote.text }));
}
let lastUsageRead=0, lastCatalogRead=0, refreshingNative=false;
async function refreshNative() {
  if(refreshingNative)return;
  refreshingNative=true;
  try {
    if (window.desktop) nativeStatus = await desktop.status();
    if (window.Android) {
      const hadPermission=nativeStatus.usagePermission;
      nativeStatus = JSON.parse(Android.status());
      try { if(!catalogLoaded || Date.now()-lastCatalogRead>60000){await loadCatalog();lastCatalogRead=Date.now();} } catch { /* The picker offers a retry if discovery is temporarily unavailable. */ }
      if (nativeStatus.usagePermission && (!hadPermission || Date.now()-lastUsageRead>=15000)) {
        const records = JSON.parse(Android.getUsage());
        for (const [day, totals] of Object.entries(records)) state.usage[day] = { ...totals, source: 'android' };
        lastUsageRead=Date.now();
      }
      const pauses = JSON.parse(Android.getPauses());
      const ids = new Set(state.pauses.map(p => p.id));
      pauses.forEach(p => { if (!ids.has(p.id)) state.pauses.push(p); });
      save();
    }
  } catch { toast('No se pudo actualizar la información del dispositivo.'); }
  finally { refreshingNative=false; }
}
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => $('#toast').classList.remove('show'), 4500); }
function total(date = C.day()) { return C.usageBreakdown(state.usage[date]).social; }
function trackedIds() { return ['instagram','tiktok','youtube','otherSocial']; }
function focusSummary() {
  return `<section class="card panel focus-summary"><div class="panel-title"><h2>Tu tiempo en enfoque</h2><span class="tag">Hoy</span></div><div class="focus-earned"><span class="icon-box green">${icon('leaf')}</span><strong data-focus-today>0 min</strong></div><p>Tiempo que has dedicado a desconectar.</p><p class="section-note">Suma el tiempo transcurrido de tus sesiones de hoy, incluso al cerrar Pulso. Si terminas antes, solo cuenta hasta ese momento. Es tiempo de sesiones, no una medida exacta del uso que has evitado.</p>${button('Dedicarme un rato '+icon('arrow'),'go-focus','soft')}</section>`;
}
function socialOverview() {
  const record = state.usage[C.day()] || {};
  const permitted = nativeStatus.platform !== 'android' || nativeStatus.usagePermission;
  const u = C.usageBreakdown(permitted ? record : {}), known = u.device !== null;
  return `<section class="card panel social-overview"><div class="panel-title"><h2>¿Dónde va tu tiempo?</h2><span class="tag">Hoy</span></div><div class="social-chart-layout"><div class="social-donut ${known && u.device > 0 ? '' : 'empty-donut'}" style="--social-share:${known ? u.percent : 0}%" role="img" aria-label="${known ? `Uso social: ${u.percent}% del total, ${C.minutesLabel(u.social)} de ${C.minutesLabel(u.device)}` : 'Sin total de pantalla disponible; porcentaje desconocido'}"><div><strong>${known ? u.percent+'%' : '—'}</strong><span>en apps sociales</span></div></div><div class="social-legend"><div><i class="social-dot"></i><span>Social</span><strong data-social-minutes="${u.social}">${C.minutesLabel(u.social)}</strong></div><div><i class="other-dot"></i><span>Resto del móvil</span><strong>${known ? C.minutesLabel(u.other) : '—'}</strong></div><div class="screen-total"><span>Pantalla total</span><strong>${known ? C.minutesLabel(u.device) : 'Sin datos'}</strong></div></div></div><p class="section-note">${!permitted ? 'Activa Tiempo de uso en Ajustes para consultar este dispositivo.' : !known ? 'Registra también el total del móvil para calcular el porcentaje.' : u.device === 0 ? 'Todavía no hay tiempo de pantalla registrado hoy.' : 'Social incluye YouTube, TikTok, Instagram y otras redes reconocidas por Android, estén o no bloqueadas.'}</p><p class="usage-caption">${usageSource()}</p></section>`;
}
function focusApps() { return [...new Set([...Object.keys(appNames), ...Object.keys(state.apps).filter(id=>state.apps[id])])]; }
function canPreview(id) { return nativeStatus.platform === 'android' ? catalogLoaded && deviceApps.some(x=>x.id === id) : nativeStatus.platform !== 'windows' || Object.hasOwn(appNames,id) || id.startsWith('win:'); }
function durationControls(running) {
  return `<div class="duration-options">${[25,50,90].map(n=>`<button data-duration="${n}" class="${duration === n ? 'selected' : ''}" ${running ? 'disabled' : ''}>${n} min</button>`).join('')}<button data-action="custom-duration" class="${![25,50,90].includes(duration) ? 'selected' : ''}" ${running ? 'disabled' : ''}>${![25,50,90].includes(duration) ? C.minutesLabel(duration) : 'Personalizado'}</button></div>`;
}
function protectedAppsHtml() {
  return `${button(icon('plus')+' Elegir aplicaciones','choose-apps','soft')}<div class="protected-apps">${focusApps().map(id=>`<div class="app-control">${appIcon(id)}<div class="app-row-info"><strong>${e(appName(id))}</strong><small>${state.apps[id] ? 'Pausa de 60 segundos' : 'Sin pausa'}</small></div><button class="text-button" data-action="test-gate" data-id="${e(id)}" ${canPreview(id) ? '' : 'disabled'}>Probar</button><button class="switch ${state.apps[id] ? 'on' : ''}" role="switch" aria-label="Proteger ${e(appName(id))}" aria-checked="${!!state.apps[id]}" data-action="toggle-app" data-id="${e(id)}"><i></i></button></div>`).join('')}</div>`;
}
function customDuration() {
  if (state.focusUntil > Date.now()) return;
  const minutes = state.customFocusMinutes;
  openModal(`${modalHeader('Tu tiempo, a tu medida')}<form id="duration-form"><p class="modal-description">Elige entre 1 minuto y 24 horas para esta sesión.</p><div class="form-row"><div class="field"><label for="focus-hours">Horas</label><input id="focus-hours" name="hours" type="number" min="0" max="24" step="1" inputmode="numeric" required value="${Math.floor(minutes/60)}"></div><div class="field"><label for="focus-minutes">Minutos</label><input id="focus-minutes" name="minutes" type="number" min="0" max="59" step="1" inputmode="numeric" required value="${minutes%60}"></div></div><p class="form-error" id="duration-error" role="alert"></p><div class="modal-actions">${button('Cancelar','close-modal')}<button class="button primary" type="submit">Usar este tiempo</button></div></form>`);
}
async function loadCatalog() {
  const result = window.Android ? JSON.parse(Android.listApps()) : window.desktop ? await desktop.listApps() : {error:'La vista del navegador no puede consultar las aplicaciones. Abre el .exe o la app Android.'};
  if (result.error) throw new Error(result.error);
  if (!Array.isArray(result.apps)) throw new Error('No se pudo leer la lista de aplicaciones.');
  deviceApps = result.apps.filter(x=>x && typeof x.id === 'string' && /^[a-zA-Z0-9_.:-]{1,200}$/.test(x.id) && !['constructor','__proto__','prototype'].includes(x.id) && typeof x.name === 'string');
  catalogLoaded = true;
  for (const item of deviceApps) state.appLabels[item.id] = item.name.slice(0,100);
  save(); return deviceApps;
}
async function chooseApps() {
  const token = {}; picker = {token, draft:{...state.apps}, items:[]};
  openModal(`${modalHeader('Elige tus aplicaciones')}<p class="modal-description">${nativeStatus.platform === 'windows' ? 'Apps de este PC para probar la pausa. Esta versión no bloquea programas de Windows.' : 'Elige las apps de este dispositivo que quieres pausar. Las funciones esenciales del teléfono quedan disponibles.'}</p><div class="field"><label for="app-search">Buscar aplicaciones</label><input id="app-search" type="search" placeholder="Buscar por nombre…" autocomplete="off" disabled></div><div class="picker-list" id="picker-list" aria-live="polite"><p class="empty">Buscando tus aplicaciones…</p></div><p class="section-note" id="picker-count"></p><div class="modal-actions">${button('Cancelar','close-modal')}${button('Guardar selección','save-apps','primary','id="save-apps" disabled')}</div>`);
  try {
    await new Promise(resolve=>setTimeout(resolve,0));
    const apps = await loadCatalog();
    if (!picker || picker.token !== token || !$('#modal').open) return;
    const installedIds = new Set(apps.map(x=>x.id));
    picker.items = [...apps, ...Object.keys(picker.draft).filter(id=>picker.draft[id] && !installedIds.has(id)).map(id=>({id,name:appName(id),unavailable:true}))];
    $('#app-search').disabled = false; $('#save-apps').disabled = false; renderPicker();
  } catch(error) {
    if (picker?.token !== token || !$('#picker-list')) return;
    $('#picker-list').innerHTML = `<p class="form-error">${e(error.message)}</p>${button('Volver a intentar','choose-apps')}`;
  }
}
function renderPicker() {
  if (!picker || !$('#picker-list')) return;
  const normalize = text=>text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const query = normalize($('#app-search').value.trim());
  const items = picker.items.filter(x=>normalize(x.name).includes(query));
  $('#picker-list').innerHTML = items.length ? items.map(item=>`<label class="picker-row">${appIcon(item.id)}<span><strong>${e(item.name)}</strong>${item.unavailable ? '<small>No disponible en este dispositivo · puedes quitarla</small>' : ''}</span><input type="checkbox" data-pick-app="${e(item.id)}" aria-label="Seleccionar ${e(item.name)}" ${picker.draft[item.id] ? 'checked' : ''} ${item.unavailable && !picker.draft[item.id] ? 'disabled' : ''}></label>`).join('') : '<p class="empty">No hay aplicaciones que coincidan con tu búsqueda.</p>';
  $('#picker-count').textContent = `${picker.items.filter(x=>picker.draft[x.id]).length} aplicaciones seleccionadas`;
}
function dailyCompleted() { return state.habits.filter(h => h.logs.includes(C.day())).length; }
function maxStreak() { return Math.max(0,...state.habits.map(h => C.streak(h.logs))); }
function pausesToday() { return state.pauses.filter(p => p.day === C.day() && p.result === 'avoided').length; }
const button = (label, action, style = '', extra = '') => `<button class="button ${style}" data-action="${action}" ${extra}>${label}</button>`;
const sectionTitle = (title, subtitle, action = '') => `<div class="page-title"><div><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${action}</div>`;
function renderNav() {
  const items = [['home','home','Hoy'],['habits','grid','Mis hábitos'],['focus','focus','Enfoque'],['progress','chart','Mi progreso']];
  $('#sidebar').innerHTML = `<div class="brand"><img src="icon.svg" alt=""><span>pulso</span></div><nav class="nav-list" aria-label="Navegación principal">${items.map(([id,ic,label]) => `<button class="nav-button ${view === id ? 'active' : ''}" data-view="${id}" ${view === id ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></button>`).join('')}</nav><div class="sidebar-bottom"><div class="side-note">${icon('leaf')}<strong>Un poco mejor. Cada día.</strong><p>Los grandes cambios empiezan con pequeñas decisiones.</p></div><button class="nav-button ${view === 'settings' ? 'active' : ''}" data-view="settings">${icon('settings')}<span>Ajustes</span></button><div class="side-footer">Pulso 1.6</div></div>`;
  $('#mobile-nav').innerHTML = [...items,['settings','settings','Ajustes']].map(([id,ic,label]) => `<button data-view="${id}" class="${view === id ? 'active' : ''}" ${view === id ? 'aria-current="page"' : ''}>${icon(ic)}${id === 'habits' ? 'Hábitos' : id === 'progress' ? 'Progreso' : label}</button>`).join('');
}
function render() {
  renderNav();
  const date = new Intl.DateTimeFormat('es', { weekday:'long', day:'numeric', month:'long' }).format(new Date());
  $('#main').innerHTML = `<header class="main-header"><div class="mobile-brand"><img src="icon.svg" alt="">pulso</div><span class="date-label">${date}</span><div class="header-right"><span class="version-pill">${nativeStatus.platform === 'android' ? 'ANDROID · 1.6' : 'VERSIÓN DE PRUEBA'}</span><button class="avatar" data-view="settings" aria-label="Abrir ajustes">${e(state.name ? state.name.slice(0,2).toUpperCase() : 'TÚ')}</button></div></header>${({home:homeView, habits:habitsView, focus:focusView, progress:progressView, settings:settingsView}[view] || homeView)()}<div class="bottom-message">${icon('lock')}Tu progreso se guarda en este dispositivo.</div>`;
  updateFocusClock();
  schedulePulse();
}
function homeView() {
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  return `${sectionTitle('Hoy, a tu ritmo.', `${greeting}${state.name ? ', '+e(state.name) : ''}. Tu compromiso empieza aquí.`,button(icon('plus')+' Nuevo hábito','new-habit'))}
  <section class="hero"><div class="hero-copy"><svg class="pulse-mark" viewBox="0 0 54 22" aria-hidden="true"><path d="M1 12h12l6-9 10 17 7-12 5 4h12"/></svg><h2>Haz sitio para ti.</h2><p>Un rato sin scroll. Un paso hacia lo que quieres.</p></div>${button('Encuentra tu enfoque '+icon('arrow'),'go-focus','primary')}</section>
  ${metrics()}
  <div class="dashboard-grid"><div class="stack"><section class="card panel"><div class="panel-title"><h2>Tus hábitos de hoy</h2><button class="text-button" data-view="habits">Ver todos ${icon('arrow')}</button></div>${state.habits.length ? state.habits.slice(0,4).map(habitRow).join('') : '<div class="empty">Tu próximo cambio empieza aquí.<br>Crea tu primer hábito.</div>'}<p class="section-note">${dailyCompleted() === state.habits.length && state.habits.length ? 'Todo hecho por hoy. Disfruta de este pequeño gran logro.' : 'Cada pequeño sí a ti mismo cuenta.'}</p></section>
  <section class="card panel"><div class="panel-title"><h2>Tu uso social</h2><span class="tag">Últimos 7 días</span></div>${chart()}<p class="chart-empty">${Object.keys(state.usage).length ? 'Apps sociales · tiempo diario' : 'Tu historial aparecerá al registrar el primer día.'}</p></section></div>
  <div class="stack">${quoteCard()}<section class="card panel"><div class="panel-title"><h2>Menos scroll, más vida</h2><span class="tag">Hoy</span></div>${usageRows()}<p class="usage-caption">${usageSource()}</p><button class="text-button" data-action="${nativeStatus.platform === 'android' ? 'go-settings' : 'log-usage'}">${nativeStatus.platform === 'android' ? 'Gestionar permisos' : 'Registrar tiempo de uso'} ${icon('arrow')}</button></section></div></div><div class="insights-grid">${socialOverview()}${focusSummary()}</div>`;
}
function metrics() {
  const used = total(), best = maxStreak(), count = dailyCompleted();
  const hours = Math.floor(used/60), mins = Math.floor(used%60);
  return `<section class="metrics"><div class="card metric"><div class="metric-head">${icon('phone')}Uso social</div><div class="metric-value">${hours}<small>h</small> ${mins}<small>min</small></div><div class="metric-foot ${used < state.goal ? 'positive' : ''}">${icon('down')}${used ? (used < state.goal ? 'Por debajo de tu límite' : 'Es hora de desconectar') : 'Aún sin uso registrado'}</div><div class="mini-progress"><i style="width:${Math.min(100,used/state.goal*100)}%"></i></div></div><div class="card metric"><div class="metric-head">${icon('fire')}Tu mejor racha actual</div><div class="metric-value">${best}<small>${best === 1 ? 'día' : 'días'}</small></div><div class="metric-foot">${best ? 'Sigue construyendo tu cambio' : 'Tu primer día empieza hoy'}</div></div><div class="card metric"><div class="metric-head">${icon('check')}Hábitos completados</div><div class="metric-value">${count}<small>/ ${state.habits.length}</small></div><div class="metric-foot ${count ? 'positive' : ''}">${count ? 'Cada decisión suma' : 'Un paso pequeño es suficiente'}</div><div class="mini-progress"><i style="width:${state.habits.length ? count/state.habits.length*100 : 0}%"></i></div></div></section>`;
}
function habitRow(h) {
  const done = h.logs.includes(C.day()), streak = C.streak(h.logs);
  return `<div class="habit-row ${done ? 'complete' : ''}"><span class="icon-box ${e(h.color || 'blue')}">${icon(h.icon)}</span><div class="habit-info"><strong>${e(h.name)}</strong><span>${icon('fire')}${streak} ${streak === 1 ? 'día' : 'días'} de racha <span>· ${e(h.time || 'Cada día')}</span></span></div><button class="check ${done ? 'done' : ''}" data-action="toggle-habit" data-id="${e(h.id)}" aria-label="${done ? 'Desmarcar' : 'Completar'} ${e(h.name)}" aria-pressed="${done}">${icon('check')}</button></div>`;
}
function quoteCard() {
  const saved = state.favorites.includes(quote.text);
  return `<section class="quote-card"><div class="quote-top">${icon('spark')}Una pausa para pensar</div><p class="quote-text">“${e(quote.text)}”</p><div class="quote-bottom"><span class="quote-source">${quote.source === 'ai' ? 'GENERADA CON IA · PARA TI' : 'INSPIRACIÓN PULSO · SIN IA'}</span><div class="quote-actions"><button class="round-button ${saved ? 'saved' : ''}" data-action="favorite" title="Guardar frase" aria-label="${saved ? 'Quitar' : 'Guardar'} frase">${icon('heart')}</button><button class="round-button" data-action="refresh-quote" title="Otra frase" aria-label="Otra frase" ${aiBusy ? 'disabled' : ''}>${icon('refresh')}</button></div></div></section>`;
}
function usageSource() { if (nativeStatus.platform === 'android' && !nativeStatus.usagePermission) return 'Activa el acceso de uso en Ajustes para consultar los datos reales de este Android.'; const source = state.usage[C.day()]?.source; return source === 'android' ? 'Uso medido en este Android. Límite diario: '+C.minutesLabel(state.goal)+'.' : source === 'manual' ? 'Registro manual. Límite diario: '+C.minutesLabel(state.goal)+'.' : nativeStatus.platform === 'android' ? 'Activa el acceso de uso en Ajustes para ver tus datos reales.' : 'En Windows el tiempo del móvil se registra manualmente.'; }
function usageRows() {
  const u = nativeStatus.platform === 'android' && !nativeStatus.usagePermission ? {} : state.usage[C.day()] || {};
  const rows = u.socialApps || Object.fromEntries(trackedIds().map(id=>[id,u[id] || 0]));
  const ids = [...new Set(['instagram','tiktok','youtube',...Object.keys(rows)])];
  return ids.map((id,i)=>`<div class="app-row">${appIcon(id)}<div class="app-row-info"><strong>${e(usageName(id))}</strong><span>${C.minutesLabel(rows[id] || 0)}</span><div class="app-track"><i class="${i === 0 ? 'pink' : i === 1 ? 'black' : ''}" style="width:${Math.min(100,(Number(rows[id]) || 0)/state.goal*100)}%"></i></div></div></div>`).join('');
}
function chart() {
  const dates = Array.from({length:7},(_,i) => C.shiftDay(C.day(),i-6)); const max = Math.max(state.goal,...dates.map(d=>total(d)));
  return `<div class="weekly-chart ${dates.some(d=>total(d)>0) ? '' : 'no-usage'}" role="img" aria-label="Tiempo de uso de los últimos siete días: ${dates.map(d=>d+': '+C.minutesLabel(total(d))).join(', ')}">${dates.map((d,i)=>`<div class="chart-column ${i === 6 ? 'today' : ''}" title="${d}: ${C.minutesLabel(total(d))}"><span class="chart-value">${total(d) ? C.minutesLabel(total(d)) : '—'}</span><div class="chart-bar" style="height:${Math.max(3,total(d)/max*85)}%"></div></div>`).join('')}</div><div class="chart-labels">${dates.map(d=>`<span>${new Intl.DateTimeFormat('es',{weekday:'short'}).format(new Date(d+'T12:00:00')).replace('.','')}</span>`).join('')}</div>`;
}
function habitsView() {
  return `${sectionTitle('Mis hábitos.', 'Tu constancia tiene más fuerza de la que crees.', button(icon('plus')+' '+(habitTab === 'habits' ? 'Nuevo hábito' : 'Nueva rutina'),habitTab === 'habits' ? 'new-habit' : 'new-routine','primary'))}<div class="tabs" role="tablist"><button role="tab" aria-selected="${habitTab === 'habits'}" class="tab ${habitTab === 'habits' ? 'active' : ''}" data-tab="habits">Mis hábitos</button><button role="tab" aria-selected="${habitTab === 'routines'}" class="tab ${habitTab === 'routines' ? 'active' : ''}" data-tab="routines">Mis rutinas</button></div>${habitTab === 'habits' ? `<div class="habit-grid">${state.habits.map(habitCard).join('')}</div>${state.habits.length ? '' : '<div class="card empty">Crea un hábito que tenga sentido para ti.</div>'}` : routinesView()}`;
}
function habitCard(h) {
  const done = h.logs.includes(C.day());
  return `<article class="card habit-card"><div class="habit-card-top"><span class="icon-box ${e(h.color || 'blue')}">${icon(h.icon)}</span><button class="round-button" data-action="edit-habit" data-id="${e(h.id)}" aria-label="Editar ${e(h.name)}">${icon('edit')}</button></div><div><h3>${e(h.name)}</h3><p>${e(h.why || 'Un pequeño compromiso contigo.')}</p></div><div class="streak-big">${C.streak(h.logs)} <small>días de racha</small></div><div class="week-dots">${Array.from({length:7},(_,i)=>{ const day = C.shiftDay(C.day(),i-6); return `<div class="week-dot ${h.logs.includes(day) ? 'checked' : ''}"><i>${h.logs.includes(day) ? icon('check') : new Date(day+'T12:00:00').getDate()}</i>${new Intl.DateTimeFormat('es',{weekday:'narrow'}).format(new Date(day+'T12:00:00'))}</div>`; }).join('')}</div>${button(icon('check')+(done ? ' Hoy lo has conseguido' : ' Marcar hoy como cumplido'),'toggle-habit',done ? 'soft' : '',`data-id="${e(h.id)}" aria-pressed="${done}"`)}</article>`;
}
function routinesView() {
  return [['morning','sun','Empieza con intención'],['afternoon','sun','Una pausa en tu día'],['night','moon','Cierra el día en calma']].map(([period,ic,title])=>`<section class="routine-group"><h2 class="routine-heading">${icon(ic)}${title}</h2><div class="card">${state.routines.filter(r=>r.period === period).sort((a,b)=>(a.time||'').localeCompare(b.time||'')).map(r=>`<div class="routine-row"><button class="check ${r.logs.includes(C.day()) ? 'done' : ''}" data-action="toggle-routine" data-id="${e(r.id)}" aria-label="Completar ${e(r.name)}" aria-pressed="${r.logs.includes(C.day())}">${icon('check')}</button><strong>${e(r.name)}</strong><time>${e(r.time)}</time><button class="round-button" data-action="edit-routine" data-id="${e(r.id)}" aria-label="Editar rutina">${icon('edit')}</button></div>`).join('') || '<div class="empty">Espacio para una nueva rutina.</div>'}</div></section>`).join('');
}
function focusView() {
  const running = state.focusUntil > Date.now();
  return `${sectionTitle('Vuelve a estar presente.', 'Pon una pausa entre el impulso y tu próxima decisión.')}<div class="focus-grid"><section class="card focus-session"><div class="focus-symbol">${icon('focus')}</div><h2>Un rato para lo importante.</h2><p>Las apps que elijas tendrán una pausa de 60 segundos.<br>Respira. Recuerda lo que quieres hacer.</p><div class="focus-dial ${running ? 'running' : ''}"><div class="focus-time" id="focus-clock">${duration}:00</div><span>${running ? 'TU ESPACIO ESTÁ ACTIVO' : 'MINUTOS PARA TI'}</span></div>${durationControls(running)}${button(icon(running ? 'close' : 'play')+(running ? ' Terminar sesión' : ' Empezar mi sesión'),running ? 'end-focus' : 'start-focus','primary')}<p class="section-note">${nativeStatus.platform === 'android' ? 'Requiere activar la protección en los permisos de Android.' : 'En Windows puedes probar la pausa. No bloquea programas externos.'}</p></section><div class="stack">${focusSummary()}<section class="card panel"><div class="panel-title"><h2>Protege tu atención</h2>${icon('shield')}</div><div class="protection-line"><div><strong>${state.protection ? 'Pausa consciente activada' : 'Pausa consciente desactivada'}</strong><small>${running ? 'Hasta que termine tu sesión' : 'Inicia una sesión para proteger las apps seleccionadas'}</small></div><button class="switch ${state.protection ? 'on' : ''}" data-action="protection" role="switch" aria-checked="${state.protection}" aria-label="Activar pausa consciente"><i></i></button></div>${protectedAppsHtml()}<div class="callout"><strong>Un minuto puede cambiar tu decisión.</strong>Si decides entrar, espera 60 segundos. Después tendrás 5 minutos de acceso en Android. Siempre puedes salir y volver a lo tuyo.</div></section><section class="card panel"><div class="panel-title"><h2>Has elegido volver a ti</h2>${icon('leaf')}</div><div class="streak-big">${pausesToday()} <small>impulsos frenados hoy</small></div><p class="section-note">Cada vez que eliges cerrar en la pantalla de pausa, suma.</p>${nativeStatus.platform === 'android' && !nativeStatus.accessibility ? button('Activar protección en Android','permissions','soft','data-permission="accessibility"') : ''}</section></div></div>`;
}
function progressView() {
  const completed = state.habits.reduce((n,h)=>n+h.logs.length,0), best = Math.max(0,...state.habits.map(h=>C.bestStreak(h.logs)));
  return `${sectionTitle('Tu cambio, día a día.', 'No necesitas hacerlo perfecto. Necesitas seguir volviendo.')}<section class="metrics"><div class="card metric"><div class="metric-head">${icon('check')}Decisiones que suman</div><div class="metric-value">${completed}</div><div class="metric-foot">Hábitos cumplidos en total</div></div><div class="card metric"><div class="metric-head">${icon('fire')}Tu récord personal</div><div class="metric-value">${best}<small>días</small></div><div class="metric-foot">Tu mejor racha histórica</div></div><div class="card metric"><div class="metric-head">${icon('shield')}Impulsos frenados</div><div class="metric-value">${state.pauses.filter(p=>p.result === 'avoided').length}</div><div class="metric-foot">Veces que elegiste salir</div></div></section><div class="progress-grid"><div class="stack"><section class="card panel"><div class="panel-title"><h2>Tu constancia, un día a la vez</h2><span class="tag">8 semanas</span></div><div class="heatmap">${Array.from({length:56},(_,i)=>{const day = C.shiftDay(C.day(),i-55), n = state.habits.filter(h=>h.logs.includes(day)).length; return `<div class="heat level${Math.min(3,n)}" title="${day}: ${n} hábitos" aria-label="${day}: ${n} hábitos"></div>`;}).join('')}</div><div class="heat-legend">Menos ${[0,1,2,3].map(n=>`<i class="heat level${n}"></i>`).join('')} Más</div></section><section class="card panel"><div class="panel-title"><h2>Tiempo que puedes recuperar</h2><span class="tag">Esta semana</span></div>${chart()}<p class="usage-caption">Límite diario: ${C.minutesLabel(state.goal)} · ${usageSource()}</p></section></div><section class="card panel"><div class="panel-title"><h2>Palabras para volver</h2>${icon('heart')}</div>${state.favorites.length ? state.favorites.map((q,i)=>`<div class="favorite"><p>“${e(q)}”</p><button class="round-button" data-action="remove-favorite" data-index="${i}" aria-label="Quitar frase guardada">${icon('close')}</button></div>`).join('') : '<div class="empty">Hay frases que llegan en el momento justo.<br>Guárdalas con el corazón y vuelve a ellas aquí.</div>'}</section></div>`;
}
function settingsView() {
  return `${sectionTitle('Ajustes.', 'Una herramienta que se adapta a ti, no al revés.')}<div class="settings-grid"><div class="stack"><form class="card settings-card" id="preferences-form"><h2>Tu espacio personal</h2><p>Lo que quieres cambiar empieza por lo que te importa.</p><div class="field"><label for="name">¿Cómo te llamas?</label><input id="name" name="name" value="${e(state.name)}" maxlength="40" placeholder="Tu nombre"></div><div class="field"><label for="goal">Límite diario de apps de scroll</label><select id="goal" name="goal">${[30,60,90,120,180,240,300,360,480,720].map(n=>`<option value="${n}" ${n === state.goal ? 'selected' : ''}>${C.minutesLabel(n)}</option>`).join('')}</select></div><div class="field"><label for="tone">¿Cómo quieres que te hable Pulso?</label><select id="tone" name="tone"><option value="amable" ${state.tone === 'amable' ? 'selected' : ''}>Amable · un poco de apoyo</option><option value="directo" ${state.tone === 'directo' ? 'selected' : ''}>Directo · las cosas claras</option><option value="duro" ${state.tone === 'duro' ? 'selected' : ''}>Duro · necesito un empujón</option></select></div><div class="tone-preview" id="tone-preview">${e(C.localQuote('screen',state.tone,0))}</div><div class="settings-actions"><button class="button primary" type="submit">Guardar preferencias</button></div></form><section class="card settings-card"><h2>Tus datos son tuyos</h2><p>Hábitos, rachas y rutinas se guardan en este dispositivo. Exporta una copia para llevarlos contigo. La clave de IA no se incluye.</p><div class="settings-actions">${button(icon('down')+' Exportar copia','export')}${button(icon('upload')+' Importar copia','import')}</div><input type="file" id="import-file" accept="application/json,.json" hidden></section></div><div class="stack"><form class="card settings-card" id="ai-form"><div class="panel-title"><h2>Palabras que van contigo</h2>${icon('spark')}</div><p>Conecta tu clave de OpenAI para crear frases nuevas sobre tus hábitos y tus motivos. Sin conexión puedes usar las frases incluidas de Pulso.</p><div class="field"><label for="api-key">Clave de OpenAI ${nativeStatus.hasKey ? '· conectada' : '· sin conectar'}</label><input id="api-key" type="password" name="key" autocomplete="off" placeholder="${nativeStatus.hasKey ? 'Guardada de forma segura' : 'sk-…'}" ${nativeStatus.platform === 'browser' ? 'disabled' : ''}><small>Se guarda cifrada en ${nativeStatus.platform === 'android' ? 'Android' : 'Windows'}. Al pedir una frase o completar un objetivo diario se envían el objetivo, su motivo, la racha, el tipo de cambio y el tono a OpenAI. Las celebraciones generan una frase automáticamente si conectas la IA. La API puede tener un coste.</small></div><div class="field"><label for="model">Modelo de IA</label><input id="model" name="model" value="${e(state.model)}" required maxlength="80"></div><div class="settings-actions"><button class="button primary" type="submit" ${nativeStatus.platform === 'browser' ? 'disabled' : ''}>${nativeStatus.hasKey ? 'Actualizar conexión' : 'Conectar IA'}</button>${nativeStatus.hasKey ? button('Desconectar','remove-key') : ''}</div><p class="section-note">${nativeStatus.platform === 'browser' ? 'La conexión segura de IA está disponible en el .exe y la app Android.' : 'La IA requiere tu propia clave. Pulso nunca presenta las frases incluidas como si fueran generadas.'}</p></form><section class="card settings-card"><h2>${nativeStatus.platform === 'android' ? 'Permisos de Android' : 'Acerca de esta prueba'}</h2>${nativeStatus.platform === 'android' ? `<p>Tú decides qué activar. Pulso consulta qué app está abierta para mostrar la pausa y cuánto tiempo usas las apps seleccionadas. No lee mensajes ni el contenido de tu pantalla.</p><div class="permission-row"><div><strong>Tiempo de uso</strong><span>${nativeStatus.usagePermission ? 'Acceso concedido' : 'Pendiente de activar'}</span></div>${button('Configurar','permissions','','data-permission="usage"')}</div><div class="permission-row"><div><strong>Pausa sobre otras apps</strong><span>${nativeStatus.accessibility ? 'Permisos concedidos' : 'Pendiente de activar'}</span></div>${button('Configurar','permissions','','data-permission="accessibility"')}</div><p class="section-note">La pausa solo funciona durante sesiones de enfoque. Requiere tiempo de uso y mostrar sobre otras apps; no Accesibilidad.</p>` : '<p>La versión de Windows permite gestionar hábitos y probar la pausa de 60 segundos. El bloqueo de apps y la medición automática funcionan en Android con sus permisos activados.</p><div class="callout">En Enfoque → Probar puedes ver exactamente cómo se siente la pausa antes de abrir Instagram o TikTok.</div>'}<div class="divider"></div><p class="section-note">Las rachas son registros personales, no un juicio. Si un día no sale como esperabas, mañana puedes volver a empezar.</p></section></div></div>`;
}
function navigate(next) { view = next; render(); window.scrollTo({top:0,behavior:'instant'}); }
function openModal(html) { const modal = $('#modal'); modal.innerHTML = html; if (!modal.open) modal.showModal(); schedulePulse(); }
function closeModal() { picker = null; $('#modal').close(); schedulePulse(); }
function modalHeader(title) { return `<div class="modal-top"><h2>${title}</h2><button class="round-button" data-action="close-modal" aria-label="Cerrar">${icon('close')}</button></div>`; }
const habitTypes = {
  build: [['build','Aprendizaje y desarrollo'],['movement','Movimiento y salud'],['calm','Bienestar y calma'],['positive','Otro hábito positivo']],
  quit: [['quit','Otro hábito o adicción'],['smoke','Tabaco'],['alcohol','Alcohol'],['screen','Pantallas y redes sociales']]
};
const habitStyles = {build:['book','orange'],movement:['heart','pink'],calm:['sun','orange'],positive:['spark','blue'],quit:['shield','blue'],smoke:['leaf','green'],screen:['phone','blue'],alcohol:['wine','pink']};
function chooseHabitKind() {
  openModal(`${modalHeader('¿Qué quieres cambiar?')}<p class="modal-description">Elige tu camino. El objetivo lo pones tú.</p><div class="habit-choices">${[['build','spark','Crear un hábito','Dale espacio a algo que te hace bien.'],['quit','shield','Dejar un mal hábito o adicción','Recupera espacio para la vida que quieres.']].map(([kind,symbol,title,description])=>`<button class="habit-choice" data-action="choose-habit-kind" data-kind="${kind}"><span class="icon-box ${kind === 'build' ? 'orange' : 'blue'}">${icon(symbol)}</span><span><strong>${title}</strong><small>${description}</small></span>${icon('arrow')}</button>`).join('')}</div>`);
}
function editItem(type, id, selectedKind = 'build') {
  const isHabit = type === 'habit', list = isHabit ? state.habits : state.routines, item = list.find(x=>x.id === id);
  const kind = item ? C.habitKind(item) : selectedKind, quitting = kind === 'quit';
  const data = item || { name:'',category:quitting ? 'quit' : 'build',why:'',period:'morning',time:'08:00' };
  const title = item ? 'Edita tu '+(isHabit ? 'objetivo' : 'ritual') : isHabit ? (quitting ? 'Dejar un mal hábito o adicción' : 'Crear un hábito') : 'Un nuevo ritual';
  openModal(`${modalHeader(title)}<form id="item-form" data-type="${type}" data-kind="${kind}" data-id="${e(id || '')}"><p class="modal-description">${isHabit ? (quitting ? 'No tiene que estar en una lista. Escribe tu propio objetivo diario.' : 'Un paso concreto, pequeño y tuyo.') : 'Un pequeño ritual para darle intención al día.'}</p><div class="field"><label for="item-name">${isHabit ? (quitting ? '¿Qué quieres dejar o reducir hoy?' : '¿Qué quieres conseguir?') : '¿Qué vas a hacer?'}</label><input id="item-name" name="name" value="${e(data.name)}" maxlength="80" required placeholder="${isHabit ? (quitting ? 'Por ejemplo, un día sin morderme las uñas' : 'Por ejemplo, caminar 20 minutos') : 'Por ejemplo, estirar 5 minutos'}"></div>${isHabit ? `<div class="field"><label for="category">${quitting ? 'Tipo de hábito o adicción' : 'Tipo de hábito'}</label><select name="category" id="category">${habitTypes[kind].map(([value,label])=>`<option value="${value}" ${data.category === value ? 'selected' : ''}>${label}</option>`).join('')}</select></div><div class="field"><label for="why">¿Por qué es importante para ti?</label><textarea id="why" name="why" maxlength="300" placeholder="Tu motivo es tu punto de partida.">${e(data.why)}</textarea></div>` : `<div class="field"><label for="period">Momento del día</label><select name="period" id="period">${[['morning','Mañana'],['afternoon','Tarde'],['night','Noche']].map(([value,label])=>`<option value="${value}" ${data.period === value ? 'selected' : ''}>${label}</option>`).join('')}</select></div>`}<div class="field"><label for="item-time">Hora en tu rutina</label><input type="time" name="time" id="item-time" value="${e(data.time || '08:00')}" required><small>Organiza tu día; no envía notificaciones.</small></div><div class="modal-actions">${item ? button(icon('trash'),'delete-item','','data-type="'+type+'" data-id="'+e(id)+'" aria-label="Eliminar"') : isHabit ? button('Volver','new-habit') : ''}<button class="button primary" type="submit">${item ? 'Guardar cambios' : 'Empezar mi cambio'}</button></div></form>`);
}
async function celebrate(item) {
  const days = C.streak(item.logs), style = habitStyles[item.category] || ['spark','blue'];
  openModal(`<section class="celebration" aria-labelledby="celebration-title"><button class="round-button celebration-close" data-action="close-modal" aria-label="Cerrar">${icon('close')}</button><div class="celebration-art" aria-hidden="true"><span class="celebration-symbol icon-box ${style[1]}">${icon(style[0])}<b>${icon('check')}</b></span></div><div class="eyebrow">HOY HAS ELEGIDO AVANZAR</div><h2 id="celebration-title">Un día más cerca.</h2><p class="celebration-goal">${e(item.name)}</p><span class="celebration-streak">${icon('fire')} ${days} ${days === 1 ? 'día' : 'días'} de racha</span><div class="celebration-message" aria-live="polite"><p class="celebration-quote">${e(C.completionQuote(item,state.tone))}</p><small class="celebration-source">${nativeStatus.hasKey ? 'Creando tu frase con IA…' : 'Inspiración Pulso · Sin IA'}</small></div>${button('Seguir con mi día '+icon('arrow'),'close-modal','primary')}</section>`);
  if (!nativeStatus.hasKey) return;
  const panel = $('.celebration');
  try {
    const result = await generate({habit:item.name,reason:item.why,streak:days,tone:state.tone,model:state.model,context:'completion',kind:C.habitKind(item)});
    if (!panel.isConnected || !$('#modal').open) return;
    if (result.error || !result.text) throw new Error('No se pudo generar');
    panel.querySelector('.celebration-quote').textContent = result.text;
    panel.querySelector('.celebration-source').textContent = 'Generada con IA · Para tu logro de hoy';
  } catch {
    if (panel.isConnected && $('#modal').open) panel.querySelector('.celebration-source').textContent = 'Inspiración Pulso · Sin IA. No se pudo conectar con la IA.';
  }
}
function logUsage() {
  const usage = state.usage[C.day()] || {};
  openModal(`${modalHeader('Tu tiempo de hoy')}<p class="modal-description">Copia el tiempo de Bienestar Digital de tu móvil. Este registro es manual y puedes corregirlo cuando quieras.</p><form id="usage-form">${trackedIds().map(id=>`<div class="field"><label for="usage-${id}">${e(usageName(id))} · minutos</label><input type="number" id="usage-${id}" name="${id}" value="${Math.floor(usage[id] || 0)}" min="0" max="1440" required></div>`).join('')}<div class="field"><label for="device-total">Pantalla total del móvil · minutos</label><input type="number" id="device-total" name="deviceTotal" min="0" max="1440" value="${usage.deviceTotal ?? ''}" placeholder="Opcional"><small>El total de Bienestar Digital, incluyendo todas las aplicaciones.</small></div><div class="modal-actions"><button class="button primary" type="submit">Guardar mi tiempo</button></div></form>`);
}
async function askQuote() {
  const options = state.habits.length ? state.habits.map(h=>`<option value="${e(h.id)}">${e(h.name)}</option>`).join('') : '<option value="screen">Reducir el scroll</option>';
  openModal(`${modalHeader('Unas palabras para ti')}<p class="modal-description">Elige dónde necesitas ese pequeño empujón.</p><form id="quote-form"><div class="field"><label for="quote-habit">Mi objetivo</label><select id="quote-habit" name="habit">${options}</select></div><p class="modal-description">${nativeStatus.hasKey ? 'Se enviará a OpenAI este hábito, su motivo y su racha para generar una frase.' : 'Sin clave de IA: seleccionaremos una frase de la colección de Pulso. Puedes conectar la IA en Ajustes.'}</p><div id="quote-error" class="form-error" role="alert"></div><div class="modal-actions"><button class="button primary" type="submit">${nativeStatus.hasKey ? 'Generar con IA' : 'Encontrar mi frase'}</button></div></form>`);
}
async function generate(payload) {
  if (window.desktop) return desktop.generateQuote(payload);
  if (window.Android) return new Promise(resolve=>{
    const id = crypto.randomUUID();
    const timer = setTimeout(()=>{ nativeRequests.delete(id); resolve({error:'La IA está tardando demasiado. Inténtalo de nuevo.'}); },30000);
    nativeRequests.set(id,{resolve,timer}); Android.generateQuote(JSON.stringify(payload),id);
  });
  return {error:'Abre la app de Windows o Android para conectar la IA.'};
}
function showGate(id) { gate = { id, deadline:0, completed:false, phrase:C.localQuote('screen',state.tone) }; renderGate(); }
function renderGate() {
  if (!gate) return;
  const seconds = gate.deadline ? C.remainingSeconds(gate.deadline) : 60;
  openModal(`<div class="gate">${appIcon(gate.id)}<div class="eyebrow">ANTES DE ABRIR ${e(appName(gate.id).toUpperCase())}</div><h2>${gate.deadline ? 'Date un minuto.<br>Vuelve a decidir.' : '¿Esto te acerca<br>a lo que quieres?'}</h2><p>${e(gate.phrase)}</p>${gate.deadline ? `<div class="gate-count" id="gate-count">${seconds === 60 ? '01:00' : '00:'+String(seconds).padStart(2,'0')}</div><div class="gate-progress"><i id="gate-progress" style="width:${(60-seconds)/60*100}%"></i></div><p id="gate-hint">Respira. Puedes cambiar de idea en cualquier momento.</p>` : ''}<div class="gate-actions">${button('Cerrar y volver a lo mío '+icon('arrow'),'exit-gate','primary')}${button(gate.deadline ? (seconds ? 'Espera un momento…' : 'Entrar a '+e(appName(gate.id))) : 'Quiero entrar · esperar 1 minuto',gate.deadline ? 'enter-gate' : 'wait-gate','',gate.deadline && seconds ? 'disabled id="enter-gate"' : 'id="enter-gate"')}</div><small>Prueba de la pausa. ${nativeStatus.platform === 'windows' ? (Object.hasOwn(appNames,gate.id) ? 'Al terminar, puedes abrir la web en tu navegador.' : 'Esta prueba no abre ni bloquea el programa de Windows.') : nativeStatus.platform === 'android' ? 'La protección real aparece al abrir las apps seleccionadas.' : 'No bloquea apps fuera de esta vista previa.'}</small></div>`);
}
function recordPause(result, id) { state.pauses.push({ id:crypto.randomUUID(), day:C.day(), app:id, result, at:Date.now() }); save(); }
function exitGate() { if (!gate) return; recordPause('avoided',gate.id); gate = null; window.desktop?.cancelGate(); closeModal(); render(); toast('Has recuperado este momento. Haz algo para ti.'); }
function updateFocusClock() { const ms = C.focusMilliseconds(state.focusSessions); document.querySelectorAll('[data-focus-today]').forEach(node=>{node.textContent=ms > 0 && ms < 60000 ? 'Menos de 1 min' : C.minutesLabel(ms/60000); node.dataset.seconds=String(Math.floor(ms/1000));}); if ($('#focus-clock')) { const secs = state.focusUntil > Date.now() ? C.remainingSeconds(state.focusUntil) : duration*60; $('#focus-clock').textContent = C.countdown(secs); } }
document.addEventListener('click', async event=>{
  const target = event.target.closest('button'); if (!target || target.disabled) return;
  if (target.dataset.view) { navigate(target.dataset.view); return; }
  if (target.dataset.tab) { habitTab = target.dataset.tab; render(); return; }
  if (target.dataset.duration) { if (state.focusUntil > Date.now()) return; duration = state.focusMinutes = Number(target.dataset.duration); save(); render(); return; }
  const action = target.dataset.action, id = target.dataset.id;
  switch(action) {
    case 'custom-duration': customDuration(); break;
    case 'choose-apps': chooseApps(); break;
    case 'save-apps': {
      if (!picker) return;
      state.apps = {...state.apps,...picker.draft};
      if (state.focusUntil && !Object.values(state.apps).some(Boolean)) C.endFocus(state);
      save(); configure(); closeModal(); render(); toast('Tu selección de aplicaciones está guardada.'); break;
    }
    case 'go-focus': navigate('focus'); break;
    case 'go-settings': navigate('settings'); break;
    case 'new-habit': chooseHabitKind(); break;
    case 'choose-habit-kind': editItem('habit',null,target.dataset.kind === 'quit' ? 'quit' : 'build'); break;
    case 'edit-habit': editItem('habit',id); break;
    case 'new-routine': editItem('routine'); break;
    case 'edit-routine': editItem('routine',id); break;
    case 'toggle-habit': case 'toggle-routine': {
      const item = (action === 'toggle-habit' ? state.habits : state.routines).find(h=>h.id === id); if (!item) return;
      const done = item.logs.includes(C.day()); item.logs = done ? item.logs.filter(d=>d !== C.day()) : [...item.logs,C.day()]; save(); render(); if (!done) celebrate(item); break;
    }
    case 'delete-item': openModal(`${modalHeader('¿Eliminar este compromiso?')}<p class="modal-description">Se eliminará también su historial. Puedes exportar una copia en Ajustes antes de hacerlo.</p><div class="modal-actions">${button('Cancelar','close-modal')}${button('Eliminar','confirm-delete','',`data-id="${e(id)}" data-type="${target.dataset.type}"`)}</div>`); break;
    case 'confirm-delete': { const key = target.dataset.type === 'habit' ? 'habits' : 'routines'; state[key] = state[key].filter(x=>x.id !== id); save(); closeModal(); render(); toast('Eliminado. Puedes empezar algo nuevo cuando quieras.'); break; }
    case 'close-modal': if (gate) exitGate(); else closeModal(); break;
    case 'log-usage': logUsage(); break;
    case 'favorite': { const exists = state.favorites.includes(quote.text); state.favorites = exists ? state.favorites.filter(q=>q !== quote.text) : [...state.favorites,quote.text].slice(-50); save(); render(); toast(exists ? 'Frase retirada de tus favoritas.' : 'Guardada en Mi progreso.'); break; }
    case 'remove-favorite': state.favorites.splice(Number(target.dataset.index),1); save(); render(); break;
    case 'refresh-quote': askQuote(); break;
    case 'toggle-app': state.apps[id] = !state.apps[id]; if (state.focusUntil && !Object.values(state.apps).some(Boolean)) C.endFocus(state); save(); configure(); render(); break;
    case 'protection': state.protection = !state.protection; if (!state.protection) C.endFocus(state); save(); configure(); render(); break;
    case 'start-focus':
      if (!Object.keys(state.apps).some(id=>state.apps[id] && (nativeStatus.platform !== 'android' || deviceApps.some(x=>x.id === id)))) { toast('Selecciona al menos una app disponible para tu sesión.'); break; }
      if (nativeStatus.platform === 'android' && !nativeStatus.usagePermission) { permissionDisclosure('usage'); break; }
      if (nativeStatus.platform === 'android' && !nativeStatus.accessibility) { permissionDisclosure('accessibility'); break; }
      if (!C.startFocus(state,duration)) break; save(); configure(); render(); toast('Este rato es tuyo. Empieza por una sola cosa.'); break;
    case 'end-focus': C.endFocus(state); save(); configure(); render(); toast('Sesión finalizada.'); break;
    case 'test-gate': showGate(id); break;
    case 'wait-gate': if (gate && !gate.deadline) { const pending = gate; target.disabled = true; try { const deadline = window.desktop ? await desktop.beginGate(gate.id) : Date.now()+60000; if (gate === pending) { gate.deadline = deadline; renderGate(); } } catch(error) { toast(error.message); if (gate === pending) target.disabled = false; } } break;
    case 'exit-gate': exitGate(); break;
    case 'enter-gate':
      if (!gate || !gate.deadline || C.remainingSeconds(gate.deadline)) return;
      if (window.desktop) { const result = await desktop.openApp(gate.id); if (result.error) { toast(result.error); return; } }
      const openedWeb = nativeStatus.platform === 'windows' && Object.hasOwn(appNames,gate.id);
      recordPause('entered',gate.id); gate = null; closeModal(); render(); toast(openedWeb ? 'Decisión consciente. Tu navegador se ha abierto.' : nativeStatus.platform === 'windows' ? 'Prueba completada. Has esperado el minuto antes de decidir.' : 'Pausa completada. En la protección real se permite entrar durante 5 minutos.'); break;
    case 'permissions': if (window.Android) permissionDisclosure(target.dataset.permission); break;
    case 'grant-permission': closeModal(); Android.openPermission(target.dataset.permission); break;
    case 'restricted-help': if (window.Android) restrictedPermissionHelp(target.dataset.permission); break;
    case 'remove-key': try { if (window.desktop) await desktop.saveKey(''); else if (window.Android) Android.saveKey(''); nativeStatus.hasKey = false; render(); toast('Clave eliminada de este dispositivo.'); } catch { toast('No se pudo eliminar la clave.'); } break;
    case 'export': exportData(); break;
    case 'import': $('#import-file').click(); break;
    case 'confirm-import': if (window.pendingImport) { state = window.pendingImport; duration = state.focusMinutes; window.pendingImport = null; quote = state.quote || {text:C.localQuote('screen',state.tone,0),source:'local'}; save(); configure(); closeModal(); render(); toast('Tu copia se ha importado.'); } break;
  }
});
function permissionDisclosure(permission) {
  openModal(`${modalHeader(permission === 'usage' ? 'Tu tiempo, de verdad' : 'Una pausa antes del scroll')}<p class="modal-description">${permission === 'usage' ? 'Pulso consultará los tiempos de uso de las aplicaciones para mostrar tus estadísticas y detectar las apps que elijas pausar durante las sesiones de enfoque. Estos datos se guardan en el dispositivo. No lee mensajes ni el contenido de tu pantalla.' : 'Durante una sesión de enfoque, Pulso consultará los eventos de uso para detectar si abres una app que has elegido proteger y mostrará una pantalla de pausa encima. Solo consulta el nombre de la app; no lee textos, mensajes ni contraseñas. Requiere mostrar sobre otras apps. Puedes detenerlo terminando la sesión.'}</p><p class="section-note">Si Android indica «Controlada por ajustes restringidos» o deniega el acceso sin dejarte elegir, consulta la ayuda de abajo.</p>${button('Android no me deja concederlo','restricted-help','soft',`data-permission="${permission}"`)}<div class="modal-actions">${button('Ahora no','close-modal')}${button('Ir a los permisos','grant-permission','primary',`data-permission="${permission}"`)}</div>`);
}
function restrictedPermissionHelp(permission) {
  const requested = permission === 'usage' ? 'usage' : 'accessibility';
  openModal(`${modalHeader('Permiso restringido por Android')}<p class="modal-description">Android puede restringir permisos de una app instalada mediante un APK. Pulso no puede quitar esa restricción ni concederse acceso por sí misma. Continúa solo si confías en esta instalación de Pulso.</p><ol><li>Abre la información de Pulso con el botón de abajo.</li><li>En el menú ⋮, busca <strong>Permitir ajustes restringidos</strong> y sigue la confirmación de Android.</li><li>Vuelve a Pulso y abre de nuevo el permiso para activarlo.</li></ol><p class="section-note">Esto no concede automáticamente Tiempo de uso ni Mostrar sobre otras apps. Si la opción no aparece o sigue deshabilitada, conserva tus datos y consulta la versión de Android y One UI del teléfono: no hace falta reinstalar ni desactivar Play Protect.</p><p class="section-note">Fuente: Ayuda de Google · support.google.com/android/answer/12623953. La ubicación puede variar según el dispositivo.</p><div class="modal-actions">${button('Ahora no','close-modal')}${button('Abrir información de Pulso','grant-permission','primary','data-permission="app-info"')}${button('Volver al permiso','grant-permission','',`data-permission="${requested}"`)}</div>`);
}
document.addEventListener('submit', async event=>{
  event.preventDefault(); const form = event.target, data = new FormData(form);
  if (form.id === 'duration-form') {
    if (state.focusUntil > Date.now()) { closeModal(); toast('Termina la sesión antes de cambiar su duración.'); return; }
    const minutes = C.durationMinutes(data.get('hours'),data.get('minutes'));
    if (minutes === null) { $('#duration-error').textContent = 'Elige un tiempo entre 1 minuto y 24 horas, sin decimales.'; return; }
    duration = state.focusMinutes = state.customFocusMinutes = minutes; save(); closeModal(); render(); toast('Duración guardada: '+C.minutesLabel(minutes)+'.');
  } else if (form.id === 'item-form') {
    const name = String(data.get('name') || '').trim(); if (!name) return;
    const isHabit = form.dataset.type === 'habit', key = isHabit ? 'habits' : 'routines', old = state[key].find(x=>x.id === form.dataset.id);
    const kind = form.dataset.kind === 'quit' ? 'quit' : 'build';
    const category = habitTypes[kind].some(([value])=>value === data.get('category')) ? data.get('category') : habitTypes[kind][0][0], styles = habitStyles;
    const item = { ...(old || {}), id:old?.id || crypto.randomUUID(), name:name.slice(0,80), time:data.get('time'), logs:old?.logs || [], ...(isHabit ? { kind, category, why:String(data.get('why') || '').trim().slice(0,300), icon:styles[category][0],color:styles[category][1] } : {period:data.get('period')}) };
    if (old) state[key] = state[key].map(x=>x.id === old.id ? item : x); else state[key].push(item);
    save(); closeModal(); render(); toast(old ? 'Cambios guardados.' : 'Tu próximo paso ya tiene un lugar.');
  } else if (form.id === 'usage-form') {
    const usage = {source:'manual'}; for (const id of trackedIds()) usage[id] = Math.max(0,Math.min(1440,Number(data.get(id)) || 0));
    if (trackedIds().reduce((sum,id)=>sum+usage[id],0)>1440) { toast('El total no puede superar las 24 horas del día.'); return; }
    usage.socialTotal = trackedIds().reduce((sum,id)=>sum+usage[id],0);
    const totalInput = String(data.get('deviceTotal') || '').trim();
    if (totalInput !== '') { usage.deviceTotal=Number(totalInput); if (!Number.isFinite(usage.deviceTotal) || usage.deviceTotal < usage.socialTotal || usage.deviceTotal > 1440) { toast('El total del móvil debe ser al menos igual al tiempo social y no superar 24 horas.'); return; } }
    state.usage[C.day()] = usage; save(); closeModal(); render(); toast('Tu tiempo de hoy está actualizado.');
  } else if (form.id === 'preferences-form') {
    state.name = String(data.get('name')).trim().slice(0,40); state.goal = Number(data.get('goal')); state.tone = data.get('tone'); save(); configure(); render(); toast('Todo a tu manera. Preferencias guardadas.');
  } else if (form.id === 'ai-form') {
    const submit = form.querySelector('button[type=submit]'); submit.disabled = true;
    try { const key = String(data.get('key') || '').trim(); if (!nativeStatus.hasKey && !key) throw new Error('Introduce tu clave para conectar la IA.');
      if (key) { if (window.desktop) await desktop.saveKey(key); else if (window.Android) { const result = JSON.parse(Android.saveKey(key)); if (result.error) throw new Error(result.error); } nativeStatus.hasKey = true; }
      state.model = String(data.get('model')).trim(); save(); render(); toast('Conexión guardada. Ya puedes pedir una frase.');
    } catch (error) { toast(error.message); submit.disabled = false; }
  } else if (form.id === 'quote-form') {
    if (aiBusy) return;
    const habit = state.habits.find(h=>h.id === data.get('habit')) || {name:'Reducir el scroll',category:'screen',why:'Recuperar mi tiempo',logs:[]};
    if (!nativeStatus.hasKey) { quote = {text:C.localQuote(habit.category,state.tone),source:'local'}; state.quote = quote; save(); closeModal(); render(); return; }
    aiBusy = true; const submit = form.querySelector('button[type=submit]'); submit.disabled = true; submit.textContent = 'Pensando en tu próximo paso…';
    try { const result = await generate({habit:habit.name,reason:habit.why,streak:C.streak(habit.logs),tone:state.tone,model:state.model,kind:C.habitKind(habit)}); if (result.error) throw new Error(result.error); quote = result; state.quote = quote; save(); configure(); closeModal(); render(); }
    catch (error) { const box = $('#quote-error'); if (box) box.textContent = error.message; else toast(error.message); }
    finally { aiBusy = false; if (submit.isConnected) { submit.disabled = false; submit.textContent = 'Generar con IA'; } }
  }
});
document.addEventListener('change',async event=>{
  if (event.target.dataset.pickApp && picker) { const id = event.target.dataset.pickApp; picker.draft[id] = event.target.checked; if (picker.items.find(x=>x.id === id)?.unavailable && !event.target.checked) event.target.disabled = true; $('#picker-count').textContent = `${picker.items.filter(x=>picker.draft[x.id]).length} aplicaciones seleccionadas`; }
  if (event.target.id === 'tone') $('#tone-preview').textContent = C.localQuote('screen',event.target.value,0);
  if (event.target.id === 'import-file') {
    const file = event.target.files[0]; if (!file) return;
    try { if (file.size > 2000000) throw new Error('La copia es demasiado grande.'); const raw = JSON.parse(await file.text()); if (raw.version !== 1 || !Array.isArray(raw.habits) || !Array.isArray(raw.routines)) throw new Error('No parece una copia de Pulso válida.'); window.pendingImport = C.normalize(raw); openModal(`${modalHeader('¿Recuperar esta copia?')}<p class="modal-description">Reemplazará los hábitos, rutinas y registros de este dispositivo por ${window.pendingImport.habits.length} hábitos y ${window.pendingImport.routines.length} rutinas de tu copia.</p><div class="modal-actions">${button('Cancelar','close-modal')}${button('Importar copia','confirm-import','primary')}</div>`); } catch (error) { toast(error.message); } finally { event.target.value = ''; }
  }
});
document.addEventListener('input',event=>{ if (event.target.id === 'app-search') renderPicker(); });
function exportData() { const data = JSON.stringify(state,null,2); if (window.Android) { Android.exportData(data); return; } const url = URL.createObjectURL(new Blob([data],{type:'application/json'})); const a = document.createElement('a'); a.href = url; a.download = `Pulso-copia-${C.day()}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(url),5000); toast('Tu copia se está guardando.'); }
$('#modal').addEventListener('cancel',event=>{ picker = null; if (gate) { event.preventDefault(); exitGate(); } });
let pulseTimer;
function pulse(){
  if (C.day() !== displayedDay) { displayedDay = C.day(); render(); }
  if (state.focusUntil && Date.now() >= state.focusUntil) { C.endFocus(state); save(); configure(); render(); toast('Sesión completada. Gracias por regalarte este tiempo.'); }
  updateFocusClock();
  document.dispatchEvent(new Event('pulso:tick'));
  if (gate?.deadline && $('#gate-count')) { const remaining = C.remainingSeconds(gate.deadline); $('#gate-count').textContent = `${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`; $('#gate-progress').style.width = `${(60-remaining)/60*100}%`; if (!remaining) { $('#enter-gate').disabled = false; $('#enter-gate').textContent = `Entrar a ${appName(gate.id)}`; $('#gate-hint').textContent = 'El minuto ha pasado. Tú decides qué hacer con el siguiente.'; } }
  schedulePulse();
}
function schedulePulse(){
  clearTimeout(pulseTimer);
  if(document.hidden)return;
  const active=state.focusUntil>Date.now() || gate?.deadline>Date.now() || ($('#modal').open && $('#support-count') && state.journey?.active?.deadline>Date.now());
  pulseTimer=setTimeout(pulse,active?1000:Math.min(60000,Math.max(1000,new Date().setHours(24,0,0,0)-Date.now())));
}
document.addEventListener('visibilitychange',async()=>{ schedulePulse(); if (!document.hidden) { pulse(); await refreshNative(); render(); } });
window.onNativeResume = async()=>{ pulse(); await refreshNative(); render(); };
window.handleNativeBack = ()=>{ if ($('#modal').open) { if (gate) exitGate(); else closeModal(); return true; } if (view !== 'home') { navigate('home'); return true; } return false; };
render(); refreshNative().then(()=>{ configure(); render(); if (storageIssue) toast('No se pudieron recuperar los datos anteriores. Puedes importar una copia.'); });
