const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../web/core.js'),J=require('../web/journey.js');
test('upgrading and restoring keeps old habits and new tools; malformed data is discarded',()=>{
  const s=C.defaults();J.ensure(s);assert.equal(s.habits.length,3);assert.deepEqual(s.journey.challenges,[]);
  s.journey.challenges=[{id:'one',name:'Leer',why:'Aprender',start:'2026-01-01',days:7,logs:['2026-01-01','2026-01-01','2026-01-09','invalid']},{id:'bad',name:'bad',days:9,start:'2026-01-01'}];
  const restored=C.normalize(JSON.parse(JSON.stringify(s)));J.ensure(restored);
  assert.equal(restored.journey.challenges.length,1);assert.deepEqual(restored.journey.challenges[0].logs,['2026-01-01']);
  restored.journey={challenges:'invalid',allocations:[null,{minutes:-1}],active:{deadline:Infinity}};J.ensure(restored);assert.deepEqual(restored.journey.allocations,[]);assert.equal(restored.journey.active,null);
});
test('challenges retain previous progress after missed days, reject out-of-period marks and allow undo',()=>{
  const item={start:'2026-01-01',days:7,logs:['2026-01-01']};
  assert.ok(J.toggleChallenge(item,'2026-01-04'));assert.equal(item.logs.length,2);
  assert.ok(J.toggleChallenge(item,'2026-01-04'));assert.equal(item.logs.length,1);
  assert.equal(J.toggleChallenge(item,'2026-01-08'),false);assert.equal(J.toggleChallenge(item,'2025-12-31'),false);
  assert.equal(J.challengeStatus(item,'2026-01-10').completed,1);
});
test('time allocation only consumes actual focus once, including sessions across midnight',()=>{
  const s=C.defaults();J.ensure(s);const now=new Date('2026-01-02T00:10:00').getTime();
  C.startFocus(s,30,now-20*60000);
  assert.equal(J.available(s,'2026-01-02',now).earned,10);
  assert.equal(J.allocate(s,'Leer',11,now),false);assert.equal(J.allocate(s,'Leer',5,now),true);
  assert.equal(J.allocate(s,'Estudiar',6,now),false);assert.equal(J.allocate(s,'Estudiar',5,now),true);
  assert.equal(J.allocate(s,'Leer',1,now),false);assert.equal(J.available(s,'2026-01-01',now).remaining,10);
  assert.equal(C.focusMilliseconds(s.focusSessions,'2026-01-02',now),600000);
});
test('weekly summaries distinguish unrecorded days from measured zero and count actual elapsed focus',()=>{
  const s=C.defaults();s.habits[0].logs=['2026-01-01','2026-01-02'];s.usage={'2026-01-01':{source:'manual',instagram:0},'2026-01-02':{source:'android',socialTotal:25},'2026-01-03':{instagram:90}};
  const now=new Date('2026-01-07T10:00:00').getTime();C.startFocus(s,25,now-10*60000);
  const w=J.week(s,'2026-01-07',now);assert.equal(w.habits,2);assert.equal(w.social,25);assert.equal(w.socialDays.length,2);assert.equal(w.focus,10);assert.equal(w.activeDays,2);
});
