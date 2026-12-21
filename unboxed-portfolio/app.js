'use strict';
const $=s=>document.querySelector(s), imageFile=n=>'assets/'+n+'.jpg', num=i=>String(i+1).padStart(2,'0');
const img=(n,alt='')=>'<img loading="lazy" src="'+imageFile(n)+'" alt="'+alt+'">';
const book=$('#book'),zoom=$('#zoom'),works=[...tracks,...bonus];
let active=null,slide=0,drawn=-1,origin=null,ac=null,audible=false,swipe=null;

/* sound */
function tick(freq=440){if(!audible||!ac)return;let o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*.7,now+.07);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.045,now+.01);g.gain.exponentialRampToValueAtTime(.0001,now+.09);o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+.11)}
$('#sound').onclick=async()=>{try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(!audible)await ac.resume();audible=!audible;$('#sound').setAttribute('aria-pressed',String(audible));$('#sound').setAttribute('aria-label',audible?'효과음 끄기':'효과음 켜기');$('#sound span').textContent=audible?'SOUND ON':'SOUND OFF';tick(620)}catch{$('#status').textContent='이 브라우저에서 효과음을 재생할 수 없습니다.'}};

/* Side A: track cards */
const kinds={skitch:'POP-UP',sindallae:'FILM',anamorphic:'3D',digital:'UI/UX'};
function art(p){
  let cls='',html='';
  if(p.id==='skitch')html=img('sk-lineup-thumb','스키치 멤버 라인업 · 루체 · 카민 · 미르');
  else if(p.id==='digital'){cls=' uiux';html='<img class="u1" loading="lazy" src="assets/talk3.jpg" alt=""><img class="u3" loading="lazy" src="assets/cho-phone.jpg" alt=""><img class="u2" loading="lazy" src="assets/sky1.jpg" alt="">'}
  else html=img(p.id==='anamorphic'?'ana-main':'sin-main');
  return '<div class="frame'+cls+'">'+html+'</div>';
}
$('#grid').innerHTML=tracks.map((p,i)=>
  '<a class="track" href="#p/'+p.id+'" aria-label="'+p.name+' 프로젝트 보기">'+art(p)+
  '<div class="track-info"><div><p class="tk"><b>'+num(i)+'</b><span>'+kinds[p.id]+'</span></p><h3>'+p.title+'</h3><p class="sub">'+p.name+' · '+p.category+'</p></div><span class="more" aria-hidden="true">자세히 보기</span></div></a>'
).join('');
$('#insert-tracks').innerHTML=tracks.map((p,i)=>'<a href="#p/'+p.id+'"><span class="n">'+num(i)+'</span><b>'+p.title+'</b><i>'+kinds[p.id]+'</i></a>').join('');
$('#insert').inert=true;

/* ───────── the album: tear the wrap → open the case → a card falls out ───────── */
const stage=$('#art'),hero=$('.hero'),film=$('#film'),tear=$('#tear'),disc=$('#disc'),face=$('.disc-face'),pcpop=$('#pcpop');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let wrapped=true,lastCard=-1;
function steps(n){document.querySelectorAll('#stepper li').forEach((li,k)=>{li.classList.toggle('on',k===n);li.classList.toggle('done',k<n)})}
function rip(){if(!audible||!ac)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(1400,t);o.frequency.exponentialRampToValueAtTime(180,t+.22);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.03,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.27)}
const heroXY=el=>{const h=hero.getBoundingClientRect(),r=el.getBoundingClientRect();return {x:r.left-h.left,y:r.top-h.top,w:r.width,h:r.height}};

/* particles: pixel glitter + plastic shards, drawn on a canvas over the hero */
const fx=$('#fx'),fc=fx.getContext('2d');let parts=[],fxRun=false,FW=0,FH=0;
function sizeFx(){const r=hero.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);FW=r.width;FH=r.height;fx.width=FW*d;fx.height=FH*d;fc.setTransform(d,0,0,d,0,0)}
const PAL=['#e5007e','#ff5fb0','#ffffff','#d9d8de','#bfe7ff','#ffe98a'];
function emit(x,y,n,o={}){if(reduce)return;for(let k=0;k<n;k++){const a=(o.dir??-Math.PI/2)+(Math.random()-.5)*(o.spread??Math.PI*1.6),v=(o.speed??260)*(.35+Math.random()*.9);
  parts.push({x:x+(Math.random()-.5)*(o.w||0),y:y+(Math.random()-.5)*(o.h||0),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??620,r:Math.random()*6.3,vr:(Math.random()-.5)*12,
  s:o.shard?6+Math.random()*12:(o.size??2)+Math.random()*(o.size?o.size:3),life:0,max:(o.life??1)*(.6+Math.random()*.7),c:o.shard?'#ffffff':PAL[Math.floor(Math.random()*(o.mono?2:PAL.length))],shard:!!o.shard})}
  if(!fxRun){fxRun=true;requestAnimationFrame(tickFx)}}
