/* Visual review of all main destinations, reflow and theme variants. Synthetic data only. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  fs.mkdirSync('test-results/design',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({reducedMotion:'reduce'}), errors=[],results=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('web/index.html')).href);
    for(const theme of ['light','dark'])for(const width of [320,375,768,1280,1920]) {
      await page.emulateMedia({colorScheme:theme});await page.setViewportSize({width,height:900});
      for(const view of ['home','habits','focus','progress','settings']) {
        await page.evaluate(view=>navigate(view),view);
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
        assert.equal(overflow,false,`${theme} ${width} ${view}: horizontal overflow`);
        if([375,1280].includes(width))await page.screenshot({path:`test-results/design/${theme}-${width}-${view}.png`,fullPage:true});
        results.push({theme,width,view,overflow});
      }
    }
    await page.setViewportSize({width:375,height:900});
    await page.emulateMedia({colorScheme:'light'});
    await page.evaluate(()=>{navigate('home');document.documentElement.style.fontSize='200%'});
    for(const view of ['home','habits','focus','progress','settings']) {
      await page.evaluate(view=>navigate(view),view);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`large text ${view}`);
    }
    await page.screenshot({path:'test-results/design/large-text.png',fullPage:true});
    await page.evaluate(()=>{document.documentElement.style.fontSize='';navigate('home')});
    await page.getByRole('button',{name:'Nuevo hábito',exact:true}).click();
    await page.screenshot({path:'test-results/design/new-habit.png',fullPage:true});
    await page.keyboard.press('Escape');
    await page.evaluate(()=>showGate('instagram'));
    const phrase=await page.locator('.gate>p').first().textContent();
    await page.getByRole('button',{name:'Quiero entrar · esperar 1 minuto'}).click();
    assert.equal(await page.locator('.gate>p').first().textContent(),phrase,'phrase stays fixed during countdown');
    await page.screenshot({path:'test-results/design/pause.png',fullPage:true});
    await page.getByRole('button',{name:/Cerrar y volver/}).click();
    await page.getByRole('button',{name:'Completar Un día sin fumar',exact:true}).click();
    await page.screenshot({path:'test-results/design/achievement.png',fullPage:true});
    assert.deepEqual(errors,[]);
    fs.writeFileSync('test-results/design/review.json',JSON.stringify(results,null,2));
    console.log('PASS: 50 viewport/theme/view combinations, large text, new habit, stable pause phrase and celebration.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
