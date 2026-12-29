/* Mahjong adviser. All decisions use only the player's tiles and public faces. */
(function () {
  'use strict';
  const orphans = [0,8,9,17,18,26,27,28,29,30,31,32,33];
  const count = tiles => {
    const n = new Uint8Array(34);
    for (const t of tiles) if (t >= 0 && t < 34) n[t]++;
    return n;
  };
  const names = ['East','South','West','North','Red Dragon','Green Dragon','White Dragon'];
  const name = t => t >= 27 ? names[t-27] : (1+t%9)+' of '+['Characters','Bamboo','Dots'][Math.floor(t/9)];

  // Find how many of the tiles we hold can fit legal completed hands. At each
  // rank, carry forward the number of tiles needed by chows already started.
  // The ten states with no pending chows correspond to 0..4 sets +/- a pair.
  const id = (m,p,a,b) => m*2+p+10*(a+5*b);
  const edges = [[],[]];
  for(let m=0;m<=4;m++) for(let p=0;p<=1;p++)
    for(let a=0;a<=m;a++) for(let b=0;b<=a;b++)
      for(let chow=0;chow<=4-m;chow++) for(const size of [0,2,3]){
        const take=a+chow+size, mm=m+chow+(size===3?1:0), pp=p+(size===2?1:0);
        if(take>4 || mm>4 || pp>1) continue;
        const e=[id(m,p,a,b),id(mm,pp,b+chow,chow),take];
        edges[0].push(...e);
        if(a===0 && chow===0) edges[1].push(...e);
      }
  // Restrict the same exact shape dynamic program for groups which all
  // have to include a 5, an outside tile, or exclusively runs.
  const subsets=[null,'All Fives','Outside Hand','All Chows','All Pungs'];
  const constrained=subsets.map((_,kind)=>Array.from({length:10},(_,rank)=>{
    const row=edges[+(rank===9)], filtered=[];
    for(let i=0;i<row.length;i+=3){
      const a=row[i],b=row[i+1];
      const begin=(Math.floor(b/10)%5)-Math.floor(a/50);
      const extra=(b%10)-(a%10)-2*begin;
      const triplet=extra>=2,eyes=extra===1;
      if(kind===1&&((begin&&(rank<2||rank>4))||(extra&&rank!==4))) continue;
      if(kind===2&&((begin&&rank!==0&&rank!==6)||(extra&&rank!==0&&rank<8)))continue;
      if(kind===3&&(triplet||(eyes&&rank===9)))continue;
      if(kind===4&&begin)continue;
      filtered.push(a,b,row[i+2]);
    }
    return filtered;
  }));
  const cache = [new Map(),new Map()];
  const rows = [new Int8Array(250), new Int8Array(250)];
  function profile(n, used, start, kind=0) {
    const hon=+(start===27), end=start+(hon?7:9), memo=cache[hon];
    let key=kind;
    for(let i=start;i<end;i++) key=key*25+n[i]+used[i]*5;
    let out=memo.get(key);
    if(out) return out;
    let cur=rows[0], next=rows[1];
    cur.fill(-60); cur[0]=0;
    for(let i=start;i<end;i++) {
      const es=kind?constrained[kind][hon?9:i-start]:edges[hon];
      next.fill(-60);
      const cap=4-used[i], own=n[i];
      for(let j=0;j<es.length;j+=3) {
        const a=cur[es[j]], take=es[j+2];
        if(a<0 || take>cap) continue;
        const b=es[j+1], fit=a+Math.min(own,take);
        if(fit>next[b]) next[b]=fit;
      }
      const tmp=cur; cur=next; next=tmp;
    }
    out=cur.slice(0,10);
    if(memo.size>16000) memo.clear();
    memo.set(key,out);
    return out;
  }
  const mergeA=new Int8Array(10), mergeB=new Int8Array(10);
  function ordinary(n, used, open, kind=0) {
    const k=4-open, target=2*k+1;
    let cur=profile(n,used,0,kind), next=mergeA;
    for(let s=9;s<34;s+=9) {
      const row=profile(n,used,s,kind);
      next.fill(-60);
      for(let i=0;i<=target;i++) for(let j=0;j<=target-i;j+=1+(i&1)){
        const fit=cur[i]+row[j];
        if(fit>next[i+j]) next[i+j]=fit;
      }
      cur=next; next=next===mergeA?mergeB:mergeA;
    }
    return 3*k+1-cur[target];
  }
  // Competition patterns. The structural search uses the actual number of
  // copies available to a *hand* (in particular, a kong consumes four).
  // Availability of unseen tiles is a separate input to the planning pass.
  const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  const knits=permutations.map(a=>a.flatMap((s,r)=>[s*9+r,s*9+r+3,s*9+r+6]));
  const suitNames=['Characters','Bamboo','Dots'];
  function pairFit(n,used) {
    let fit=0;
    for(let i=0;i<34;i++) if(used[i]<=2){
      if(n[i]>=2)return 2;
      if(n[i]) fit=1;
    }
    return fit;
  }
  // After allocating nine mandatory tiles, what can be kept for the last
  // meld and eyes? A free chow may overlap the knitted digits or the pair.
  function tailFit(n,used,freeSet){
    if(!freeSet)return pairFit(n,used);
    let best=pairFit(n,used);
    for(let t=0;t<34;t++){
      if(n[t]&&used[t]<=1){
        const held=Math.min(3,n[t]);
        if(held+2>best){
          const prev=used[t];
          n[t]-=held;used[t]+=3;
          best=Math.max(best,held+pairFit(n,used));
          n[t]+=held;used[t]=prev;
          if(best===5)return 5;
        }
      }
      if(t>=27||t%9>6||used[t]===4||used[t+1]===4||used[t+2]===4)continue;
      const a=+!!n[t],b=+!!n[t+1],c=+!!n[t+2],held=a+b+c;
      if(held+2<=best)continue;
      n[t]-=a;n[t+1]-=b;n[t+2]-=c;
      used[t]++;used[t+1]++;used[t+2]++;
      best=Math.max(best,held+pairFit(n,used));
      n[t]+=a;n[t+1]+=b;n[t+2]+=c;
      used[t]--;used[t+1]--;used[t+2]--;
      if(best===5)return 5;
    }
    return best;
  }
  const scratchN=new Uint8Array(34),scratchU=new Uint8Array(34);
  function irregular(n,used,open,best,goal,live){
    if(open>1)return best;
    let honors=0;
    if(!open){
      let pairs=0,distinct=0,double=0,possible=true;
      for(let t=0;t<34;t++){pairs+=n[t]>>1;if(t>=27&&n[t])honors++}
      for(const t of orphans){
        if(n[t])distinct++;else if(live&&!live[t])possible=false;
        if(n[t]>=2)double=1;
      }
      best=Math.min(best,6-pairs,13-distinct-double);
      if(goal){
        goal('Seven Pairs',24,6-pairs,'Keep the hand closed. Four identical tiles can supply two pairs.');
        if(possible)goal('Thirteen Orphans',88,13-distinct-double,'Keep all the different terminals and honors, plus one duplicate.');
      }
    }
    for(const pattern of knits){
      let fit=0,blocked=false,possible=true,available=0;
      for(const t of pattern){
        if(n[t])fit++;
        if(used[t]===4)blocked=true;
        if(live&&!n[t]&&!live[t])possible=false;else available++;
      }
      if(!open){
        best=Math.min(best,Math.max(-1,13-fit-honors));
        if(goal){
          let honorCount=0;
          for(let t=27;t<34;t++)if(n[t]||live[t])honorCount++;
          if(honorCount+available>=14){
            const note='Keep distinct honors and '+knitNote(pattern)+'.';
            if(honorCount===7)goal('Greater Honors and Knitted Tiles',24,13-Math.min(7,fit)-honors,note);
            if(available>=8)goal('Lesser Honors and Knitted Tiles',12,13-fit-Math.min(6,honors),note);
          }
        }
      }
      if(blocked||(!goal&&8-fit>=best))continue;
      scratchN.set(n);scratchU.set(used);
      for(const t of pattern){if(scratchN[t])scratchN[t]--;scratchU[t]++}
      const d=13-open*3-fit-tailFit(scratchN,scratchU,!open);
      if(d<best)best=d;
      if(goal&&possible)goal('Knitted Straight',12,d,'Collect '+knitNote(pattern)+', then a set and a pair.');
    }
    return best;
  }
  function knitNote(p){
    return [0,3,6].map((j,i)=>['147','258','369'][i]+' '+suitNames[Math.floor(p[j]/9)]).join(', ');
  }

  // Each record constrains three or four actual sets. Before looking at
  // discards, match our fixed melds (including duplicate chows) against
  // these requirements and retain only requirements we can still meet.
  const specs=[];
  const chow=t=>[t,t+1,t+2],pung=t=>[t,t,t],pair=t=>[t,t];
  function spec(title,points,sets,eye=null,detail=''){
    if(!detail) {
      const tiles=sets.map(a=>a[0]>=27?name(a[0]):a.map(t=>t%9+1).join('')+' '+suitNames[Math.floor(a[0]/9)]);
      detail='Aim for '+tiles.join(', ')+'.';
      if(sets.every(a=>a[0]>=27))detail='Keep matching '+(sets[0][0]>=31?'dragons':'winds')+' together.';
    }
    const all=sets.concat(eye==null?[]:[pair(eye)]);
    specs.push({title,points,sets,eye,detail,all});
  }
  const winds=[27,28,29,30],dragons=[31,32,33];
  spec('Big Four Winds',88,winds.map(pung));
  spec('Big Three Dragons',88,dragons.map(pung));
  for(const w of winds){
    const sets=winds.filter(t=>t!==w).map(pung);
    spec('Little Four Winds',64,sets,w);
    spec('Big Three Winds',12,sets);
  }
  for(const t of dragons)spec('Little Three Dragons',64,dragons.filter(i=>i!==t).map(pung),t);
  for(const s of [0,9,18]){
    spec('Pure Straight',16,[s,s+3,s+6].map(chow),null,'Keep 123, 456 and 789 in '+suitNames[s/9]+'.');
    spec('Pure Terminal Chows',64,[s,s,s+6,s+6].map(chow),s+4);
    spec('Three-Suited Terminal Chows',16,[0,9,18].filter(a=>a!==s).flatMap(a=>[chow(a),chow(a+6)]),s+4);
    for(let r=0;r<=6;r++){
      const t=s+r;
      spec('Quadruple Chow',48,[t,t,t,t].map(chow));
      spec('Pure Triple Chow',24,[t,t,t].map(chow));
      spec('Pure Shifted Pungs',24,[t,t+1,t+2].map(pung));
      if(r<=5)spec('Four Pure Shifted Pungs',48,[t,t+1,t+2,t+3].map(pung));
      for(const stride of [1,2])for(const len of [3,4]){
        if(r+(len-1)*stride>6) continue;
        spec(len===4?'Four Pure Shifted Chows':'Pure Shifted Chows',len===4?32:16,
          Array.from({length:len},(_,j)=>chow(t+j*stride)));
      }
    }
  }
  for(let t=0;t<9;t++){
    spec('Triple Pung',16,[t,t+9,t+18].map(pung),null,'Build a pung of '+(t+1)+'s in each suit.');
    if(t<7)spec('Mixed Triple Chow',8,[t,t+9,t+18].map(chow),null,
      'Aim for '+[t+1,t+2,t+3].join('')+' in all three suits.');
  }
  for(const suits of permutations){
    spec('Mixed Straight',8,suits.map((s,i)=>chow(9*s+3*i)));
    for(let t=0;t<=6;t++){
      spec('Mixed Shifted Pungs',8,suits.map((s,i)=>pung(9*s+t+i)));
      if(t<5)spec('Mixed Shifted Chows',6,suits.map((s,i)=>chow(9*s+t+i)));
    }
  }
  function possibleSets(ms,used,n,live){
    const out=[];
    for(const sp of specs){
      let free=4-sp.sets.length,mask=0;
      for(const m of ms){
        let j=0;
        for(;j<sp.sets.length;j++){
          const a=sp.sets[j];
          if(!(mask&(1<<j))&&a[0]===Math.min(...m.tiles)&&(a[0]===a[1])===(m.type!=='chow'))break;
        }
        if(j===sp.sets.length){if(--free<0)break}
        else mask|=1<<j;
      }
      if(free<0)continue;
      const need=new Uint8Array(34),keys=[];
      let missing=0,possible=true;
      for(let j=0;j<sp.all.length&&possible;j++){
        if(mask&(1<<j))continue;
        for(const t of sp.all[j]){
          if(!need[t])keys.push(t);
          if(++need[t]>n[t]+live[t] || need[t]+used[t]>4){possible=false;break}
          if(need[t]>n[t])missing++;
        }
      }
      if(possible&&missing<=6)out.push({sp,keys,need,free});
    }
    return out;
  }

  const restricted=[];
  function suitGoal(title,points,allowed,tip=''){
    const mask=Array.from({length:34},(_,i)=>allowed(i,1+i%9));
    restricted.push({title,points,mask,tip});
  }
  suitGoal('All Green',88,t=>[10,11,12,14,16,32].includes(t),'Save Bamboo 2, 3, 4, 6, 8 and the Green Dragon.');
  suitGoal('All Honors',64,t=>t>=27);
  suitGoal('All Terminals',64,(t,r)=>t<27&&(r===1||r===9));
  suitGoal('All Terminals and Honors',32,(t,r)=>t>=27||r===1||r===9);
  suitGoal('All Even Pungs',24,(t,r)=>t<27&&r%2===0);
  suitGoal('Lower Tiles',24,(t,r)=>t<27&&r<=3);
  suitGoal('Middle Tiles',24,(t,r)=>t<27&&r>=4&&r<=6);
  suitGoal('Upper Tiles',24,(t,r)=>t<27&&r>=7);
  suitGoal('Lower Four',12,(t,r)=>t<27&&r<=4);
  suitGoal('Upper Four',12,(t,r)=>t<27&&r>=6);
  suitGoal('Reversible Tiles',8,t=>[10,12,13,14,16,17,18,19,20,21,22,25,26,33].includes(t));
  for(let s=0;s<3;s++){
    suitGoal('Full Flush',24,t=>Math.floor(t/9)===s,'Build entirely in '+suitNames[s]+'.');
    suitGoal('Half Flush',6,t=>t>=27||Math.floor(t/9)===s,'Keep only '+suitNames[s]+' and honors.');
  }
  // Precompute the small number of candidate families reachable from this rack.
  function prepare(tiles,ms,tab){
    const n=count(tiles),used=exposed(ms),{live}=tab;
    const constraints=[];
    for(const sp of restricted){
      if(used.some((v,i)=>v&&!sp.mask[i]))continue;
      const limits=used.slice();
      let off=0;
      for(let i=0;i<34;i++)if(!sp.mask[i]){limits[i]=4;off+=n[i]}
      if(off<=5)constraints.push({sp,limits});
    }
    tab.goals={constraints,sets:possibleSets(ms,used,n,live)};
    return tab;
  }
  function mcrRoute(n,used,ms,tab,d){
    const {ctx,minimum,live}=tab;
    const {sets,constraints}=tab.goals;
    let fixed=0,chows=0,open=0;
    for(const m of ms){
      if(m.type==='chow')chows++;
      if(m.type==='kong')fixed+=m.concealed?2:1;
      if(!m.concealed)open++;
    }
    for(let t=27;t<34;t++)if(n[t]+used[t]>=3)fixed+=value(t,ctx)*2||1;
    let route=-Infinity,plan='',tip='',projected=0;
    // A concealed finish is useful, but a hand should aim to qualify on
    // discards too. Estimated points are used only until the hand is ready.
    function goal(title,points,dist,detail=''){
      if(dist>5 || dist>d+2 || dist<d)return;
      const excess=dist-d, meets=Math.max(0,minimum-points-fixed-(open?0:2));
      const ambitious=ctx.style==='ambitious',quick=ctx.style==='safe';
      const reward=(ambitious?7.8:quick?2.3:4.4)*Math.log2(1+points/5)+2.1*fixed-
        3.1*meets-(ambitious?7:quick?14:11)*excess-1.6*dist;
      if(reward>route){
        plan=title;tip=detail;route=reward;projected=points;
      }
    }
    const size=13-3*ms.length;
    irregular(n,used,ms.length,10,goal,live);
    if(!ms.length){
      for(let s=0;s<27;s+=9){
        let gates=0,possible=true;
        for(let i=0;i<9;i++){
          const want=i===0||i===8?3:1;
          gates+=Math.min(want,n[s+i]);
          if(n[s+i]+live[s+i]<want)possible=false;
        }
        // The extra tile is drawn only after the concealed base is ready.
        if(possible)goal('Nine Gates',88,13-gates,'Build 1112345678999 in '+suitNames[s/9]+'.');
        for(let start=s;start<s+3;start++){
          let fit=0,can=true;
          for(let i=start;i<start+7;i++){
            fit+=Math.min(n[i],2);
            if(n[i]+live[i]<2)can=false;
          }
          if(can)goal('Seven Shifted Pairs',88,13-fit,
            'Keep pairs of '+(start-s+1)+' through '+(start-s+7)+' in '+suitNames[s/9]+'.');
        }
      }
    }
    for(const {sp,keys,need,free} of sets){
      let fit=0,possible=true;
      for(const t of keys){
        if(n[t]+live[t]<need[t]){possible=false;break}
        fit+=Math.min(n[t],need[t]);
      }
      if(!possible)continue;
      if(sp.eye==null){
        const cap=free?5:2;
        if(size-fit-cap>d+2)continue;
        scratchN.set(n);scratchU.set(used);
        for(const t of keys){scratchN[t]=Math.max(0,n[t]-need[t]);scratchU[t]+=need[t]}
        fit+=tailFit(scratchN,scratchU,!!free);
      }
      goal(sp.title,sp.points,size-fit,sp.detail);
    }
    for(const {sp,limits} of constraints){
      const dist=ordinary(n,limits,ms.length);
      goal(sp.title,sp.points,dist,sp.tip);
    }
    if(ms.every(m=>m.tiles.some(t=>t<27&&t%9===4)))
      goal('All Fives',16,ordinary(n,used,ms.length,1),'Include a 5 in every group, even the pair.');
    if(ms.every(m=>m.tiles.some(t=>t>=27||t%9===0||t%9===8)))
      goal('Outside Hand',4,ordinary(n,used,ms.length,2),'Include a terminal or honor in every group.');
    if(ms.every(m=>m.type==='chow'))
      goal('All Chows',2,ordinary(n,used,ms.length,3),'Keep the pair in a numbered suit.');
    if(!chows){
      const k=4-ms.length, ranks=[];
      for(let t=0;t<34;t++)if(n[t] && used[t]<3 && n[t]+live[t]>=2)
        ranks.push({p:n[t]+live[t]>=3?Math.min(n[t],3):0,e:Math.min(n[t],2)});
      ranks.sort((a,b)=>b.p-a.p);
      let fit=0;
      for(let j=0;j<ranks.length;j++){
        let m=ranks[j].e;
        for(let i=0;i<Math.min(k+1,ranks.length);i++)if(i!==j&&(i<k||j<k))m+=ranks[i].p;
        if(m>fit)fit=m;
      }
      goal('All Pungs',6,size-fit,'Preserve matching tiles and avoid chows.');
      if(!open)goal('Four Concealed Pungs',64,size-fit+0.5,'Keep all four matching sets concealed.');
    }
    const fallback=Math.min(0,2.1*fixed-2.7*Math.max(0,minimum-fixed-(open?3:5)));
    if(route<fallback||projected<=4&&minimum>=8)return {plan:'',tip:'',weight:fallback};
    return {plan,tip,weight:route,projected};
  }

  function steps(n, used, open, mcr=false) {
    const basic=ordinary(n, used, open);
    if(mcr)return irregular(n,used,open,basic);
    if(open) return basic;
    let kinds=0,pairs=0,u=0,dup=0;
    for(const c of n) {if(c) kinds++; if(c>1) pairs++;}
    for(const t of orphans) {if(n[t]) u++; if(n[t]>1) dup=1;}
    return Math.min(basic,6-pairs+Math.max(0,7-kinds),13-u-dup);
  }
  const exposed = ms => count(ms.flatMap(m=>m.tiles));
  function distance(tiles,melds=[],ctx={}) {
    return steps(count(tiles),exposed(melds),melds.length,ctx.mode==='mcr');
  }

  const value = (t,c) => +(t>=31) + +(t===27+c.seat) + +(t===27+c.round);
  function table(tiles,ms,ctx) {
    const all=count(tiles.concat(ms.flatMap(m=>m.tiles)));
    const live=Array.from(all,(v,t)=>Math.max(0,4-Math.max(v,(ctx.seen||[])[t]||0)));
    const minimum=ctx.minimum||0;
    const tab={live,minimum,ctx,mcr:ctx.mode==='mcr'};
    return tab.mcr?prepare(tiles,ms,tab):tab;
  }
  // Estimate routes to satisfy a minimum while still several draws away.
  function route(n,used,ms,tab,d) {
    const {ctx,minimum,live}=tab;
    const flower=globalThis.Rules && Rules.flowersFan ?
      Rules.flowersFan(ctx.flowers||[],ctx.seat) : +(!(ctx.flowers||[]).length);
    const suits=[0,0,0];
    let honors=0, fixed=0, potential=0, pairs=0, pungs=0, chows=0, suitMask=0;
    for(const m of ms) {
      if(m.type==='chow') chows++;
      if(m.tiles[0]<27) suitMask|=1<<Math.floor(m.tiles[0]/9);
    }
    for(let t=0;t<34;t++) {
      const num=n[t]+used[t];
      if(!num) continue;
      if(t<27) suits[Math.floor(t/9)]+=num;
      else {
        honors+=num;
        if(num>=3) fixed+=value(t,ctx);
        if(num===2 && live[t]) potential+=value(t,ctx);
      }
      if(num>=3 && (n[t]>=3 || used[t]>=3)) pungs++;
      else if(n[t]===2) pairs++;
    }
    const deficit=minimum-flower-fixed;
    const dominant=Math.max(...suits);
    const off=suits[0]+suits[1]+suits[2]-dominant;
    const canFlush=!(suitMask&(suitMask-1));
    let boost=0, plan='';
    function goal(b,text) { if(b>boost) { boost=b; plan=text; } }
    if(ctx.style==='ambitious'){
      const oneSuit=canFlush&&dominant&&(!suitMask||suits[Math.log2(suitMask)]===dominant);
      if(oneSuit){
        goal(14-3*off,'a half flush');
        goal(20-3.5*(off+honors),'a full flush');
      }
      if(!chows)goal(3*pungs+2*pairs-1,'all pungs');
      if(!ms.length){
        goal((pairs+pungs-2)*3,'seven pairs');
        const singles=orphans.reduce((k,t)=>k+Number(n[t]>0),0);
        if(singles>=9&&orphans.every(t=>n[t]||live[t]))goal((singles-7)*4,'Thirteen Orphans');
      }
      const dragonCount=dragons.reduce((k,t)=>k+Math.min(3,n[t]+used[t]),0);
      if(dragonCount>=5&&ms.filter(m=>m.tiles[0]<31).length<=1&&
        dragons.every(t=>n[t]+used[t]+live[t]>=3))goal(5*dragonCount-15,'Big Three Dragons');
    }
    if(deficit>0) {
      if(canFlush && dominant>0 && off<=3 && (!suitMask || suits[Math.log2(suitMask)]===dominant)) {
        goal(Math.max(0,6-off)*(deficit>2?1.35:0.65),'one suit with honors');
        if(deficit>3) goal((6-off-honors)*1.8,'a full flush');
      }
      if(!chows) goal((pungs+0.65*pairs-1.6)*(deficit>1?2.1:1),'all pungs');
      if(!ms.length) goal((pairs+pungs-2.6)*1.65,'seven pairs');
      if(!pungs && honors===0 && deficit<=2) goal(3,'all chows');
      if(potential) goal(Math.min(deficit,potential)*2,'a scoring pung');
    }
    // A quick hand is little use at high minimums. Estimate how many tiles
    // must change to reach common scoring patterns before opening the hand.
    let gap=0;
    if(deficit>=3 && d>0) {
      let best=Infinity, strategy='';
      function target(dist, fan, label) {
        const cost=Math.max(d,dist)+Math.max(0,minimum-flower-fan-1)*1.5;
        if(cost<best) {best=cost; strategy=label;}
      }
      const k=4-ms.length, need=3*k+1;
      if(canFlush) {
        const hon=profile(n,used,27);
        for(let suit=0;suit<3;suit++) if(!suitMask || suitMask===(1<<suit)) {
          const numbered=profile(n,used,suit*9);
          if(!used.slice(27).some(Boolean)) target(need-numbered[k*2+1],6,'a full flush');
          let fit=0;
          for(let i=0;i<=k*2+1;i++) fit=Math.max(fit,numbered[i]+hon[2*k+1-i]);
          target(need-fit,3+fixed,'a half flush');
        }
      }
      if(!chows) {
        // Match the best k triplets and a distinct pair.
        const freqs=Array.from(n).filter(c=>c>0).sort((a,b)=>b-a);
        let fit=0;
        for(let j=0;j<=k;j++) {
          let matches=Math.min(2,freqs[j]||0);
          for(let i=0;i<=k;i++) if(i!==j) matches+=Math.min(3,freqs[i]||0);
          fit=Math.max(fit,matches);
        }
        target(need-fit,3+fixed,'all pungs');
      }
      if(!ms.length) {
        const distinct=n.filter(c=>c>0).length;
        target(6-n.filter(c=>c>1).length+Math.max(0,7-distinct),4,'seven pairs');
      }
      if(potential && potential+1>=deficit) target(d+0.5,fixed+potential,'a scoring pung');
      gap=Math.min(5,best-d);
      if(strategy) plan=strategy;
    }
    return {weight:fixed*2+Math.max(0,Math.min(minimum-flower, fixed))*1.6+potential*0.8+boost,plan,gap};
  }
  function evaluate(tiles,ms,tab,discarded,level) {
    const n=count(tiles),used=exposed(ms),{ctx,minimum,live}=tab;
    const mcr=tab.mcr,d=steps(n,used,ms.length,mcr);
    const improving=[], waits=[];
    let outs=0, discardOuts=0, bonus=0;
    for(let t=0;t<34;t++) {
      if(!live[t]) continue;
      n[t]++;
      const gain=steps(n,used,ms.length,mcr)<d;
      n[t]--;
      if(!gain) continue;
      if(d===0 && globalThis.Rules) {
        const full=tiles.concat(t);
        const info={seat:ctx.seat,round:ctx.round,flowers:ctx.flowers||[],winTile:t};
        if(mcr){
          info.mode='mcr';
          info.lastCopy=((ctx.publicSeen||[])[t]||0)+(discarded===t?1:0)===3;
        }
        const draw=Rules.score(full,ms,{...info,self:true});
        const ron=Rules.score(full,ms,{...info,self:false});
        if(!draw && !ron) continue;
        const points=s=>s?(mcr?s.qualifying:s.fan):-1;
        const self=points(draw), discard=points(ron);
        const w={tile:t,self,discard,left:live[t]};
        if(mcr){
          w.drawPlan=topPattern(draw);
          w.claimPlan=topPattern(ron);
        }
        waits.push(w);
        if(discard>=minimum) discardOuts+=live[t];
        if(self<minimum && discard<minimum) continue;
        const best=Math.max(self,discard);
        bonus+=live[t]*(mcr?Math.log2(1+best):Math.min(7,best));
      }
      improving.push(t);
      outs+=live[t];
    }
    if(mcr){
      let rank,plan='',tip='';
      if(d===0){
        rank=outs?23+2.7*Math.sqrt(outs)+2.5*Math.sqrt(discardOuts)+6*bonus/outs:-36;
        if(outs&&waits.length){
          const strongest=waits.slice().sort((a,b)=>Math.max(b.self,b.discard)-Math.max(a.self,a.discard))[0];
          plan=strongest.self>=strongest.discard?strongest.drawPlan:strongest.claimPlan;
          tip=plan?'With '+name(strongest.tile)+', look for '+plan+'.':'';
        }
      }else{
        const advice=mcrRoute(n,used,ms,tab,d);
        plan=advice.plan;tip=advice.tip;
        rank=-20*d+Math.sqrt(outs)*1.6+advice.weight*[0.45,0.82,1][level];
        if(!outs)rank-=18;
      }
      if(discarded!=null){
      if(!n[discarded])rank+=0.12;
        if(discarded>=27&&!value(discarded,ctx))rank+=0.12;
        if(level===2&&ctx.remaining<23)rank+=(4-live[discarded])*0.5;
      }
      const onlyClaim=d===0&&outs>0&&!waits.some(w=>w.self>=minimum);
      return {tile:discarded,distance:d,improving,outs,waits,rank,plan,tip,discardOuts,onlyClaim};
    }
    const {weight,plan,gap}=route(n,used,ms,tab,d);
    const hard=level===2;
    let rank=-17*d+(hard?weight:weight*0.4)+Math.sqrt(outs)*2.1-gap*(hard?15:level===1?10:4);
    if(d===0) rank+=outs ? 3+Math.sqrt(discardOuts)*2.2+bonus/outs*0.6 : -29-6*Math.max(0,minimum-2);
    else if(!outs) rank-=14;
    if(discarded!=null) {
      if(!n[discarded]) rank+=0.12;
      if(discarded>=27 && !value(discarded,ctx)) rank+=0.13;
      if(hard && ctx.remaining<28) rank+=(4-live[discarded])*0.6;
    }
    return {tile:discarded,distance:d,improving,outs,waits,rank,plan,discardOuts};
  }
  function topPattern(score){
    const patterns=score && score.items||[];
    let top=null;
    for(const a of patterns)if(+a.id!==81&&(!top||a.fan>top.fan))top=a;
    return top?top.name:'';
  }
  function reason(r,tiles) {
    if(r.distance===0) {
      if(!r.outs) return r.waits.length ? 'The shape is ready, but the available finishing tiles need a bonus to reach the minimum.' : 'The shape is ready, but all the finishing tiles are visible. Look for a new wait.';
      const how=r.onlyClaim?'Only a discard meets the minimum here.':r.discardOuts===0 ?
        'Only a self-draw reaches the minimum here.' : r.discardOuts<r.outs ?
        'Ready. Some waits require self-draw.' : 'Ready to win.';
      return how+' '+(r.improving.length>3?r.improving.length+' tile types':r.improving.map(name).join(' or '))+' can finish it ('+r.outs+' unseen).'+(r.tip?' '+r.tip:'');
    }
    const t=r.tile;
    const alone=tiles.filter(x=>x===t).length===1 && (t>=27 || !tiles.some(x=>x!==t && Math.floor(x/9)===Math.floor(t/9) && Math.abs(x-t)<=2));
    if(r.outs===0) return 'All direct improvements are visible. Reshape the hand for a different wait.';
    const why=r.plan?'This keeps a route to '+r.plan+'.'+(r.tip?' '+r.tip:''):alone?(t>=27?'A lone honor cannot form a chow.':'This tile has no partner or close neighbors.'):'This keeps useful groups together.';
    return why+' '+(r.outs===1?'One unseen tile can':r.outs+' unseen tiles can')+(r.distance===1?' leave you one tile from a complete hand.':' move you closer to a complete hand.');
  }
  // Keep the 1.1 search deterministic for callers that supply no policy.
  // Apply the same preference to passing and calling, then charge a danger
  // premium only on actual discards and only for risk above the table floor.
  function applyPolicy(r,tab) {
    const {ctx,mcr}=tab;
    if(!ctx.style)return;
    const ready=r.distance===0&&r.outs>0;
    if(ctx.style==='safe'){
      r.rank+=Math.sqrt(r.outs)*2+Math.sqrt(r.discardOuts)*1.5-4*r.distance;
      if(ready)r.rank+=6;
    }else if(ctx.style==='ambitious'){
      if(ready){
        const best=Math.max(...r.waits.map(w=>Math.max(w.self,w.discard)));
        r.rank+=(mcr?7:6)*Math.log2(1+best);
      }else if(!mcr&&r.outs){
        const f=r.plan&&/full flush|seven pairs/.test(r.plan)?4:r.plan?2:0;
        r.rank+=2.5*f;
      }
    }
    if(r.tile!=null&&ctx.alerts&&ctx.defense){
      const risk=ctx.alerts[r.tile].score;
      const scale=ctx.remaining<26 ? 0.31 : ctx.remaining<52 ? 0.18 : 0.06;
      r.rank-=Math.max(0,risk-20)*ctx.defense*scale*(ready ? 0.72 : 1);
    }
  }
  function best(tiles,ms,tab,level) {
    let pick=null;
    const options=Array.from(new Set(tiles));
    const random=level===0 && Math.random()<0.34;
    if(random) options.splice(0,options.length,options[Math.floor(Math.random()*options.length)]);
    const used=exposed(ms),n=count(tiles);
    const ds=options.map(t=>{ n[t]--; const d=steps(n,used,ms.length,tab.mcr); n[t]++; return d; });
    const low=Math.min(...ds);
    for(let i=0;i<options.length;i++) {
      if(ds[i]>low && low>0 && (level===0 || (!tab.mcr&&tab.minimum<3))) continue;
      const t=options[i], hand=tiles.slice();
      hand.splice(hand.indexOf(t),1);
      const r=evaluate(hand,ms,tab,t,level);
      applyPolicy(r,tab);
      if(level<2) r.rank+=Math.random()*(level===0?8:1.75);
      if(!pick || r.rank>pick.rank) pick=r;
    }
    if(pick) pick.reason=reason(pick,tiles);
    return pick;
  }
  function discard(tiles,ms,ctx,level=2) {
    return best(tiles,ms,table(tiles,ms,ctx),level);
  }
  function claim(tiles,ms,ctx,choices,level=2) {
    const win=choices.find(ch=>ch.type==='win');
    if(win){
      const pattern=ctx.mode==='mcr'&&topPattern(win.score);
      return {choice:win,reason:pattern?'Win with '+pattern+'. Your hand meets the minimum.':'Claim the win. Your hand meets the fan minimum.'};
    }
    const tab=table(tiles,ms,ctx);
    const pass=evaluate(tiles,ms,tab,null,level);
    applyPolicy(pass,tab);
    let pick=null, score=pass.rank+(level===0?-3:1.4);
    for(const ch of choices) {
      const use=ch.tiles.slice(), hand=tiles.slice();
      use.splice(use.indexOf(ch.tile),1);
      for(const t of use) hand.splice(hand.indexOf(t),1);
      const opened=ms.concat({type:ch.type,tiles:ch.tiles,concealed:false,from:ch.from});
      const kong=ch.type==='kong';
      let after=tab;
      if(tab.mcr){
        const publicSeen=Array.from(ctx.publicSeen||Array(34).fill(0));
        for(const t of use)publicSeen[t]++;
        after=prepare(hand,opened,{...tab,ctx:{...ctx,publicSeen}});
      }
      const r=kong?evaluate(hand,opened,after,null,level):best(hand,opened,after,level);
      if(!r) continue;
      if(kong)applyPolicy(r,after);
      let rank=r.rank+(kong?2.2:0)+(ctx.callBias||0);
      if(tab.mcr&&!ms.some(m=>!m.concealed)&&!kong){
        rank-=2.2;
        if(pass.plan&&/(Pairs|Orphans|Gates|Concealed Pungs|Knitted Tiles)/.test(pass.plan)&&r.distance>=pass.distance)rank-=6;
      }
      if(level===0) rank+=Math.random()*10-4;
      if(rank>score) { score=rank; pick={ch,r}; }
    }
    if(!pick) {
      const why=pass.distance===0 && pass.outs ? (tab.mcr&&pass.plan?'You are already waiting to win with '+pass.plan+'.':'Your hand is already waiting for a winning tile.') :
        pass.plan?'Keep your route to '+pass.plan+' open.' :
        pass.outs===1?'One unseen tile can improve your hand.':'Up to '+pass.outs+' unseen tiles can improve the shape you have.';
      return {choice:null,reason:'Pass. '+why};
    }
    const {ch,r}=pick;
    const v=value(ch.tile,ctx)*(tab.mcr?2:1);
    const tip=ch.type==='kong'?'Declare the kong for a replacement draw.':ch.type==='pung' && v?'Take the pung for '+v+(tab.mcr?' points.':' fan.'):ch.type==='pung'?'Take the pung.':'Take the chow.';
    const next=ch.type==='kong'?'':r.distance===0 && r.outs?' Discard '+name(r.tile)+' to be ready to win.':' Then discard '+name(r.tile)+(r.distance<pass.distance?' to get closer to a complete hand.':'.');
    return {choice:ch,reason:tip+next+(tab.mcr&&r.plan?' This keeps '+r.plan+' within reach.':'')};
  }
  function preview(tiles,ms,ctx,index) {
    const hand=tiles.slice(),tile=hand.splice(index,1)[0];
    return evaluate(hand,ms,table(tiles,ms,ctx),tile,2);
  }
  // Compare kong declarations with keeping all four tiles available. This
  // protects knitted patterns, hidden pairs and chows crossing the quad.
  function kong(tiles,ms,ctx,ks){
    if(!ks.length||ctx.remaining===0)return -1;
    const pass=discard(tiles,ms,ctx,2);
    let pick=-1,highest=pass.rank;
    for(let i=0;i<ks.length;i++){
      const {tile:t,type}=ks[i], added=type==='added';
      const fixed=ms.slice(),hand=tiles.slice(),group={type:'kong',tiles:[t,t,t,t],concealed:!added};
      if(added){
        const j=fixed.findIndex(m=>m.type==='pung'&&m.tiles[0]===t);
        if(j<0)continue;
        fixed[j]=group;
      }else fixed.push(group);
      for(let j=0;j<(added?1:4);j++)hand.splice(hand.indexOf(t),1);
      const r=evaluate(hand,fixed,table(hand,fixed,ctx),null,2);
      applyPolicy(r,{ctx,mcr:ctx.mode==='mcr'});
      if(r.distance>pass.distance || (!r.outs&&pass.outs))continue;
      if(r.rank+3>highest){highest=r.rank+3;pick=i}
    }
    return pick;
  }
  // A hint can expose several ways to finish. Here we retain a witness
  // (one legal 14-tile pattern) for each suggestion. This is intentionally
  // separate from the CPU's quicker policy evaluation used on every turn.
  const trail=new Uint16Array(34*250);
  const fitting=[new Int16Array(250),new Int16Array(250)];
  function routes(tiles,ms=[],ctx={},style='balanced'){
    const tab=table(tiles,ms,ctx),{live,mcr}=tab;
    const target=14-ms.length*3,own=count(tiles),used=exposed(ms);
    if(tiles.length!==target||!tiles.length)return [];
    const families=mcr?McrCatalog:Rules.catalog;
    const entries=new Map(families.map(x=>[x.name,x]));
    const hits=new Map();
    const recommended=discard(tiles,ms,{...ctx,style}).tile;
    const safe=style==='safe',bold=style==='ambitious';
    const choices=new Map();
    function candidate(hand,label='',detail='',last=null){
      if(hand.length!==target)return;
      const need=count(hand),keep=[],missing=[],drop=[];
      for(let t=0;t<34;t++){
        if(need[t]>own[t]+live[t])return;
        const n=Math.min(own[t],need[t]);
        for(let i=0;i<n;i++)keep.push(t);
        for(let i=n;i<need[t];i++)missing.push(t);
        for(let i=n;i<own[t];i++)drop.push(t);
      }
      const d=missing.length;
      if(!d||d>8||d>ctx.remaining)return;
      let tile=recommended;
      if(!drop.includes(tile)){
        // Choose among the spare tiles without cannibalizing this route.
        const cost=t=>{
          if(!choices.has(t)){
            const copy=tiles.slice();copy.splice(copy.indexOf(t),1);
            const danger=ctx.alerts?ctx.alerts[t].score:0;
            choices.set(t,steps(count(copy),used,ms.length,mcr)*20+danger*(safe ? 0.18 : 0.04)+(t<27 ? 0.4 : 0));
          }
          return choices.get(t);
        };
        tile=drop.reduce((x,y)=>cost(y)<cost(x)?y:x);
      }
      // A late-stage plan must actually have a qualifying finish under
      // the selected minimum. For example, 6 + two flowers fails MCR 8.
      const winTile=last==null?missing[0]:last;
      if(!missing.includes(winTile))return;
      let sample,qualifying,self;
      for(const draw of [true,false]){
        self=draw;
        sample=Rules.score(hand,ms,{mode:ctx.mode,seat:ctx.seat||0,round:ctx.round||0,
          flowers:ctx.flowers||[],self,winTile,
          lastCopy:mcr&&((ctx.publicSeen||[])[winTile]||0)+(drop.includes(winTile)?1:0)===3});
        qualifying=sample&&(mcr?sample.qualifying:sample.fan);
        if(sample&&qualifying>=tab.minimum)break;
      }
      if(!sample||qualifying<tab.minimum)return;
      const matched=entries.get(label);
      let item=matched&&sample.items.find(x=>x.id===matched.id);
      if(!item){
        item=sample.items.filter(x=>mcr?
          x.id!==81&&x.id!==80&&x.id!==56&&x.id!==62&&x.id<77:
          ['Hands','Honors','Limits'].includes(Rules.catalog.find(e=>e.id===x.id)?.category))
          .sort((a,b)=>b.fan-a.fan)[0];
        if(!item)return;
        detail='';
      }
      let entry=mcr?McrCatalog[item.id-1]:Rules.catalog.find(x=>x.id===item.id);
      if(mcr&&item.id===57&&item.fan===6){
        entry={...entry,name:item.name,fan:6};
        detail='Keep one kong concealed and the other exposed.';
      }
      if(!entry)return;
      const scarcity=missing.reduce((v,t)=>v+1/live[t],0);
      const points=mcr?entry.fan:3*entry.fan;
      const rank=(safe?2.3:bold?7.3:4.7)*Math.log2(1+points)-
        d*(safe?25:bold?9:15)-scarcity*1.6+(tile===recommended?2.5:0);
      const prior=hits.get(entry.name);
      if(prior&&prior.rank>=rank)return;
      const pairs=entry.name==='Seven Pairs'||entry.name==='Seven Shifted Pairs';
      const progress=pairs?count(keep).reduce((a,n)=>a+(n>>1),0)+' / 7 pairs':(14-d)+' / 14 tiles';
      hits.set(entry.name,{name:entry.name,id:mcr?entry.id:0,value:entry.fan,progress,
        rank,score:qualifying,distance:d,tile,keep,missing,winTile,self,reason:detail||entry.description,style});
    }
    // Complete the required tiles with an exact number of free sets and
    // possibly the eyes. Break ties in favor of draws with more unseen copies.
    function shape(label,detail='',base=[],mask=null,kind=0,pairNeeded=true){
      if(label&&!entries.has(label))return;
      const fixed=count(base),k=(target-base.length-(pairNeeded?2:0))/3;
      if(!Number.isInteger(k)||k<0)return;
      if(!k&&!pairNeeded){candidate(base,label,detail);return}
      const end=2*k+Number(pairNeeded);
      let cur=fitting[0],next=fitting[1];
      cur.fill(-1);cur[0]=0;
      for(let t=0;t<34;t++){
        const free=own[t]+live[t]-fixed[t];
        if(free<0)return;
        const available=Math.max(0,own[t]-fixed[t]);
        const cap=mask&&!mask[t]?0:free;
        const es=constrained[kind][t>=27?9:t%9];
        next.fill(-1);
        for(let j=0;j<es.length;j+=3){
          const a=es[j],b=es[j+1],take=es[j+2];
          if(cur[a]<0||take>cap||b%10>end||(t%9===0&&a>=10))continue;
          const kept=Math.min(available,take);
          const points=cur[a]+kept*128+(take-kept)*live[t];
          if(points>next[b]){
            next[b]=points;
            trail[t*250+b]=a+take*256;
          }
        }
        const tmp=cur;cur=next;next=tmp;
      }
      if(cur[end]<0)return;
      let state=end;
      const hand=base.slice();
      for(let t=33;t>=0;t--){
        const step=trail[t*250+state];
        for(let j=step>>8;j;j--)hand.push(t);
        state=step&255;
      }
      candidate(hand,label,detail);
    }
    // Start with exact waits when already close, including unusual shapes.
    for(const t of new Set(tiles)){
      const after=tiles.slice();
      after.splice(after.indexOf(t),1);
      if(steps(count(after),used,ms.length,mcr)!==0)continue;
      for(let z=0;z<34;z++)if(live[z])candidate(after.concat(z),'','',z);
    }
    shape('');
    if(ms.every(m=>m.type==='chow'))shape('All Chows','',[],null,3);
    if(ms.every(m=>m.type!=='chow'))shape('All Pungs','',[],null,4);
    if(ms.every(m=>m.tiles.some(t=>t<27&&t%9===4)))shape('All Fives','',[],null,1);
    if(ms.every(m=>m.tiles.some(t=>t>=27||t%9===0||t%9===8)))shape('Outside Hand','',[],null,2);
    for(const sp of restricted)if(!used.some((v,i)=>v&&!sp.mask[i]))shape(sp.title,sp.tip,[],sp.mask);
    const sets=mcr?tab.goals.sets:possibleSets(ms,used,own,live);
    for(const {sp,keys,need} of sets){
      const base=keys.flatMap(t=>Array(need[t]).fill(t));
      shape(sp.title,sp.detail,base,null,0,sp.eye==null);
    }
    if(!ms.length){
      const slots=[];
      for(let t=0;t<34;t++)for(let j=0;j<(mcr?2:1);j++){
        if(own[t]+live[t]<2*j+2)break;
        slots.push({t,weight:Math.max(0,Math.min(2,own[t]-2*j))*100+live[t]-j});
      }
      slots.sort((a,b)=>b.weight-a.weight);
      candidate(slots.slice(0,7).flatMap(x=>pair(x.t)),'Seven Pairs');
      for(const t of orphans)candidate(orphans.concat(t),'Thirteen Orphans');
      for(let s=0;s<27;s+=9){
        const gates=[0,0,0,1,2,3,4,5,6,7,8,8,8].map(t=>s+t);
        for(let i=0;i<9;i++)candidate(gates.concat(s+i),'Nine Gates','',s+i);
        if(mcr)for(let start=0;start<3;start++){
          const shifted=Array.from({length:7},(_,i)=>pair(s+start+i)).flat();
          candidate(shifted,'Seven Shifted Pairs');
        }
      }
    }
    if(mcr&&ms.length<2){
      const collect=(a,k)=>a.filter(t=>own[t]+live[t]>0).sort((a,b)=>
        Number(!!own[b])-Number(!!own[a])||live[b]-live[a]).slice(0,k);
      for(const pat of knits){
        const detail='Collect '+knitNote(pat)+'.';
        shape('Knitted Straight',detail,pat);
        if(!ms.length)for(const nh of [5,6,7]){
          candidate(collect(winds.concat(dragons),nh).concat(collect(pat,14-nh)),
            nh===7?'Greater Honors and Knitted Tiles':'Lesser Honors and Knitted Tiles',
            'Keep '+nh+' different honors and '+(14-nh)+' different tiles from '+knitNote(pat)+'.');
        }
      }
    }
    const sorted=Array.from(hits.values()).sort((a,b)=>b.rank-a.rank);
    const answers=[],versions=new Set();
    for(const item of sorted){
      const key=item.missing.join(',')+'/'+item.keep.join(',');
      if(versions.has(key))continue;
      versions.add(key);
      answers.push(item);
      if(answers.length===3)break;
    }
    return answers;
  }

  globalThis.Strategy={distance,discard,claim,preview,kong,routes};
})();
