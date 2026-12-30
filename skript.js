/* Talya, Startseite. Ohne Skript bleibt alles lesbar. */
{
const D=document,$=i=>D.getElementById(i),ruhig=matchMedia('(prefers-reduced-motion: reduce)');
D.documentElement.classList.add('js');

/* Menü */
const nav=$('menue'),mk=$('mk');
const menue=an=>{nav.classList.toggle('offen',an);mk.setAttribute('aria-expanded',an);mk.textContent=an?'Schliessen':'Menü';D.body.style.overflow=an?'hidden':'';D.querySelector('main').inert=D.querySelector('footer').inert=an};
mk.onclick=()=>{const an=!nav.classList.contains('offen');menue(an);if(an)nav.querySelector('a').focus()};
$('kopf').onclick=e=>{if(e.target.closest('a'))menue(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('offen')){menue(false);mk.focus()}});
matchMedia('(min-width:1081px)').onchange=()=>menue(false);

/* KI-Fenster: Frage tippen, Antwort schreiben, drei Beispiele im Wechsel */
const frage=$('cf'),antwort=$('ca'),eingabe=$('ce'),halt=$('halt'),LEER='Frage stellen';
let nr=0,sichtbar=true,pause=false;
const warte=ms=>new Promise(r=>{let t=0,v=performance.now();const f=()=>{const n=performance.now();if(!pause&&sichtbar&&!D.hidden)t+=n-v;v=n;t>=ms?r():setTimeout(f,Math.min(60,ms))};f()});
async function spiele(){
  await warte(4500);
  for(;;){
    nr=(nr+1)%CHAT.length;const c=CHAT[nr];
    eingabe.textContent='';
    for(const z of c.frage){eingabe.textContent+=z;await warte(26)}
    await warte(350);eingabe.textContent=LEER;antwort.textContent='';frage.textContent=c.frage;await warte(600);
    const b=D.createElement('b'),v=D.createTextNode(''),n=D.createTextNode('');antwort.append(v);
    for(const w of c.vor.split(/(?<= )/)){v.data+=w;await warte(70)}
    b.textContent=c.name;antwort.append(b,n);await warte(260);
    for(const w of c.nach.split(/(?<= )/)){n.data+=w;await warte(70)}
    await warte(5200);
  }
}
if(ruhig.matches)halt.hidden=true;else{spiele();new IntersectionObserver(e=>sichtbar=e[0].isIntersecting).observe($('chat'))}
halt.onclick=()=>{pause=halt.classList.toggle('steht');halt.lastElementChild.textContent=pause?'Weiter':'Anhalten'};

/* Logostreifen: zwei Kopien der Reihe für den endlosen Lauf. Ein Finger auf dem Streifen hält ihn an, Maus und Tastatur regelt das CSS */
const logos=$('logos'),band=$('band'),reihe=[...logos.children];
for(let i=0;i<2;i++)for(const l of reihe){const k=l.cloneNode(true);k.setAttribute('aria-hidden','true');k.querySelector('img').alt='';logos.append(k)}
band.onpointerdown=()=>band.classList.add('haelt');
for(const e of['pointerup','pointercancel','pointerleave'])band.addEventListener(e,()=>band.classList.remove('haelt'));

