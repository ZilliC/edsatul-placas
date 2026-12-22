'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const app=$('#app');
let eq,D,U,pts,comp;                                   // equipo, datos, datos del usuario, índices
let v={cara:'f',k:4,x:0,y:0,rot:0,listo:false}, sel=null, guia=[], filtro='chip', q='';
const TIPOS={chip:'Chips',cond:'Condensadores',res:'Resistencias',diodo:'Diodos',transistor:'Transistores',conector:'Conector',otro:'Otros'};
const CARA={f:'frente',b:'reverso'};

function avisa(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(avisa.t);avisa.t=setTimeout(()=>a.classList.remove('on'),2600)}
const clave=()=>'placas:'+eq.id;
function valida(o){ // archivo importado o almacenamiento: solo se aceptan textos en campos conocidos
  const r={med:{},casos:[]}; if(!o||typeof o!=='object')return r;
  const txt=x=>typeof x==='string'?x.slice(0,2000):'';
  for(const [id,m] of Object.entries(o.med||{})) if(pts.has(id)&&m&&typeof m==='object'){const n={};for(const c of['diodo','volt','ohm','red','nota'])if(txt(m[c]))n[c]=txt(m[c]);if(Object.keys(n).length)r.med[id]=n}
  if(Array.isArray(o.casos))for(const c of o.casos)if(c&&txt(c.t))r.casos.push({t:txt(c.t),s:txt(c.s),sol:txt(c.sol),pts:(Array.isArray(c.pts)?c.pts:[]).filter(p=>pts.has(p)||comp.has(p))});
  return r}
function guarda(){try{localStorage.setItem(clave(),JSON.stringify(U));return true}catch(e){avisa('No se pudo guardar en este navegador. Usa Exportar.');return false}}
function abre(id){
  if(eq?.id===id)return; eq=EQUIPOS.find(e=>e.id===id); D=PIEZAS[id]; comp=new Map; pts=new Map;
  for(const c of D.piezas){comp.set(c.id,c);for(const p of c.p){p.id=c.id+'.'+p.n;p.c=c;pts.set(p.id,p)}}
  let o=null;try{o=JSON.parse(localStorage.getItem(clave()))}catch(e){} U=valida(o); sel=null;guia=[];v.listo=false}
const red=p=>(U.med[p.id]?.red||p.red||'').trim().toUpperCase();
const mismaRed=p=>{const r=red(p);return r?[...pts.values()].filter(x=>red(x)===r):[p]};
const clase=p=>red(p)==='GND'?'gnd':/^(VDD|VCC|VS|V\+|V18|VSCP|VAREF)$/.test(p.s||'')?'ali':'';
const medido=p=>{const m=U.med[p.id];return m&&(m.diodo||m.volt||m.ohm)};

