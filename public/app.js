{
const DRV={k:'f',n:'Fahrer von N.E.',p:80000,def:1,off:'Ohne Fahrer – Kunde fährt selbst.'};
const DEF=[
 {c:'Fahrzeuge',n:'Limousine',u:'h',p:100000,ex:[DRV]},
 {c:'Fahrzeuge',n:'Partybus',u:'h',p1:400000,p:100000,fa:3,fp:600000,note:'Nur für stationären Gebrauch'},
 {c:'Fahrzeuge',n:'Eventtruck',u:'h',p:250000,ex:[{...DRV,must:1}],note:'Nur in Verbindung mit Fahrer von N.E. mietbar'},
 {c:'Fahrzeuge',n:'Tourbus',u:'h',p:75000,ex:[DRV]},
 {c:'Luftfahrt',n:'Helikopter „Supervolito Styled“',u:'w',p:100000},
 {c:'Luftfahrt',n:'Helikopter „Skyhawk“',u:'w',p:125000},
 {c:'Luftfahrt',n:'Helikopter „Buckingham“',u:'w',p:125000},
 {c:'Luftfahrt',n:'Helikopter „Volatus“ 10-Sitzer, vollanimiert',u:'w',p:175000},
 {c:'Luftfahrt',n:'Privatjet „Luxor“',u:'h',p:250000,ex:[{k:'pi',n:'Pilot',p:120000,def:0,off:'Ohne Pilot.'},{k:'cr',n:'Crew',p:80000,def:0,off:'Ohne Crew.'}]},
 {c:'Feuerwerk',n:'Feuerwerk klein',u:'st',p:150000},
 {c:'Feuerwerk',n:'Feuerwerk groß',u:'min',p1:1500000,p:500000,max:5,note:'Maximal 5 Minuten'},
 {c:'Locations',n:'Spiral Hotel Rooftop',u:'ab',p:500000},
 {c:'Locations',n:'RedCycle',u:'ab',p:500000},
 {c:'Locations',n:'Narco Estate',u:'ab',p:750000},
 {c:'Werbung & Druck',n:'Visitenkarte',u:'st',p:450000,note:'Bei mehreren Visitenkarten individuelles Angebot'},
 {c:'Werbung & Druck',n:'Flyer (mit Import aufs Handy)',u:'st',p:650000},
 {c:'Werbung & Druck',n:'Flyer animiert',u:'st',p:850000},
 {c:'Werbung & Druck',n:'Werbetafel',u:'tg',p:1000000,start:7,note:'Exkl. Flyer. Wochenpreis, kürzere Buchung wird anteilig pro Tag berechnet. Bei mehreren Wochen individueller Rabatt'}];
const ARTEN=['Party','Firmenfeier','Hochzeit','Geburtstag','Konzert','Eröffnung','Werbekampagne','Transfer / Fahrt','Sonstiges'];
/* [Preis-Text, Kurz-Einheit, 1 Einheit, Auswahl-Text] */
/* altes Format (nur Datum) in Datum+Uhrzeit umwandeln */
const normDT=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v+'T00:00':(v||'');
const UN={tg:['pro Woche','Tag(e)','Tag','pro Woche (tageweise anteilig)'],h:['pro Std.','Std.','Stunde','pro Stunde'],min:['pro Minute','Min.','Minute','pro Minute'],w:['pro Wende','Wende(n)','Wende','pro Wende (z. B. Helikopter)'],
 wk:['pro Woche','Woche(n)','Woche','pro Woche'],ab:['pro Abend','Abend(e)','Abend','pro Abend'],st:['pro Stück','Stk.','Stück','pro Stück / pauschal']};
const ANZ=0.5; /* 50 % Anzahlung auf alles */
const PLAN=0.1; /* 10 % Planungspauschale auf den Auftragswert */
const pc=v=>String(Math.round(v*100)/100).replace('.',',');
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const money=v=>'$'+Math.round(v).toLocaleString('de-DE');
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const norm=x=>({p1:0,fa:0,fp:0,max:0,ex:[],note:'',c:'Sonstiges',u:'st',p:0,...x});
const fresh=()=>DEF.map((x,i)=>norm({...x,id:'d'+i}));
const items=fresh();
const CUSTCAT='Sonderleistung';
let qty=load('narco3-qty',{}), exOn=load('narco4-exon',{}), exQ=load('narco4-exq',{}), customs=load('narco4-cust',[]), gratis=load('narco8-gratis',{}), filter='Alle';
const MA=[['Timo Hoffmann','(5) 656-6349'],['Tyson Smoke','(8) 0561048'],['Natalie Berger','(6) 3698943'],['Eddy Stein','(9) 0330916'],['Chris Grimm','(9) 8193632'],['Svetlana Smirnov','(9) 1370392'],['Valentina Morreti','(9) 5931928'],['Antonia Kwiatkowska','(5) 4958777'],['Ricardo Cruz','(9) 7854234'],['Luciano Delmaro','(6) 7696941'],['Nadja Winter','(9) 2935998']];
$('bearb').insertAdjacentHTML('beforeend',MA.slice().sort((a,b)=>a[0].localeCompare(b[0],'de')).map(m=>`<option value="${esc(m[0])}">${esc(m[0])}</option>`).join(''));
const maTel=()=>(MA.find(m=>m[0]===$('bearb').value)||[])[1]||'';
const maTxt=()=>$('bearb').value?$('bearb').value+(maTel()?' · Tel. '+maTel():''):'';
const maShow=()=>{$('maTel').textContent=maTel()?'Tel. '+maTel():''};
$('bearb').addEventListener('change',maShow);
const fields=['kunde','kontakt','telefon','art','datum','ort','bearb','rabatt','express','planOpt'];
$('art').innerHTML=ARTEN.map(a=>`<option>${esc(a)}</option>`).join('');
const f0=load('narco3-form',{});
fields.forEach(k=>{if(f0[k]!=null&&$(k))$(k).value=k==='datum'?normDT(f0[k]):f0[k]});
if(+$('rabatt').value||+$('express').value||$('planOpt').value)$('disc').open=true;
maShow();
const num=id=>Math.max(0,parseFloat($(id).value)||0);
const q=it=>it.cust?it.qn:(qty[it.id]||0);
const K=(it,x)=>it.id+':'+x.k;
const exAct=(it,x)=>!!(x.must||(exOn[K(it,x)]??x.def));
const exH=(it,x)=>x.must?q(it):Math.max(0,exQ[K(it,x)]??q(it));
const exCost=(it,x)=>exAct(it,x)?x.p*exH(it,x):0;
let kd=null; /* ausgewählter Stammkunde */
const spOf=it=>kd&&!it.cust&&kd.sp&&kd.sp[it.n]>0?kd.sp[it.n]:0;
const isFix=it=>!spOf(it)&&it.fa>0&&it.fp>0&&q(it)>=it.fa;
const baseCost=it=>{const n=q(it);if(!n)return 0;if(it.cust)return n*it.p;if(it.u==='tg')return n*(spOf(it)||it.p)/7;if(spOf(it))return n*spOf(it);if(isFix(it))return it.fp;return it.p1>0?it.p1+(n-1)*it.p:n*it.p};
const regTotal=it=>baseCost(it)+(it.ex||[]).reduce((s,x)=>s+exCost(it,x),0);
const isFree=it=>!it.cust&&!!gratis[it.id];
const lineTotal=it=>isFree(it)?0:regTotal(it);
const wTxt=n=>{const w=Math.floor(n/7),d=n%7;return [w?w+(w>1?' Wochen':' Woche'):'',d?d+(d>1?' Tage':' Tag'):''].filter(Boolean).join(' + ')};
const priceTxt=it=>it.u==='tg'?`${money(spOf(it)||it.p)} pro Woche${spOf(it)?' (Sonderpreis)':''}<br><i>Tageweise buchbar: ${money((spOf(it)||it.p)/7)} pro Tag</i>`:spOf(it)?`<i>★ Sonderpreis ${money(spOf(it))} ${UN[it.u][0]}</i><br><s>${money(it.p1||it.p)}</s> regulär`:(it.p1>0?`${money(it.p1)} für die 1. ${UN[it.u][2]}, jede weitere ${money(it.p)}`:`${money(it.p)} ${UN[it.u][0]}`)+(it.fa?`<br><i>Ab ${it.fa} ${UN[it.u][1]}: Festpreis ${money(it.fp)} für den ganzen Abend</i>`:'');
const calcTxt=it=>{const n=q(it);if(it.u==='tg'){const P=spOf(it)||it.p;return n%7===0?`${n/7} × ${money(P)} pro Woche`:`${n} Tage × ${money(P/7)} (anteilig von ${money(P)} pro Woche)`}if(spOf(it))return `${n} × ${money(spOf(it))} (Sonderpreis)`;if(isFix(it))return `Festpreis ganzer Abend (ab ${it.fa} ${UN[it.u][1]})`;return it.p1>0&&n>1?`1. ${UN[it.u][2]} ${money(it.p1)} + ${n-1} × ${money(it.p)}`:it.p1>0?money(it.p1):`${n} × ${money(it.p)}`};
const qText=it=>it.u==='tg'?`${q(it)} ${q(it)===1?'Tag':'Tage'}${q(it)>=7?' ('+wTxt(q(it))+')':''}`:`${q(it)} ${UN[it.u][1]}`;
const parts=it=>{
  if(it.cust)return [{id:it.id,cust:1,free:!(it.p>0),name:it.n,qty:`${it.qn} Stk.`,calc:it.p>0?`${it.qn} × ${money(it.p)}`:'kostenlos',amt:baseCost(it),note:'Sonderleistung'}];
  const n=q(it),r=[{id:it.id,name:it.n+(isFix(it)?' (Festpreis)':''),qty:isFix(it)?'ganzer Abend':qText(it),calc:calcTxt(it),amt:baseCost(it),note:it.note}];
  it.ex.forEach(x=>{const h=exH(it,x);if(exAct(it,x)&&h>0)r.push({id:it.id,sub:1,name:`${x.n} für ${it.n}`,qty:`${h} Std.`,calc:`${h} × ${money(x.p)}`,amt:exCost(it,x),note:''})});
  if(isFree(it))r.forEach(p=>{p.calc=`kostenlos (regulär ${money(p.amt)})`;p.amt=0;p.free=1});return r};
const clampQ=(it,v)=>{v=Math.max(0,Math.floor(v)||0);return it.max?Math.min(it.max,v):v};

function renderChips(){
  const cats=['Alle',...new Set(items.map(i=>i.c)),CUSTCAT];if(!cats.includes(filter))filter='Alle';
  $('chips').innerHTML=cats.map(c=>`<button type="button" data-f="${esc(c)}" aria-pressed="${c===filter}">${esc(c)}</button>`).join('');
}
function extraHtml(it,x){
  const on=exAct(it,x),h=exH(it,x);
  return `<div class="extra" data-k="${x.k}"><div class="xh"><span>Zusatz: ${esc(x.n)}</span>${x.must?'<em>Pflicht</em>':`<label class="sw"><input type="checkbox" data-exon${on?' checked':''}> dazu</label>`}</div>
   ${on?(x.must?`<div class="xr"><span>${h} Std. × ${money(x.p)}</span><b>${money(exCost(it,x))}</b></div><div class="xs">Läuft automatisch mit der Mietdauer.</div>`
     :`<div class="step sm"><button type="button" data-dd="-1" aria-label="${esc(x.n)} weniger Stunden">−</button><output>${h} Std.</output><button type="button" data-dd="1" aria-label="${esc(x.n)} mehr Stunden">+</button></div><div class="xr"><span>${money(x.p)} pro Std.</span><b>${money(exCost(it,x))}</b></div>`)
     :`<div class="xs">${esc(x.off||'Nicht gebucht.')}</div>`}</div>`;
}
function customCard(){
  const list=customs.map(c=>`<li><span>${esc(c.n)}<small>${c.qn} × ${c.p>0?money(c.p):'kostenlos'}</small></span><b>${c.p>0?money(c.qn*c.p):'kostenlos'}</b><button type="button" class="x2" data-crm="${esc(c.id)}" aria-label="${esc(c.n)} entfernen">✕</button></li>`).join('');
  return `<div class="cat">${CUSTCAT}</div><div class="cards"><div class="card cust${customs.length?' on':''}">
    <div class="t">Sonderleistung frei eintragen</div><div class="meta">Für Spezialaufträge: Bezeichnung und Preis selbst festlegen.</div>
    <div class="cf"><label>Was wird gemacht?<input id="cN" placeholder="z. B. Sonderdeko Gold" autocomplete="off"></label>
    <label>Preis in $ (pro Stück)<input id="cP" type="number" min="0" step="1000" inputmode="numeric" placeholder="z. B. 250000 (0 = kostenlos)"></label>
    <label>Menge<input id="cQ" type="number" min="1" step="1" inputmode="numeric" value="1"></label></div>
    <button type="button" class="gold" id="cAdd">+ Sonderleistung hinzufügen</button>
    ${list?`<ul class="clist">${list}</ul>`:''}</div></div>`;
}
function renderList(){
  renderChips();
  const cats=[...new Set(items.map(i=>i.c))].filter(c=>filter==='Alle'||c===filter);
  $('list').innerHTML=cats.map(c=>`<div class="cat">${esc(c)}</div><div class="cards">`+items.filter(i=>i.c===c).map(it=>{
    const n=q(it);
    const meta=it.ex.map(x=>x.must?`+ ${x.n} ${money(x.p)}/Std. (Pflicht)`:`${x.n} optional: ${money(x.p)}/Std.`);
    if(it.max)meta.push(`max. ${it.max} ${UN[it.u][1]}`);
    const fixNote=isFix(it)?`<div class="fix">★ Festpreis aktiv – ganzer Abend</div>`:(it.fa&&n?`<div class="xs">Ab ${it.fa} ${UN[it.u][1]} gilt der Festpreis.</div>`:'');
    const act=n?`${fixNote}<div class="step"><button type="button" data-d="-1" aria-label="${esc(it.n)} weniger">−</button><output>${it.u==='tg'?n+(n===1?' Tag':' Tage'):n+' '+UN[it.u][1]}</output><button type="button" data-d="1" aria-label="${esc(it.n)} mehr">+</button></div>
      ${it.ex.map(x=>extraHtml(it,x)).join('')}
      <label class="sw gfree"><input type="checkbox" data-free${isFree(it)?' checked':''}> Gratis – kostenlos für den Kunden</label>
      <div class="amt"><span>Summe</span><span>${isFree(it)?`<s class="reg">${money(regTotal(it))}</s> kostenlos`:money(lineTotal(it))}</span></div>`
      :`<button type="button" class="gold" data-d="1">+ Hinzufügen</button>`;
    return `<div class="card${n?' on':''}" data-id="${esc(it.id)}"><div class="t">${esc(it.n)}</div><div class="pr">${priceTxt(it)}</div>${availHtml(it)}
      <div class="meta">${meta.join('<br>')}${it.note?`${meta.length?'<br>':''}<i>${esc(it.note)}</i>`:''}</div><div class="act">${act}</div></div>`}).join('')+'</div>').join('')
    +(filter==='Alle'||filter===CUSTCAT?customCard():'');
}

function calc(){
  const sel=items.filter(i=>q(i)>0).concat(customs.map(c=>({...c,cust:1})));
  const pP=$('planOpt').value==='aus'?0:(kd?kd.planung:PLAN*100), aP=kd?kd.anzahlung:ANZ*100, kP=kd?kd.rabatt:0;
  const serv=sel.reduce((s,i)=>s+lineTotal(i),0), plan=serv*pP/100, sub=serv+plan;
  const krab=sub*kP/100, rab=(sub-krab)*num('rabatt')/100, exp=(sub-krab-rab)*num('express')/100;
  const tot=sub-krab-rab+exp;
  const adv=tot*aP/100;
  return {sel,serv,plan,sub,krab,rab,exp,tot,adv,later:tot-adv,pP,aP,kP};
}
let prot=load('narco7-prot',[]);
let curNr=load('narco6-nr',''),savedHash=load('narco6-hash',''),silent=false,archListe=[];
/* Verfügbarkeit: Fahrzeuge, Luftfahrt, Locations und die Werbetafel gibt es je einmal.
   Belegung: Stunde = 60 Min., Wende = 30 Min., Abend und Tag = ganze Kalendertage ab dem Eventdatum. */
const EXKL=['Fahrzeuge','Luftfahrt','Locations'],EXKL_N=['Werbetafel'];
const isExkl=it=>EXKL.includes(it.c)||EXKL_N.includes(it.n);
const WENDE_MIN=30;
const toMin=v=>{v=normDT(v);if(!v)return null;const t=Date.parse(v+':00Z');return isNaN(t)?null:Math.round(t/60000)};
const fromMin=m=>new Date(m*60000).toISOString().slice(0,16);
function slot(it,n,startV){const st=toMin(startV);if(st==null)return null;n=Math.max(1,n||1);const day=st-st%1440;
  if(it.u==='h')return [st,st+60*n];if(it.u==='w')return [st,st+WENDE_MIN*n];if(it.u==='ab'||it.u==='tg')return [day,day+1440*n];return [st,st+60]}
/* Belegungen eines archivierten Angebots: neues Format {n,von,bis}, altes Format nur Name -> ganzer Tag */
function resOf(a,name){const out=[];(a.res||[]).forEach(r=>{if(typeof r==='string'){if(r===name){const d=toMin(a.eventdatum);if(d!=null){const day=d-d%1440;out.push([day,day+1440])}}}
  else if(r&&r.n===name&&r.von!=null&&r.bis!=null)out.push([+r.von,+r.bis])});return out}
const STAT={offen:'Offen',angenommen:'Angenommen',abgelehnt:'Abgelehnt'};
const rngTxt=([v,b])=>{const a=fromMin(v),z=fromMin(b),d1=new Date(a.slice(0,10)+'T12:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
  if(v%1440===0&&b%1440===0){const days=(b-v)/1440;return days>1?`${d1}–${new Date(fromMin(b-1440).slice(0,10)+'T12:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})} (ganztägig)`:`${d1} (ganztägig)`}
  return `${d1}, ${a.slice(11)}–${z.slice(11)} Uhr`};
const dShort=v=>{v=normDT(v);return v?new Date(v.slice(0,10)+'T12:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}):''};
function avail(it){
  const v=$('datum').value;if(!v||!isExkl(it))return null;
  const mine=slot(it,q(it),v);if(!mine)return null;
  const hits=[];
  archListe.forEach(a=>{if(a.nr===curNr||a.status==='abgelehnt')return;resOf(a,it.n).forEach(r=>{if(r[0]<mine[1]&&mine[0]<r[1])hits.push({a,r})})});
  const busy=hits.filter(h=>h.a.status==='angenommen');
  return {lvl:busy.length?'busy':hits.length?'req':'free',hits:busy.length?busy:hits,mine};
}
function availHtml(it){
  const a=avail(it);if(!a)return '';
  const who=a.hits.slice(0,3).map(h=>`${esc(rngTxt(h.r))}: ${esc(h.a.kunde||'–')} (${esc(h.a.nr)})`).join('<br>');
  if(a.lvl==='busy')return `<div class="av busy">⛔ Zur gewünschten Zeit bereits gebucht<small>${who}</small></div>`;
  if(a.lvl==='req')return `<div class="av req">⚠ Zur gewünschten Zeit schon angefragt<small>${who}</small></div>`;
  return `<div class="av free">✓ Frei: ${esc(rngTxt(a.mine))}</div>`;
}
const kuerzel=()=>($('kunde').value.trim().replace(/\s/g,'').slice(0,3)||'XXX').toUpperCase();
function nr(){return curNr||'Neues Angebot'}
const snapKey=()=>{const f={};fields.forEach(k=>f[k]=$(k).value);return JSON.stringify({f,qty,exOn,exQ,customs,prot,gratis,kd:kd?kd.id:null})};
const isDirty=()=>!!curNr&&snapKey()!==savedHash;
function setSaved(n){curNr=n;savedHash=n?snapKey():'';save('narco6-nr',curNr);save('narco6-hash',savedHash);renderQuote()}

function renderQuote(){
  const r=calc();
  $('qnr').textContent='Kostenvoranschlag · '+nr();
  const cf=r.sel.filter(i=>!i.cust).map(i=>({i,a:avail(i)})).filter(x=>x.a&&x.a.lvl!=='free');
  $('avWarn').hidden=!cf.length;$('avWarn').innerHTML=cf.map(x=>`${x.a.lvl==='busy'?'⛔':'⚠'} <b>${esc(x.i.n)}</b> ist ${esc(rngTxt(x.a.mine))} ${x.a.lvl==='busy'?'bereits gebucht':'schon angefragt'}: ${x.a.hits.slice(0,2).map(h=>esc((h.a.kunde||h.a.nr)+' ('+rngTxt(h.r)+')')).join(', ')}`).join('<br>');
  const dirty=isDirty();const qs=$('qstate');qs.className='qstate'+(curNr&&!dirty?' ok':'');qs.textContent=!curNr?'Nummer wird beim Speichern oder PDF vergeben':dirty?'Geändert – wird beim nächsten Speichern/PDF aktualisiert':'Im Archiv gespeichert ✓';
  $('total').textContent=$('barTot').textContent=money(r.tot);
  $('lines').innerHTML=r.sel.length?r.sel.flatMap(parts).map(p=>`<li><span>${esc(p.name)}<small>${esc(p.qty)}</small></span><b>${p.free?'kostenlos':money(p.amt)}</b>${p.sub?'<span></span>':`<button type="button" class="x" ${p.cust?'data-crm':'data-rm'}="${esc(p.id)}" aria-label="${esc(p.name)} entfernen">✕</button>`}</li>`).join('')
    :'<li class="empty">Noch leer. Wähle links bei Schritt 2 eine Leistung aus.</li>';
  const s=[['Leistungen',money(r.serv)],...(r.plan?[[`Planungspauschale ${pc(r.pP)} %`,'+ '+money(r.plan)],['Zwischensumme',money(r.sub)]]:[['Planungspauschale','entfällt']])];
  if(r.krab)s.push([`Stammkundenrabatt ${pc(r.kP)} %`,'− '+money(r.krab)]);
  if(r.rab)s.push([`Rabatt ${num('rabatt')} %`,'− '+money(r.rab)]);
  if(r.exp)s.push([`Express-Zuschlag ${num('express')} %`,'+ '+money(r.exp)]);
  $('sum').innerHTML=r.sel.length?s.map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')+`<div class="tot"><span>Gesamt</span><b>${money(r.tot)}</b></div>`+
   `<div><span>Anzahlung ${pc(r.aP)} % (vorab)</span><b>${money(r.adv)}</b></div><div><span>Restbetrag</span><b>${money(r.later)}</b></div>`:'';
  const miss=[];if(!r.sel.length)miss.push('mindestens eine Leistung');if(!$('kunde').value.trim())miss.push('den Kundennamen');
  $('miss').hidden=!miss.length;$('miss').textContent=miss.length?'Für das PDF fehlt noch: '+miss.join(' und ')+'.':'';
}
function persist(){save('narco3-qty',qty);save('narco4-exon',exOn);save('narco4-exq',exQ);save('narco4-cust',customs);save('narco7-prot',prot);save('narco8-gratis',gratis);const f={};fields.forEach(k=>f[k]=$(k).value);save('narco3-form',f)}
function update(){renderList();renderQuote();persist()}
const dropEx=it=>it.ex.forEach(x=>{delete exQ[K(it,x)];delete exOn[K(it,x)]});
function removeCustom(id){customs=customs.filter(c=>c.id!==id);update()}

$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){filter=b.dataset.f;renderList()}});
$('list').addEventListener('click',e=>{
  if(e.target.closest('#cAdd')){
    const n=$('cN').value.trim(),pr=parseFloat($('cP').value),qn=Math.max(1,Math.floor(parseFloat($('cQ').value)||1));
    if(!n){toast('Bitte eintragen, was gemacht wird');$('cN').focus();return}
    if($('cP').value.trim()===''||!(pr>=0)){toast('Bitte einen Preis eintragen (0 = kostenlos)');$('cP').focus();return}
    customs.push({id:'c'+Date.now(),n,p:pr,qn});update();toast(`„${n}“ hinzugefügt ✓`);return}
  const cr=e.target.closest('[data-crm]');if(cr){removeCustom(cr.dataset.crm);return}
  const card=e.target.closest('[data-id]');if(!card)return;const it=items.find(i=>i.id===card.dataset.id);
  const bd=e.target.closest('[data-dd]');if(bd){const x=it.ex.find(y=>y.k===bd.closest('[data-k]').dataset.k);exQ[K(it,x)]=Math.max(0,exH(it,x)+ +bd.dataset.dd);update();return}
  const b=e.target.closest('[data-d]');if(!b)return;const d=+b.dataset.d;
  if(it.max&&q(it)+d>it.max){toast(`Maximal ${it.max} ${UN[it.u][1]} möglich`);return}
  const old=q(it);qty[it.id]=clampQ(it,(!old&&d>0&&it.start)?it.start:q(it)+d);
  it.ex.forEach(x=>{if(exQ[K(it,x)]==null||exQ[K(it,x)]===old)delete exQ[K(it,x)]});
  if(!qty[it.id]){delete qty[it.id];(dropEx(it),delete gratis[it.id])}update();
  if(d>0&&q(it)===1)toast(`${it.n} hinzugefügt ✓`);
});
$('list').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.cf')){e.preventDefault();$('cAdd').click()}});
$('list').addEventListener('change',e=>{
  if(e.target.hasAttribute('data-free')){const id=e.target.closest('[data-id]').dataset.id;if(e.target.checked)gratis[id]=1;else delete gratis[id];update();if(e.target.checked)toast('Als kostenlos markiert');return}
  if(!e.target.hasAttribute('data-exon'))return;const it=items.find(i=>i.id===e.target.closest('[data-id]').dataset.id);
  const x=it.ex.find(y=>y.k===e.target.closest('[data-k]').dataset.k);exOn[K(it,x)]=e.target.checked;update();
});
$('lines').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){const it=items.find(i=>i.id===b.dataset.rm);delete qty[it.id];(dropEx(it),delete gratis[it.id]);update();return}
  const c=e.target.closest('[data-crm]');if(c)removeCustom(c.dataset.crm)});
