/*
 * Hong Kong Old Style house table. Each entry supplies both the score
 * and its explanation. See the Central Florida Mahjong scoring sheet:
 * https://www.cflmahjong.org/wp-content/uploads/2021/09/Mahjong-Hands-Fan-Scoring.pdf
 */
(function () {
  'use strict';
  const catalog = [];
  const byId = Object.create(null);
  const LIMIT = 13;
  const pair = n => [n,n];
  const pung = n => [n,n,n];
  const kong = n => [n,n,n,n];
  const chow = n => [n,n+1,n+2];
  const orphans = [0,8,9,17,18,26,27,28,29,30,31,32,33];
  const add = (id,name,fan,category,description,example) => {
    const item = {id,name,fan,category,description,example};
    byId[id] = item;
    catalog.push(item);
  };
  const basics = (id,name,fan,description,example) =>
    add(id,name,fan,'Hands',description,example);
  const honors = (id,name,fan,description,example) =>
    add(id,name,fan,'Honors',description,example);
  const flower = (id,name,fan,description,example) =>
    add(id,name,fan,'Flowers',description,example);
  const finish = (id,name,description,example) =>
    add(id,name,1,'Winning',description,example);
  const limit = (id,name,description,example) =>
    add(id,name,LIMIT,'Limits',description,example);

  const ordinary = [chow(0),chow(12),pung(22),chow(24),pair(14)];
  const plainChows = [chow(0),chow(3),chow(12),chow(24),pair(19)];
  const triples = [pung(0),pung(5),pung(13),pung(21),pair(29)];
  basics('chicken','Chicken Hand',0,
    'Four sets and a pair, with no scoring patterns or bonuses. Only a table with a zero minimum allows this win.',ordinary);
  basics('chows','All Chows',1,
    'Make four runs and a pair of numbered tiles. Winds and dragons cannot be the pair here.',plainChows);
  basics('pungs','All Pungs',3,
    'Use four identical-tile sets and a pair. Kongs work just like pungs for this pattern.',triples);
  basics('half','Half Flush',3,
    'Combine one numbered suit with at least one wind or dragon. The pair counts too.',
    [chow(10),pung(15),chow(15),pung(28),pair(32)]);
  basics('seven','Seven Pairs',4,
    'Collect seven different pairs without declaring any sets. Four of one tile cannot stand in for two pairs.',
    [0,3,11,15,22,27,31].map(pair));
  basics('full','Full Flush',6,
    'Every tile belongs to the same numbered suit. Leave out all winds and dragons.',
    [chow(18),chow(19),pung(22),chow(24),pair(23)]);

  honors('dragon','Dragon Pung',1,
    'Score once per pung or kong of red, green or white dragons. A dragon pair alone earns nothing.',
    [pung(31)]);
  honors('seat','Seat Wind',1,
    'Make a pung or kong of your own wind. East is the dealer, followed by South, West and North.',
    [pung(28)]);
  honors('round','Round Wind',1,
    'Make a pung or kong of the current round wind. If it is also your seat wind, score both bonuses.',
    [pung(27)]);
  honors('littleDragons','Little Three Dragons',4,
    'Make two different dragon pungs or kongs and pair the remaining dragon. This replaces the individual dragon bonuses.',
    [pung(31),pung(32),chow(0),chow(22),pair(33)]);

  flower('none','No Flowers or Seasons',1,
    'Win without collecting a single flower or season. Every player starts with this possibility.',ordinary);
  flower('flower','Seat Flower',1,
    'Collect the flower numbered for your seat. East is 1, South 2, West 3 and North 4.',[[34]]);
  flower('season','Seat Season',1,
    'Collect your matching season. Spring is East, summer South, autumn West and winter North.',[[38]]);
  flower('flowers','All Flowers',2,
    'Collect all four flowers. This replaces the seat flower bonus. You still need a winning hand.',[[34,35,36,37]]);
  flower('seasons','All Seasons',2,
    'Collect all four seasons. This replaces the seat season bonus. You still need a winning hand.',[[38,39,40,41]]);

  finish('self','Self-Drawn Win',
    'Draw the tile you need yourself, including on a replacement draw. Each opponent pays double.',ordinary);
  finish('lastDraw','Last Tile Draw',
    'Win on the last playable draw from the wall. Also score the self-draw bonus.',plainChows);
  finish('lastDiscard','Last Tile Discard',
    'Claim the discard immediately after the final playable draw to complete your hand.',ordinary);
  finish('rob','Robbing the Kong',
    'Win by claiming the fourth tile as another player adds it to an exposed pung. The kong is canceled.',[pung(33),[33]]);
  finish('replacement','Out on Replacement',
    'Declare a kong and win on its replacement draw. This stacks with the self-draw bonus.',
    [kong(0),chow(3),chow(9),pung(24),pair(30)]);

  limit('orphans','Thirteen Orphans',
    'Keep one 1 and one 9 from each suit, all four winds and all three dragons. Duplicate any one of these 13 tiles. No declared sets.',
    [[0,8],[9,17],[18,26],[27,28,29,30],[31,32,33],[33]]);
  limit('gates','Nine Gates',
    'Hold 1112345678999 in a single suit before winning, with no declared sets. Any tile in that suit completes the hand.',
    [pung(0),chow(1),[4],chow(5),pung(8),[4]]);
  limit('concealed','Four Concealed Pungs',
    'Build four pungs or concealed kongs without claiming a discard. Draw the winning tile yourself.',triples);
  limit('kongs','Four Kongs',
    'Declare four kongs, then complete a pair. The four replacement draws give this hand 18 physical tiles.',
    [kong(2),kong(13),kong(21),kong(27),pair(31)]);
  limit('bigDragons','Big Three Dragons',
    'Make a pung or kong of each dragon color, plus one more set and any legal pair.',
    [pung(31),pung(32),pung(33),chow(14),pair(4)]);
  limit('littleWinds','Little Four Winds',
    'Make pungs or kongs of three different winds. Use the fourth wind as your pair.',
    [pung(27),pung(28),pung(30),chow(14),pair(29)]);
  limit('bigWinds','Big Four Winds',
    'Make a pung or kong of every wind, then add a pair.',
    [pung(27),pung(28),pung(29),pung(30),pair(4)]);
  limit('honors','All Honors',
    'Use only winds and dragons. This can also be seven distinct honor pairs.',
    [pung(27),pung(28),pung(31),pung(32),pair(30)]);
  limit('terminals','All Terminals',
    'Every tile, including the pair, must be a 1 or a 9 from a numbered suit.',
    [pung(0),pung(8),pung(9),pung(17),pair(26)]);
  limit('jade','Jade Dragon',
    'Combine a green dragon pung or kong with three bamboo pungs or kongs and a bamboo pair.',
    [pung(32),pung(10),pung(13),pung(15),pair(17)]);
  limit('ruby','Ruby Dragon',
    'Combine a red dragon pung or kong with three character pungs or kongs and a character pair.',
    [pung(31),pung(1),pung(4),pung(6),pair(8)]);
  limit('pearl','Pearl Dragon',
    'Combine a white dragon pung or kong with three dot pungs or kongs and a dot pair.',
    [pung(33),pung(19),pung(22),pung(24),pair(26)]);
  limit('heaven','Blessing of Heaven',
    'As East, win immediately with the opening hand before making any calls or discards.',ordinary);
  limit('earth','Blessing of Earth',
    'As a non-dealer, complete your hand by claiming the dealer’s very first discard.',plainChows);

  function units(fan) {
    return fan >= 10 ? 64 : fan >= 7 ? 32 : fan >= 4 ? 16 : 1 << fan;
  }
  function flowerIds(flowers,seat) {
    if (!flowers.length) return ['none'];
    const ids = [];
    if ([34,35,36,37].every(t=>flowers.includes(t))) ids.push('flowers');
    else if (flowers.includes(34+seat)) ids.push('flower');
    if ([38,39,40,41].every(t=>flowers.includes(t))) ids.push('seasons');
    else if (flowers.includes(38+seat)) ids.push('season');
    return ids;
  }
  function flowersFan(flowers=[],seat=0) {
    return flowerIds(flowers,seat).reduce((sum,id)=>sum+byId[id].fan,0);
  }

  // Group a completed hand all possible ways. In each branch the smallest
  // remaining tile must form a pair, a pung, or the start of a chow.
  function score(tiles, melds=[], context={}) {
    if (melds.length>4 || tiles.length + 3*melds.length !== 14) return null;
    const counts = new Uint8Array(34);
    const total = new Uint8Array(34);
    for (const t of tiles) {
      if (!Number.isInteger(t) || t<0 || t>=34 || ++counts[t]>4) return null;
      total[t]++;
    }
    const fixed = [];
    for (const m of melds) {
      if (!m.tiles || m.tiles.length !== (m.type==='kong' ? 4 : 3)) return null;
      for (const t of m.tiles) {
        if (!Number.isInteger(t) || t<0 || t>=34 || ++total[t]>4) return null;
      }
      const g = m.tiles.slice().sort((a,b)=>a-b);
      if (m.type==='chow') {
        if (g[0]>=27 || g[0]%9>6 || g[1]!==g[0]+1 || g[2]!==g[0]+2) return null;
      } else if ((m.type!=='kong' && m.type!=='pung') || g[0]!==g[g.length-1]) return null;
      fixed.push(g);
    }

    const {seat=0,round=0,flowers=[],self=false,winTile=tiles[tiles.length-1],
      last=false,afterKong=false,rob=false,heaven=false,earth=false} = context;
    let best = null, bestRaw = -1;
    const sets = fixed.slice();
    function evaluate(groups, kind, eye) {
      const bonuses = [], limits = [];
      const all = [];
      for (let t=0;t<34;t++) if (total[t]) all.push(t);
      const suits = new Set(all.filter(t=>t<27).map(t=>Math.floor(t/9)));
      const suit = Math.floor(all[0]/9);
      const hasHonors = all[all.length-1] >= 27;
      if (kind==='orphans') limits.push('orphans');
      if (kind==='seven') bonuses.push('seven');
      if (suits.size===0) limits.push('honors');
      if (!hasHonors && all.every(t=>t%9===0 || t%9===8)) limits.push('terminals');
      if (suits.size===1) {
        bonuses.push(hasHonors ? 'half' : 'full');
        if (!hasHonors && !melds.length && all.includes(winTile) &&
            [3,1,1,1,1,1,1,1,3].every((n,r)=>{
              const tile = suit*9+r;
              return total[tile]===n+Number(tile===winTile);
            })) limits.push('gates');
      }
      if (kind==='ordinary') {
        const triples = sets.filter(g=>g[0]===g[1]).map(g=>g[0]);
        const dragons = triples.filter(t=>t>=31);
        const winds = triples.filter(t=>t>=27 && t<=30);
        if (!triples.length && eye<27) bonuses.push('chows');
        if (triples.length===4) {
          bonuses.push('pungs');
          if (melds.length===4 && melds.every(m=>m.type==='kong')) limits.push('kongs');
          if (suits.size===1 && eye<27 && !winds.length && dragons.length===1 && dragons[0]===31+suit)
            limits.push(['ruby','jade','pearl'][suit]);
        }
        if (dragons.length===3) limits.push('bigDragons');
        else if (dragons.length===2 && eye>=31) bonuses.push('littleDragons');
        else for (const t of dragons) bonuses.push('dragon');
        if (winds.length===4) limits.push('bigWinds');
        else if (winds.length===3 && eye>=27 && eye<=30) limits.push('littleWinds');
        if (winds.includes(27+seat)) bonuses.push('seat');
        if (winds.includes(27+round)) bonuses.push('round');
        if (triples.length===4 && self && melds.every(m=>m.concealed)) limits.push('concealed');
      }
      if (!melds.length && heaven && seat===0 && self) limits.unshift('heaven');
      if (!melds.length && earth && seat!==0 && !self) limits.unshift('earth');
      bonuses.push(...flowerIds(flowers,seat));
      if (self) bonuses.push('self');
      if (last && !rob) bonuses.push(self ? 'lastDraw' : 'lastDiscard');
      if (afterKong && self) bonuses.push('replacement');
      if (rob && !self) bonuses.push('rob');
      if (!bonuses.length) bonuses.push('chicken');

      // One limit takes precedence. Ordinary patterns may stack up to the cap.
      const ids = limits.length ? limits.slice(0,1) : bonuses;
      const items = ids.map(id=>({id,name:byId[id].name,fan:byId[id].fan}));
      const raw = items.reduce((sum,item)=>sum+item.fan,0);
      if (!best || (limits.length && !best.limit) || (!best.limit && raw>bestRaw)) {
        bestRaw = raw;
        best = {fan:Math.min(LIMIT,raw),items,groups,limit:!!limits.length};
      }
    }

    if (!fixed.length) {
      if (orphans.every(t=>counts[t])) {
        const groups = orphans.map(t=>counts[t]===2 ? pair(t) : [t]);
        if (groups.some(g=>g.length===2)) {
          evaluate(groups,'orphans');
          return best;
        }
      }
      if (counts.every(n=>n===0 || n===2)) {
        const groups = [];
        for (let i=0;i<34;i++) if (counts[i]) groups.push(pair(i));
        evaluate(groups,'seven');
      }
    }
    function visit(i,eye) {
      while (i<34 && counts[i]===0) i++;
      if (i===34) {
        if (eye!==-1 && sets.length===4) evaluate(sets.concat([pair(eye)]),'ordinary',eye);
        return;
      }
      const n = counts[i];
      if (n>=2 && eye===-1) {
        counts[i]-=2;
        visit(i,i);
        counts[i]+=2;
      }
      if (n>=3) {
        counts[i]-=3;
        sets.push(pung(i));
        visit(i,eye);
        sets.pop();
        counts[i]+=3;
      }
      if (i<27 && i%9<7 && counts[i+1] && counts[i+2]) {
        counts[i]--; counts[i+1]--; counts[i+2]--;
        sets.push(chow(i));
        visit(i,eye);
        sets.pop();
        counts[i]++; counts[i+1]++; counts[i+2]++;
      }
    }
    visit(0,-1);
    return best;
  }
  globalThis.Rules = {score,catalog,units,flowersFan};
})();

