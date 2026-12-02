const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:1100}});
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-11-16T10:00:00')});
    await page.goto(pathToFileURL(path.resolve('web/index.html')).href);
    assert.match(await page.locator('.social-donut').getAttribute('aria-label'),/desconocido/);
    await page.getByRole('button',{name:'Registrar tiempo de uso'}).click();
    await page.getByLabel('Instagram · minutos',{exact:true}).fill('60');
    await page.getByLabel('TikTok · minutos',{exact:true}).fill('30');
    await page.getByLabel('YouTube · minutos',{exact:true}).fill('30');
    await page.getByLabel('Pantalla total del móvil · minutos').fill('90');
    await page.getByRole('button',{name:'Guardar mi tiempo'}).click();
    assert.equal(await page.locator('#usage-form').count(),1);
    await page.getByLabel('Pantalla total del móvil · minutos').fill('240');
    await page.getByRole('button',{name:'Guardar mi tiempo'}).click();
    assert.match(await page.locator('.social-donut').getAttribute('aria-label'),/50%/);
    assert.match(await page.locator('.social-legend').innerText(),/4 h 0 min/);
    await page.locator('#sidebar [data-view="focus"]').click();
    await page.getByRole('button',{name:'Empezar mi sesión'}).click();
    await page.clock.fastForward(10*60000);
    await page.getByRole('button',{name:'Terminar sesión',exact:true}).click();
    assert.equal(await page.locator('[data-focus-today]').getAttribute('data-seconds'),'600');
    await page.getByRole('button',{name:'Empezar mi sesión'}).click();
    await page.clock.fastForward(5*60000);
    await page.reload();
    assert.equal(await page.locator('[data-focus-today]').getAttribute('data-seconds'),'900');
    await page.clock.fastForward(30*60000);
    await page.clock.runFor(300);
    assert.equal(await page.locator('[data-focus-today]').getAttribute('data-seconds'),'2100');
    await page.clock.fastForward(5000);
    await page.screenshot({path:'test-results/insights-desktop.png',fullPage:true});
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.screenshot({path:'test-results/insights-mobile.png',fullPage:true});
    // Simulate native readings, including social apps that have never been selected for blocking.
    const android=await browser.newPage({viewport:{width:390,height:844}});
    android.on('pageerror',e=>errors.push(e.message));
    await android.addInitScript(()=>{
      window.permission=true;
      const d=new Date(), day=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      window.Android={getState:()=>null,saveState:()=>{},configure:()=>{},getPauses:()=>'[]',listApps:()=>' {"apps":[{"id":"instagram","name":"Instagram"}]}',status:()=>JSON.stringify({platform:'android',usagePermission:permission,accessibility:false,hasKey:false}),getUsage:()=>JSON.stringify({[day]:{deviceTotal:200,socialTotal:50,instagram:0,youtube:20,'com.example.editor':90,socialApps:{youtube:20,'com.reddit.frontpage':30},socialLabels:{'com.reddit.frontpage':'Reddit'}}})};
    });
    await android.goto(pathToFileURL(path.resolve('web/index.html')).href);
    await android.waitForFunction(()=>document.querySelector('.social-donut').textContent.includes('25%'));
    assert.equal(await android.getByText('Reddit',{exact:true}).count(),1);
    assert.match(await android.locator('.metric-value').first().innerText(),/50/);
    await android.evaluate(async()=>{permission=false;await onNativeResume();});
    assert.match(await android.locator('.social-donut').getAttribute('aria-label'),/desconocido/);
    // Starting focus without accessibility must show disclosure before opening settings.
    await android.evaluate(async()=>{permission=true;await onNativeResume();window.openedPermissions=[];Android.openPermission=p=>openedPermissions.push(p);});
    await android.locator('#mobile-nav [data-view="focus"]').click();
    await android.getByRole('button',{name:'Empezar mi sesión'}).click();
    await android.getByRole('button',{name:'Ir a los permisos'}).waitFor();
    assert.deepEqual(await android.evaluate(()=>openedPermissions),[]);
    await android.getByRole('button',{name:'Ahora no',exact:true}).click();
    assert.deepEqual(await android.evaluate(()=>openedPermissions),[]);
    await android.getByRole('button',{name:'Empezar mi sesión'}).click();
    await android.getByRole('button',{name:'Ir a los permisos'}).click();
    assert.deepEqual(await android.evaluate(()=>openedPermissions),['accessibility']);
    assert.deepEqual(errors,[]);
    console.log('PASS: social donut/manual validation, native classification independent of protection, revoked permission, daily focus accumulation/cancellation/restart/expiry and mobile layout.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
