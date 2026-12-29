/* node tests/journey.cjs [path/to/assets/index.html]
   A fresh browser profile, a seeded legal shuffle, and the same input paths
   used on the phone. No tiles, scores or stored records are edited. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']});
  const p=await browser.newPage({viewport:{width:640,height:360},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.setDefaultTimeout(4000);
  const tap=id=>p.locator('[data-do="'+id+'"]:visible').first().tap();
  const saves=()=>p.evaluate(()=>[GKEY,TRAINKEY,LKEY].map(k=>JSON.parse(localStorage.getItem(k))));
  const active=()=>p.evaluate(()=>g);
  const seed=n=>p.evaluate(n=>{
    window.sequence=n;
    Math.random=()=>((window.sequence=(Math.imul(window.sequence,1664525)+1013904223)>>>0)/4294967296);
  },n);
  // Advance real CPU decisions without waiting between animations. The human
  // follows the app's hints through its normal confirm-and-save path.
  const finish=()=>p.evaluate(()=>{
    let steps=0;
    while(!g.end&&++steps<300){
      clearTimeout(timer);
      if(!Game.waiting(g)){Game.step(g);advance()}
      else tableAction(recommend().action,true);
    }
    if(!g.end)throw Error('Hand failed to finish');
    return [g.end.winner,g.review?.length||0];
  });
  try{
    await p.clock.setFixedTime(new Date('2026-12-29T12:00:00Z'));
    await p.goto('file://'+path.resolve(process.argv[2]||'assets/index.html'));
    await p.evaluate(()=>document.fonts.ready);
    await tap('new');await seed(1);await tap('deal');
    const [regular]=await saves(), resumeSeed=await p.evaluate(()=>window.sequence);
    assert.equal(regular.config.mode,'mcr');
    assert.equal(regular.players[0].hand.length,14);
    await tap('pause');await tap('home');

    // Keep an unfinished match while leaving and resuming a separate drill.
    await tap('practice');await p.locator('#lsFind').fill('46');
    await tap('lsGoal46');await tap('lsStart');
    const [stillRegular,practice]=await saves();
    assert.deepEqual(stillRegular,regular);
    assert.equal(practice.practice.id,46);
    assert.notEqual(practice.uid,regular.uid);
    await tap('pause');await tap('home');
    await p.reload();await tap('practice');await tap('resumePractice');
    assert.deepEqual(await active(),practice);
    await tap('hint');await tap('follow');await tap('win');
    const [held,drill,practiceRecord]=await saves();
    assert.deepEqual(held,regular);
    assert.equal(drill.end.winner,0);
    assert.deepEqual(practiceRecord.practice,{46:1});
    assert.deepEqual(practiceRecord.book,{});
    assert.equal(practiceRecord.mcr.hands+practiceRecord.classic.hands,0);
    await tap('home');

    // First puzzle answer survives reload and comparison with other tiles.
    await tap('daily');await tap('lsPick0');await tap('lsCheck');
    const afterPuzzle=await saves();
    assert.equal(Object.keys(afterPuzzle[2].daily).length,1);
    assert.deepEqual({...afterPuzzle[2],daily:{}},practiceRecord);
    await p.reload();await tap('daily');await tap('lsBest');await tap('lsMine');await tap('lsPick13');
    assert.equal(await p.locator('[data-do="lsCheck"]').count(),0);
    assert.deepEqual(await saves(),afterPuzzle);
    await tap('close');

    await tap('resume');
    assert.deepEqual(await active(),regular);
    await seed(resumeSeed);
    await tap('hint');await tap('follow');
    const [winner,decisions]=await finish();
    assert.equal(winner,0);
    assert(decisions>1);
    const original=await saves();
    assert.deepEqual(original[1],drill);
    assert.deepEqual(original[2].daily,afterPuzzle[2].daily);
    assert.deepEqual(original[2].practice,{46:1});
    assert.equal(original[2].mcr.hands,1);
    assert.equal(original[2].mcr.wins,1);
    assert.equal(original[2].mcr.net,original[0].end.delta[0]);
    assert.deepEqual(Object.keys(original[2].book).map(Number),[...new Set(original[0].end.score.items.map(x=>x.id))].sort((a,b)=>a-b));

    // Reopen the result after another reload. Play out a different first move
    // and make sure neither the score nor any of the three saves changes.
    await p.reload();await tap('resume');await tap('review');
    await tap('rvNext');await tap('rvTable');await tap('rvPrev');await tap('rvTable');
    await tap('rvTry');
    const fork=await active();
    assert(fork.branch&&!fork.review);
    assert.deepEqual(fork.wall,regular.wall);
    assert.deepEqual(fork.players,regular.players);
    const hand=fork.players[0].hand;
    const played=Number(original[0].review[0].action.replace('discard',''));
    const alt=hand.findIndex(t=>t!==hand[played]);
    assert(alt>=0&&Number.isInteger(played));
    await tap('pick'+alt);await tap('pick'+alt);
    assert.equal(await p.evaluate(()=>g.log.find(a=>!a.who&&a.what==='discarded').tile),hand[alt]);
    await finish();
    assert.deepEqual(await saves(),original);
    // Both the board and its overlaid result offer a return control.
    await p.locator('#overlay [data-do="restore"]').tap();
    await tap('close');
    assert.equal(await p.evaluate(()=>modal),'result');
    assert.deepEqual(await active(),original[0]);
    assert.deepEqual(await saves(),original);
    await tap('home');await tap('stats');await tap('lastHand');
    assert.equal(await p.evaluate(()=>modal),'review');
    assert.deepEqual(await saves(),original);
    assert.deepEqual(errors,[]);
    console.log('640×360 journey passed. Separate saves, drill win, daily retention, regular awards and isolated replay restored.');
  }finally{await browser.close()}
})();
