/* DUNGAW: everything that moves. One loop runs it all, and only for the parts on screen.
   Skipped completely when the visitor asks for reduced motion. */
(()=>{
const root=document.documentElement,bar=$('#bar'),alt=$('#alt'),dive=$('#dive');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),span=(p,a,b)=>clamp((p-a)/(b-a)),ease=p=>p*p*(3-2*p);
let vw=innerWidth,vh=innerHeight,lastY=scrollY;

/* the bar: solid after the hero, away while reading down, back when you scroll up */
function barState(y,heroH,landed){bar.classList.toggle('solid',y>heroH-90);bar.classList.toggle('landed',landed);
 if(Math.abs(y-lastY)>6){bar.classList.toggle('up',landed&&y>lastY&&!Hero.menu());lastY=y}}
if(!root.classList.contains('mo')){const f=()=>barState(scrollY,$('#top').offsetHeight,scrollY>dive.offsetTop+dive.offsetHeight*.5);addEventListener('scroll',f,{passive:true});f();return}

/* what is on screen right now */
const seen=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)),{rootMargin:'80px 0px'});
const watch=s=>{const e=$(s);io.observe(e);return e};
const once=(els,fn,o={threshold:.25})=>{const i=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){i.unobserve(e.target);fn(e.target)}}),o);els.forEach(e=>i.observe(e))};

/* ---------- hero window ---------- */
const hero=$('#top'),oh=$('#oh'),pull=$('#pull');let ohS=-1;
const live=CabinWindow.start(hero,$('#heroWin'),V,{view:i=>Hero.show(i),shade:s=>{if(Math.abs(s-ohS)>.008){ohS=s;if(s>.45&&pull.classList.contains('show'))pull.classList.add('gone');oh.style.setProperty('--s',clamp((s-.072)/.928).toFixed(3))}},pulled:()=>pull.classList.add('gone')});
if(!live)root.classList.add('still');if(live){Hero.live=live;window.DUNGAW=live;const t=setInterval(()=>{if(!live.ready)return;clearInterval(t);Hero.pause.hidden=false;setTimeout(()=>pull.classList.add('show'),2300);setTimeout(()=>pull.classList.add('gone'),13500)},200)}

/* ---------- headings rise like a shade going up, the rest follows ---------- */
$$('main>section:not(.hero):not(.dive) .h2').forEach(h=>{let i=0;h.classList.add('sh','pre');
 [...h.childNodes].forEach(n=>{const wrap=x=>{const a=document.createElement('span'),b=document.createElement('span');a.className='ln';a.style.setProperty('--i',i++);b.append(x);a.append(b);return a};
  if(n.nodeType===3){const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(w=>f.append(/^\s*$/.test(w)?w:wrap(w)));n.replaceWith(f)}else{const m=document.createElement('span');n.replaceWith(m);m.replaceWith(wrap(n))}})});
once($$('.sh.pre'),h=>h.classList.remove('pre'),{threshold:.3});
const rv=$$('.say,.found,.when .lead,.far .lead,.key,.est-f>*:not(h2),.tix-w,.route li>*:not(.stop),.qs details,.ask-w,.ask .f,.foot .wrap>*').filter(e=>e.getBoundingClientRect().top>vh*.9);
rv.forEach(e=>e.classList.add('rv','pre'));once(rv,e=>e.classList.remove('pre'),{threshold:.08});
const row_=$('#row'),months=$('#months');row_.classList.add('wait');$$('.w',row_).forEach((w,i)=>w.style.setProperty('--wait',180+i*150+'ms'));once([row_],e=>e.classList.remove('wait'),{threshold:.35});
months.classList.add('wait');once([months],e=>e.classList.remove('wait'),{threshold:.4});
const legs=$$('#legs li');legs.forEach(l=>{l.firstElementChild.classList.add('wait')});
once(legs,l=>{const s=$('svg',l),b=$('.lb',l);s.style.setProperty('--end',Math.max(0,b.clientWidth*parseFloat(s.style.getPropertyValue('--f'))-30)+'px');l.firstElementChild.classList.remove('wait')},{threshold:.9});

/* ---------- tours: the outside stays still while the windows slide past it ---------- */
const tours=watch('#tours'),cards=$$('.w',row_).map(w=>({w,img:$('.win-glass img',w),g:$('.win-glass',w)}));
function slide(t,tilt){for(const c of cards){const r=c.w.getBoundingClientRect();if(r.right<-40||r.left>vw+40)continue;const slack=(c.img.offsetWidth-c.g.offsetWidth)/2-1;
 c.img.style.setProperty('--x',clamp(-(r.left+r.width/2-vw/2)*.15+Math.sin(t*.5+r.left*.004)*3-tilt*16,-slack,slack).toFixed(1)+'px')}}
