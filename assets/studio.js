'use strict';
const LKEY='jade.ledger.v1', TRAINKEY='jade.practice.v1';
let ledger=read(LKEY,Records.create()), practiceSave=read(TRAINKEY,null);
let settingsTab=0, branchRoot=null, previewChoice=null, routeList=[],routeIndex=0;
const saveLedger=()=>write(LKEY,ledger);
const styles=['safe','balanced','ambitious'];
const styleName=()=>styles[pref.style]||'balanced';
const newId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const menuStack=[];
let homeGame=g;
function saveHand(){
  if(g.branch)return;
  if(!g.uid)g.uid=newId();
  if(g.end){
    Records.settle(ledger,g);
    saveLedger();
  }
  if(g.practice){practiceSave=g;write(TRAINKEY,g)}
  else{homeGame=g;write(GKEY,g)}
}
function leaveTable(){
  clearTimeout(timer);
  if(g&&g.branch)return restoreResult();
  g=homeGame;modal='';menuStack.length=0;inGame=false;selected=-1;render();
}
function beginPractice(id,level){
  g=Training.deal(id,level,{difficulty:pref.difficulty,master:pref.master});
  inGame=true;sound('deal');advance();
}
function startBranch(snapshotG){
  branchRoot=g;g=snapshotG;g.branch=true;
  launch();
}
function restoreResult(){
  if(!branchRoot)return;
  g=branchRoot;branchRoot=null;launch();openModal('review');
}
function newTable(){
  if(!inGame&&unfinished()){openModal('replace');return}
  confirmDeal();
}
function confirmDeal(){
  Object.assign(pref,config);write(PKEY,pref);
  g=Game.deal(config);inGame=true;sound('deal');advance();
}
function branchLabel(){
  if(g.branch)return '<b class="notice">Replay · Original score preserved</b>';
  if(g.practice){
    const target=McrCatalog[g.practice.id-1].name;
    return '<b class="notice">'+(Training.completed(g)?'Goal complete · ':'Goal missed · ')+target+'</b>';
  }
  if(!g.award?.length)return '';
  return '<div class="awards">'+g.award.map(x=>'<span>'+icon('lotus')+x+'</span>').join('')+'</div>';
}
function finishControls(final,caption){
  if(g.branch)return act('restore',icon('undo')+'Return to review','primary');
  const review=Review.available(g)?act('review',icon('undo')+'Review','secondary'):'';
  return `<small>${g.practice?'Practice':caption}</small>${review}${act('home','Home','secondary')}${g.practice?act('retry','Try again','primary'):act(final?'again':'next',final?'Play again':'Next hand','primary')}`;
}
function rackAids(p,draw){
  const n=Array(34).fill(0);
  p.hand.forEach(t=>n[t]++);
  return p.hand.map(t=>{
    let tags='',label='',cls='';
    if(!g.end&&pref.sets){
      const inRun=t<27&&[t-2,t-1,t].some(lo=>lo>=0&&lo%9<=6&&n[lo]&&n[lo+1]&&n[lo+2]);
      if(inRun||n[t]>=2){
        label=n[t]>=3?', triplet':n[t]===2?', pair':'';
        if(inRun)label+=', run';
        tags+='<span class="holdMark" aria-hidden="true">'+(n[t]>=3?'•••':n[t]===2?'••':'')+(inRun?'━':'')+'</span>';
      }
    }
    if(!g.end&&pref.risk&&g.phase==='move'&&!g.turn&&Coach.risk(g,0,t).level===2){
      tags+='<i class="caution" aria-hidden="true">!</i>';label+=', higher risk';
    }
    return {mark:tags,label,cls};
  });
}
function markMatches(){
  const target=selected>=0?g.players[0].hand[selected]:g.phase==='call'&&Game.waiting(g)?g.offer.tile:-1;
  stage.querySelectorAll('[data-face]').forEach(x=>x.classList.toggle('matchFace',pref.match&&target===Number(x.dataset.face)&&!x.closest('.chosen')));
}
function waitingStrip(){
  if(!pref.waits||g.phase!=='move'||g.turn||selected<0||!Game.left(g))return '';
  const p=g.players[0],r=Strategy.preview(p.hand,p.melds,Game.context(g,0),selected);
  if(r.distance!==0)return '';
  const label=!r.outs?(r.waits.length?'Below minimum':'No live waits'):r.onlyClaim?'Claim only':!r.discardOuts?'Draw only':'Winning tiles';
  const limit=4;
  return act('inspectWait',`<b>${label}</b>${r.improving.slice(0,limit).map(t=>tile(t)).join('')}${r.improving.length>limit?' +'+(r.improving.length-limit):''}${icon('right')}`,'waitStrip');
}
function waitsPanel(){
  const p=g.players[0],r=Strategy.preview(p.hand,p.melds,Game.context(g,0),selected);
  return head('Winning tiles')+`<div class="scroll"><p>If you discard <b>${Tiles.name(p.hand[selected])}</b>, ${r.outs} unseen copies could win. Minimum ${g.config.minimum} ${unit()}.${isMcr()?' Values exclude flowers.':''}</p>
  <div class="waits">${r.waits.map(w=>`<div>${tile(w.tile)} × ${w.left}<span>Draw ${w.self} ${unit()}<br>Claim ${w.discard} ${unit()}</span></div>`).join('')}</div>
  <p class="fine">Unseen tiles can be in the wall or in another hand. Special finishes can change the score.</p></div><footer>${act('close','Back','secondary')}${act('playSelected','Discard '+Tiles.name(p.hand[selected]),'primary')}</footer>`;
}
function decisionPreview(){
  const {choice}=previewChoice;
  const kong=['concealed','added','kong'].includes(choice.type);
  const title=capital(choice.type)+(kong&&choice.type!=='kong'?' kong':'');
  const effect=Coach.previewCall(g,0,choice,styleName());
  const remove=kong?Array(choice.type==='added'?1:choice.type==='concealed'?4:3).fill(choice.tile):choice.tiles.slice();
  if(!kong)remove.splice(remove.indexOf(choice.tile),1);
  const rack=g.players[0].hand.slice();
  remove.forEach(t=>rack.splice(rack.indexOf(t),1));
  return head('Before you call')+`<div class="scroll"><div class="recommend">${groups([choice.tiles||Array(4).fill(choice.tile)])}<div><h3>${title}</h3><p>${effect}</p></div></div>
    <h4>Tiles left in your hand</h4><div class="heldPreview">${strip(rack)}</div>
    <p class="fine">${kong?'Draw a replacement tile after the kong.':'Discard one tile after taking this set.'} Change previews in Settings under Tile aids.</p>
    </div><footer>${act('close','Back','secondary')}${act('acceptCall','Declare '+title,'primary')}</footer>`;
}
function comparePanel(){
  const a=routeList[routeIndex];
  if(!a)return head('Compare hands')+'<p class="scroll">There is no qualifying example for this position. Use the current hint to improve the shape.</p>';
  const list=routeList.map((o,i)=>act('route'+i,`<b>${o.name}</b><small>${o.value} ${unit()} · ${o.progress}</small>`,i===routeIndex?'current':'')).join('');
  const keep=a.keep.slice(),p=g.players[0].hand;
  const chosen=p.lastIndexOf(a.tile);
  const row=p.map((t,i)=>{
    const at=keep.indexOf(t);
    const cls=i===chosen?'cut':at>=0?'retain':'spare';
    if(at>=0&&i!==chosen)keep.splice(at,1);
    return tile(t,cls);
  }).join('');
  return head('Compare hands')+`<div class="routes"><nav>${list}</nav><div class="scroll">
    <h3>${a.name}</h3>
    <h4>Keep the marked tiles · Discard ${Tiles.name(a.tile)}</h4><div class="routeHand">${row}</div>
    <div class="needRow"><b>Need ${a.distance}</b><div class="routeHand">${strip(a.missing)}</div></div>
    <p>${a.reason}</p>
    <p class="fine">One possible finish · ${a.score} ${unit()}${a.self?' on self-draw':' on a discard'}. Other players may hold these tiles.</p>
    </div></div><footer>${a.id?act('study'+a.id,icon('book')+'Example','secondary'):''}${act('close','Back','secondary')}${act('chooseRoute','Select '+Tiles.name(a.tile),'primary')}</footer>`;
}
function confirmReplace(){
  return head('Replace saved game?')+'<p class="scroll">Dealing a new match will replace your current game. Your collection and practice stay saved.</p><footer>'+act('close','Cancel','secondary')+act('confirmDeal','Deal tiles','primary')+'</footer>';
}
function refreshHint(){
  suggestion=recommend();
  openModal('hint');
}
function tableAction(action,confirmed=false){
  if(!Game.waiting(g)||g.end)return;
  if(action==='discard')action+=''+selected;
  const idx=Number(action.match(/\d+$/)?.[0]??-1);
  const chooseCall=g.phase==='call'&&action.startsWith('call')?g.offer.choices[idx]:null;
  const chooseKong=g.phase==='move'&&action.startsWith('kong')?Game.kongs(g)[idx]:null;
  if(!confirmed&&pref.preview&&(chooseKong||chooseCall&&chooseCall.type!=='win')){
    previewChoice={choice:chooseKong||chooseCall,action};openModal('callPreview');return;
  }
  let play=null;
  if(g.phase==='call'&&(action==='pass'||chooseCall))play=()=>Game.resolve(g,idx);
  if(g.phase==='move'&&!g.turn){
    if(action.startsWith('discard')&&idx>=0&&idx<g.players[0].hand.length)play=()=>Game.discard(g,idx);
    if(chooseKong)play=()=>Game.kong(g,idx);
    if(action==='win'&&Game.canWin(g))play=()=>Game.win(g);
  }
  if(!play)return;
  Review.note(g,action,g.practice?'practice':styleName());play();advance();
}

function unseenPanel(){
  const {seen}=Game.context(g,0);
  const items=Array.from({length:34},(_,i)=>{
    const count=Math.max(0,4-seen[i]);
    return `<span class="${count?'':'spent'}">${tile(i)}<b>×${count}</b></span>`;
  }).join('');
  return head('Unseen copies')+`<div class="scroll"><div class="stock">${items}</div>
    <p class="fine">Four copies of each tile, minus your tiles and all visible sets and discards. Other players may hold the remaining copies.</p></div>`;
}
