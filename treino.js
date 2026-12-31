/* Treino de pronúncia do Dia Yes.
   Usa só recursos gratuitos do navegador: SpeechRecognition (ouvir) e speechSynthesis (falar). */
const Treino=(()=>{
'use strict';
/* ---------- 1. Comparar a fala com a frase ---------- */
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`]/g,"'").toLowerCase();
const NUM={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,
first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30};
const FULL={"let's":'let us',"it's":'it is',"he's":'he is',"she's":'she is',"that's":'that is',"what's":'what is',"who's":'who is',"there's":'there is',"here's":'here is',"where's":'where is',"how's":'how is',"can't":'can not',cannot:'can not',"won't":'will not',"i'm":'i am',
jr:'junior',dr:'doctor',mr:'mister',vs:'versus',kg:'kilos',kgs:'kilos',kilograms:'kilos',ok:'okay',metre:'meter',metres:'meters',favourite:'favorite',colour:'color',coloured:'colored',centre:'center',theatre:'theater',aluminium:'aluminum',grey:'gray'};
const HOM=['to too 2','1 won','4 for','8 ate','there their','see sea','new knew','no know','by buy bye','right write','here hear','our hour','weak week','wear where','whole hole','son sun','meet meat','red read','blue blew','be bee','i eye','piece peace','through threw','road rode','sail sale','tail tale','plane plain','made maid','night knight','weighs ways','weighed wade','rays raise','iron ion','flower flour','some sum','high hi','stairs stares','war wore'].map(x=>x.split(' '));
const eq=(a,b)=>a===b||HOM.some(g=>g.includes(a)&&g.includes(b));
// Transforma um texto em peças comparáveis; cada peça lembra de qual palavra veio (w)
function pieces(text){
 const words=text.split(/\s+/).filter(Boolean),raw=[];
 words.forEach((word,w)=>{
  let s=plain(word).replace(/^[^a-z0-9$]+/,'').replace(/[^a-z0-9%\-]+$/,'');
  if(/^[a-f]-$/.test(s))s=s[0]+' minus';
  s=s.replace(/(\d),(?=\d{3})/g,'$1').replace(/^(\d+):00$/,'$1').replace(/%/,' percent').replace(/&/,'and');
  if(s==="o'clock"||s==='oclock')return;
  s=FULL[s]||s.replace(/n't$/,' not').replace(/'re$/,' are').replace(/'ve$/,' have').replace(/'ll$/,' will').replace(/'d$/,' would');
  for(let t of s.split(/[\s\-–—\/]+/)){t=t.replace(/'/g,'').replace(/^(\d+)(st|nd|rd|th|s)$/,'$1');t=/^\$?\d+(\.\d+)?$/.test(t)?t:t.replace(/[^a-z0-9]/g,'');if(t)raw.push({t,w})}
 });
 // $365 million -> 365 million dollars
 for(let i=0;i<raw.length;i++)if(raw[i].t[0]==='$'){raw[i].t=raw[i].t.slice(1);const j=/^(thousand|million|billion)$/.test(raw[i+1]?.t)?i+2:i+1;raw.splice(j,0,{t:'dollars',w:raw[i].w})}
 // twenty eight -> 28, one hundred -> 100, nineteen oh four -> 1904
 const out=[];
 for(let i=0;i<raw.length;){
  if(!(raw[i].t in NUM)){out.push({t:raw[i].t,ws:[raw[i].w]});i++;continue}
  let v=NUM[raw[i].t],tot=0,ws=[raw[i].w],last=v,j=i+1;
  for(;j<raw.length;j++){const t=raw[j].t,n=NUM[t];
   if(t==='hundred'&&v>0&&v<100){v*=100;last=100}
   else if(t==='thousand'&&!tot){tot=v*1000;v=0;last=1000}
   else if(t==='and'&&last>=100&&raw[j+1]?.t in NUM){ws.push(raw[j].w);continue}
   else if(n!==undefined&&last>=100&&n<100){v+=n;last=n}
   else if(n!==undefined&&last>=20&&last<100&&last%10===0&&n<10&&n>0){v+=n;last=n}
   else if(n!==undefined&&v>=10&&v<100&&n>=10&&!tot){v=v*100+n;last=n}
   else if(t==='oh'&&v>=10&&v<100&&NUM[raw[j+1]?.t]<10){v=v*100+NUM[raw[++j].t];last=1;ws.push(raw[j-1].w)}
   else break;
   ws.push(raw[j].w)}
  out.push({t:String(tot+v),ws});i=j}
 return {words,p:out}}
function dist(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
const sim=(a,b)=>1-dist(a,b)/Math.max(a.length,b.length);
/* Devolve, para cada palavra da frase: ok | no | nome (nome próprio não reconhecido, não conta) */
function compare(target,heard,names=new Set()){
 const A=pieces(target),B=pieces(heard),a=A.p,b=B.p,n=a.length,m=b.length,C=[],F=[];
 for(let i=0;i<=n;i++){C[i]=[];F[i]=[];for(let j=0;j<=m;j++){
  if(!i&&!j){C[0][0]=0;continue}
  let c=1e9,f;const go=(v,k)=>{if(v<c-1e-9){c=v;f=k}};
  if(i&&j){const e=eq(a[i-1].t,b[j-1].t);go(C[i-1][j-1]+(e?0:1.3-.8*sim(a[i-1].t,b[j-1].t)),e?'=':'x')}
  if(i&&j>1&&a[i-1].t===b[j-2].t+b[j-1].t)go(C[i-1][j-2],'2');
  if(i>1&&j&&a[i-2].t+a[i-1].t===b[j-1].t)go(C[i-2][j-1],'1');
  if(i)go(C[i-1][j]+.8,'-');if(j)go(C[i][j-1]+.6,'+');
  C[i][j]=c;F[i][j]=f}}
 const st=a.map(()=>null);let i=n,j=m;
 while(i||j){const f=F[i][j];
  if(f==='=')st[--i]={ok:1},j--;else if(f==='x')st[--i]={ok:0,h:b[--j].t,prev:b[j-1]?.t};
  else if(f==='2')st[--i]={ok:1},j-=2;else if(f==='1')st[--i]={ok:1},st[--i]={ok:1},j--;
  else if(f==='-')st[--i]={ok:0,h:''};else j--}
 const words=A.words.map((w,k)=>{const mine=a.map((x,q)=>x.ws.includes(k)?{...st[q],t:x.t}:null).filter(Boolean),bad=mine.filter(x=>!x.ok),key=w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'');
  if(!bad.length)return{w,key,st:'ok'};
  if(names.has(key))return{w,key,st:'nome'};
  return{w,key,st:'no',t:bad[0].t,h:bad.map(x=>x.h).filter(Boolean).join(' ')}});
 const cnt=words.filter(x=>x.st!=='nome'),good=cnt.filter(x=>x.st==='ok').length;
 return{words,good,total:cnt.length,score:cnt.length?Math.round(100*good/cnt.length):(m?100:0)}}
/* Nomes próprios do texto: o navegador costuma errar, então não contam como erro */
const COMMON=new Set('I January February March April May June July August September October November December Monday Tuesday Wednesday Thursday Friday Saturday Sunday English Portuguese Brazil Brazilian American United States America Canada England New York City Christmas Big Apple Ball Three Two One Part Doctor Junior Iron Man Times Square Eve World Cup Day The Queen King President Earth Moon Sun Internet Olympics Star School University Park Street North South East West'.split(' '));
function findNames(p){const s=new Set(),low=new Set(p.paragraphs.flatMap(x=>x.en.match(/(?<![\p{L}-])\p{Ll}+/gu)||[]));for(const x of p.paragraphs)for(const f of split(x.en)){const w=f.split(/\s+/);w.forEach((q,i)=>{const k=q.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'');if(i&&/^\p{Lu}/u.test(k)&&k.length>1&&!COMMON.has(k)&&!/^I'/.test(k)&&!low.has(k.toLowerCase())&&!COMMON.has(k.replace(/['’]s$/,''))&&!/^Year/.test(k))s.add(k)})}return s}
const split=t=>t.split(/(?<=[.!?])\s+(?=[A-Z])/);

/* ---------- 2. Dicas para brasileiros ---------- */
const VOZ=new Set('the this that these those they them their there then than other another mother father brother together weather'.split(' '));
const IS=[['ship','sheep'],['live','leave'],['lives','leaves'],['this','these'],['it','eat'],['sit','seat'],['fill','feel'],['hit','heat'],['will','wheel'],['still','steal'],['rich','reach'],['chip','cheap'],['slip','sleep'],['bit','beat'],['big','beg'],['is','ease'],['his','hes'],['him','heem'],['in','een'],['city','seat'],['fit','feet'],['pick','peak'],['kid','keyed']];
const AE=[['man','men'],['bad','bed'],['and','end'],['sad','said'],['had','head'],['sat','set'],['pan','pen'],['band','bend'],['than','then'],['fans','fens'],['fan','fen'],['sand','send'],['ask','esk'],['last','lest']];
const PAL={building:'o "u" não é falado. Fica perto de "BIL-din".',buildings:'o "u" não é falado. Fica perto de "BIL-dins".',people:'o "o" não é falado. Fica perto de "PI-pol".',friend:'o "i" não é falado. Fica perto de "frend".',friends:'o "i" não é falado. Fica perto de "frends".',friendship:'o "i" de "friend" não é falado. Fica perto de "FREND-ship".',talk:'o "l" não é falado.',talked:'o "l" não é falado, e o final soa como "t".',walk:'o "l" não é falado.',would:'o "l" não é falado.',could:'o "l" não é falado.',should:'o "l" não é falado.',know:'o "k" não é falado.',listen:'o "t" não é falado.',write:'o "w" não é falado.',answer:'o "w" não é falado. Fica perto de "EN-ser".',island:'o "s" não é falado.',iron:'soa perto de "AI-ern", com o "r" no fim.',world:'enrole o "r" e termine com a língua no "l" e um "d" curto.',captain:'a força fica no começo: "KEP-ten".',captains:'a força fica no começo: "KEP-tens".',wear:'soa igual a "where".',weighs:'o "gh" não é falado. Soa igual a "ways".',weighed:'o "gh" não é falado. Soa igual a "wade".',high:'o "gh" não é falado. Soa igual a "hi".',laugh:'o "gh" soa como "f".',thousands:'comece com a língua entre os dentes, e depois "AU-zands".',wednesday:'o primeiro "d" não é falado. Fica perto de "UENZ-dei".',year:'comece com um som de "i" bem curto, e não com "ear".',years:'comece com um som de "i" bem curto, e não com "ears".'};
const pair=(L,a,b)=>L.some(([x,y])=>(x===a&&y===b)||(y===a&&x===b));
function tip(t,h){
 if(!t||/^\d/.test(t))return null;
 const one=h&&!h.includes(' ')?h:'';
 if(one){
  if(one===t+'s'||one===t+'es')return'você colocou um "s" a mais no final.';
  if(t===one+'s'||t===one+'es')return'faltou o som do "s" no final.';
  if(t===one+'ed'||t===one+'d'){const c=one.replace(/e$/,'').slice(-1),b=one;
   if(/[td]$/.test(b.replace(/e$/,'')))return'faltou o final do passado. Aqui o "ed" soa como uma sílaba a mais: "id".';
   if(/[pkfx]$/.test(b.replace(/e$/,''))||/(ss|sh|ch|c)$/.test(b.replace(/e$/,'')))return'faltou o final do passado. Aqui o "ed" soa só como um "t" curto.';
   return'faltou o final do passado. O "ed" é bem curto, quase só um "d".'}
  if(t.includes('th')&&!one.includes('th')&&['s','f','t','d','z','v',''].some(x=>sim(t.replace('th',x),one)>.55))
   return VOZ.has(t)?'no "th", ponha a ponta da língua entre os dentes e faça vibrar, como um "d" bem macio.':'no "th", ponha a ponta da língua entre os dentes e sopre. Não é "s", nem "f", nem "t".';
  if(pair(IS,t,one)||(t+'|'+one).match(/^(\w*)i(\w+)\|\1(ee|ea)\2$/))return IS.some(([x])=>x===t)||/i/.test(t)&&!/ee|ea/.test(t)?'aqui o "i" é curto e relaxado, quase um "ê". Não estique o som.':'aqui o som é um "i" longo. Estique e sorria um pouco: "iii".';
  if((t+'|'+one).match(/^(\w*)(ee|ea)(\w+)\|\1i\3$/))return'aqui o som é um "i" longo. Estique e sorria um pouco: "iii".';
  if(pair(AE,t,one))return AE.some(([x])=>x===t)?'abra mais a boca. É um som entre o "a" e o "é".':'a boca abre menos aqui. É um "é" simples.';
  if(t[0]==='h'&&!/^hou?r|^hono/.test(t)&&one[0]!=='h'&&(one[0]==='r'||sim(t.slice(1),one)>.6))return'o "h" é só um sopro leve, como um suspiro. Não some e não raspa.';
  if(t[0]==='r'&&/^[hw]/.test(one)&&sim(t.slice(1),one.slice(1))>.6)return'no "r" do começo, enrole a língua para trás sem encostar no céu da boca. Não é o "r" de "rato".';
  if(one===t+'y'||one===t+'ie'||one===t+'ey'||one===t+t.slice(-1)+'y'||one===t+t.slice(-1)+'ie')return'pare na última consoante. Não coloque um "i" no final.';
  if(/(ie|y|ey)$/.test(t)&&sim(t.replace(/(ie|ey|y)$/,''),one.replace(/e$/,''))>.9)return'faltou o som de "i" no final.';
  const mt=t.replace(/e$/,''),mh=one.replace(/e$/,'');
  if(/m$/.test(mt)&&/n$/.test(mh)&&sim(mt.slice(0,-1),mh.slice(0,-1))>.3)return'feche os lábios no "m" do final, como quem diz "hummm".';
  if(/n$/.test(mt)&&/m$/.test(mh)&&sim(mt.slice(0,-1),mh.slice(0,-1))>.3)return'no "n" do final, encoste a língua atrás dos dentes de cima e não feche os lábios.';
  if(/^t[^h]/.test(t)&&/^ch/.test(one))return'o "t" é seco, com a língua atrás dos dentes. Não vira "tch".';
  if(/^d/.test(t)&&/^(j|g)/.test(one))return'o "d" é seco, com a língua atrás dos dentes. Não vira "dj".';
 }
 return PAL[t]||null}

/* ---------- 3. Tela ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ua=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),AND=/Android/.test(ua),INAPP=/Instagram|FBAN|FBAV|WhatsApp|TikTok|Line\//i.test(ua)||(AND&&/; wv\)/.test(ua));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
// Baixa o áudio inteiro antes de tocar. Sem isso, em muitas hospedagens não dá para pular
// para o meio do arquivo e o navegador volta para o começo do texto.
const cache={};
const audio=u=>cache[u]||(cache[u]=u.startsWith('data:')?Promise.resolve(u):fetch(u).then(x=>{if(!x.ok)throw Error(x.status);return x.blob()}).then(b=>URL.createObjectURL(b.type.startsWith('audio')?b:new Blob([b],{type:'audio/mpeg'}))).catch(()=>{delete cache[u];return null}));
let dlg,P,names,pi=0,si=0,list=[],tries=0,rec=null,run=0,opened=false,voice=store.get('treino-reler',true),timers=[],seq=0;
const snd=new Audio();snd.preload='auto';let stopAt=0;
const $=s=>dlg.querySelector(s);
const best=()=>store.get('treino-'+P.slug,{});
snd.ontimeupdate=()=>{if(stopAt&&snd.currentTime>=stopAt)snd.pause()};
const poll=()=>{if(snd.paused)return;if(stopAt&&snd.currentTime>=stopAt-.02)snd.pause();else requestAnimationFrame(poll)};
snd.onplaying=()=>requestAnimationFrame(poll);
function quiet(){seq++;snd.pause();try{speechSynthesis.cancel()}catch{}}
const enVoice=()=>{try{const v=speechSynthesis.getVoices();return v.find(x=>/^en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))}catch{}};
try{speechSynthesis.getVoices()}catch{}
function tts(text,v,rate){return new Promise(ok=>{let t;const u=new SpeechSynthesisUtterance(text),end=()=>{clearTimeout(t);ok()};u.voice=v;u.lang=v.lang;u.rate=rate;u.onend=u.onerror=end;t=setTimeout(end,2500+text.length*160);tts.u=u;speechSynthesis.speak(u)})}
// Lê só a frase atual, do início ao fim dela. Devolve true quando conseguiu tocar.
async function sentence(slow){
 quiet();const my=seq,t=P.paragraphs[pi].s?.[si],text=list[si];
 if(P.audio&&t){
  const load=audio(P.audio);let slowLoad=setTimeout(()=>{if(my===seq)note('Carregando o áudio…')},400);
  const u=await load;clearTimeout(slowLoad);if(my!==seq)return false;if($('#t-vivo')?.textContent==='Carregando o áudio…')note('');
  if(u)try{
   if(snd.dataset.u!==u){snd.dataset.u=u;snd.src=u}
   if(snd.readyState<1)await new Promise((ok,no)=>{snd.addEventListener('loadedmetadata',ok,{once:true});snd.addEventListener('error',no,{once:true});setTimeout(no,6000)});
   if(my!==seq)return false;
   const from=Math.max(0,t[0]-.03);stopAt=t[1]+.12;snd.muted=false;snd.currentTime=from;snd.playbackRate=slow?.7:1;
   // Só toca se o navegador chegou mesmo ao ponto certo
   if(Math.abs(snd.currentTime-from)<.5){await snd.play();return true}
  }catch{}
  if(my!==seq)return false}
 const v=enVoice();if(v){tts(text,v,slow?.6:.9);return true}
 note('Não consegui tocar o áudio. Toque em Ouvir a frase.');return false}
async function word(w,all){const v=enVoice(),k=w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'');quiet();const my=seq;
 if(v)await tts(k,v,.6);else return sentence(true);
 if(all&&my===seq&&opened&&!rec)sentence(false)}
const note=t=>{$('#t-vivo').textContent=t};
function build(){
 dlg=document.createElement('dialog');dlg.id='treino';dlg.setAttribute('aria-label','Treinar pronúncia');document.body.append(dlg);
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
  if(a==='x')close();else if(a==='play')hush(),sentence(false);else if(a==='slow')hush(),sentence(true);
  else if(a==='falar')SR?(rec?finish():listen()):semVoz();else if(a==='next')next();else if(a==='word')hush(),word(b.dataset.w,b.classList.contains('no'));
  else if(a==='pt'){const p=$('.t-pt');p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)}
  else if(a==='voz'){voice=!voice;store.set('treino-reler',voice);b.textContent=vozT();if(!voice)quiet()}
  else if(a==='ok'){store.set('treino-aviso',1);draw()}
  else if(a==='copy')copy(b);else if(a==='again'){si=0;draw()}});
 addEventListener('popstate',()=>{if(opened)hide()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&opened){hush();quiet()}})}
const vozT=()=>'Reler a frase quando eu errar: '+(voice?'sim':'não');
function copy(b){const u=self!==top?'https://claude.ai/artifact/68SCs1rAocQVtyTGgvXtZF':location.href,ok=()=>{b.textContent='Link copiado'};const old=()=>{const i=document.createElement('textarea');i.value=u;dlg.append(i);i.select();let r=false;try{r=document.execCommand('copy')}catch{}i.remove();r?ok():note(u)};navigator.clipboard?.writeText?navigator.clipboard.writeText(u).then(ok,old):old()}
function open(p,i){if(!dlg)build();P=p;names=findNames(p);
 if(i==null){const b=best();i=p.paragraphs.findIndex((x,k)=>split(x.en).some((_,j)=>!((b[k+'.'+j]||0)>=80)));if(i<0)i=0}
 pi=i;si=0;opened=true;if(p.audio)audio(p.audio);history.pushState({treino:1},'');document.body.classList.add('treinando');draw();if(!dlg.open)dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}
function hide(){opened=false;hush();quiet();document.body.classList.remove('treinando');dlg.close?dlg.close():dlg.removeAttribute('open')}
function close(){if(history.state?.treino)history.back();else hide()}
function top(){return`<div class="t-top"><div><span>Parágrafo ${pi+1} de ${P.paragraphs.length}, frase ${Math.min(si+1,list.length)} de ${list.length}</span><button data-a="x">Fechar</button></div><progress max="${list.length}" value="${si}" aria-label="Progresso"></progress></div>`}
const words=r=>list[si].split(/\s+/).map((w,i)=>`<button data-a="word" data-w="${esc(w)}"${r?` class="${r.words[i].st}"`:''}>${esc(w)}</button>`).join(' ');
function draw(){
 hush();quiet();tries=0;list=split(P.paragraphs[pi].en);const x=P.paragraphs[pi];
 if(!store.get('treino-aviso',0)&&SR){dlg.innerHTML=top()+`<div class="t-body">${lero('reporter','g')}<h2 style="font-size:34px;margin-bottom:16px">Bora treinar a fala com o Lero</h2><p>Ouça a frase, toque em <b>Falar</b> e leia em voz alta. O site mostra quais palavras ele entendeu e dá dicas para as outras.</p><p>Na primeira vez, o navegador pede para usar o microfone. Toque em <b>Permitir</b>.</p><p>Para entender a fala, o navegador pode enviar o áudio a um servidor dele, como o do Google ou o da Apple. Este site não grava nem guarda a sua voz.</p><button class="t-next" data-a="ok">Entendi, começar</button></div>`;return}
 dlg.innerHTML=top()+`<div class="t-body"><p class="t-say">Leia em voz alta:</p><p class="t-frase" lang="en">${words()}</p><p class="t-mini">Toque em uma palavra para ouvir só ela.</p>
<div class="t-row"><button data-a="play">Ouvir a frase</button><button data-a="slow">Ouvir devagar</button></div>
<button id="t-falar" data-a="falar">Falar</button><p id="t-vivo" aria-live="polite"></p>
<div id="t-res" aria-live="polite">${SR&&INAPP?box('info','Abra no navegador','<p>Dentro de aplicativos como WhatsApp e Instagram, o microfone pode não funcionar. '+where()+'</p>'+CP):''}</div>
<button class="t-next alt" data-a="next">${SR?'Pular frase':'Próxima frase'}</button>
<div class="t-op"><button data-a="pt" aria-expanded="false">Ver parágrafo em português</button>${SR?`<button data-a="voz">${vozT()}</button>`:''}</div><p class="t-pt" hidden>${esc(x.pt)}</p></div>`;
 dlg.scrollTop=0}
const CP='<p><button data-a="copy">Copiar o link</button></p>';
const where=l=>{const t=IOS?'abra esta página no Safari.':'abra esta página no Chrome.';return l?t:t[0].toUpperCase()+t.slice(1)};
const lero=(n,c='')=>`<img class="t-lero ${c}" src="lero/${n}.webp" alt="">`;
const box=(c,h,b,l)=>`<div class="t-res ${c}">${l?lero(l):''}<h3>${h}</h3>${b}</div>`;
function hush(){run++;timers.forEach(clearTimeout);timers=[];if(rec){const r=rec;rec=null;try{r.abort()}catch{}}btn(false)}
function btn(on){const b=dlg?.querySelector('#t-falar');if(!b)return;b.classList.toggle('rec',on);b.textContent=on?'Parar':tries?'Tentar de novo':'Falar'}
// Junta os resultados sem repetir (o Android às vezes manda a mesma fala duas vezes)
function join(res){let acc='';for(const r of res){const t=(r[0]?.transcript||'').trim();if(!t)continue;const a=acc.toLowerCase(),b=t.toLowerCase();if(b.startsWith(a))acc=t;else if(!a.endsWith(b))acc+=' '+t}return acc.trim()}
function semVoz(){hush();quiet();$('#t-res').innerHTML=box('info','Aqui o microfone não funciona','<p>Você deve estar dentro de um aplicativo, como o do Claude ou o WhatsApp, ou em um navegador sem reconhecimento de voz.</p><p>Copie o link, '+(IOS?'abra o Safari':'abra o Chrome')+' e cole na barra de endereço.</p>'+CP);$('#t-res').scrollIntoView({block:'center'})}
let heard='',fail='',fin=null;
function listen(){
 hush();quiet();const my=run,r=new SR();heard='';fail='';
 r.lang='en-US';r.interimResults=true;r.continuous=!AND&&!IOS;r.maxAlternatives=1;
 let sil;const done=()=>{if(my!==run)return;const h=heard,f=fail;tries++;hush();h?result(h):problem(f)};
 fin=()=>{try{r.stop()}catch{}timers.push(setTimeout(done,1500))};
 r.onstart=()=>{if(my===run)note('Estou ouvindo. Pode falar.')};
 r.onresult=e=>{if(my!==run)return;heard=join(e.results)||heard;note(heard);clearTimeout(sil);timers.push(sil=setTimeout(finish,2500))};
 r.onerror=e=>{if(my===run){fail=e.error;if(/not-allowed|service/.test(fail))heard=''}};
 r.onend=done;rec=r;btn(true);note('Preparando o microfone…');$('#t-res').innerHTML='';$('.t-frase').innerHTML=words();
 timers.push(setTimeout(finish,Math.min(30000,9000+list[si].split(' ').length*900)));
 try{r.start()}catch{fail='start';done()}}
function finish(){if(rec&&fin){const f=fin;fin=null;note('Conferindo…');f()}}
function problem(f){note('');
 const help=IOS?'No iPhone: Ajustes, Apps, Safari, Microfone, e escolha Permitir.':AND?'No Android: toque no ícone ao lado do endereço da página, depois em Permissões, e libere o microfone.':'No computador: clique no ícone ao lado do endereço da página e libere o microfone.';
 const m={'not-allowed':['O microfone está bloqueado','<p>'+help+' Depois, recarregue a página.</p>'+(INAPP||IOS?'<p>Se já estiver liberado, '+where(1)+(IOS?' Confira também se a Siri ou o Ditado está ativado nos Ajustes.':'')+'</p>':'')],
  'service-not-allowed':['O reconhecimento de voz está desligado',IOS?'<p>Ative a Siri ou o Ditado nos Ajustes do iPhone e tente de novo.</p>':'<p>Este navegador não liberou o reconhecimento de voz. Para usar, '+where(1)+'</p>'],
  'audio-capture':['Não achei um microfone','<p>Confira se ele está conectado e se outro aplicativo não está usando.</p>'],
  network:['O reconhecimento de voz não respondeu','<p>Confira a internet e tente de novo. Se continuar, '+where(1)+'</p>'],
  'language-not-supported':['O inglês não está disponível aqui','<p>Para treinar, '+where(1)+'</p>']}[f]||['Não ouvi nada','<p>Chegue mais perto do microfone, toque em <b>Tentar de novo</b> e fale logo depois.</p>'];
 $('#t-res').innerHTML=box('info',...m)}
function result(h){
 const r=compare(list[si],h,names),bad=r.words.filter(x=>x.st==='no'),nm=r.words.some(x=>x.st==='nome'),b=best(),k=pi+'.'+si;note('');
 b[k]=Math.max(b[k]||0,r.score);store.set('treino-'+P.slug,b);
 $('.t-frase').innerHTML=words(r);
 const nome=nm?'<p>Nome próprio em cinza não conta, porque o navegador costuma errar nomes.</p>':'';
 if(!bad.length)$('#t-res').innerHTML=box('good','Certo!',`<p>O site entendeu todas as palavras.</p>${nome}`,'viva');
 else{const n=bad.length,many=r.score<50;
  $('#t-res').innerHTML=box('bad',many?'Vamos tentar de novo':`Quase! Você errou ${n===1?'uma palavra':n+' palavras'}`,
   `<p>A frase é: <b lang="en">${esc(list[si])}</b></p><p>Eu entendi: <span lang="en">${esc(h)}</span></p><p class="t-re"><button data-a="play">Ouvir a frase inteira</button><button data-a="slow">Devagar</button></p>${nome}${tries>=3?'<p>O navegador também pode ter se enganado. Se você acha que falou bem, siga em frente.</p>':''}${many?'<p>Ouça a frase devagar e leia de novo, sem pressa.</p>':`<ul>${bad.slice(0,3).map(x=>{const t=tip(x.t,x.h);return`<li><b lang="en">${esc(x.key)}</b>: ${x.h?`entendi <span lang="en">“${esc(x.h)}”</span>.`:'não ouvi esta palavra.'}${t?`<br>Dica: ${esc(t)}`:x.h?'<br>Ouça devagar e repita.':''}<br><button data-a="word" data-w="${esc(x.key)}">Ouvir “${esc(x.key)}”</button></li>`}).join('')}</ul>${n>3?'<p>As outras palavras estão em vermelho na frase.</p>':''}`}`,'forca');
  if(voice)correct()}
 const nx=$('.t-next');nx.textContent='Próxima frase';nx.classList.toggle('alt',bad.length>0);
 dlg.querySelector('#t-falar').scrollIntoView({block:'center'})}
// Depois de um erro, relê a frase inteira e devolve a vez para a pessoa
async function correct(){quiet();const my=seq,go=run;await new Promise(ok=>setTimeout(ok,500));
 if(my!==seq||go!==run||!opened||rec)return;
 if(await sentence(false)&&go===run)note('Ouça a frase inteira. Depois, toque em Tentar de novo.')}
function next(){hush();quiet();
 if(si+1<list.length){si++;draw();return}
 const b=best(),sc=list.map((_,j)=>b[pi+'.'+j]),ok=sc.filter(x=>x>=80).length;
 si=list.length;const more=pi+1<P.paragraphs.length;
 dlg.innerHTML=top()+`<div class="t-body">${lero(ok*2>=list.length||!SR?'viva':'forca','g')}<h2 style="font-size:36px;margin-bottom:14px">Parágrafo terminado</h2><p style="font-size:19px">${SR?`Você foi bem em <b>${ok} de ${list.length}</b> ${list.length===1?'frase':'frases'} deste parágrafo.`:'Você passou por todas as frases deste parágrafo.'}</p><div class="t-row">${more?'<button data-a="np" style="background:var(--c);color:#0c0c0c">Próximo parágrafo</button>':''}<button data-a="again">Repetir este</button><button data-a="x">Voltar ao texto</button></div></div>`;
 const np=$('[data-a=np]');if(np)np.onclick=()=>{pi++;si=0;draw()};dlg.scrollTop=0}
return{open,audio,compare,tip,findNames,split}
})();
