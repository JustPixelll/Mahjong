/*
 * Offline drills. Compose the starting position once, from one physical set.
 * After that the same live turns, claims, opponents, wall and score as a match
 * decide the outcome. No hidden draws or opponent hands are read by suggest().
 */
(function(){
  'use strict';
  const byTile=(a,b)=>a-b;
  const name=t=>Tiles.name(t);
  const has=(score,id)=>!!score&&score.items.some(a=>a.id===id);
  const take=(a,t)=>{
    const i=a.indexOf(t);
    if(i<0)throw Error('Missing practice tile '+t);
    return a.splice(i,1)[0];
  };
  const shuffled=(a,random=Math.random)=>{
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };
  const stock=()=>Array.from({length:136},(_,i)=>i>>2);
  const flowers=()=>Array.from({length:8},(_,i)=>i+34);
  const onDiscard=[43,45,47,53,62];
  // Change suits and orientation on harder drills only if the alternate
  // example still scores the named pattern at the competition minimum.
  function example(id,level){
    const original=Rules.sample(McrCatalog[id-1]);
    if(!level)return original;
    const suits=shuffled([0,1,2]),reflect=Math.random()<.5;
    const map=t=>t>=27?t:suits[Math.floor(t/9)]*9+(reflect?8-t%9:t%9);
    const tiles=original.tiles.map(map);
    let ms=original.ms.map(m=>({...m,tiles:m.tiles.map(map).sort(byTile)}));
    const ctx={...original.ctx,winTile:map(original.ctx.winTile)};
    const matches=(a,b)=>{
      const s=Rules.score(a,b,{...ctx,self:!onDiscard.includes(id),afterKong:b.some(m=>m.type==='kong')});
      return has(s,id)&&s.qualifying>=8;
    };
    if(!matches(tiles,ms))return original;
    if(id!==53){
      // Release one or more previously called sets, without silently dropping
      // bonuses that require exposure, e.g. Chicken Hand and Self-Drawn.
      let released=0;
      for(const m of ms.slice()){
        const next=ms.filter(x=>x!==m);
        if(m.type==='kong'||released===level||!matches(tiles.concat(m.tiles),next))continue;
        tiles.push(...m.tiles); ms=next;released++;
      }
    }
    return {tiles,ms,ctx};
  }
  const notes={
    4:'Build 1112345678999 before taking the winning tile.',
    5:'Declare the remaining kong. Leave a tile for the pair.',
    7:'Keep all thirteen distinct terminals and honors.',
    17:'Declare a third kong, then finish the remaining set and pair.',
    43:'Avoid every bonus. Finish on an ordinary discard.',
    44:'Keep your wait open for the final draw from the wall.',
    45:'Claim the final discard after the wall empties.',
    46:'Wait until the replacement for your kong could win.',
    47:'Watch for a player adding a tile to an exposed pung.',
    48:'Draw all four copies yourself before declaring each kong.',
    53:'Expose every set, then claim the pair from a discard.',
    56:'Keep your hand closed and win on your own draw.',
    57:'Upgrade the remaining open pung to a kong.',
    58:'Win with the fourth copy. The other three must be visible.',
    60:'East is the round wind. Collect three East winds.',
    61:'You sit South. Collect three South winds.',
    62:'Keep the hand closed until you win on a discard.',
    67:'Declare a kong using four tiles from your own hand.',
    74:'Add a fourth tile to your exposed pung.',
    80:'Keep an exposed set and finish on an ordinary draw.',
    81:'Your flowers count once the hand reaches eight points.'
  };
  function deal(id,level=0,config={}){
    if(!Number.isInteger(id)||id<1||id>81||![0,1,2].includes(level))throw RangeError('Invalid drill');
    const {tiles,ms,ctx}=example(id,level),win=ctx.winTile;
    const g=Game.deal({difficulty:1,...config,mode:'mcr',length:1,minimum:8,mcrMin:8});
    const p=g.players[0],source=g.players[1],target=tiles.concat(ms.flatMap(m=>m.tiles));
    const bag=stock(),bonuses=flowers();
    target.forEach(t=>take(bag,t));
    // Keep an extra copy in the wall so a Chicken Hand drill does not
    // accidentally acquire a Last Tile bonus before its intended claim.
    const extra=id===43?[take(bag,win)]:[];
    for(const seat of g.players)Object.assign(seat,{hand:[],melds:[],river:[],flowers:[],passed:[]});
    Object.assign(g,{round:ctx.round,dealer:(4-ctx.seat)%4,turn:0,log:[],phase:'move',score:null,
      offer:null,end:null,latest:null,discards:0,replacement:false});
    p.flowers=ctx.flowers.map(t=>take(bonuses,t));
    p.melds=ms.map(m=>({...m,from:m.concealed?0:m.type==='chow'?3:1}));
    const hand=tiles.slice(),draws=[],calls=[];
    take(hand,win);
    // Keep an actual decision on kong drills. An open kong begins as a
    // pung awaiting an upgrade. For a concealed kong, return all four tiles.
    const pending=p.melds.filter(m=>m.type==='kong').pop();
    let kong=null;
    if(pending){
      kong=pending.tiles[0];
      if(pending.concealed||id===5||id===17){
        p.melds.splice(p.melds.indexOf(pending),1);
        hand.push(...pending.tiles);
      }else{
        pending.type='pung';hand.push(pending.tiles.pop());
      }
    }
    if(id===53){
      // A prepared open hand on easy. On higher levels also earn the last
      // one or two open pungs before claiming the pair.
      for(let i=0;i<level;i++){
        const m=p.melds.pop();
        calls.push(m.tiles[0]);hand.push(...m.tiles.slice(1));
      }
    }
    if(id===47)source.melds.push({type:'pung',tiles:[win,win,win].map(t=>take(bag,t)),concealed:false,from:3});
    if(id===58)for(const pl of g.players.slice(1))pl.river.push(take(bag,win));
    // With uninterrupted turns, useful draws come every fourth tile. Calls
    // can redirect them, and the player still needs to choose what to keep.
    shuffled(hand);
    if(id!==53){
      if(kong!==null&&level)draws.push(take(hand,kong));
      while(draws.length<2*level)draws.unshift(hand.pop());
    }
    if(onDiscard.includes(id))calls.push(win);
    else if(kong===null)draws.push(win);
    const count=14-p.melds.length*3-hand.length;
    const fillable=[...new Set(bag.filter(t=>!target.includes(t)))];
    let fillers=[];
    for(let tries=0;tries<100;tries++){
      fillers=shuffled(fillable).slice(0,count);
      if(!Rules.score(hand.concat(fillers),p.melds,{mode:'mcr',seat:ctx.seat,round:ctx.round,self:true}))break;
      if(tries===99)throw Error('Could not generate an incomplete practice hand');
    }
    fillers.forEach(t=>hand.push(take(bag,t)));
    shuffled(hand);g.drawn=hand.pop();p.hand=hand.sort(byTile).concat(g.drawn);
    shuffled(bag);shuffled(bonuses);
    // For discard-only lessons, set up a realistic potential discard or
    // upgrade by giving the next seat a hand with a different suit focus.
    const foreign=t=>calls.every(c=>c>=27?t!==c:(c/9|0)!==(t/9|0));
    const firstSuit=shuffled([0,1,2]).sort((a,b)=>
      Number(fillers.some(t=>(t/9|0)===a))-Number(fillers.some(t=>(t/9|0)===b))).find(s=>foreign(s*9));
    if(calls.length&&firstSuit!==undefined){
      const shape=shuffled(bag.filter(t=>(t/9|0)===firstSuit));
      for(const t of shape){
        if(source.hand.length>=13-3*source.melds.length)break;
        if(source.hand.filter(x=>x===t).length<2)source.hand.push(take(bag,t));
      }
    }
    for(const seat of g.players.slice(1)){
      while(seat.hand.length<13-3*seat.melds.length){
        const t=seat===source&&calls.length?bag.find(foreign):undefined;
        seat.hand.push(t===undefined?bag.pop():take(bag,t));
      }
      seat.hand.sort(byTile);
    }
    const front=[];
    for(const t of draws)front.push(bag.pop(),bag.pop(),bag.pop(),t);
    front.push(...calls);
    const last=ctx.last;
    // The full sample and every preparation draw were subtracted from the
    // bag before dealing. Build discards and wall from the remaining stock.
    const past=last?bag.length:Math.min(bag.length,9+4*p.melds.length+4*Math.floor(Math.random()*3));
    for(let i=0;i<past;i++){
      const pl=g.players[(i+3)%4];
      pl.river.push(bag.pop());
    }
    const blooms=last?bonuses.length:Math.floor(Math.random()*3);
    for(let i=0;i<blooms;i++)g.players[1+i%3].flowers.push(bonuses.pop());
    const allMelds=g.players.flatMap(s=>s.melds);
    g.discards=past+(id===58?3:0)+allMelds.filter(m=>!m.concealed).length;
    g.kongs=allMelds.filter(m=>m.type==='kong').length;
    g.wall=front.concat(shuffled(bag.concat(bonuses,extra)));
    if(kong!==null)g.wall.push(win);
    const note=notes[id]||McrCatalog[id-1].description;
    g.practice={id,level,note,target,win,kong};
    g.log.push({who:0,what:'started a practice position',tile:null});
    return g;
  }
  function completed(g){
    return !!(g&&g.practice&&g.end&&g.end.winner===0&&has(g.end.score,g.practice.id));
  }
  function suggest(g){
    if(!g||!g.practice||g.end||!Game.waiting(g))return null;
    const {id,win,kong,target,note}=g.practice,p=g.players[0],goal=McrCatalog[id-1].name;
    const rest=target.slice(),extras=[];
    for(const t of p.melds.flatMap(m=>m.tiles).concat(p.hand)){
      if(rest.includes(t))take(rest,t);else extras.push(t);
    }
    const title={pattern:id};
    if(g.phase==='call'){
      const {choices,tile}=g.offer;
      let index=choices.findIndex(c=>c.type==='win'&&has(c.score,id));
      if(index<0&&id===53&&rest.includes(tile))
        index=choices.findIndex(c=>c.type==='pung'&&p.hand.filter(t=>t===tile).length>=2);
      if(index!==-1){
        const c=choices[index],finish=c.type==='win';
        return {...title,action:'call'+index,title:finish?'Win · '+c.score.fan+' pts':'Call pung',
          tiles:finish?[tile]:c.tiles,reason:finish?'This claim completes '+goal+'.':'Melded Hand needs four exposed sets. Call this pung and save a single tile for the pair.'};
      }
      const wrong=choices.some(c=>c.type==='win');
      if(wrong||[4,6,7,12,19,20,34,43,44,45,46,47,48,53,56,62,67,80].includes(id)
        ||!rest.includes(tile)){
        return {...title,action:'pass',title:'Pass',tiles:[tile],
          reason:(wrong?'You can win now, but that win misses '+goal+'. ':'Pass to protect the practice target. ')+note};
      }
      // An unexpected useful discard can offer a better route.
      return null;
    }
    if(Game.canWin(g)&&has(g.score,id))return {...title,action:'win',title:'Win · '+g.score.fan+' pts',
      reason:'Your hand scores '+goal+'. Claim the win.',tiles:[g.drawn]};
    if(!Game.left(g))return null;
    const k=Game.kongs(g).findIndex(a=>a.tile===kong);
    if(k!==-1&&(id!==46||!extras.length))return {...title,action:'kong'+k,title:'Declare a kong',tiles:Array(4).fill(kong),
      reason:id===46?'Your hand is waiting. The replacement draw can complete it.':'Declare the four matching tiles to work toward '+goal+'.'};
    if(!extras.length&&Game.canWin(g)&&id===62&&g.drawn!=null){
      return {...title,action:'discard',index:p.hand.lastIndexOf(g.drawn),title:'Discard '+name(g.drawn),tiles:[g.drawn],
        reason:'Self-draw would score Fully Concealed Hand instead. Discard the draw and wait for a claim.'};
    }
    const choice=extras.find(t=>p.hand.includes(t));
    if(choice===undefined)return null;
    const missing=rest.slice();
    if(missing.includes(win)){take(missing,win);missing.push(win)}
    const why=id===4&&missing.length===1?'Any rank in the same suit can win from that wait. ':missing.length===1?'The example needs '+name(missing[0])+'. ':'This tile is outside the practice shape. ';
    return {...title,action:'discard',index:p.hand.lastIndexOf(choice),title:'Discard '+name(choice),tiles:[choice],
      reason:why+note};
  }
  function tip(g){return suggest(g)?.reason||g.practice?.note||''}
  // The local date determines the same puzzle in every offline installation.
  // Score every legal draw after every distinct discard, with no peeking and
  // no random policy or simulated opponents in the grading step.
  function dayKey(){
    const d=new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function daily(day=dayKey()){
    let state=17;
    for(const c of String(day))state=(Math.imul(state,31)+c.charCodeAt(0))>>>0;
    const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
    const pick=n=>Math.floor(random()*n);
    const ctx={mode:'mcr',seat:0,round:0,self:true};
    const prompt='Which discard leaves the most winning copies on your next draw?';
    for(let attempt=0;;attempt++){
      const suit=pick(3)*9,hand=[];
      for(let i=0;i<4;i++){
        const s=i>=2&&random()<.24?pick(3)*9:suit;
        const t=s+pick(7);
        if(random()<.18)hand.push(t,t,t);else hand.push(t,t+1,t+2);
      }
      const eyes=suit+pick(9);
      hand.push(eyes,eyes);
      hand[pick(14)]=random()<.85?suit+pick(9):pick(34);
      // A fixed fallback bounds work on a slow phone.
      if(attempt>=48)hand.splice(0,14,...[0,0,1,1,2,2,3,3,4,4,5,5,6,25]);
      const n=Array(34).fill(0);
      for(const t of hand)n[t]++;
      if(Math.max(...n)>4||Rules.score(hand,[],ctx))continue;
      hand.sort(byTile);
      const options=[...new Set(hand)].map(tile=>{
        const held=hand.slice();take(held,tile);
        let outs=0;
        const waits=[];
        for(let t=0;t<34;t++){
          if(n[t]===4)continue;
          const full=held.concat(t);
          const s=Rules.score(full,[],{...ctx,winTile:t});
          if(!s||s.qualifying<8)continue;
          const d=Rules.score(full,[],{...ctx,self:false,winTile:t});
          const left=4-n[t];
          waits.push({tile:t,left,self:s.qualifying,discard:d?d.qualifying:0});
          outs+=left;
        }
        const reason=outs?'Discard '+name(tile)+' to leave '+outs+' winning '+(outs===1?'copy':'copies')+
          ' across '+waits.length+' tile '+(waits.length===1?'type.':'types.'):'Discarding '+name(tile)+' leaves no ordinary draw worth eight points.';
        return {tile,outs,waits,reason};
      });
      const best=options.reduce((a,b)=>a.outs>=b.outs?a:b);
      const answers=options.filter(o=>o.outs===best.outs).map(o=>o.tile);
      if(attempt<48&&(best.waits.length<2||answers.length>2||!options.some(o=>o.outs>0&&o.outs<best.outs)))continue;
      return {day,hand,options,best,answers,prompt};
    }
  }
  globalThis.Training={deal,completed,suggest,tip,daily};
})();
