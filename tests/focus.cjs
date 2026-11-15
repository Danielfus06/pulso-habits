const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:1000}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install();
    await page.addInitScript(()=>{
      window.desktop={status:async()=>({platform:'windows',hasKey:false}),listApps:async()=>({apps:[{id:'win:alpha',name:'Mi editor'},{id:'win:beta',name:'Juego favorito'},{id:'win:gamma',name:'Música'},{id:'win:long',name:'Una aplicación con un nombre muy largo para comprobar su presentación'}]}),beginGate:async()=>Date.now()+60000,cancelGate:async()=>{}};
    });
    await page.goto(pathToFileURL(path.resolve('web/index.html')).href);
    await page.locator('#sidebar [data-view="focus"]').click();
    await page.locator('[data-action="custom-duration"]').click();
    await page.getByLabel('Horas',{exact:true}).fill('0');await page.getByLabel('Minutos',{exact:true}).fill('0');
    await page.getByRole('button',{name:'Usar este tiempo'}).click();assert.match(await page.locator('#duration-error').innerText(),/1 minuto/);
    await page.getByLabel('Horas',{exact:true}).fill('2');await page.getByLabel('Minutos',{exact:true}).fill('17');
    await page.getByRole('button',{name:'Usar este tiempo'}).click();assert.equal(await page.locator('#focus-clock').innerText(),'02:17:00');
    await page.reload();await page.locator('#sidebar [data-view="focus"]').click();assert.equal(await page.locator('#focus-clock').innerText(),'02:17:00');
    await page.getByRole('button',{name:'50 min',exact:true}).click();assert.equal(await page.locator('#focus-clock').innerText(),'50:00');
    await page.locator('[data-action="custom-duration"]').click();assert.equal(await page.getByLabel('Minutos',{exact:true}).inputValue(),'17');await page.getByRole('button',{name:'Usar este tiempo'}).click();
    await page.getByRole('button',{name:'Empezar mi sesión'}).click();assert.equal(await page.locator('[data-action="custom-duration"]').isDisabled(),true);
    await page.clock.fastForward(137*60000+1000);await page.clock.runFor(300);assert.equal(await page.getByRole('button',{name:'Empezar mi sesión'}).count(),1);
    await page.getByRole('button',{name:'Elegir aplicaciones'}).click();await page.getByLabel('Buscar aplicaciones').fill('musica');
    await page.getByRole('checkbox',{name:'Seleccionar Música',exact:true}).check();
    await page.getByLabel('Buscar aplicaciones').fill('Juego');await page.getByRole('checkbox',{name:'Seleccionar Juego favorito',exact:true}).check();
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();assert.equal(await page.getByRole('switch',{name:'Proteger Música',exact:true}).count(),0);
    await page.getByRole('button',{name:'Elegir aplicaciones'}).click();await page.getByLabel('Buscar aplicaciones').fill('musica');await page.getByRole('checkbox',{name:'Seleccionar Música',exact:true}).check();
    await page.getByLabel('Buscar aplicaciones').fill('Juego');await page.getByRole('checkbox',{name:'Seleccionar Juego favorito',exact:true}).check();await page.getByRole('button',{name:'Guardar selección'}).click();
    assert.equal(await page.getByRole('switch',{name:'Proteger Música',exact:true}).getAttribute('aria-checked'),'true');
    await page.reload();await page.locator('#sidebar [data-view="focus"]').click();assert.equal(await page.getByRole('switch',{name:'Proteger Juego favorito',exact:true}).getAttribute('aria-checked'),'true');
    await page.screenshot({path:'test-results/focus-1.1-desktop.png',fullPage:true});
    await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.getByRole('button',{name:'Elegir aplicaciones'}).click();await page.getByLabel('Buscar aplicaciones').fill('');
    await page.screenshot({path:'test-results/app-picker-1.1-mobile.png'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.getByLabel('Buscar aplicaciones').fill('zzzzmissing');assert.equal(await page.getByText('No hay aplicaciones que coincidan con tu búsqueda.').count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS: custom duration validation, persistence, presets, expiry; app search, selection, cancellation, persistence and mobile layout.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
