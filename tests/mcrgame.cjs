'use strict';
// Targeted table tests. Run with Node 20+ from the project directory.
const assert=require('node:assert/strict');
for(const f of ['mcr-core','mcr-catalog','rules','strategy','game'])require('../assets/'+f+'.js');
const config={mode:'mcr',minimum:8,length:16,difficulty:1};
const getCase=id=>Rules.sample(McrCatalog[id-1]);
function prep(g,i,id){
  const {tiles,ms,ctx}=getCase(id);
  const a=tiles.slice();a.splice(a.indexOf(ctx.winTile),1);
  Object.assign(g.players[i],{hand:a,melds:ms,flowers:ctx.flowers.slice()});
  return ctx.winTile;
}
// Verify the full East, South, West, North rotation and score continuity.
let g=Game.deal(config);
const dealers=[];
for(let j=0;j<16;j++){
  const starter=g.players[g.dealer].name;
  assert.equal(g.index,j);
  assert.equal(g.players[0].name,'You');
  assert.equal(Game.left(g),91-g.players.reduce((n,p)=>n+p.flowers.length,0));
  const {tiles,ms,ctx}=getCase(56);
  g.score=Rules.score(tiles,ms,ctx);g.drawn=ctx.winTile;Game.win(g);
  assert.equal(g.end.delta[g.dealer],3*(8+g.end.score.fan));
  assert.equal(g.end.final,j===15);
  assert.equal(g.players.reduce((n,p)=>n+p.points,0),0);
  dealers.push(starter);
  if(!g.end.final){
    const old=g;g=Game.deal(config,g);
    assert.equal(g.players[g.dealer].name,old.end.nextName);
    for(const p of g.players)assert.equal(p.points,old.players.find(q=>q.name===p.name).points);
  }
}
assert.deepEqual(dealers.join(' '),'You Lin Mei Bo Lin You Bo Mei Mei Bo Lin You Bo Mei You Lin');
// Fourth visible copy. A previous pass on that tile must not block a win.
g=Game.deal(config);
let t=prep(g,0,58);
g.turn=3;g.players[3].hand=[t];g.players[3].river=[t,t,t];g.players[0].passed=[t];
Game.discard(g,0);
assert(g.offer.choices[0].score.items.some(o=>o.id===58));
Game.resolve(g,0);
assert.deepEqual(g.end.delta,[24+g.end.score.fan,-8,-8,-8-g.end.score.fan]);
// No flower can meet the minimum. The qualifying total alone controls Win.
g=Game.deal(config);
g.score={qualifying:7,fan:9};assert(!Game.canWin(g));
g.config={...config,minimum:7};assert(Game.canWin(g));
// Only a direct kong replacement counts. Concealed kongs hide their faces.
for(const flowers of [[],[37],[36,37]]){
  g=Game.deal(config);
  const tile=prep(g,1,46),p=g.players[1],four=p.melds[0].tiles;
  p.melds=[];p.hand.push(...four);g.turn=1;g.wall=[9,14,tile,...flowers];
  Game.kong(g,Game.kongs(g).findIndex(k=>k.tile===four[0]));
  assert.equal(g.drawn,tile);
  assert.equal(g.score.items.some(o=>o.id===46),flowers.length===0);
  assert.equal(Game.context(g,0).publicSeen[four[0]],0);
  assert.equal(Game.context(g,1).seen[four[0]],4);
  assert.equal(g.log.findLast(e=>e.what==='declared a concealed kong').tile,null);
}
// Exhaustion on a flower without a replacement is a draw.
g=Game.deal(config);g.wall=[37];g.offer={from:3,tile:2,rob:false,choices:[],bot:null};
g.phase='call';Game.resolve(g);assert.equal(g.end.winner,-1);
console.log('Competition table: seats, transfers, minimum, public visibility, kongs and flowers passed.');
