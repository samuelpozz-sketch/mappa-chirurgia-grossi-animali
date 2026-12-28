(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TUTTE=DATI.aree,MONDI={grossi:{n:"Grossi animali",t:"Chirurgia dei grossi animali",s:[["cavallo",82],["bovino",60]]},piccoli:{n:"Piccoli animali",t:"Chirurgia dei piccoli animali",s:[["cane",92],["gatto",66]]}};let mondo="grossi",AREE=TUTTE.filter(a=>a.mondo===mondo);
const ARG=DATI.argomenti,byId=Object.fromEntries(ARG.map(a=>[a.id,a])),areaDi=Object.fromEntries(TUTTE.map(a=>[a.id,a]));
TUTTE.forEach(a=>a.arg=ARG.filter(t=>t.area===a.id));
const ORD=TUTTE.flatMap(a=>a.arg);
const FONTI={v:"neurochirurgia e oculistica",m:"gastroenterologia",o:"ferite, plastica e urinario"},pag=t=>typeof t.pagine[0]==="number"?`appunti p. ${t.pagine[0]}${t.pagine[1]>t.pagine[0]?"–"+t.pagine[1]:""}`:"appunti di "+t.pagine.map(p=>`${FONTI[p.fonte]} p. ${p.da}${p.a>p.da?"–"+p.a:""}`).join(", ");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
const mem={get(k,d){try{return JSON.parse(localStorage.getItem("mcga-"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("mcga-"+k,JSON.stringify(v))}catch{}}};
const fatti=new Set(mem.get("fatti",[]).filter(i=>byId[i])),stretto=()=>innerWidth<=760,calmo=matchMedia("(prefers-reduced-motion:reduce)").matches;
const toast=t=>{const e=$("#toast");e.textContent=t;e.classList.add("su");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("su"),1900)};
const TIPO={testo:"M2 4h12M2 8h12M2 12h8",elenco:"M2 4h.1M2 8h.1M2 12h.1M6 4h8M6 8h8M6 12h8",passi:"M3 13V9h5V5h5V2",tabella:"M2 3h12v10H2zM2 7h12M7 3v10",attenzione:"M8 2l6.5 12h-13zM8 7v3M8 12h.1",grafico:"M2 14h12M4 14V8M8 14V3M12 14V6",flusso:"M8 2v4M3 13V9h10v4M8 6v3"};
const tipoIco=t=>`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TIPO[t]}"/></svg>`;

/* ---------- MAPPA ---------- */
const mappa=$("#mappa"),piano=$("#mondo"),fili=$("#fili");
const aperte=new Set(),gAperti=new Set(),argAperti=new Set();let corrente=null,cam={x:0,y:0,k:1};const nodi=new Map();
const thumb=t=>{const f=t.figure&&t.figure[0];return f?`<span class="min" style="background-image:url(img/mini/${f.file})"></span>`:`<span class="min vuota">${ICONE[t.area]}</span>`};
function albero(){
  const r={k:"root-"+mondo,t:"root",c:"#f0efe6",f:[]};
  AREE.forEach((a,i)=>{const n={k:"a:"+a.id,t:"area",d:a,c:a.colore,lato:i<Math.ceil(AREE.length/2)?1:-1,f:[],p:r};r.f.push(n);
    const met=(t,n)=>{const m={k:"t:"+t.id,t:"topic",d:t,c:a.colore,lato:n.lato,f:[],p:n};n.f.push(m);
      if(argAperti.has(t.id))t.sezioni.forEach((s,j)=>m.f.push({k:`s:${t.id}:${j}`,t:"sez",d:s,arg:t,j,c:a.colore,lato:n.lato,f:[],p:m}))};
    if(aperte.has(a.id)){if(a.gruppi)a.gruppi.forEach((g,gi)=>{const m={k:`g:${a.id}:${gi}`,t:"gruppo",d:g,gi,a,c:a.colore,lato:n.lato,f:[],p:n};n.f.push(m);if(gAperti.has(m.k))g.arg.forEach(i=>met(byId[i],m))});else a.arg.forEach(t=>met(t,n))}});
  return r}
function crea(n){
  const e=document.createElement(n.t==="root"?"div":"button");e.className="n n-"+n.t;e.style.setProperty("--c",n.c);
  if(n.t==="root")e.innerHTML=`<div class="sag">${MONDI[mondo].s.map(([f,h])=>`<img src="sagome/${f}.svg" height="${h}" alt="">`).join("")}</div><h1>${MONDI[mondo].t}</h1><small>${AREE.length} aree, ${AREE.reduce((x,a)=>x+a.arg.length,0)} argomenti</small>`;
  if(n.t==="area"){e.innerHTML=`<span class="ico">${ICONE[n.d.id]}</span><span><b>${esc(n.d.titolo)}</b><span>${n.d.arg.length} argomenti</span></span>`;e.onclick=()=>apriArea(n.d.id)}
  if(n.t==="gruppo"){e.innerHTML=`<b>${esc(n.d.titolo)}</b><span>${n.d.arg.length}</span>`;e.onclick=()=>apriGruppo(n)}
  if(n.t==="topic"){e.innerHTML=`${thumb(n.d)}<span><b>${esc(n.d.titolo)}</b><small>${esc(n.d.specie.join(", "))}</small></span>`;e.onclick=()=>vai("argomento/"+n.d.id)}
  if(n.t==="sez"){e.innerHTML=tipoIco(n.d.tipo)+`<span>${esc(n.d.titolo)}</span>`;e.onclick=()=>{if(corrente!==n.arg.id)vai("argomento/"+n.arg.id);setTimeout(()=>saltaSez(n.j),60)}}
  piano.append(e);return e}
const LX={area:219,gruppo:555,topic:561,sez:897},G2=300;
function disponi(r){
  if(stretto()){let y=0;const W=Math.min(innerWidth-24,420),cx=W/2;const giu=(n,l)=>{n.x=l<0?cx-n.w/2:l*24;n.y=y;y+=n.h+(l<0?26:10);n.f.forEach(f=>giu(f,l+1))};giu(r,-1);return}
  const gap={area:18,gruppo:15,topic:13,sez:8};
  const alt=n=>{n.H=n.f.length?Math.max(n.h,n.f.reduce((s,f)=>s+alt(f)+gap[f.t],-gap[n.f[0].t])):n.h;return n.H};
  const metti=(n,cy)=>{n.y=cy-n.h/2;const x=(LX[n.t]||0)+(n.t==="topic"&&n.p.t==="gruppo"||n.t==="sez"&&n.p.p.t==="gruppo"?G2:0);n.x=n.t==="root"?-n.w/2:n.lato>0?x:-x-n.w;let fh=n.f.reduce((s,f)=>s+f.H+gap[f.t],0)-(n.f.length?gap[n.f[0].t]:0),y=cy-fh/2;n.f.forEach(f=>{metti(f,y+f.H/2);y+=f.H+gap[f.t]})};
  r.f.forEach(alt);r.y=-r.h/2;r.x=-r.w/2;
  [1,-1].forEach(l=>{const ff=r.f.filter(f=>f.lato===l),H=ff.reduce((s,f)=>s+f.H+gap.area,-gap.area);let y=-H/2;ff.forEach(f=>{metti(f,y+f.H/2);y+=f.H+gap.area})})}
let anim=0,radice;
function disegna(){
  radice=albero();const vis=new Map();(function w(n){vis.set(n.k,n);n.f.forEach(w)})(radice);
  for(const n of vis.values()){let v=nodi.get(n.k);if(!v){v={e:crea(n),nuovo:true,o:0};nodi.set(n.k,v)}v.n=n;v.via=false;
    if(n.t==="area")v.e.setAttribute("aria-expanded",aperte.has(n.d.id));
    if(n.t==="gruppo")v.e.setAttribute("aria-expanded",gAperti.has(n.k));
    if(n.t==="topic"){v.e.classList.toggle("attivo",corrente===n.d.id);v.e.classList.toggle("fatto",fatti.has(n.d.id))}}
  for(const n of vis.values()){const e=nodi.get(n.k).e;n.w=e.offsetWidth;n.h=e.offsetHeight}
  disponi(radice);
  for(const[k,v]of nodi){
    if(!vis.has(k)){let p=v.n.p;while(p&&!vis.has(p.k))p=p.p;const q=p?vis.get(p.k):radice;v.via=true;v.a={x:q.x+q.w/2-v.n.w/2,y:q.y+q.h/2-v.n.h/2,o:0};v.da={x:v.x,y:v.y,o:v.o};v.e.style.pointerEvents="none";continue}
    v.e.style.pointerEvents="";
    if(v.nuovo){const p=v.n.p&&nodi.get(v.n.p.k);v.x=p&&p.x!=null?p.x:v.n.x;v.y=p&&p.y!=null?p.y+p.n.h/2-v.n.h/2:v.n.y;v.nuovo=false}
    v.da={x:v.x,y:v.y,o:v.o};v.a={x:v.n.x,y:v.n.y,o:1}}
  cancelAnimationFrame(anim);const t0=performance.now(),D=calmo?1:380;
  const passo=t=>{const u=Math.min(1,Math.max(0,(t-t0)/D)),z=1-(1-u)**3;
    for(const v of nodi.values()){v.x=v.da.x+(v.a.x-v.da.x)*z;v.y=v.da.y+(v.a.y-v.da.y)*z;v.o=v.da.o+(v.a.o-v.da.o)*z;v.e.style.transform=`translate(${v.x}px,${v.y}px)`;v.e.style.opacity=v.o}
    linee();if(u<1)anim=requestAnimationFrame(passo);else for(const[k,v]of[...nodi])if(v.via){v.e.remove();nodi.delete(k);linee()}};
  passo(calmo?t0+D:t0)}
function linee(){let h="";const st=stretto();
  for(const v of nodi.values()){const n=v.n;if(!n.p)continue;const p=nodi.get(n.p.k);if(!p)continue;let d;
    if(st){if(n.p.t==="root")continue;const x=p.x+11,y=v.y+n.h/2;d=`M${x} ${p.y+p.n.h}V${y-8}Q${x} ${y} ${x+8} ${y}H${v.x}`}
    else{const l=n.lato,x1=n.p.t==="root"?p.x+p.n.w/2+l*(Math.sqrt(Math.max(0,135**2-Math.min(118,Math.abs(v.y+n.h/2)*.3)**2))-3):p.x+(l>0?p.n.w:0),y1=n.p.t==="root"?Math.sign(v.y+n.h/2)*Math.min(118,Math.abs(v.y+n.h/2)*.3):p.y+p.n.h/2,x2=v.x+(l>0?0:n.w),y2=v.y+n.h/2,m=(x1+x2)/2;d=`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`}
    h+=`<path d="${d}" stroke="${n.c}" stroke-width="${{area:6,gruppo:4.5,topic:3.5,sez:2}[n.t]}" opacity="${v.o}"/>`}
  fili.innerHTML=h}
let camA=0;
function applica(){piano.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.k})`;mappa.style.backgroundPosition=`${cam.x}px ${cam.y}px`}
function muovi(a,D=calmo?1:460){cancelAnimationFrame(camA);const da={...cam},t0=performance.now();const p=t=>{const u=Math.min(1,Math.max(0,(t-t0)/D)),z=1-(1-u)**3;for(const k in da)cam[k]=da[k]+(a[k]-da[k])*z;applica();if(u<1)camA=requestAnimationFrame(p)};p(calmo?t0+D:t0)}
const areaVista=()=>{const w=mappa.clientWidth-($("#scheda").classList.contains("aperta")&&!stretto()?$("#scheda").offsetWidth:0);return{w,h:mappa.clientHeight}};
function inquadra(ns,max=1.05){
  if(!ns.length)return;const v=areaVista(),x0=Math.min(...ns.map(n=>n.x)),y0=Math.min(...ns.map(n=>n.y)),x1=Math.max(...ns.map(n=>n.x+n.w)),y1=Math.max(...ns.map(n=>n.y+n.h));
  if(stretto()){muovi({x:12,y:16-y0,k:1});return}
  const m=44,k=Math.max(.12,Math.min(max,(v.w-2*m)/(x1-x0),(v.h-2*m-30)/(y1-y0)));muovi({k,x:v.w/2-k*(x0+x1)/2,y:(v.h-10)/2-k*(y0+y1)/2})}
const tutti=n=>[n,...n.f.flatMap(tutti)],trova=k=>tutti(radice).find(n=>n.k===k);
function apriArea(id){const era=aperte.has(id);if(aperte.size>1&&!era||aperte.size<=1){chiudiTutte()}
  era?aperte.delete(id):aperte.add(id);$("#aiuto").style.opacity=0;etichetta();disegna();
  if(era)stretto()?0:inquadra(tutti(radice));else inquadra(stretto()?[trova("a:"+id)]:tutti(trova("a:"+id)))}
function apriGruppo(n){const era=gAperti.has(n.k);if(aperte.size<=1){gAperti.clear();argAperti.clear()}era?gAperti.delete(n.k):gAperti.add(n.k);disegna();const a=trova("a:"+n.a.id);inquadra(stretto()?[trova(n.k)]:era?tutti(a):[...tutti(trova(n.k)),...a.f])}
const chiudiTutte=()=>{aperte.clear();gAperti.clear();argAperti.clear()};
const etichetta=()=>$("#espandi").textContent=aperte.size===AREE.length?"Chiudi le aree":"Apri tutte le aree";
$("#tutto").onclick=()=>inquadra(tutti(radice));
$("#espandi").onclick=()=>{if(aperte.size===AREE.length){chiudiTutte()}else {chiudiTutte();AREE.forEach(a=>aperte.add(a.id))}$("#aiuto").style.opacity=0;etichetta();disegna();inquadra(tutti(radice))};
function zoom(f,px,py,liscio){const k=Math.max(.12,Math.min(2.4,cam.k*f)),g=k/cam.k,a={k,x:px-(px-cam.x)*g,y:py-(py-cam.y)*g};if(liscio)muovi(a,200);else{cancelAnimationFrame(camA);Object.assign(cam,a);applica()}}
$("#zp").onclick=()=>{const v=areaVista();zoom(1.35,v.w/2,v.h/2,1)};$("#zm").onclick=()=>{const v=areaVista();zoom(1/1.35,v.w/2,v.h/2,1)};
mappa.addEventListener("wheel",e=>{e.preventDefault();const r=mappa.getBoundingClientRect(),d=e.deltaMode?e.deltaY*18:e.deltaY;zoom(Math.exp(-Math.max(-60,Math.min(60,d))*(e.ctrlKey?.012:.0035)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
const dita=new Map();let mosso=0,ultimo=null;
mappa.addEventListener("pointerdown",e=>{if(e.target.closest("#comandi"))return;if(!dita.size)mosso=0;dita.set(e.pointerId,{x:e.clientX,y:e.clientY});cancelAnimationFrame(camA)});
addEventListener("pointermove",e=>{const p=dita.get(e.pointerId);if(!p)return;const r=mappa.getBoundingClientRect();
  if(dita.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;mosso+=Math.abs(dx)+Math.abs(dy);if(mosso>5){cam.x+=dx;cam.y+=dy;applica();mappa.classList.add("trascina")}p.x=e.clientX;p.y=e.clientY}
  else{p.x=e.clientX;p.y=e.clientY;const[a,b]=[...dita.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;mosso=99;if(ultimo){zoom(d/ultimo.d,cx,cy);cam.x+=cx-ultimo.cx;cam.y+=cy-ultimo.cy;applica()}ultimo={d,cx,cy}}});
const su=e=>{dita.delete(e.pointerId);if(dita.size<2)ultimo=null;if(!dita.size)mappa.classList.remove("trascina")};addEventListener("pointerup",su);addEventListener("pointercancel",su);
mappa.addEventListener("click",e=>{if(mosso>5){e.stopPropagation();e.preventDefault()}mosso=0},true);
mappa.addEventListener("scroll",()=>{mappa.scrollTop=mappa.scrollLeft=0});
mappa.addEventListener("focusin",e=>{const b=e.target.closest(".n");if(!b||!b.matches(":focus-visible"))return;const v=[...nodi.values()].find(v=>v.e===b);if(!v||v.via)return;const w=areaVista(),x=cam.x+v.n.x*cam.k,y=cam.y+v.n.y*cam.k;if(x<0||y<0||x+v.n.w*cam.k>w.w||y+v.n.h*cam.k>w.h)muovi({k:cam.k,x:w.w/2-cam.k*(v.n.x+v.n.w/2),y:w.h/2-cam.k*(v.n.y+v.n.h/2)},250)});

/* ---------- SCHEDA ---------- */
const sch=$("#scheda");
const num=v=>String(v).replace(".",",");
function grafico(s){const M=Math.max(...s.dati.map(d=>d.max??d.valore))||1,tot=s.unita==="%"&&M>60?100:M,u=s.unita==="%"?"%":s.unita?" "+s.unita:"";
  return`<div class="graf">${s.dati.map(d=>{const i=d.max!=null&&d.max!==d.valore,f=d.max??d.valore,t=(i?num(d.valore)+"–"+num(f):num(f))+u;return`<div class="r" title="${esc(d.etichetta+": "+t)}"><div>${esc(d.etichetta)}</div><div class="pista"><div class="bar${i&&d.valore?" int":""}" style="left:${i?d.valore/tot*100:0}%;width:${(i?f-d.valore:f)/tot*100}%"></div><span style="left:${f/tot*100}%">${esc(t)}</span></div></div>`}).join("")}${s.nota?`<div class="nota">${rich(s.nota)}</div>`:""}</div>`}
const rami=r=>r&&r.length?`<ul>${r.map(b=>`<li>${b.se?`<span class="se">${rich(b.se)}</span>`:""}<span class="box">${rich(b.testo)}</span>${rami(b.rami)}</li>`).join("")}</ul>`:"";
const COR={testo:s=>`<p>${rich(s.testo)}</p>`,elenco:s=>`<ul class="voci">${s.voci.map(v=>`<li>${rich(v)}</li>`).join("")}</ul>`,passi:s=>`<ol class="passi">${s.voci.map(v=>`<li>${rich(v)}</li>`).join("")}</ol>`,
 tabella:s=>`<div class="tab" tabindex="0"><table><thead><tr>${s.colonne.map(c=>`<th scope="col">${rich(c)}</th>`).join("")}</tr></thead><tbody>${s.righe.map(r=>`<tr>${r.map(c=>`<td>${rich(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
 grafico,flusso:s=>`<div class="flu"><span class="box">${rich(s.radice.testo)}</span>${rami(s.radice.rami)}</div>`};
function sezHtml(s,j){if(s.tipo==="attenzione")return`<section class="sez" id="sez${j}"><div class="att"><h3>${tipoIco("attenzione").replace("<svg","<svg width=20 height=20")}${esc(s.titolo)}</h3><p>${rich(s.testo)}</p></div></section>`;
  return`<section class="sez" id="sez${j}"><h3>${esc(s.titolo)}</h3>${COR[s.tipo](s)}</section>`}
function scheda(id){const t=byId[id],a=areaDi[t.area],i=ORD.indexOf(t),vic=k=>{const x=ORD[k];return x&&areaDi[x.area].mondo===a.mondo?x:null},pr=vic(i-1),su=vic(i+1),f=fatti.has(id);sch.style.setProperty("--c",a.colore);
  const figg=t.figure||[];
  sch.innerHTML=`<div class="testa"><div><button class="briciola">${esc(a.titolo)}</button><h2>${esc(t.titolo)}</h2><div class="meta">${esc(t.specie.join(", "))} · ${pag(t)}</div></div><div class="ill">${ICONE[a.id]}</div></div>
  <div class="attrezzi"><button class="btn ${f?"pieno":""}" data-x="fatto" aria-pressed="${f}">${f?"Studiato":"Segna studiato"}</button><button class="btn" data-x="link">Copia link</button><button class="btn chiudi" data-x="chiudi">Chiudi</button></div>
  <div class="corpo"><p class="breve">${rich(t.inBreve)}</p><ul class="indice">${t.sezioni.map((s,j)=>`<li><button data-s="${j}">${esc(s.titolo)}</button></li>`).join("")}${figg.length?`<li><button data-s="fig">Immagini (${figg.length})</button></li>`:""}<li><button data-s="dom">Domande</button></li></ul>
  ${t.sezioni.map(sezHtml).join("")}
  ${figg.length?`<section class="sez" id="sezfig"><h3>Immagini</h3><div class="figg">${figg.map((g,j)=>`<figure><button data-f="${j}" aria-label="Ingrandisci"><img loading="lazy" src="img/${g.file}" alt="${esc(g.didascalia)}"></button><figcaption>${rich(g.didascalia)}</figcaption></figure>`).join("")}</div></section>`:""}
  <section class="sez dom" id="sezdom"><h3>Domande d'esame</h3>${t.domande.map(q=>`<details><summary>${rich(q.d)}</summary><p>${rich(q.r)}</p></details>`).join("")}</section>
  <div class="vicini">${pr?`<button data-v="${pr.id}"><small>Precedente</small>${esc(pr.titolo)}</button>`:""}${su?`<button data-v="${su.id}"><small>Successivo</small>${esc(su.titolo)}</button>`:""}</div></div>`;
  sch.scrollTop=0;sch.classList.add("aperta")}
function saltaSez(j){const e=$("#sez"+j);if(!e)return;e.scrollIntoView({behavior:calmo?"auto":"smooth",block:"start"});e.classList.remove("lampo");void e.offsetWidth;e.classList.add("lampo")}
sch.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(b.classList.contains("briciola")){vai("mappa/"+byId[corrente].area)}
  else if(d.x==="chiudi")vai(ultimaVista);else if(d.x==="link")copia();
  else if(d.x==="fatto"){fatti.has(corrente)?fatti.delete(corrente):fatti.add(corrente);mem.set("fatti",[...fatti]);const f=fatti.has(corrente);b.textContent=f?"Studiato":"Segna studiato";b.classList.toggle("pieno",f);b.setAttribute("aria-pressed",f);progresso();disegna()}
  else if(d.s!=null)saltaSez(d.s);else if(d.v)vai("argomento/"+d.v);else if(d.f!=null)lente(byId[corrente].figure,+d.f)});
async function copia(){try{await navigator.clipboard.writeText(location.href);toast("Link copiato")}catch{prompt("Copia questo link:",location.href)}}
function progresso(){$("#prog b").style.width=fatti.size/ARG.length*100+"%";$("#prog span").textContent=`${fatti.size} di ${ARG.length} studiati`}

/* ---------- LENTE ---------- */
let lf=[],li=0;const len=$("#lente");
function lente(f,i){lf=f;li=i;mostraL();if(!len.open)len.showModal()}
function mostraL(){const g=lf[li];$("img",len).src="img/"+g.file;$("img",len).alt=g.didascalia;$("p",len).innerHTML=rich(g.didascalia)+` (${li+1} di ${lf.length})`}
const giraL=d=>{li=(li+d+lf.length)%lf.length;mostraL()};
len.addEventListener("click",e=>{const b=e.target.closest("button");if(b){+b.dataset.l?giraL(+b.dataset.l):len.close()}else if(e.target.tagName!=="IMG"&&e.target.tagName!=="P")len.close()});

/* ---------- CERCA ---------- */
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const testo=s=>{const o=[];(function w(v,k){if(k==="tipo")return;if(typeof v==="string")o.push(v);else if(v&&typeof v==="object")for(const x in v)w(v[x],x)})({...s,titolo:""});return o.filter(Boolean).join(" · ").replace(/\*\*/g,"")};
let indice;const cer=$("#cerca"),inp=$("input",cer),esi=$("#esiti");let sel=0;
function faiIndice(){indice=[];ORD.forEach(t=>{indice.push({t,j:null,ti:t.titolo,tx:t.inBreve.replace(/\*\*/g,"")});t.sezioni.forEach((s,j)=>indice.push({t,j,ti:s.titolo,tx:testo(s)}));(t.figure||[]).forEach(f=>indice.push({t,j:"fig",ti:"Immagine",tx:f.didascalia.replace(/\*\*/g,"")}))});indice.forEach(r=>{r.nt=norm(r.ti);r.nx=norm(r.tx);r.na=norm(r.t.titolo)})}
function apriCerca(){if(!indice)faiIndice();cer.showModal();inp.select();cerca()}
function cerca(){const q=norm(inp.value.trim());sel=0;if(q.length<2){esi.innerHTML="<p>Scrivi una malattia, una tecnica, un farmaco o uno strumento.</p>";return}
  const pp=q.split(/\s+/);const r=indice.map(x=>{let p=0;for(const w of pp){const a=x.nt.includes(w),b=x.nx.includes(w),c=x.na.includes(w);if(!a&&!b&&!c)return null;p+=(a?(x.j==null?12:6):0)+(b?2:0)+(c?1:0)}return pp.some(w=>x.nt.includes(w)||x.nx.includes(w))?{x,p}:null}).filter(Boolean).sort((a,b)=>b.p-a.p).slice(0,40);
  esi.innerHTML=r.length?r.map(({x},i)=>{const w=pp.find(w=>x.nx.includes(w));let i0=w?x.nx.indexOf(w):0,da=Math.max(0,i0-50),fr=(da?"…":"")+x.tx.slice(da,i0+110)+(x.tx.length>i0+110?"…":"");let h=esc(fr);if(w&&x.nx.length===x.tx.length){const o=esc(x.tx.substr(i0,w.length));h=h.replace(o,`<mark>${o}</mark>`)}
    return`<button class="${i?"":"on"}" style="--c:${areaDi[x.t.area].colore}" data-t="${x.t.id}" data-j="${x.j??""}"><strong>${esc(x.j==null?x.t.titolo:x.t.titolo+" · "+x.ti)}</strong><small>${esc(areaDi[x.t.area].titolo)}, ${MONDI[areaDi[x.t.area].mondo].n.toLowerCase()}<br>${h}</small></button>`}).join(""):"<p>Nessun risultato. Prova con una parola sola.</p>"}
inp.addEventListener("input",cerca);
inp.addEventListener("keydown",e=>{const b=$$("button",esi);if(!b.length)return;if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();b[sel].classList.remove("on");sel=(sel+(e.key==="ArrowDown"?1:-1)+b.length)%b.length;b[sel].classList.add("on");b[sel].scrollIntoView({block:"nearest"})}if(e.key==="Enter"){e.preventDefault();b[sel].click()}});
esi.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cer.close();vai("argomento/"+b.dataset.t);if(b.dataset.j!=="")setTimeout(()=>saltaSez(b.dataset.j),420)});
$("#cercaBtn").onclick=apriCerca;$("#infoBtn").onclick=()=>$("#info").showModal();
$$("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));

/* ---------- RIPASSO ---------- */
let filtro="tutte",mazzo=[],carta=null,girata=false;const esiti=mem.get("quiz",{});
const CARTE=ORD.flatMap(t=>t.domande.map((q,i)=>({id:t.id+"#"+i,q,t})));
function mescola(){const c=CARTE.filter(c=>areaDi[c.t.area].mondo===mondo).filter(c=>filtro==="tutte"||(filtro==="rivedere"?esiti[c.id]===0:c.t.area===filtro));for(let i=c.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[c[i],c[j]]=[c[j],c[i]]}const p=c=>esiti[c.id]===0?0:esiti[c.id]==null?1:2;mazzo=c.sort((a,b)=>p(a)-p(b));carta=mazzo.shift()||null;girata=false}
function ripasso(){if(!carta&&!mazzo.length)mescola();const mie=CARTE.filter(c=>areaDi[c.t.area].mondo===mondo),sa=mie.filter(c=>esiti[c.id]===1).length,no=mie.filter(c=>esiti[c.id]===0).length;
  const a=carta&&areaDi[carta.t.area];
  $("#ripasso").innerHTML=`<div class="rip"><h2>Ripasso</h2><div class="filtri"><button data-fi="tutte" aria-pressed="${filtro==="tutte"}">Tutte</button><button data-fi="rivedere" aria-pressed="${filtro==="rivedere"}">Da rivedere (${no})</button>${AREE.map(x=>`<button data-fi="${x.id}" style="--c:${x.colore}" aria-pressed="${filtro===x.id}">${esc(x.titolo)}</button>`).join("")}</div>
  ${carta?`<div class="carta foglio" style="--c:${a.colore}"><div class="cima"><span>${esc(a.titolo)}</span><span>${mazzo.length+1} rimaste</span></div><div class="d">${rich(carta.q.d)}</div>${girata?`<div class="r">${rich(carta.q.r)}</div><div class="az"><button class="btn pieno" data-e="1">La sapevo</button><button class="btn" data-e="0">Da rivedere</button><button class="btn" data-e="s">Apri la scheda</button></div>`:`<div class="az"><button class="btn pieno" data-e="g">Mostra la risposta</button></div>`}</div>`:`<p class="conta">${filtro==="rivedere"?"Nessuna domanda da rivedere.":"Hai finito questo mazzo."} <button data-e="r">Ricomincia</button></p>`}
  <p class="conta">${mie.length} domande: ${sa} sapute, ${no} da rivedere${sa+no?` · <button data-e="z">Azzera</button>`:""}</p></div>`}
$("#ripasso").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const{fi,e:x}=b.dataset;
  if(fi){filtro=fi;mescola()}else if(x==="g")girata=true;else if(x==="s")return vai("argomento/"+carta.t.id);else if(x==="r"){if(filtro==="rivedere")filtro="tutte";mescola()}
  else if(x==="z"){CARTE.forEach(c=>{if(areaDi[c.t.area].mondo===mondo)delete esiti[c.id]});mem.set("quiz",esiti);mescola()}
  else{esiti[carta.id]=+x;mem.set("quiz",esiti);carta=mazzo.shift()||null;girata=false}
  const v=ripasso();const f=$(".carta .btn");if(f&&!fi)f.focus({preventScroll:true})});

