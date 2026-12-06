const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const adbPath = path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe');
const serial = 'emulator-5560';
const adb = (...args)=>execFileSync(adbPath,['-s',serial,...args],{encoding:'utf8',timeout:30000}).trim();
const sleep = ms=>new Promise(resolve=>setTimeout(resolve,ms));
let previousScreenTimeout;
let attachedBrowser;
function screenshot(name) { fs.writeFileSync('test-results/'+name,execFileSync(adbPath,['-s',serial,'exec-out','screencap','-p'],{timeout:10000,maxBuffer:12*1024*1024})); }
// UiAutomator's shell dump suppresses accessibility services. Read the test app's
// debug-only layout bounds and send real touch input without stopping its service.
function tap(bounds) { assert.equal(bounds.length,4); adb('shell','input','tap',String(Math.round((bounds[0]+bounds[2])/2)),String(Math.round((bounds[1]+bounds[3])/2))); }
function openYouTube() { adb('shell','monkey','-p','com.google.android.youtube','-c','android.intent.category.LAUNCHER','1'); }
(async()=>{
  assert.equal(adb('shell','getprop','sys.boot_completed'),'1','Emulator not ready');
  previousScreenTimeout=adb('shell','settings','get','system','screen_off_timeout');
  adb('shell','settings','put','system','screen_off_timeout','600000');
  adb('shell','input','keyevent','224'); adb('shell','wm','dismiss-keyguard');
  // Avoid YouTube's first-run notification dialog becoming the foreground app.
  // This fixture setup is confined to the disposable emulator above.
  adb('shell','pm','grant','com.google.android.youtube','android.permission.POST_NOTIFICATIONS');
  console.log(execFileSync(adbPath,['-s',serial,'install','-r',path.resolve('release/Pulso-Android-1.6.0-debug.apk')],{encoding:'utf8',timeout:120000}).trim());
  adb('shell','pm','clear','app.pulso.habits');
  adb('shell','am','start','-n','app.pulso.habits/.MainActivity');
  await sleep(2500);
  adb('shell','appops','set','app.pulso.habits','GET_USAGE_STATS','allow');
  adb('shell','appops','set','app.pulso.habits','SYSTEM_ALERT_WINDOW','allow');
  await sleep(2000);
  let browser;
  for (let attempt=0;attempt<15;attempt++) {
    const pid = adb('shell','pidof','app.pulso.habits'); assert.match(pid,/^\d+$/);
    adb('forward','tcp:9223','localabstract:webview_devtools_remote_'+pid);
    // Android WebView does not implement browser download/context management.
    try { browser = await chromium.connectOverCDP('http://127.0.0.1:9223',{timeout:3000,noDefaults:true}); attachedBrowser=browser; break; }
    catch(error) { if(attempt===14) throw error; await sleep(1000); }
  }
  const page = browser.contexts()[0].pages()[0]; await page.waitForSelector('h1');
  const status = await page.evaluate(()=>JSON.parse(Android.status()));
  assert.equal(status.platform,'android'); assert.equal(status.accessibility,true); assert.equal(status.usagePermission,true);
  await page.getByRole('button',{name:'Completar Un día sin fumar',exact:true}).click();
  await page.locator('.celebration').waitFor();
  assert.match(await page.locator('.celebration-quote').innerText(),/tabaco/);
  screenshot('android-celebration-1.2.png');
  await page.getByRole('button',{name:'Seguir con mi día'}).click();
  await page.getByRole('button',{name:'Nuevo hábito',exact:true}).click();
  await page.getByRole('button',{name:'Dejar un mal hábito o adicción'}).click();
  await page.getByLabel('¿Qué quieres dejar o reducir hoy?').fill('Un día sin morderme las uñas');
  await page.getByRole('button',{name:'Empezar mi cambio'}).click();
  const stored = await page.evaluate(()=>JSON.parse(Android.getState())); assert.equal(stored.habits[0].logs.length,1); assert.equal(stored.habits.at(-1).category,'quit');
  await page.reload(); assert.equal(await page.getByRole('button',{name:'Desmarcar Un día sin fumar',exact:true}).count(),1);
  await page.evaluate(()=>Android.saveKey('pulso-test-key-not-real'));
  assert.equal((await page.evaluate(()=>JSON.parse(Android.status()))).hasKey,true);
  await page.evaluate(()=>Android.saveKey(''));
  await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();
  await page.getByRole('button',{name:'Darme 60 segundos'}).click();
  assert.equal(await page.locator('#support-finish').isDisabled(),true);
  await page.reload();await page.getByRole('button',{name:'Necesito una pausa',exact:true}).click();
  assert.equal(await page.locator('#support-count').count(),1,'Support pause persisted in Android storage');
  await page.locator('#modal [data-action="close-modal"]').click();
  await page.getByRole('button',{name:'Mis retos',exact:true}).click();
  await page.getByRole('button',{name:'Nuevo reto',exact:true}).click();
  await page.getByLabel('¿Cuál es tu compromiso?').fill('Cena sin móvil');
  await page.getByLabel('¿Por qué te importa?').fill('Estar presente');
  await page.getByRole('button',{name:'Crear reto',exact:true}).click();
  await page.getByRole('button',{name:'He cumplido hoy',exact:true}).click();
  assert.equal((await page.evaluate(()=>JSON.parse(Android.getState()))).journey.challenges[0].logs.length,1);
  await page.locator('#mobile-nav button[data-view="focus"]').click();
  const catalog = await page.evaluate(()=>JSON.parse(Android.listApps()).apps);
  assert.ok(catalog.length > 3); assert.ok(!catalog.some(x=>['app.pulso.habits','com.android.settings','com.google.android.apps.nexuslauncher'].includes(x.packageName)));
  const extra = ['com.google.android.deskclock','com.android.deskclock','com.google.android.calendar','com.android.chrome'].map(pkg=>catalog.find(x=>x.packageName===pkg)).find(Boolean);
  assert.ok(extra,'A launchable app outside the initial three must be available');
  await page.locator('[data-action="custom-duration"]').click(); await page.getByLabel('Horas',{exact:true}).fill('2'); await page.getByLabel('Minutos',{exact:true}).fill('17'); await page.getByRole('button',{name:'Usar este tiempo'}).click();
  assert.equal(await page.locator('#focus-clock').innerText(),'02:17:00');
  await page.getByRole('button',{name:'Elegir aplicaciones'}).click(); await page.getByLabel('Buscar aplicaciones').fill(extra.name);
  await page.locator(`[data-pick-app="${extra.id}"]`).check(); await page.getByRole('button',{name:'Guardar selección'}).click();
  assert.equal((await page.evaluate(()=>JSON.parse(Android.getState()))).apps[extra.id],true);
  await page.getByRole('switch',{name:'Proteger YouTube',exact:true}).click();
  await page.locator('#mobile-nav button[data-view="home"]').click();
  screenshot('android-dashboard.png');
  await page.evaluate(()=>{ C.startFocus(state,137); save(); configure(); });
  await sleep(1500);
  openYouTube(); await sleep(2500);
  const diagnostics = ()=>{
    const output = adb('shell','dumpsys','activity','service','app.pulso.habits/.ProtectionService');
    const line = output.split(/\r?\n/).find(line=>line.trim().startsWith('{'));
    assert.ok(line,'No native service diagnostics: '+output); return JSON.parse(line.trim());
  };
  let ui = diagnostics();
  for(let attempt=0;!ui.overlay && attempt<12;attempt++){await sleep(750);ui=diagnostics();}
  screenshot('android-blocker.png');
  assert.equal(ui.overlay,true,JSON.stringify(ui)); assert.equal(ui.blocked,'com.google.android.youtube');
  const phraseIndex = ()=>{
    const xml=adb('shell','run-as','app.pulso.habits','cat','shared_prefs/pulso-phrases-v1.xml');
    const match=xml.match(/name="screen:directo:last" value="(\d+)"/);
    assert.ok(match,'Native phrase rotation was not persisted'); return Number(match[1]);
  };
  const firstPhrase=phraseIndex();
  screenshot('android-blocker.png');
  tap(ui.closeBounds); await sleep(1500);
  const afterClose = await diagnostics(); screenshot('android-after-close.png');
  assert.equal(afterClose.overlay,false,JSON.stringify({before:ui,after:afterClose}));
  await sleep(3000);
  assert.equal(diagnostics().overlay,false,'Closing must stay closed after delayed background window events');
  openYouTube(); await sleep(1500); ui = await diagnostics();
  assert.notEqual(phraseIndex(),firstPhrase,'Reopening must select a different local phrase');
  tap(ui.enterBounds); await sleep(500);
  ui = await diagnostics(); assert.match(ui.enterText,/Espera un momento/);
  assert.equal(ui.enterEnabled,false,'Access must remain disabled while waiting');
  screenshot('android-countdown.png');
  console.log('PASS: Android boot, native persistence, encrypted key, actual app interception, close returns home. Waiting for the real 60-second gate.');
  await sleep(30000);
  ui = await diagnostics(); assert.equal(ui.enterEnabled,false); assert.ok(ui.remaining > 0);
  console.log('PASS: native gate still blocks access midway through the minute.');
  await sleep(30000);
  ui = await diagnostics(); assert.match(ui.enterText,/Entrar durante 5 minutos/); assert.equal(ui.enterEnabled,true); assert.equal(ui.remaining,0);
  tap(ui.enterBounds); await sleep(1200);
  assert.equal((await diagnostics()).overlay,false);
  adb('shell','am','start','-n','app.pulso.habits/.MainActivity'); await sleep(1000);
  const pauses = await page.evaluate(()=>JSON.parse(Android.getPauses()));
  assert.ok(pauses.some(p=>p.result==='avoided')); assert.ok(pauses.some(p=>p.result==='entered'));
  assert.equal((await page.evaluate(()=>JSON.parse(Android.getState()))).focusMinutes,137);
  adb('shell','monkey','-p',extra.packageName,'-c','android.intent.category.LAUNCHER','1'); await sleep(2000);
  ui = diagnostics(); assert.equal(ui.overlay,true); assert.equal(ui.blocked,extra.packageName);
  screenshot('android-custom-app-1.1.png'); tap(ui.closeBounds); await sleep(1500); assert.equal(diagnostics().overlay,false);
  adb('shell','am','start','-n','app.pulso.habits/.MainActivity'); await sleep(1000);
  await page.locator('#mobile-nav button[data-view="focus"]').click();
  await page.getByRole('switch',{name:'Proteger '+extra.name,exact:true}).click();
  adb('shell','monkey','-p',extra.packageName,'-c','android.intent.category.LAUNCHER','1'); await sleep(1500); assert.equal(diagnostics().overlay,false);
  adb('shell','am','start','-n','app.pulso.habits/.MainActivity'); await sleep(1000);
  await page.locator('#mobile-nav button[data-view="focus"]').click();
  await page.getByRole('switch',{name:'Proteger YouTube',exact:true}).click();
  const usage = await page.evaluate(()=>JSON.parse(Android.getUsage()));
  const current = usage[await page.evaluate(()=>PulsoCore.day())];
  assert.ok(current.deviceTotal > 0);
  assert.ok(current.socialTotal >= 0 && current.socialTotal <= current.deviceTotal);
  assert.ok(current.socialApps.youtube > 0,'YouTube usage must remain social after unselecting protection');
  await page.evaluate(()=>onNativeResume());
  await page.locator('#mobile-nav button[data-view="home"]').click();
  assert.match(await page.locator('.social-donut').getAttribute('aria-label'),/Uso social/);
  screenshot('android-insights-1.3.png');
  adb('shell','input','keyevent','223'); await sleep(2500);
  const sleepingQueries=diagnostics().queries;
  await sleep(4000);
  assert.equal(diagnostics().queries,sleepingQueries,'No usage queries while screen is off');
  adb('shell','input','keyevent','224'); adb('shell','wm','dismiss-keyguard'); await sleep(2500);
  assert.ok(diagnostics().queries>sleepingQueries,'Polling resumes after wake');
  await page.evaluate(()=>{ C.endFocus(state); save(); configure(); }); await sleep(2500);
  assert.equal(await page.evaluate(()=>JSON.parse(Android.diagnostics()).queries),undefined,'Service stops after ending focus');
  const runtime = adb('logcat' ,'-d','-s','AndroidRuntime:E');
  assert.ok(!runtime.includes('FATAL EXCEPTION'),'Android crashed: '+runtime);
  await browser.close();
  console.log('PASS: native minute, support/challenge persistence, real social usage, installed-app selection/blocking, screen-off query suspension, wake/resume, service stop, no Android crashes.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{
  if(attachedBrowser)await attachedBrowser.close().catch(()=>{});
  if(previousScreenTimeout !== undefined) {
    if(previousScreenTimeout==='null')adb('shell','settings','delete','system','screen_off_timeout');
    else adb('shell','settings','put','system','screen_off_timeout',previousScreenTimeout);
    adb('shell','am','force-stop','app.pulso.habits');
  }
});