fields.forEach(k=>$(k).addEventListener('input',()=>{if(k==='datum')renderList();renderQuote();persist()}));
$('clear').onclick=()=>{
  if($('clear').dataset.sure!=='1'){$('clear').dataset.sure='1';$('clear').textContent='Wirklich alles leeren? Nochmal tippen';setTimeout(()=>{$('clear').dataset.sure='';$('clear').textContent='Neues Angebot beginnen'},3500);return}
  setSaved('');qty={};exOn={};exQ={};customs=[];gratis={};prot=[];$('pEd').innerHTML='';kd=null;save('narco5-kd','');kRenderSel();['kunde','kontakt','telefon','datum','ort'].forEach(k=>$(k).value='');$('rabatt').value=0;$('express').value=0;$('planOpt').value='';
  $('clear').dataset.sure='';$('clear').textContent='Neues Angebot beginnen';update();pRender();toast('Neues Angebot – alles geleert');window.scrollTo({top:0,behavior:'smooth'})};
$('toQuote').onclick=()=>$('quote').scrollIntoView({behavior:'smooth'});
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2000)}
const dtTxt=v=>{v=normDT(v);if(!v)return '-';const [d,t]=v.split('T');return new Date(d+'T12:00').toLocaleDateString('de-DE')+(t&&t!=='00:00'?', '+t+' Uhr':'')};
const dateTxt=()=>dtTxt($('datum').value);


