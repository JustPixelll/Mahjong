'use strict';
let audio=null;
function sound(type='tap'){
  if(!pref.sound)return;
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
    }else if(type==='tile'){
      note(1170,0,.089,.056,true);note(670,.018,.048,.045,true);note(2030,.009,.025,.033,true);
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
  selected=-1;modal=previous='';
  if(g.end){modal='result';sound('end')}
  else if(g.phase==='call'||(g.phase==='move'&&g.drawn==null))sound('tile');
  write(GKEY,g);
  render();
}
function launch(){
  inGame=true;modal=previous='';selected=-1;
  if(g.end)modal='result';
  render();
}
function openModal(id){
  clearTimeout(timer);
  if(modal!==id)previous=modal;
  modal=id; showPanel();
}
function closeModal(){
  if(!modal)return;
  modal=previous; previous='';
  render();
}
function choose(n){
  if(g.phase!=='move'||g.turn||n<0||n>=g.players[0].hand.length)return;
  if(n===selected){Game.discard(g,n);advance();return}
  selected=n;
  // Keep the rack in place, so the second tap hits the same physical tile.
  document.querySelectorAll('.held').forEach((el,i)=>el.classList.toggle('chosen',n===i));
  document.querySelector('.controls').outerHTML=actionRow();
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
    }
    else{
      pref[key]=key==='speed'?n:!!n;write(PKEY,pref);
      if(key==='indices')makeFaces();
    }
    showPanel();return;
  }
  if(id==='close'){closeModal();return}
  if(id==='home'){modal=previous='';inGame=false;render();return}
  if(id==='audio'){pref.sound=!pref.sound;write(PKEY,pref);render();return}
  if(id==='settings'||id==='pause'||id==='history'||id==='result'){openModal(id);return}
  if(id==='guide'||id==='learn'||id==='readClassic'||id==='readComp'){
    const m=id==='readClassic'?false:id==='readComp'?true:inGame?isMcr():pref.mode==='mcr';
    openGuide(m?'mcr':'classic',id==='learn'?'How to play':m?'All 81':'Hands');
    return;
  }
  if(id.startsWith('study')){openGuide('mcr',McrCatalog[n-1].category,n);return}
  if(id.startsWith('tab')){tab=activeTabs()[n];showPanel();return}
  if(id==='new'){
    config={mode:pref.mode,difficulty:pref.difficulty,length:pref.length,minimum:pref.minimum,mcrMin:pref.mcrMin,hkMin:pref.hkMin};
    openModal('setup');return;
  }
  if(id==='deal'){
    Object.assign(pref,config);write(PKEY,pref);g=Game.deal(config);inGame=true;sound('deal');advance();return;
  }
  if(id==='resume'){launch();return}
  if(id==='again'||id==='next'){
    g=Game.deal(g.config,id==='next'?g:null);sound('deal');advance();return;
  }
  if(!inGame)return;
  if(id.startsWith('player')){focusSeat=n;openModal('inspect');return}
  if(id==='hint'&&Game.waiting(g)&&!g.end){suggestion=recommend();openModal('hint');return}
  if(id==='follow'){modal=previous='';handle(suggestion.action);return}
  if(id.startsWith('pick')){choose(n);return}
  if(g.phase==='call'&&Game.waiting(g)){
    if(id==='pass'||id.startsWith('call')){Game.resolve(g,n);advance()}
  }else if(g.phase==='move'&&g.turn===0){
    if(id==='discard'&&selected>=0)Game.discard(g,selected);
    else if(id==='win'&&Game.canWin(g))Game.win(g);
    else if(id.startsWith('kong'))Game.kong(g,n);
    else return;
    advance();
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]');
  if(!btn||btn.disabled||(!overlay.hidden&&!overlay.contains(btn)))return;
  if(btn.dataset.do!=='audio')sound();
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