// Competition mode uses the packaged, offline WMO scorer. See engine/ for source.
(function(){
  'use strict';
  const classic=Rules.score;
  let core,io;
  function bind(instance){
    core=instance.exports;
    io=new Uint8Array(core.memory.buffer,core.buffer(),208);
  }
  async function init(){
    if(!core)bind((await WebAssembly.instantiate(JadeModule,{})).instance);
  }
  function specialGroups(tiles,melds,flags,winTile){
    const sorted=tiles.slice().sort((a,b)=>a-b);
    if(flags[6]||flags[19])return Array.from({length:7},(_,i)=>sorted.slice(i*2,i*2+2));
    if(flags[7]||flags[20]||flags[34]){
      return [0,1,2,3,4].map(s=>sorted.filter(t=>t<27?Math.floor(t/9)===s:t<31?s===3:s===4)).filter(a=>a.length);
    }
    if(flags[35]){
      for(const perm of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
        let run=perm.map((r,s)=>[0,3,6].map(k=>s*9+r+k));
        const pool=sorted.slice();
        if(!run.flat().every(t=>{const i=pool.indexOf(t);if(i<0)return false;pool.splice(i,1);return true}))continue;
        if(melds.length)return run.concat([melds[0].tiles,pool]);
        for(let i=1;i<pool.length;i++)if(pool[i]===pool[i-1]){
          const rest=pool.slice(),pair=rest.splice(i-1,2);
          if(rest[0]===rest[2]||(rest[0]<27&&rest[0]%9<=6&&rest[0]+1===rest[1]&&rest[1]+1===rest[2]))return run.concat([rest,pair]);
        }
      }
    }
    if(flags[4]){
      sorted.splice(sorted.indexOf(winTile),1);
      return [sorted.slice(0,3),sorted.slice(3,10),sorted.slice(10),[winTile]];
    }
    return melds.map(m=>m.tiles).concat([sorted]);
  }
  function competition(tiles,ms,ctx){
    if(tiles.length+3*ms.length!==14||ms.length>4)return null;
    if(!core)bind(new WebAssembly.Instance(new WebAssembly.Module(JadeModule)));
    const win=ctx.winTile==null?tiles[tiles.length-1]:ctx.winTile;
    const skip=tiles.lastIndexOf(win);
    if(skip<0)return null;
    const counts=new Uint8Array(34);
    const valid=t=>Number.isInteger(t)&&t>=0&&t<34&&++counts[t]<=4;
    io[0]=ms.length;io[1]=win;io[2]=ctx.seat||0;io[3]=ctx.round||0;
    io[4]=(ctx.self?1:0)|(ctx.lastCopy&&!ctx.rob?2:0)|((ctx.self?ctx.afterKong:ctx.rob)?4:0)|(ctx.last&&!ctx.rob?8:0)|(ctx.heaven?16:0);
    io[5]=(ctx.flowers||[]).length;
    for(let i=0,k=6;i<tiles.length;i++){
      if(!valid(tiles[i]))return null;
      if(i!==skip)io[k++]=tiles[i];
    }
    for(let i=0;i<ms.length;i++){
      const m=ms[i],a=m.tiles;
      const type=m.type==='chow'?1:m.type==='pung'?2:m.type==='kong'?3:0;
      if(!type||!a||a.length!==(type===3?4:3)||!a.every(valid))return null;
      const low=Math.min(...a),j=20+i*3;
      if(type===1?(low>=27||low%9>6||!a.includes(low+1)||!a.includes(low+2)):a.some(t=>t!==low))return null;
      io[j]=type;io[j+1]=type===1?low+1:low;io[j+2]=m.concealed?0:1;
    }
    const fan=core.score();
    if(fan<=0)return null;
    const flags=io.subarray(32,115), items=[];
    for(let i=1;i<=82;i++){
      if(!flags[i])continue;
      const id=i===82?57:i, n=flags[i];
      const name=(i===82?'One Concealed & One Melded Kong':McrCatalog[id-1].name)+(n>1?' × '+n:'');
      items.push({id,name,fan:n*io[115+i],count:n});
    }
    items.sort((a,b)=>b.fan-a.fan||a.id-b.id);
    let groups=[];
    if(io[198]){
      for(let j=198;j<208;j+=2){
        const type=io[j],t=io[j+1];
        groups.push(type===1?[t-1,t,t+1]:Array(type===3?4:type===2?3:2).fill(t));
      }
    }else groups=specialGroups(tiles,ms,flags,win);
    return {fan,qualifying:fan-io[5],items,groups,limit:false};
  }
  function sample(entry){
    const ctx=entry.case,ms=[],tiles=[];
    entry.example.forEach((a,i)=>{
      const concealed=ctx.melds.includes(~i);
      if(concealed||ctx.melds.includes(i))ms.push({tiles:a.slice(),type:a.length===4?'kong':a[0]===a[1]?'pung':'chow',concealed,from:1});
      else tiles.push(...a);
    });
    return {tiles,ms,ctx:{...ctx,mode:'mcr'}};
  }
  Rules.init=init;
  Rules.sample=sample;
  Rules.score=(tiles,ms=[],ctx={})=>ctx.mode==='mcr'?competition(tiles,ms,ctx):classic(tiles,ms,ctx);
})();