/* ---------- Stammkunden ---------- */
/* Gemeinsamer Speicher: /api/kunden auf Cloudflare. Ist er nicht erreichbar, wird nur auf diesem Gerät gespeichert. */
let KUNDEN_API=/^https?:$/.test(location.protocol)&&!/(^|\.)claude|usercontent|github\.io$|^127\.|^localhost$/.test(location.hostname)?'/api/kunden':'';
let kunden=[],kLoaded=false;
const kNorm=k=>({id:String(k.id||''),name:String(k.name||'').trim(),kontakt:String(k.kontakt||''),telefon:String(k.telefon||''),rabatt:Math.max(0,+k.rabatt||0),
  planung:(k.planung===''||k.planung==null||isNaN(+k.planung))?10:Math.max(0,+k.planung),anzahlung:(k.anzahlung===''||k.anzahlung==null||isNaN(+k.anzahlung))?50:Math.max(0,Math.min(100,+k.anzahlung)),
  sp:(k.sp&&typeof k.sp==='object')?k.sp:{},notiz:String(k.notiz||'')});
const kSort=()=>kunden.sort((a,b)=>a.name.localeCompare(b.name,'de'));
function kSetInfo(t){$('kInfo').textContent=t}
async function kLoad(){
  if(!KUNDEN_API){kunden=(load('narco5-kunden',[])||[]).map(kNorm);kLoaded=true;kSort();kSetInfo(kunden.length+' Kunden · nur auf diesem Gerät gespeichert');kRestore();return}
  kSetInfo('Kundenliste wird geladen …');
  const to=setTimeout(()=>{if(!kLoaded)kSetInfo('Kundenliste lädt nicht – Internet prüfen.')},10000);
  try{const r=await fetch(KUNDEN_API,{cache:'no-store'});const d=await r.json();if(!r.ok||!Array.isArray(d))throw 0;kunden=(Array.isArray(d)?d:[]).map(kNorm).filter(k=>k.id&&k.name);kLoaded=true;kSort();
    kSetInfo(kunden.length+' Stammkunden');kRestore()}
  catch(e){clearTimeout(to);KUNDEN_API='';return kLoad()}finally{clearTimeout(to)}
}
async function kSave(k,del){
  if(!KUNDEN_API){if(del)kunden=kunden.filter(x=>x.id!==k.id);else{const i=kunden.findIndex(x=>x.id===k.id);if(i>=0)kunden[i]=k;else kunden.push(k)}
    kSort();save('narco5-kunden',kunden);kSetInfo(kunden.length+' Kunden · nur auf diesem Gerät gespeichert');return true}
  try{const r=await fetch(KUNDEN_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(del?{action:'delete',id:k.id}:{action:'save',...k})});
    const d=await r.json();if(!Array.isArray(d))throw 0;kunden=d.map(kNorm).filter(x=>x.id&&x.name);kSort();kSetInfo(kunden.length+' Stammkunden');return true}
  catch(e){toast('Speichern fehlgeschlagen – bitte nochmal versuchen');return false}
}
function kCond(k){const c=[];if(k.rabatt)c.push(pc(k.rabatt)+' % Rabatt');if(k.planung!==10)c.push('Planung '+pc(k.planung)+' %');if(k.anzahlung!==50)c.push('Anzahlung '+pc(k.anzahlung)+' %');
  const n=Object.keys(k.sp).filter(x=>k.sp[x]>0).length;if(n)c.push(n+' Sonderpreis'+(n>1?'e':''));return c.length?c.join(' · '):'Standardkonditionen'}
