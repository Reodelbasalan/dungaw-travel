/* The airplane window in the hero. No libraries.
   A real cabin window photo is split into three maps (light, glass, shade opening). Behind the glass sits a real place,
   slowly drifting by; in front of it runs a shade you can pull down. Every time the shade opens, the place has changed.
   The light on the wall is taken from the view outside, so a sunset warms the cabin and a lagoon turns it teal. */
window.CabinWindow=(()=>{
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform sampler2D A,V,C,K;uniform vec2 res,ctr,par,vfit,voff;uniform float t,u,s,open,mood,wing,cloud,nb,asp,flash,top;uniform vec3 sky,sea;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lum(vec2 f){return texture2D(A,vec2(clamp(f.x/1600.,.003,.997)/3.,clamp(f.y/2400.,.003,.997))).r;}
float pane(vec2 f){return texture2D(A,vec2((clamp(f.x/1600.,.003,.997)+1.)/3.,clamp(f.y/2400.,.003,.997))).r;}
float hole(vec2 f){return texture2D(A,vec2((clamp(f.x/1600.,.003,.997)+2.)/3.,clamp(f.y/2400.,.003,.997))).r;}
float oval(vec2 d,vec2 r){vec2 q=abs(d)/r;return pow(pow(q.x,2.9)+pow(q.y,2.9),1./2.9);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec2 f=(px-ctr)/u;                      /* window photo pixels, measured from the middle of the window */
 vec2 f0=f;float cell=0.;if(nb>.5){cell=floor(f.x/2120.+.5);f.x-=cell*2120.;}
 float S=cell==0.?s:1.,O=cell==0.?open:0.;
 vec2 q=f+vec2(838.,1200.);
 float L=clamp((lum(q)-.16)/.51,0.,1.),G=pane(q),H=hole(q);
 float vy=f.y/845.;                      /* -1 top of the opening, 1 bottom */
 vec3 day=mix(sea*1.25+.10,sky*1.12+.06,smoothstep(-.7,.75,vy));
 float g=dot(day,vec3(.3,.55,.15));day=mix(vec3(g),day,.82)*1.12;
 vec3 pink=vec3(1.,.17,.44);
 /* the wall: warm wine plastic, a soft ceiling light, and daylight falling out of the window */
 float yy=px.y/res.y,e=oval(f,vec2(583.,845.));
 vec3 c=vec3(.135,.032,.082)*(.92+.30*smoothstep(.0,1.,yy))*(.86+.9*L);
 c+=pink*(.055+.20*mood)*exp(-max(px.y-top,0.)/(res.y*.20));
 float d=max(oval(f0,vec2(583.,845.))-1.,0.);
 c+=day*open*(.17*exp(-d*3.2)+.07*exp(-d*1.1))*(.75+.45*smoothstep(-1.,1.4,vy));
 c+=pink*mood*.05*exp(-d*2.2);
 /* the deep ring around the glass */
 float ring=smoothstep(.0,.9,L);
 vec3 rc=vec3(.30,.115,.19)*(L*1.1+.1);
 rc+=day*O*(pow(L,1.15)*1.05+.08*L)*(.72+.42*smoothstep(-1.,1.,vy));
 rc+=pink*mood*pow(L,1.4)*.50;
 float yb=mix(-845.,862.,S);             /* lower edge of the shade */
 rc*=1.-.55*smoothstep(130.,0.,f.y-yb)*step(0.,f.y-yb)*O*H;
 c=mix(c,rc,smoothstep(.02,.30,L)*(.35+.65*H)*(cell==0.?1.:.55));
 /* outside */
 if(G>.004&&cell==0.){
  vec2 gq=f/vec2(1006.,1454.);           /* -.5 .. .5 over the glass */
  float bank=sin(t*.21)*.012+par.x*.05;vec2 r=vec2(gq.x*asp,gq.y);r=mat2(cos(bank),-sin(bank),sin(bank),cos(bank))*r;r.x/=asp;
  vec2 v=voff+(r*.94+vec2(par.x*.07,par.y*.055+sin(t*.33)*.004))*vfit;
  vec3 w=texture2D(V,clamp(v,.002,.998)).rgb;
  /* small clouds slide past below, big soft ones rush by close to the glass */
  float k1=texture2D(C,gq*vec2(.62,.95)+vec2(-t*.016+par.x*.12,.30+t*.0011+par.y*.10)).r;
  float k2=texture2D(C,gq*vec2(.15,.26)+vec2(-t*.085+par.x*.2,.62+par.y*.12)).r;
  float pass=smoothstep(.55,1.,sin(t*.37+1.));                      /* a big soft one only now and then */
  w=mix(w,vec3(1.),smoothstep(.25,.95,k1)*cloud);w=mix(w,vec3(1.),smoothstep(.2,.95,k2)*.55*pass);
  if(wing>0.){vec2 wq=(f-vec2(-560.+par.x*26.,-190.+par.y*20.))/vec2(1003.,887.);
   wq.y+=(sin(t*1.7)*.0035+sin(t*2.9+1.)*.0018)*wq.x*wq.x;
   if(wq.x>0.&&wq.x<1.&&wq.y>0.&&wq.y<1.){vec4 k=texture2D(K,wq);w=w*(1.-k.a*wing)+k.rgb*(sky*.62+.46)*wing;}}
  float ge=oval(f,vec2(503.,727.));
  w*=1.-.42*smoothstep(.80,1.,ge);                                  /* thickness of the pane */
  vec2 gl=f/727.-vec2(-.30+par.x*.9,-.52+par.y*.7);                 /* a soft glint that follows the tilt */
  w+=vec3(1.,.97,.92)*(.10*exp(-dot(gl,gl)*9.)+.05*smoothstep(.06,.0,abs(gl.x+gl.y*.55))*smoothstep(.9,.0,length(gl)));
  w+=pink*mood*.10*(1.-smoothstep(.2,1.,ge));
  w=mix(w,vec3(1.),flash);
  c=mix(c,w,G);
 }
 /* the shade */
 float in1=smoothstep(2.5,-2.5,f.y-yb)*H;
 if(in1>0.){
  float edge=smoothstep(.70,1.,e),drop=clamp((f.y+845.)/1690.,0.,1.);
  vec3 p=mix(vec3(.46,.30,.37),vec3(.66,.52,.58),smoothstep(-900.,700.,f.y));
  float rib=sin((f.y-yb)*.0748);p*=1.+.035*smoothstep(.55,1.,rib)-.045*smoothstep(-.6,-1.,rib);
  vec3 sh=p*(vec3(.23,.125,.17)+day*(.17+.16*O)*(1.-.5*edge)+pink*mood*.30*(.45+.55*smoothstep(1.,-.8,vy)));
  sh*=1.-.60*edge*edge;
  sh*=mix(1.,.55,smoothstep(220.,0.,f.y+845.)*(1.-O*.3));
  float b=yb-f.y;                        /* distance above the lower edge */
  sh*=1.+.35*smoothstep(64.,58.,b);sh*=1.-.5*smoothstep(5.,0.,abs(b-62.));
  sh+=(day*.35*O+vec3(.10))*smoothstep(6.,0.,abs(b-3.));
  /* the grip: a long pill with light on its upper lip */
  vec2 hp=vec2(f.x,b-32.);vec2 hd=abs(hp)-vec2(150.,0.);float hs=length(max(hd,0.))+min(max(hd.x,hd.y),0.)-19.;
  float grip=smoothstep(1.5,-1.5,hs);
  sh*=1.-.5*smoothstep(26.,0.,hs)*(1.-grip)*step(hp.y,8.);
  vec3 gc=p*(.50+.34*smoothstep(-19.,19.,hp.y))*(vec3(.62,.50,.54)+day*.45*O+pink*mood*.4);
  gc+=vec3(1.,.93,.95)*.34*smoothstep(7.,0.,abs(hs+6.))*smoothstep(-4.,16.,hp.y);
  sh=mix(sh,gc,grip);
  /* light leaking in around a closed shade */
  sh+=(day*.95+.06)*smoothstep(.955,.992,e)*(.25+.75*smoothstep(.4,1.,S))*(cell==0.?.85:.25);
  c=mix(c,sh*(cell==0.?1.:.62),in1);
 }
 c+=(hash(px+fract(t)*61.)-.5)*.016;
 gl_FragColor=vec4(c,1.);
}`;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),REST=.072;

/* stage: the hero section.  box: the still window already on the page (its size and place decide where the live one goes).
   views: from photos.js.  on: {view(i), shade(s), pulled()} */
function start(stage,box,views,on){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return null;
 const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn('Window off:',gl.getProgramInfoLog(pr));return null}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const U={};['A','V','C','K','res','ctr','par','vfit','voff','t','u','s','open','mood','wing','cloud','nb','asp','flash','top','sky','sea'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
 const tex=(unit,wrap)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,x);
  for(const[a,b]of[[gl.TEXTURE_WRAP_S,wrap||gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,wrap||gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x};
 const put=(unit,img,pre)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)};
 const load=(src,n=2)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=()=>n?setTimeout(()=>load(src,n-1).then(ok,no),600):no();i.src=src});

 tex(0);tex(1);tex(2,gl.MIRRORED_REPEAT);tex(3);['A','V','C','K'].forEach((n,i)=>gl.uniform1i(U[n],i));
 const ph=views.map(()=>null),want=views.map(()=>null);
 const fetchView=i=>want[i]||(want[i]=load(views[i].src).then(m=>ph[i]=m).catch(()=>{want[i]=null}));

 let W=0,H=0,ready=false,vis=true,t=0,dpr=1,ctr=[0,0],unit=1,top=0,slow=0,asp=.692;
 let cur=0,next=-1,s=1,v=0,goal=1,hold=.5,drag=null,idle=0,auto=true,live=0,flash=0,mood=1,tease=-1,pulled=false;
 let px=0,py=0,tx=0,ty=0,fit=[1,1],pan=[.5,.5,0],age=0;

 function size(){const r=stage.getBoundingClientRect(),b=box.getBoundingClientRect();if(!r.width||!b.height)return;
  const nw=Math.round(r.width),nh=Math.round(r.height);
  ctr=[b.left-r.left+b.width/2,b.top-r.top+b.height/2];unit=b.height/2120;top=parseFloat(getComputedStyle(stage).getPropertyValue('--head'))||0;
  if(nw===W&&nh===H)return;W=nw;H=nh;res()}
 function res(){const cap=slow>.6?1:W<700?1.75:1.25;dpr=Math.min(devicePixelRatio||1,cap);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);gl.viewport(0,0,cv.width,cv.height)}
 function show(i){cur=i;const m=ph[i],w=views[i],A=m.width/m.height;put(1,m);
  const z=w.zoom||.86;fit=A>asp?[asp/A*z,z]:[z,A/asp*z];            /* part of the photo seen through the glass */
  pan=[w.at[0],w.at[1],w.drift||.012];age=0;on.view(i)}
 const free=n=>{const hx=fit[0]*.5+.045*fit[0],hy=fit[1]*.5+.04*fit[1];return n?clamp(pan[1],hy,1-hy):clamp(pan[0]+pan[2]*(age-4),hx,1-hx)};

 const pickNext=()=>{let i=(cur+1)%views.length;for(let k=0;k<views.length&&!ph[i];k++)i=(i+1)%views.length;return i};
 function go(i){if(!ready||drag)return;next=i==null?-1:i;if(next>=0)fetchView(next);goal=1;idle=0}

 /* pull with a finger or the mouse. A finger going up still scrolls the page. */
 const inside=(x,y)=>{const r=cv.getBoundingClientRect(),fx=(x-r.left-ctr[0])/unit,fy=(y-r.top-ctr[1])/unit;return Math.abs(fx)<600&&fy>-870&&fy<870};
 const own=e=>e.target.closest('a,button,input,select');
 const down=(x,y)=>{drag={y0:y,s0:s,y,vy:0,moved:0,tm:performance.now()}};
 const move=(x,y)=>{const n=performance.now(),dt=Math.max(8,n-drag.tm);drag.vy=drag.vy*.6+(y-drag.y)/dt*.4;drag.moved=Math.max(drag.moved,Math.abs(y-drag.y0));drag.y=y;drag.tm=n;
  s=clamp(drag.s0+(y-drag.y0)/(unit*1690),0,1);v=0;idle=0;tease=-1};
 const up=()=>{if(!drag)return;const d=drag;drag=null;if(d.moved<7){next=-1;goal=1}else goal=s>.5||(s>.16&&d.vy>.55)?1:0;v=clamp(d.vy/(unit*1690)*1000,-4,4);idle=0;if(!pulled&&(d.moved<7||goal)){pulled=true;on.pulled()}};
 let tp=null;
 stage.addEventListener('touchstart',e=>{tp=null;if(!ready||own(e)||e.touches.length>1)return;const p=e.touches[0];if(inside(p.clientX,p.clientY))tp={x:p.clientX,y:p.clientY,on:false}},{passive:true});
 stage.addEventListener('touchmove',e=>{if(!tp)return;const p=e.touches[0],dy=p.clientY-tp.y,dx=p.clientX-tp.x;
  if(!tp.on){if(Math.abs(dy)<3&&Math.abs(dx)<3){if(dy>=0&&scrollY<H*.35)e.cancelable&&e.preventDefault();return}
   if(dy>Math.abs(dx)*.8&&scrollY<H*.35&&e.cancelable){tp.on=true;down(tp.x,tp.y)}else{tp=null;return}}
  e.preventDefault();move(p.clientX,p.clientY)},{passive:false});
 const tend=e=>{if(!tp)return;if(tp.on)up();else if(e.type==='touchend'&&ready){pulled||(pulled=true,on.pulled());go()}tp=null};
 stage.addEventListener('touchend',tend);stage.addEventListener('touchcancel',tend);
 stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||!ready||own(e)||!inside(e.clientX,e.clientY))return;e.preventDefault();down(e.clientX,e.clientY);try{stage.setPointerCapture(e.pointerId)}catch(_){}});
 stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=clamp((e.clientX-ctr[0])/W,-.5,.5);ty=clamp((e.clientY-ctr[1])/H,-.5,.5);if(drag)move(e.clientX,e.clientY);stage.toggleAttribute('data-grab',inside(e.clientX,e.clientY)&&!own(e))});
 stage.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')up()});stage.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')up()});
 stage.addEventListener('pointerleave',()=>{tx=ty=0;stage.removeAttribute('data-grab')});
 if(matchMedia('(pointer: coarse)').matches){let g0=null,b0=null;addEventListener('deviceorientation',e=>{if(e.gamma==null)return;if(g0==null){g0=e.gamma;b0=e.beta}
  g0+=(e.gamma-g0)*.006;b0+=(e.beta-b0)*.006;tx=clamp((e.gamma-g0)/26,-.5,.5);ty=clamp((e.beta-b0)/30,-.5,.5)})}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;cv.remove();stage.classList.remove('live')});
 const ro=new ResizeObserver(size);ro.observe(stage);ro.observe(box);document.fonts&&document.fonts.ready.then(size);
 new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(stage);size();

 Promise.all([load('images/window-atlas.webp'),load('images/puffs.webp'),load('images/wing.webp'),fetchView(0)]).then(([a,c,k])=>{if(!ph[0])return;
  put(0,a);put(2,c);put(3,k,true);show(0);size();ready=true;goal=0;hold=.35;cv.className='hero-live';cv.setAttribute('aria-hidden','true');stage.prepend(cv);stage.classList.add('live');
  const rest=()=>views.slice(1).reduce((p,_,i)=>p.then(()=>fetchView(i+1)),Promise.resolve());
  document.readyState==='complete'?rest():addEventListener('load',rest,{once:true})}).catch(()=>{});

 return{go,get ready(){return ready},get index(){return cur},play(x){auto=x;idle=0},get playing(){return auto},
  /* for tests */ get shade(){return s},
  frame(dt){if(!ready||!vis||!W)return;
   slow+=((dt>.03?1:0)-slow)*.015;if(slow>.6&&dpr>1)res();
   t+=dt;age+=dt;live+=dt;
   if(!drag){
    if(hold>0)hold-=dt;
    else{
     if(auto&&goal===0&&Math.abs(s-REST)<.01&&(idle+=dt)>6.6){next=-1;goal=1;idle=0}
     if(!pulled&&tease<0&&live>3.1&&live<3.2&&goal===0)tease=0;
     let g=goal?1.004:REST;
     if(tease>=0){tease+=dt;g=REST+.17*Math.sin(Math.min(1,tease/1.25)*Math.PI);if(tease>1.25)tease=-2}
     const k=goal?52:38,c=goal?12.5:11.2;v+=((g-s)*k-v*c)*dt;s+=v*dt;
     if(s>1){s=1;v*=-.18}if(s<0){s=0;v*=-.25}
     if(goal&&s>.985&&Math.abs(v)<.5){const n=next>=0?next:pickNext();if(ph[n]){if(n!==cur)show(n);goal=0;hold=.42;next=-1;v=0}else{fetchView(n);hold=.25}}
    }}
   const op=clamp((1-s)/(1-REST)),o=op*op*(3-2*op);mood+=((1-o)-mood)*Math.min(1,dt*5);
   px+=(tx-px)*Math.min(1,dt*3.4);py+=(ty-py)*Math.min(1,dt*3.4);
   const w=views[cur],sy=clamp(scrollY/H);
   gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.ctr,ctr[0]*dpr,ctr[1]*dpr);gl.uniform1f(U.u,unit*dpr);gl.uniform1f(U.top,top*dpr);
   gl.uniform2f(U.par,px+Math.sin(t*.27)*.05,py-sy*.8);gl.uniform2f(U.vfit,fit[0],fit[1]);gl.uniform2f(U.voff,free(0),free(1));
   gl.uniform1f(U.t,t);gl.uniform1f(U.s,s);gl.uniform1f(U.open,o);gl.uniform1f(U.mood,mood);gl.uniform1f(U.wing,w.wing||0);gl.uniform1f(U.cloud,w.cloud||0);
   gl.uniform1f(U.nb,W>=900?1:0);gl.uniform1f(U.asp,asp);gl.uniform1f(U.flash,0);gl.uniform3fv(U.sky,w.sky);gl.uniform3fv(U.sea,w.sea);
   gl.drawArrays(gl.TRIANGLES,0,3);on.shade(s,o)}};
}
return{start};
})();