/* Zielgruppen: die Linie unter dem Namen ist die Uhr. Ist sie voll, folgt die nächste Gruppe. Dauer steht im CSS (--takt) */
const liste=$('wahl'),wahl=[...liste.children],schmal=matchMedia('(max-width:960px)');
const zeige=l=>wahl.forEach(x=>{x.classList.toggle('an',x===l);x.querySelector('button')?.setAttribute('aria-expanded',x===l)});
const passe=()=>wahl.forEach((l,i)=>{
  const h=l.firstElementChild,name=h.textContent;if(schmal.matches){h.textContent=name;return}
  const b=D.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-controls','z'+i);b.setAttribute('aria-expanded',l.classList.contains('an'));
  b.onclick=e=>{zeige(l);if(e.pointerType==='touch')haelt('tipp',true)};b.onpointerenter=e=>{if(e.pointerType==='mouse')zeige(l)};h.replaceChildren(b);
});
const gruende=new Set(['fern']),haelt=(g,an)=>{an?gruende.add(g):gruende.delete(g);liste.classList.toggle('steht',gruende.size>0)};
passe();schmal.onchange=passe;
if(!ruhig.matches){
  liste.classList.add('laeuft','steht');
  liste.addEventListener('animationend',e=>{if(e.animationName==='takt')zeige(wahl[(wahl.findIndex(x=>x.classList.contains('an'))+1)%wahl.length])});
  liste.onpointerenter=e=>{if(e.pointerType==='mouse')haelt('maus',true)};liste.onpointerleave=()=>haelt('maus',false);
  liste.addEventListener('focusin',e=>haelt('fokus',e.target.matches(':focus-visible')));liste.addEventListener('focusout',()=>haelt('fokus',false));
  new IntersectionObserver(e=>haelt('fern',!e[0].isIntersecting),{threshold:.5}).observe(liste);
}

/* Formular, Vorschau: sendet nichts */
$('formular').onsubmit=e=>{
  e.preventDefault();let erst;
  for(const[i,f]of[['f-name','e-name'],['f-weg','e-weg']]){const x=$(i),w=x.value.trim(),leer=i==='f-weg'?!(/^\S+@\S+\.\S{2,}$/.test(w)||w.replace(/\D/g,'').length>8):!w;$(f).hidden=!leer;x.setAttribute('aria-invalid',leer);leer?x.setAttribute('aria-describedby',f):x.removeAttribute('aria-describedby');if(leer&&!erst)erst=x}
  if(erst){$('meldung').textContent='';erst.focus({preventScroll:true});erst.parentElement.scrollIntoView({block:'center'});return}
  $('meldung').textContent='Das ist ein Entwurf, Ihre Angaben wurden nicht gesendet. Sie erreichen uns unter 052 508 01 18 oder info@talya.ch.';
};

/* Angetippte Zeile bleibt unter dem Kopf sichtbar */
D.querySelectorAll('details[name]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&d.getBoundingClientRect().top<$('kopf').getBoundingClientRect().bottom+8)d.scrollIntoView({block:'start'})}));

/* Kacheln und Knöpfe öffnen die passende Preiszeile */
D.querySelectorAll('a[href^="#p-"]').forEach(a=>a.addEventListener('click',()=>{const d=D.querySelector(a.hash);if(d)d.open=true}));

/* Preise am Computer: der Inhalt der offenen Zeile liegt unter beiden Karten, hier wird sein Platz gemessen */
const paar=D.querySelector('.kartenpaar'),inhalt=[...paar.querySelectorAll('details>div')];
const messe=()=>{const x=inhalt.find(x=>x.parentElement.open);if(x)paar.style.setProperty('--tief',x.offsetHeight+'px');return x};
const platz=new ResizeObserver(messe);inhalt.forEach(x=>platz.observe(x));
inhalt.forEach(x=>x.parentElement.addEventListener('toggle',()=>{if(messe()===x&&matchMedia('(min-width:961px)').matches)x.scrollIntoView({block:'nearest'})}));

/* Eintritt */
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('da');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
D.querySelectorAll('main section:not(.held)').forEach(s=>s.querySelectorAll('h2,h2+p,.bento>li,.wirkung dl>div,table,.karte,.schichten ol li,.zahlen dl,.zwei,.kartenpaar,.gold .reihe,.fragen details,form').forEach((e,i)=>{e.classList.add('rein');e.style.setProperty('--v',(i%4)*.07+'s');io.observe(e)}));
D.querySelectorAll('.trichter,.balken,.stapel').forEach(e=>io.observe(e));
}
