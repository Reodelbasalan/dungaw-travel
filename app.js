/* DUNGAW: builds the page from tours.js and photos.js, and runs the filters, tour sheet, months, estimate and form.
   Movement lives in motion.js. The page works without it. */
const FORM_ENDPOINT='';            /* paste a form service address here (Formspree, your own API). Empty = demo, nothing is sent. */
const ROOM_PER_NIGHT=1200;         /* sample: nicer room, per person per night */

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=window.TOURS,V=window.VIEWS,MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const tour=id=>T.find(t=>t.id===id),peso=n=>'₱'+Math.round(n).toLocaleString('en-US'),days=t=>t.days===1?'1 day':t.days+' days';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,sleep=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const say=(name,detail)=>dispatchEvent(new CustomEvent('dungaw:'+name,{detail}));
const goTo=id=>$('#'+id).scrollIntoView({behavior:calm?'auto':'smooth'});

/* ---------- hero: names, dots, pause ---------- */
const Hero={i:0,live:null};
{const box=$('#dots');
 V.forEach((v,i)=>{const b=el(`<button type="button" aria-label="${v.place}" aria-pressed="${i===0}"><i></i></button>`);b.onclick=()=>Hero.live&&Hero.live.ready?Hero.live.go(i):Hero.show(i);box.append(b)});
 const p=el('<button type="button" class="pause" aria-label="Pause the changing views" hidden><svg class="p1" viewBox="0 0 16 16"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg><svg class="p2" viewBox="0 0 16 16"><path d="M3 1l12 7-12 7z"/></svg></button>');
 p.onclick=()=>{const on=!Hero.live.playing;Hero.live.play(on);p.classList.toggle('off',!on);p.setAttribute('aria-label',on?'Pause the changing views':'Play the changing views')};box.append(p);Hero.pause=p;
 Hero.show=i=>{Hero.i=i;const v=V[i];$('#place').textContent=v.place;$$('button:not(.pause)',box).forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  $('.oh-v').style.backgroundImage=`url(${v.src})`;if(!(Hero.live&&Hero.live.ready)){const s=$('#heroStill');if(!s.src.endsWith(v.src)){s.src=v.src;s.alt=v.place}}};
 Hero.show(0);
 $('#heroTour').onclick=e=>{e.preventDefault();openTour(tour(V[Hero.i].id))}}

/* ---------- menu ---------- */
{const b=$('#menuB'),m=$('#menu'),set=o=>{m.hidden=!o;b.setAttribute('aria-expanded',o)};
 b.onclick=()=>set(m.hidden);m.onclick=e=>{if(e.target.closest('a'))set(false)};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){set(false);b.focus()}});
 addEventListener('pointerdown',e=>{if(!m.hidden&&!e.target.closest('#menu,#menuB'))set(false)});Hero.menu=()=>!m.hidden}

/* ---------- tours: the cabin wall ---------- */
const row=$('#row'),say_=$('#say');
T.forEach(t=>{const li=el(`<li class="w" data-id="${t.id}"><button type="button" aria-haspopup="dialog"><span class="win"><span class="win-glass"><img src="images/w-${t.id}.webp" width="600" height="640" loading="lazy" alt=""></span><span class="win-shade"><i></i></span><img class="win-frame" src="images/frame.webp" width="560" height="781" alt="" loading="lazy"></span><span class="w-t"><b>${t.name}</b><span>${t.area}, ${days(t)}</span><em>${peso(t.price)} <small>each</small></em></span></button></li>`);
 $('button',li).onclick=()=>openTour(t,$('.win-glass',li));row.append(li)});
MN.forEach((m,i)=>{say_.month.add(new Option(m,i+1));$('#aMonth').add(new Option(m,m))});
function fits(t){const f=say_,d=f.days.value,m=+f.month.value;
 return(!f.kind.value||t.kinds.includes(f.kind.value))&&(!d||(d==='1-2'?t.days<3:t.days===+d))&&(!m||t.best.includes(m)||t.okay.includes(m))&&(!f.max.value||t.price<=+f.max.value)}