let fxT=0;
function tickFx(t){const dt=Math.min(.033,(t-fxT)/1000||.016);fxT=t;fc.clearRect(0,0,FW,FH);
  parts=parts.filter(p=>(p.life+=dt)<p.max);
  for(const p of parts){p.vx*=.985;p.vy=p.vy*.985+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;const a=1-p.life/p.max;
    fc.save();fc.translate(p.x,p.y);fc.rotate(p.r);
    if(p.shard){fc.globalAlpha=a*.55;fc.fillStyle='rgba(255,255,255,.18)';fc.strokeStyle='rgba(255,255,255,.75)';fc.lineWidth=1;fc.beginPath();fc.moveTo(-p.s*.5,-p.s*.3);fc.lineTo(p.s*.6,-p.s*.1);fc.lineTo(-p.s*.1,p.s*.55);fc.closePath();fc.fill();fc.stroke()}
    else{fc.globalAlpha=a;fc.fillStyle=p.c;const z=Math.round(p.s);fc.fillRect(-z/2,-z/2,z,z);if(z>4){fc.fillRect(-z,-.5,z*2,1);fc.fillRect(-.5,-z,1,z*2)}}
    fc.restore()}
  if(parts.length)requestAnimationFrame(tickFx);else{fxRun=false;fc.clearRect(0,0,FW,FH)}}

/* dot-matrix field behind the hero: an LED grid with a slow star, a scan line,
   a magenta spotlight under the pointer and ripples when something happens */
const dots=$('#dots'),dc=dots.getContext('2d');let DW=0,DH=0,waves=[],spot={x:-999,y:-999,a:0,ta:0},dotsOn=true,dotsRun=false,T0=performance.now();
function sizeDots(){const r=hero.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);DW=r.width;DH=r.height;dots.width=DW*d;dots.height=DH*d;dc.setTransform(d,0,0,d,0,0)}
const DOTC=['#232326','#303035','#45454c','#5a1a3c','#8f0f55','#e5007e','#ff7cc0','#ffffff'];
function wave(){const r=heroXY(stage);waves.push({x:r.x+r.w*.5,y:r.y+r.h*.5,t:(performance.now()-T0)/1000});if(waves.length>4)waves.shift();runDots()}
function drawDots(now){
  const t=(now-T0)/1000,gap=DW<700?13:16,ar=heroXY(stage),cx=ar.x+ar.w*.52,cy=ar.y+ar.h*.5,R=ar.w*.62,rot=t*.05,co=Math.cos(rot),si=Math.sin(rot),breathe=1+.035*Math.sin(t*.9);
  spot.a+=(spot.ta-spot.a)*.08;dc.clearRect(0,0,DW,DH);
  const buckets=DOTC.map(()=>[]);const sy=((t*140)%(DH+500))-250;
  for(let y=gap/2;y<DH;y+=gap)for(let x=gap/2;x<DW;x+=gap){
    let dx=x-cx,dy=y-cy;const ux=(dx*co-dy*si)/(R*breathe),uy=(dx*si+dy*co)/(R*breathe);
    const star=Math.pow(Math.abs(ux),.55)+Math.pow(Math.abs(uy),.55);
    let lvl=star<=1?(star<.55?2:1):0,size=star<=1?2.2:1.6;
    const ds=Math.abs(y-sy);if(ds<46){lvl=Math.max(lvl,ds<16?2:1);size+=.6*(1-ds/46)}
    if(spot.a>.02){const d=Math.hypot(x-spot.x,y-spot.y);if(d<160){const m=(1-d/160)**1.6*spot.a;size+=m*2.8;if(m>.62)lvl=6;else if(m>.4)lvl=Math.max(lvl,5);else if(m>.2)lvl=Math.max(lvl,4);else if(m>.06)lvl=Math.max(lvl,3)}}
    for(const w of waves){const age=t-w.t,rr=age*620,dd=Math.abs(Math.hypot(x-w.x,y-w.y)-rr);if(age<1.8&&dd<30){const m=(1-dd/30)*(1-age/1.8);size+=m*3.4;if(m>.55)lvl=7;else if(m>.3)lvl=Math.max(lvl,6);else lvl=Math.max(lvl,5)}}
    buckets[lvl].push(x,y,size)}
  buckets.forEach((b,k)=>{if(!b.length)return;dc.fillStyle=DOTC[k];dc.beginPath();for(let q=0;q<b.length;q+=3){const z=b[q+2];dc.rect(b[q]-z/2,b[q+1]-z/2,z,z)}dc.fill()});
  waves=waves.filter(w=>t-w.t<1.8)}