function kRenderList(){
  const t=$('kSearch').value.trim().toLowerCase();
  const m=kunden.filter(k=>!t||k.name.toLowerCase().includes(t)||k.kontakt.toLowerCase().includes(t)||k.telefon.includes(t)).slice(0,30);
  $('kList').innerHTML=!kLoaded?'<li class="none">Wird geladen …</li>':m.length?m.map(k=>`<li role="option"><button type="button" data-kid="${esc(k.id)}">${esc(k.name)}<small>${esc(k.kontakt?k.kontakt+' · ':'')}${esc(k.telefon?k.telefon+' · ':'')}${esc(kCond(k))}</small></button></li>`).join(''):`<li class="none">${kunden.length?'Kein Kunde gefunden.':'Noch keine Stammkunden angelegt.'}</li>`;
  $('kList').hidden=false;$('kSearch').setAttribute('aria-expanded','true');
}
function kHide(){$('kList').hidden=true;$('kSearch').setAttribute('aria-expanded','false')}
function kRenderSel(){
  const b=$('kSel');if(!kd){b.hidden=true;b.innerHTML='';return}
  const sp=Object.keys(kd.sp).filter(x=>kd.sp[x]>0).map(x=>`${esc(x)}: ${money(kd.sp[x])}`).join(', ');
  b.hidden=false;b.innerHTML=`<div class="kn">★ ${esc(kd.name)}</div><div class="kc">${esc(kCond(kd))}${sp?'<br>Sonderpreise: '+sp:''}${kd.notiz?'<br><i>'+esc(kd.notiz)+'</i>':''}</div>
   <div class="kb"><button type="button" data-kedit>Konditionen bearbeiten</button><button type="button" data-kclear>Kunde abwählen</button></div>`;
}
function kSelect(k){kd=k;save('narco5-kd',k?k.id:'');if(k){$('kunde').value=k.name;$('kontakt').value=k.kontakt||'';$('telefon').value=k.telefon||''}
  $('kSearch').value='';kHide();kRenderSel();update();if(k)toast(`${k.name} ausgewählt ✓`)}
function kRestore(){const id=load('narco5-kd','');if(id&&!kd){const k=kunden.find(x=>x.id===id);if(k){kd=k;kRenderSel();update()}}
  else if(kd){const k=kunden.find(x=>x.id===kd.id);kd=k||null;kRenderSel();update()}}
$('kSearch').addEventListener('input',kRenderList);
$('kSearch').addEventListener('focus',kRenderList);
$('kSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const b=$('kList').querySelector('[data-kid]');if(b)b.click()}if(e.key==='Escape')kHide()});
document.addEventListener('click',e=>{if(!e.target.closest('.kd'))kHide()});
$('kList').addEventListener('click',e=>{const b=e.target.closest('[data-kid]');if(b)kSelect(kunden.find(k=>k.id===b.dataset.kid))});
$('kSel').addEventListener('click',e=>{if(e.target.closest('[data-kclear]')){kSelect(null);toast('Kunde abgewählt')}if(e.target.closest('[data-kedit]'))kForm(kd)});
$('kNew').onclick=()=>kForm(null);
const kOv=$('kOv'),kDlg=$('kDlg');
function kClose(){kOv.classList.remove('open');document.body.style.overflow=''}
kOv.addEventListener('click',e=>{if(e.target===kOv)kClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&kOv.classList.contains('open'))kClose()});
function spRow(n,v){return `<div class="sprow"><label>Leistung<select data-spn>${items.map(i=>`<option${i.n===n?' selected':''}>${esc(i.n)}</option>`).join('')}</select></label>
  <label>Preis in $<input data-spv type="number" min="0" step="1000" inputmode="numeric" value="${v||''}" placeholder="z. B. 80000"></label><button type="button" data-sprm aria-label="Sonderpreis entfernen">✕</button></div>`}
