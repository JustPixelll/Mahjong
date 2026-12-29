/* One local history per hand. A frame preserves the real table for retries.
   The coach only evaluates the board as it was known at the decision. */
(function(){
  'use strict';
  const pending=new WeakMap(), positions=new WeakMap(), analyses=new WeakMap(), showingTable=new WeakSet();
  const copy=x=>JSON.parse(JSON.stringify(x));
  const live=g=>g&&!g.end&&!g.branch&&Game.waiting(g);
  const available=g=>!!(g&&g.end&&!g.branch&&g.review&&g.review.length);

  function record(g){
    if(!live(g))return;
    // The log only grows. Keep a prefix length, never a copy of earlier frames.
    const {log,review,...state}=g;
    pending.set(g,{at:log.length,before:copy(state)});
  }
  function note(g,action){
    if(!live(g)||!/^(discard\d+|pass|call\d+|kong\d+|win)$/.test(action))return;
    let frame=pending.get(g);
    if(!frame||frame.at!==g.log.length||frame.before.phase!==g.phase||
       frame.before.wall.length!==g.wall.length){record(g);frame=pending.get(g)}
    pending.delete(g);
    const history=g.review||(g.review=[]), prev=history[history.length-1];
    if(prev&&prev.at===frame.at&&prev.before.phase===g.phase&&prev.before.wall.length===g.wall.length)return;
    const style=typeof pref==='undefined'?'balanced':['safe','balanced','ambitious'][pref.style]||'balanced';
    history.push({...frame,action,style});
  }
  function snapshot(g,index){
    const frame=g.review[index];
    return copy({...frame.before,log:g.log.slice(0,frame.at)});
  }
  function move(s,action){
    const n=Number(action.match(/\d+$/)?.[0]);
    if(action==='pass')return {type:'pass',tile:s.offer.tile};
    if(action==='win')return {type:'win',tile:s.drawn,score:s.score};
    if(action.startsWith('call'))return s.offer.choices[n];
    if(action.startsWith('kong'))return {type:'kong',tile:Game.kongs(s)[n].tile,declared:true};
    return {type:'discard',tile:s.players[0].hand[n],index:n};
  }
  const title=m=>({pass:'Pass',win:'Win',chow:'Chow',pung:'Pung',kong:'Kong',discard:'Discard'})[m.type];
  const moveName=m=>title(m)+(m.type==='chow'?' '+m.tiles.map(t=>t%9+1).join('–')+' '+['Characters','Bamboo','Dots'][Math.floor(m.tile/9)]:
    (m.type==='pass'?' on ':m.type==='win'?' with ':' ')+Tiles.name(m.tile));
  function winText(s,m){
    const score=m.score,top=score.items.find(a=>a.id!==81)||score.items[0];
    const how=s.phase==='move'?'Self-draw':s.offer.rob?'Robbed kong':'Discard win';
    return how+' · '+score.fan+(s.config.mode==='mcr'?' points':' fan')+(top?' · '+top.name:'');
  }
  function paired(s){
    if(s.players[0].melds.length)return 0;
    const counts=new Uint8Array(34);
    for(const t of s.players[0].hand)counts[t]++;
    return counts.reduce((n,x)=>n+(s.config.mode==='mcr'?x>>1:Number(x>=2)),0);
  }
  function shape(p){
    if(!p.outs)return p.waits.length?'Available finishes need extra points.':'No unseen tile directly improves the shape.';
    const count=p.outs+' unseen '+(p.outs===1?'tile':'tiles');
    if(p.distance===0)return count+' could win'+(p.onlyClaim?' by claim only':!p.discardOuts?' by self-draw only':'')+'.';
    return (p.distance+1)+' tiles from a complete shape. '+count+' could improve it.';
  }

  // Never run the alternative through the hidden wall to rate the choice.
  // Show possible trade-offs, not an assertion that another play would win.
  function analyze(s,action,style='balanced'){
    const played=move(s,action),p=s.players[0],ctx=Game.context(s,0);
    const coach=globalThis.Coach;
    const target=s.practice&&globalThis.Training?Training.suggest(s):null;
    function summarize(advice,same,effect,reason){
      if(target){
        const id=target.action==='discard'?'discard'+target.index:target.action;
        advice=move(s,id);
        same=action===id||(played.type==='discard'&&advice.type==='discard'&&played.tile===advice.tile);
        reason=target.reason;
      }
      return {played,advice,same,effect,reason,style:target?'practice':style};
    }
    let advice,reason='',effect='',same=false;
    if(played.type==='win'){
      return summarize(played,true,winText(s,played),'The hand qualified for a win.');
    }
    if(s.phase==='call'){
      const choices=s.offer.choices;
      if(!choices.length&&s.offer.short){
        const score=s.offer.short, mcr=s.config.mode==='mcr';
        return {played,advice:played,same:true,forced:true,effect:(mcr?score.qualifying+' points before flowers':score.fan+' fan')+' · Minimum '+s.config.minimum,
          reason:'The shape was complete, but it needed more points. Passing was the only legal move.'};
      }
      const claim=coach?coach.claim(s,0,choices,style):Strategy.claim(p.hand,p.melds,ctx,choices);
      advice=claim.choice||{type:'pass',tile:s.offer.tile};
      same=played.type==='pass'?!claim.choice:claim.choice===played;
      reason=advice.type==='win'?winText(s,advice):claim.reason;
      if(played.type==='pass'){
        effect=s.offer.short?'This finish fell below the minimum.':'You kept your tiles in hand.';
      }else{
        effect=coach?coach.previewCall(s,0,played,style).split(' Discard ')[0]:'The declared set now has to stay together.';
        if(paired(s)>=4&&!/seven pairs/i.test(effect))effect='Opening the hand ruled out Seven Pairs ('+paired(s)+' pairs held). '+effect;
      }
    }else{
      const kongs=Game.kongs(s);
      if(Game.canWin(s)){
        advice=move(s,'win');reason=winText(s,advice);
      }else if(!Game.left(s)){
        return {played,advice:null,same:false,effect:'This was the last discard.',
          reason:'No more draws remained. Only an opponent could win on this tile.'};
      }else{
        const kong=kongs.length?(coach?coach.kong(s,0,kongs,style):Strategy.kong(p.hand,p.melds,ctx,kongs)):-1;
        if(kong>=0){
          advice=move(s,'kong'+kong);reason='The kong secures a set and earns a replacement draw if it stands.';
        }else{
          const pick=coach?coach.discard(s,0,style):Strategy.discard(p.hand,p.melds,ctx);
          advice={type:'discard',tile:pick.tile};reason=pick.reason;
        }
      }
      same=advice.type===played.type&&advice.tile===played.tile;
      if(played.type==='kong'){
        effect=coach?coach.previewCall(s,0,Game.kongs(s).find(k=>k.tile===played.tile),style):paired(s)>=4?'Declaring the kong ruled out Seven Pairs.':'Four matching tiles are now locked into a single set.';
      }else{
        const after=Strategy.preview(p.hand,p.melds,ctx,played.index);
        effect=shape(after);
        if(coach&&coach.risk(s,0,played.tile).level===2)effect+=' Higher discard risk.';
        else if(!same&&after.plan)effect+=' Target · '+after.plan+'.';
        if(same)reason=reason.replace(/ (?:One|[0-9]+) unseen tiles? can (?:leave you|move you)[^.]*\.$/,'');
      }
    }
    return summarize(advice,same,effect,reason);
  }

  function resultOfPlay(g,frame,played){
    if(played.type!=='discard')return '';
    const follow=g.log[frame.at+1];
    if(!follow||follow.tile!==played.tile||!follow.who)return '';
    if(follow.what==='won on')return g.players[follow.who].name+' won on this discard.';
    if(follow.what.startsWith('called '))return g.players[follow.who].name+' '+follow.what+' on this tile.';
    return '';
  }
  function rack(s,m){
    const p=s.players[0],call=s.phase==='call',drawn=!call&&s.drawn!=null;
    const tiles=p.hand.map((t,i)=>{
      const last=drawn&&i===p.hand.length-1;
      const used=i===m.index||(last&&m.type==='win')||(m.declared&&m.tile===t);
      return tile(t,(last?'rv-draw ':'')+(used?'rv-lift':''));
    }).join('');
    const offered=call?tile(s.offer.tile,'rv-draw rv-lift'):'';
    const sets=p.melds.map(meld=>'<span class="set '+(meld.concealed?'closed':'')+'">'+strip(meld.tiles)+'</span>').join('');
    return '<div class="rv-hand"><div class="set">'+tiles+offered+'</div>'+sets+'</div>';
  }
  function publicTable(s){
    return '<div class="rv-table">'+
      s.players.map((p,i)=>{
        const melds=p.melds.map(m=>i&&m.concealed&&s.config.mode==='mcr'?
          '<span class="piece cover"></span>'.repeat(4):strip(m.tiles)).join(' ');
        return '<article><b>'+p.name+' · '+Game.winds[Game.seat(s,i)]+'</b><div>'+
          (melds?'<div>Sets &nbsp; '+melds+'</div>':'')+
          (p.flowers.length?'<div>Flowers &nbsp; '+strip(p.flowers)+'</div>':'')+
          (p.river.length?'<div>Discards &nbsp; '+strip(p.river)+'</div>':'No discards')+'</div></article>';
      }).join('')+'<p>Unseen tiles include both the wall and opponents’ hands.</p></div>';
  }

  function panel(g){
    if(!available(g))return head('Hand review')+'<div class="scroll">There were no decisions to review in this hand.</div>';
    const history=g.review, index=positions.get(g)||0, frame=history[index], s=frame.before;
    if(!analyses.has(frame))analyses.set(frame,analyze(snapshot(g,index),frame.action,frame.style));
    const {played,advice,same,reason,effect,forced,style}=analyses.get(frame);
    const outcome=resultOfPlay(g,frame,played);
    const timeline=history.map((item,k)=>{
      const m=move(item.before,item.action);
      return act('rvGo'+k,'<small>'+(k+1)+'</small>'+tile(m.tile)+'<span>'+title(m)+'</span>',
        k===index?'rv-current':'','Move '+(k+1)+', '+moveName(m),k===index?'aria-current="step"':'');
    }).join('');
    const what=s.phase==='call'?s.players[s.offer.from].name+(s.offer.rob?' offered an added kong':' discarded'):
      s.drawn==null?'After your call':s.replacement?'After a kong':'Your draw';
    const meta=what+' · '+Game.left(s)+' in wall';
    const hint=({safe:'Safe',balanced:'Balanced',ambitious:'Ambitious',practice:'Practice'})[style];
    const heading=forced?'Pass required':!advice?'Last tile':same?'Matches the '+hint.toLowerCase()+' hint':hint+' hint · '+moveName(advice);
    const table=showingTable.has(g);
    const toggle=act('rvTable',icon(table?'hint':'log')+(table?'Analysis':'Table'),'secondary',table?'View analysis':'View public table at this move');
    const top=head('Hand review').replace('</h2>','</h2><b class="rv-counter">Move '+(index+1)+' of '+history.length+'</b>'+toggle);
    // Only the timeline scrolls to the new selection. Keep the rack in view.
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
      const current=document.querySelector('.review .rv-current');
      if(current)current.scrollIntoView({block:'nearest'});
    });
    const arrow='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 4l8 8-8 8"/></svg>';
    return top+'<div class="rv-body"><div class="rv-list scroll" aria-label="Your decisions">'+timeline+'</div>'+
      '<div class="rv-detail scroll"><div class="rv-context"><b>'+moveName(played)+'</b><small>'+meta+'</small></div>'+
      rack(s,played)+(table?publicTable(s):'<p class="rv-effect">'+effect+(outcome?' <strong>'+outcome+'</strong>':'')+'</p>'+
      '<div class="rv-advice"><b>'+(same&&!forced?icon('check'):'')+heading+'</b><p>'+reason+'</p></div>')+
      '</div></div><footer>'+
      act('rvPrev',arrow+'Previous','secondary','Previous decision',index===0?'disabled':'')+
      act('rvNext','Next'+arrow,'secondary','Next decision',index===history.length-1?'disabled':'')+
      '<small>Replay keeps your result</small>'+
      act('rvTry','Try another move','primary','Replay from this decision without affecting your score',forced?'disabled':'')+'</footer>';
  }
  function handle(id,g){
    if(!available(g))return;
    const at=positions.get(g)||0;
    if(id==='rvTable'){
      if(showingTable.has(g))showingTable.delete(g);else showingTable.add(g);
      showPanel();return;
    }
    if(id==='rvTry'){
      const s=snapshot(g,at);
      if(s.phase==='call'&&!s.offer.choices.length)return;
      startBranch(s);return;
    }
    const next=id==='rvPrev'?at-1:id==='rvNext'?at+1:/^rvGo\d+$/.test(id)?Number(id.slice(4)):-1;
    if(next<0||next>=g.review.length)return;
    positions.set(g,next);
    showPanel();
  }
  globalThis.Review={record,note,available,snapshot,analyze,panel,handle};
})();
