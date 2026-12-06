(function (root, factory) {
  const api = factory(typeof module === 'object' ? require('./phrases.js') : root.PulsoPhrases);
  if (typeof module === 'object') module.exports = api;
  else root.PulsoCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (phrases) {
  const day = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const shiftDay = (key, delta) => { const d = new Date(`${key}T12:00:00`); d.setDate(d.getDate() + delta); return day(d); };
  function streak(logs, today = day()) {
    const dates = new Set(logs || []);
    let cursor = dates.has(today) ? today : shiftDay(today, -1), count = 0;
    while (dates.has(cursor)) { count++; cursor = shiftDay(cursor, -1); }
    return count;
  }
  function bestStreak(logs) {
    let best = 0, current = 0, previous = '';
    [...new Set(logs || [])].sort().forEach(d => { current = previous && shiftDay(previous, 1) === d ? current + 1 : 1; best = Math.max(best, current); previous = d; });
    return best;
  }
  const minutesLabel = (minutes) => { const n = Math.max(0, Math.floor(Number(minutes) || 0)); return n >= 60 ? `${Math.floor(n / 60)} h ${n % 60} min` : `${n} min`; };
  const remainingSeconds = (deadline, now = Date.now()) => Math.max(0, Math.ceil((deadline - now) / 1000));
  function durationMinutes(hours, minutes) {
    if (String(hours).trim() === '' || String(minutes).trim() === '') return null;
    const h = Number(hours), m = Number(minutes), total = h * 60 + m;
    return Number.isInteger(h) && Number.isInteger(m) && h >= 0 && h <= 24 && m >= 0 && m <= 59 && total >= 1 && total <= 1440 ? total : null;
  }
  function countdown(seconds) {
    const n = Math.max(0, Math.floor(seconds)), pair = v => String(v).padStart(2,'0');
    return n >= 3600 ? `${pair(Math.floor(n/3600))}:${pair(Math.floor(n/60)%60)}:${pair(n%60)}` : `${pair(Math.floor(n/60))}:${pair(n%60)}`;
  }
  function defaults() {
    return {
      version: 1, name: '', tone: 'directo', goal: 240, protection: true, focusUntil: 0, focusSessions: [], activeFocusId: null,
      apps: { instagram: true, tiktok: true, youtube: false }, appLabels: {}, focusMinutes: 25, customFocusMinutes: 45,
      habits: [
        { id: 'smoke', name: 'Un día sin fumar', category: 'smoke', icon: 'leaf', color: 'green', time: '21:00', why: 'Respirar mejor y sentirme libre.', logs: [] },
        { id: 'scroll', name: 'Menos scroll, más vida', category: 'screen', icon: 'phone', color: 'blue', time: '21:30', why: 'Tener tiempo para lo que me importa.', logs: [] },
        { id: 'read', name: 'Leer 10 páginas', category: 'build', icon: 'book', color: 'orange', time: '22:00', why: 'Acostarme con algo nuevo en la cabeza.', logs: [] }
      ],
      routines: [
        { id: 'water', name: 'Un vaso de agua al despertar', time: '08:00', period: 'morning', logs: [] },
        { id: 'walk', name: 'Caminar 20 minutos', time: '18:00', period: 'afternoon', logs: [] },
        { id: 'offline', name: 'Dejar el móvil fuera de la cama', time: '22:30', period: 'night', logs: [] }
      ], usage: {}, pauses: [], favorites: [], model: 'gpt-4.1-mini', quote: null
    };
  }
  function normalize(input) {
    const d = defaults();
    if (!input || input.version !== 1) return d;
    const validDuration = (value, fallback) => Number.isInteger(value) && value >= 1 && value <= 1440 ? value : fallback;
    const entries = value => value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value).filter(([key]) => /^[a-zA-Z0-9_.:-]{1,200}$/.test(key) && !['__proto__','constructor','prototype'].includes(key)).slice(0,1000) : [];
    input = { ...input, focusSessions: (Array.isArray(input.focusSessions) ? input.focusSessions : []).filter(s=>s && typeof s.id === 'string' && Number.isFinite(s.startedAt) && Number.isFinite(s.endsAt) && s.startedAt > 0 && s.endsAt > s.startedAt && s.endsAt-s.startedAt <= 86400000).slice(-5000).map(s=>({id:s.id.slice(0,100),startedAt:s.startedAt,endsAt:s.endsAt,stoppedAt:Number.isFinite(s.stoppedAt) ? Math.max(s.startedAt,Math.min(s.endsAt,s.stoppedAt)) : null})), activeFocusId: typeof input.activeFocusId === 'string' ? input.activeFocusId : null, focusMinutes: validDuration(input.focusMinutes,25), customFocusMinutes: validDuration(input.customFocusMinutes,45), apps: Object.fromEntries(entries(input.apps).map(([id,on])=>[id,on === true])), appLabels: Object.fromEntries(entries(input.appLabels).filter(([,label])=>typeof label === 'string').map(([id,label])=>[id,label.slice(0,100)])) };
    const validLogs = logs => Array.isArray(logs) ? [...new Set(logs.filter(x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)))].slice(-4000) : [];
    const items = (value, fallback) => Array.isArray(value) ? value.filter(x => x && typeof x.name === 'string' && typeof x.id === 'string').slice(0, 100).map(x => ({ ...x, name: x.name.slice(0, 80), why: String(x.why || '').slice(0, 300), logs: validLogs(x.logs) })) : fallback;
    return { ...d, ...input, name: String(input.name || '').slice(0, 40), tone: ['amable','directo','duro'].includes(input.tone) ? input.tone : 'directo', goal: Math.min(720, Math.max(15, Number(input.goal) || 240)), habits: items(input.habits, d.habits), routines: items(input.routines, d.routines), apps: { ...d.apps, ...input.apps }, usage: input.usage && typeof input.usage === 'object' ? input.usage : {}, pauses: Array.isArray(input.pauses) ? input.pauses.slice(-5000) : [], favorites: Array.isArray(input.favorites) ? input.favorites.filter(x => typeof x === 'string').slice(0, 50) : [], focusUntil: Number(input.focusUntil) || 0 };
  }
  // Shuffled cycles are independent per category and tone. Persist only phrase indices.
  // Deterministic indexes (previews/tests) do not consume the rotation.
  function createQuotePicker(storage, random = Math.random) {
    let history = {};
    try { history = JSON.parse(storage?.getItem('pulso-phrases-v1') || '{}'); } catch {}
    if (!history || typeof history !== 'object' || Array.isArray(history)) history = {};
    return function pick(key, list, index) {
      if (Number.isFinite(index)) return list[((Math.floor(index) % list.length) + list.length) % list.length];
      const saved = history[key];
      let remaining = Array.isArray(saved?.remaining) ? [...new Set(saved.remaining.filter(n=>Number.isInteger(n) && n>=0 && n<list.length))] : [];
      if (!remaining.length) {
        remaining = list.map((_,i)=>i);
        for (let i=remaining.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [remaining[i],remaining[j]]=[remaining[j],remaining[i]]; }
        if (remaining.length>1 && remaining[remaining.length-1]===saved?.last) [remaining[0],remaining[remaining.length-1]]=[remaining[remaining.length-1],remaining[0]];
      }
      const next = remaining.pop();
      history[key] = {remaining,last:next};
      try { storage?.setItem('pulso-phrases-v1',JSON.stringify(history)); } catch { /* Rotation still works in memory. */ }
      return list[next];
    };
  }
  let phraseStorage;
  try { phraseStorage = globalThis.localStorage; } catch {}
  const pickQuote = createQuotePicker(phraseStorage);
  function localQuote(category, tone, index) {
    const kind = ['screen','smoke','alcohol','quit','build'].includes(category) ? category : 'build';
    const voice = ['amable','directo','duro'].includes(tone) ? tone : 'directo';
    return pickQuote(kind+':'+voice,phrases[kind][voice],index);
  }
  const habitKind = habit => habit.kind === 'quit' || ['quit','smoke','alcohol','screen'].includes(habit.category) ? 'quit' : 'build';
  function completionQuote(habit, tone, index) {
    const achievement = {
      smoke: 'Hoy has cumplido tu objetivo con el tabaco. Un día más eligiendo tu libertad.',
      alcohol: 'Hoy has cumplido tu compromiso con el alcohol. Tu decisión de cuidarte cuenta.',
      screen: 'Hoy has recuperado tiempo de pantalla para tu vida. Tus sueños necesitan ese espacio.'
    }[habit.category] || (habitKind(habit) === 'quit'
      ? `Hoy has cumplido «${habit.name}». Un paso más para dejar atrás lo que te limita.`
      : `Hoy has cumplido «${habit.name}». Así se construye la vida que quieres.`);
    const voice = ['amable','directo','duro'].includes(tone) ? tone : 'directo';
    const ending = pickQuote('completion:'+voice,phrases.completion[voice],index);
    return `${achievement} ${ending}${habit.why ? ` Tu motivo sigue ahí: ${habit.why}` : ''}`;
  }

  function startFocus(state, minutes, now = Date.now()) {
    if (state.focusUntil > now || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return false;
    const session = {id:`${now}-${Math.random().toString(36).slice(2)}`,startedAt:now,endsAt:now+minutes*60000,stoppedAt:null};
    state.focusSessions = [...(state.focusSessions || []),session].slice(-5000);
    state.activeFocusId = session.id; state.focusUntil = session.endsAt; state.protection = true;
    return true;
  }
  function endFocus(state, now = Date.now()) {
    const session = (state.focusSessions || []).find(s=>s.id === state.activeFocusId);
    if (session && session.stoppedAt === null) session.stoppedAt = Math.max(session.startedAt,Math.min(now,session.endsAt));
    state.activeFocusId = null; state.focusUntil = 0; state.protection = false;
  }
  function focusMilliseconds(sessions, date = day(), now = Date.now()) {
    const start = new Date(date+'T00:00:00').getTime(), end = new Date(shiftDay(date,1)+'T00:00:00').getTime();
    const spans = (sessions || []).map(s=>[Math.max(start,s.startedAt),Math.min(end,now,s.endsAt,s.stoppedAt ?? s.endsAt)]).filter(([a,b])=>Number.isFinite(a) && Number.isFinite(b) && b>a).sort((a,b)=>a[0]-b[0]);
    let sum=0, cursor=start;
    for (const [a,b] of spans) { sum+=Math.max(0,b-Math.max(a,cursor)); cursor=Math.max(cursor,b); }
    return sum;
  }
  function usageBreakdown(record = {}) {
    record = record && typeof record === 'object' ? record : {};
    const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
    const social = valid(record.socialTotal) ? record.socialTotal : ['instagram','tiktok','youtube','otherSocial'].reduce((sum,id)=>sum+(valid(record[id]) ? record[id] : 0),0);
    const device = valid(record.deviceTotal) ? record.deviceTotal : null;
    return {social:device === null ? social : Math.min(social,device),device,other:device === null ? null : Math.max(0,device-social),percent:device > 0 ? Math.round(Math.min(social,device)/device*100) : 0};
  }
  return { day, shiftDay, streak, bestStreak, minutesLabel, remainingSeconds, durationMinutes, countdown, defaults, normalize, createQuotePicker, localQuote, habitKind, completionQuote, startFocus, endFocus, focusMilliseconds, usageBreakdown };
});
