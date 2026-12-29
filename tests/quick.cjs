// Run node tests/quick.cjs for a small engine smoke test.
const assert=require('node:assert/strict');
for(const f of ['rules','strategy','game'])require('../assets/'+f+'.js');
for(let n=0;n<6;n++){
  let g=Game.deal({minimum:n,difficulty:n%3,length:1}),k=0;
  while(!g.end&&++k<240){
    let p=g.players[0];
    const tiles=g.wall.slice();
    for(const [i,pl] of g.players.entries()){
      tiles.push(...pl.hand,...pl.flowers,...pl.river,...pl.melds.flatMap(m=>m.tiles));
      assert.equal(pl.hand.length+pl.melds.length*3,13+Number(g.phase==='move'&&g.turn===i));
    }
    if(g.offer&&g.offer.rob)tiles.push(g.offer.tile);
    assert.deepEqual(tiles.sort((a,b)=>a-b),Array.from({length:144},(_,j)=>j<136?j>>2:j-102));
    if(!Game.waiting(g))Game.step(g);
    else if(g.phase==='call'){
      const c=g.offer.choices;
      if(c[0]&&c[0].type==='win')Game.resolve(g,0);
      else Game.resolve(g,c.indexOf(Strategy.claim(p.hand,p.melds,Game.context(g,0),c).choice));
    }else if(Game.canWin(g))Game.win(g);
    else if(Game.kongs(g).length)Game.kong(g,0);
    else Game.discard(g,p.hand.indexOf(Strategy.discard(p.hand,p.melds,Game.context(g,0)).tile));
    g=JSON.parse(JSON.stringify(g));
  }
  assert(g.end);
  assert(!g.end.score||g.end.score.fan>=n);
  assert.equal(g.players.reduce((s,p)=>s+p.points,0),2000);
  console.log(n+' minimum',g.end.score?.fan??'draw',g.discards+' discards');
}
