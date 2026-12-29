const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:690,height:360},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 let errors=[];p.on('pageerror',err=>{errors.push(err);console.error(err)});
 const shot=async label=>{await p.waitForTimeout(100); await p.screenshot({path:'/tmp/'+label+'.png'})};
 const tap=async n=>p.locator('[data-do="'+n+'"]').first().tap({timeout:2500});
 try{
 await p.goto('file://'+path.resolve(process.argv[2]||'assets/index.html'));await p.evaluate(()=>document.fonts.ready);
 console.time('81 entries');await tap('guide');assert.equal(await p.locator('.example').count(),81);console.timeEnd('81 entries');
 await shot('g11');
 await p.locator('#search').fill('#20');assert.equal(await p.locator('.example:visible').count(),1);
 await p.locator('.example:visible summary').tap({timeout:1800});await shot('knit11');
 await tap('readClassic'); await tap('tab6'); assert.match(await p.locator('.pages').innerText(),/Moon from/);await tap('close');
 await tap('new');await tap('set-mode-0');await tap('set-minimum-3');await tap('set-mode-1');
 assert.equal(await p.evaluate(()=>config.minimum),8);
 await tap('deal');
 await p.evaluate(()=>{g.players[0].hand=[1,1,2,2,3,3,4,4,5,5,6,6,7,30];g.drawn=30;g.score=null;render()});
 await tap('hint');await shot('hint11');assert.match(await p.locator('.advice').innerText(),/Seven Shifted Pairs/);
 await tap('compare');assert.equal(await p.locator('.needRow .piece').count(),1);
 await tap('close');await tap('study6');await shot('shift11'); await tap('close');await tap('follow');
 assert(!await p.evaluate(()=>g.players[0].hand.includes(30)));
 await p.reload();await tap('resume');assert.equal(await p.evaluate(()=>g.config.mode),'mcr');
 await tap('pause');await tap('home');await tap('new');await tap('set-mode-0');assert.equal(await p.evaluate(()=>config.minimum),3);
 const protectedSave=await p.evaluate(()=>localStorage.getItem(GKEY));
 await tap('deal');await p.locator('#overlay header [data-do=close]').tap();
 assert.equal(await p.evaluate(()=>modal),'setup');
 assert.equal(await p.evaluate(()=>localStorage.getItem(GKEY)),protectedSave);
 await tap('deal');await tap('confirmDeal');assert.equal(await p.evaluate(()=>g.config.mode),'classic');await tap('hint');await tap('close');await tap('history');await tap('unseen');
 assert.equal(await p.locator('.stock b').count(),34);await shot('inventory');await tap('close');await tap('close');
 assert.equal(errors.length,0);console.log('Guide, worked score, both modes, saved preferences, resume and special hint checked.');
 }finally{await b.close()}
})();