/* ---------- rutas */
const SEC=[['placa','Placa'],['conector','Conector'],['soluciones','Soluciones'],['3d','3D'],['documentos','Documentos']];
function ruta(){
  const [id,sec='placa',s]=location.hash.replace(/^#\/?/,'').split('/').map(x=>{try{return decodeURIComponent(x)}catch(e){return ''}}); const e=EQUIPOS.find(x=>x.id===id);
  if(!e){$('#pestanas').innerHTML='';return inicio()} abre(id);
  $('#pestanas').innerHTML=SEC.map(([k,n])=>`<a href="#/${id}/${k}" ${k===sec?'aria-current="page"':''}>${n}</a>`).join('');
  if(s)elige(s,false); ({placa,conector,soluciones,'3d':tresd,documentos}[sec]||placa)(); app.scrollTop=0}
const ir=(sec,s)=>{const h=`#/${eq.id}/${sec}${s?'/'+encodeURIComponent(s):''}`; if(location.hash===h)ruta(); else location.hash=h};

function inicio(){
  app.innerHTML=`<div class="pag"><h1>Placas y puntos de medida</h1><p>Abre una placa, toca una pieza o una pata y anota lo que mides.</p>${EQUIPOS.map(e=>{abre(e.id);const n=Object.keys(U.med).length;
   return `<a class="equipo" href="#/${e.id}/placa"><div class="foto"><img src="equipos/${e.id}/frente.webp" alt="Frente de la placa ${esc(e.nombre)}"></div><div class="inf"><span class="suave">${esc(e.marca)}</span><h2>${esc(e.nombre)}</h2><p>${esc(e.sub)}</p><p class="suave">${D.piezas.length} piezas, ${pts.size} puntos, ${e.soluciones.length} guías</p><p class="suave">${n?n+(n===1?' punto anotado por ti':' puntos anotados por ti'):'Aún no has anotado medidas'}</p><span class="boton">Abrir placa</span></div></a>`}).join('')}</div>`}

/* ---------- placa */
function elige(id,centra=true){
  const p=pts.get(id),c=p?p.c:comp.get(id); if(!c)return; sel=id; guia=[]; v.cara=c.c; if(centra)enfoca([p||c])}
function placa(){
  app.innerHTML=`<div class="visor"><section class="col izq" aria-label="Piezas"><div class="busca"><input id="q" type="search" placeholder="Buscar pieza, pata o red" aria-label="Buscar pieza, pata o red" value="${esc(q)}"><div class="fil">${Object.entries(TIPOS).map(([k,n])=>`<button data-f="${k}" aria-pressed="${k===filtro}">${n}</button>`).join('')}</div></div><div class="lista" id="lista"></div></section>
  <section class="mesa" aria-label="Foto de la placa"><svg id="svg"><g id="mundo">${Object.values(CARA).map(c=>`<image id="${c}" href="equipos/${eq.id}/${c}.webp" width="${D.w}" height="${D.h}"/>`).join('')}<g id="capa"></g></g></svg><div class="her"><button id="volt"></button><button id="gira">Girar</button><button id="menos" aria-label="Alejar">−</button><button id="mas" aria-label="Acercar">+</button><button id="todo">Ver todo</button></div><div class="ley"><span><i style="background:#2b6cb0"></i>Masa</span><span><i style="background:#e0352f"></i>Alimentación</span><span><i style="background:#19b36e"></i>Medido</span><span><i style="background:var(--sel)"></i>Selección o misma red</span></div></section>
  <section class="col der" id="det" aria-label="Detalle"></section></div>`;
  $('#q').oninput=e=>{q=e.target.value;lista()};
  $$('[data-f]').forEach(b=>b.onclick=()=>{filtro=b.dataset.f;q='';$('#q').value='';$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));lista()});
  $('#lista').onclick=e=>{const b=e.target.closest('[data-id]');if(b){elige(b.dataset.id);pinta()}};
  $('#volt').onclick=()=>{v.cara=v.cara==='f'?'b':'f';const S=$('#svg').getBoundingClientRect(),m=aMundo(S.width/2,S.height/2);centra(D.w-m[0],m[1]);dibuja()};
  $('#gira').onclick=()=>{const S=$('#svg').getBoundingClientRect(),m=aMundo(S.width/2,S.height/2);v.rot=(v.rot+90)%360;centra(...m)};
  $('#mas').onclick=()=>zoom(1.5);$('#menos').onclick=()=>zoom(1/1.5);$('#todo').onclick=()=>ajusta();
  // las dos fotos se piden al abrir: voltear no depende de que el servidor siga vivo
  $$('#mundo image').forEach(i=>i.onerror=()=>{i.style.opacity=0;avisa(`No cargó la foto del ${i.id}. Revisa que el servidor siga abierto y recarga.`)});
  gestos();
  if(!v.listo){ajusta();v.listo=true;if(sel)elige(sel);if(guia.length)enfoca(guia.map(cosa))} else mueve();
  pinta()}
const cosa=id=>pts.get(id)||comp.get(id);
function pinta(){dibuja();lista();detalle()}
function lista(){
  const n=norm(q).trim(); let f;
  if(n){f=[];for(const c of D.piezas){if(norm([c.id,c.n,c.f,c.mk].join(' ')).includes(n))f.push([c.id,c.n,CARA[c.c]]);}
    for(const p of pts.values())if(norm(p.id)===n||norm(p.s).includes(n)&&p.s||norm(red(p)).includes(n)&&red(p)||norm(U.med[p.id]?.nota).includes(n)&&U.med[p.id]?.nota)f.push([p.id,[p.s,p.d].filter(Boolean).join(': ')||p.c.n,CARA[p.c.c]])}
  else f=D.piezas.filter(c=>c.t===filtro).map(c=>[c.id,c.n,CARA[c.c]]);
  $('#lista').innerHTML=f.slice(0,150).map(([id,t,c])=>`<button data-id="${esc(id)}" class="${id===sel?'act':''}"><b>${esc(id)}</b><span>${esc(t)}</span><small>${c}</small></button>`).join('')||`<p style="padding:14px" class="suave">Nada coincide con “${esc(q)}”. Prueba con U1, GND o XTAL1.</p>`;
  if(f.length>150)$('#lista').insertAdjacentHTML('beforeend',`<p style="padding:14px" class="suave">Hay ${f.length-150} resultados más. Escribe algo más preciso.</p>`)}