function loopDots(now){if(!dotsOn){dotsRun=false;return}drawDots(now);requestAnimationFrame(loopDots)}
function runDots(){if(reduce){drawDots(performance.now());return}if(!dotsRun&&dotsOn){dotsRun=true;requestAnimationFrame(loopDots)}}
hero.addEventListener('pointermove',e=>{const h=hero.getBoundingClientRect();spot.x=e.clientX-h.left;spot.y=e.clientY-h.top;spot.ta=1});
hero.addEventListener('pointerleave',()=>{spot.ta=0});
hero.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')spot.ta=0});
new IntersectionObserver(es=>{dotsOn=es[0].isIntersecting&&!document.hidden;runDots()}).observe(hero);
document.addEventListener('visibilitychange',()=>{dotsOn=!document.hidden;runDots()});
const heroRO=new ResizeObserver(()=>{sizeDots();sizeFx();if(reduce)drawDots(performance.now())});heroRO.observe(hero);

/* unwrap */
function unwrap(){if(!wrapped)return;wrapped=false;
  const r=heroXY(tear),f=heroXY(film);
  emit(r.x+r.w*.5,r.y+r.h*.5,110,{w:r.w,h:r.h,speed:360,life:1.3});
  emit(f.x+f.w*.5,f.y+f.h*.55,26,{w:f.w*.8,h:f.h*.6,shard:true,speed:200,g:380,life:1.6});
  emit(r.x+r.w,r.y+r.h*.5,30,{dir:0,spread:1.2,speed:520,life:.9,mono:true});
  film.classList.add('torn');stage.classList.add('unwrapped','shake');setTimeout(()=>stage.classList.remove('shake'),450);
  rip();steps(1);wave();setTimeout(()=>{film.hidden=true},950)}

/* tear strip: drag it or click it; glitter trails the free end while dragging */
let pull=null;
tear.addEventListener('pointerdown',e=>{pull={x:e.clientX,last:0};tear.setPointerCapture(e.pointerId);film.classList.add('dragging')});
tear.addEventListener('pointermove',e=>{if(!pull)return;const d=Math.max(0,e.clientX-pull.x);tear.style.setProperty('--pull',d+'px');tear.style.setProperty('--pr',Math.min(d/14,8)+'deg');
  if(d-pull.last>10){pull.last=d;const r=heroXY(tear);emit(r.x+r.w,r.y+r.h*.5,4,{speed:140,life:.7,size:1.5,mono:true})}});
tear.addEventListener('pointerup',()=>{if(!pull)return;pull=null;film.classList.remove('dragging');unwrap()});
tear.addEventListener('pointercancel',()=>{pull=null;film.classList.remove('dragging');tear.style.removeProperty('--pull');tear.style.removeProperty('--pr')});
tear.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)unwrap()});
film.addEventListener('click',()=>unwrap());

/* random work card */
const cardArt={skitch:['pc-luce','SK!TCH'],sindallae:['sin-main','SINDALLAE'],anamorphic:['ana-main','ANAMORPHIC'],digital:['sky1','UI/UX']};
function dealCard(){let k;do{k=Math.floor(Math.random()*tracks.length)}while(k===lastCard&&tracks.length>1);lastCard=k;pcpop.querySelector('img').src=imageFile(cardArt[tracks[k].id][0]);pcpop.href='#p/'+tracks[k].id;pcpop.querySelector('.pc-no').textContent='TRACK '+num(k);pcpop.querySelector('.pc-t').textContent=cardArt[tracks[k].id][1];pcpop.setAttribute('aria-label','랜덤 카드 · '+tracks[k].name+' 보기');
  setTimeout(()=>{if(!stage.classList.contains('opened'))return;const r=heroXY(pcpop);emit(r.x+r.w*.5,r.y+r.h*.3,22,{w:r.w,h:r.h*.4,speed:200,life:.9,mono:true})},1250)}

