const { _electron: electron } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async()=>{
  const app = await electron.launch({executablePath:path.resolve('release/win-unpacked/Pulso.exe'),env:{...process.env,PULSO_TEST_MODE:'1'},timeout:30000});
  try {
    const page = await app.firstWindow(); await page.waitForSelector('h1');
    assert.equal(await page.evaluate(()=>typeof window.require),'undefined');
    const status = await page.evaluate(()=>desktop.status()); assert.equal(status.platform,'windows'); assert.equal(status.hasKey,false);
    await page.getByRole('button',{name:'Completar Un día sin fumar',exact:true}).click();
    await page.locator('.celebration').waitFor();
    assert.match(await page.locator('.celebration-quote').innerText(),/tabaco/);
    await page.getByRole('button',{name:'Seguir con mi día'}).click();
    await page.getByRole('button',{name:'Nuevo hábito',exact:true}).click();
    await page.getByRole('button',{name:'Dejar un mal hábito o adicción'}).click();
    await page.getByLabel('¿Qué quieres dejar o reducir hoy?').fill('Un día sin compras impulsivas');
    await page.getByRole('button',{name:'Empezar mi cambio'}).click();
    await page.reload();
    assert.equal(await page.getByRole('button',{name:'Completar Un día sin compras impulsivas',exact:true}).count(),1);
    const catalog = await page.evaluate(()=>desktop.listApps()); assert.ok(!catalog.error,catalog.error); assert.ok(catalog.apps.length > 3,'Expected real installed programs');
    await page.locator('#sidebar [data-view="focus"]').click(); await page.getByRole('button',{name:'Elegir aplicaciones'}).click();
    const choice = catalog.apps[0]; await page.getByLabel('Buscar aplicaciones').fill(choice.name);
    await page.locator(`[data-pick-app="${choice.id}"]`).check(); await page.getByRole('button',{name:'Guardar selección'}).click();
    assert.equal(await page.locator(`[data-action="toggle-app"][data-id="${choice.id}"]`).getAttribute('aria-checked'),'true');
    await page.locator(`[data-action="test-gate"][data-id="${choice.id}"]`).click(); await page.getByRole('button',{name:'Quiero entrar · esperar 1 minuto'}).click();
    assert.equal(await page.locator('#enter-gate').isDisabled(),true); await page.getByRole('button',{name:'Cerrar y volver a lo mío'}).click();
    const deadline = await page.evaluate(()=>desktop.beginGate('instagram'));
    assert.ok(deadline>Date.now()+58000);
    const before = await page.evaluate(()=>desktop.openApp('instagram')); assert.match(before.error,/Espera/);
    await page.evaluate(()=>desktop.cancelGate());
    const cancelled = await page.evaluate(()=>desktop.openApp('instagram')); assert.match(cancelled.error,/Espera/);
    await page.evaluate(()=>desktop.saveKey('pulso-test-key-not-real'));
    assert.equal((await page.evaluate(()=>desktop.status())).hasKey,true);
    await page.evaluate(()=>desktop.saveKey(''));
    assert.equal((await page.evaluate(()=>desktop.status())).hasKey,false);
    await page.screenshot({path:'test-results/windows-app.png'});
    console.log('PASS: packaged Windows app boots; isolated renderer, encrypted key persistence, early/cancelled bypass rejected.');
  } finally { await app.close(); }
})().catch(error=>{console.error(error);process.exit(1);});