let run=0;
async function filter(){const me=++run,any=['kind','days','month','max'].some(n=>say_[n].value),ok=T.filter(fits),set=new Set(ok.map(t=>t.id));
 $('#found').textContent=!any?`All ${T.length} windows are open.`:ok.length?`${ok.length} of ${T.length} windows open.`:'Nothing fits all of that. Try another month or a higher budget.';
 $('#clear').hidden=!any;
 const li=$$('.w',row);li.forEach((w,i)=>{w.style.setProperty('--wait',Math.min(i,6)*45+'ms');w.classList.toggle('no',!set.has(w.dataset.id))});
 await sleep(430);if(me!==run)return;
 /* open windows move to the front of the row */
 const old=new Map(li.map(w=>[w,w.getBoundingClientRect().left+row.scrollLeft]));
 [...T].sort((a,b)=>set.has(b.id)-set.has(a.id)).forEach(t=>row.append(li.find(w=>w.dataset.id===t.id)));
 row.scrollTo({left:0,behavior:calm?'auto':'smooth'});
 if(!calm)li.forEach(w=>{const dx=old.get(w)-(w.getBoundingClientRect().left+row.scrollLeft);if(Math.abs(dx)>2)w.animate([{transform:`translateX(${dx}px)`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.8,.2,1)'})})}
/* once the row is near, fetch every window, so a filter never shows an empty one */
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();$$('img',row).forEach(i=>i.loading='eager')}}).observe(row);
say_.addEventListener('change',filter);say_.addEventListener('submit',e=>e.preventDefault());
$('#clear').onclick=()=>{say_.reset();filter();say_.kind.focus({preventScroll:true})};filter();
const step=d=>row.scrollBy({left:d*Math.max(230,row.clientWidth*.7),behavior:calm?'auto':'smooth'});
$('#prev').onclick=()=>step(-1);$('#nextW').onclick=()=>step(1);

/* ---------- one tour, in a sheet ---------- */
const sheet=$('#sheet'),inn=$('#sheetIn');let after=null;
function openTour(t,from){const now=new Date().getMonth()+1;
 inn.innerHTML=`<button type="button" class="sh-x" aria-label="Close" autofocus>${X}</button>
 <div class="sh-h"><img src="images/h-${t.id}.webp" width="1000" height="680" alt="${t.head}"><h2 id="shT" class="h2"><small>${t.area}</small>${t.name}</h2></div>
 <div class="sh-b"><p>${t.line}</p>
 <dl class="facts"><div><dt>Length</dt><dd>${days(t)}</dd></div><div><dt>Group size</dt><dd>2 to ${t.group}</dd></div><div><dt>Sample price</dt><dd>${peso(t.price)}</dd></div></dl>
 <button type="button" class="link sh-e" data-est>See the price for your group</button>
 <section><h3>Best months</h3><div class="yr" role="img" aria-label="Best: ${t.best.map(m=>MN[m-1]).join(', ')}. Okay: ${t.okay.map(m=>MN[m-1]).join(', ')}.">${MN.map((m,i)=>`<span class="${t.best.includes(i+1)?'b':t.okay.includes(i+1)?'o':''}${i+1===now?' now':''}"><i></i>${m[0]}</span>`).join('')}</div><p class="yk"><span>Best</span><span class="ok">Okay</span><span class="no">Rough</span></p></section>
 <section><h3>Day by day</h3><ol class="days">${t.plan.map((p,i)=>`<li><span class="n"><small>Day</small>${i+1}</span><b>${p[0]}</b><p>${p[1]}</p>${p[2]?`<figure><img src="images/p-${p[2]}.webp" width="720" height="480" loading="lazy" alt="${p[3]}"><figcaption>${p[3]}</figcaption></figure>`:''}</li>`).join('')}</ol></section>
 <section><h3>Getting there</h3><p>${t.get}</p></section>
 <div class="io"><section><h3>Included</h3><ul>${t.inc.map(x=>`<li>${x}</li>`).join('')}</ul></section><section class="x"><h3>Not included</h3><ul>${t.not.map(x=>`<li>${x}</li>`).join('')}</ul></section></div>
 <section><h3>What to bring</h3><div class="pack">${t.bring.map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('')}</div><p>Tap what you have already packed.</p></section>
 <section class="know"><h3>Good to know</h3><p>${t.note}</p><p>${t.fees}</p><p class="fine">Fees and rules change often. Please confirm them before you travel. The itinerary and price are samples for this demo.</p></section></div>
 <div class="sh-f"><button type="button" class="sh-c" aria-label="Close this tour">${X}</button><p>${peso(t.price)}<small>each, no airfare</small></p><button type="button" class="btn" data-ask><span>Ask about it</span></button></div>`;
 sheet.classList.remove('bye');sheet.showModal();inn.scrollTop=0;history.pushState({sheet:t.id},'','#'+t.id);
 $('.sh-x',inn).onclick=$('.sh-c',inn).onclick=()=>closeTour();
 $('[data-ask]',inn).onclick=()=>closeTour(()=>{fill(t.id);goTo('ask')});
 $('[data-est]',inn).onclick=()=>closeTour(()=>{est.tour.value=t.id;price();goTo('estimate')});
 $$('.pack button',inn).forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
 say('sheet',{from,img:$('.sh-h img',inn)})}
/* the phone's Back button closes the sheet too */
async function shut(){if(!sheet.open)return;sheet.classList.add('bye');await sleep(260);sheet.close();sheet.classList.remove('bye');const f=after;after=null;if(f)setTimeout(f,60)}
function closeTour(then){after=then||null;if(history.state&&history.state.sheet)history.back();else shut()}
addEventListener('popstate',shut);
sheet.addEventListener('cancel',e=>{e.preventDefault();closeTour()});
sheet.addEventListener('click',e=>{if(e.target===sheet)closeTour()});

/* ---------- best months ---------- */
{const box=$('#months'),good=$('#good'),best=m=>T.filter(t=>t.best.includes(m)),most=Math.max(...MN.map((_,i)=>best(i+1).length));
 const card=(t,i)=>`<button type="button" class="g" data-t="${t.id}" style="--i:${i}"><img src="images/w-${t.id}.webp" width="600" height="640" loading="lazy" alt=""><b>${t.name}<small>${days(t)}, ${peso(t.price)}</small></b></button>`,chip=t=>`<button type="button" data-t="${t.id}">${t.name}</button>`;
 const pick=m=>{const b=best(m),o=T.filter(t=>t.okay.includes(m)),r=T.filter(t=>!b.includes(t)&&!o.includes(t)),top=b.length?b:o,n=MN[m-1];
  $$('button',box).forEach((x,i)=>x.setAttribute('aria-pressed',i+1===m));$('#whenM').textContent=n;
  good.innerHTML=`<h3>${b.length?'At their best':'Only okay in '+n} <small>${top.length} ${top.length===1?'trip':'trips'}</small></h3><div class="gr">${top.map(card).join('')}</div>`+(b.length&&o.length?`<div class="rest"><p>Okay, with some rain or wind</p>${o.map(chip).join('')}</div>`:'')+(r.length?`<div class="rest bad"><p>Rough season, better to wait</p>${r.map(chip).join('')}</div>`:'')};
 MN.forEach((n,i)=>{const c=best(i+1).length,b=el(`<button type="button" aria-pressed="false" aria-label="${n}, ${c} ${c===1?'trip':'trips'} at their best" style="--c:${(1-c/most).toFixed(2)};--wait:${i*45}ms"><i></i>${n.slice(0,3)}</button>`);b.onclick=()=>pick(i+1);box.append(b)});
 good.onclick=e=>{const b=e.target.closest('[data-t]');if(b)openTour(tour(b.dataset.t),b.classList.contains('g')?b:null)};
 pick(new Date().getMonth()+1)}

/* ---------- travel time ---------- */
{const sum=t=>t.legs.reduce((a,l)=>a+l[1],0),max=Math.max(...T.map(sum)),clock=h=>{const m=Math.round(h*12)*5,H=Math.floor(m/60),r=m%60;return H?H+' h'+(r?' '+r+' min':''):r+' min'};
 const about=h=>{const r=Math.round(h*2)/2;return r<1?'30 min':r%1?Math.floor(r)+'½ hours':r+' hours'};
 [...T].sort((a,b)=>sum(a)-sum(b)).forEach(t=>{const li=el(`<li><button type="button" aria-haspopup="dialog"><b>${t.name}</b><em>${about(sum(t))}</em><span class="lb" aria-hidden="true">${t.legs.map((l,i)=>`<i class="${l[0]}" style="--w:calc(${(l[1]/max*100).toFixed(2)}% - 3px);--wait:${i*260}ms"></i>`).join('')}<svg style="--f:${(sum(t)/max).toFixed(3)}"><use href="#pl"/></svg></span><span class="l2">${t.legs.map(l=>l[2]+' '+clock(l[1])).join(', ')}</span></button></li>`);
  $('button',li).onclick=()=>openTour(t);$('#legs').append(li)})}

/* ---------- trip estimate ---------- */
const est=$('#estF');let ppl=2;
/* numbers that roll like an old counter */
function roll(box,text){const p=box._t||'',same=p.length===text.length;box._t=text;
 if(!same||!box.firstChild)box.innerHTML='<span class="sr"></span><span class="roll" aria-hidden="true">'+[...text].map((c,i)=>/\d/.test(c)?'<i><span style="white-space:pre;transform:translateY(0)">0\n1\n2\n3\n4\n5\n6\n7\n8\n9</span></i>':`<i>${c}</i>`).join('')+'</span>';
 $('.sr',box).textContent=text;if(!same)box.offsetWidth;
 $$('.roll>i',box).forEach((n,i)=>{const s=n.firstElementChild;if(s)s.style.transform=`translateY(-${text[i]}em)`;else n.textContent=text[i]})}
function quote(){const t=tour(est.tour.value),own=est.mode.value==='own',nights=t.days-1,room=est.room.checked&&nights>0;
 const base=own?Math.ceil((t.priv[0]+t.priv[1]*ppl)/ppl/50)*50:t.price,each=base+(room?ROOM_PER_NIGHT*nights:0);return{t,own,nights,room,each,all:each*ppl}}
function price(){const q=quote(),t=q.t;
 $('#tTo').textContent=t.name;$('#tDays').textContent=t.days;$('#tPpl').textContent=ppl;$('#tMode').textContent=q.own?'Private':'Group';roll($('#tEach'),peso(q.each));roll($('#tAll'),peso(q.all));
 $('#roomL').classList.toggle('off',!q.nights);est.room.disabled=!q.nights;$('#roomS').textContent=q.nights?`adds ${peso(ROOM_PER_NIGHT*q.nights)} each`:'day trip, no hotel';
 $('#tNote').textContent=q.own?(ppl===1?'A private trip for one carries the whole van and boat cost. A small group is cheaper.':ppl>t.group?`That needs a second van or boat, so we would send you an exact price.`:`Your own van, boat and guide. The more you are, the lower the price each.`):ppl>t.group?`One shared group holds up to ${t.group} people. For ${ppl}, choose private.`:`You share the trip with others, up to ${t.group} people in all.`}
T.forEach(t=>{est.tour.add(new Option(t.name,t.id));$('#aTour').add(new Option(t.name,t.id))});
const people=d=>{const n=Math.min(16,Math.max(1,ppl+d));if(n===ppl)return;const o=$('#ppl');ppl=n;o.innerHTML=`<span>${n}</span>`;if(!calm)o.firstChild.animate([{transform:`translateY(${d>0?70:-70}%)`,opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.3,1.35,.5,1)'});$('#less').disabled=n===1;$('#more').disabled=n===16;price()};
$('#less').onclick=()=>people(-1);$('#more').onclick=()=>people(1);est.addEventListener('change',price);est.addEventListener('submit',e=>e.preventDefault());price();
$('#useIt').onclick=()=>{const q=quote();say('tear');setTimeout(()=>{fill(q.t.id,ppl,`${q.own?'Private trip':'Small group'}${q.room?', nicer room':''}. Sample total ${peso(q.all)}.`);goTo('ask')},calm?0:520)};

/* ---------- inquiry ---------- */
const form=$('#askF'),need=['name','email','tour','month','people'];
const bad={name:v=>v.trim().length<2&&'Please write your name.',email:v=>!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())&&'Please write a full email, like ana@mail.com.',tour:v=>!v&&'Please choose a tour.',month:v=>!v&&'Please choose a month.',people:v=>!(+v>=1&&+v<=30&&Number.isInteger(+v))&&'Please write a number from 1 to 30.'};
function check(n,show){const f=form[n],m=bad[n](f.value)||'';if(show||!m){const e=$('.err',f.parentElement);e.textContent=m;e.id='e-'+n;f.setAttribute('aria-describedby',e.id);f.setAttribute('aria-invalid',!!m)}return!m}
function shade(){const n=need.filter(k=>!bad[k](form[k].value)).length,t=tour(form.tour.value);$('#askShade').style.setProperty('--c',1-n/need.length);
 $('#askP').textContent=n===0?'Every answer opens the shade a little.':n<need.length?`${n} of ${need.length} done.`:`That is ${t.name} out there.`;
 const im=$('#askView'),src=t&&`images/w-${t.id}.webp`;if(src&&!im.src.endsWith(src))im.src=src}
function fill(id,n,msg){form.tour.value=id;if(n)form.people.value=n;if(msg)form.message.value=msg;check('tour');if(n)check('people');shade()}
form.addEventListener('input',e=>{if(need.includes(e.target.name)&&e.target.getAttribute('aria-invalid')==='true')check(e.target.name,true);shade()});
form.addEventListener('focusout',e=>{if(need.includes(e.target.name)&&e.target.value)check(e.target.name,true)});
form.addEventListener('submit',async e=>{e.preventDefault();const wrong=need.filter(n=>!check(n,true));if(wrong.length)return form[wrong[0]].focus();
 const b=$('button[type=submit]',form),d=Object.fromEntries(new FormData(form));
 if(FORM_ENDPOINT){b.disabled=true;try{const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});if(!r.ok)throw 0}catch(_){b.disabled=false;$('#askNote').textContent='That did not go through. Please try again, or send us an email.';return}b.disabled=false}
 $('#sentN').textContent=d.name.trim().split(/\s+/)[0];
 $('#sentT').textContent=`${tour(d.tour).name} in ${d.month} for ${d.people}. `+(FORM_ENDPOINT?'We will write back with a day-by-day plan.':'This is a demo, so nothing was sent. On a real site, the plan would arrive by email.');
 form.hidden=true;$('#sent').hidden=false;$('#sent').focus({preventScroll:true});say('sent')});
$('#again').onclick=()=>{form.reset();need.forEach(n=>form[n].removeAttribute('aria-invalid'));form.hidden=false;$('#sent').hidden=true;shade();form.name.focus()};
$('#askShade').style.setProperty('--c',1);

/* ---------- credits, and a link straight to one tour (…/#bohol) ---------- */
$('#cred').innerHTML=window.CREDITS.map(c=>`<li>${c[0]}: <a href="${c[2]}" target="_blank" rel="noopener">${c[1]}</a></li>`).join('');
{const t=tour(location.hash.slice(1));if(t){history.replaceState(null,'',location.pathname+location.search);openTour(t)}}