function kForm(k){
  const isNew=!k;k=k||kNorm({});
  kDlg.innerHTML=`<h3 id="kT">${isNew?'Neuen Kunden anlegen':'Kunde bearbeiten'}</h3>
   <p class="sub">${KUNDEN_API?'Der Kunde ist danach für alle sichtbar.':'Achtung: Der Kunde wird nur auf diesem Gerät gespeichert.'}</p>
   <form class="kform" id="kF" novalidate>
    <label>Kunde / Firma *<input name="name" value="${esc(k.name)}" placeholder="z. B. Vanilla Unicorn" autocomplete="off"></label>
    <label>Ansprechpartner<input name="kontakt" value="${esc(k.kontakt)}" placeholder="Name im RP" autocomplete="off"></label>
    <label>Telefonnr. Ansprechpartner<input name="telefon" type="tel" value="${esc(k.telefon)}" placeholder="z. B. (5) 123-4567" autocomplete="off"></label>
    <div class="grid2">
     <label>Rabatt in %<input name="rabatt" type="number" min="0" max="100" inputmode="decimal" value="${k.rabatt||''}" placeholder="0"><div class="hint">Gilt auf den ganzen Auftrag.</div></label>
     <label>Planungspauschale in %<input name="planung" type="number" min="0" max="100" inputmode="decimal" value="${k.planung}"><div class="hint">Standard: 10</div></label>
     <label>Anzahlung in %<input name="anzahlung" type="number" min="0" max="100" inputmode="decimal" value="${k.anzahlung}"><div class="hint">Standard: 50</div></label>
    </div>
    <div><b>Sonderpreise (optional)</b><div class="hint">Fester Preis pro Einheit für einzelne Leistungen, statt des normalen Preises.</div>
     <div id="spBox">${Object.keys(k.sp).filter(x=>k.sp[x]>0).map(x=>spRow(x,k.sp[x])).join('')}</div>
     <button type="button" id="spAdd" style="margin-top:8px">+ Sonderpreis hinzufügen</button></div>
    <label>Notiz<input name="notiz" value="${esc(k.notiz)}" placeholder="z. B. zahlt immer pünktlich" autocomplete="off"></label>
    <p class="err" id="kErr" hidden></p>
    <div class="dbtns">${isNew?'':'<button type="button" class="link left" data-kdel>Kunde löschen</button>'}<button type="button" data-kcancel>Abbrechen</button><button type="submit" class="gold" id="kSave">Speichern</button></div>
   </form>`;
  kOv.classList.add('open');document.body.style.overflow='hidden';kOv.scrollTop=0;
  const f=$('kF');if(isNew)f.name.focus();
  $('spAdd').onclick=()=>{$('spBox').insertAdjacentHTML('beforeend',spRow(items[0].n,''));$('spBox').lastElementChild.querySelector('select').focus()};
  f.addEventListener('click',async e=>{
    if(e.target.closest('[data-sprm]')){e.target.closest('.sprow').remove();return}
    if(e.target.closest('[data-kcancel]')){kClose();return}
    const d=e.target.closest('[data-kdel]');if(d){if(d.dataset.sure!=='1'){d.dataset.sure='1';d.textContent='Wirklich löschen? Nochmal tippen';return}
      if(await kSave(k,true)){if(kd&&kd.id===k.id)kSelect(null);kClose();toast('Kunde gelöscht')}}
  });
  f.onsubmit=async e=>{e.preventDefault();
    const name=f.name.value.trim();if(!name){$('kErr').hidden=false;$('kErr').textContent='Bitte einen Namen eintragen.';f.name.focus();return}
    if(kunden.some(x=>x.id!==k.id&&x.name.toLowerCase()===name.toLowerCase())){$('kErr').hidden=false;$('kErr').textContent='Diesen Kunden gibt es schon. Bitte in der Suche auswählen.';return}
    const sp={};f.querySelectorAll('.sprow').forEach(r=>{const v=parseFloat(r.querySelector('[data-spv]').value);if(v>0)sp[r.querySelector('[data-spn]').value]=v});
    const nk=kNorm({id:k.id||('k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),name,kontakt:f.kontakt.value.trim(),telefon:f.telefon.value.trim(),rabatt:f.rabatt.value,planung:f.planung.value,anzahlung:f.anzahlung.value,sp,notiz:f.notiz.value.trim()});
    const b=$('kSave');b.disabled=true;b.textContent='Speichert …';
    if(await kSave(nk,false)){kClose();kSelect(kunden.find(x=>x.id===nk.id)||nk);toast(isNew?`${name} angelegt ✓`:'Gespeichert ✓')}
    else{b.disabled=false;b.textContent='Speichern'}
  };
}
kLoad();


/* ---------- Angebotsarchiv ---------- */
let ARCH_API=/^https?:$/.test(location.protocol)&&!/(^|\.)claude|usercontent|github\.io$|^127\.|^localhost$/.test(location.hostname)?'/api/angebote':'';
const today=()=>{const n=new Date();return ''+n.getFullYear()+String(n.getMonth()+1).padStart(2,'0')+String(n.getDate()).padStart(2,'0')};
function snapshot(){const f={};fields.forEach(k=>f[k]=$(k).value);return {f,qty,exOn,exQ,customs,prot,gratis,kd}}
function restore(st){
  silent=true;try{
    fields.forEach(k=>{if(!$(k))return;const v=st.f?st.f[k]:null;if(v!=null)$(k).value=k==='datum'?normDT(v):v;else if(k==='planOpt')$(k).value=''});maShow();
    qty=st.qty||{};exOn=st.exOn||{};exQ=st.exQ||{};customs=st.customs||[];gratis=st.gratis||{};prot=Array.isArray(st.prot)?st.prot:[];
    kd=st.kd?(kunden.find(x=>x.id===st.kd.id)||kNorm(st.kd)):null;save('narco5-kd',kd?kd.id:'');kRenderSel();
    $('disc').open=!!(+$('rabatt').value||+$('express').value||$('planOpt').value);update();if(typeof pRender==='function')pRender();
  }finally{silent=false}
}
async function archReq(body){
  if(ARCH_API){try{const r=await fetch(ARCH_API,body?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}:{cache:'no-store'});
      const d=await r.json();if(!r.ok)throw d;return d}catch(e){if(e&&e.fehler)throw e;ARCH_API=''}}
  /* nur auf diesem Gerät */
  let liste=load('narco6-arch',[]);
  if(!body)return liste;
  if(body.action==='delete'){liste=liste.filter(x=>x.nr!==body.nr);save('narco6-arch',liste);return {ok:true,liste}}
  if(body.action==='status'){const e=liste.find(x=>x.nr===body.nr);if(e)e.status=body.status;save('narco6-arch',liste);return {ok:true,liste}}
  let nr=body.nr;if(!nr||!liste.some(x=>x.nr===nr)){const k='narco6-ctr-'+today(),n=(+load(k,0)||0)+1;save(k,n);nr=`KV-${today()}-${String(n).padStart(2,'0')}-${body.kuerzel}`}
  const alt=liste.find(x=>x.nr===nr),jetzt=new Date().toISOString();
  const e={nr,kunde:body.kunde,mitarbeiter:body.mitarbeiter,anlass:body.anlass,eventdatum:body.eventdatum,summe:body.summe,pn:body.pn||0,status:alt&&alt.status?alt.status:'offen',res:body.res||[],erstellt:alt?alt.erstellt:jetzt,geaendert:jetzt,state:body.state};
  liste=[e,...liste.filter(x=>x.nr!==nr)];save('narco6-arch',liste);return {ok:true,nr,liste};
}
async function saveAngebot(){
  const r=calc();
  if(!r.sel.length){toast('Bitte zuerst bei Schritt 2 eine Leistung hinzufügen');return false}
  if(!$('kunde').value.trim()){toast('Bitte bei Schritt 1 den Kundennamen eintragen');$('kunde').focus();return false}
  if(curNr&&!isDirty())return true;
  try{const d=await archReq({action:'save',nr:curNr,kuerzel:kuerzel(),kunde:$('kunde').value.trim(),mitarbeiter:$('bearb').value,anlass:$('art').value,eventdatum:$('datum').value,summe:Math.round(r.tot),pn:prot.length,res:items.filter(i=>q(i)>0&&isExkl(i)).map(i=>{const sl=slot(i,q(i),$('datum').value);return sl?{n:i.n,von:sl[0],bis:sl[1]}:null}).filter(Boolean),state:snapshot()});
    if(Array.isArray(d.liste))archListe=d.liste.map(({state,...x})=>x);setSaved(d.nr);renderList();return true}
  catch(e){toast('Speichern im Archiv fehlgeschlagen – bitte nochmal versuchen');return false}
}
$('saveA').onclick=async()=>{const neu=!curNr;if(await saveAngebot())toast(neu?`Gespeichert als ${curNr} ✓`:'Im Archiv aktualisiert ✓')};
const aOv=$('aOv'),aDlg=$('aDlg');
function aClose(){aOv.classList.remove('open');document.body.style.overflow=''}
aOv.addEventListener('click',e=>{if(e.target===aOv)aClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&aOv.classList.contains('open'))aClose()});
const dDE=iso=>{try{return new Date(iso).toLocaleDateString('de-DE')}catch(e){return ''}};
function aRender(){
  const t=($('aSearch')?.value||'').trim().toLowerCase();
  const m=archListe.filter(a=>!t||[a.nr,a.kunde,a.mitarbeiter,a.anlass].join(' ').toLowerCase().includes(t));
  $('aList').innerHTML=m.length?m.map(a=>`<li class="${a.nr===curNr?'cur':''}"><div><div class="an">${esc(a.nr)}<span class="badge ${esc(a.status||'offen')}">${esc(STAT[a.status]||'Offen')}</span></div><small>${esc(a.kunde||'–')} · ${esc(a.anlass||'')}${a.eventdatum?' am '+esc(dtTxt(a.eventdatum)):''}</small><small>erstellt ${esc(dDE(a.erstellt))}${a.mitarbeiter?' von '+esc(a.mitarbeiter):''}${a.geaendert&&a.geaendert!==a.erstellt?' · geändert '+esc(dDE(a.geaendert)):''}${a.pn?' · 📝 '+a.pn+(a.pn>1?' Notizen':' Notiz'):''}</small></div>
    <div class="as">${money(+a.summe||0)}</div><div class="ab"><button type="button" class="gold" data-aopen="${esc(a.nr)}">Öffnen</button><button type="button" data-acopy="${esc(a.nr)}">Als neues Angebot kopieren</button><select class="stsel" data-astat="${esc(a.nr)}" aria-label="Status ${esc(a.nr)}">${Object.entries(STAT).map(([k,v])=>`<option value="${k}"${(a.status||'offen')===k?' selected':''}>${v}</option>`).join('')}</select><button type="button" data-adel="${esc(a.nr)}">Löschen</button></div></li>`).join('')
    :`<li class="none">${archListe.length?'Kein Angebot gefunden.':'Noch keine Angebote gespeichert. Angebote landen hier automatisch, sobald ein PDF erstellt oder „Im Archiv speichern“ getippt wird.'}</li>`;
}
async function aOpen(){
  aDlg.innerHTML=`<h3 id="aT">Angebotsarchiv</h3><p class="sub" id="aInfo">Wird geladen …</p>
   <label>Suchen<input id="aSearch" placeholder="Kunde, Nummer oder Mitarbeiter …" autocomplete="off"></label>
   <ul class="alist" id="aList"></ul><div class="dbtns"><button type="button" class="gold" data-aclose>Schließen</button></div>`;
  aOv.classList.add('open');document.body.style.overflow='hidden';$('aSearch').addEventListener('input',aRender);
  try{archListe=await archReq(null);if(!Array.isArray(archListe))archListe=[]}catch(e){archListe=[]}
  $('aInfo').textContent=archListe.length+' Angebote'+(ARCH_API?'':' · nur auf diesem Gerät gespeichert');aRender();$('aSearch').focus();
}
$('archOpen').onclick=aOpen;
aDlg.addEventListener('change',async e=>{const sel=e.target.closest('[data-astat]');if(!sel)return;
  try{const d=await archReq({action:'status',nr:sel.dataset.astat,status:sel.value});if(d.liste)archListe=d.liste.map(({state,...x})=>x);aRender();update();toast('Status geändert ✓')}catch(err){toast('Status konnte nicht geändert werden')}});
async function archRefresh(){try{const l=await archReq(null);if(Array.isArray(l)){archListe=l.map(({state,...x})=>x);renderList();renderQuote()}}catch(e){}}
archRefresh();setInterval(()=>{if(!document.hidden&&!aOv.classList.contains('open'))archRefresh()},60000);
aDlg.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-aclose')){aClose();return}
  const nrx=b.dataset.aopen||b.dataset.acopy||b.dataset.adel;if(!nrx)return;
  if(b.dataset.adel){
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Wirklich löschen? Nochmal tippen';return}
    try{const d=await archReq({action:'delete',nr:nrx});archListe=d.liste||archListe.filter(x=>x.nr!==nrx);
      if(curNr===nrx)setSaved('');update();
      $('aInfo').textContent=archListe.length+' Angebote'+(ARCH_API?'':' · nur auf diesem Gerät gespeichert');aRender();toast(`${nrx} gelöscht`)}
    catch(err){toast('Löschen fehlgeschlagen')}
    return}
  let a=archListe.find(x=>x.nr===nrx);
  if(a&&!a.state){if(ARCH_API){try{const r=await fetch(ARCH_API+'?nr='+encodeURIComponent(nrx),{cache:'no-store'});a=await r.json()}catch(err){a=null}}else a=load('narco6-arch',[]).find(x=>x.nr===nrx)}
  if(!a||!a.state){toast('Angebot konnte nicht geladen werden');return}
  restore(a.state);
  if(b.dataset.aopen){setSaved(nrx);toast(`${nrx} geöffnet`)}else{setSaved('');toast('Kopie erstellt – bekommt beim Speichern eine neue Nummer')}
  aClose();window.scrollTo({top:0,behavior:'smooth'});
});