/* drag the row with a mouse */
{let d=null;row_.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button)d={x:e.clientX,s:row_.scrollLeft,m:0}});
 addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x;d.m=Math.max(d.m,Math.abs(x));if(d.m>6){row_.style.scrollSnapType='none';row_.scrollLeft=d.s-x}});
 addEventListener('pointerup',()=>{if(!d)return;const m=d.m;d=null;row_.style.scrollSnapType='';if(m>6)addEventListener('click',e=>{if(row_.contains(e.target)){e.stopPropagation();e.preventDefault()}},{capture:true,once:true})});
 row_.addEventListener('dragstart',e=>e.preventDefault())}

/* ---------- the dive ---------- */
io.observe(dive);const D={land:$('.land',dive),haze:$('.haze',dive),a:$('.dive-a',dive),b:$('.dive-b',dive),wall:$('.wall',dive),img:$('.wall img',dive),wp:$$('.wp',dive),c:[1,2,3,4,5].map(n=>$('.c'+n,dive))};let p_=-1;
function fly(p,t){
 const go=p!==p_;p_=p;
 if(p<.4){D.wall.style.visibility='visible';if(go){const fw=D.img.offsetWidth,fh=D.img.offsetHeight,km=Math.max(vw/(fw*.66),vh/(fh*.68))*1.75,k=Math.exp(Math.pow(span(p,.03,.36),1.25)*Math.log(km)),w=fw*k/2,h=fh*k/2;
  D.img.style.transform=`scale(${k})`;D.wp[0].style.transform=`translate3d(${vw/2-w-vw+1.5}px,0,0)`;D.wp[1].style.transform=`translate3d(${vw/2+w-1.5}px,0,0)`;D.wp[2].style.transform=`translate3d(0,${vh/2-h-vh+1.5}px,0)`;D.wp[3].style.transform=`translate3d(0,${vh/2+h-1.5}px,0)`}}
 else D.wall.style.visibility='hidden';
 const q=ease(span(p,.14,.74)),m=Math.max(vw,vh),s=Math.sin(t*.35)*8,o=1-span(p,.54,.76);
 D.haze.style.opacity=1-ease(span(p,.40,.70));
 D.land.style.transform=`translate3d(0,${(-3*span(p,.4,1)).toFixed(2)}%,0) scale(${(1.04+.34*ease(span(p,.36,1))).toFixed(4)})`;
 const put=(e,x,y,k,a)=>{e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${k.toFixed(3)})`;e.style.opacity=a.toFixed(3)};
 put(D.c[0],-q*m*.62+s,-q*m*.10,1+q*1.1,o);put(D.c[1],q*m*.72-s,q*m*.30,1+q*1.2,o);put(D.c[2],-q*m*.80+s,q*m*.22,1+q*1.3,o);put(D.c[4],s*.6,-q*m*.75,1+q*.9,o);
 put(D.c[3],0,0,.55+1.9*q*q,span(p,.42,.56)*(1-span(p,.72,.90)));
 const a=ease(span(p,.27,.38))*(1-ease(span(p,.50,.62)));D.a.style.opacity=a.toFixed(3);D.a.style.transform=`scale(${(.86+.5*span(p,.27,.66)).toFixed(4)})`;
 D.b.style.transform=`translate3d(0,${((1-ease(span(p,.74,.92)))*118).toFixed(2)}%,0)`}

/* ---------- booking route: a plane follows the dotted line ---------- */
const how=watch('#how'),route=$('#route'),R={bg:$('.r-bg',route),on:$('.r-on',route),pl:$('.r-pl',route),li:$$('li',route),at:[],len:1},hc=$$('.hc',how);
function draw(){const b=route.getBoundingClientRect(),pt=$$('.stop',route).map(s=>{const r=s.getBoundingClientRect();return[r.left-b.left+r.width/2,r.top-b.top+r.height/2]}),side=vw>=900;
 const first=side?[pt[0][0]-60,pt[0][1]+50]:[b.width*.82,-58],P=[first,...pt,...(side?[[pt[3][0]+b.width*.2,pt[3][1]-90]]:[[pt[3][0]+8,b.height-40],[b.width*.8,b.height+30]])];
 const seg=(a,c)=>side?`C${(a[0]+c[0])/2} ${a[1]} ${(a[0]+c[0])/2} ${c[1]} ${c[0]} ${c[1]}`:`C${a[0]} ${(a[1]+c[1])/2} ${c[0]} ${(a[1]+c[1])/2} ${c[0]} ${c[1]}`;
 let d=`M${P[0][0]} ${P[0][1]}`;R.at=[];for(let i=1;i<P.length;i++){d+=seg(P[i-1],P[i]);R.bg.setAttribute('d',d);R.at.push(R.bg.getTotalLength())}
 R.on.setAttribute('d',d);R.len=R.at[R.at.length-1]}
function follow(){const r=route.getBoundingClientRect(),p=clamp(vw>=900?(vh*.86-r.top)/(vh*.62):(vh*.66-r.top)/(r.height)),l=p*R.len,a=R.bg.getPointAtLength(Math.max(0,l-2)),b=R.bg.getPointAtLength(l+2);
 R.on.style.strokeDasharray=`${l} ${R.len+10}`;R.pl.setAttribute('transform',`translate(${b.x} ${b.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3})`);R.li.forEach((x,i)=>x.classList.toggle('on',l>=R.at[i]-4))}

/* ---------- ticket ---------- */
const est_=watch('#estimate'),tix=$('#tix'),stub=$('#stub');let rx=0,ry=0;
addEventListener('dungaw:tear',()=>{stub.animate([{transform:'none',opacity:1},{transform:'rotate(7deg) translateY(6px)',opacity:1,offset:.35},{transform:'rotate(16deg) translate(30px,150px)',opacity:0}],{duration:640,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).finished.then(a=>setTimeout(()=>{a.cancel();stub.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:400})},1400))});

/* ---------- things that float above the page: the cursor, its trail, taps and the flying photo ---------- */
const fx=$('#fx'),top_=()=>{try{fx.matches(':popover-open')&&fx.hidePopover();fx.showPopover()}catch(_){}};top_();
/* a tap leaves a small cloud */
addEventListener('click',e=>{if(e.pointerType!=='touch'||e.target.closest('input,select,textarea'))return;const i=new Image();i.src='images/cloud-1.webp';i.className='puff';i.style.left=e.clientX+'px';i.style.top=e.clientY+'px';fx.append(i);
 i.animate([{transform:'scale(.12)',opacity:.95},{transform:'scale(.8) translateY(-8px)',opacity:.85,offset:.45},{transform:'scale(1.25) translateY(-26px)',opacity:0}],{duration:780,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>i.remove())});
/* the photo grows out of the window into the tour sheet */
addEventListener('dungaw:sheet',e=>{top_();if(C&&C.on)setTimeout(()=>C.over(document.elementFromPoint(C.tx,C.ty)),60);const{from,img}=e.detail;inn.onscroll=()=>{img.style.transform=`translateY(${-inn.scrollTop*.10}px)`};if(!from)return;
 const a=from.getBoundingClientRect(),src=$('img',from),sr=sheet.getBoundingClientRect(),b={left:sr.left,top:sr.top,width:sr.width,height:img.parentElement.offsetHeight},g=new Image();g.className='ghost';g.src=src.currentSrc||src.src;fx.append(g);img.style.opacity=0;
 const box=(r,rad)=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:rad});const show=()=>{img.style.opacity='';img.animate([{opacity:0},{opacity:1}],{duration:260});g.animate([{opacity:1},{opacity:0}],{duration:300}).finished.then(()=>g.remove())};
 Promise.all([g.animate([box(a,'60px'),box(b,'0 0 40px 40px')],{duration:520,easing:'cubic-bezier(.3,.9,.25,1)',fill:'forwards'}).finished,Promise.race([img.decode().catch(()=>{}),sleep(900)])]).then(show)});

/* desktop: the pointer is a small plane that turns with your hand and leaves a trail */
let C=null;
if(matchMedia('(hover:hover) and (pointer:fine)').matches){const cv=document.createElement('canvas'),x=cv.getContext('2d');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';
 const n=el('<div class="cur"><svg viewBox="0 0 48 48"><use href="#pl"/></svg><b></b></div>'),ic=n.firstElementChild,lb=n.lastElementChild;n.style.display='none';fx.append(cv,n);
 const size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();addEventListener('resize',size);
 C={x:0,y:0,tx:0,ty:0,r:-45,on:false,tr:[],dark:true,
  over(t){const f=t&&t.closest&&t.closest('input,select,textarea'),hot=t&&t.closest&&t.closest('a,button,label,summary');n.style.opacity=f?0:1;n.classList.toggle('hot',!!hot);
   const w=!hot&&hero.hasAttribute('data-grab')&&hero.contains(t)?'Pull down':hot&&hot.closest('.w,.g,#legs li')?'Open':'';if(w)lb.textContent=w;n.classList.toggle('say-on',!!w);C.dark=!!(t&&t.closest&&t.closest('.hero,.tours,.dive,.est,.ask,.foot'))&&!(t.closest('.sheet'))},
  frame(dt){if(!C.on)return;const ox=C.x,oy=C.y;C.x+=(C.tx-C.x)*Math.min(1,dt*22);C.y+=(C.ty-C.y)*Math.min(1,dt*22);const dx=C.x-ox,dy=C.y-oy,v=Math.hypot(dx,dy);
   if(v>1.1){let a=Math.atan2(dy,dx)*57.3-C.r;a=((a+540)%360)-180;C.r+=a*Math.min(1,dt*13)}
   n.style.transform=`translate3d(${C.x}px,${C.y}px,0)`;ic.style.transform=`rotate(${C.r}deg)`;
   if(v>.6)C.tr.push({x:C.x-Math.cos(C.r/57.3)*13,y:C.y-Math.sin(C.r/57.3)*13,l:1});C.tr.forEach(p=>p.l-=dt*1.5);C.tr=C.tr.filter(p=>p.l>0);
   x.clearRect(0,0,cv.width,cv.height);x.lineCap='round';for(let i=1;i<C.tr.length;i++){const p=C.tr[i-1],q=C.tr[i];if(Math.hypot(p.x-q.x,p.y-q.y)>90)continue;x.strokeStyle=C.dark?`rgba(255,255,255,${q.l*.55})`:`rgba(229,17,95,${q.l*.5})`;x.lineWidth=1.5+(1-q.l)*7;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}}};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;C.tx=e.clientX;C.ty=e.clientY;if(!C.on){C.on=true;C.x=C.tx;C.y=C.ty;n.style.display='';root.classList.add('cur-on')}C.over(e.target)});
 addEventListener('scroll',()=>{if(C.on)C.over(document.elementFromPoint(C.tx,C.ty))},{passive:true});
 root.addEventListener('mouseleave',()=>{n.style.opacity=0});}

/* tilt: the phone in your hand, or the mouse */
let gx=0,gy=0,tx=0,ty=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/vw-.5;ty=e.clientY/vh-.5}});
if(matchMedia('(pointer:coarse)').matches){let g0=null;addEventListener('deviceorientation',e=>{if(e.gamma==null)return;if(g0==null)g0=e.gamma;g0+=(e.gamma-g0)*.006;tx=clamp((e.gamma-g0)/30,-.5,.5)})}

/* ---------- the loop ---------- */
const size=()=>{vw=root.clientWidth;vh=$('.dive-in').clientHeight;p_=-1;draw()};new ResizeObserver(size).observe(document.body);document.fonts&&document.fonts.ready.then(size);size();
let then=performance.now(),t=0,shown='';
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-then)/1000);then=now;t+=dt;const y=scrollY;gx+=(tx-gx)*Math.min(1,dt*4);gy+=(ty-gy)*Math.min(1,dt*4);
 if(!sheet.open&&live)live.frame(dt);if(C)C.frame(dt);if(sheet.open)return;
 const dr=dive.getBoundingClientRect(),p=clamp(-dr.top/(dr.height-vh)),pre=clamp(y/(dive.offsetTop||1));
 barState(y,hero.offsetHeight,p>.97);
 const ft=p>0?28000*(1-ease(span(p,.1,.95))):31000-3000*pre,txt=(Math.round(ft/20)*20).toLocaleString('en-US');if(txt!==shown){shown=txt;alt.textContent=txt}
 if(seen.has(tours))slide(t,gx);
 if(seen.has(dive))fly(p,t);
 if(seen.has(how)){follow();const r=how.getBoundingClientRect(),k=(vh/2-r.top-r.height/2);hc[0].style.transform=`translate3d(${Math.sin(t*.12)*26-k*.06}px,${k*.10}px,0)`;hc[1].style.transform=`translate3d(${Math.sin(t*.09+2)*30+k*.07}px,${k*.16}px,0)`;hc[2].style.transform=`translate3d(${Math.sin(t*.14+4)*24+k*.05}px,${k*.07}px,0)`}
 if(seen.has(est_)){rx+=(-gy*7+Math.sin(t*.8)*1.1-rx)*.08;ry+=(gx*13+Math.sin(t*.55)*2.2-ry)*.08;tix.style.transform=`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`}
})(then);
})();