function unbox(open){
  if(open&&wrapped){unwrap();setTimeout(()=>unbox(true),reduce?0:700);return}
  stage.classList.toggle('opened',open);$('#insert').inert=!open;$('#insert').setAttribute('aria-hidden',String(!open));
  for(let id of ['#unbox','#lid'])$(id).setAttribute('aria-expanded',String(open));
  $('#lid').tabIndex=open?-1:0;$('#unbox').textContent=open?'앨범 닫기':'앨범 열기';
  pcpop.tabIndex=open?0:-1;pcpop.setAttribute('aria-hidden',String(!open));
  if(open){dealCard();spinOn();const a=heroXY(stage);emit(a.x+a.w*.5,a.y+a.h*.45,34,{w:a.w*.15,h:a.h*.6,speed:240,life:1,g:300});wave()}
  steps(open?2:1);tick(open?650:320);
}
$('#unbox').onclick=()=>unbox(!stage.classList.contains('opened'));$('#lid').onclick=()=>unbox(true);

/* tilt + holographic foil follow the mouse */
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduce)return;const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,k=stage.classList.contains('opened')?.5:1;stage.classList.add('tilting');stage.style.setProperty('--ry',(x*16*k).toFixed(2)+'deg');stage.style.setProperty('--rx',(-y*12*k).toFixed(2)+'deg');stage.style.setProperty('--mx',((x+.5)*100).toFixed(1)+'%');stage.style.setProperty('--my',((y+.5)*100).toFixed(1)+'%')});
stage.addEventListener('pointerleave',()=>{stage.classList.remove('tilting');stage.style.setProperty('--rx','0deg');stage.style.setProperty('--ry','0deg')});

