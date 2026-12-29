'use strict';
let guideMode='mcr',focusPattern=0;
const classicTabs=['How to play','Hands','Honors','Flowers','Winning','Limits','Rare finishes','Scoring'];
const compTabs=['All 81','Special','Chows','Pungs','Kongs','Honors','Suits','Waits','Finishes','Scoring','How to play'];
const activeTabs=()=>guideMode==='mcr'?compTabs:classicTabs;
function openGuide(mode,topic,id=0){
  guideMode=mode;tab=topic;focusPattern=id;
  openModal('guide');
}
function lesson(title,body,example){
  return `<article class="lesson"><div><h3>${title}</h3><p>${body}</p></div>${example?groups(example):''}</article>`;
}
function intro(m){
  return lesson('Aim for four sets and a pair',m?
    'Most winning hands use 14 tiles. Combine four sets with a matching pair. For other shapes, open Special and look for Seven Pairs, Thirteen Orphans and knitted hands.':
    'Mix four runs or matching sets, then add two identical tiles. Seven Pairs and Thirteen Orphans are the exceptions. The Hands and Limits tabs show both.',Rules.catalog[0].example)+
    lesson('Take a turn','You sit at the bottom. East starts, then South, West and North. The game draws for you. Your new tile sits a little apart. Tap a tile to see its name, then tap it again or press Discard. Use Hint whenever you have a choice.')+
    lesson('Check a discard','Select a tile to see whether discarding it leaves you ready to win. Unseen tiles may be in the wall or in another hand. When the hint says “Draw”, you must draw that tile yourself to earn the indicated score.')+
    lesson('Recognise the suits','Characters, Bamboo and Dots each run from 1 through 9. There are four copies of each. The bird is 1 Bamboo.',[[0,1,2],[9,10,11],[18,19,20]])+
    lesson('Winds and dragons','East, South, West and North are winds. Red, green and white are dragons. These seven honors come in sets of four, too. They can make pairs, pungs and kongs.',[[27,28,29,30],[31,32,33]])+
    lesson('Chow','Three consecutive numbers in one suit. You may call a chow only from the player just before you, on your left. Pick the exact run you want, then discard.',[[10,11,12]])+
    lesson('Pung','Three identical tiles. Call a pung from any player’s latest discard, then discard one of your own.',[[31,31,31]])+
    lesson('Kong','Four identical tiles count as one set. Claim a discard with three in hand, declare four concealed tiles on your draw, or add a fourth tile to an exposed pung. You get a replacement draw. Another player may win on an added tile.',[[24,24,24,24]])+
    lesson('Claim or pass','Win takes priority over pung or kong, then chow. The closest winner in turn order takes the discard. Pass to keep your hand flexible.'+(m?'':' After passing a win, draw before claiming another discard of that same tile to win.'))+
    lesson('Win the hand',m?'Tap Win when the button appears. Competition normally requires eight points before flowers. Try a Mixed Straight, with 1–2–3, 4–5–6 and 7–8–9 in three different suits. That earns eight on its own.':'Tap Win when the button appears. At 0 fan any complete hand wins. At 3, try All Pungs or a Half Flush. Flowers and how you go out can add fan.',m?McrCatalog[38].example:undefined)+
    lesson('Read the table','The middle number counts remaining draws. Tap it for play history and unseen copies. Tap a player to check their public tiles. An arrow marks the latest discard. Your wind and points sit beside your name.')+
    lesson('Tile aids','Turn aids on or off under Pause → Tile aids. A diamond marks matches. Dots below tiles mark pairs and pungs, a line marks a run and ! warns of higher estimated risk. Overlapping groups are possibilities. Each tile can only belong to one set.')+
    lesson('Try a different plan','Use Hint → Compare during a discard decision. A line marks tiles to keep. The raised tile is the suggested discard. Select it to return to the table, then confirm or choose another tile. After the hand, Review lets you try another move without changing your score.')+
    lesson('Practice a pattern','Choose Practice on the home screen for a prepared Competition hand. Hints focus on the target. Opponents can still interrupt your plan. Only regular Competition wins earn medals.')+
    lesson('Flowers and seasons','Eight bonus tiles bring the set to 144. They go aside automatically and are replaced. '+(m?'The entire wall is live. Draw replacements from the back.':'A 16-tile reserve at the back supplies replacements.')+' If nobody wins on the last tile or discard, the hand is drawn.',[[34,35,36,37],[38,39,40,41]]);
}
function compScoring(){
  return lesson('The eight-point minimum','The 81 entries include hand shapes, ways to finish and small bonuses. Combine compatible patterns to reach at least eight points before flowers. A lower minimum selected in New game is for practice.')+
    lesson('Read an example','The gold tile completed the hand. The badge shows the value of the named pattern. Open Example score to see every compatible bonus for that hand. Four identical tiles grouped together show a declared kong.')+
    lesson('A straight worth eight','Here 1–2–3, 4–5–6 and 7–8–9 each use a different suit. The Mixed Straight alone meets the minimum. A matching pair and a fourth set complete the hand.',McrCatalog[38].example)+
    lesson('Combine patterns','The scorer chooses a high-scoring arrangement and removes bonuses implied by stronger patterns. For example, All Chows already requires a numbered pair, so it cannot also score No Honors. A genuine zero-point finish earns Chicken Hand, worth eight points.')+
    lesson('Flowers and seasons','Each adds one point after the hand qualifies. With six points and two flowers, you still need two more points to reach an eight-point minimum.')+
    lesson('Settle a hand','Each opponent pays eight points. On a discard, the discarder also pays the hand value. On self-draw, all three also pay the hand value. A 12-point hand therefore wins 36 on a discard or 60 by self-draw.')+
    lesson('Rounds and seats','Everyone starts at zero. East changes every deal, even after a win or draw. An East round has four hands. A full game has sixteen, with opponents changing places between rounds. Highest score wins.')+
    lesson('Rules reference','This edition uses the World Mahjong Organization’s 2021 Green Book, section 3.8 and its illustrated appendix. Table controls automate claims and scoring. Tournament penalties and clocks are omitted.');
}
function rareFinishes(){
  return lesson('Cantonese table traditions','Some Hong Kong tables give special names to these rare finishes. Classic celebrates them on the result screen. They use the normal Classic bonuses and do not change your minimum.')+
    lesson('Moon from the Bottom of the Sea','Win by drawing the last live tile when it is the 1 of Dots. In this example it completes your pair.',[[0,1,2],[10,11,12],[23,24,25],[31,31,31],[18,18]])+
    lesson('Plum Blossom on the Roof','A kong gives you a replacement draw. Win on a 5 of Dots that fills the gap between 4 and 6 of Dots.',[[3,3,3,3],[11,12,13],[27,27,27],[21,22,23],[30,30]]);
}
function rareName(s,winTile){
  if(isMcr()||!s||g.end.from!==-1)return '';
  if(Game.left(g)===0&&winTile===18)return 'Moon from the Bottom of the Sea';
  const w=g.players[g.end.winner];
  if(g.replacement&&winTile===22&&w.hand.includes(21)&&w.hand.includes(23)&&s.groups.slice(w.melds.length).some(a=>a.join(',')==='21,22,23'))return 'Plum Blossom on the Roof';
  return '';
}
const patternId=title=>{
  if(!title)return 0;
  if(title==='One Concealed & One Melded Kong')return 57;
  const entry=McrCatalog.find(x=>title.toLowerCase().split(' × ')[0]===x.name.toLowerCase());
  return entry?entry.id:0;
};
// Reuse 42 small images in the long catalog instead of cloning over 1,100 SVG trees.
function guideImages(){
  let sheet=document.getElementById('catalogFaces');
  if(!sheet){sheet=document.createElement('style');sheet.id='catalogFaces';document.head.appendChild(sheet)}
  if(sheet.dataset.numbers===String(pref.indices))return;
  sheet.dataset.numbers=String(pref.indices);
  sheet.textContent=Array.from({length:42},(_,t)=>
    `.example .art${t}::after{background-image:url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(Tiles.svg(t,pref.indices))}")}`).join('');
}
function printedTile(t,extra=''){
  return `<span class="piece print art${t} ${extra}" role="img" aria-label="${Tiles.name(t)}"></span>`;
}
function scoredExample(o){
  const {tiles,ms,ctx}=Rules.sample(o);
  const s=Rules.score(tiles,ms,ctx);
  let group=-1;
  for(let i=0;i<o.example.length;i++)if(o.example[i].includes(ctx.winTile)&&!ctx.melds.includes(i)&&!ctx.melds.includes(~i))group=i;
  const line=o.example.map((a,i)=>`<span class="set">${a.map((t,j)=>printedTile(t,i===group&&j===a.lastIndexOf(ctx.winTile)?'finishTile':'')).join('')}</span>`).join('');
  const context=(ctx.rob?'Robbed kong':ctx.self?'Self-draw':'Claimed discard')+' · '+Tiles.name(ctx.winTile)+' · '+winds[ctx.seat]+' seat · '+winds[ctx.round]+' round';
  const declared=ctx.melds.map(k=>k>=0?'Group '+(k+1)+' open':'Group '+(~k+1)+' concealed kong');
  const more=s.items.map(a=>`<div class="${a.id===o.id?'focusfan':''}"><span>${a.name}</span><b>${a.fan}</b></div>`).join('');
  return `<article class="entry example" id="pattern${o.id}" data-key="${o.id} ${o.category.toLowerCase()} ${o.name.toLowerCase()}">
    <h3><i>${String(o.id).padStart(2,'0')}</i><b>${o.name}</b><span>${o.fan} ${o.fan===1?'pt':'pts'}</span></h3>
    <p>${o.description}</p>
    <div class="groups">${line}${ctx.flowers.length?`<span class="set">${strip(ctx.flowers)}</span>`:''}</div>
    <p class="sampleNote">${o.note}</p>
    ${!inGame?act('train'+o.id,icon('aim')+'Practice this hand','trainNow'):''}
    <details><summary>Example score <b>${s.fan} pts</b></summary>
    <p>${context}</p><p>${declared.length?declared.join(' · '):'No declared sets'}</p><div class="lines">${more}</div>
    ${ctx.flowers.length?`<p>${s.qualifying} points before flowers</p>`:''}</details></article>`;
}
function guide(){
  const m=guideMode==='mcr';
  const pages=(m?McrCatalog:Rules.catalog).filter(x=>tab==='All 81'||x.category===tab);
  const nav=activeTabs().map((x,i)=>act('tab'+i,x==='Winning'?'Win bonuses':x,tab===x?'current':'')).join('');
  let body='';
  if(tab==='How to play')body=intro(m);
  else if(tab==='Rare finishes')body=rareFinishes();
  else if(tab==='Scoring'&&m)body=compScoring();
  else if(tab==='Scoring'){

    body=lesson('Hong Kong Old Style','House rules vary. These tabs cover every pattern and bonus used at this table. The illustrated groups show the ingredients of each pattern. A bonus alone still needs a complete hand.')+
    lesson('Count the fan','Add all compatible patterns and bonuses. If a hand can be arranged in several ways, the highest score wins. One limit hand replaces all other scoring. The maximum is 13 fan.')+
    `<table><tr><th>Fan</th>${['0','1','2','3','4–6','7–9','10–13'].map(x=>'<th>'+x+'</th>').join('')}</tr><tr><td>Base points</td>${[1,2,4,8,16,32,64].map(x=>'<td>'+x+'</td>').join('')}</tr></table>`+
    lesson('Settle the points','Each player starts with 500 points. On a discard, the discarder pays twice the base and the other two players each pay the base. On self-draw all three pay double. For example, a 3-fan discard win pays 16 + 8 + 8 = 32 points.')+
    lesson('Dealer and rounds','You start as East. East repeats after winning. A draw or another winner moves the deal to the next player. Four dealer positions make a round. A full game runs East, South, West, North. Highest points win, including ties. One hand mode stops after the first deal.')+
    lesson('About this edition','This game follows the Hong Kong Old Style gameplay and scoring tables from Mahjong Wiki and the Central Florida Mahjong scoring sheet. It includes Seven Pairs, distinct pairs only. All flower and win bonuses count toward the minimum.');
  }else if(m){
    const find=tab==='All 81'?`<div class="searchline"><input type="search" autocomplete="off" autocapitalize="off" spellcheck="false" id="search" placeholder="Find a pattern by name or number" aria-label="Search all patterns"><small id="found">81 patterns</small></div>`:'';
    guideImages();
    body=find+pages.map(scoredExample).join('');
  }else{
    body=pages.map(o=>`<article class="entry"><h3>${o.name}<span>${o.fan===13?'Limit · 13':o.fan} fan</span></h3><p>${o.description}</p>${groups(o.example)}</article>`).join('');
  }
  return `<header><h2>Hand guide</h2><div class="modeSwitch">${act('readClassic','Classic',m?'':'on')}${act('readComp','Competition · 81',m?'on':'')}</div>${act('close',icon('close'),'round-btn','Close')}</header><div class="guidebody ${m?'competition':''}"><nav>${nav}</nav><div class="scroll pages">${body}</div></div>`;
}
function inspect(){
  const p=g.players[focusSeat],reveal=focusSeat===0||g.end;
  const row=(label,content)=>`<div class="detail"><h3>${label}</h3>${content||'<span>None yet</span>'}</div>`;
  return `${head(names[focusSeat]+' · '+wind(focusSeat)+' · '+p.points+' pts')}
    <div class="scroll details">
    ${focusSeat?row('Play style','<span>'+(g.config.master?'Master · ':'')+Coach.profile(g,focusSeat).name+'</span>'):''}
    ${reveal?row('Hand',groups([p.hand])):''}
    ${row('Declared sets',p.melds.length?p.melds.map(m=>`<div class="mark"><span class="groups"><span class="set">${concealedTiles(m,focusSeat)}</span></span><small>${m.concealed?'Concealed ':''}${capital(m.type)}</small></div>`).join(''):'')}
    ${row('Flowers & seasons',p.flowers.length?groups([p.flowers]):'')}
    ${row('Discards',p.river.length?groups([p.river]):'')}
    </div><footer>${names.map((n,i)=>act('player'+i,n,i===focusSeat?'primary':'secondary')).join('')}</footer>`;
}
function historyView(){
  return `<header><h2>Play history</h2>${pref.counts?act('unseen',icon('tile')+'Unseen copies','secondary'):''}${act('close',icon('close'),'round-btn','Close')}</header><div class="scroll history"><p>${roundLabel()} &nbsp; · &nbsp; ${Game.left(g)} tiles left &nbsp; · &nbsp; Newest first</p>
  ${g.log.slice().reverse().map(e=>`<div>${e.tile!=null?tile(e.tile):''}<span><b>${names[e.who]}</b> ${e.what} ${e.tile!=null?Tiles.name(e.tile):''}</span></div>`).join('')}
  <div>${names[g.dealer]} started as East.</div></div>`;
}
function shortText(s){
  const count=qualified(s);
  return 'This shape gives '+count+' '+unit()+(isMcr()?' before flowers':'')+'. You need '+g.config.minimum+'.';
}
function mentioned(reason){
  if(reason.includes('One Concealed & One Melded Kong'))return 57;
  const found=McrCatalog.slice().sort((a,b)=>b.name.length-a.name.length).find(o=>reason.toLowerCase().includes(o.name.toLowerCase()));
  return found?found.id:0;
}
function recommend(){
  const p=g.players[0], context=Game.context(g,0);
  const target=g.practice&&Training.suggest(g);
  if(target){
    if(target.action==='discard')selected=target.index;
    return target;
  }
  if(g.phase==='call'){
    const o=g.offer, r=Coach.claim(g,0,o.choices,styleName());
    const c=r.choice, reason=o.short?shortText(o.short)+' '+r.reason:r.reason;
    return {action:c?'call'+o.choices.indexOf(c):'pass',title:c?(c.type==='win'?'Win · '+scoreText(c.score):'Call '+c.type):'Pass',
      reason,pattern:isMcr()?(c&&c.score?c.score.items[0].id:mentioned(r.reason)):0,tiles:c&&c.tiles?c.tiles:[o.tile]};
  }
  if(Game.canWin(g))return {action:'win',title:'Win · '+scoreText(g.score),reason:isMcr()?'Finish with '+(g.score.items.find(a=>a.id!==81)||g.score.items[0]).name+'. Each player pays you '+(g.score.fan+8)+' points for this self-draw.':'You drew the winning tile, so every opponent pays double.',pattern:isMcr()?(g.score.items.find(a=>a.id!==81)||g.score.items[0]).id:0,tiles:[g.drawn]};
  const r=Coach.discard(g,0,styleName());
  const k=Game.kongs(g), idx=k.length?Coach.kong(g,0,k,styleName()):-1;
  if(idx>=0){
    return {action:'kong'+idx,title:'Declare a kong',reason:Coach.previewCall(g,0,k[idx],styleName()),tiles:Array(4).fill(k[idx].tile)};
  }
  const i=p.hand.lastIndexOf(r.tile);selected=i;
  return {action:'discard',title:'Discard '+Tiles.name(r.tile),pattern:isMcr()?patternId(r.plan):0,reason:(g.score?shortText(g.score)+' ':'')+r.reason,tiles:[r.tile],result:r};
}
function hint(){
  const s=suggestion,r=s.result;
  let extra='';
  if(r&&r.waits.length){
    extra=`<h4>Possible finishes · minimum ${g.config.minimum} ${unit()}</h4><div class="waits">${r.waits.map(w=>`<div>${tile(w.tile)}<strong>× ${w.left}</strong><span><span class="${w.self<g.config.minimum?'under':''}">Draw ${w.self} ${unit()}</span><br><span class="${w.discard<g.config.minimum?'under':''}">Claim ${w.discard} ${unit()}</span></span></div>`).join('')}</div>`;
  }else if(r&&r.improving.length){
    extra=`<h4>Tiles that improve the shape</h4><div class="improving">${strip(r.improving)}</div>`;
  }
  const ready=r&&r.distance===0&&r.outs>0&&!g.score;
  const details=ready?((r.onlyClaim?'Claim only':!r.discardOuts?'Self-draw only':'Ready')+' · '+r.outs+' unseen. '+(r.tip||'')):s.reason;
  const mode=Game.left(g)>0&&!g.practice&&s.action!=='win'&&g.phase==='move';
  const info=['Favor quick finishes and lower risk.','Balance speed, risk and hand value.','Aim for more valuable patterns.'];
  return `${head(g.practice?'Practice hint':'Recommended play')}<div class="scroll advice">
    ${mode?'<div class="styleBar">'+segmented('style',pref.style,[[0,'Safe'],[1,'Balanced'],[2,'Ambitious']])+'<small>'+info[pref.style]+'</small></div>':''}
    <div class="recommend">${groups([s.tiles])}<div><h3>${s.title}</h3><p>${details}</p></div></div>
    ${extra}
    ${r&&pref.risk&&r.risk?'<p class="alertText">'+r.risk.label+' risk · '+r.risk.reason+'</p>':''}
    <p class="fine">${r&&!r.finalDiscard?('Unseen tiles can be in the wall or another hand.'+(isMcr()?' Finish estimates exclude flowers.':'')):'Based on your tiles and the public table.'}</p>
    </div><footer>${s.pattern?act('study'+s.pattern,icon('book')+'Example','secondary'):''}${Game.left(g)>0&&g.phase==='move'&&s.action==='discard'?act('compare',icon('chart')+'Compare','secondary'):act('close','Back','secondary')}${act('follow',s.action==='discard'?'Discard tile':s.title,'primary')}</footer>`;
}
function result(){
  const {winner:w,score:s,delta,from,winTile,rob,final}=g.end;
  const heading=w===-1?'Hand drawn':w===0?'You won the hand':names[w]+' won the hand';
  const by=!s?'No live tiles remain.':from===-1?'Self-draw':rob?'Kong robbed from '+names[from]:'Discard by '+names[from];
  const order=[0,1,2,3].sort((a,b)=>g.players[b].points-g.players[a].points);
  const leaders=order.filter(i=>g.players[i].points===g.players[order[0]].points).map(i=>names[i]).join(' & ');
  const caption=final?(g.config.length===1?'Single hand complete':'Final · '+leaders+(leaders.includes('&')?' tied for first':leaders==='You'?' win the game':' wins the game')):isMcr()?g.end.nextName+(g.end.nextName==='You'?' deal next':' deals next'):w===g.dealer?'East deals again':names[(g.dealer+1)%4]+(g.dealer===3?' deal':' deals')+' next';
  return `${head(heading)}<div class="scroll results">
    <div class="scored"><span>${by}</span>${s?tile(winTile):''}<b>${s?(s.limit?'Limit · ':'')+scoreText(s):''}</b></div>
    ${s?`<div class="finished">${groups(s.groups)}</div>
      <p class="breakdown">${rareName(s,winTile)?'<strong>'+rareName(s,winTile)+'</strong><br>':''}${s.items.map(item=>isMcr()?act('study'+item.id,item.name+' +'+item.fan,'scoringLink'):item.name+' ('+item.fan+')').join(isMcr()?' ':' &nbsp; · &nbsp; ')}</p>`:''}
    ${branchLabel()}
    <div class="standings">${order.map(i=>act('player'+i,`<span>${wind(i)[0]} &nbsp; ${names[i]}</span><b>${g.players[i].points}</b><em>${showNum(delta[i])}</em>`,i===w?'winner':'')).join('')}</div>
    </div><footer>${finishControls(final,caption)}</footer>`;
}
function showPanel(){
  const panels={...Lessons.panels,review:()=>Review.panel(g),stats:statsPanel,compare:comparePanel,inspectWait:waitsPanel,replace:confirmReplace,callPreview:decisionPreview,setup,settings:()=>options(false),pause:()=>options(true),guide,hint,inspect,history:historyView,unseen:unseenPanel,result};
  stage.inert=true;
  overlay.hidden=false;
  overlay.innerHTML=`<section class="panel ${modal}" role="dialog" aria-modal="true">${panels[modal]()}</section>`;
  const heading=overlay.querySelector('h2');
  if(heading){heading.id='panelHeading';overlay.firstElementChild.setAttribute('aria-labelledby',heading.id)}
  if(modal==='result'&&g.end.winner===0&&g.end.score&&(g.end.score.limit||isMcr()&&g.end.score.fan>=64)){
    const card=overlay.querySelector('.panel');
    card.classList.add('rare');
    card.querySelector('h2').insertAdjacentHTML('beforeend',icon('lotus'));
    if(pref.motion)card.insertAdjacentHTML('beforeend','<div class="spark" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<i style="left:'+(6+6.6*i)+'%;animation-delay:'+(i%5*.08)+'s"></i>').join('')+'</div>');
  }
  if(modal==='guide'){
    const active=overlay.querySelector('nav .current');
    if(active)active.scrollIntoView({block:'nearest'});
    if(focusPattern){
      const sel=document.getElementById('pattern'+focusPattern);
      if(sel){sel.querySelector('details').open=true;sel.scrollIntoView({block:'start'})}
      focusPattern=0;
    }
  }
}