/* ---------- PERCORSI ---------- */
let vista="",ultimaVista="mappa";
const vai=h=>{if(location.hash==="#/"+h)percorso();else location.hash="/"+h};window.vai=vai;
function cambia(m){if(m===mondo||!MONDI[m])return;mondo=m;AREE=TUTTE.filter(a=>a.mondo===m);mem.set("mondo",m);chiudiTutte();etichetta();filtro="tutte";mazzo=[];carta=null;segna()}
const segna=()=>$$("#mondi button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===mondo));
$$("#mondi button").forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m===mondo&&!corrente)return;if(corrente||vista==="mappa"){vai("mappa/"+m)}else if(vista==="tavole")vai("tavole/"+TAVOLE.T.find(t=>(t.mondo||"grossi")===m).id);else{cambia(m);ripasso()}});
function mostra(v){vista=v;["mappa","tavole","ripasso"].forEach(x=>$("#"+x).hidden=x!==v);$$("#viste button").forEach(b=>b.dataset.v===v?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"))}
function percorso(){const[p,x]=decodeURIComponent(location.hash.slice(2)).split("/");
  if(p==="argomento"&&byId[x]){const t=byId[x],primo=!vista;cambia(areaDi[t.area].mondo);if(primo)mostra("mappa");corrente=x;if(aperte.size<=1){chiudiTutte()}aperte.add(t.area);{const ar=areaDi[t.area],gi=(ar.gruppi||[]).findIndex(g=>g.arg.includes(x));if(gi>=0)gAperti.add(`g:${ar.id}:${gi}`)}argAperti.clear();argAperti.add(x);$("#aiuto").style.opacity=0;scheda(x);document.title=t.titolo+" · Chirurgia veterinaria";
    if(vista==="mappa"){etichetta();disegna();if(!stretto())inquadra(tutti(trova("t:"+x)));else inquadra([trova("t:"+x)])}return}
  document.title="Chirurgia veterinaria · mappa concettuale";const era=corrente;corrente=null;sch.classList.remove("aperta");
  if(p==="tavole"){const tv=TAVOLE.T.find(t=>t.id===x);if(tv)cambia(tv.mondo||"grossi");mostra("tavole");TAVOLE.mostra($("#tavole"),x,byId,areaDi,mondo);ultimaVista="tavole/"+(x||"");return}
  if(p==="ripasso"){mostra("ripasso");ripasso();ultimaVista="ripasso";return}
  if(MONDI[x])cambia(x);else if(areaDi[x])cambia(areaDi[x].mondo);mostra("mappa");ultimaVista="mappa";
  if(areaDi[x]){chiudiTutte();aperte.add(x);etichetta();disegna();inquadra(stretto()?[trova("a:"+x)]:tutti(trova("a:"+x)))}
  else{disegna();if(era&&!MONDI[x]){const a=byId[era].area;aperte.has(a)&&inquadra(stretto()?[trova("t:"+era)]:tutti(trova("a:"+a)))}else inquadra(tutti(radice))}}
$$("#viste button").forEach(b=>b.onclick=()=>vai(b.dataset.v));
addEventListener("hashchange",percorso);
let rw=innerWidth;addEventListener("resize",()=>{if(vista!=="mappa"||innerWidth===rw)return;rw=innerWidth;disegna();inquadra(corrente?tutti(trova("t:"+corrente)):tutti(radice))});
addEventListener("keydown",e=>{if($("dialog[open]")){if(len.open){if(e.key==="ArrowRight")giraL(1);if(e.key==="ArrowLeft")giraL(-1)}return}
  if(e.target.matches("input"))return;if(e.key==="/"||(e.key==="k"&&(e.metaKey||e.ctrlKey))){e.preventDefault();apriCerca()}
  else if(e.key==="Escape"&&corrente)vai(ultimaVista);
  else if(corrente&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){const n=ORD[ORD.indexOf(byId[corrente])+(e.key==="ArrowRight"?1:-1)];n&&vai("argomento/"+n.id)}});
if(MONDI[mem.get("mondo")]&&!location.hash)cambia(mem.get("mondo"));segna();progresso();(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{percorso()});
})();
