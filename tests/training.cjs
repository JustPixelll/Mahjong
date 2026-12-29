'use strict';
// Single-player lesson and daily-puzzle checks, runnable with node tests/training.cjs.
const assert=require('node:assert/strict');
for(const f of ['tiles','mcr-core','mcr-catalog','rules','strategy','game','coach','training'])require('../assets/'+f+'.js');
const stock=Array.from({length:144},(_,j)=>j<136?j>>2:j-102);
const clone=o=>JSON.parse(JSON.stringify(o));
const realRandom=Math.random;
let seed=134;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let id=1;id<=81;id++)for(let level=0;level<3;level++){
  const g=clone(Training.deal(id,level,{mode:'classic',minimum:0,length:16,difficulty:1}));
  const tiles=g.wall.slice(),p=g.players[0],label='pattern '+id+', level '+level;
  for(const [i,s] of g.players.entries()){
    tiles.push(...s.hand,...s.flowers,...s.river,...s.melds.flatMap(m=>m.tiles));
    assert.equal(s.hand.length+3*s.melds.length,13+Number(i===0),label);
    assert(s.hand.every(t=>t<34)&&s.flowers.every(t=>t>=34),label);
  }
  assert.deepEqual(tiles.sort((a,b)=>a-b),stock,label);
  assert.equal(g.config.minimum,8,label);
  assert.equal(g.config.mode,'mcr',label);
  assert.equal(g.config.length,1,label);
  assert.equal(g.drawn,p.hand.at(-1),label);
  assert.equal(Game.seat(g,0),1,label);
  assert.equal(g.phase,'move',label);
  assert.equal(g.turn,0,label);
  assert(!Rules.score(p.hand,p.melds,{...Game.context(g,0),winTile:g.drawn,self:true}),label);
  assert.equal(Training.completed(g),false,label);
  const a=Training.suggest(g);
  assert(a&&a.reason&&a.pattern===id,label);
  if(a.action==='discard')assert.equal(p.hand[a.index],a.tiles[0],label);
  else assert.match(a.action,/^kong[0-9]+$/,label);
  // Public-information hint must stay identical even if unseen positions change.
  const hidden=clone(g);hidden.wall.reverse();hidden.players[1].hand=[];
  assert.deepEqual(Training.suggest(hidden),a,label);
  // Verify a legal target completion using the arranged tiles and actual scorer.
  // This checks a possible path when opponents make no intervening claims.
  let finished=false;
  for(let turn=0;turn<8&&!finished;turn++){
    const action=Training.suggest(g);
    assert(action,label);
    if(action.action==='win'){
      Game.win(g);finished=true;
    }else if(action.action.startsWith('kong')){
      Game.kong(g,+action.action.slice(4));
      if(g.offer?.rob){g.offer.bot=null;Game.resolve(g)}
    }else{
      assert.equal(action.action,'discard',label);
      // Advance the opponents to the relevant draw without evaluating their
      // discretionary choices. Their real in-game AI can change this sequence.
      p.river.push(p.hand.splice(action.index,1)[0]);
      const claim=[43,45,47,53,62].includes(id)&&
        (id===53||turn===level*2);
      if(claim){
        const bot=g.players[1];
        g.drawn=g.wall.shift();bot.hand.push(g.drawn);g.turn=1;
        if(id===47)Game.kong(g,Game.kongs(g).findIndex(k=>k.tile===g.drawn));
        else Game.discard(g,bot.hand.length-1);
        const choice=Training.suggest(g);
        assert(choice&&choice.action.startsWith('call'),label);
        Game.resolve(g,+choice.action.slice(4));finished=!!g.end;
      }else{
        assert(g.wall.length>=4,label);
        for(let i=1;i<4;i++)g.players[i].river.push(g.wall.shift());
        g.phase='call';g.offer={tile:0,from:3,choices:[],short:null,bot:null,rob:false};
        Game.resolve(g);
      }
    }
  }
  assert(finished&&Training.completed(g),label);
}
Math.random=realRandom;
for(const day of ['2026-12-29','2026-12-30','2026-12-31','2027-01-01']){
  const puzzle=Training.daily(day),{hand,options,answers,best}=puzzle;
  assert.deepEqual(puzzle,Training.daily(day));
  assert.equal(hand.length,14);
  assert.equal(options.length,new Set(hand).size);
  assert(best.outs>0&&answers.includes(best.tile));
  for(const o of options){
    const held=hand.slice();held.splice(held.indexOf(o.tile),1);
    let outs=0;
    for(let i=0;i<34;i++){
      const left=4-hand.filter(t=>t===i).length;
      const score=Rules.score(held.concat(i),[],{mode:'mcr',seat:0,round:0,winTile:i,self:true});
      if(score?.qualifying>=8)outs+=left;
    }
    assert.equal(o.outs,outs);
    assert.equal(answers.includes(o.tile),outs===best.outs);
    assert(outs<=best.outs);
  }
}
assert.notDeepEqual(Training.daily('2026-12-29').hand,Training.daily('2026-12-30').hand);
console.log('All 243 drills conserve the set and provide a possible scoring finish. Daily picks and ties verified.');
