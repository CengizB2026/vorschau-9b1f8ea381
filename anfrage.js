/* Talya, Weg zur Anfrage: Leistung ansehen, auswählen, anfragen. Läuft nach skript.js.
   Ohne Skript bleiben die Preiszeilen zum Aufklappen und die Links führen dorthin. */
{
const D=document,W=D.documentElement,$=i=>D.getElementById(i);
const I=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const anzahl=n=>n===1?'1 Leistung':n+' Leistungen';
const trenn=t=>t.replace('Unternehmensprofil','Unternehmens\u00adprofil');

/* Angaben stehen einmal in den Preiszeilen. Hier werden sie gelesen, die Zeilen werden zu Knöpfen */
const L={};
D.querySelectorAll('.kartenpaar details').forEach(d=>{
  const id=d.id.slice(2),t=d.querySelector('div'),b=D.createElement('button');
  L[id]={name:d.querySelector('summary b').textContent,preis:d.querySelector('summary span').textContent,nutzen:t.querySelector('.nutzen').textContent,punkte:[...t.querySelectorAll('li')].map(x=>x.textContent),hinweis:t.lastElementChild.textContent};
  b.type='button';b.id=d.id;b.className='zeile';b.innerHTML=`${I('plus')}<b>${trenn(L[id].name)}</b><span>${L[id].preis}</span><em class="nurlaut"></em>`;
  d.replaceWith(b);
});

/* Auswahl, bleibt beim Neuladen im selben Fenster erhalten. Keine persönlichen Angaben */
let korb=[];
try{korb=JSON.parse(sessionStorage.anfrage||'[]').filter(x=>L[x])}catch{}

/* Fenster und Leiste */
D.body.insertAdjacentHTML('beforeend',`
<div class="anf-leiste" id="leiste-u" role="region" aria-label="Ihre Anfrage"><div class="mass"><p><b>Ihre Anfrage<i>,</i></b> <span class="anf-zahl"></span><small></small></p><button type="button" class="pille anf-weiter">Weiter zum Formular</button></div></div>
<dialog class="anf" id="anf" aria-labelledby="anf-t">
  <div class="anf-kopf"><div><h2 id="anf-t" tabindex="-1"></h2><p id="anf-preis"></p></div><button type="button" class="anf-zu" aria-label="Fenster schliessen">${I('plus')}</button></div>
  <div class="anf-teil" id="anf-leistung">
    <div class="anf-mitte"><div class="anf-paar" id="anf-paar" role="group" aria-label="Leistung wählen"></div><p class="nutzen" id="anf-nutzen"></p><ul class="anf-punkte" id="anf-punkte"></ul><p class="anf-hinweis" id="anf-hinweis"></p></div>
    <div class="anf-fuss"><div class="anf-plus"><button type="button" class="pille" id="anf-dazu"></button><button type="button" class="anf-text" id="anf-weg">Entfernen</button><p id="anf-frei">Unverbindlich. Sie bestellen damit nichts.</p></div><button type="button" class="pille leer anf-mehr" id="anf-mehr"></button></div>
    <div class="anf-leiste drin" id="leiste-d"><p><b>Ihre Anfrage<i>,</i></b> <span class="anf-zahl"></span></p><button type="button" class="pille anf-weiter">Weiter zum Formular</button></div>
  </div>
  <form class="anf-teil" id="anf-form" novalidate><div class="anf-mitte">
    <div class="anf-wahl"></div>
    <div class="anf-zwei"><div><label for="a-name">Ihr Name</label><input id="a-name" name="name" autocomplete="name" required><p class="fehler" id="ae-name" hidden>Bitte geben Sie Ihren Namen ein.</p></div>
    <div><label for="a-firma">Unternehmen <i>(freiwillig)</i></label><input id="a-firma" name="firma" autocomplete="organization"></div>
    <div><label for="a-weg">Telefon oder E-Mail</label><input id="a-weg" name="weg" required><p class="fehler" id="ae-weg" hidden>Bitte geben Sie Telefonnummer oder E-Mail vollständig ein.</p></div>
    <div><label for="a-text">Ihre Nachricht <i>(freiwillig)</i></label><textarea id="a-text" name="text" rows="1"></textarea></div></div>
    <div class="anf-senden"><button class="pille" type="submit">Anfrage senden</button><p>Kostenlos und unverbindlich. Umfang und Preis klären wir im Erstgespräch.</p></div><p class="meldung" id="a-meldung" role="status"></p>
  </div></form>
  <p class="nurlaut" id="anf-laut" role="status"></p>
</dialog><p class="nurlaut" id="seite-laut" role="status"></p>`);
const F=$('anf'),titel=$('anf-t'),dazu=$('anf-dazu'),weg=$('anf-weg');
$('formular').insertAdjacentHTML('afterbegin','<div class="anf-wahl" hidden></div>');

/* Alle Auslöser: Kacheln, Preiszeilen, Knöpfe in den Abschnitten. Die Anzeigen-Kachel umfasst zwei Leistungen */
const ausloeser=[...D.querySelectorAll('a[href^="#p-"],.zeile')].map(el=>{
  const id=el.id?el.id.slice(2):el.hash.slice(3),ids=id==='ads'&&el.closest('.bento')?['ads','social']:[id],kachel=el.closest('.bento li');
  el.setAttribute('aria-haspopup','dialog');
  if(el.tagName==='A'){el.setAttribute('role','button');el.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();el.click()}})}
  if(kachel){kachel.querySelector('.rund use').setAttribute('href','#plus');el.insertAdjacentHTML('beforeend','<em class="nurlaut"></em>')}
  el.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();von=quelle=el;gehe({art:'leistung',ids,id:ids[0]})});
  return{el,ids,kachel};
});
let von,quelle,jetzt={},tiefe=0,entfernt=null;

