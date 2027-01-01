/* Dia Yes: histórico, dicionário, revisão de palavras e ditado. Tudo fica guardado só no aparelho da pessoa. */
const Mais=(()=>{
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),mem={};
const ler=(k,d)=>{try{const v=localStorage.getItem(k);if(v!=null)return JSON.parse(v)}catch{}return mem[k]??d};
const por=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const iso=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dm=s=>new Date(s+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.','').replace(' de ',' ');
const nf=n=>String(n).replace('.',',');
const estrelas=n=>`<div class="t-est" role="img" aria-label="${n} de 5 estrelas">${[0,1,2,3,4].map(i=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}" style="--d:${i*.12}s" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`).join('')}</div>`;
const placar=(c,t)=>{const r=c/t,[p,f]=r===1?['viva','Gabaritou! Nota máxima.']:r>=.6?['amor','Muito bem! Faltou pouco.']:['forca','Está no caminho. Leia mais uma vez e tente de novo.'];
 return`<div class="placar"><img src="lero/${p}.webp" alt=""><div><h3>${f}</h3>${estrelas(Math.max(1,Math.round(r*5)))}<p>Você acertou <b>${c} de ${t}</b>. Nota <b>${nf(Math.round(r*100)/10)}</b></p></div></div>`};

/* ---------- Histórico ---------- */
const H='dy-hist',hist=()=>ler(H,{}),de=s=>hist()[s]||{};
function grava(s,o){const h=hist();h[s]={...(h[s]||{}),...o};por(H,h)}
function lido(p,sim=true){if(sim&&de(p.slug).lido)return;grava(p.slug,{lido:sim?iso():null});if(sim)p.words.forEach(w=>guarda(w.en,w.pt,w.ex,1))}
const fala=(s,i,n)=>{const f={...(de(s).fala||{})};f[i]=Math.max(f[i]||0,n);grava(s,{fala:f})};
const media=f=>{const v=Object.values(f||{});return v.length?Math.round(10*v.reduce((a,b)=>a+b,0)/v.length)/10:null};
const comecou=x=>!!(x.ab);
const selo=s=>{const x=de(s);return x.lido?'<span class="selo ok">✓ Lido</span>':comecou(x)?'<span class="selo">Começou</span>':''};
function linhas(posts){const r=posts.filter(p=>comecou(de(p.slug))||de(p.slug).lido);
 return r.map(p=>{const x=de(p.slug),q=x.quiz&&Object.values(x.quiz),m=media(x.fala),n=x.fala?Object.keys(x.fala).length:0;
  const info=[x.lido?'Lido em '+dm(x.lido):x.par?'Você parou no parágrafo '+(x.par+1):'Você começou',q&&q.length&&q.every(a=>a.d)&&q.length>=5?`Perguntas: ${q.filter(a=>a.c).length} de ${q.length}`:'',m!=null?`Fala: nota ${nf(m)} em ${n} ${n===1?'parágrafo':'parágrafos'}`:''].filter(Boolean);
  return`<a class="hl ${x.lido?'ok':''}" href="#${esc(p.slug)}"><b class="hd">${dm(p.date)}</b><span class="ht"><strong lang="en">${esc(p.title)}</strong><small>${info.join(' · ')}</small></span><i>${x.lido?'✓ Lido':'Continuar'}</i></a>`}).join('')}
function painel(posts){const l=linhas(posts),n=vencidas().length,tot=Object.keys(rev()).length;if(!l&&!tot)return'';
 const f=posts.filter(p=>de(p.slug).lido).length;
 return`<h2>Seu histórico</h2><p class="hs">Você já leu <b>${f} de ${posts.length}</b> ${posts.length===1?'texto':'textos'}.</p>${tot?`<a class="rv" href="#revisar"><img src="lero/lendo.webp" alt=""><span><strong>${n?`O Lero separou ${n===1?'1 palavra':n+' palavras'} para hoje`:'Revisar palavras com o Lero'}</strong><small>${n?'Leva uns 2 minutos.':`Você tem ${tot===1?'1 palavra guardada':tot+' palavras guardadas'}. Nenhuma vence hoje, mas dá para treinar.`}</small></span></a>`:''}<div class="hls">${l}</div><p class="hn">Fica guardado só neste aparelho. <button id="limpa">Apagar histórico</button></p>`}
function limpa(b){if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo para apagar tudo';return false}
 try{for(const k of Object.keys(localStorage))if(k===H||k===R||/^treino-\d{4}-/.test(k))localStorage.removeItem(k)}catch{}delete mem[H];delete mem[R];return true}

/* ---------- Dicionário ---------- */
let dic=null;const carrega=()=>dic?Promise.resolve(dic):fetch('dic.json').then(r=>r.ok?r.json():{}).catch(()=>({})).then(d=>dic=d);
function busca(p,w){const k=w.toLowerCase().replace(/[’‘]/g,"'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,''),g=p?.gloss||{},d=dic||{},um=x=>{for(const o of[g,d])if(Object.hasOwn(o,x))return o[x]};
 const m=p?.words.find(x=>x.en.toLowerCase()===k);if(m)return m.pt;
 if(/^[\d.,:]+$/.test(k))return'número';
 return um(k)||um(k.replace(/'s$/,''))||(k.includes('-')&&k.split('-').every(x=>um(x)||/^\d+$/.test(x))?k.split('-').map(x=>um(x)||x).join(' + '):'')||''}
let sh;
function ficha(p,w,pt,sec){
 if(!sh){sh=document.createElement('div');sh.id='ficha';sh.setAttribute('role','status');document.body.append(sh)}
 const k=w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,''),tem=rev()[k.toLowerCase()];
 sh.innerHTML=`<div><b lang="en">${esc(k)}</b><p>${pt?esc(pt):'Ainda não tenho a tradução desta palavra. Veja o parágrafo em português.'}</p></div><div class="fb"><button data-f="o">Ouvir</button>${pt&&pt!=='número'?`<button data-f="g"${tem?' disabled':''}>${tem?'Guardada ✓':'Guardar para revisar'}</button>`:!pt&&sec?'<button data-f="p">Ver em português</button>':''}<button data-f="x" aria-label="Fechar">✕</button></div>`;
 sh.hidden=false;sh.onclick=e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;
  if(f==='x')fecha();else if(f==='o')Treino.diz(k);else if(f==='p'){sec();fecha()}
  else if(f==='g'){const s=p?.words.find(x=>x.en.toLowerCase()===k.toLowerCase());guarda(k.toLowerCase(),pt,s?.ex||'',0);b.disabled=true;b.textContent='Guardada ✓'}}}
const fecha=()=>{if(sh)sh.hidden=true;document.querySelectorAll('.sel').forEach(e=>e.classList.remove('sel'))};

/* ---------- Revisão: a palavra volta em 1, 3, 7, 14 e 30 dias ---------- */
const R='dy-rev',rev=()=>ler(R,{}),GAP=[1,3,7,14,30];
function guarda(en,pt,ex,dias){const r=rev(),k=en.toLowerCase();if(r[k])return;r[k]={pt,ex,n:0,v:iso(dias)};por(R,r)}
const vencidas=()=>{const h=iso();return Object.entries(rev()).filter(([,x])=>x.v<=h).sort((a,b)=>a[1].v.localeCompare(b[1].v)).map(x=>x[0])};
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function revisar(el){
 const due=vencidas(),treino=!due.length,todas=Object.keys(rev());
 const topo='<a class="vt" href="#hist">Voltar ao histórico</a>';
 if(!todas.length){el.innerHTML=`<div class="rvb">${topo}<h1>Revisão do Lero</h1><p>Você ainda não tem palavras guardadas. Leia um texto até o fim, ou toque em uma palavra e escolha “Guardar para revisar”.</p></div>`;return}
 let fila=mistura(treino?todas:due).slice(0,10);const T=fila.length,errou=new Set();let feitas=0;
 const passo=()=>{
  if(!fila.length){const c=T-errou.size;el.innerHTML=`<div class="rvb">${topo}${placar(c,T)}<p>${errou.size?'Para lembrar: '+[...errou].map(w=>`<b lang="en">${esc(w)}</b> (${esc(rev()[w]?.pt)})`).join(', ')+'.':'Você lembrou de todas.'}</p><p>${treino?'':'Cada palavra que você acerta demora mais para voltar. As que você errou voltam amanhã.'}</p><a class="go" href="#hist">Pronto</a></div>`;return}
  const w=fila[0],x=rev()[w],inv=feitas%2===1,alvo=inv?w:x.pt;
  const outras=[...new Set([...mistura(todas.filter(k=>k!==w)),...mistura(['house','water','friend','street','food','night','city','table'])].map(k=>inv?k:rev()[k]?.pt||dic?.[k]||''))].filter(v=>v&&v.toLowerCase()!==alvo.toLowerCase()).slice(0,3);
  el.innerHTML=`<div class="rvb">${topo}<p class="rc">${Math.min(feitas+1,T+errou.size)}ª pergunta, ${fila.length===1?'falta esta':'faltam '+fila.length}</p><h1 ${inv?'':'lang="en"'}>${esc(inv?x.pt:w)}</h1><p>${inv?'Como se diz em inglês?':'O que quer dizer?'}</p>${inv?'':'<button class="alt" data-o="">Ouvir</button>'}<fieldset>${mistura([alvo,...outras]).map(o=>`<button ${inv?'lang="en"':''}>${esc(o)}</button>`).join('')}<p aria-live="polite"></p></fieldset><button class="go rx" hidden>Próxima</button></div>`;
  const ou=el.querySelector('[data-o]');if(ou)ou.onclick=()=>Treino.diz(w);
  const f=el.querySelector('fieldset'),nx=el.querySelector('.rx');
  f.onclick=e=>{const b=e.target.closest('button');if(!b||f.dataset.done)return;f.dataset.done=1;const ok=b.textContent===alvo,r=rev();b.className=ok?'ok':'no';
   if(!ok)[...f.querySelectorAll('button')].find(q=>q.textContent===alvo).className='ok';
   const m=f.querySelector('p');m.className=ok?'good':'bad';m.innerHTML=(ok?'<b>✓ Você acertou!</b>':'<b>✗ Quase</b>')+`<span lang="en">${esc(w)}</span> = ${esc(x.pt)}.${x.ex?` <em lang="en">${esc(x.ex)}</em>`:''}`;
   const ja=errou.has(w);if(ok){Treino.som();if(!treino&&!ja&&r[w]){r[w].v=iso(GAP[Math.min(r[w].n+1,4)]);r[w].n++;por(R,r)}}
   else{errou.add(w);if(!treino&&r[w]){r[w].n=0;r[w].v=iso(1);por(R,r)}}
   fila.shift();if(!ok)fila.push(w);feitas++;nx.hidden=false;nx.focus({preventScroll:true});nx.scrollIntoView({block:'nearest'})};
  nx.onclick=passo};
 carrega().then(passo)}

/* ---------- Ditado ---------- */
const limpo=s=>s.toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).map(x=>x.replace(/^'+|'+$/g,'')).filter(Boolean);
function confere(frase,txt){const W=frase.split(/\s+/).filter(x=>limpo(x).length),a=W.map(x=>limpo(x).join(' ')),b=limpo(txt),n=a.length,m=b.length,C=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)C[i][j]=a[i]===b[j]?1+C[i+1][j+1]:Math.max(C[i+1][j],C[i][j+1]);
 const ok=Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j])ok[i++]=true,j++;else if(C[i+1][j]>=C[i][j+1])i++;else j++}
 const c=ok.filter(Boolean).length;return{W,ok,certo:c===n&&m===n,sobra:m-c}}
function ditado(el,p){
 const todas=p.paragraphs.flatMap((x,i)=>x.s?Treino.split(x.en).map((t,j)=>({t,i,j})):[]).filter(x=>{const n=x.t.split(' ').length;return n>=4&&n<=8&&!/\d|["“”-]/.test(x.t)});
 if(!p.audio||todas.length<5){el.hidden=true;return}
 let fr,k,c;
 const ini=()=>{el.innerHTML='<h2>Ditado</h2><p>O Lero lê uma frase e você escreve o que ouviu. São cinco frases curtas.</p><button data-d="go">Começar o ditado</button>';el.querySelector('button').onclick=()=>{fr=mistura(todas).slice(0,5);k=c=0;passo()}};
 const passo=()=>{
  if(k>=5){el.innerHTML='<h2>Ditado</h2>'+placar(c,5)+'<button>Fazer outro ditado</button>';el.querySelector('button').onclick=()=>{fr=mistura(todas).slice(0,5);k=c=0;passo()};el.scrollIntoView({block:'center'});return}
  const x=fr[k];el.innerHTML=`<h2>Ditado</h2><p>Frase ${k+1} de 5</p><div class="row"><button data-play-d>Ouvir</button><button data-l>Devagar</button></div><form><label for="dit">Escreva o que você ouviu:</label><input id="dit" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button>Conferir</button></form><div class="dr" aria-live="polite"></div>`;
  const inp=el.querySelector('input'),res=el.querySelector('.dr'),toca=l=>Treino.frase(p,x.i,x.j,l);
  el.querySelector('[data-play-d]').onclick=()=>toca(false);el.querySelector('[data-l]').onclick=()=>toca(true);toca(false);
  el.querySelector('form').onsubmit=e=>{e.preventDefault();if(!inp.value.trim()){inp.focus();return}if(res.dataset.f)return;res.dataset.f=1;inp.readOnly=true;e.target.querySelector('button').hidden=true;
   const r=confere(x.t,inp.value);if(r.certo){c++;Treino.som()}
   res.innerHTML=`<div class="t-res ${r.certo?'good':'warn'}"><h3>${r.certo?'✓ Certinho!':'Atenção, quase!'}</h3><p>${r.certo?'':'A frase é: '}<b lang="en" class="t-frase dfr">${r.W.map((w,i)=>`<span class="${r.ok[i]?'ok':'quase'}">${esc(w)}</span>`).join(' ')}</b></p>${!r.certo&&r.ok.every(Boolean)?'<p>Você escreveu palavras a mais.</p>':''}</div><button>${k<4?'Próxima frase':'Ver minha nota'}</button>`;
   res.querySelector('button').onclick=()=>{k++;passo()};res.querySelector('button').focus({preventScroll:true})}};
 ini()}
return{de,grava,lido,fala,selo,painel,limpa,carrega,busca,ficha,fecha,revisar,ditado,confere,placar,iso,vencidas}
})();
