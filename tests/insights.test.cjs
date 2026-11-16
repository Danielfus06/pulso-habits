const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../web/core.js');
const stamp=s=>new Date(s).getTime();
test('focus records only elapsed time, adds sessions, stops early and rejects duplicate starts',()=>{
  const state=C.defaults(), start=stamp('2026-11-16T10:00:00');
  assert.equal(C.startFocus(state,25,start),true);
  assert.equal(C.startFocus(state,25,start+1000),false);
  assert.equal(C.focusMilliseconds(state.focusSessions,'2026-11-16',start),0);
  C.endFocus(state,start+10*60000);
  C.startFocus(state,50,start+20*60000);
  assert.equal(C.focusMilliseconds(state.focusSessions,'2026-11-16',start+200*60000),60*60000);
  C.endFocus(state,start+200*60000);
  C.endFocus(state,start+201*60000);
  assert.equal(C.focusMilliseconds(state.focusSessions,'2026-11-16',start+202*60000),60*60000);
});
test('focus survives restart and splits at local midnight without double counting imported overlaps',()=>{
  const state=C.defaults(), start=stamp('2026-11-16T23:50:00');
  C.startFocus(state,30,start);
  const restored=C.normalize(JSON.parse(JSON.stringify(state)));
  restored.focusSessions.push({...restored.focusSessions[0],id:'duplicate'});
  assert.equal(C.focusMilliseconds(restored.focusSessions,'2026-11-16',start+60*60000),10*60000);
  assert.equal(C.focusMilliseconds(restored.focusSessions,'2026-11-17',start+60*60000),20*60000);
  assert.equal(C.normalize({version:1}).focusSessions.length,0);
});
test('screen breakdown distinguishes unknown totals, zero and independent social usage',()=>{
  assert.deepEqual(C.usageBreakdown({instagram:60,tiktok:30}),{social:90,device:null,other:null,percent:0});
  assert.deepEqual(C.usageBreakdown({socialTotal:90,deviceTotal:120,selectedEditor:200}),{social:90,device:120,other:30,percent:75});
  assert.equal(C.usageBreakdown({socialTotal:20,deviceTotal:0}).percent,0);
  assert.equal(C.usageBreakdown({socialTotal:200,deviceTotal:100}).percent,100);
  assert.equal(C.usageBreakdown({deviceTotal:NaN}).device,null);
});
