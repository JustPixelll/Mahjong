const assert=require('node:assert/strict');
for(const f of ['mcr-core','mcr-catalog','rules'])require('../assets/'+f+'.js');
assert.equal(McrCatalog.length,81);
let failures=0;
McrCatalog.forEach((entry,index)=>{
  const {tiles,ms,ctx}=Rules.sample(entry);
  const s=Rules.score(tiles,ms,ctx);
  try{
    assert.equal(entry.id,index+1);
    assert(s);
    assert(s.qualifying>=8);
    assert.equal(s.fan,s.qualifying+ctx.flowers.length);
    assert.equal(s.fan,s.items.reduce((n,x)=>n+x.fan,0));
    const a=s.items.find(x=>x.id===entry.id);
    assert(a);
    assert.equal(a.fan,entry.fan*a.count);
    assert.deepEqual(s.groups.flat().sort(),entry.example.flat().sort())
  }catch(e){failures++;console.log(entry.name,s,e.message)}
});
assert.equal(failures,0);
console.log('All 81 examples score the illustrated fan, retain all tiles and qualify for 8 before flowers.');
