/*
 * Player-facing advice and CPU policies. Only Game.context, the player's
 * own rack and public seats are inputs. The wall order, pending decisions
 * from other seats and opponents' hands are never sampled.
 */
(function(){
  'use strict';
  const tileName=t=>globalThis.Tiles?Tiles.name(t):t<27?(1+t%9)+' '+['Characters','Bamboo','Dots'][Math.floor(t/9)]:
    ['East','South','West','North','Red Dragon','Green Dragon','White Dragon'][t-27];
  const unit=g=>g.config.mode==='mcr'?' pts':' fan';
  const suit=t=>Math.floor(t/9);
  const suitNames=['Characters','Bamboo','Dots'];
  const styles={
    safe:{name:'Defensive',style:'safe',defense:1.55,callBias:0},
    balanced:{name:'Balanced',style:'balanced',defense:0.62,callBias:0},
    ambitious:{name:'Ambitious',style:'ambitious',defense:0.35,callBias:-3},
    quick:{name:'Aggressive',style:'safe',defense:0.19,callBias:6}
  };
  function profile(g,i){
    const who=g.players[i],master=g.config.master;
    if(!master)return styles[({Lin:'quick',Mei:'safe',Bo:'ambitious'})[who.name]||'balanced'];
    const leader=Math.max(...g.players.filter((_,k)=>k!==i).map(p=>p.points));
    const gap=leader-who.points;
    const final=g.index+1>=g.config.length;
    const late=Game.left(g)<26;
    const threats=g.players.some((p,k)=>i!==k&&p.melds.length>=3);
    const behind=gap>(g.config.mode==='mcr'?40:24);
    if((late||threats||final)&&gap<0)return styles.safe;
    if(behind&&(final||!late))return styles.ambitious;
    if(late||final)return styles.quick;
    if(threats&&gap<=0)return styles.safe;
    return styles.balanced;
  }

  // This is a relative warning, never a probability or a guarantee. A
  // previous discard may weaken a signal but cannot rule out a legal win.
  function readTable(g,i,ctx){
    const late=ctx.remaining<26, last=ctx.remaining<13;
    const seats=[];
    g.players.forEach((op,k)=>{
      if(k===i)return;
      const exposed=op.melds.filter(m=>!m.concealed||ctx.mode!=='mcr');
      const colors=exposed.map(m=>m.tiles[0]).filter(t=>t<27).map(suit);
      const flush=colors.length>=2&&colors.every(x=>x===colors[0])?colors[0]:-1;
      const pungs=exposed.filter(m=>m.type!=='chow').length;
      seats.push({name:op.name,wind:Game.seat(g,k)+27,sets:op.melds.length,
        pungs,flush,river:op.river});
    });
    function assess(t){
      const honor=t>=27, terminal=t%9===0||t%9===8;
      const unseen=4-ctx.seen[t];
      const pressure=(last?30:late?23:ctx.remaining<=50?12:0);
      let score=-Infinity,reason='';
      for(const op of seats){
        const match=!honor&&suit(t)===op.flush;
        const value=honor&&(t>=31||t===op.wind||t===ctx.round+27);
        let danger=10+pressure+8*op.sets+Math.max(0,unseen)*3;
        let why=op.sets>=2?op.name+' has '+op.sets+' declared sets.':
          late?'The wall is nearly empty.':'Few sets have been shown.';
        if(!honor){
          if(t%9>=2&&t%9<=6)danger+=8;
          else if(terminal)danger-=4;
          if(match){
            danger+=23;
            why=op.name+' has shown only '+suitNames[op.flush]+' among numbered sets.';
          }else if(op.flush>=0)danger-=9;
          if(unseen===0)danger-=5; // a chow wait is still possible
        }else{
          if(value&&unseen>=2){
            danger+=12;
            why='A matching set of this honor can score for '+op.name+'.';
          }
          if(unseen<2)danger-=16;
          if(!unseen){
            danger-=20;
            why='All copies are accounted for. A special hand can still win.';
          }
        }
        if(op.pungs>=2&&unseen>=2){
          danger+=7;
          if(!match)why=op.name+' has shown several matching sets.';
        }
        if(op.river.includes(t))danger-=8;
        if(danger>score){score=danger;reason=why}
      }
      score=Math.min(100,Math.max(0,score));
      const level=score>=60?2:score>=36?1:0;
      return {score,level,label:['Lower','Medium','Higher'][level],reason};
    }
    return assess;
  }
  function risk(g,i,t){
    return readTable(g,i,Game.context(g,i))(t);
  }

  function context(g,i,plan,level){
    const ctx=Game.context(g,i);
    const assess=readTable(g,i,ctx);
    const alerts=Array.from({length:34},(_,t)=>assess(t));
    return {...ctx,style:plan.style,callBias:plan.callBias,
      defense:plan.defense*[0.17,0.65,1][level],alerts};
  }
  function chooseDiscard(g,i,plan,level){
    const p=g.players[i],ctx=context(g,i,plan,level);
    if(!ctx.remaining){
      const tile=p.hand.reduce((a,b)=>ctx.alerts[b].score<ctx.alerts[a].score?b:a);
      return {tile,style:ctx.style,finalDiscard:true,risk:ctx.alerts[tile],plan:'',outs:0,improving:[],waits:[],
        reason:'No draws remain. This is one of your lowest-risk discards based on the visible tiles. An opponent could still win.'};
    }
    const pick=Strategy.discard(p.hand,p.melds,ctx,level);
    if(pick){
      pick.risk=ctx.alerts[pick.tile];
      pick.style=ctx.style;
    }
    return pick;
  }
  function chooseClaim(g,i,choices,plan,level){
    const p=g.players[i],ctx=context(g,i,plan,level);
    return Strategy.claim(p.hand,p.melds,ctx,choices,level);
  }
  function chooseKong(g,i,ks,plan,level){
    if(!ks||!ks.length)return -1;
    const p=g.players[i],ctx=context(g,i,plan,level);
    const options=ks.filter(k=>k.type!=='added'||ctx.defense<1||ctx.alerts[k.tile].level<2);
    const idx=Strategy.kong(p.hand,p.melds,ctx,options);
    return idx<0?-1:ks.indexOf(options[idx]);
  }
  const plan=s=>styles[s]||styles.balanced;
  const discard=(g,i=0,s)=>chooseDiscard(g,i,plan(s),2);
  const claim=(g,i,choices,s)=>chooseClaim(g,i,choices,plan(s),2);
  const kong=(g,i,ks,s)=>chooseKong(g,i,ks,plan(s),2);
  const routes=(g,i=0,s='balanced')=>{
    const p=g.players[i];
    return Strategy.routes(p.hand,p.melds,context(g,i,plan(s),2),s);
  };
  const botDiscard=(g,i)=>chooseDiscard(g,i,profile(g,i),g.config.difficulty);
  const botClaim=(g,i,choices)=>chooseClaim(g,i,choices,profile(g,i),g.config.difficulty);
  const botKong=(g,i,ks)=>chooseKong(g,i,ks,profile(g,i),g.config.difficulty);
  
  // Show the actual consequence of fixing this group, including the cost
  // of breaking a closed or paired hand. No knowledge of the next draw.
  function previewCall(g,i,ch,style='balanced'){
    if(!ch)return 'Passing keeps your hand as it is.';
    if(ch.type==='win')return 'Win for '+ch.score.fan+unit(g)+'.';
    const p=g.players[i],ctx=context(g,i,plan(style),2),mcr=ctx.mode==='mcr';
    const hand=p.hand.slice(),ms=p.melds.slice(),t=ch.tile;
    const added=ch.type==='added',hidden=ch.type==='concealed';
    const isKong=added||hidden||ch.type==='kong';
    const group={type:isKong?'kong':ch.type,tiles:isKong?[t,t,t,t]:ch.tiles,concealed:hidden};
    const spent=added?[t]:group.tiles.slice();
    if(!added&&!hidden)spent.splice(spent.indexOf(t),1);
    for(const a of spent){
      const idx=hand.indexOf(a);
      if(idx<0)return 'These tiles are no longer available.';
      hand.splice(idx,1);
      if(!hidden||!mcr)ctx.publicSeen[a]++;
    }
    if(added){
      const idx=ms.findIndex(m=>m.type==='pung'&&m.tiles[0]===t);
      if(idx<0)return 'The original pung is no longer available.';
      ms[idx]=group;
    }else ms.push(group);
    const notes=[];
    const pairs=[...new Set(p.hand)].reduce((a,t)=>{
      const count=p.hand.filter(x=>x===t).length;
      return a+(mcr?Math.floor(count/2):+(count>=2));
    },0);
    if(!p.melds.length&&pairs>=4)notes.push('Ends Seven Pairs ('+pairs+' pairs held).');
    else if(!p.melds.length&&p.hand.filter(t=>t>=27||t%9===0||t%9===8).length>=10&&
       new Set(p.hand).size>=9)notes.push('Rules out Thirteen Orphans.');
    else if(!p.melds.length&&mcr&&new Set(p.hand.filter(a=>a>=27)).size>=5&&
      new Set(p.hand).size>=10)notes.push('Rules out both Honors and Knitted Tiles hands.');
    else if(ch.type==='chow'&&pairs>=3&&ms.slice(0,-1).every(m=>m.type!=='chow'))notes.push('Ends All Pungs.');
    else if(hidden)notes.push(p.melds.some(m=>!m.concealed)?'Adds a concealed kong.':'Keeps the hand closed.');
    else if(added)notes.push('Another player may rob this kong.');
    else if(!p.melds.some(m=>!m.concealed))notes.push('Opens your hand.');
    if(isKong)notes.push(added?'If it stands, draw a replacement.':'Take a replacement draw.');
    if(!added&&ch.type!=='chow'&&t>=27){
      const base=Number(t>=31)+Number(t===27+ctx.seat)+Number(t===27+ctx.round);
      if(base)notes.push('Matching honor bonus · '+(base*(mcr?2:1))+unit(g)+'.');
    }
    if(!isKong){
      const r=Strategy.discard(hand,ms,ctx);
      if(r){
        const path=r.plan&&mcr?' Aim for '+r.plan+'.':'';
        notes.push('Discard '+tileName(r.tile)+'.'+(r.distance===0&&r.outs?' Ready to win.':path));
      }
    }
    return notes.join(' ');
  }
  globalThis.Coach={discard,claim,kong,routes,risk,profile,previewCall,botDiscard,botClaim,botKong};
})();