function dibuja(){
  const c0=sel&&(pts.get(sel)?.c||comp.get(sel)), p0=pts.get(sel), R=new Set(p0&&red(p0)?mismaRed(p0).map(p=>p.id):[]), G=new Set(guia);
  let h='';
  const rc=(b,k,id,t)=>`<rect class="${k}" data-id="${id}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"><title>${esc(t)}</title></rect>`;
  const L=D.piezas.filter(c=>c.c===v.cara);
  for(const c of L)h+=rc(c.b,'pz'+(c===c0||G.has(c.id)?' sel':''),c.id,c.id+' '+c.n);
  for(const c of L)for(const p of c.p){const k=['pt'];if(medido(p))k.push('med');if(c===c0){k.push('ver');if(clase(p))k.push(clase(p))}if(R.has(p.id)||G.has(p.id))k.push('red');if(p.id===sel)k.push('sel');h+=rc(p.b,k.join(' '),p.id,`${p.id} ${p.s||''}`)}
  for(const p of [...(c0?.c===v.cara?c0.p:[]),...guia.map(i=>pts.get(i)).filter(p=>p&&p.c.c===v.cara&&p.c!==c0)]){const x=p.b[0]+p.b[2]/2,y=p.b[1]+p.b[3]/2;h+=`<text class="num" x="${x}" y="${y}" transform="rotate(${-v.rot} ${x} ${y})">${p.n}</text>`}
  $('#capa').innerHTML=h; for(const k in CARA)$('#'+CARA[k]).style.visibility=k===v.cara?'visible':'hidden';
$('#volt').textContent=v.cara==='f'?'Ver reverso':'Ver frente'}

/* mundo (mm) -> pantalla: girar, escalar, trasladar */
const giro=(x,y)=>{const a=v.rot*Math.PI/180,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));return[c*x-s*y,s*x+c*y]};
const aMundo=(px,py)=>{const x=(px-v.x)/v.k,y=(py-v.y)/v.k,a=v.rot*Math.PI/180,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));return[c*x+s*y,-s*x+c*y]};
function mueve(){$('#mundo')?.setAttribute('transform',`translate(${v.x} ${v.y}) scale(${v.k}) rotate(${v.rot})`)}
function centra(x,y){const S=$('#svg').getBoundingClientRect(),g=giro(x,y);v.x=S.width/2-g[0]*v.k;v.y=S.height/2-g[1]*v.k;mueve()}
function zoom(f,px,py){const S=$('#svg').getBoundingClientRect();px??=S.width/2;py??=S.height/2;const k=Math.min(160,Math.max(1.2,v.k*f));v.x=px-(px-v.x)*k/v.k;v.y=py-(py-v.y)*k/v.k;v.k=k;mueve()}
function encaja(b,max){const S=$('#svg').getBoundingClientRect(),t=v.rot%180,w=t?b[3]:b[2],h=t?b[2]:b[3];v.k=Math.min(max,(S.width-40)/w,(S.height-110)/h);centra(b[0]+b[2]/2,b[1]+b[3]/2)}
function ajusta(){encaja([v.cara==='f'?16:0,0,D.w-16,D.h],99)}
function enfoca(a){a=a.filter(Boolean);if(!a.length||!$('#svg'))return;const c=(a[0].c?.id?a[0].c:a[0]).c;v.cara=c;const bs=a.filter(o=>(o.c?.id?o.c:o).c===c).map(o=>o.b),x=Math.min(...bs.map(b=>b[0])),y=Math.min(...bs.map(b=>b[1])),m=5;
  encaja([x-m,y-m,Math.max(...bs.map(b=>b[0]+b[2]))-x+2*m,Math.max(...bs.map(b=>b[1]+b[3]))-y+2*m],42)}
