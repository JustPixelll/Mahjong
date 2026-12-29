'use strict';
const stage=document.getElementById('stage'), overlay=document.getElementById('overlay');
const winds=Game.winds, names=Game.names;
const faces=document.getElementById('faces');
const glyphs={
 lotus:'M5 19H19M7 4H17V9C17 16 7 16 7 9ZM7 6H3Q3 12 8 12M17 6H21Q21 12 16 12M12 14V19',
 puzzle:'M4 5H8Q7 1 11 1Q15 1 14 5H19V10Q23 9 23 13Q23 16 19 15V20H13Q14 16 11 16Q8 16 9 20H4Z',
 aim:'M12 4A8 8 0 1 0 20 12M12 8A4 4 0 1 0 16 12M12 12L21 3M17 7V3M17 7H21',
 chart:'M4 20H20M6 16V10M12 16V4M18 16V7',
 undo:'M3 11A9 9 0 1 1 6 19M3 4V11H10M12 7V12L16 14',
 info:'M12 3A9 9 0 1 1 11.99 3M12 10V16M12 7V7.3',
 play:'M7 4L20 12 7 20Z',pause:'M7 4V20 M17 4V20',
 close:'M5 5L19 19M19 5L5 19', right:'M5 12H19M13 5L20 12 13 19',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 hint:'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 21H14M12 17V12M10 10L12 12 14 10',
 log:'M4 5H20M4 12H20M4 19H15', check:'M4 12L9 17 20 6',
 tile:'M6 4Q6 2 8 2H16Q18 2 18 4V20Q18 22 16 22H8Q6 22 6 20ZM12 7V14M10 9L12 7M10 14H14',
 home:'M2 11L12 3 22 11M5 9V21H10V15H14V21H19V9',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 gear:'M10 2H14L15 5 17 6 20 6 22 10 20 12 20 14 21 17 18 20 15 19 14 22H10L9 19 6 20 3 17 4 14 4 12 2 10 4 6 7 6 9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 flower:'M12 18C6 13 9 7 12 4 15 7 18 13 12 18ZM12 18C5 18 3 13 2 9Q6 9 9 12M12 18C19 18 21 13 22 9Q18 9 15 12M12 18Q6 22 2 18M12 18Q18 22 22 18'
};
const icon=k=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='pause'?3:1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[k]}"/></svg>`;
const act=(id,content,cls='',label='',attrs='')=>`<button class="${cls}" data-do="${id}" ${label?'aria-label="'+label+'"':''} ${attrs}>${content}</button>`;
const tile=(t,cls='')=>`<span class="piece ${cls}" data-face="${t}" role="img" aria-label="${Tiles.name(t)}"><svg viewBox="0 0 100 135"><use href="#mj${t}"/></svg></span>`;
const strip=a=>a.map(t=>tile(t)).join('');
const groups=a=>`<span class="groups">${a.map(g=>`<span class="set">${strip(g)}</span>`).join('')}</span>`;
const capital=s=>s[0].toUpperCase()+s.slice(1);
const showNum=n=>n>0?'+'+n:String(n);
const PKEY='jade.prefs.v1',GKEY='jade.match.v1';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch(e){return fallback}}
function write(key,val){try{localStorage.setItem(key,JSON.stringify(val))}catch(e){saveFailed=true}}
let saveFailed=false;
const pref=Object.assign({indices:true,sound:true,speed:1,mode:'mcr',minimum:8,hkMin:0,mcrMin:8,difficulty:1,length:4,master:0,style:1,match:true,counts:true,risk:false,sets:false,waits:true,preview:true,music:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,table:0,tiles:0,scene:true},read(PKEY,{}));
let g=read(GKEY,null), inGame=false, modal='', previous='', selected=-1, timer=0, config, suggestion, focusSeat=0,tab='How to play';
if(g && (g.version!==1||!g.players||!g.config))g=null;
const unfinished=()=>g&&(!g.end||!g.end.final);
const isMcr=()=>!!g&&g.config.mode==='mcr';
const qualified=s=>s.qualifying==null?s.fan:s.qualifying;
const unit=()=>isMcr()?'pts':'fan';
const modeName=()=>isMcr()?'Competition':'Classic';
const scoreText=s=>s.fan+' '+unit();
function concealedTiles(m,i){
  return i&&m.concealed&&isMcr()&&!g.end?'<span class="piece cover"></span>'.repeat(4):strip(m.tiles);
}
const levels=['Easy','Normal','Hard'];
const lengths={1:'One hand',4:'East round',16:'Full game'};
function makeFaces(){
  faces.innerHTML='<defs>'+Array.from({length:42},(_,t)=>{
    const svg=Tiles.svg(t,pref.indices);
    return '<g id="mj'+t+'">'+svg.slice(svg.indexOf('>')+1,-6)+'</g>';
  }).join('')+'</defs>';
}
function home(){
  const resume=unfinished(), found=Object.keys(ledger.book).length;
  return `<section class="home">
    <div class="top-tools">${act('learn',icon('info')+'How to play','glass')}${act('settings',icon('gear'),'round-btn','Settings')}</div>
    <div class="lobby">
      <div class="brand"><div class="ornament"><i></i>${icon('flower')}<i></i></div>
      <h1>Jade Table</h1><div class="subtitle">Chinese Mahjong</div></div>
      <div class="main-actions">
        ${act(resume?'resume':'new',(resume?'Continue game':'New game')+icon('right'),'primary large')}
        <div class="row">${act('practice',icon('aim')+'Practice','secondary')}${act('guide',icon('book')+'Hand guide','secondary')}</div>
        ${resume?act('new','New game','otherGame'):''}
      </div>
    </div>
    <div class="dock">
      ${act('daily',icon('puzzle')+'<span>Daily puzzle<small>'+(ledger.daily[Records.day()]?'See answer':'One discard')+'</small></span>','dockBtn')}
      ${act('book',icon('lotus')+'<span>Collection<small>'+found+' / 81 patterns</small></span>','dockBtn')}
      ${act('stats',icon('chart')+'<span>Record<small>'+(ledger.mcr.wins+ledger.classic.wins)+' wins</small></span>','dockBtn')}
    </div>
  </section>`;
}
const wind=i=>winds[Game.seat(g,i)];
const roundLabel=()=>winds[g.round]+' '+(g.index%4+1)+(g.repeat?' · Repeat '+g.repeat:'');
function player(i){
  const p=g.players[i], side=i===1||i===3, active=g.phase!=='end'&&((g.phase==='move'&&g.turn===i)||(g.phase==='call'&&Game.waiting(g)&&i===0));
  const open=p.melds.map(m=>`<span class="set ${m.concealed?'closed':''}">${concealedTiles(m,i)}</span>`).join('');
  const extras=p.flowers.length?`<span class="bonus">${icon('flower')}${p.flowers.length}</span>`:'';
  const inner=`<span class="medal">${wind(i)[0]}</span><span class="who">${names[i]}<em>${p.points}</em></span>${extras}`;
  if(!i)return act('player0',inner,'plate self '+(active?'active':''),'Your tiles and points');
  return `<div class="op op${i} ${side?'side':''}">
    <div class="backs">${'<b></b>'.repeat(p.hand.length)}</div>
    ${act('player'+i,inner,'plate '+(active?'active':''),p.name+' · '+wind(i))}
    ${open?act('player'+i,open,'opengroups',p.name+' melds'):''}
  </div>`;
}
function river(i){
  const arr=g.players[i].river;
  const cols=Math.max(i===1||i===3?6:8,Math.ceil(arr.length/(i===1||i===3?4:2)));
  return act('player'+i,arr.map((t,j)=>tile(t,g.latest&&g.latest.i===i&&j===arr.length-1?'last':'')).join(''),
    'river r'+i,names[i]+' discards',`style="--cols:${cols}"`);
}
function compass(){
  const mark=names.map((_,i)=>`<span class="dir d${i} ${g.turn===i?'hot':''}">${wind(i)[0]}</span>`).join('');
  return act('history',`${mark}<strong>${Game.left(g)}</strong><small>Wall</small>`,'compass','Wall and play history');
}
function hand(){
  const p=g.players[0], draw=g.phase==='move'&&g.turn===0&&g.drawn!=null;
  const aids=rackAids(p,draw);
  const h=p.hand.map((t,i)=>act('pick'+i,tile(t)+aids[i].mark,'held '+aids[i].cls+' '+(selected===i?'chosen ':'')+(draw&&i===p.hand.length-1?'drawn':''),Tiles.name(t)+aids[i].label)).join('');
  const m=p.melds.map(m=>`<span class="set ${m.concealed?'closed':''}">${strip(m.tiles)}</span>`).join('');
  return `<div class="rack">${h}${m?act('player0',m,'mygroups','Declared groups'):''}</div>`;
}
function afterDiscard(p){
  const t=p.hand[selected],ctx=Game.context(g,0),seen=pref.counts?Math.max(0,4-ctx.seen[t])+' unseen':'';
  return [seen,pref.risk?Coach.risk(g,0,t).label+' risk':'',Game.left(g)===0?'Last discard':''].filter(Boolean).join(' · ')||'Tap again to discard';
}
function actionRow(){
  const o=g.offer,p=g.players[0];
  const log=g.log[g.log.length-1];
  const note=log?names[log.who]+' '+log.what+(log.tile!=null?' '+Tiles.name(log.tile):''):'';
  let status='',buttons='',cls='';
  if(g.phase==='call'&&Game.waiting(g)){
    cls='calling'+(o.choices.length>=4?' many':'');
    status=`<b>${names[o.from]}${o.rob?' adds':' discards'} ${Tiles.name(o.tile)}</b>`+(o.short?`<small>${qualified(o.short)} ${unit()} · Need ${g.config.minimum} to win</small>`:'');
    buttons=act('pass','Pass','secondary')+o.choices.map((c,i)=>c.type==='win'?act('call'+i,'Win · '+scoreText(c.score),'primary'):
      act('call'+i,capital(c.type)+groups([c.tiles]),'callbtn')).join('');
  }else if(g.phase==='move'&&!g.turn){
    const sel=selected>=0,win=Game.canWin(g);
    status=sel?`<b>${Tiles.name(p.hand[selected])}</b><small>${afterDiscard(p)}</small>`:
      (win?`<b>Mahjong!</b><small>${g.score.items[0].name}</small>`:g.score?`<b>Only ${qualified(g.score)} ${unit()}</b><small>${g.config.minimum} needed to win</small>`:`<b>Your turn</b><small>${g.drawn==null?'Discard after your call':'Choose a tile to discard'}</small>`);
    buttons=Game.kongs(g).map((a,i)=>act('kong'+i,'Kong '+tile(a.tile),'callbtn',capital(a.type)+' kong')).join('')+
      (win?act('win','Win · '+scoreText(g.score),'primary'):'')+
      act('discard','Discard',''+(sel&&!win?'primary':'secondary'),'',sel?'':'disabled');
  }else if(g.end){
    status=`<b>Hand complete</b>`;buttons=act('result','Results','primary');
  }else{
    status=`<b>${names[g.turn]}${g.phase==='call'?(o.rob?' adds ':' discarded ')+Tiles.name(o.tile):' is playing…'}</b><small>${g.phase==='call'?(o.rob?'Added kong':'Checking calls'):note}</small>`;
  }
  const waits=waitingStrip();
  const extra=g.phase==='move'&&!g.turn?Number(Game.canWin(g))+Game.kongs(g).length:0;
  return `<div class="controls ${cls} ${extra?'multiple':''} ${waits?'withWait':''} ${extra>=2?'tight':''}">${player(0)}<div class="status">${status}</div>${waits}<div class="acts">${buttons}</div></div>`;
}
function board(){
  const ready=Game.waiting(g)&&!g.end;
  return `<section class="board wind${g.round}">${pref.scene?scenery():''}
    <div class="trim"></div>
    <div class="tl">${act('pause',icon('pause'),'round-btn','Pause')}${g.branch?act('restore',icon('undo')+'End replay','glass'):g.practice?act('study'+g.practice.id,`<b>Practice · #${g.practice.id}</b><small>${McrCatalog[g.practice.id-1].name}</small>`,'roundinfo goal'):act('history',`<b>${roundLabel()}</b><small>${isMcr()?'MCR':'Classic'} · ${g.config.minimum} ${unit()} min</small>`,'roundinfo')}</div>
    <div class="tr">${act('guide',icon('book')+'Guide','glass') }${act('hint',icon('hint')+'Hint','glass light','Show recommended play',ready?'':'disabled')}</div>
    ${[1,2,3].map(player).join('')}${[0,1,2,3].map(river).join('')}${compass()}
    ${actionRow()}${hand()}
  </section>`;
}
function render(){
  applyPrefs();
  if(inGame)Game.syncNames(g);
  stage.innerHTML=inGame?board():home();
  if(inGame)markMatches();
  stage.inert=!!modal;
  if(modal)showPanel();
  else{overlay.hidden=true;overlay.innerHTML=''}
  schedule();
}
function head(title){return `<header><h2>${title}</h2>${act('close',icon('close'),'round-btn','Close')}</header>`}
function segmented(key,v,opts){
  return `<div class="segments">${opts.map(([val,label])=>act('set-'+key+'-'+val,label,v===val?'on':'','',`aria-pressed="${v===val}"`)).join('')}</div>`;
}
function setup(){
  const min=config.minimum,m=config.mode==='mcr';
  const text=m?(min===8?'Official minimum. Flowers count only after you qualify.':'Practice minimum. Flowers do not count toward it.'):
    min===0?'Any complete hand wins. A good place to start.':min===3?'A common Hong Kong minimum. All Pungs earns 3 fan.':min>=4?'Try a Full Flush for 6 fan.':'All bonuses count toward the minimum.';
  return `${head('New game')}
    <div class="scroll settings">
    <div class="option"><b>Rules</b>${segmented('mode',+m,[[0,'Hong Kong Classic'],[1,'Chinese Competition']])}</div>
    <div class="option"><b>Opponents</b>${segmented('difficulty',config.difficulty,levels.map((x,i)=>[i,x]))}</div>
    <div class="option"><b>Style</b>${segmented('master',+config.master,[[0,'Personalities'],[1,'Master']])}</div>
    <div class="option"><b>Minimum ${m?'points':'fan'}</b>${segmented('minimum',min,Array.from({length:m?9:7},(_,i)=>[i,i]))}</div>
    <p class="opt-note">${text}</p>
    <div class="option"><b>Length</b>${segmented('length',config.length,Object.keys(lengths).map(x=>[+x,lengths[x]]))}</div>
    </div><footer><small>${unfinished()?'This replaces your saved game.':config.master?'Master adapts to the scores and tiles left.':'Lin plays fast · Mei defends · Bo aims high'}</small>${act('deal','Deal tiles'+icon('right'),'primary')}</footer>`;
}
function options(paused){return settingsPanel(paused)}
