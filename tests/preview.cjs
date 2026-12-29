const {chromium}=require('playwright');
const path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:+process.argv[2]||800,height:+process.argv[3]||360},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 p.on('pageerror',err=>console.error(err));p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())});
 const shot=async label=>{await p.waitForTimeout(100); await p.screenshot({path:'/tmp/'+label+'.png'})};
 const tap=async n=>p.locator('[data-do="'+n+'"]').first().tap({timeout:1500});
 try{
 await p.goto('file://'+path.resolve('assets/index.html'));await p.evaluate(()=>document.fonts.ready);await shot('home');
 await tap('new');await shot('setup');await tap('deal');await shot('start');
 await tap('hint');await shot('hint');await tap('close');await tap('guide');await shot('guide');await tap('close');
 await p.evaluate(()=>{while(g.discards<38&&!g.end){
   if(!Game.waiting(g))Game.step(g);else if(g.phase==='call')Game.resolve(g,0);else Game.discard(g,g.players[0].hand.length-1)
 };clearTimeout(timer);render();clearTimeout(timer)});await shot('game');
 await p.evaluate(()=>{while(!g.end&&!(g.offer&&Game.waiting(g))){
   if(!Game.waiting(g))Game.step(g);else if(g.phase==='call')Game.resolve(g,0);else Game.discard(g,g.players[0].hand.length-1)
 };render();clearTimeout(timer)});await shot('calls');
 await p.evaluate(()=>{while(!g.end){
   if(!Game.waiting(g))Game.step(g);else if(g.phase==='call')Game.resolve(g,0);else Game.discard(g,g.players[0].hand.length-1)
 };advance()});await shot('end');
 }finally{await b.close()}
})();
