/* node tests/records.cjs
   Use real worked hands to check the boundary between the scorer and records. */
const assert=require('node:assert/strict');
for(const part of ['mcr-core','mcr-catalog','rules','training','records'])require('../assets/'+part+'.js');
const clone=x=>JSON.parse(JSON.stringify(x));
let id=0;
function win(pattern,{self=false,difficulty=1,minimum=8}={}){
  const {tiles,ms,ctx}=Rules.sample(McrCatalog[pattern-1]);
  const score=Rules.score(tiles,ms,{...ctx,self});
  assert(score.items.some(x=>x.id===pattern));
  const pay=8+score.fan;
  return {uid:'hand-'+(++id),config:{difficulty,minimum,mode:'mcr'},players:[{flowers:ctx.flowers.slice()}],
    end:{winner:0,from:self?-1:1,score,delta:self?[3*pay,-pay,-pay,-pay]:[16+pay,-pay,-8,-8]}};
}
const unlocked=h=>Records.unlocks.filter(x=>x.ok(h)).map(x=>x.title);
const ledger=Records.create();
assert.deepEqual(unlocked(ledger),[]);
assert.equal(Records.tier(ledger.book[7]),'Undiscovered');
assert.equal(Records.settle(ledger,{uid:'live',end:null}),false);
assert.deepEqual(ledger,Records.create());

// A stale copy from *before* the first settlement must never earn twice,
// even if another hand has already been saved in the meantime.
const initial=win(7),oldSave=clone(initial);
assert(Records.settle(ledger,initial));
assert.deepEqual(unlocked(ledger),['Moonlight','Celadon']);
assert.equal(Records.tier(ledger.book[7]),'Bronze');
assert.equal(ledger.book[7].mastered,false);
const first=clone(ledger.book[7].first);
assert.equal(first.fan,initial.end.score.fan);
assert.deepEqual(first.groups,initial.end.score.groups);
assert.match(first.day,/^\d{4}-\d{2}-\d{2}$/);
for(const duplicate of [initial,clone(initial),clone(oldSave)]){
  assert.equal(Records.settle(ledger,duplicate),false);
  assert.equal(ledger.book[7].count,1);
}
const second=win(7,{difficulty:2,minimum:7,self:true});
assert(Records.settle(ledger,second));
assert.equal(ledger.book[7].mastered,false);
assert.equal(ledger.book[7].best,second.end.score.fan);
const reloaded=clone(ledger);
assert.equal(Records.settle(reloaded,oldSave),false);
assert.deepEqual(reloaded,ledger);
// A ledger written before the ID history existed still knows its last ID.
const previous=clone(ledger);
delete previous.credited;
Records.settle(previous,win(43));
const duplicate=clone(second);
delete duplicate.award;
assert.equal(Records.settle(previous,duplicate),false);
initial.end.score.groups[0].length=0;
assert.deepEqual(ledger.book[7].first,first);

for(let n=3;n<=11;n++){
  const hand=win(7,{difficulty:2});
  assert(Records.settle(ledger,hand));
  assert.equal(ledger.book[7].count,n);
  assert.equal(ledger.book[7].mastered,true);
  assert.equal(Records.tier(ledger.book[7]),n<5?'Bronze':n<10?'Silver':'Gold');
  assert.equal(hand.award.includes('Mastered · Thirteen Orphans'),n===3);
  assert.equal(hand.award.includes('Silver · Thirteen Orphans'),n===5);
  assert.equal(hand.award.includes('Gold · Thirteen Orphans'),n===10);
  assert.equal(hand.award.includes('Unlocked · Cinnabar'),n===10);
}
assert.deepEqual(ledger.book[7].first,first);
assert.equal(ledger.mcr.hands,11);
assert.equal(ledger.mcr.wins,11);
assert.equal(ledger.mcr.self,1);
assert.equal(ledger.mcr.streak,11);
assert.equal(ledger.mcr.best,second.end.score.fan);
assert.equal(ledger.mcr.net,initial.end.delta[0]*10+second.end.delta[0]);

// Multiple scored flowers count once for collection and top-pattern stats.
// Their first-win illustration has to show the actual bonus tiles.
const bloom=win(81);
bloom.end.score.items.push({...bloom.end.score.items.find(x=>x.id===81),name:'Flower Tiles'});
Records.settle(ledger,bloom);
assert.equal(ledger.book[81].count,1);
assert.equal(ledger.mcr.patterns['Flower Tiles'],1);
assert.deepEqual(ledger.book[81].first.groups.at(-1),[34,40]);
bloom.players[0].flowers.pop();
assert.deepEqual(ledger.book[81].first.groups.at(-1),[34,40]);
assert.deepEqual(unlocked(ledger),['Moonlight','Celadon','Cinnabar','Porcelain']);
assert(bloom.award.includes('Unlocked · Porcelain'));
const loss=win(19);
loss.end={winner:1,delta:[-8,54,-38,-8],score:loss.end.score,from:2};
const net=ledger.mcr.net;
Records.settle(ledger,loss);
assert.equal(ledger.book[19],undefined);
assert.equal(ledger.mcr.streak,0);
assert.equal(ledger.mcr.longest,12);
assert.equal(ledger.mcr.net,net-8);
const draw=win(19);
draw.end={winner:-1,delta:[0,0,0,0],score:null,from:-1};
Records.settle(ledger,draw);
assert.equal(ledger.mcr.draws,1);
assert.equal(ledger.mcr.hands,14);
assert.equal(ledger.mcr.wins,12);

// Hong Kong Classic scores stay separate, including hands won at zero fan.
const classic=Records.create();
const plain={uid:'classic',config:{mode:'classic',minimum:0,difficulty:2},
  end:{winner:0,from:1,score:{fan:0,items:[{id:'chicken',name:'Chicken Hand'}]},delta:[4,-2,-1,-1]}};
assert(Records.settle(classic,plain));
assert.deepEqual(classic.mcr,Records.create().mcr);
assert.deepEqual(classic.book,{});
assert.equal(classic.classic.wins,1);
assert.equal(classic.classic.patterns['Chicken Hand'],1);
assert.equal(classic.classic.best,0);
assert.equal(classic.classic.net,4);

// A drill records only the strongest level actually completed for its target.
const lessons=Records.create();
for(const level of [0,2,1]){
  const drill=win(7,{difficulty:2});
  drill.practice={id:7,level};
  Records.settle(lessons,drill);
  Records.settle(lessons,clone(drill));
}
const miss=win(7);
miss.practice={id:19,level:2};
Records.settle(lessons,miss);
const retry=win(19);
retry.branch=true;
Records.settle(lessons,retry);
retry.practice={id:19,level:2};
Records.settle(lessons,retry);
assert.deepEqual(lessons,{...Records.create(),practice:{7:3}});

// Grade the first legal answer per local day. Later taps cannot rewrite it.
assert.equal(Records.day(new Date(2026,0,9,23,59)),'2026-01-09');
const puzzle={day:'2026-01-09',options:[{tile:0},{tile:5},{tile:8}],answers:[5,8]};
Records.daily(lessons,puzzle,10);
assert.deepEqual(lessons.daily,{});
Records.daily(lessons,puzzle,0);
Records.daily(lessons,puzzle,5);
Records.daily(lessons,{...puzzle,day:'2026-01-10'},8);
assert.deepEqual(lessons.daily,{'2026-01-09':{tile:0,correct:false},'2026-01-10':{tile:8,correct:true}});
assert.deepEqual(unlocked(lessons),[]);
console.log('Records checked for duplicate saves, tier changes, mastery, first evidence, stats, unlocks, drills, retries and daily attempts.');
