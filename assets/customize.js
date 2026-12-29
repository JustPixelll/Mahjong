/* Display and sound preferences are shared across games, practice and replays. */
(function(){
  'use strict';
  const choices=(key,values)=>segmented(key,+pref[key],values.map((text,i)=>[i,text]));
  const onOff=(key,title,note='')=>`<div class="jt-toggle" role="group" aria-label="${title}">
    <div><b>${title}</b>${note?`<small>${note}</small>`:''}</div>${choices(key,['Off','On'])}</div>`;
  const row=(title,body)=>`<div class="jt-pref" role="group" aria-label="${title}"><b>${title}</b>${body}</div>`;
  const lock=`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3"/></svg>`;
  function swatches(key,label,standard){
    const choices=[{n:0,title:standard,ok:()=>true},...Records.unlocks.filter(x=>x.type===key)];
    const items=choices.map(item=>{
      const locked=!item.ok(ledger),active=+pref[key]===item.n&&!locked;
      const badge=locked?lock:active?icon('check'):'';
      const text=`<i class="sw-${key}-${item.n}">${badge}</i><span>${item.title}${locked?`<small>${item.by}</small>`:''}</span>`;
      return act('set-'+key+'-'+item.n,text,active?'on':'',
        locked?item.title+' locked. '+item.by:item.title,`aria-pressed="${active}"${locked?' disabled':''}`);
    }).join('');
    return row(label,`<div class="jt-swatches">${items}</div>`);
  }
  function settingsPanel(paused){
    const section=['Play','Tile aids','Style'].map((title,i)=>
      act('settingsTab'+i,title,i===settingsTab?'on':'',title,`aria-pressed="${settingsTab===i}"`)).join('');
    let body;
    if(settingsTab===1){
      body=`<div class="jt-aids">
        ${onOff('match','Matching tiles','Find a selected tile on the table.')}
        ${onOff('counts','Unseen copies','Count the copies still hidden.')}
        ${onOff('sets','Groups','Mark pairs, pungs and runs.')}
        ${onOff('waits','Winning tiles','Show what could finish a hand.')}
        ${onOff('risk','Discard risk','Estimate danger from visible play.')}
        ${onOff('preview','Call preview','Check a call before committing.')}
      </div>`;
    }else if(settingsTab===2){
      body=`<div class="jt-palette">
        ${swatches('table','Table','Jade')}
        ${swatches('tiles','Tiles','Ivory')}
        <div class="jt-split">${onOff('scene','Round scenery')+onOff('motion','Motion')}</div>
      </div>`;
    }else{
      body=`<div class="jt-controls">
        ${row('Play speed',choices('speed',['Relaxed','Normal','Fast']))}
        ${row('Hint style',choices('style',['Safe','Balanced','Ambitious']))}
        ${row('Tile labels',choices('indices',['Traditional','Numbers & letters']))}
        <div class="jt-split">${onOff('sound','Sound effects')+onOff('music','Table music')}</div>
      </div>`;
    }
    const note=saveFailed?'Local saving is unavailable.':paused?
      (g.branch?'Replay · Separate from your record':g.practice?'Practice · '+McrCatalog[g.practice.id-1].name:
        modeName()+' · '+levels[g.config.difficulty]+' · '+g.config.minimum+' '+unit()+' minimum'):
      (settingsTab===2?'Play regular hands to unlock new styles.':settingsTab===1?'Each aid works independently.':'Jade Table 1.4 · Offline');
    const exit=paused?(g.branch?act('restore',icon('undo')+'End replay','secondary'):
      act('home',icon('home')+'Save & exit','secondary')):'';
    return `<header class="jt-heading"><h2>${paused?'Paused':'Settings'}</h2>
      <div class="modeSwitch" role="group" aria-label="Settings section">${section}</div>${act('close',icon('close'),'round-btn','Close')}</header>
      <div class="scroll jt-settings">${body}</div>
      <footer><small>${note}</small>${exit}${act('close',paused?'Resume':'Done','primary')}</footer>`;
  }

  // Point totals and win rates stay per ruleset. Practice and puzzle attempts
  // have different denominators, so they are presented separately.
  function statsPanel(){
    const a=ledger.mcr,b=ledger.classic;
    const rate=s=>s.hands?Math.round(s.wins*100/s.hands)+'%':'—';
    const best=(s,unit)=>s.wins?s.best+' '+unit:'—';
    const top=s=>{
      const result=Object.entries(s.patterns).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
      if(!result)return '—';
      return result[0].replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+' × '+result[1];
    };
    const puzzle=Object.values(ledger.daily),practice=Object.values(ledger.practice),book=Object.values(ledger.book);
    const line=(label,one,two)=>`<tr><th scope="row">${label}</th><td>${one}</td><td>${two}</td></tr>`;
    const metric=(symbol,label,number,detail)=>`<div><span>${icon(symbol)}${label}</span><b>${number}</b><small>${detail}</small></div>`;
    return `${head('Your record')}<div class="scroll jt-record">
      <table aria-label="Regular games by ruleset">
        <thead><tr><th scope="col">Regular play</th><th scope="col">Competition</th><th scope="col">Classic</th></tr></thead>
        <tbody>
        ${line('Wins / hands',a.wins+' / '+a.hands,b.wins+' / '+b.hands)}
        ${line('Win rate',rate(a),rate(b))}
        ${line('Self-draw wins',a.self,b.self)}
        ${line('Drawn hands',a.draws,b.draws)}
        ${line('Best hand',best(a,'pts'),best(b,'fan'))}
        ${line('Longest win streak',a.longest,b.longest)}
        ${line('Net points',showNum(a.net),showNum(b.net))}
        ${line('Top pattern',top(a),top(b))}
        </tbody>
      </table>
      <aside>
        ${metric('lotus','Collection',book.length+' / 81',book.filter(x=>x.mastered).length+' mastered')}
        ${metric('aim','Practice',practice.length+' / 81',practice.filter(x=>x>=3).length+' advanced clears')}
        ${metric('puzzle','Daily puzzle',puzzle.filter(x=>x.correct).length+' / '+puzzle.length,'Correct / attempted')}
      </aside></div>
      <footer><small>${a.hands+b.hands?'Replays and drills are separate.':'Finish a regular hand to start your record.'}</small>${g?.end?act('lastHand',icon('undo')+'Last hand','secondary'):''}${act('book',icon('lotus')+'Collection','primary')}</footer>`;
  }

  function scenery(){
    return '<div class="jt-scene" aria-hidden="true"></div>';
  }
  let music=null,activated=false,pending=false;
  function syncMusic(){
    if(!activated||!inGame||!pref.music||document.hidden){
      if(music&&!music.paused)music.pause();
      return;
    }
    if(!music){
      music=new Audio('lotus.ogg');
      music.loop=true;
      music.volume=0.28;
    }
    if(pending||!music.paused)return;
    pending=true;
    // Some mobile WebViews require a new gesture after resuming. Try again
    // on the next tap without changing the saved preference or blocking play.
    music.play().catch(()=>{}).finally(()=>{pending=false});
  }
  function applyPrefs(){
    const b=document.body;
    b.dataset.felt=String(pref.table);
    b.dataset.skin=String(pref.tiles);
    b.dataset.scene=pref.scene?'on':'off';
    b.classList.toggle('still',!pref.motion);
    syncMusic();
  }
  function activate(){
    activated=true;
    syncMusic();
  }
  document.addEventListener('click',activate,true);
  document.addEventListener('keydown',activate,true);
  document.addEventListener('visibilitychange',syncMusic);
  window.addEventListener('pagehide',()=>{if(music)music.pause()});
  window.addEventListener('pageshow',syncMusic);
  Object.assign(globalThis,{settingsPanel,statsPanel,scenery,applyPrefs});
})();