/* the disc: spins once opened, and can be spun by hand */
let ang=0,vel=0,spinning=false,drag=null,lastT=0,spun=0;
const paint=()=>{face.style.transform='rotate('+ang.toFixed(1)+'deg)'};
function frame(t){const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;const open=stage.classList.contains('opened');if(!drag){vel+=((open?36:0)-vel)*Math.min(1,dt*1.4);ang+=vel*dt}paint();if(drag||open||Math.abs(vel)>.5)requestAnimationFrame(frame);else spinning=false}
function spinOn(){if(reduce||spinning)return;spinning=true;lastT=performance.now();requestAnimationFrame(frame)}
const angleAt=e=>{const r=disc.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
disc.addEventListener('pointerdown',e=>{if(!stage.classList.contains('opened'))return;e.stopPropagation();disc.setPointerCapture(e.pointerId);drag={a:angleAt(e),t:performance.now()};spinOn()});
disc.addEventListener('pointermove',e=>{if(!drag)return;const a=angleAt(e),now=performance.now();let d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;ang+=d;vel=Math.max(-1600,Math.min(1600,d/(Math.max(1,now-drag.t)/1000)*.6+vel*.4));drag.a=a;drag.t=now;paint();spun+=Math.abs(d);
  if(spun>45){spun=0;tick(320+Math.min(420,Math.abs(vel)/3));if(Math.abs(vel)>500){const h=hero.getBoundingClientRect();emit(e.clientX-h.left,e.clientY-h.top,5,{speed:220,life:.6,mono:true})}}});
const endDrag=()=>{drag=null};disc.addEventListener('pointerup',endDrag);disc.addEventListener('pointercancel',endDrag);
runDots();

/* Side B: back-cover list */
$('#extra').innerHTML=bonus.map((p,i)=>
  '<li><a href="#p/'+p.id+'"><span class="no">B'+num(i)+'</span><span class="t"><b>'+p.name+'</b><small>'+p.role+'</small></span><span class="type">'+p.type+'</span><span class="arr" aria-hidden="true">→</span></a></li>'
).join('');

/* For Amorepacific: four fit points */
const fit=[
  ['팬이 손에 쥐는 굿즈를 만들어 봤습니다','스키치 데뷔 팝업의 굿즈 라인업을 직접 디자인했습니다. 현수막, 포토카드, 실물 앨범, 연구소 명찰, 티셔츠와 관람객 증정 엽서까지 만들었고, 팝업에는 약 300명이 다녀갔습니다.','#p/skitch','SK!TCH 굿즈 보기'],
  ['화면에 맞춰 상세페이지를 설계합니다','초원 앱의 영문 앱스토어 상세페이지를 모바일과 태블릿 화면에 맞춰 따로 구성했고, 프리랜서로 아로마 오일 상품 상세페이지도 디자인했습니다.','#p/digital','상세페이지 보기'],
  ['팬덤의 공개 일정을 운영해 봤습니다','로고 영상부터 멤버 공개, 트레일러, 라이브, 뮤직비디오까지 이어지는 공개 순서에 맞춰 팝업 전시 준비를 연결했습니다. 예정에 없던 라이브 쇼츠는 평균 약 2,000회 조회됐습니다.','#p/skitch','콘텐츠 공개 과정 보기'],
  ['AI로 빠르게 만들고 끝까지 다듬습니다','이오콘텐츠그룹의 50부작 AI 숏폼 드라마에서 GPT 이미지 생성부터 Seedance 영상화, 후반 편집까지 참여했고, 신달래전으로 CJ CGV 한국화 AI 미디어아트 공모전 최우수상을 받았습니다.','#p/rescue','AI 콘텐츠 작업 보기']
];
$('#fit').innerHTML=fit.map(([t,d,href,go],i)=>'<li><a href="'+href+'"><span class="no">'+num(i)+'</span><h3>'+t+'</h3><p>'+d+'</p><span class="go">'+go+' →</span></a></li>').join('');

/* SK!TCH case study */
const pic=(src,cap)=>'<button class="pic" data-zoom="'+src+'" data-cap="'+cap+'"><img loading="lazy" src="assets/'+src+'" alt="'+cap+'"><span>'+cap+'</span></button>';
const pullHTML='<div class="good pulltile"><span class="ph"><button class="pulled" id="face" disabled aria-label="열지 않은 멤버 카드">SK!</button></span><span class="tx"><b>포토카드 뽑기<em>WEB ONLY</em></b><small id="pull-text" aria-live="polite">세 멤버 중 한 장을 뽑아보세요.</small><button class="outline" id="draw">카드 뽑기</button></span></div>';
function caseHTML(c){
  const stats=c.stats?'<div class="stats">'+c.stats.map(([pre,n,u,t])=>'<div><b>'+(pre?'<small>'+pre+'</small>':'')+n+'<em>'+u+'</em></b><span>'+t+'</span></div>').join('')+'</div>':'';
  return stats+c.chapters.map((ch,i)=>{
    let b='<p>'+ch.text+'</p>';
    if(ch.list)b+='<ul class="chap-list">'+ch.list.map(([k,v])=>'<li><b>'+k+'</b><span>'+v+'</span></li>').join('')+'</ul>';
    if(ch.steps)b+='<ol class="steps">'+ch.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
    if(ch.vids)b+=vgrid(ch.vids);
    if(ch.yts)b+='<div class="yt-row">'+ch.yts.map(([l,u],k)=>'<a class="btn '+(k?'line-d':'dark')+' yt" href="'+u+'" target="_blank" rel="noopener"><small>YouTube</small>'+l+' <span aria-hidden="true">↗</span></a>').join('')+'</div>';
    if(ch.imgs)b+='<div class="pics '+(ch.layout||'two')+'">'+ch.imgs.map(([s,cap])=>pic(s,cap)).join('')+'</div>';
    if(ch.goods)b+='<div class="goods">'+ch.goods.map(([s,n,d,tag,cls])=>'<button class="good'+(cls?' '+cls:'')+'" data-zoom="'+s+'" data-cap="'+n+'"><span class="ph"><img loading="lazy" src="assets/'+s+'" alt="'+n+'"></span><span class="tx"><b>'+n+(tag?'<em>'+tag+'</em>':'')+'</b><small>'+d+'</small></span></button>').join('').replace('<button class="good full"',pullHTML+'<button class="good full"')+'</div>';
    return '<section class="chap"><div class="chap-h"><small>'+num(i)+'</small><h3>'+ch.title+'</h3>'+(ch.mine?'<em class="mine">ALL DESIGNED BY ME</em>':'')+(ch.tag?'<em class="ctag">'+ch.tag+'</em>':'')+'</div><div class="chap-b">'+b+'</div></section>';
  }).join('');
}

/* zoom */
function large(n,caption){$('#zoom-image').src=n.includes('.')?'assets/'+n:imageFile(n);$('#zoom-image').alt=caption;$('#zoom-caption').textContent=caption;zoom.showModal();$('#close-zoom').focus();tick()}
$('#close-zoom').onclick=()=>zoom.close();

/* gallery */
function setSlide(index,feedback=true){if(!active?.media.length)return;slide=(index+active.media.length)%active.media.length;const [n,label,caption]=active.media[slide];$('#photo').src=imageFile(n);$('#photo').alt=caption;$('#caption').textContent=caption;$('#count').textContent=num(slide)+' / '+String(active.media.length).padStart(2,'0');$('#enlarge').setAttribute('aria-label',label+' 확대 보기');document.querySelectorAll('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slide)));if(feedback)tick(370+slide*40)}

/* photocard pull */
const members=[['carmine','카민'],['mir','미르'],['luce','루체']];
function draw(){const options=[0,1,2].filter(i=>i!==drawn);drawn=options[Math.floor(Math.random()*options.length)];const [n,label]=members[drawn],face=$('#face');face.innerHTML=img('pc-'+n,label+' 프로필');face.disabled=false;face.setAttribute('aria-label',label+' 카드 확대');face.onclick=()=>large('pc-'+n,'SK!TCH · '+label+' 멤버 프로필');face.classList.remove('drawn');void face.offsetWidth;face.classList.add('drawn');$('#pull-text').textContent=label+'의 카드가 나왔습니다.';$('#draw').textContent='한 장 더 뽑기';tick(720)}

/* project dialog */
const vcard=k=>{const v=videos[k];return '<a class="vcard" href="https://youtu.be/'+v.id+'" target="_blank" rel="noopener"><span class="vthumb"><img src="assets/'+v.img+'.jpg" alt="" loading="lazy"><i aria-hidden="true"></i></span><span class="vmeta"><small>YouTube · '+v.sub+'</small><b>'+v.title+'</b><em>영상 보기 <span aria-hidden="true">↗</span></em></span></a>'};
const vgrid=ks=>'<div class="vgrid n'+ks.length+'">'+ks.map(vcard).join('')+'</div>';
/* keep words joined by a middle dot, and a closing bracket with its particle, on one line */
function tidy(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('svg,script,style,.nw')||!/\S·\S|[」』〉》)’”][가-힣]/.test(n.data)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),list=[];
  while(w.nextNode())list.push(w.currentNode);
  list.forEach(n=>{const f=document.createDocumentFragment();let last=0;n.data.replace(/[^\s·]+(?:·[^\s·]+)+|[^\s]*[」』〉》)’”][가-힣]+/g,(m,i)=>{f.append(n.data.slice(last,i));const sp=document.createElement('span');sp.className='nw';sp.textContent=m;f.append(sp);last=i+m.length});f.append(n.data.slice(last));n.replaceWith(f)});
}
function render(p){
  $('#book video')?.pause();active=p;slide=0;drawn=-1;
  const featured=tracks.includes(p),set=featured?tracks:bonus,i=set.indexOf(p),next=set[(i+1)%set.length];
  $('#track-no').textContent=(featured?'SIDE A / TRACK ':'SIDE B / BONUS ')+num(i);
  const title='<div class="book-title"><small>'+p.type+'</small><h2 id="book-title" class="'+(featured?'':'kr')+'">'+p.title+'</h2>'+(featured?'<p>'+p.name+'　/　'+p.date+'</p>':'')+'</div>';
  const nt=notes[p.id]||{},tools=nt.tools?'<div class="tools"><small>TOOLS</small><ul>'+nt.tools.map(t=>'<li>'+t+'</li>').join('')+'</ul></div>':'';
  const desc='<div class="desc"><div>'+(p.lead?'<h3>'+p.lead+'</h3>':'')+'<p>'+p.text+'</p></div><aside class="role"><small>MY ROLE</small><p>'+p.role+'</p>'+(p.note?'<p>'+p.note+'</p>':'')+tools+'</aside></div>';
  const gallery=p.media.length?'<figure class="gallery"><div class="screen"><img id="photo" alt=""><button id="enlarge">확대 보기</button></div><figcaption aria-live="polite"><span id="caption"></span><span id="count" class="count"></span></figcaption></figure>'+(p.media.length>1?'<div class="tabs" role="group" aria-label="프로젝트 이미지 선택">'+p.media.map((m,j)=>'<button data-slide="'+j+'">'+m[1]+'</button>').join('')+'</div>':''):'';
  let special='';
  if(p.id==='skitch')special='<div class="special pull"><button class="pulled" id="face" disabled aria-label="열지 않은 멤버 카드">SK!</button><div><h3>PHOTOCARD PULL</h3><p id="pull-text" aria-live="polite">스키치 멤버 프로필로 만든 웹 한정 카드. 세 멤버 중 한 장을 뽑아보세요.</p><button class="outline" id="draw">포토카드 뽑기</button></div></div>';
  if(p.video)special='<div class="special"><h3>FILM PLAYER</h3><p>'+p.videoLabel+'</p><video aria-label="'+p.name+' 영상" controls playsinline preload="none" poster="'+imageFile(p.poster)+'" src="assets/'+p.video+'"></video></div>';
  const why=nt.why?'<section class="why"><div><small>WHY</small><h4>이 프로젝트를 시작한 이유</h4></div><p>'+nt.why+'</p></section>':'',take=nt.take?'<section class="take"><div><small>TAKEAWAY</small><h4>결론과 시사점</h4></div><p>'+nt.take+'</p></section>':'';
  const foot='<div class="book-foot">'+(p.link?'<a class="underline" href="'+p.link+'" target="_blank" rel="noopener">'+p.action+' ↗</a>':'<span></span>')+'<a class="outline" href="#p/'+next.id+'">다음 '+(featured?'트랙':'작업')+' · '+next.name+' →</a></div>';
  if(p.case)special='';
  const film=watch[p.id]?'<section class="watch"><div><small>WATCH</small><h4>영상으로 보기</h4></div>'+vgrid(watch[p.id])+'</section>':'';
  $('#book-body').innerHTML=title+desc+why+(p.case?caseHTML(p.case):gallery)+film+special+take+foot;tidy($('#book-body'));
  document.querySelectorAll('#book-body [data-zoom]').forEach(x=>x.onclick=()=>large(x.dataset.zoom,x.dataset.cap));
  if(p.media.length){setSlide(0,false);$('#enlarge').onclick=()=>large(p.media[slide][0],p.media[slide][2]);document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>setSlide(Number(b.dataset.slide)))}
  if(p.id==='skitch')$('#draw').onclick=draw;
  if(!book.open)book.showModal();book.scrollTop=0;document.body.style.overflow='hidden';document.title=p.name+' · UNBOXED';$('#close').focus({preventScroll:true});
}