/* ---------- Notizen & Gesprächsprotokoll ---------- */
/* Formatierter Text wird auf wenige erlaubte Elemente bereinigt (auch beim Anzeigen, weil Archivdaten geteilt sind). */
const RT_OK={B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s',MARK:'mark',UL:'ul',OL:'ul',LI:'li',BR:'br'};
function rtClean(html){
  const box=new DOMParser().parseFromString('<body>'+String(html||'')+'</body>','text/html').body;
  const walk=n=>{let out='';n.childNodes.forEach(c=>{
    if(c.nodeType===3){out+=esc(c.nodeValue);return}
    if(c.nodeType!==1)return;
    if(/^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|EMBED|NOSCRIPT|SVG|MATH|HEAD|TITLE)$/i.test(c.tagName))return;
    const tag=c.tagName,st=(c.getAttribute('style')||'').toLowerCase(),col=c.getAttribute('color')||'';
    let inner=walk(c);
    if(/font-weight:\s*(bold|[6-9]00)/.test(st))inner='<b>'+inner+'</b>';
    if(/font-style:\s*italic/.test(st))inner='<i>'+inner+'</i>';
    if(/underline/.test(st))inner='<u>'+inner+'</u>';
    if(/line-through/.test(st))inner='<s>'+inner+'</s>';
    if(col||/(^|;)\s*color:/.test(st)||/background-color/.test(st))inner='<mark>'+inner+'</mark>';
    const t=RT_OK[tag];
    if(t==='br')out+='<br>';
    else if(t)out+=`<${t}>${inner}</${t}>`;
    else if(tag==='DIV'||tag==='P')out+=(out&&!/<br>$/.test(out)?'<br>':'')+inner;
    else out+=inner;
  });return out};
  return walk(box).replace(/(<br>)+$/,'').slice(0,20000);
}
const rtEmpty=h=>!String(h).replace(/<[^>]*>/g,'').replace(/&nbsp;|\s/g,'');
const noteHtml=e=>e.html!=null?rtClean(e.html):esc(e.txt||'').replace(/\n/g,'<br>');
function pRender(){
  $('pList').innerHTML=prot.length?prot.slice().reverse().map(e=>`<li><span class="pm">${esc(new Date(e.t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}))} Uhr${e.ma?' · '+esc(e.ma):''}${e.int?' <span class="pint">🔒 nur intern</span>':''}</span><span class="pb"><button type="button" data-pint="${esc(e.id)}">${e.int?'Im PDF zeigen':'Nur intern'}</button><button type="button" data-pdel="${esc(e.id)}">Löschen</button></span><div class="pt">${noteHtml(e)}</div></li>`).join('')
    :'<li class="none">Noch keine Einträge.</li>';
  const n=prot.length;$('pCount').textContent=n?n+(n>1?' Einträge':' Eintrag'):'';
  $('pJump').textContent='📝 Notizen'+(n?' ('+n+')':'');
}
const pEd=$('pEd');
try{document.execCommand('styleWithCSS',false,false)}catch(e){}
function rtState(){document.querySelectorAll('.rtbar [data-cmd]').forEach(b=>{const c=b.dataset.cmd;let on=false;
  try{if(['bold','italic','underline','strikeThrough','insertUnorderedList'].includes(c))on=document.queryCommandState(c)}catch(e){}
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
document.querySelector('.rtbar').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
document.querySelector('.rtbar').addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(!b)return;pEd.focus();const c=b.dataset.cmd;
  if(c==='mark')document.execCommand('foreColor',false,'#c0264b');else document.execCommand(c,false,null);rtState()});
['keyup','mouseup','focus'].forEach(ev=>pEd.addEventListener(ev,rtState));
pEd.addEventListener('paste',e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t)});
pEd.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('pAdd').click()}});
$('pAdd').onclick=()=>{const h=rtClean(pEd.innerHTML);if(rtEmpty(h)){toast('Bitte erst etwas eintragen');pEd.focus();return}
  prot.push({id:'p'+Date.now().toString(36),t:new Date().toISOString(),ma:$('bearb').value,int:$('pInt').checked,html:h,txt:pEd.innerText.trim().slice(0,4000)});
  pEd.innerHTML='';$('pInt').checked=false;pRender();renderQuote();persist();rtState();
  toast(curNr?'Eintrag hinzugefügt – beim Speichern ins Archiv übernommen':'Eintrag hinzugefügt ✓')};
