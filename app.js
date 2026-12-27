{
const DOMAIN='behutsam.online',$=i=>document.getElementById(i);
const WORDS='ahorn anker birke brise farn feder fjord garten hafen hain hügel insel kiesel klee komet kranich küste lampe laterne leuchte linde mole moos muschel nebel nordlicht olive pinie quelle regen rinde segel silber sonne stern tanne ufer wald welle wiese wolke'.split(' ');
const KEY='adressen',rows=new Map(),els=new Map();
let gone=null,timer=0,cur='';
const rnd=n=>{const a=new Uint32Array(1),max=Math.floor(2**32/n)*n;do crypto.getRandomValues(a);while(a[0]>=max);return a[0]%n};
const slug=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24).replace(/-+$/,'');
const code=()=>Array.from({length:4},()=>'abcdefghjkmnpqrstuvwxyz23456789'[rnd(31)]).join('');
const okRow=r=>r&&typeof r.address==='string'&&/^[a-z0-9-]+@behutsam\.online$/.test(r.address)&&Number.isFinite(r.created);
const read=()=>{const o=JSON.parse(localStorage.getItem(KEY)||'{}');rows.clear();for(const[id,r]of Object.entries(o))if(okRow(r))rows.set(id,{address:r.address,note:String(r.note||'').slice(0,60),created:r.created})};
const change=f=>{read();f();localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(rows)));draw()};
const make=note=>{let a;do a=(slug(note)||slug(WORDS[rnd(WORDS.length)]))+'-'+code()+'@'+DOMAIN;while([...rows.values()].some(r=>r.address===a));return a};
const copyOld=t=>{const a=document.createElement('textarea'),f=document.activeElement;a.value=t;a.readOnly=true;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();f?.focus?.();return ok};
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{return copyOld(t)}};
const say=t=>$('msg').textContent=t;
const day=t=>new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'});

function row(id){
  const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),n=document.createElement('input'),s=document.createElement('small'),c=document.createElement('button'),x=document.createElement('button');
  n.id='n-'+id;n.maxLength=60;n.placeholder='Notiz hinzufügen';n.setAttribute('aria-label','Notiz');
  c.textContent='Kopieren';x.textContent='Entfernen';
  d.append(b,n,s);li.append(d,c,x);
  n.onchange=()=>{try{change(()=>{const r=rows.get(id);if(r)r.note=n.value.trim()})}catch{say('Notiz wurde nicht gespeichert.')}};
  c.onclick=async()=>{c.textContent=await copy(rows.get(id).address)?'Kopiert':'Geht nicht';setTimeout(()=>c.textContent='Kopieren',1500)};
  x.onclick=()=>{const r=rows.get(id);try{change(()=>rows.delete(id));gone={id,r};$('undo').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('undo').hidden=true,8000)}catch{say('Eintrag wurde nicht entfernt.')}};
  return{li,b,n,s};
}
function draw(){
  const q=$('q').value.trim().toLowerCase(),ids=[...rows.keys()].sort((a,b)=>rows.get(b).created-rows.get(a).created);
  for(const[id,e]of els)if(!rows.has(id)){e.li.remove();els.delete(id)}
  let shown=0;
  ids.forEach((id,i)=>{
    const r=rows.get(id);let e=els.get(id);if(!e)els.set(id,e=row(id));
    e.b.textContent=r.address;e.s.textContent=day(r.created);
    if(document.activeElement!==e.n)e.n.value=r.note||'';
    const hit=!q||(r.address+' '+(r.note||'')).toLowerCase().includes(q);e.li.hidden=!hit;shown+=hit;
    if($('list').children[i]!==e.li)$('list').insertBefore(e.li,$('list').children[i]||null);
  });
  $('zahl').textContent=ids.length?(ids.length===1?'1 Adresse':ids.length+' Adressen'):'Deine Adressen';
  {$('leer').hidden=shown>0;$('leer').textContent=ids.length?'Nichts gefunden.':'Noch keine Adresse. Klick oben auf „Neue Adresse“.'}
}
$('f').onsubmit=async ev=>{
  ev.preventDefault();
  const note=$('note').value.trim(),address=make(note),created=Date.now(),id=created.toString(36)+code();
  $('adr').textContent=cur=address;$('note').value='';
  const cp=copy(address);
  let saved=false;
  try{change(()=>rows.set(id,{address,note,created}));saved=true}catch{}
  const ok=await cp;
  if(cur===address)say((ok?'Kopiert. Du kannst sie jetzt einfügen.':'Kopieren ging nicht, bitte markieren und selbst kopieren.')+(saved?'':' Nicht in der Liste gespeichert, bitte selbst notieren.'));
};
$('q').oninput=draw;
$('back').onclick=()=>{if(!gone)return;const g=gone;try{change(()=>rows.set(g.id,g.r));gone=null;$('undo').hidden=true}catch{say('Rückgängig ging nicht.')}};
$('exp').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(rows),null,1)],{type:'application/json'}));a.href=u;a.download='adressen.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;try{const o=JSON.parse(await f.text());let n=0;change(()=>{const have=new Set([...rows.values()].map(r=>r.address));for(const[id,r]of Object.entries(o))if(okRow(r)&&!have.has(r.address)){rows.set(rows.has(id)?id+code():id,{address:r.address,note:String(r.note||'').slice(0,60),created:r.created});have.add(r.address);n++}});say(n===1?'1 Adresse geladen.':n+' Adressen geladen.')}catch{say('Diese Datei konnte nicht geladen werden.')}};
addEventListener('storage',e=>{if(e.key===KEY||e.key===null)try{read();draw()}catch{}});
try{read()}catch{say('Dieser Browser speichert keine Liste. Adressen kannst du trotzdem erzeugen.')}
draw();
}
