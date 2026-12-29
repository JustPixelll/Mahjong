/* Off-table learning. The collection and practice browser share a catalog,
 * but keep clear distinctions between scored wins and prepared drills. */
(function(){
  'use strict';
  const levels=['Beginner','Intermediate','Advanced'];
  const medals=['Undiscovered','Bronze','Silver','Gold','Mastered'];
  const categories=[...new Set(McrCatalog.map(c=>c.category))].sort();
  const picks=[19,39,49,7,28,63];
  const clean=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const shortDay=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const badge=x=>x.fan+(x.fan===1?' pt':' pts');
  const times=n=>n+(n===1?' win':' wins');
  const copies=n=>n+(n===1?' winning tile':' winning tiles');
  const resume=()=>!inGame&&practiceSave&&!practiceSave.end;
  const header=(title,middle)=>`<header><h2>${title}</h2>${middle}${act('close',icon('close'),'round-btn','Close')}</header>`;
  let browser,focus=1,level=0,first=false,puzzle,index=-1;
  function open(id){
    if(id==='daily'){
      puzzle=Training.daily(Records.day());
      const saved=ledger.daily[puzzle.day];
      index=saved?puzzle.hand.indexOf(saved.correct?saved.tile:puzzle.best.tile):-1;
    }else{
      browser={book:id==='book',query:'',category:'',filter:''};
    }
    openModal(id);
  }
  function goal(id){
    if(!McrCatalog[id-1])return;
    if(modal==='guide'&&menuStack[menuStack.length-1]?.modal==='goal'&&id===focus)return closeModal();
    focus=id;
    level=Math.min(2,ledger.practice[focus]||0);
    first=modal==='book'&&!!ledger.book[focus];
    openModal('goal');
  }
  function select(id,title,list,key){
    return `<select id="${id}" aria-label="${title}"><option value="">${title}</option>${list.map(v=>`<option ${v===key?'selected':''}>${v}</option>`).join('')}</select>`;
  }
  function patternCard(c){
    const p=ledger.book[c.id],rank=Records.tier(p),cleared=ledger.practice[c.id];
    const earned=browser.book?!!p:!!cleared;
    const mark=browser.book?icon('lotus'):icon('check');
    const status=browser.book?(p?rank+(p.mastered?' · Mastered':' · '+times(p.count)):c.category):
      cleared?levels[cleared-1]+' cleared':c.category;
    const info=`<span class="lsMarker ${browser.book?rank:'drill'}">${earned?mark:String(c.id).padStart(2,'0')}</span>
      <span class="lsLabel">${c.name}<small>${status} · ${badge(c)}</small></span>${icon('right')}`;
    return act('lsGoal'+c.id,info,'lsCard'+(earned?' earned':''),'Pattern '+c.id+', '+c.name+', '+status);
  }
  function rows(){
    const {book,query,category,filter}=browser;
    const q=query.trim().toLowerCase().replace(/^#/,'');
    const matches=McrCatalog.filter(c=>{
      const p=ledger.book[c.id],done=ledger.practice[c.id];
      if(q&&(/^\d+$/.test(q)?+q!==c.id:!c.name.toLowerCase().includes(q)))return false;
      if(category&&category!==c.category)return false;
      if(!filter)return true;
      if(book)return filter==='Mastered'?p?.mastered:Records.tier(p)===filter;
      if(filter==='To clear')return !done;
      if(filter==='Cleared')return !!done;
      return done===levels.indexOf(filter)+1;
    });
    if(!matches.length)return `<div class="lsEmpty">${icon(book?'lotus':'aim')}<p>No patterns match these filters.</p>${act('lsReset','Show all 81','secondary')}</div>`;
    // A quick first choice, then the familiar numbered list, with no duplicates.
    const suggested=!book&&!q&&!category&&!filter;
    const chunk=items=>`<div class="lsGrid">${items.map(patternCard).join('')}</div>`;
    if(suggested)return '<h4>Try these first</h4>'+chunk(picks.map(id=>McrCatalog[id-1]))+
      '<h4>More patterns</h4>'+chunk(matches.filter(c=>!picks.includes(c.id)));
    return chunk(matches);
  }
  function browse(){
    const {book,query,category,filter}=browser;
    const count=Object.keys(book?ledger.book:ledger.practice).length;
    const progress=`<div class="lsProgress"><b>${count} / 81</b> ${book?'collected':'cleared'}<span><i style="width:${100*count/81}%"></i></span></div>`;
    const again=!book&&resume()?act('resumePractice',icon('play')+'Continue #'+practiceSave.practice.id,'glass lsContinue'):'';
    const options=book?medals:['To clear','Cleared',...levels];
    const filters=`<div class="lsSearch">
       <input id="lsFind" type="search" value="${clean(query)}" placeholder="Find by name or number" aria-label="Find a pattern by name or number" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="search">
       ${select('lsCategory','All categories',categories,category)}
       ${select('lsFilter',book?'All medals':'All progress',options,filter)}
     </div>`;
    const hint=book?'<p class="lsLegend">Competition wins · <b>Bronze</b> 1 · <b>Silver</b> 5 · <b>Gold</b> 10 · Win on Hard at 8 points to <b>master</b></p>':'';
    return header(book?'Collection':'Practice',progress+again)+filters+hint+
      `<div class="scroll" id="lsRows">${rows()}</div>`;
  }
  function filterRows(){
    const list=document.getElementById('lsRows');
    list.innerHTML=rows();list.scrollTop=0;
  }
  document.addEventListener('input',e=>{
    if(e.target.id!=='lsFind')return;
    browser.query=e.target.value;
    filterRows();
  });
  document.addEventListener('keydown',e=>{
    if(e.target.id==='lsFind'&&e.key==='Enter')e.target.blur();
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='lsCategory')browser.category=e.target.value;
    else if(e.target.id==='lsFilter')browser.filter=e.target.value;
    else return;
    filterRows();
  });
  function setup(){
    const c=McrCatalog[focus-1],earned=ledger.book[focus],cleared=ledger.practice[focus];
    const rank=Records.tier(earned);
    const marks=earned?`<span class="lsAward ${rank}">${icon('lotus')}${rank}${earned.mastered?' · Mastered':''}</span>`:'';
    const title=`<span class="lsN">#${focus}</span>${c.name}`;
    const line=earned?`<div class="lsRibbons">${marks}<span>${times(earned.count)} · Best hand ${earned.best} pts</span>
      ${act('lsSwap',first?'See example':'See first win','glass')}</div>`:'';
    const showFirst=earned&&first;
    const sample=showFirst?earned.first.groups:c.example.concat(c.case.flowers?.length?[c.case.flowers]:[]);
    const witness=showFirst?'First win · '+shortDay(earned.first.day)+' · '+earned.first.fan+' pts':c.description;
    const levelInfo=[
      'Start close to the finish. Look for one key tile.',
      'Rebuild part of the target hand against three opponents.',
      'Shape the hand from a looser start. Watch how calls change the draws.'
    ][level];
    const choices=levels.map((x,i)=>act('lsLevel'+i,x+(i===cleared-1?icon('check'):''),level===i?'on':'',
      x+(i===cleared-1?', cleared':''),'aria-pressed="'+(i===level)+'"')).join('');
    return header(title,`<b class="lsPts">${badge(c)}</b>`)+
      `<div class="scroll lsSetup ${earned?'lsWon':''}">
        ${line}<p>${witness}</p>
        <div class="lsExample ${sample.flat().length>15?'many':''}">${groups(sample)}</div>
        <div class="lsControls"><b>Practice</b><div class="segments">${choices}</div></div>
        <p class="lsLevelNote">${levelInfo}</p>
       </div>
       <footer>
         <small>${resume()?'Replaces only your practice hand.':'8-point minimum · No medals in practice.'}</small>
         ${act('study'+focus,icon('book')+'Guide','secondary')}
         ${act('lsStart','Start practice'+icon('play'),'primary')}
       </footer>`;
  }
  function daily(){
    const {hand,day,best,answers,options}=puzzle;
    const saved=ledger.daily[day],t=hand[index];
    const mine=saved&&options.find(x=>x.tile===saved.tile);
    const option=options.find(x=>x.tile===t);
    const rack=hand.map((face,i)=>act('lsPick'+i,tile(face),'lsPick'+(index===i?' chosen':''),Tiles.name(face),
      'aria-pressed="'+(index===i)+'"')).join('');
    const cap=header('Daily puzzle',`<span class="lsDate">${shortDay(day)}</span>`);
    const deal=`<div class="lsRack">${rack}</div>`;
    if(!saved)return cap+`<div class="scroll lsQuestion">
      <h3>Which discard leaves the most winning tiles?</h3>
      <p>East seat · East round · 8 points · No other tiles visible</p>${deal}
      <p class="lsTip">Count all unseen copies that could win on your next ordinary draw.</p>
      </div><footer><small aria-live="polite">${option?'Discard '+Tiles.name(t):'Tap one tile to discard.'}</small>
      ${act('lsCheck','Check answer'+icon('check'),'primary','',option?'':'disabled')}</footer>`;
    const verdict=saved.correct?(answers.length===1?'Best discard!':'One of two best discards!'):'Your pick · '+copies(mine.outs);
    const waits=option.waits.map(w=>`<span>${tile(w.tile)}<b>×${w.left}</b><small>${w.self} pts</small></span>`).join('');
    return cap+`<div class="scroll lsSolved">
      <div class="lsVerdict"><strong>${saved.correct?icon('check'):tile(saved.tile)}${verdict}</strong>
       <span>Best ${strip(answers)} ${copies(best.outs)}</span></div>
       ${deal}
       <p aria-live="polite">${option.reason}</p>
       <div class="lsWaits">${waits}</div>
      </div><footer><small>Tap any tile to compare discards.</small>
      ${act('lsMine','My pick','secondary')}${act('lsBest','Best','secondary')}${act('close','Done','primary')}</footer>`;
  }
  function handle(id){
    const n=Number((id.match(/\d+$/)||['-1'])[0]);
    if(id.startsWith('lsGoal'))return goal(n);
    if(id==='lsStart')return beginPractice(focus,level);
    if(id==='lsReset'){
      browser.query=browser.filter=browser.category='';
    }else if(id==='lsSwap')first=!first;
    else if(id.startsWith('lsLevel'))level=n;
    else if(id.startsWith('lsPick'))index=n;
    else if(id==='lsCheck'&&index>=0&&!ledger.daily[puzzle.day]){
      Records.daily(ledger,puzzle,puzzle.hand[index]);saveLedger();
      if(!puzzle.answers.includes(puzzle.hand[index]))index=puzzle.hand.indexOf(puzzle.best.tile);
    }else if(id==='lsMine')index=puzzle.hand.indexOf(ledger.daily[puzzle.day].tile);
    else if(id==='lsBest')index=puzzle.hand.indexOf(puzzle.best.tile);
    else return;
    showPanel();
  }
  globalThis.Lessons={panels:{book:browse,practice:browse,goal:setup,daily},open,goal,handle};
})();
