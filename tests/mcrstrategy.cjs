/* node tests/mcrstrategy.cjs
   Uses the same 81 examples and live scoring circuit as the in-game guide. */
const assert=require('node:assert/strict');
for(const part of ['mcr-core','mcr-catalog','rules','strategy'])require('../assets/'+part+'.js');
const ctx={mode:'mcr',minimum:8,seat:1,round:0,remaining:50,flowers:[]};
for(const x of McrCatalog){
  const rack=[],ms=[];
  x.example.forEach((g,i)=>{
    const concealed=x.case.melds.includes(~i);
    if(!concealed&&!x.case.melds.includes(i))return rack.push(...g);
    ms.push({type:g.length===4?'kong':g[0]===g[1]?'pung':'chow',tiles:g,concealed,from:1});
  });
  assert.equal(Strategy.distance(rack,ms,ctx),-1,x.name);
  const win=rack.indexOf(x.case.winTile);
  assert(win>=0,x.name);
  rack.splice(win,1);
  assert.equal(Strategy.distance(rack,ms,ctx),0,x.name);
  const junk=Array.from({length:34},(_,i)=>i).find(t=>t!==x.case.winTile&&!rack.includes(t)&&!ms.some(m=>m.tiles.includes(t)));
  const preview=Strategy.preview(rack.concat(junk),ms,ctx,rack.length);
  assert(preview.waits.some(w=>w.tile===x.case.winTile),'Missing finish for '+x.name);
}
const far=Strategy.discard([27,28,29,30,31,32,33,9,12,15,1,4,11,2],[],ctx);
assert.match(far.plan,/Honors and Knitted Tiles/);
assert(far.distance>0);
assert(!far.reason.includes('undefined'));
const knitted=[27,28,29,30,31,32,33,9,12,15,1,4,7];
const fives=[20,21,22,3,4,5,13,14,15,13,13,13,22];
const green=[10,11,12,10,11,12,14,14,14,16,16,16,32];
const shifted=[1,1,2,2,3,3,4,4,5,5,6,6,7];
const orphans=[0,8,9,17,18,26,27,28,29,30,31,32,33];
function advice(tiles,junk,pattern){
  const hand=tiles.concat(junk);
  const pick=Strategy.discard(hand,[],ctx,2);
  assert.equal(pick.tile,junk,pick.reason);
  assert.equal(pick.distance,0);
  assert(pick.outs>0);
  assert.match(pick.reason,pattern);
  const again=Strategy.preview(hand,[],{...ctx,flowers:[34,36,39]},13);
  assert.deepEqual(pick.waits,again.waits);
  console.log(pick.reason);
}
advice(knitted,19,/Knitted Tiles/);
advice(shifted,30,/Seven Shifted Pairs/);
advice(orphans,14,/Thirteen Orphans/);
advice(green,20,/All Green/);
advice(fives,31,/All Fives/);
assert.equal(Strategy.claim(shifted,[],ctx,[{type:'pung',tile:1,tiles:[1,1,1]}]).choice,null);
assert.equal(Strategy.distance([0,0,0,0,8,8,12,12,23,23,27,27,31],[],ctx),0);
assert.equal(Strategy.distance(knitted,[],{mode:'classic'})>0,true);
assert.equal(Strategy.kong([0,0,0,0,8,8,12,12,23,23,27,27,31,15],[],ctx,[{type:'concealed',tile:0}]),-1);
console.log('All 81 shape examples, target-aware claims, special waits and kong restraint checked.');
