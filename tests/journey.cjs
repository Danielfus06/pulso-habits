const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:390,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-12-06T10:00:00')});
    await page.goto(pathToFileURL(path.resolve('web/index.html')).href);
    await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();
    await page.getByLabel('¿Con qué quieres ayuda?').selectOption('smoke');
    assert.match(await page.getByLabel('Recuerda por qué te importa').inputValue(),/Respirar/);
    await page.getByLabel('¿Qué harás en su lugar?').fill('Pasear cinco minutos');
    await page.getByRole('button',{name:'Darme 60 segundos'}).click();
    assert.equal(await page.locator('#support-finish').isDisabled(),true);
    await page.clock.fastForward(59000);assert.equal(await page.locator('#support-finish').isDisabled(),true);
    await page.reload();await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();
    assert.match(await page.locator('#modal').innerText(),/Pasear cinco minutos/);
    await page.clock.fastForward(1000);assert.equal(await page.locator('#support-finish').isEnabled(),true);
    await page.locator('#support-finish').click();
    assert.equal(await page.evaluate(()=>state.journey.supportCount),1);
    assert.equal(await page.evaluate(()=>state.habits[0].logs.length),0);
    await page.getByRole('button',{name:'Mis retos',exact:true}).click();
    await page.getByRole('button',{name:'Nuevo reto',exact:true}).click();
    await page.getByLabel('¿Cuál es tu compromiso?').fill('Cenar sin móvil');
    await page.getByLabel('¿Por qué te importa?').fill('Estar presente');
    await page.getByLabel('Duración',{exact:true}).selectOption('14');
    await page.getByRole('button',{name:'Crear reto',exact:true}).click();
    await page.getByRole('button',{name:'He cumplido hoy',exact:true}).click();
    assert.match(await page.locator('.journey-challenges').innerText(),/1 de 14/);
    await page.reload();await page.getByRole('button',{name:'Mis retos',exact:true}).click();
    assert.equal(await page.getByRole('button',{name:'Desmarcar hoy'}).count(),1);
    fs.mkdirSync('test-results/journey',{recursive:true});await page.screenshot({path:'test-results/journey/challenges.png',fullPage:true});
    await page.evaluate(()=>{C.startFocus(state,25,Date.now()-10*60000);C.endFocus(state);save();progressTab='time';navigate('progress');});
    await page.getByLabel('¿Qué has hecho?').fill('Leer');await page.getByLabel('Minutos de hoy').fill('6');
    await page.getByRole('button',{name:'Confirmar tiempo dedicado'}).click();
    assert.equal(await page.getByLabel('Minutos de hoy').getAttribute('max'),'4');
    await page.reload();await page.getByRole('button',{name:'Tiempo recuperado',exact:true}).click();
    assert.match(await page.locator('#main').innerText(),/6 min/);
    await page.screenshot({path:'test-results/journey/time.png',fullPage:true});
    await page.getByRole('button',{name:'Deshacer',exact:true}).click();assert.equal(await page.getByLabel('Minutos de hoy').getAttribute('max'),'10');
    await page.getByRole('button',{name:'Mi semana',exact:true}).click();
    assert.match(await page.locator('#main').innerText(),/0 de 7 días con datos/);
    await page.screenshot({path:'test-results/journey/week.png',fullPage:true});
    for(const theme of ['light','dark'])for(const width of [320,390,768,1280]){
      await page.emulateMedia({colorScheme:theme});await page.setViewportSize({width,height:900});
      for(const tab of ['week','time']){await page.evaluate(t=>{progressTab=t;navigate('progress');},tab);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${theme} ${width} ${tab}`);}
      await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();
      assert.ok(await page.evaluate(()=>document.querySelector('#modal').scrollWidth<=document.querySelector('#modal').clientWidth+1));
      await page.locator('#modal [data-action="close-modal"]').click();
    }
    await page.setViewportSize({width:390,height:900});await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();
    await page.screenshot({path:'test-results/journey/support-dark.png',fullPage:true});
    await page.locator('#modal [data-action="close-modal"]').click();
    await page.evaluate(()=>{window.ticks=0;document.addEventListener('pulso:tick',()=>window.ticks++);schedulePulse();});
    await page.clock.runFor(10000);assert.equal(await page.evaluate(()=>window.ticks),0,'No idle per-second work');
    await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();await page.getByRole('button',{name:'Darme 60 segundos'}).click();
    await page.clock.runFor(10000);assert.equal(await page.evaluate(()=>window.ticks),10,'One refresh per second during countdown');
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
    await page.clock.runFor(60000);assert.equal(await page.evaluate(()=>window.ticks),10,'No UI timer work while hidden');
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
    assert.equal(await page.locator('#support-finish').isEnabled(),true,'Elapsed time catches up on return');
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Large text fits');
    await page.locator('#support-finish').click();
    await page.setViewportSize({width:320,height:900});
    await page.evaluate(()=>{state.journey.challenges[0].name='UnNombreLargo'.repeat(6);state.journey.challenges[0].why='Motivo'.repeat(25);habitTab='challenges';navigate('habits');});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Long challenge text at 200% must wrap: '+JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('#main *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.className).slice(0,12))));
    for(const tab of ['week','time']){await page.evaluate(t=>{progressTab=t;navigate('progress');},tab);const overflow=await page.evaluate(()=>[...document.querySelectorAll('#main *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName+':'+el.className).slice(0,12));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Large-text progress '+tab+JSON.stringify(overflow));}
    assert.deepEqual(errors,[]);
    console.log('PASS: support minute/reload, challenges/persistence, allocation/no double count/undo, weekly missing data, responsive light/dark, large text, idle/hidden timer suspension.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