function gestos(){
  const s=$('#svg'),P=new Map;let mov=0,ini=null;const loc=e=>{const r=s.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  s.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),...loc(e))},{passive:false});
  s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);if(!P.size){mov=0;ini=e.target.dataset.id}P.set(e.pointerId,loc(e))};
  s.onpointermove=e=>{if(!P.has(e.pointerId))return;const a=P.get(e.pointerId),b=loc(e);
    if(P.size===2){const o=[...P].find(([i])=>i!==e.pointerId)[1],d=(p)=>Math.hypot(p[0]-o[0],p[1]-o[1]);zoom(d(b)/Math.max(1,d(a)),(b[0]+o[0])/2,(b[1]+o[1])/2);mov=99}
    v.x+=(b[0]-a[0])/P.size;v.y+=(b[1]-a[1])/P.size;mov+=Math.hypot(b[0]-a[0],b[1]-a[1]);mueve();P.set(e.pointerId,b)};
  s.onpointercancel=e=>P.delete(e.pointerId);
  s.onpointerup=e=>{P.delete(e.pointerId);if(mov<6&&!P.size){if(ini)elige(ini,false);else{sel=null;guia=[]}pinta()}}}

function detalle(){
  const d=$('#det'),p=pts.get(sel),c=p?p.c:comp.get(sel);
  if(!c){const n=Object.keys(U.med).length;d.innerHTML=`<h2>${guia.length?'Puntos de la guía':esc(eq.nombre)}</h2><p>${guia.length?'Marcados en amarillo. Toca uno para anotar su medida.':'Toca una pieza en la foto o búscala en la lista.'}</p><h3>Tus medidas</h3><p class="suave">${n?n+(n===1?' punto anotado':' puntos anotados')+'. ':''}Guardadas en este navegador.</p><div class="fila"><button id="exp">Exportar</button><button id="imp">Importar</button><input id="arch" type="file" accept=".json,application/json" hidden></div>`;copia();return}
  const m=p&&U.med[p.id]||{};
  d.innerHTML=(p?`<div><h2>${esc(p.id)}${p.s?' '+esc(p.s):''}</h2><p>${esc(p.d||'Función sin identificar')}</p></div>
   <form id="fm"><div style="display:grid;gap:10px"><div class="med-f"><label>Diodo (mV)<input name="diodo" inputmode="decimal" autocomplete="off" value="${esc(m.diodo)}"></label><label>Tensión (V)<input name="volt" inputmode="decimal" autocomplete="off" value="${esc(m.volt)}"></label><label>A masa (Ω)<input name="ohm" autocomplete="off" value="${esc(m.ohm)}"></label></div>
   <label>Red (mismo nombre = conectados)<input name="red" autocomplete="off" list="redes" placeholder="${esc(p.red||'Ej. 5V, K-LINE')}" value="${esc(m.red)}"></label><datalist id="redes">${[...new Set([...pts.values()].map(red).filter(Boolean))].map(r=>`<option value="${esc(r)}">`).join('')}</datalist>
   <label>Nota<textarea name="nota" rows="2">${esc(m.nota)}</textarea></label><div class="fila"><button class="pri">Guardar medida</button>${U.med[p.id]?'<button type="button" id="borra">Borrar</button>':''}</div></div></form>${redes(p)}<hr style="width:100%;border:0;border-top:1px solid var(--linea);margin:0">`:'')
   +`<div><h${p?3:2}>${esc(c.id)} ${esc(c.n)}</h${p?3:2}><p>${esc(c.f)}</p></div><div class="fila">${c.cert?`<span class="etq ${c.cert}">Identificación: ${esc(c.cert)}</span>`:''}</div>
   <dl>${c.mk?`<dt>Marcado</dt><dd>${esc(c.mk)}</dd>`:''}${c.enc?`<dt>Cuerpo</dt><dd>${esc(c.enc)}</dd>`:''}<dt>Cara</dt><dd>${CARA[c.c]}</dd></dl>${c.pdf?`<a href="${esc(c.pdf)}" target="_blank" rel="noopener">Abrir hoja de datos</a>`:''}
   <div class="tabla"><table class="pines"><thead><tr><th>Pata${c.num==='probable'?' (orden probable)':''}</th><th>Señal</th><th>Diodo</th><th>V</th></tr></thead><tbody>${c.p.map(x=>`<tr data-p="${esc(x.id)}" tabindex="0" class="${x.id===sel?'act':''}"><td>${esc(x.n)}</td><td>${esc(x.s||red(x)||'')}</td><td>${esc(U.med[x.id]?.diodo)}</td><td>${esc(U.med[x.id]?.volt)}</td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-p]',d).forEach(r=>{const f=()=>{elige(r.dataset.p);pinta()};r.onclick=f;r.onkeydown=e=>{if(e.key==='Enter')f()}});
  if(p){$('#fm').onsubmit=e=>{e.preventDefault();const o={};for(const [k,x] of new FormData(e.target))if(x.trim())o[k]=x.trim();if(Object.keys(o).length)U.med[p.id]=o;else delete U.med[p.id];if(guarda())avisa('Medida guardada en '+p.id);pinta()};
    const b=$('#borra');if(b)b.onclick=()=>{delete U.med[p.id];if(guarda())avisa('Medida borrada de '+p.id);pinta()}}}
