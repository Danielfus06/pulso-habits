const {test}=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const C=require('../web/core.js');
const library=require('../web/phrases.json');

test('one shared collection: 276 unique phrases, all categories and tones',()=>{
  execFileSync(process.execPath,['scripts/phrase-library.cjs','--check']);
  const all=Object.values(library).flatMap(group=>Object.values(group).flat());
  assert.equal(all.length,276); assert.equal(new Set(all).size,276);
  for(const category of ['screen','smoke','alcohol','quit','build']) {
    for(const tone of ['amable','directo','duro']) {
      assert.equal(library[category][tone].length,16);
      assert.equal(C.localQuote(category,tone,15),library[category][tone][15]);
    }
  }
});

test('cycles exhaust every phrase before repetition, including after reload and at cycle boundaries',()=>{
  const values=new Map();const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  const list=library.screen.duro;
  let picker=C.createQuotePicker(storage), previous;
  for(let cycle=0;cycle<4;cycle++) {
    const seen=new Set();
    for(let i=0;i<list.length;i++) {
      if(i===7)picker=C.createQuotePicker(storage);
      const phrase=picker('screen:duro',list);assert.notEqual(phrase,previous);assert.ok(!seen.has(phrase));seen.add(phrase);previous=phrase;
    }
    assert.equal(seen.size,list.length);
  }
});

test('previews do not consume rotation; corrupted/unavailable storage still allows every phrase',()=>{
  for(const storage of [{getItem:()=>'{broken',setItem:()=>{}},{getItem:()=>{throw Error('disabled')},setItem:()=>{throw Error('full')}}]) {
    const pick=C.createQuotePicker(storage),list=library.smoke.amable;
    const seen=new Set();
    for(let i=0;i<list.length;i++){assert.equal(pick('smoke',list,0),list[0]);seen.add(pick('smoke',list));}
    assert.equal(seen.size,list.length);
  }
  assert.equal(C.localQuote('__proto__','bad',-1),library.build.directo.at(-1));
});

test('completion endings rotate without losing the completed goal and personal reason',()=>{
  const habit={category:'quit',kind:'quit',name:'Reducir compras impulsivas',why:'Ahorrar para estudiar'};
  for(const tone of ['amable','directo','duro']) {
    const seen=new Set(Array.from({length:12},()=>C.completionQuote(habit,tone)));
    assert.equal(seen.size,12);
    for(const text of seen){assert.ok(text.includes(habit.name));assert.ok(text.includes(habit.why));}
  }
});