/* Anzeige auf den Stand der Auswahl bringen */
function male(){
  try{sessionStorage.anfrage=JSON.stringify(korb)}catch{}
  const n=korb.length,drin=korb.includes(jetzt.id);
  W.classList.toggle('hat-anfrage',!!n);
  D.querySelectorAll('.anf-zahl').forEach(x=>x.textContent=anzahl(n));
  D.querySelector('#leiste-u small').textContent=korb.map(x=>L[x].name).join(', ');
  for(const{el,ids,kachel}of ausloeser){
    const an=ids.some(x=>korb.includes(x)),z=kachel||(el.id&&el);if(!z)continue;
    z.classList.toggle('gewaehlt',an);z.querySelector(kachel?'.rund use':'use').setAttribute('href',an?'#haken':'#plus');
    el.querySelector('em').textContent=an?', in Ihrer Anfrage':'';
  }
  if(jetzt.id){
    dazu.innerHTML=drin?I('haken')+'Hinzugefügt':I('plus')+'Zur Anfrage hinzufügen';dazu.setAttribute('aria-disabled',drin);weg.hidden=!drin;$('anf-frei').hidden=drin;$('leiste-d').hidden=!drin;
    weg.setAttribute('aria-label','Entfernen, '+L[jetzt.id].name);
    $('anf-paar').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===jetzt.id));
  }
  $('anf-mehr').textContent=drin?'Weitere Leistung auswählen':'Zurück zu den Leistungen';
  /* Entfernte Leistung bleibt an ihrem Platz stehen, bis etwas anderes geschieht */
  const reihe=(x,fort)=>`<li${fort?' class="fort"':''}><b>${trenn(L[x].name)}</b><span>${fort?'Entfernt':L[x].preis}</span><button type="button" class="anf-text" value="${x}" aria-label="${fort?'Rückgängig':'Entfernen'}, ${L[x].name}">${fort?'Rückgängig':'Entfernen'}</button></li>`;
  const zeilen=korb.map(x=>reihe(x));if(entfernt)zeilen.splice(entfernt.platz,0,reihe(entfernt.id,true));
  const t=total(),unter=t.summen.length?`<dl>${t.summen.map(([k,w])=>`<div><dt>${k}</dt><dd>${w}</dd></div>`).join('')}</dl>${t.ohne?`<p class="klein">${t.ohne}</p>`:''}<p class="klein">Richtpreise. Den genauen Preis halten wir in der Offerte fest.</p>`:'';
  D.querySelectorAll('.anf-wahl').forEach(w=>{
    const imFenster=F.contains(w);w.hidden=!zeilen.length&&!imFenster;
    w.innerHTML=`<p>${n?'Diese Leistungen interessieren Sie.':'Noch keine Leistung gewählt. Sie können uns auch so schreiben.'}</p>${zeilen.length?`<ul>${zeilen.join('')}</ul>`:''}${unter}`+(imFenster?`<button type="button" class="anf-text anf-mehr">${n?'Weitere Leistung':'Leistung'} auswählen</button>`:'');
  });
}

