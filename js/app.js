/* LA TRIBUNA · lógica de la página pública. Lee datos.json (se edita desde admin/index.html). */
const LOG={primerDisparo:1,centenario:100,enLlamas:30,francotirador:25,elite:3,remontada:3,imparable:50,monarca:1,milenario:1000,campeon:1,bicampeon:2,inmortal:3};
const PAL=[['#d4af37','#7a5b0a'],['#4aa3ff','#1b4a8a'],['#e2574c','#7f1d1d'],['#48c78e','#146c4a'],['#b07cf0','#4b2a82'],['#f0a04b','#8a4a0a'],['#5cd1d1','#1b6b6b'],['#ef7fb0','#8a2a5a']];
function prepara(raw){const d=raw||{},cf=d.config||{},C={puntos:{exacto:5,correcto:3,fallo:0,...cf.puntos},logros:{...LOG,...cf.logros}};
const Ps=Array.isArray(d.participantes)?d.participantes:[],Js=(Array.isArray(d.jornadas)?d.jornadas:[]).slice().sort((a,b)=>(a.n||0)-(b.n||0)),T=Array.isArray(d.temporadas)?d.temporadas:[],pu=C.puntos,st={},cum={},cme={};
Ps.forEach((p,i)=>{st[p.id]={id:p.id,nombre:p.nombre||'Sin nombre',foto:p.foto||'',ingreso:p.ingreso||'',hist:+p.hist||0,c:PAL[i%PAL.length],cr:p.carry||{},me:0,rc:0,f:0,mj:0,mp:null,sub:0};cum[p.id]=0;cme[p.id]=0});
let prev=null;Js.forEach(j=>{const r=j.r||{};Ps.forEach(p=>{const x=r[p.id]||[0,0,0],s=st[p.id],pt=x[0]*pu.exacto+x[1]*pu.correcto+x[2]*pu.fallo;s.me+=x[0];s.rc+=x[1];s.f+=x[2];s.mj=Math.max(s.mj,pt);cum[p.id]+=pt;cme[p.id]+=x[0]});
const ord=Ps.slice().sort((a,b)=>cum[b.id]-cum[a.id]||cme[b.id]-cme[a.id]),pos={};ord.forEach((p,i)=>{pos[p.id]=i+1;if(cum[p.id]>0){const s=st[p.id];s.mp=s.mp==null?i+1:Math.min(s.mp,i+1);if(prev&&prev[p.id])s.sub=Math.max(s.sub,prev[p.id]-i-1)}});prev=pos});
const rows=Object.values(st);rows.forEach(s=>{const cr=s.cr;s.tit=T.filter(t=>t.campeon===s.id).length;let m=0,c=0;T.forEach(t=>{c=t.campeon===s.id?c+1:0;m=Math.max(m,c)});
s.pj=s.me+s.rc+s.f;s.pts=s.me*pu.exacto+s.rc*pu.correcto+s.f*pu.fallo;s.ef=s.pj?(s.me+s.rc)/s.pj*100:0;s.total=s.pts+s.hist;
const mps=[s.mp,cr.mp].filter(v=>v!=null);s.L={me:s.me+(cr.me||0),mj:Math.max(s.mj,cr.mj||0),mp:mps.length?Math.min(...mps):999,sub:Math.max(s.sub,cr.sub||0),ef:Math.max(s.ef,cr.ef||0),total:s.total,tit:s.tit,streak:m}});
rows.sort((a,b)=>b.pts-a.pts||b.me-a.me);rows.forEach((s,i)=>s.pos=i+1);
return{config:C,temporada:d.temporada||'Temporada actual',actualizado:d.actualizado||'',partidos:Js.reduce((a,j)=>a+(+j.partidos||0),0),jornadas:Js.length,temporadas:T,participantes:rows}}
fetch('datos.json?v='+Date.now()).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>iniciar(d));
function iniciar(raw){
const D=prepara(raw);const C=D.config,P=D.participantes;
const by=id=>P.find(p=>p.id===id),$=s=>document.querySelector(s),f1=n=>n.toFixed(1).replace('.',',');
const ini=n=>n.split(' ').map(w=>w[0]).join('');
function av(p,s){if(p.foto)return `<img class="av" width="${s}" height="${s}" src="${p.foto}" alt="${p.nombre}" style="object-fit:cover">`;return `<svg class="av" width="${s}" height="${s}" viewBox="0 0 100 100" role="img" aria-label="${p.nombre}"><defs><linearGradient id="g${p.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c[0]}"/><stop offset="1" stop-color="${p.c[1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g${p.id})"/><circle cx="50" cy="38" r="17" fill="rgba(255,255,255,.88)"/><path d="M14 100c0-24 16-36 36-36s36 12 36 36z" fill="rgba(255,255,255,.88)"/><text x="50" y="94" font-family="Barlow Condensed" font-weight="800" font-size="20" text-anchor="middle" fill="${p.c[1]}">${ini(p.nombre)}</text></svg>`}
const fd=s=>!s?"—":new Date(s+'T12:00').toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
/* Inicio */
$('#temp').textContent=D.temporada;
const L=P[0],hay=!!L&&L.pts>0;
$('#stats').innerHTML=`<div class="st lead"${hay?` data-p="${L.id}" style="cursor:pointer"`:''}>${hay?av(L,64):''}<div><span>Líder</span><b class="d" style="display:block">${hay?L.nombre:'Por definir'}</b><span>${hay?L.pts+' puntos':'Aún sin resultados'}</span></div></div><div class="st"><b class="d">${P.length}</b><span>Participantes</span></div><div class="st"><b class="d">${D.partidos}</b><span>Partidos disputados</span></div><div class="st"><b class="d">${D.jornadas}</b><span>Jornadas completadas</span></div>`;
$('#pod').innerHTML=P.length>=3&&hay?[1,0,2].map(i=>{const p=P[i];return `<div class="pc p${i+1}" data-p="${p.id}">${av(p,i?84:110)}<div class="nm">${p.nombre}</div><div class="pt d">${p.pts} pts</div><div class="base d">${i+1}</div></div>`}).join(''):'<p class="upd" style="grid-column:1/-1;margin:0">El podio aparecerá cuando haya resultados.</p>';
$('#upd').textContent=D.actualizado?'Última actualización: '+fd(D.actualizado):'Aún sin actualizaciones';
/* Clasificación */
$('#tb').innerHTML=P.length?P.map(p=>`<tr class="row t${p.pos}"><td class="d">${p.pos}</td><td><div class="who" data-p="${p.id}" tabindex="0" role="button">${av(p,40)}<span>${p.nombre}</span></div></td><td class="h">${p.me}</td><td class="h">${p.rc}</td><td class="h">${p.f}</td><td><div class="ef"><i><u style="width:${p.ef}%"></u></i>${f1(p.ef)}%</div></td><td class="d">${p.pts}</td></tr>`).join(''):'<tr><td colspan="7" style="text-align:center;font-size:15px;width:auto;border-radius:12px;color:var(--mut);padding:22px">Aún no hay participantes. La clasificación aparecerá cuando empiece la competición.</td></tr>';
/* Perfil */
function perfil(id){const p=by(id);$('#mod').innerHTML=`<button class="x" aria-label="Cerrar" onclick="cerrar()">×</button>${av(p,110)}<h3 class="d">${p.nombre}</h3><div class="pos">Posición actual: ${p.pos}.º · Con nosotros desde el ${fd(p.ingreso)}</div>
<div class="kv"><div><b class="d" style="color:var(--gold)">${p.pts}</b><span>Puntos totales</span></div><div><b class="d">${p.pj}</b><span>Pronósticos realizados</span></div><div><b class="d">${p.me}</b><span>Marcadores exactos</span></div><div><b class="d">${p.rc}</b><span>Resultados correctos</span></div><div><b class="d">${p.f}</b><span>Pronósticos fallados</span></div><div><b class="d">${f1(p.ef)}%</b><span>Efectividad</span></div></div>
<div class="bar"><i style="width:${p.me/p.pj*100}%;background:var(--gold)"></i><i style="width:${p.rc/p.pj*100}%;background:#4aa3ff"></i><i style="width:${p.f/p.pj*100}%;background:#c0453d"></i></div>
<div class="leg"><span>■ <b style="color:var(--gold)">Exactos</b></span><span>■ <b style="color:#4aa3ff">Correctos</b></span><span>■ <b style="color:#c0453d">Fallados</b></span></div>`;$('#ov').classList.add('on');$('.x').focus()}
function cerrar(){$('#ov').classList.remove('on')}
$('#ov').onclick=e=>{if(e.target.id==='ov')cerrar()};addEventListener('keydown',e=>{if(e.key==='Escape')cerrar();if(e.key==='Enter'&&e.target.dataset?.p!==undefined&&e.target.classList.contains('who'))perfil(e.target.dataset.p)});
document.addEventListener('click',e=>{const t=e.target.closest('[data-p]');if(t&&t.dataset.p&&by(t.dataset.p))perfil(t.dataset.p)});
/* Navegación */
function go(s){document.querySelectorAll('section').forEach(x=>x.classList.toggle('on',x.id===s));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));scrollTo(0,0)}
$('#nav').onclick=e=>{if(e.target.dataset.s)go(e.target.dataset.s)};
$('#tabs').onclick=e=>{const t=e.target.dataset.t;if(!t)return;document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b===e.target));document.querySelectorAll('.tp').forEach(x=>x.classList.toggle('on',x.id===t))};
/* Campeones */
const pp=(id,t)=>by(id)||{id:'',nombre:(t&&t.nombreCampeon)||'—',c:['#d4af37','#7a5b0a']};
const cont={};D.temporadas.forEach(t=>{if(t.campeon){cont[t.campeon]=cont[t.campeon]||{n:0,t};cont[t.campeon].n++}});
$('#camp').innerHTML=D.temporadas.length?`<div class="grid">${D.temporadas.slice().reverse().map(t=>{const p=pp(t.campeon,t);return `<div class="cd champ" ${p.id?`data-p="${p.id}"`:''}><small>Temporada ${t.n}</small>${av(p,96)}<div class="tr">🏆</div><b class="d" style="font-size:26px">${p.nombre}</b><div style="color:var(--gold)">${t.pts} puntos</div></div>`}).join('')}</div><h2 class="d" style="font-size:34px;margin-top:34px">Palmarés histórico</h2><div class="pal">${Object.entries(cont).sort((a,b)=>b[1].n-a[1].n).map(([id,o])=>{const p=pp(id,o.t);return `<div class="cd">${av(p,48)}<div><b>${p.nombre}</b><div style="color:var(--gold)">${'🏆'.repeat(o.n)} ${o.n} título${o.n>1?'s':''}</div></div></div>`}).join('')}</div>`:'<div class="cd" style="color:var(--mut)">Aún no hay campeones. El primero se coronará al terminar la temporada.</div>';
/* Récords: solo con datos disponibles */
const mejor=f=>{const r=P.slice().sort((a,b)=>f(b)-f(a))[0];return r&&f(r)>0?r:null};
const bt=D.temporadas.slice().sort((a,b)=>b.pts-a.pts)[0];
const R=[["Mayor puntuación en una jornada",mejor(p=>p.L.mj),p=>p.L.mj+" pts"],["Mayor cantidad de marcadores exactos",mejor(p=>p.L.me),p=>p.L.me+" exactos"],["Mayor efectividad",mejor(p=>p.L.ef),p=>f1(p.L.ef)+"%"],["Mayor remontada",mejor(p=>p.L.sub),p=>"+"+p.L.sub+" posiciones"],["Más puntos en una temporada finalizada",bt&&bt.pts>0?pp(bt.campeon,bt):null,()=>bt.pts+" pts"],["Más campeonatos",mejor(p=>p.tit),p=>p.tit+" títulos"]];
$('#rec').innerHTML=`<div class="grid">${R.map(([k,p,v])=>`<div class="cd rec"><div class="k">${k}</div>${p?`<div class="v d">${v(p)}</div><div class="w" ${p.id?`data-p="${p.id}" style="cursor:pointer"`:''}>${av(p,34)}${p.nombre}</div>`:`<div class="nod">Sin datos suficientes todavía.</div>`}</div>`).join('')}</div>`;
/* Logros */
const LG=[["bronce","Bronce",[["Primer disparo","Primer marcador exacto",p=>p.me>=C.logros.primerDisparo,"◎"],["Centenario","Alcanzar "+C.logros.centenario+" puntos",p=>p.total>=C.logros.centenario,"💯"],["En llamas","Conseguir "+C.logros.enLlamas+" puntos en una jornada",p=>p.mj>=C.logros.enLlamas,"🔥"]]],
["plata","Plata",[["Francotirador","Conseguir "+C.logros.francotirador+" marcadores exactos",p=>p.me>=C.logros.francotirador,"✦"],["Élite","Alcanzar el Top "+C.logros.elite,p=>p.mp<=C.logros.elite,"★"],["Remontada","Subir "+C.logros.remontada+" posiciones en una jornada",p=>p.sub>=C.logros.remontada,"↑"]]],
["oro","Oro",[["Imparable","Conseguir "+C.logros.imparable+" puntos en una jornada",p=>p.mj>=C.logros.imparable,"⚡"],["Monarca","Alcanzar el primer puesto",p=>p.mp<=C.logros.monarca,"♛"],["Milenario","Acumular "+C.logros.milenario.toLocaleString('es')+" puntos",p=>p.total>=C.logros.milenario,"M"]]],
["platino","Platino",[["Campeón","Ganar "+C.logros.campeon+" temporada",p=>p.tit>=C.logros.campeon,"🏆"],["Bicampeón","Ganar "+C.logros.bicampeon+" temporadas consecutivas",p=>p.streak>=C.logros.bicampeon,"II"],["Inmortal","Ganar "+C.logros.inmortal+" temporadas",p=>p.tit>=C.logros.inmortal,"∞"]]]];
$('#sel').innerHTML=P.map(p=>`<option value="${p.id}">${p.nombre}</option>`).join('');
function logros(){const p=by($('#sel').value);$('#det').style.display='none';if(!p){$('#cats').innerHTML='<div class="cd" style="color:var(--mut)">Aún no hay participantes.</div>';$('#cnt').textContent='0 de 12 logros desbloqueados';$('#pg').style.width='0';return}let n=0,t=0;
$('#cats').innerHTML=LG.map(([k,nm,l])=>`<div class="cat"><h3 class="d">${nm}</h3><div class="bd">${l.map(([a,d,f,g])=>{const u=f(p.L);t++;n+=u;return `<button class="b ${u?'':'lkd'}" data-a="${a}|${d}|${u}|${g}|${k}"><div class="coin ${u?k:'lk'}">${g}</div>${a}</button>`}).join('')}</div></div>`).join('');
$('#cnt').textContent=`${n} de ${t} logros desbloqueados`;$('#pg').style.width=n/t*100+'%'}
$('#sel').onchange=logros;logros();
$('#cats').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const [a,d,u,g,k]=b.dataset.a.split('|');document.querySelectorAll('.b').forEach(x=>x.classList.toggle('sel',x===b));const el=$('#det');el.style.display='flex';el.innerHTML=`<div class="coin ${u==='true'?k:'lk'}" style="margin:0;flex:none">${g}</div><div><b class="d" style="font-size:26px">${a}</b><div>Requisito: ${d}.</div><div style="color:${u==='true'?'var(--gold)':'var(--mut)'}">${u==='true'?'Desbloqueado':'Bloqueado'}</div></div>`}
window.cerrar=cerrar;}