function redes(p){const r=red(p);if(!r)return'';const a=mismaRed(p),o=a.filter(x=>x.c.c!==v.cara).length;
  return `<p>Red <b>${esc(r)}</b>: ${a.length} ${a.length===1?'punto':'puntos'}${o?`, ${o} en la otra cara`:''}.</p>`}
function copia(){
  $('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({equipo:eq.id,...U},null,1)],{type:'application/json'}));a.download=`medidas-${eq.id}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)};
  $('#imp').onclick=()=>$('#arch').click();
  $('#arch').onchange=async e=>{const f=e.target.files[0];if(!f)return;let o;try{o=JSON.parse(await f.text())}catch(x){return avisa('Ese archivo no es una copia válida.')}
    if(o?.equipo!==eq.id)return avisa('Esa copia es de otro equipo.');const n=valida(o);
    if(Object.keys(U.med).length+U.casos.length&&!confirm('Los puntos que ya tengas anotados se reemplazan por los del archivo. ¿Importar?'))return;
    Object.assign(U.med,n.med);for(const c of n.casos)if(!U.casos.some(x=>JSON.stringify(x)===JSON.stringify(c)))U.casos.push(c);if(guarda())avisa('Copia importada');pinta()}}

/* ---------- conector */
function conector(){
  const J=comp.get('J1'),ps=J.p;const y0=12,w=130;
  app.innerHTML=`<div class="pag"><h1>Conector del vehículo</h1><p>Lado del arnés, micro hacia arriba. Toca un pin para ver su soldadura.</p>
  <div class="conector"><svg viewBox="${y0} -31 ${w} 27" role="group" aria-label="Pines del conector"><rect x="14.9" y="-29.3" width="79.3" height="22.8" rx="4" fill="#0d1012" stroke="#5b666c" stroke-width=".4"/><rect x="96.2" y="-29.3" width="42" height="22.8" rx="4" fill="#0d1012" stroke="#5b666c" stroke-width=".4"/>${ps.map(p=>{const[a,b,t]=p.cara,r=t>1?1.9:1.4;return `<a href="#/${eq.id}/placa/${p.id}" aria-label="${p.id}"><rect x="${a-r}" y="${b-r}" width="${2*r}" height="${2*r}" rx=".3" fill="${medido(p)?'#19b36e':'#d8a24a'}"/><text x="${a}" y="${b}" font-size="1.3" font-weight="600" fill="#14181a" text-anchor="middle" dominant-baseline="central">${p.n}</text></a>`}).join('')}</svg></div>
  <h2>Pines para probar en banco</h2>
  <div class="tabla"><table><thead><tr><th>ECU</th><th>+12 V</th><th>Masa</th><th>K-Line</th><th>Otros</th><th>Fuente</th></tr></thead><tbody>${eq.banco.map(f=>`<tr>${f.slice(0,5).map(x=>`<td>${esc(x)}</td>`).join('')}<td><a href="${esc(f[5])}" target="_blank" rel="noopener">Abrir</a></td></tr>`).join('')}</tbody></table></div></div>`}

/* ---------- soluciones */
function soluciones(){
  app.innerHTML=`<div class="pag"><h1>Soluciones</h1>
  ${eq.soluciones.map((s,i)=>`<article class="caso"><div><h2>${esc(s.t)}</h2><p class="suave">${esc(s.s)}</p></div><ol>${s.pasos.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><div class="fila"><button data-g="${i}">Ver puntos en la placa</button>${s.f.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div></article>`).join('')}
  <h2>Tus casos</h2>${U.casos.map((s,i)=>`<article class="caso"><div><h3>${esc(s.t)}</h3><p class="suave">${esc(s.s)}</p></div><p style="white-space:pre-wrap">${esc(s.sol)}</p><div class="fila">${s.pts.length?`<button data-c="${i}">Ver puntos en la placa</button>`:''}<button data-x="${i}">Borrar caso</button></div></article>`).join('')||'<p>Aún no hay ninguno. Guarda aquí la próxima reparación que resuelvas.</p>'}
  <form class="caso form" id="nuevo"><h3>Guardar un caso</h3><label>Falla<input name="t" required maxlength="120"></label><label>Síntoma<input name="s" maxlength="300"></label><label>Qué la resolvió<textarea name="sol" rows="3" maxlength="2000"></textarea></label><label>Puntos, separados por coma<input name="pts" placeholder="U2.5, U2.16, CE1"></label><div><button class="pri">Guardar caso</button></div></form></div>`;
  const ver=a=>{sel=null;guia=a;v.cara=(cosa(a[0]).c?.id?cosa(a[0]).c:cosa(a[0])).c;ir('placa');};
  $$('[data-g]').forEach(b=>b.onclick=()=>{pend=eq.soluciones[b.dataset.g].pts;ver(pend)});$$('[data-c]').forEach(b=>b.onclick=()=>{pend=U.casos[b.dataset.c].pts;ver(pend)});
  $$('[data-x]').forEach(b=>b.onclick=()=>{if(confirm('¿Borrar este caso?')){U.casos.splice(b.dataset.x,1);guarda();soluciones()}});
  $('#nuevo').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),a=f.pts.split(',').map(x=>x.trim().toUpperCase()).filter(Boolean),mal=a.filter(x=>!cosa(x));
    if(mal.length)return avisa('No existe: '+mal.join(', '));U.casos.push({t:f.t.trim(),s:f.s.trim(),sol:f.sol.trim(),pts:a});if(guarda())avisa('Caso guardado');soluciones()}}
let pend=null;
const listo3d={};                                     // equipo -> URL del modelo ya bajado
async function tresd(){
  const e=eq, url=`equipos/${e.id}/${e.tresd}`, mb=n=>(n/1e6).toFixed(1).replace('.',',');
  app.innerHTML=`<div class="tresd"><iframe class="marco" title="Modelo 3D de ${esc(e.nombre)}"></iframe><div class="carga" role="status"><img src="logo.svg" alt="" width="180"><p id="c-txt">Cargando modelo 3D</p><progress id="c-bar" aria-label="Carga del modelo 3D" max="100"></progress></div></div>`;
  const f=$('.marco'),c=$('.carga'),t=$('#c-txt'),b=$('#c-bar'),vivo=()=>f.isConnected;
  try{
    let src=listo3d[e.id];
    if(!src&&location.protocol==='file:')src=url;       // con doble clic no se puede medir la descarga
    if(!src){
      const r=await fetch(url); if(!r.ok)throw 0;
      const lee=r.body.getReader(),partes=[]; let n=0;
      for(;;){const {done,value}=await lee.read(); if(!vivo()){lee.cancel();return} if(done)break; partes.push(value);n+=value.length;
        b.value=Math.min(99,n/e.tresdBytes*100);t.textContent=`Cargando modelo 3D: ${mb(n)} de ${mb(Math.max(n,e.tresdBytes))} MB`}
      src=listo3d[e.id]=URL.createObjectURL(new Blob(partes,{type:'text/html'}))}
    if(!vivo())return;
    b.removeAttribute('value');t.textContent='Preparando modelo 3D';
    f.onload=()=>{const m=f.contentDocument?.getElementById('m'),fin=()=>c.remove(); if(!m||m.loaded)return fin();
      m.addEventListener('load',fin,{once:true});m.addEventListener('error',falla,{once:true})};
    f.src=src
  }catch(x){if(vivo())falla()}
  function falla(){delete listo3d[e.id];c.innerHTML='<p>No cargó el modelo 3D. Revisa tu conexión.</p><button class="pri">Reintentar</button>';$('button',c).onclick=tresd}}
function documentos(){app.innerHTML=`<div class="pag"><h1>Documentos</h1><div class="tabla"><table><thead><tr><th>Hoja de datos</th><th>Pieza</th><th></th></tr></thead><tbody>${eq.docs.map(([a,b,u])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td><td><a href="${esc(u)}" target="_blank" rel="noopener">Abrir PDF</a></td></tr>`).join('')}</tbody></table></div></div>`}

addEventListener('hashchange',()=>{ruta();if(pend&&$('#svg')){enfoca(pend.map(cosa));pinta()}else if(sel&&$('#svg')&&location.hash.split('/').length>3){elige(sel);pinta()}pend=null});
// control de datos: cada punto citado en una guía debe existir
for(const e of EQUIPOS){abre(e.id);for(const s of e.soluciones)for(const p of s.pts)console.assert(cosa(p),'Punto inexistente en la guía',s.t,p)}
ruta();
