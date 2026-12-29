// Browser checks of visual signals and audio policy. Physical Android
// lifecycle behavior still needs to be checked on a device.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']});
  const p=await b.newPage({viewport:{width:640,height:360},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  const tap=id=>p.locator('[data-do="'+id+'"]:visible').first().tap();
  try{
    await p.addInitScript(()=>{
      const AudioImpl=window.Audio;
      window.Audio=function(src){
        const el=new AudioImpl(src);
        if(src.endsWith('.ogg'))window.track=el;
        return el;
      };
      window.simulateBackground=hidden=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
        document.dispatchEvent(new Event('visibilitychange'));
      };
    });
    await p.goto('file://'+path.resolve(process.argv[2]||'assets/index.html'));
    await tap('settings');await tap('set-sound-0');await tap('set-music-1');await tap('close');
    await tap('new');await tap('deal');
    await p.waitForFunction(()=>window.track?.currentTime>0);
    assert(await p.evaluate(()=>track.loop&&!pref.sound&&pref.music&&!track.paused));
    await p.evaluate(()=>simulateBackground(true));
    assert(await p.evaluate(()=>track.paused));
    await p.evaluate(()=>simulateBackground(false));
    await p.waitForFunction(()=>!track.paused);
    const looks=await p.evaluate(()=>[0,1,2,3].map(round=>{
      g.round=round;render();
      const art=document.querySelector('.jt-scene');
      return getComputedStyle(art,'::before').filter;
    }));
    assert.equal(new Set(looks).size,4);
    await tap('pause');await tap('set-music-0');assert(await p.evaluate(()=>track.paused));
    await tap('close');
    // Build a result fixture directly from the scored Seven Shifted Pairs example.
    // Avoid settlement and keep the regular game untouched in storage.
    await p.evaluate(()=>{
      const {tiles,ms,ctx}=Rules.sample(McrCatalog[5]);
      const score=Rules.score(tiles,ms,ctx);
      g.round=0;g.phase='end';g.end={winner:0,from:-1,final:true,delta:[0,0,0,0],winTile:ctx.winTile,score};
      pref.motion=true;openModal('result');
    });
    assert.equal(await p.locator('.rare .spark').count(),1);
    await p.evaluate(()=>{pref.motion=false;render()});
    assert.equal(await p.locator('.rare .spark').count(),0);
    assert.equal(await p.locator('.rare .breakdown').count(),1);
    assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.piece')).animationName),'none');
    assert.deepEqual(errors,[]);
    console.log('Four wind treatments, rare-win feedback, motion switch, audio decode, mute and simulated visibility changes passed.');
  }finally{await b.close()}
})();
