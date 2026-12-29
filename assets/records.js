/* Only settled, original hands enter the local ledger. One scoring pattern
   can be awarded multiple times but gets one collection credit per hand. */
(function(){
  'use strict';
  function day(d=new Date()){
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function blank(){return {hands:0,wins:0,draws:0,self:0,streak:0,longest:0,best:0,net:0,patterns:{}}}
  const create=()=>({mcr:blank(),classic:blank(),book:{},daily:{},practice:{},last:null,credited:[]});
  const tier=x=>!x?.count?'Undiscovered':x.count>=10?'Gold':x.count>=5?'Silver':'Bronze';
  const unlocks=[
    {type:'table',n:1,title:'Moonlight',by:'Finish a hand',ok:h=>h.mcr.hands+h.classic.hands>=1},
    {type:'tiles',n:1,title:'Celadon',by:'Win a hand',ok:h=>h.mcr.wins+h.classic.wins>=1},
    {type:'table',n:2,title:'Cinnabar',by:'Finish 10 hands',ok:h=>h.mcr.hands+h.classic.hands>=10},
    {type:'tiles',n:2,title:'Porcelain',by:'Earn 5 patterns',ok:h=>Object.keys(h.book).length>=5}
  ];
  function settle(h,g){
    if(!g.end||g.branch||!g.uid||g.uid===h.last||g.award)return false;
    const w=g.end.winner===0,sc=g.end.score,when=day();
    if(g.practice){
      if(Training.completed(g))h.practice[g.practice.id]=Math.max(h.practice[g.practice.id]||0,g.practice.level+1);
      return false;
    }
    // A restore can predate the award flag and need not be the latest hand.
    // Keep settled IDs only. Neither walls nor replay frames belong here.
    if(!h.credited)h.credited=h.last?[h.last]:[];
    if(h.credited.includes(g.uid))return false;
    const before=unlocks.filter(x=>!x.ok(h)), earned=[];
    const stats=h[g.config.mode];
    h.last=g.uid;
    h.credited.push(g.uid);
    stats.hands++;stats.net+=g.end.delta[0];
    if(g.end.winner===-1)stats.draws++;
    if(w){
      stats.wins++;stats.streak++;
      stats.longest=Math.max(stats.longest,stats.streak);
      stats.best=Math.max(stats.best,sc.fan);
      if(g.end.from===-1)stats.self++;
      for(const name of new Set(sc.items.map(x=>x.name.split(' × ')[0])))stats.patterns[name]=(stats.patterns[name]||0)+1;
      if(g.config.mode==='mcr'){
        const hard=g.config.difficulty===2&&g.config.minimum===8;
        for(const id of new Set(sc.items.map(x=>x.id))){
          if(!Number.isInteger(id)||id<1||id>81)continue;
          const old=tier(h.book[id]);
          if(!h.book[id]){
            const groups=sc.groups.map(a=>a.slice());
            const flowers=g.players?.[0]?.flowers;
            if(id===81&&flowers?.length)groups.push(flowers.slice());
            h.book[id]={first:{day:when,groups,fan:sc.fan},best:0,count:0,mastered:false};
          }
          const p=h.book[id];
          p.count++;p.best=Math.max(p.best,sc.fan);
          if(tier(p)!==old)earned.push(tier(p)+' · '+McrCatalog[id-1].name);
          if(hard&&!p.mastered){p.mastered=true;earned.push('Mastered · '+McrCatalog[id-1].name)}
        }
      }
    }else stats.streak=0;
    for(const a of before)if(a.ok(h))earned.push('Unlocked · '+a.title);
    g.award=earned;return true;
  }
  function daily(h,p,t){
    if(h.daily[p.day]||!p.options.some(x=>x.tile===t))return;
    h.daily[p.day]={tile:t,correct:p.answers.includes(t)};
  }
  globalThis.Records={day,create,tier,unlocks,settle,daily};
})();
