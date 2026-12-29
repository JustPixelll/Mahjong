'use strict';
let audio=null;
const knock=new Audio('clack.wav');knock.volume=.68;
function sound(type='tap'){
  if(!pref.sound)return;
  if(type==='tile'||type==='draw'){
    knock.playbackRate=type==='draw'?.89:1.04;
    knock.volume=type==='draw'?.36:.68;
    knock.currentTime=0;knock.play().catch(()=>{});return;
  }
  try{
    if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume();
    function note(f,delay,volume,life,wood){
      const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;
      o.type=wood?'triangle':'sine';o.frequency.setValueAtTime(f,t);
      if(wood)o.frequency.exponentialRampToValueAtTime(f*0.52,t+life);
      v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.003);
      v.gain.exponentialRampToValueAtTime(.0001,t+life);
      o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+life+.01);
    }
    if(type==='end'||type==='deal'){
      (type==='deal'?[440,659]:[523,659,784,1046]).forEach((f,i)=>note(f,i*.095,.057,.59,false));
    }else note(760,0,.048,.053,true);
  }catch(e){/* Audio can be disabled by the host. */}
}
function schedule(){
  clearTimeout(timer);
  if(!inGame||modal||document.hidden||Game.waiting(g))return;
  const duration=[950,560,220][pref.speed];
  timer=setTimeout(()=>{
    if(modal||document.hidden||!inGame||Game.waiting(g))return;
    Game.step(g);advance();
  },Math.floor(duration*(g.phase==='call'?.58:.65)));
}
function advance(){
  selected=-1;modal='';menuStack.length=0;
  if(g.end){modal='result';sound('end')}
  else if(g.phase==='call'||(g.phase==='move'&&g.drawn==null))sound('tile');
  else if(!g.turn)sound('draw');
  saveHand();Review.record(g);render();
}
function launch(){
  inGame=true;modal=g.end?'result':'';menuStack.length=0;selected=-1;
  Review.record(g);render();
}
function openModal(id){
  clearTimeout(timer);
  if(modal!==id&&modal){
    const sc=overlay.querySelectorAll('.scroll,nav');
    menuStack.push({modal,scroll:Array.from(sc,x=>x.scrollTop),query:overlay.querySelector('#search')?.value,
      guideMode,tab,open:Array.from(overlay.querySelectorAll('details'),(d,i)=>d.open?i:-1).filter(x=>x>=0)});
  }
  modal=id; showPanel();
}
function closeModal(){
  if(!modal)return;
  const back=menuStack.pop();
  modal=back?back.modal:'';
  if(back){guideMode=back.guideMode;tab=back.tab}
  render();
  if(back){
    const input=overlay.querySelector('#search');
    if(back.query&&input){input.value=back.query;input.dispatchEvent(new Event('input',{bubbles:true}))}
    overlay.querySelectorAll('details').forEach((el,i)=>el.open=back.open.includes(i));
    overlay.querySelectorAll('.scroll,nav').forEach((el,i)=>el.scrollTop=back.scroll[i]||0);
  }
}
function choose(n){
  if(g.phase!=='move'||g.turn||n<0||n>=g.players[0].hand.length)return;
  if(n===selected){tableAction('discard'+n);return}
  selected=n;
  // Do not move the hit box under a finger on the second tap.
  document.querySelectorAll('.held').forEach((el,i)=>el.classList.toggle('chosen',n===i));
  document.querySelector('.controls').outerHTML=actionRow();
  markMatches();
}
function handle(id){
  const n=Number((id.match(/\d+$/)||['-1'])[0]);
  if(id.startsWith('set-')){
    const key=id.split('-')[1];
    if(modal==='setup'){
      if(key==='mode'){
        config.mode=n?'mcr':'classic';
        config.minimum=n?config.mcrMin:config.hkMin;
      }else{
        config[key]=n;
        if(key==='minimum')config[config.mode==='mcr'?'mcrMin':'hkMin']=n;
      }
    }else{
      pref[key]=['speed','style','table','tiles'].includes(key)?n:!!n;write(PKEY,pref);
      if(key==='indices')makeFaces();
      applyPrefs();
      if(modal==='hint'){refreshHint();return}
    }
    const before=overlay.querySelector('.scroll')?.scrollTop||0;
    showPanel();const sc=overlay.querySelector('.scroll');if(sc)sc.scrollTop=before;return;
  }
  if(id==='close'){closeModal();return}
  if(id==='home'){leaveTable();return}
  if(id==='settings'||id==='pause'){settingsTab=0;openModal(id);return}
  if(id.startsWith('settingsTab')){settingsTab=n;showPanel();return}
  if(id==='unseen'||id==='history'||id==='result'||id==='stats'||id==='review'||id==='inspectWait'){openModal(id);return}
  if(id==='practice'||id==='book'||id==='daily'){Lessons.open(id);return}
  if(id.startsWith('ls')){Lessons.handle(id);return}
  if(id.startsWith('train')){Lessons.goal(n);return}
  if(id==='resumePractice'&&practiceSave){g=practiceSave;launch();return}
  if(id==='retry'&&g.practice){beginPractice(g.practice.id,g.practice.level);return}
  if(id==='guide'||id==='learn'||id==='readClassic'||id==='readComp'){
    const m=id==='readClassic'?false:id==='readComp'?true:inGame?isMcr():pref.mode==='mcr';
    openGuide(m?'mcr':'classic',id==='learn'?'How to play':m?'All 81':'Hands');
    return;
  }
  if(id.startsWith('study')){openGuide('mcr',McrCatalog[n-1].category,n);return}
  if(id.startsWith('tab')){tab=activeTabs()[n];showPanel();return}
  if(id==='new'){
    config={mode:pref.mode,difficulty:pref.difficulty,length:pref.length,minimum:pref.minimum,mcrMin:pref.mcrMin,hkMin:pref.hkMin,master:pref.master};
    openModal('setup');return;
  }
  if(id==='deal'){newTable();return}
  if(id==='confirmDeal'){confirmDeal();return}
  if(id==='resume'){launch();return}
  if(id==='lastHand'&&g?.end){launch();if(Review.available(g))openModal('review');return}
  if(!inGame)return;
  if(id==='again'||id==='next'){
    g=Game.deal(g.config,id==='next'?g:null);sound('deal');advance();return;
  }
  if(id==='restore'){restoreResult();return}
  if(id.startsWith('rv')){Review.handle(id,g);return}
  if(id.startsWith('player')){focusSeat=n;openModal('inspect');return}
  if(id==='hint'&&Game.waiting(g)&&!g.end){refreshHint();return}
  if(id==='compare'){routeList=Coach.routes(g,0,styleName());routeIndex=0;openModal('compare');return}
  if(id.startsWith('route')){routeIndex=n;showPanel();return}
  if(id==='chooseRoute'){
    selected=g.players[0].hand.lastIndexOf(routeList[routeIndex].tile);
    menuStack.length=0;modal='';render();return;
  }
  if(id==='follow'){tableAction(suggestion.action,true);return}
  if(id==='playSelected'){tableAction('discard');return}
  if(id==='acceptCall'){tableAction(previewChoice.action,true);return}
  if(id.startsWith('pick')){choose(n);return}
  tableAction(id);
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]');
  if(!btn||btn.disabled||(!overlay.hidden&&!overlay.contains(btn)))return;
  if(!btn.dataset.do.startsWith('pick'))sound();
  handle(btn.dataset.do);
});
document.addEventListener('visibilitychange',schedule);
document.addEventListener('contextmenu',e=>e.preventDefault());
window.goBack=function(){
  if(modal)closeModal();
  else if(inGame)openModal(g.end?'result':'pause');
  else return false;
  return true;
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')window.goBack()});
document.addEventListener('input',e=>{
  if(e.target.id!=='search')return;
  const s=e.target.value.trim().toLowerCase().replace(/^#/,'');
  let count=0;
  overlay.querySelectorAll('.example').forEach(el=>{
    el.hidden=/^\d+$/.test(s)?+s!==+el.id.slice(7):!el.dataset.key.includes(s);
    if(!el.hidden)count++;
  });
  document.getElementById('found').textContent=count===1?'1 pattern':count+' patterns';
  e.target.closest('.scroll').scrollTop=0;
});
makeFaces();
Rules.init().then(render).catch(()=>{
  stage.innerHTML='<div class="compat">The Mahjong scorer could not start. Update Android System WebView or Chrome, then reopen Jade Table.</div>';
});