/* Total aus den Preiszeilen rechnen. Monatlich und einmalig bleiben getrennt, Leistungen ohne Betrag zählen nicht mit */
const zahl=t=>+t.replace(/\D/g,''),franken=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'’');
function total(){
  const summen=[],offen=[],topf={'pro Monat':[],einmalig:[]};
  for(const x of korb){const m=L[x].preis.match(/^(ab )?CHF\s([\d’]+)(?: bis ([\d’]+))? (pro Monat|einmalig)$/);m?topf[m[4]].push({ab:!!m[1],von:zahl(m[2]),bis:zahl(m[3]||m[2])}):offen.push(L[x])}
  for(const[art,l]of Object.entries(topf))if(l.length){
    const von=l.reduce((s,x)=>s+x.von,0),bis=l.reduce((s,x)=>s+x.bis,0);
    summen.push(['Total '+art,(l.some(x=>x.ab)?'ab ':'')+'CHF\u00a0'+franken(von)+(bis>von?' bis '+franken(bis):'')]);
  }
  const fest=t=>`<span class="ganz">${t}</span>`; /* bricht nur zwischen Name und Preis um */
  const ohne=!offen.length?'':'Ohne '+(offen.length===1?fest(offen[0].name+',')+' '+fest(offen[0].preis):offen.map(x=>fest(x.name)+' '+fest(`(${x.preis.replace(/^Ind/,'ind')})`)).join(' und '));
  return{summen,ohne};
}
const sage=t=>{$('anf-laut').textContent=F.open?t:'';$('seite-laut').textContent=F.open?'':t};
const setze=(id,an,platz=korb.length)=>{
  const i=korb.indexOf(id);korb=korb.filter(x=>x!==id);entfernt=an?null:{id,platz:i};if(an)korb.splice(platz,0,id);male();
  sage(L[id].name+(an?' hinzugefügt. ':' entfernt. ')+'Ihre Anfrage enthält '+(korb.length?anzahl(korb.length):'keine Leistung')+'. '+total().summen.map(x=>x.join(' ')+'.').join(' '));
};

/* Ansicht im Fenster zeigen */
function zeige(s){
  const form=s.art==='formular';jetzt=form?{}:s;entfernt=null;
  $('anf-leistung').hidden=form;$('anf-form').hidden=!form;$('anf-preis').hidden=form;
  if(form)titel.textContent='Ihre Anfrage';else{
    const l=L[s.id];titel.textContent=trenn(l.name);$('anf-preis').textContent=l.preis;$('anf-nutzen').textContent=l.nutzen;$('anf-hinweis').textContent=l.hinweis;
    $('anf-punkte').innerHTML=l.punkte.map(p=>`<li>${I('haken')}${p}</li>`).join('');
    const p=$('anf-paar');p.hidden=s.ids.length<2;p.innerHTML=s.ids.length<2?'':s.ids.map(x=>`<button type="button" value="${x}">${L[x].name}</button>`).join('');
  }
  male();sage('');
  if(!F.open){W.style.setProperty('--rolle',innerWidth-W.clientWidth+'px');F.showModal()}
  F.scrollTop=0;F.querySelectorAll('.anf-mitte').forEach(x=>x.scrollTop=0);
}
/* Jeder Schritt ist ein Schritt für die Zurück-Taste */
function gehe(s){if(!tiefe)history.scrollRestoration='manual';tiefe++;try{history.pushState({anf:s,tiefe},'')}catch{tiefe=0}zeige(s);titel.focus({preventScroll:true})}
addEventListener('popstate',e=>{const s=e.state;tiefe=s?.tiefe||0;if(s?.anf){zeige(s.anf);titel.focus({preventScroll:true})}else{if(F.open)F.close();history.scrollRestoration='auto';hin()}});
if(history.state?.anf)history.replaceState(null,'');
F.addEventListener('close',()=>{
  if(tiefe){const n=tiefe;tiefe=0;history.go(-n)}else hin();
  if(entfernt){entfernt=null;male()}
  const z=von&&getComputedStyle(von).visibility!=='hidden'?von:quelle;z?.focus({preventScroll:true});
});

/* «Zurück zu den Leistungen» und «Weitere Leistung auswählen»: Sind Kacheln oder Preiszeilen schon zu sehen, bleibt die Seite stehen.
   Sonst, etwa mitten in den Referenzen, geht es zu den Kacheln */
