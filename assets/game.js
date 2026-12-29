/* One serializable table. Decisions are separated from timed UI events so
   pausing, opening a guide and restoring a game all use the same path. */
(function(){
  'use strict';
  const roster = ['You','Lin','Mei','Bo'];
  const names = roster.slice();
  function syncNames(g){for(let i=0;i<4;i++)names[i]=g.players[i].name}
  const winds = ['East','South','West','North'];
  const seat = (g,i) => (i+4-g.dealer)%4;
  const mcr = g => g.config.mode==='mcr';
  const left = g => mcr(g)?g.wall.length:Math.max(0,g.wall.length-16);
  // WMO Appendix 4. Each row gives the four people in E, S, W, N order
  // at the start of a round. Rotate the view so the human stays below.
  const roundSeats=[[0,1,2,3],[1,0,3,2],[2,3,1,0],[3,2,0,1]];
  function seating(config,index){
    const row=roundSeats[config.mode==='mcr'?Math.floor(index/4):0];
    const home=row.indexOf(0);
    return {dealer:(index+4-home)%4,order:row.slice(home).concat(row.slice(0,home)).map(k=>roster[k])};
  }
  const numberSort = (a,b) => a-b;
  function wall(){
    const a=Array.from({length:144},(_,j)=>j<136?j>>2:j-102);
    for(let i=143;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function visible(g){
    const seen=Array(34).fill(0);
    for(const pl of g.players){
      for(const t of pl.river) seen[t]++;
      for(const m of pl.melds) if(!m.concealed||!mcr(g))for(const t of m.tiles)seen[t]++;
    }
    if(g.offer && g.offer.rob) seen[g.offer.tile]++;
    return seen;
  }
  function context(g,i){
    const p=g.players[i],publicSeen=visible(g),seen=publicSeen.slice();
    for(const t of p.hand)seen[t]++;
    if(mcr(g))for(const m of p.melds)if(m.concealed)for(const t of m.tiles)seen[t]++;
    return {mode:g.config.mode,round:g.round,seat:seat(g,i),flowers:p.flowers,minimum:g.config.minimum,
      remaining:left(g),seen,publicSeen};
  }
  const qualifies=(g,s)=>(mcr(g)?s.qualifying:s.fan)>=g.config.minimum;
  function score(g,i,self){
    const p=g.players[i],tile=self?g.drawn:g.offer.tile;
    if(tile==null) return null;
    const rob=!self&&g.offer.rob;
    return Rules.score(self?p.hand:p.hand.concat(tile),p.melds,{
      mode:g.config.mode,
      seat:seat(g,i),round:g.round,flowers:p.flowers,self,winTile:tile,
      // The discarded winner is already present in the river.
      lastCopy:mcr(g)&&!rob&&visible(g)[tile]===(self?3:4),
      last:left(g)===0,afterKong:self&&g.replacement,rob,
      heaven:self&&g.discards===0&&!g.kongs,earth:!self&&!rob&&g.discards===1&&!g.kongs
    });
  }
  function record(g,who,what,tile=null){
    g.log.push({who,what,tile});
  }
  function take(g,i,tail=false){
    const p=g.players[i];
    while(left(g)>0){
      const t=tail?g.wall.pop():g.wall.shift();
      if(t<34){
        p.hand.push(t);
        return t;
      }
      p.flowers.push(t);
      record(g,i,'collected',t);
      tail=true;
    }
    return null;
  }
  function draw(g,i,afterKong=false){
    const p=g.players[i];
    g.turn=i; g.phase='move';g.offer=null;
    const flowersBefore=p.flowers.length;
    p.passed=[];
    g.drawn=take(g,i,afterKong);
    // Only the immediate kong replacement gets the 8-point bonus.
    g.replacement=afterKong&&(!mcr(g)||flowersBefore===p.flowers.length);
    if(g.drawn==null) return settle(g);
    g.score=score(g,i,true);
  }
  function deal(config,prev=null){
    const competition=config.mode==='mcr';
    const index=prev?prev.index+Number(competition || prev.end.winner!==prev.dealer || config.length===1):0;
    const {order,dealer}=seating(config,index);
    const g={version:1,config,index,round:Math.floor(index/4),dealer,
      repeat:prev&&index===prev.index?prev.repeat+1:0,handNo:prev?prev.handNo+1:1,
      players:order.map(name=>({name,points:prev?prev.players.find(p=>p.name===name).points:competition?0:500,
      hand:[],melds:[],flowers:[],river:[],passed:[]})),
      wall:wall(),log:[],discards:0,kongs:0,end:null,latest:null};
    syncNames(g);
    for(let block=0;block<4;block++){
      for(let j=0;j<4;j++){
        for(let k=0;k<(block===3?1:4);k++) take(g,(g.dealer+j)%4);
      }
    }
    for(const p of g.players) p.hand.sort(numberSort);
    draw(g,g.dealer);
    return g;
  }
  function settle(g,winner=-1,s=null,from=-1){
    const delta=[0,0,0,0], self=from===-1, winTile=s?(self?g.drawn:g.offer.tile):null;
    const rob=!!(s&&!self&&g.offer.rob);
    if(s){
      if(!self){
        if(!rob)g.players[from].river.pop();
        g.players[winner].hand.push(winTile);
      }
      const unit=mcr(g)?8:Rules.units(s.fan);
      for(let i=0;i<4;i++)if(i!==winner){
        const paysHand=self||i===from;
        delta[i]=mcr(g)?-unit-(paysHand?s.fan:0):-unit*(paysHand?2:1);
        delta[winner]-=delta[i];
      }
      g.players.forEach((p,i)=>{p.points+=delta[i]});
      record(g,winner,self?'won by self-draw':rob?'robbed the kong':'won on',winTile);
    }
    const next=g.index+Number(mcr(g)||winner!==g.dealer);
    const final=g.config.length===1 || next>=g.config.length;
    const upcoming=final?null:seating(g.config,next);
    const nextName=upcoming?upcoming.order[upcoming.dealer]:null;
    g.end={winner,score:s,delta,from,winTile,rob,final,nextName};
    g.phase='end'; g.offer=null;g.latest=null;g.score=null;
  }
  function takeOut(p,t){
    const n=p.hand.indexOf(t);
    if(n===-1)throw Error('Missing tile');
    p.hand.splice(n,1);
  }
  function kongs(g){
    if(g.phase!=='move'||g.drawn==null||left(g)===0)return [];
    const p=g.players[g.turn],c=[];
    for(const t of new Set(p.hand)){
      if(p.hand.filter(x=>x===t).length===4)c.push({type:'concealed',tile:t});
      if(p.melds.some(m=>m.type==='pung'&&m.tiles[0]===t))c.push({type:'added',tile:t});
    }
    return c;
  }
  function kong(g,n){
    const action=kongs(g)[n];
    if(!action)return;
    const {tile,type}=action,i=g.turn,p=g.players[i];
    takeOut(p,tile);
    p.hand.sort(numberSort);g.latest=null;
    if(type==='added'){
      record(g,i,'offered an added kong',tile);
      offer(g,i,tile,true);
    }else{
      for(let k=0;k<3;k++)takeOut(p,tile);
      p.melds.push({type:'kong',tiles:Array(4).fill(tile),from:i,concealed:true});
      g.kongs++;
      record(g,i,'declared a concealed kong',mcr(g)&&i!==0?null:tile);
      draw(g,i,true);
    }
  }
  function claims(g,i,tile,from){
    const h=g.players[i].hand,choices=[];
    const count=h.filter(x=>x===tile).length;
    if(count>=2)choices.push({type:'pung',tile,tiles:Array(3).fill(tile)});
    if(count===3)choices.push({type:'kong',tile,tiles:Array(4).fill(tile)});
    if(tile<27 && (from+1)%4===i){
      for(let a=tile-2;a<=tile;a++){
        if(a<0||a%9>6) continue;
        const tiles=[a,a+1,a+2];
        if(tiles.every(t=>t===tile||h.includes(t)))choices.push({type:'chow',tile,tiles});
      }
    }
    return choices;
  }
  const priority=a=>!a?0:a.type==='win'?3:a.type==='chow'?1:2;
  function offer(g,from,tile,rob){
    g.phase='call';g.drawn=null;g.score=null;
    const o=g.offer={tile,from,rob,choices:[],short:null,bot:null};
    // Winners in seat order, then pungs and kongs, then the next seat's chow.
    for(let n=1;n<4;n++){
      const i=(from+n)%4;
      if(!mcr(g)&&g.players[i].passed.includes(tile))continue;
      const s=score(g,i,false);
      if(!s)continue;
      if(!qualifies(g,s)){
        if(i===0)o.short=s;
      }else if(i===0){
        o.choices.push({type:'win',tile,score:s});
      }else{
        o.bot={i,choice:{type:'win',tile,score:s}};
        break;
      }
    }
    if(left(g)>0 && !rob && !o.bot){
      for(let n=1;n<4;n++){
        const i=(from+n)%4,c=claims(g,i,tile,from);
        if(!c.length)continue;
        if(!i){o.choices.push(...c);continue;}
        const p=g.players[i];
        const a=(globalThis.Coach?Coach.botClaim(g,i,c):Strategy.claim(p.hand,p.melds,context(g,i),c,g.config.difficulty)).choice;
        if(a && (!o.bot || priority(a)>priority(o.bot.choice)))o.bot={i,choice:a};
      }
    }
    if(o.bot){
      o.choices=o.choices.filter(c=>priority(c)>=priority(o.bot.choice));
      if(o.bot.choice.type==='win')o.short=null;
    }
  }
  function discard(g,n){
    if(g.phase!=='move')return;
    const i=g.turn,p=g.players[i];
    if(n<0||n>=p.hand.length||!Number.isInteger(n))return;
    const t=p.hand.splice(n,1)[0];
    p.hand.sort(numberSort);
    p.river.push(t);
    g.discards++;g.latest={i,t};
    record(g,i,'discarded',t);
    offer(g,i,t,false);
  }
  function resolve(g,index=-1){
    if(g.phase!=='call')return;
    const o=g.offer, {from,tile,rob}=o;
    let chosen=o.choices[index], i=0;
    if(!mcr(g)&&o.choices.some(c=>c.type==='win')&&(!chosen||chosen.type!=='win'))g.players[0].passed.push(tile);
    if(o.bot&&priority(o.bot.choice)>priority(chosen)){i=o.bot.i;chosen=o.bot.choice}
    if(!chosen){
      if(rob){
        const m=g.players[from].melds.find(m=>m.type==='pung'&&m.tiles[0]===tile);
        m.type='kong';m.tiles.push(tile);g.kongs++;
        record(g,from,'added to a pung',tile);
        return draw(g,from,true);
      }
      return draw(g,(from+1)%4);
    }
    if(chosen.type==='win')return settle(g,i,chosen.score,from);
    const p=g.players[i],type=chosen.type,tiles=chosen.tiles.slice();
    g.players[from].river.pop();
    const rest=tiles.slice();rest.splice(rest.indexOf(tile),1);
    rest.forEach(t=>takeOut(p,t));
    p.melds.push({type,tiles,from,concealed:false});
    record(g,i,'called '+type,tile);
    g.latest=null;g.score=null;g.turn=i;g.offer=null;g.phase='move';g.drawn=null;g.replacement=false;
    if(type==='kong'){g.kongs++;draw(g,i,true)}
  }
  const canWin=g=>g.phase==='move'&&g.score&&qualifies(g,g.score);
  const waiting=g=>g.phase==='move'?g.turn===0:g.phase==='call'?!!(g.offer.choices.length||g.offer.short):true;
  function win(g){
    if(canWin(g))settle(g,g.turn,g.score);
  }
  function step(g){
    if(waiting(g))return;
    if(g.phase==='call')return resolve(g);
    if(canWin(g))return win(g);
    const p=g.players[g.turn],level=g.config.difficulty;
    const ks=kongs(g);
    if(ks.length){
      const idx=globalThis.Coach?Coach.botKong(g,g.turn,ks):mcr(g)?Strategy.kong(p.hand,p.melds,context(g,g.turn),ks):ks.findIndex(({tile:t,type})=>{
        if(type==='added'||t>=27)return true;
        const hand=p.hand.filter(x=>x!==t);
        return Strategy.distance(hand,p.melds.concat({type:'kong',tiles:[t,t,t,t],concealed:true}))<=Strategy.distance(p.hand,p.melds);
      });
      if(idx>=0)return kong(g,idx);
    }
    const pick=globalThis.Coach?Coach.botDiscard(g,g.turn):Strategy.discard(p.hand,p.melds,context(g,g.turn),level);
    const idx=p.hand.lastIndexOf(pick.tile);
    discard(g,idx<0?p.hand.length-1:idx);
  }
  globalThis.Game={names,winds,seat,left,context,deal,discard,kongs,kong,resolve,canWin,win,step,waiting,syncNames};
})();
