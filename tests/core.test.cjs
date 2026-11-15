const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../web/core.js');
const { generateQuote } = require('../desktop/ai.cjs');
test('custom focus validates whole hours/minutes and formats multi-hour sessions',()=>{
  assert.equal(C.durationMinutes('2','17'),137);
  assert.equal(C.durationMinutes('0','1'),1);
  assert.equal(C.durationMinutes('24','0'),1440);
  for (const pair of [['0','0'],['24','1'],['-1','30'],['1','60'],['0','1.5'],['','1'],['0','abc']]) assert.equal(C.durationMinutes(...pair),null);
  assert.equal(C.countdown(137*60),'02:17:00'); assert.equal(C.countdown(59),'00:59');
});
test('upgrading old data retains habits and selected apps, and remembers custom focus',()=>{
  const old=C.defaults(); delete old.focusMinutes; delete old.customFocusMinutes; delete old.appLabels;
  old.habits[0].logs=['2026-11-15'];
  const upgraded=C.normalize(old); assert.equal(upgraded.focusMinutes,25); assert.deepEqual(upgraded.habits[0].logs,['2026-11-15']); assert.equal(upgraded.apps.instagram,true);
  const restored=C.normalize({...upgraded,focusMinutes:137,customFocusMinutes:137,apps:{...upgraded.apps,'com.example.app':true},appLabels:{'com.example.app':'My app'}});
  assert.equal(restored.focusMinutes,137); assert.equal(restored.apps['com.example.app'],true); assert.equal(restored.appLabels['com.example.app'],'My app');
  const empty=C.normalize({...restored,apps:{instagram:false,tiktok:false,youtube:false,'com.example.app':false}});
  assert.equal(Object.values(empty.apps).some(Boolean),false);
});

test('streak uses calendar days, allows today to be pending, and stops at a gap', () => {
  assert.equal(C.streak(['2026-11-12','2026-11-13','2026-11-14'],'2026-11-15'),3);
  assert.equal(C.streak(['2026-11-12','2026-11-13','2026-11-15'],'2026-11-15'),1);
  assert.equal(C.streak(['2026-11-12','2026-11-13'],'2026-11-15'),0);
  assert.equal(C.streak(['2026-11-14','2026-11-14','2026-11-15'],'2026-11-15'),2);
});
test('calendar arithmetic crosses DST and year boundaries', () => {
  assert.equal(C.shiftDay('2026-01-01',-1),'2025-12-31');
  assert.equal(C.shiftDay('2026-03-29',-1),'2026-03-28');
  assert.equal(C.shiftDay('2026-10-25',1),'2026-10-26');
});
test('historical record differs from active streak', () => {
  const logs = ['2026-10-01','2026-10-02','2026-10-03','2026-11-15'];
  assert.equal(C.bestStreak(logs),3);
  assert.equal(C.streak(logs,'2026-11-15'),1);
});
test('wait cannot finish before sixty full seconds and survives suspended timers', () => {
  const deadline = 160000;
  assert.equal(C.remainingSeconds(deadline,100000),60);
  assert.equal(C.remainingSeconds(deadline,159999),1);
  assert.equal(C.remainingSeconds(deadline,160000),0);
  assert.equal(C.remainingSeconds(deadline,190000),0);
});
test('empty accounts do not invent usage, streaks or completions', () => {
  const state = C.defaults();
  assert.deepEqual(state.usage,{});
  assert.equal(state.habits.reduce((n,h)=>n+h.logs.length,0),0);
  assert.equal(state.pauses.length,0);
});
test('backup normalization retains empty lists and deduplicates logs', () => {
  const state = C.normalize({...C.defaults(),habits:[],routines:[],goal:-10});
  assert.equal(state.habits.length,0); assert.equal(state.routines.length,0); assert.equal(state.goal,15);
  const restored = C.normalize({...C.defaults(),habits:[{id:'one',name:'Habit',logs:['2026-11-15','2026-11-15',12,'bad']}]});
  assert.deepEqual(restored.habits[0].logs,['2026-11-15']);
});
test('AI uses private request data and extracts real output text', async () => {
  let request;
  const result = await generateQuote('test-key',{habit:'Leer',reason:'Aprender',tone:'duro',streak:2},async(url,opts)=>{
    request = {url,...opts};
    return {ok:true,json:async()=>({output:[{type:'message',content:[{type:'output_text',text:'Un paso ahora. Tú decides.'}]}]})};
  });
  const body = JSON.parse(request.body);
  assert.equal(body.store,false); assert.equal(JSON.parse(body.input).habit,'Leer');
  assert.equal(result.source,'ai'); assert.equal(result.text,'Un paso ahora. Tú decides.');
  assert.match(request.url,/^https:\/\/api\.openai\.com\/v1\/responses$/);
});
test('missing key, invalid key and empty AI responses never masquerade as generated phrases', async () => {
  await assert.rejects(generateQuote('',{}),/clave/);
  await assert.rejects(generateQuote('x',{},async()=>({ok:false,status:401})),/válida/);
  await assert.rejects(generateQuote('x',{},async()=>({ok:true,json:async()=>({output:[]})})),/devuelto/);
});

test('custom quitting goals survive backup and have varied, personal completion messages',()=>{
  const habit={id:'custom',name:'Un día sin morderme las uñas',category:'quit',kind:'quit',why:'Cuidar mis manos.',logs:[C.day()]};
  const restored=C.normalize({...C.defaults(),habits:[habit]}).habits[0];
  assert.equal(C.habitKind(restored),'quit');
  assert.equal(C.habitKind(C.defaults().habits[0]),'quit');
  for (const tone of ['amable','directo','duro']) {
    const phrases=Array.from({length:4},(_,i)=>C.completionQuote(restored,tone,i));
    assert.equal(new Set(phrases).size,4);
    for (const phrase of phrases) {assert.ok(phrase.includes(habit.name));assert.ok(phrase.includes(habit.why));}
  }
});

test('AI celebrates an already completed goal and carries its intention',async()=>{
  let body;
  await generateQuote('fake',{habit:'Leer',kind:'build',context:'completion'},async(url,opts)=>{
    body=JSON.parse(opts.body);
    return {ok:true,json:async()=>({output:[{content:[{type:'output_text',text:'Hoy has leído. Sigue construyendo.'}]}]})};
  });
  assert.match(body.instructions,/YA HA CUMPLIDO/);
  assert.equal(JSON.parse(body.input).kind,'build');
});
