/* Painted faces for a 144-tile Hong Kong set. The host draws the ivory body. */
(function () {
  'use strict';
  const jade='#00714e', red='#c0262e', blue='#134b9e', black='#142738', ivory='#fff9e9', gold='#b98022';
  const names=['East Wind','South Wind','West Wind','North Wind','Red Dragon','Green Dragon','White Dragon',
    'Plum blossom','Orchid','Chrysanthemum','Bamboo flower','Spring','Summer','Autumn','Winter'];
  function name(id) {
    return id < 27 ? (id%9+1)+' of '+['Characters','Bamboo','Dots'][Math.floor(id/9)] : names[id-27];
  }
  const path=(d,c)=>'<path fill="'+c+'" d="'+d+'"/>';
  const line=(d,c,w)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>';
  const round=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const at=(x,y,s,body,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+body+'</g>';
  const glyph=(v,x,y,s,c)=>'<text lang="zh-Hant" x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" stroke="'+c+'" stroke-width="1.25" font-size="'+s+'" font-family="Noto Serif CJK TC,Noto Serif TC,Songti TC,Noto Serif CJK SC,serif" font-weight="900">'+v+'</text>';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function dots(n) {
    function dot(x,y,r,color) {
      let ornament=round(0,0,20,color)+round(0,0,13,ivory)+round(0,0,10,color)+round(0,0,3.8,ivory);
      if(r>=19) ornament+=repeat(8,i=>at(0,0,1,path('M-3 -17Q0 -20 3 -17L0 -14Z',ivory),i*45));
      return at(x,y,r/20,ornament);
    }
    const row=(y,c)=>dot(20,y,14,c)+dot(50,y,14,c)+dot(80,y,14,c);
    const two=(y,c)=>dot(28,y,20,c)+dot(72,y,20,c);
    switch(n) {
      case 1:return round(50,77,45,jade)+round(50,77,40,ivory)+round(50,77,37,blue)+
        repeat(12,i=>at(50,77,1,path('M0 -15Q-15 -28 0 -35Q15 -28 0 -15',ivory)+path('M0 -20Q-7 -26 0 -32Q7 -26 0 -20',jade),i*30))+
        round(50,77,19,ivory)+dot(50,77,16,red);
      case 2:return dot(54,41,26,jade)+dot(47,98,26,blue);
      case 3:return dot(72,28,21,blue)+dot(50,69,21,red)+dot(28,109,20,jade);
      case 4:return dot(28,57,20,blue)+dot(72,57,20,jade)+dot(28,103,20,jade)+dot(72,103,20,blue);
      case 5:return dot(23,54,17,blue)+dot(77,54,17,jade)+dot(50,82,18,red)+dot(23,110,17,jade)+dot(77,110,17,blue);
      case 6:return [52,82,112].map((y,i)=>dot(29,y,14,i?red:jade)+dot(71,y,14,i?red:jade)).join('');
      case 7:return dot(76,19,13,jade)+dot(51,40,13,jade)+dot(26,61,13,jade)+row(87,red)+row(117,red);
      case 8:return repeat(4,i=>dot(30,48+i*23,10.6,blue)+dot(70,48+i*23,10.6,blue));
      case 9:return row(52,jade)+row(82,red)+row(112,blue);
    }
  }
  function bamboo(n) {
    function shoot(x,y,color,k=1,a=0) {
      return at(x,y,k,path('M-9 -18Q0 -21 9 -18L7 -14 7 -3 10 0 7 3 7 14 9 18Q0 21 -9 18L-7 14 -7 3 -10 0 -7 -3 -7 -14Z',color)+
        line('M-1 -14V-5M-1 5V14',ivory,3.4),a);
    }
    const row=(y,k=1)=>[22,50,78].map(x=>shoot(x,y,jade,k)).join('');
    switch(n) {
      case 1:return bird();
      case 2:return shoot(53,42,jade,1.35)+shoot(53,101,jade,1.35);
      case 3:return shoot(52,42,jade,1.27)+shoot(29,100,jade,1.27)+shoot(74,100,jade,1.27);
      case 4:return [27,73].map(x=>shoot(x,57,jade,1.02)+shoot(x,104,jade,1.02)).join('');
      case 5:return [20,80].map(x=>shoot(x,57,blue,.96)+shoot(x,104,jade,.96)).join('')+shoot(50,80,red,1.05);
      case 6:return row(57,1.05)+row(104,1.05);
      case 7:return shoot(51,24,red,.86)+row(66,.94)+row(108,.94);
      case 8:return [59,104].map((y,i)=>shoot(14,y,jade,.91)+shoot(86,y,jade,.91)+
        shoot(39,y,blue,.91,i?-25:25)+shoot(61,y,blue,.91,i?25:-25)).join('');
      case 9:return [52,83,114].map(y=>shoot(21,y,jade,.74)+shoot(50,y,red,.74)+shoot(79,y,blue,.74)).join('');
    }
  }
  function bird() {
    return path('M7 120Q43 101 55 58L70 85Q50 122 7 120',blue)+
      path('M15 130Q39 103 54 68L65 86Q56 120 15 130',jade)+
      line('M64 91L69 111H81M55 94L52 115H63',gold,4)+
      path('M10 55L39 49 35 62Z',gold)+
      path('M44 41Q35 16 70 13L54 33Q66 21 85 24L62 43Z',red)+
      path('M31 53Q38 30 55 38C75 41 61 54 75 63Q107 95 66 103Q36 105 45 67Q46 60 31 53Z',jade)+
      path('M38 52Q49 34 61 51Q56 65 38 52M50 64Q74 73 60 99Q39 93 50 64',ivory)+
      round(50,50,5,black)+round(51,48,1.5,ivory)+
      path('M7 105Q33 78 46 72C67 54 79 74 61 89Q52 99 7 105',blue)+
      line('M26 96L55 77M36 97L60 84',ivory,2.7)+
      path('M20 88Q46 55 61 68Q55 78 20 88',red);
  }
  function flower(id) {
    const k=(id-34)%4,season=id>=38;
    const c=season?red:blue;
    const blossom=(x,y,s,color)=>at(x,y,s,repeat(5,i=>at(0,0,1,path('M0 0C-17 -6 -9 -20 0 -16C9 -20 17 -6 0 0',color),i*72))+round(0,0,5,gold)+round(0,0,2,ivory));
    let art='';
    if(!k) {
      art=line('M13 122Q28 90 43 90L72 66M28 103L24 72M40 91L76 93','#765331',5)+
        blossom(63,67,1.25,season?'#d35570':red)+blossom(24,68,.93,red)+blossom(70,95,.82,red)+blossom(43,84,.58,red);
    } else if(k===1){
      art=path('M45 121Q39 66 6 69Q18 53 45 96Q38 66 53 44L51 105Q77 67 96 87Q73 84 54 122M41 121L8 92Q31 97 41 121',jade)+
          line('M50 118Q52 65 76 63',jade,3)+blossom(73,62,1.14,season?'#d04a67':'#8850a0');
    } else if(k===2){
      art=line('M40 120L49 76',jade,5)+path('M44 111Q24 115 10 88Q37 91 44 111M44 114Q55 87 90 94Q69 120 44 114',jade)+
        repeat(13,i=>at(48,74,1,path('M0 0Q-16 -40 0 -31Q16 -40 0 0',i%2?'#dd9018':red),i*360/13))+blossom(48,74,1.1,'#ffb733');
    } else if(!season) {
      art=line('M30 122L41 49M37 78L68 62M34 97L65 89',jade,5)+path('M57 69Q85 63 94 87Q73 83 57 69M61 65Q77 40 95 48Q88 60 61 65M58 91Q78 96 83 117Q59 111 58 91M37 78Q11 86 8 103Q29 102 37 78M39 72Q10 59 12 41Q36 49 39 72',jade);
    } else {
      art=repeat(6,i=>at(50,82,1,line('M0 0V-38M-10 -30L0 -20 10 -30',blue,4.5),i*60))+round(50,82,8,jade);
    }
    return glyph('梅蘭菊竹春夏秋冬'[id-34],70,36,35,c)+art;
  }
  const cache=[];
  function svg(id,indices=true) {
    const key=id+(indices?0:42);
    if(cache[key]) return cache[key];
    const n=id%9+1;
    let art='',index=n,ink=red;
    if(id<9){
      art=glyph('一二三四五六七八九'[n-1],indices?62:50,54,indices?54:55,black)+glyph('萬',50,119,70,red);
    } else if(id<18) {
      ink=jade;art=bamboo(n);
    } else if(id<27) {
      ink=blue;art=dots(n);
    } else if(id<34) {
      index='ESWNRGW'[id-27];ink=id<31?black:[red,jade,blue][id-31];
      art=id===33?line('M20 43H80V117H20Z',blue,7)+line('M28 51H72V109H28Z',blue,2)+
        line('M20 43L28 51M80 43L72 51M80 117L72 109M20 117L28 109',blue,3)
        :glyph('東南西北中發'[id-27],50,112,87,ink);
    } else {
      index=1+(id-34)%4;ink=id<38?blue:red;art=flower(id);
    }
    if(!indices && id>=9 && id<34 && id!==11 && id!==15 && id!==20 && id!==24 && id!==9 && id!==10 && id!==19) {
      art=at(0,-11,1,art);
    }
    if(indices) art+='<text x="3" y="33" fill="'+ink+'" font-family="Arial,Roboto,sans-serif" font-weight="900" font-size="'+(index==='W'?31:39)+'">'+index+'</text>';
    return cache[key]='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 100 135">'+art+'</svg>';
  }
  globalThis.Tiles={svg,name};
})();