/* routing */
function route(){let h=location.hash.slice(1),p=h.startsWith('p/')?works.find(w=>w.id===h.slice(2)):null;if(zoom.open)zoom.close();if(p){render(p);return}if(book.open){$('#book video')?.pause();book.close();document.body.style.overflow='';document.title='UNBOXED · 이채린 디자인 포트폴리오';origin?.focus({preventScroll:true});origin=null;active=null}}
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#p/"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();let url=a.getAttribute('href');if(location.hash===url)return;if(!book.open){origin=a;history.pushState({folio:true},'',url)}else history.replaceState(history.state,'',url);route();tick()});
window.addEventListener('hashchange',route);
function closeBook(){if(history.state?.folio)history.back();else location.replace(tracks.includes(active)?'#tracks':'#archive')}
$('#close').onclick=closeBook;book.addEventListener('cancel',e=>{e.preventDefault();closeBook()});
function backdrop(d,fn){d.addEventListener('click',e=>{if(e.target!==d)return;let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fn()})}
backdrop(book,closeBook);backdrop(zoom,()=>zoom.close());
window.addEventListener('keydown',e=>{if(!book.open||zoom.open||e.target.closest('video')||!active?.media.length)return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();setSlide(slide+(e.key==='ArrowRight'?1:-1))}});
book.addEventListener('pointerdown',e=>{if(e.target.id==='photo'&&e.pointerType!=='mouse')swipe=[e.clientX,e.clientY]});
book.addEventListener('pointerup',e=>{if(!swipe)return;let dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)setSlide(slide+(dx<0?1:-1))});
book.addEventListener('pointercancel',()=>swipe=null);
document.querySelectorAll('.sym-list li').forEach(li=>{const pin=document.querySelector('.pin[data-pin="'+li.dataset.pin+'"]');if(!pin)return;li.onmouseenter=()=>pin.classList.add('on');li.onmouseleave=()=>pin.classList.remove('on')});
tidy($('main'));
route();