const flaeche=a=>a.kachel||(a.el.id?a.el:null);
const frei=()=>{const u=$('leiste-u');return[$('kopf').getBoundingClientRect().bottom,getComputedStyle(u).visibility==='visible'?u.getBoundingClientRect().top:innerHeight]};
let zurAuswahl=false;
function hin(){if(!zurAuswahl)return;zurAuswahl=false;D.querySelector('#leistungen .vor').scrollIntoView();D.querySelector('.bento a').focus({preventScroll:true})}
const auswahl=()=>{const[o,u]=frei();zurAuswahl=!ausloeser.some(a=>{const r=flaeche(a)?.getBoundingClientRect();return r&&Math.min(r.bottom,u)-Math.max(r.top,o)>60});F.close()};

/* Klick neben das Fenster: Liegt dort eine andere Kachel oder Preiszeile, öffnet sie sich direkt. Sonst schliesst das Fenster.
   Auf Handy und Tablet bleibt neben dem Fenster nur ein schmaler Rand, dort schliesst ein Tipp daneben immer */
const breit=matchMedia('(min-width:961px)');
const darunter=e=>{
  const[o,u]=frei();if(!breit.matches||e.target!==F||e.clientY<o||e.clientY>u)return;
  return ausloeser.find(a=>{const r=flaeche(a)?.getBoundingClientRect();return r&&!a.ids.includes(jetzt.id)&&e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom});
};
const locke=a=>{for(const x of ausloeser)flaeche(x)?.classList.toggle('lockt',x===a);F.style.cursor=a?'pointer':''};
F.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')locke(darunter(e))});
F.addEventListener('close',()=>locke());
const wechsle=a=>{von=quelle=a.el;const s={art:'leistung',ids:a.ids,id:a.ids[0]};try{history.replaceState({anf:s,tiefe},'')}catch{}zeige(s);locke();titel.focus({preventScroll:true})};

/* Klicks im Fenster und in der Leiste. Der zweite Klick eines Doppelklicks zählt nicht */
let unten;
F.addEventListener('pointerdown',e=>unten=e.target);
F.addEventListener('click',e=>{if(e.target===F){if(unten!==F||e.detail>1)return;const a=darunter(e);a?wechsle(a):F.close()}else if(e.target.closest('.anf-zu'))F.close();else if(e.target.closest('.anf-mehr'))auswahl()});
D.querySelectorAll('.anf-weiter').forEach(b=>b.addEventListener('click',()=>{if(!F.open)von=b;gehe({art:'formular'})}));
dazu.onclick=()=>{if(!korb.includes(jetzt.id)){setze(jetzt.id,true);$('leiste-d').scrollIntoView({block:'nearest'})}};
weg.onclick=()=>{setze(jetzt.id,false);dazu.focus()};
$('anf-paar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s={...jetzt,id:b.value};try{history.replaceState({anf:s,tiefe},'')}catch{}zeige(s);$('anf-paar').querySelector(`[value=${s.id}]`).focus()};
D.querySelectorAll('.anf-wahl').forEach(w=>w.addEventListener('click',e=>{const b=e.target.closest('li button');if(!b)return;const id=b.value;entfernt?.id===id?setze(id,true,entfernt.platz):setze(id,false);w.querySelector(`[value=${id}]`).focus({preventScroll:true})}));

/* Beide Formulare teilen sich die Angaben. Vorschau: sendet nichts */
for(const n of['name','firma','weg','text'])for(const[a,b]of[['a-','f-'],['f-','a-']])$(a+n).addEventListener('input',()=>$(b+n).value=$(a+n).value);
$('anf-form').onsubmit=e=>{
  e.preventDefault();let erst;
  for(const n of['name','weg']){const x=$('a-'+n),w=x.value.trim(),leer=n==='weg'?!(/^\S+@\S+\.\S{2,}$/.test(w)||w.replace(/\D/g,'').length>8):!w;$('ae-'+n).hidden=!leer;x.setAttribute('aria-invalid',leer);leer?x.setAttribute('aria-describedby','ae-'+n):x.removeAttribute('aria-describedby');if(leer&&!erst)erst=x}
  $('a-meldung').textContent=erst?'':'Das ist ein Entwurf, Ihre Angaben wurden nicht gesendet. Sie erreichen uns unter 052 508 01 18 oder info@talya.ch.';
  erst?erst.focus():$('a-meldung').scrollIntoView({block:'nearest'});
};

/* Steht das Formular der Seite im Bild, tritt die Leiste zurück: dort ist dieselbe Auswahl zu sehen */
new IntersectionObserver(e=>W.classList.toggle('am-formular',e[0].isIntersecting),{rootMargin:'0px 0px -25% 0px'}).observe($('formular'));
male();
const start=location.hash.slice(3);if(location.hash.startsWith('#p-')&&L[start])gehe({art:'leistung',ids:[start],id:start});
}
