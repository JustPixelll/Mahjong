// Run node tests/coach.cjs. All seats except the one being tested expose
// public state only. Asking for an opponent's hand or a wall tile throws.
'use strict';
const assert=require('node:assert/strict');
for(const f of ['mcr-core','mcr-catalog','rules','strategy','game','coach'])require('../assets/'+f+'.js');

function table(hand,mode='mcr'){
  const g=Game.deal({mode,minimum:mode==='mcr'?8:3,difficulty:2,length:4});
  g.wall=new Proxy({length:84},{get(obj,k){assert.equal(k,'length');return obj[k]}});
  g.players[0].hand=hand;
  g.players[0].flowers=[];
  g.players.slice(1).forEach(p=>Object.defineProperty(p,'hand',{get(){throw Error('Hidden hand read')}}));
  return g;
}
function checkRoutes(g,style='balanced'){
  const routes=Coach.routes(g,0,style),ctx=Game.context(g,0),p=g.players[0];
  assert(routes.length>=2&&routes.length<=3);
  assert.equal(new Set(routes.map(x=>x.name)).size,routes.length);
  for(const x of routes){
    const hand=p.hand.slice();
    for(const t of x.keep){
      assert(hand.includes(t));
      hand.splice(hand.indexOf(t),1);
    }
    assert(hand.includes(x.tile));
    assert.equal(x.distance,x.missing.length);
    const visible=ctx.seen.slice();
    for(const t of x.missing)assert(++visible[t]<=4);
    const s=Rules.score(x.keep.concat(x.missing),p.melds,{...ctx,winTile:x.winTile,self:x.self});
    assert(s);
    assert.equal(s.qualifying??s.fan,x.score);
    assert(s.items.some(y=>x.id?x.id===y.id:x.name===y.name));
    assert(x.score>=ctx.minimum);
  }
  return routes;
}
const rack=[2,5,6,7,8,11,19,22,25,32,32,33,33,26];
let g=table(rack);
const safe=Coach.discard(g,0,'safe'),high=Coach.discard(g,0,'ambitious');
assert.notEqual(safe.tile,high.tile);
assert.equal(high.plan,'Big Three Dragons');
assert.equal(checkRoutes(g,'safe')[0].name,'Knitted Straight');
assert(checkRoutes(g,'ambitious').some(x=>x.name==='Big Three Dragons'));
assert.equal(Coach.profile(g,1).name,'Aggressive');
assert.equal(Coach.profile(g,2).name,'Defensive');
assert.equal(Coach.profile(g,3).name,'Ambitious');
g.config.master=true;
g.players[0].points=-80;
assert.equal(Coach.profile(g,0).name,'Ambitious');
g.players[0].points=80;
g.index=3;
assert.equal(Coach.profile(g,0).name,'Defensive');
g.players[1].melds=[{type:'chow',tiles:[3,4,5]},{type:'chow',tiles:[6,7,8]}];
g.wall.length=18;
assert.equal(Coach.risk(g,0,2).level,2);
assert(Coach.risk(g,0,2).score>Coach.risk(g,0,11).score);
assert(g.players[0].hand.includes(Coach.botDiscard(g,0).tile));

const paired=[1,1,2,2,3,3,4,4,5,5,6,6,7];
g=table(paired.concat(30));
assert.equal(checkRoutes(g)[0].id,6);
assert.equal(Coach.discard(g,0).tile,30);
assert(checkRoutes(table(paired.concat(30),'classic')).every(r=>!r.id));
g.players[0].hand=paired;
g.players[3].river=[1];
const pung={type:'pung',tile:1,tiles:[1,1,1]};
assert.match(Coach.previewCall(g,0,pung),/Ends Seven Pairs/);
assert.equal(Coach.claim(g,0,[pung]).choice,null);
const win={type:'win',score:{fan:88,items:[{name:'Thirteen Orphans',fan:88}]}};
assert.equal(Coach.botClaim(g,0,[pung,win]).choice,win);
g=table([0,0,0,0,8,8,12,12,23,23,27,27,31,15]);
const kong={type:'concealed',tile:0};
assert.equal(Coach.kong(g,0,[kong]),-1);
assert.match(Coach.previewCall(g,0,kong),/Ends Seven Pairs/);
g=table(paired.concat(30));
g.wall.length=0;
assert.match(Coach.discard(g,0).reason,/No draws/);
assert.deepEqual(Coach.discard(g,0).waits,[]);
assert.deepEqual(Coach.routes(g,0),[]);
const mixed=Strategy.routes([11,12,13,22,23,24,32,31],[
  {type:'kong',tiles:[0,0,0,0],concealed:true},{type:'kong',tiles:[10,10,10,10],concealed:false}],
  {mode:'mcr',minimum:8,remaining:50}).find(o=>o.id===57);
assert.equal(mixed.value,6);
assert.equal(mixed.name,'One Concealed & One Melded Kong');
console.log('Coach routes, styles, risk, adaptive play, call previews and hidden-tile isolation passed.');