$('pHint').textContent='Tipp: Strg + B / I / U formatiert, Strg + Enter fügt den Eintrag hinzu.';
$('pList').addEventListener('click',e=>{const ib=e.target.closest('[data-pint]');if(ib){const x=prot.find(y=>y.id===ib.dataset.pint);if(x){x.int=!x.int;pRender();renderQuote();persist()}return}
  const b=e.target.closest('[data-pdel]');if(!b)return;
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Wirklich?';return}
  prot=prot.filter(x=>x.id!==b.dataset.pdel);pRender();renderQuote();persist()});
$('pJump').onclick=()=>{const box=$('pBox');box.open=true;box.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pEd.focus({preventScroll:true}),350)};
pRender();

/* ---------- Discord-Text ---------- */
$('copy').onclick=async()=>{
  if(!await saveAngebot())return;const r=calc();
  const t=[`**NARCO ENTERTAINMENT – Kostenvoranschlag ${nr()}**`,
   `Kunde: ${$('kunde').value||'–'}${$('kontakt').value?' ('+$('kontakt').value+')':''}${$('telefon').value?' · Tel. '+$('telefon').value:''}`,
   `Anlass: ${$('art').value} · ${dateTxt()} · ${$('ort').value||'Ort offen'}`,'',
   ...r.sel.flatMap(parts).map(p=>`• ${p.name} – ${p.qty} (${p.calc}): ${p.free?'kostenlos':money(p.amt)}${p.note?` _(${p.note})_`:''}`),'',
   `Leistungen: ${money(r.serv)}`,...(r.plan?[`Planungspauschale (${pc(r.pP)} %): +${money(r.plan)}`,`Zwischensumme: ${money(r.sub)}`]:[]),
   r.krab?`Stammkundenrabatt (${pc(r.kP)} %): −${money(r.krab)}`:null,
   r.rab?`Rabatt (${num('rabatt')} %): −${money(r.rab)}`:null,
   r.exp?`Express-Zuschlag (${num('express')} %): +${money(r.exp)}`:null,
   `**Gesamt: ${money(r.tot)}**`,
   `Anzahlung ${pc(r.aP)} % (vorab): ${money(r.adv)}`,`Restbetrag: ${money(r.later)}`,'',
   '_Unverbindlicher Kostenvoranschlag. Änderungen nach Absprache vorbehalten._',
   maTxt()?`Ihr Ansprechpartner bei NARCO ENTERTAINMENT: ${maTxt()}`:null].filter(l=>l!==null).join('\n');
  try{await navigator.clipboard.writeText(t);toast('Text kopiert ✓ – jetzt in Discord einfügen')}catch(e){toast('Kopieren wurde vom Browser blockiert')}
};

/* ---------- PDF ---------- */
let logoData=null;const logoWH=[1200,308];
logoData=$('logoImg');
const pm=v=>'$ '+Math.round(v).toLocaleString('de-DE');
const pdfSafe=s=>String(s).replace(/[„“]/g,'"').replace(/[–−]/g,'-').replace(/×/g,'x');
/* Formatierten Notiztext ins PDF schreiben: fett, kursiv, unterstrichen, durchgestrichen, Liste, Markierung (fett) */
function pdfRich(doc,html,x0,y,maxW){
  const box=new DOMParser().parseFromString('<body>'+html+'</body>','text/html').body;const lines=[[]];let indent=0;
  const push=(t,f)=>{t.split(/(\s+)/).forEach(w=>{if(w)lines[lines.length-1].push({w,f:{...f},ind:indent})})};
  const nl=()=>lines.push([]);
  const walk=(n,f)=>n.childNodes.forEach(c=>{
    if(c.nodeType===3){push(pdfSafe(c.nodeValue),f);return}
    if(c.nodeType!==1)return;const t=c.tagName,g={...f};
    if(t==='BR'){nl();return}
    if(t==='B')g.b=1;if(t==='I')g.i=1;if(t==='U')g.u=1;if(t==='S')g.s=1;if(t==='MARK')g.b=1;
    if(t==='UL'){if(lines[lines.length-1].length)nl();indent=1;walk(c,g);indent=0;return}
    if(t==='LI'){if(lines[lines.length-1].length)nl();lines[lines.length-1].push({w:'•  ',f:{},ind:1,bullet:1});walk(c,g);nl();return}
    walk(c,g)});
  walk(box,{});
  doc.setFontSize(9.5);doc.setTextColor(31,12,56);
  const font=f=>doc.setFont('helvetica',f.b&&f.i?'bolditalic':f.b?'bold':f.i?'italic':'normal');
  lines.forEach(L=>{
    if(!L.length){y+=2;return}
    const ind=L.some(s=>s.ind)?4:0;let x=x0+ind;
    if(y>262){doc.addPage();y=24}
    L.forEach((s,k)=>{
      font(s.f);let w=doc.getTextWidth(s.w);
      if(x+w>x0+maxW&&x>x0+ind&&!/^\s+$/.test(s.w)){y+=4.3;x=x0+ind+(L[0].bullet?doc.getTextWidth('•  '):0);if(y>262){doc.addPage();y=24}}
      if(/^\s+$/.test(s.w)&&x===x0+ind)return;
      doc.text(s.w,x,y);
      if(s.f.u){doc.setDrawColor(31,12,56);doc.setLineWidth(.2);doc.line(x,y+.7,x+w,y+.7)}
      if(s.f.s){doc.setDrawColor(31,12,56);doc.setLineWidth(.2);doc.line(x,y-1.1,x+w,y-1.1)}
      x+=w});
    y+=4.3});
  doc.setFont('helvetica','normal');
  return y;
}
function buildPdf(){
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});
  const W=210,M=18,r=calc();
  const PL=[43,15,76],GD=[201,160,52],INK=[31,12,56],MU=[110,96,130];
  const T=(s,x,y,o)=>doc.text(Array.isArray(s)?s.map(pdfSafe):pdfSafe(s),x,y,o);
  doc.setFillColor(...PL);doc.rect(0,0,W,42,'F');
  doc.setFillColor(...GD);doc.rect(0,42,W,1.2,'F');
  if(logoData){const lw=140,lh=lw*logoWH[1]/logoWH[0];doc.addImage(logoData,'PNG',(W-lw)/2,(42-lh)/2,lw,lh)}
  else{doc.setTextColor(...GD);doc.setFont('helvetica','bold');doc.setFontSize(22);T('NARCO ENTERTAINMENT',W/2,25,{align:'center'})}
  let y=58;
  doc.setTextColor(...INK);doc.setFont('helvetica','bold');doc.setFontSize(20);T('Kostenvoranschlag',M,y);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(...MU);
  T('Nr. '+nr(),W-M,y-6,{align:'right'});T('Erstellt am '+new Date().toLocaleDateString('de-DE'),W-M,y,{align:'right'});
  y+=10;
  const info=[['Kunde',$('kunde').value||'-'],['Ansprechpartner',$('kontakt').value||'-'],['Telefonnr. Ansprechpartner',$('telefon').value||'-'],['Anlass',$('art').value],['Datum & Uhrzeit',dateTxt()],['Ort / Treffpunkt',$('ort').value||'-'],['Ihr Ansprechpartner bei NARCO ENTERTAINMENT',maTxt()||'-']];
  info.forEach((it,i)=>{const x=i%2?W/2+4:M,yy=y+Math.floor(i/2)*11;
    doc.setFontSize(9);doc.setTextColor(...MU);T(it[0],x,yy);doc.setFontSize(10.5);doc.setTextColor(...INK);doc.setFont('helvetica','bold');
    T(doc.splitTextToSize(pdfSafe(it[1]),(i===info.length-1&&i%2===0)?W-2*M:W/2-M-6)[0],x,yy+4.8);doc.setFont('helvetica','normal')});
  y+=Math.ceil(info.length/2)*11+6;
  const cx=[M,128,W-M];
  const head=()=>{doc.setFillColor(...PL);doc.rect(M,y-5.5,W-2*M,8,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(9.5);
    T('Leistung',cx[0]+3,y);T('Menge',cx[1],y);T('Betrag',cx[2]-3,y,{align:'right'});y+=8.5;doc.setFont('helvetica','normal')};
  head();
  r.sel.flatMap(parts).forEach((p,k)=>{
    doc.setFontSize(10);const nm=doc.splitTextToSize(pdfSafe(p.name),cx[1]-cx[0]-8);
    doc.setFontSize(8.5);const det=doc.splitTextToSize(pdfSafe(p.calc+(p.note?' · '+p.note:'')),cx[1]-cx[0]-8);
    const h=nm.length*4.6+det.length*3.8+3.5;
    if(y+h>258){doc.addPage();y=24;head()}
    if(k%2){doc.setFillColor(246,241,251);doc.rect(M,y-5,W-2*M,h,'F')}
    doc.setFontSize(10);doc.setTextColor(...INK);T(nm,cx[0]+3,y);T(p.qty,cx[1],y);T(p.free?'kostenlos':pm(p.amt),cx[2]-3,y,{align:'right'});
    doc.setFontSize(8.5);doc.setTextColor(...MU);T(det,cx[0]+3,y+nm.length*4.6-0.6);
    y+=h});
  doc.setDrawColor(...GD);doc.setLineWidth(.5);doc.line(M,y-2,W-M,y-2);y+=5;
  if(y>215){doc.addPage();y=30}
  const sx=112,row=(l,v,b)=>{doc.setFont('helvetica',b?'bold':'normal');T(l,sx,y);T(v,W-M-3,y,{align:'right'});y+=6};
  doc.setFontSize(10);doc.setTextColor(...INK);
  row('Summe Leistungen',pm(r.serv));if(r.plan){row(`Planungspauschale (${pc(r.pP)} %)`,'+ '+pm(r.plan));row('Zwischensumme',pm(r.sub),true)}
  if(r.krab)row(`Stammkundenrabatt (${pc(r.kP)} %)`,'- '+pm(r.krab));
  if(r.rab)row(`Rabatt (${num('rabatt')} %)`,'- '+pm(r.rab));
  if(r.exp)row(`Express-Zuschlag (${num('express')} %)`,'+ '+pm(r.exp));
  y+=1;doc.setFillColor(...PL);doc.rect(sx-4,y-5.5,W-M-sx+4,10,'F');doc.setTextColor(...GD);doc.setFontSize(12);
  doc.setFont('helvetica','bold');T('Gesamt',sx,y+1);T(pm(r.tot),W-M-3,y+1,{align:'right'});y+=12;
  doc.setFontSize(10);doc.setTextColor(...INK);
  row(`Anzahlung ${pc(r.aP)} % (vorab)`,pm(r.adv),true);row('Restbetrag',pm(r.later));
  doc.setFontSize(8.5);doc.setTextColor(...MU);doc.setFont('helvetica','normal');
  const pdfProt=prot.filter(e=>!e.int);
  if(pdfProt.length){
    y+=8;if(y>250){doc.addPage();y=24}
    doc.setDrawColor(...GD);doc.setLineWidth(.4);doc.line(M,y-5,W-M,y-5);
    doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(...INK);T('Notizen & Gesprächsprotokoll',M,y+1);y+=8;
    pdfProt.forEach(e=>{
      const kopf=new Date(e.t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})+' Uhr'+(e.ma?' · '+e.ma:'');
      doc.setFont('helvetica','bold');doc.setFontSize(8.5);if(y+10>262){doc.addPage();y=24}
      doc.setTextColor(...MU);T(kopf,M+3,y);y+=4.6;
      y=pdfRich(doc,noteHtml(e),M+3,y,W-2*M-6);
      y+=3;
    });
    if(y>266){doc.addPage();y=24}
  }
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...MU);
  T(doc.splitTextToSize('Dieser Kostenvoranschlag ist unverbindlich. Änderungen nach Absprache vorbehalten. Vor Leistungsbeginn ist eine Anzahlung in Höhe von '+pc(r.aP)+' % des Gesamtbetrags fällig.',W-2*M),M,276);
  const pages=doc.getNumberOfPages();
  for(let p=1;p<=pages;p++){doc.setPage(p);doc.setFillColor(...GD);doc.rect(0,288,W,1,'F');doc.setFontSize(8);doc.setTextColor(...MU);
    T('NARCO ENTERTAINMENT · Events & Dienstleistungen',M,293);T(`Seite ${p} von ${pages}`,W-M,293,{align:'right'})}
  return doc;
}
let dl=null;
(async()=>{try{dl=await window.claude?.use?.('downloads')}catch(e){dl=null}})();
$('pdf').onclick=async()=>{
  if(!window.jspdf){toast('PDF-Modul lädt noch – bitte gleich nochmal tippen');return}
  if(!await saveAngebot())return;
  const doc=buildPdf();const name=nr()+'.pdf';
  if(dl){try{const res=await dl.save({filename:name,data:doc.output('blob')});if(res.status==='saved')toast('PDF gespeichert ✓')}
    catch(e){toast(e&&e.code==='declined'?'Speichern abgebrochen':'PDF konnte hier nicht gespeichert werden')}}
  else{try{doc.save(name);toast('PDF wird heruntergeladen ✓')}catch(e){toast('PDF-Download ist in dieser Ansicht nicht verfügbar')}}
};
/* ---------- Desktop-App ---------- */
(async()=>{try{
  const desk=await window.claude?.use?.('desktop');if(!desk)return;
  if(desk.app&&desk.window){desk.app.dock.setIcon(document.querySelector('link[rel=icon]').href).catch(()=>{});return}
  if(await desk.install?.state()==='available'){const b=$('install');b.hidden=false;
    b.onclick=async()=>{try{const r=await desk.install.request();if(r==='installed'){b.hidden=true;toast('App wird installiert ✓')}else if(r!=='cancelled')toast('Installation gerade nicht möglich')}catch(e){toast('Installation gerade nicht möglich')}}}
}catch(e){}})();
update();

/* ---------- Discord-Activity ---------- */
/* In Discord läuft die Seite unter <App-ID>.discordsays.com. Downloads sind dort gesperrt,
   deshalb öffnet "PDF erstellen" das gespeicherte Angebot im normalen Browser und erstellt dort das PDF. */
const PUBLIC_URL='https://narco-entertainment-kv-rechner.wild-tooth-93bb.workers.dev/';
const inDiscord=/\.discordsays\.com$/.test(location.hostname)||new URLSearchParams(location.search).has('frame_id');
let dsdk=null;
async function openExt(url){
  if(dsdk){try{await dsdk.commands.openExternalLink({url});return true}catch(e){}}
  try{return !!window.open(url,'_blank','noopener')}catch(e){return false}
}
if(inDiscord){
  document.documentElement.classList.add('in-discord');
  const sc=document.createElement('script');sc.src='vendor/discord-sdk.js';
  sc.onload=async()=>{try{dsdk=new window.NarcoDiscord.DiscordSDK(location.hostname.split('.')[0]);await dsdk.ready()}catch(e){console.warn('Discord SDK',e)}};
  document.head.appendChild(sc);
  $('pdf').textContent='PDF erstellen (öffnet im Browser)';
  $('pdf').onclick=async()=>{
    if(!await saveAngebot())return;
    if(!ARCH_API){toast('PDF geht hier nur mit gespeichertem Angebot – bitte Internet prüfen');return}
    const ok=await openExt(PUBLIC_URL+'?pdf='+encodeURIComponent(curNr));
    toast(ok?`${curNr} wird im Browser geöffnet – dort startet das PDF`:'Browser konnte nicht geöffnet werden');
  };
  const ib=$('install');if(ib)ib.hidden=true;
}
/* Aufruf aus Discord: ?pdf=<Nummer> lädt das Angebot aus dem Archiv und erstellt das PDF */
(async()=>{
  const nrp=new URLSearchParams(location.search).get('pdf');if(!nrp||inDiscord)return;
  history.replaceState(null,'',location.pathname);
  try{
    const r=await fetch('/api/angebote?nr='+encodeURIComponent(nrp),{cache:'no-store'});const a=await r.json();
    if(!r.ok||!a.state)throw 0;
    restore(a.state);setSaved(nrp);
    const img=$('logoImg');if(!img.complete)await new Promise(res=>{img.onload=img.onerror=res});
    toast(`${nrp} geladen – PDF wird erstellt`);
    setTimeout(()=>$('pdf').click(),500);
  }catch(e){toast('Angebot '+nrp+' wurde nicht gefunden')}
})();
}
