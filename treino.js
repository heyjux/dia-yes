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
// Som parecido: junta letras que o navegador costuma trocar quando ouve sotaque brasileiro
const som=s=>s.replace(/^kn/,'n').replace(/^wr/,'r').replace(/ph/g,'f').replace(/gh/g,'').replace(/[cst]h/g,x=>x==='th'?'t':'C').replace(/c(?=[eiy])/g,'s').replace(/[cq]|ck/g,'k').replace(/z/g,'s').replace(/d/g,'t').replace(/v/g,'f').replace(/b/g,'p').replace(/g/g,'k').replace(/j/g,'C').replace(/m/g,'n').replace(/[aeiouyh]/g,'').replace(/(.)\1+/g,'$1');
const NSOM={1:'on',3:'tree free',5:'file fire',6:'sick sicks',8:'hate',9:'mine',10:'then tan'};
function soft(a,b){
 if(/\d/.test(a))return(NSOM[a]||'').split(' ').includes(b);
 if(/\d/.test(b)||a.length<2||b.length<2)return false;
 const v=sim(a,b),k=som(a);
 return(k&&k===som(b)&&v>=.5)||(Math.min(a.length,b.length)>=4&&v>=.75)||[[a,b],[b,a]].some(([x,y])=>y.length>2&&['s','es','d','ed'].some(e=>x===y+e))}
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
/* Devolve, para cada palavra da frase: ok | quase (som parecido, vale) | no | nome (nome próprio não reconhecido, não conta) */
function compare(target,heard,names=new Set()){
 const A=pieces(target),B=pieces(heard),a=A.p,b=B.p,n=a.length,m=b.length,C=[],F=[];
 for(let i=0;i<=n;i++){C[i]=[];F[i]=[];for(let j=0;j<=m;j++){
  if(!i&&!j){C[0][0]=0;continue}
  let c=1e9,f;const go=(v,k)=>{if(v<c-1e-9){c=v;f=k}};
  if(i&&j){const x=a[i-1].t,y=b[j-1].t,e=eq(x,y),q=!e&&soft(x,y);go(C[i-1][j-1]+(e?0:q?.3:1.3-.8*sim(x,y)),e?'=':q?'~':'x')}
  if(i&&j>1&&a[i-1].t===b[j-2].t+b[j-1].t)go(C[i-1][j-2],'2');
  if(i>1&&j&&a[i-2].t+a[i-1].t===b[j-1].t)go(C[i-2][j-1],'1');
  if(i)go(C[i-1][j]+.8,'-');if(j)go(C[i][j-1]+.6,'+');
  C[i][j]=c;F[i][j]=f}}
 const st=a.map(()=>null);let i=n,j=m;
 while(i||j){const f=F[i][j];
  if(f==='=')st[--i]={ok:1},j--;else if(f==='x'||f==='~')st[--i]={ok:f==='~'?.5:0,h:b[--j].t};
  else if(f==='2')st[--i]={ok:1},j-=2;else if(f==='1')st[--i]={ok:1},st[--i]={ok:1},j--;
  else if(f==='-')--i,st[i]={ok:/^(a|an|the)$/.test(a[i].t)&&m?1:0,h:''};else j--}
 const words=A.words.map((w,k)=>{const mine=a.map((x,q)=>x.ws.includes(k)?{...st[q],t:x.t}:null).filter(Boolean),bad=mine.filter(x=>!x.ok),key=w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'');
  if(!bad.length){const q=mine.find(x=>x.ok<1);return q?{w,key,st:'quase',t:q.t,h:q.h}:{w,key,st:'ok'}}
  if(names.has(key))return{w,key,st:'nome'};
  return{w,key,st:'no',t:bad[0].t,h:bad.map(x=>x.h).filter(Boolean).join(' ')}});
 const cnt=words.filter(x=>x.st!=='nome'),good=cnt.filter(x=>x.st!=='no').length;
 return{words,heard,good,total:cnt.length,score:cnt.length?Math.round(100*good/cnt.length):(m?100:0)}}
/* O navegador dá vários palpites para a mesma fala. Uma palavra vale se aparecer no lugar certo em qualquer um deles */
function judge(target,hyps,names){
 const all=[...hyps].map(h=>compare(target,h,names));let b=all[0];for(const x of all)if(x.score>b.score)b=x;
 const words=b.words.map((w,i)=>w.st==='ok'?w:all.map(x=>x.words[i]).find(x=>x.st==='ok')||(w.st==='no'?all.map(x=>x.words[i]).find(x=>x.st==='quase'):0)||w);
 const c=words.filter(x=>x.st!=='nome'),good=c.filter(x=>x.st!=='no').length;
 return{words,heard:b.heard,good,total:c.length,score:c.length?Math.round(100*good/c.length):b.score}}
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
const cache={},raw={};
const bytes=u=>raw[u]||(raw[u]=fetch(u).then(x=>{if(!x.ok)throw Error(x.status);return x.arrayBuffer()}).then(b=>new Uint8Array(b)).catch(()=>{delete raw[u];return null}));
// Endereço do áudio inteiro, usado pelo botão Ouvir do texto
const audio=u=>cache[u]||(cache[u]=bytes(u).then(b=>{if(!b){delete cache[u];return null}return URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))}));
// Recorta do mp3 só o pedaço de uma frase. Assim o treino nunca consegue tocar o resto do texto.
const BR={1:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],2:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]};
function frames(b){
 if(b.fr)return b.fr;const f=[];let i=0,t=0;
 if(b[0]===73&&b[1]===68&&b[2]===51)i=10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9]);
 while(i+4<b.length){
  const v=b[i+1]>>3&3,br=BR[v===3?1:2][b[i+2]>>4],sr=[44100,48000,32000][b[i+2]>>2&3]/(v===3?1:v===2?2:4);
  if(b[i]!==255||(b[i+1]&0xE6)!==0xE2||v===1||!br||!sr){i++;continue}
  const n=Math.floor((v===3?144:72)*br*1000/sr)+(b[i+2]>>1&1),tag=!f.length&&!t&&/Xing|Info/.test(String.fromCharCode(...b.subarray(i,i+48)));
  if(!tag){f.push([t,i,i+n]);t+=(v===3?1152:576)/sr}else t=0;
  i+=n}
 return b.fr=f}
function cut(b,t0,t1){const f=frames(b).filter(x=>x[0]>=t0-.17&&x[0]<=t1+.24);return f.length?new Blob([b.subarray(f[0][1],f[f.length-1][2])],{type:'audio/mpeg'}):null}
let dlg,P,names,pi=0,si=0,list=[],tries=0,rec=null,run=0,opened=false,voice=store.get('treino-reler',true),timers=[],seq=0;
const snd=new Audio();snd.preload='auto';snd.preservesPitch=true;
function play(blob,rate){if(IOS)return playIOS(blob,rate||1);const old=snd.dataset.u,u=URL.createObjectURL(blob);snd.dataset.u=u;snd.src=u;if(old)URL.revokeObjectURL(old);snd.defaultPlaybackRate=snd.playbackRate=rate||1;return snd.play()}
let ctx,fonte;
const abreCtx=()=>{ctx||(ctx=new(window.AudioContext||window.webkitAudioContext)());return ctx.state==='running'?Promise.resolve():ctx.resume()};
// Estica o som sem mudar o tom da voz, para o botão Ouvir devagar
function estica(x,sr,rate){const H=Math.round(sr*.02),W=H*2,Z=Math.round(sr*.008),n=Math.floor((x.length-W-Z)/(H*rate)),o=new Float32Array((n+1)*H+W);let p=0;
 for(let k=0;k<n;k++){let q=Math.round(k*H*rate);if(k){let b=-1e9,z=q;for(let d=-Z;d<=Z;d+=2){const s=q+d;if(s<0)continue;let c=0;for(let i=0;i<H;i+=4)c+=x[s+i]*(x[p+H+i]||0);if(c>b){b=c;z=s}}q=z}
  for(let i=0;i<W&&q+i<x.length;i++)o[k*H+i]+=x[q+i]*(.5-.5*Math.cos(Math.PI*2*i/W));p=q}
 return o}
async function playIOS(blob,rate){const my=seq,ab=await blob.arrayBuffer();await Promise.race([abreCtx(),new Promise((_,no)=>setTimeout(()=>no(Error('som')),1500))]);
 const b=await new Promise((ok,no)=>{const q=ctx.decodeAudioData(ab,ok,no);q?.catch?.(()=>{})});if(my!==seq)return;
 let bf=b;if(rate<1){const y=estica(b.getChannelData(0),b.sampleRate,rate);bf=ctx.createBuffer(1,y.length,b.sampleRate);bf.getChannelData(0).set(y)}
 para();const f=fonte=ctx.createBufferSource();f.buffer=bf;f.connect(ctx.destination);f.onended=()=>{if(fonte===f){fonte=null;ctx.suspend().catch(()=>{})}};f.start()}
function para(){if(fonte){const f=fonte;fonte=null;try{f.stop()}catch{}}}
// Sons feitos na hora, sem arquivo: notas = [frequência, início]
function wav(notes,dur){const R=22050,n=Math.round(R*dur),d=new DataView(new ArrayBuffer(44+n*2)),S=(o,x)=>[...x].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));
 S(0,'RIFF');d.setUint32(4,36+n*2,true);S(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,R,true);d.setUint32(28,R*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);S(36,'data');d.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const t=i/R;let v=0;for(const[f,s]of notes){const x=t-s;if(x>0)v+=Math.min(1,x/.006)*Math.exp(-x*7)*(Math.sin(6.2832*f*x)+.35*Math.sin(12.566*f*x)*Math.exp(-x*6)+.15*Math.sin(18.85*f*x)*Math.exp(-x*12))}
  d.setInt16(44+i*2,Math.max(-1,Math.min(1,v*.5*Math.min(1,(dur-t)/.05)))*32767,true)}
 return new Blob([d.buffer],{type:'audio/wav'})}
let mudo;
const NOTAS={certo:[[[784,0],[988,.09],[1568,.18]],.85],meio:[[[659,0],[659,.16]],.6]},pronto={};
// Deixa os sons curtos prontos na memória, para tocarem no mesmo instante do acerto
const prepara=()=>{for(const k in NOTAS)if(!pronto[k])wav(...NOTAS[k]).arrayBuffer().then(b=>new Promise((ok,no)=>{const q=ctx.decodeAudioData(b,ok,no);q?.catch?.(()=>{})})).then(b=>pronto[k]=b).catch(()=>{})};
async function bip(k){const my=seq;
 try{if(!pronto[k])throw 0;await Promise.race([abreCtx(),new Promise((_,no)=>setTimeout(no,700))]);if(my!==seq)return;
  para();const f=fonte=ctx.createBufferSource();f.buffer=pronto[k];f.connect(ctx.destination);f.onended=()=>{if(fonte===f){fonte=null;if(IOS)ctx.suspend().catch(()=>{})}};f.start()}
 catch{if(my===seq)play(wav(...NOTAS[k])).catch(()=>{})}}
const ding=()=>bip('certo'),meio=()=>bip('meio');
// O celular só deixa tocar som depois de um toque: aproveita o toque em Falar para liberar
let solto=false;const unlock=()=>{try{abreCtx().then(()=>{if(IOS&&!fonte)ctx.suspend()}).catch(()=>{});prepara()}catch{}if(IOS)return;if(!solto)play(mudo||(mudo=wav([],.06))).then(()=>{solto=true}).catch(()=>{})};
const $=s=>dlg.querySelector(s);
const best=()=>store.get('treino-'+P.slug,{});
function quiet(){seq++;snd.pause();para();try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch{}}
const enVoice=()=>{try{const v=speechSynthesis.getVoices();return v.find(x=>/^en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))}catch{}};
try{speechSynthesis.getVoices()}catch{}
function tts(text,v,rate){return new Promise(ok=>{let t;const u=new SpeechSynthesisUtterance(text),end=()=>{clearTimeout(t);ok()};u.voice=v;u.lang=v.lang;u.rate=rate;u.onend=u.onerror=end;t=setTimeout(end,2500+text.length*160);tts.u=u;speechSynthesis.speak(u)})}
// Lê só a frase que está na tela. Devolve true quando conseguiu tocar.
const sentence=slow=>frase(P,pi,si,slow);
async function frase(P,pi,si,slow){
 quiet();const my=seq,t=P.paragraphs[pi].s?.[si],text=split(P.paragraphs[pi].en)[si];
 if(P.audio&&t){
  const slowLoad=setTimeout(()=>{if(my===seq)note('Carregando o áudio…')},400),b=await bytes(P.audio);clearTimeout(slowLoad);if(my!==seq)return false;if(dlg&&$('#t-vivo')?.textContent==='Carregando o áudio…')note('');
  const c=b&&cut(b,t[0],t[1]);
  if(c)try{await play(c,slow?.7:1);return true}catch{}
  if(my!==seq)return false}
 const v=enVoice();if(v){tts(text,v,slow?.6:.9);return true}
 note('Não consegui tocar o áudio. Toque em Ouvir a frase.');return false}
async function word(w){const v=enVoice(),k=w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'');quiet();
 if(v)await tts(k,v,.6);else return sentence(true)}
const note=t=>{const e=dlg?.querySelector('#t-vivo');if(e)e.textContent=t};
const diz=w=>{quiet();const v=enVoice();if(v)tts(w,v,.7)};
const toque=()=>{quiet();try{abreCtx().catch(()=>{});prepara()}catch{}ding()};
function build(){
 dlg=document.createElement('dialog');dlg.id='treino';dlg.setAttribute('aria-label','Treinar pronúncia');document.body.append(dlg);
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
  if(a==='x')close();else if(a==='play')hush(),sentence(false);else if(a==='slow')hush(),sentence(true);
  else if(a==='falar')SR?(rec?finish():listen()):semVoz();else if(a==='next')next();else if(a==='word')hush(),word(b.dataset.w);
  else if(a==='pt'){const p=$('.t-pt');p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)}
  else if(a==='voz'){voice=!voice;store.set('treino-reler',voice);b.textContent=vozT();if(!voice)quiet()}
  else if(a==='ok'){store.set('treino-aviso',1);draw()}
  else if(a==='copy')copy(b);else if(a==='again'){si=0;notas={};fila=null;draw()}else if(a==='refazer'){fila=list.map((_,i)=>i).filter(i=>(notas[i]||0)<1);si=fila.shift();draw()}});
 dlg.addEventListener('submit',e=>{e.preventDefault();porTeclado()});
 addEventListener('popstate',()=>{if(opened)hide()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&opened){hush(true);quiet()}})}
const vozT=()=>'Ler a frase quando eu errar: '+(voice?'sim':'não');
function copy(b){const u=self!==top?'https://claude.ai/artifact/68SCs1rAocQVtyTGgvXtZF':location.href,ok=()=>{b.textContent='Link copiado'};const old=()=>{const i=document.createElement('textarea');i.value=u;dlg.append(i);i.select();let r=false;try{r=document.execCommand('copy')}catch{}i.remove();r?ok():note(u)};navigator.clipboard?.writeText?navigator.clipboard.writeText(u).then(ok,old):old()}
function open(p,i){if(!dlg)build();unlock();P=p;names=findNames(p);
 if(i==null){const b=best();i=p.paragraphs.findIndex((x,k)=>split(x.en).some((_,j)=>!((b[k+'.'+j]||0)>=80)));if(i<0)i=0}
 pi=i;si=0;notas={};fila=null;opened=true;if(p.audio)audio(p.audio);history.pushState({treino:1},'');document.body.classList.add('treinando');draw();if(!dlg.open)dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}
function hide(){opened=false;hush(true);quiet();document.body.classList.remove('treinando');dlg.close?dlg.close():dlg.removeAttribute('open')}
function close(){if(history.state?.treino)history.back();else hide()}
function top(){return`<div class="t-top"><div><span>Parágrafo ${pi+1} de ${P.paragraphs.length}, frase ${Math.min(si+1,list.length)} de ${list.length}</span><button data-a="x">Fechar</button></div><progress max="${list.length}" value="${si}" aria-label="Progresso"></progress></div>`}
const words=r=>list[si].split(/\s+/).map((w,i)=>`<button data-a="word" data-w="${esc(w)}"${r?` class="${r.words[i].st}"`:foco.has(i)?' class="quase"':''}>${esc(w)}</button>`).join(' ');
function draw(){
 certo='';foco=new Set();hush();quiet();tries=0;list=split(P.paragraphs[pi].en);const x=P.paragraphs[pi];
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
// Sessão do microfone que ainda não terminou. No iPhone, cortar uma sessão no meio pode deixar as próximas surdas:
// lá a gente só para de prestar atenção nela e espera acabar sozinha.
let viva=null,usos=0,surdos=0,suja=false; // suja: a página tocou áudio antes do microfone
const espera=(p,ms)=>Promise.race([p,new Promise(ok=>setTimeout(ok,ms))]),livre=ms=>viva?espera(viva.fim,ms):Promise.resolve();
const corta=()=>{if(viva)try{viva.r.abort()}catch{}};
function hush(forte){run++;timers.forEach(clearTimeout);timers=[];rec=null;if(forte||!IOS)corta();btn(false)}
// No iPhone, uma fala curta antes de abrir o microfone faz ele voltar a ouvir
const aviso=()=>{const v=enVoice();return v?espera(tts('Go!',v,1),1800):Promise.resolve()};
// Resultado: 'certo' (verde), 'atencao' (amarelo) ou 'erro' (vermelho). Depois dele, os dois botões ficam juntos embaixo do aviso.
let certo='',foco=new Set(),notas={},fila=null; // notas: 1 certo, .5 quase, 0 errou; fila: frases para refazer
function botoes(v){certo=v;if(v)notas[si]=Math.max(notas[si]||0,{certo:1,atencao:.5,erro:0}[v]);const f=$('#t-falar'),n=$('.t-next');if(!f||!n)return;f.classList.toggle('sec',v==='certo');n.classList.toggle('vai',v==='certo');n.classList.toggle('alt',v!=='certo');
 if(v==='certo')n.after(f);else if(v)n.before(f);else $('#t-vivo').before(f);btn(false)}
function btn(on){const b=dlg?.querySelector('#t-falar');if(!b)return;b.classList.toggle('rec',on);b.textContent=on?'Parar':certo==='certo'?'Falar outra vez':tries?'Tentar de novo':'Falar'}
// Junta os resultados sem repetir (o Android às vezes manda a mesma fala duas vezes)
function join(res,i=0){let acc='';for(const r of res){const t=((r[i]||r[0])?.transcript||'').trim();if(!t)continue;const a=acc.toLowerCase(),b=t.toLowerCase();if(b.startsWith(a))acc=t;else if(!a.endsWith(b))acc+=' '+t}return acc.trim()}
function semVoz(){hush();quiet();$('#t-res').innerHTML=box('info','Aqui o microfone não funciona','<p>Você deve estar dentro de um aplicativo, como o do Claude ou o WhatsApp, ou em um navegador sem reconhecimento de voz.</p><p>Copie o link, '+(IOS?'abra o Safari':'abra o Chrome')+' e cole na barra de endereço.</p>'+CP)+TEC;$('#t-res').scrollIntoView({block:'center'})}
let heard='',fail='',fin=null,hyps=new Set();
function listen(){
 hush();quiet();if(certo)botoes('');
 const my=run,alvo=list[si],tam=pieces(alvo).p.length;let prev=[''],sil,over=false,voltas=0,vazias=0;heard='';fail='';hyps=new Set();
 const done=()=>{if(my!==run)return;const h=heard,f=fail;tries++;hush(!h);if(h){surdos=0;result()}else problem(f)};
 fin=()=>{over=true;if(!IOS)try{rec?.stop()}catch{}timers.push(setTimeout(done,IOS?60:heard?1500:2500))};
 const denovo=(ms,n=0)=>{const vai=()=>{if(my!==run)return;if(over)return done();try{start()}catch{n<3?denovo(300,n+1):done()}};ms?timers.push(setTimeout(vai,ms)):vai()};
 const start=()=>{
  const r=new SR();let cur=null,acabou;const eu={r,fim:new Promise(ok=>acabou=ok)};r.lang='en-US';r.interimResults=true;r.continuous=!AND&&!IOS;r.maxAlternatives=5;
  r.onstart=()=>{if(my!==run||rec!==r||over)return;btn(true);if(!heard)note('Estou ouvindo. Pode falar.');
   // Microfone aberto e nada chega: no iPhone, é a falha conhecida do sistema
   if(IOS)timers.push(setTimeout(()=>{if(my===run&&!heard){fail='surdo';over=true;done()}},9000))};
  r.onresult=e=>{if(my!==run)return;
   cur=[0,1,2,3,4].map(i=>((prev[i]??prev[0])+' '+join(e.results,i)).trim());if(!cur[0])return;
   cur.forEach(h=>hyps.add(h));heard=cur[0];note(heard);clearTimeout(sil);if(over)return;
   // Já entendeu a frase toda: confere na hora. Se ainda falta, espera quem lê devagar.
   const ws=judge(alvo,hyps,names).words,ok=!ws.some(x=>x.st==='no');
   // Tudo certo: mostra e toca o som já, sem esperar o navegador fechar o microfone
   if(!ws.some(x=>x.st==='no'||x.st==='quase')){over=true;done();return}
   timers.push(sil=setTimeout(finish,ok?500:pieces(heard).p.length>=tam?1400:3200))};
  r.onerror=e=>{if(my===run&&e.error!=='aborted'){fail=e.error;if(!voltas&&/not-allowed|service/.test(fail))heard=''}};
  // O celular para de ouvir na primeira pausa. Se a frase não acabou, volta a ouvir e junta as partes.
  r.onend=()=>{if(viva===eu)viva=null;acabou();if(my!==run||rec!==r)return;if(cur)prev=cur;
   const leve=!fail||fail==='no-speech';
   // Terminou sem ouvir nada (microfone ainda ocupado, ou a pessoa demorou a falar): tenta de novo sozinho
   if(!over&&!heard&&leve&&vazias<(IOS?1:3)){vazias++;fail='';IOS?aviso().then(()=>denovo(0)):denovo(250);return}
   if(!over&&!IOS&&heard&&!fail&&voltas<4&&pieces(heard).p.length<tam){voltas++;denovo(0);return}
   done()};
  rec=r;r.start();viva=eu;usos++};
 timers.push(setTimeout(finish,IOS?24000:Math.min(40000,10000+tam*1200)));
 note('Preparando o microfone…');$('#t-res').innerHTML='';$('.t-frase').innerHTML=words();$('#t-falar').scrollIntoView({block:'nearest'});
 $('#t-falar').textContent='Espere um instante…';
 // Nunca abre o microfone enquanto a vez anterior não terminou de verdade
 if(viva)livre(IOS?4000:900).then(()=>{if(my!==run)return;if(viva)corta();return livre(700)}).then(()=>{if(my!==run)return;viva=null;return IOS&&aviso()}).then(()=>denovo(0));
 else if(IOS&&(usos||suja))aviso().then(()=>denovo(0));
 else denovo(0)}
function finish(){if(rec&&fin){const f=fin;fin=null;note('Conferindo…');f()}}
const TEC=`<form class="t-dit"><label for="t-tec"><b>Outro jeito:</b> toque aqui, depois no microfone do <b>teclado</b>, e leia a frase. O teclado precisa estar em inglês.</label><input id="t-tec" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Fale ou escreva a frase"><button>Conferir</button></form>`;
function porTeclado(){const v=$('#t-tec').value.trim();if(!v){$('#t-tec').focus();return}hush();quiet();heard=v;hyps=new Set([v]);tries++;result()}
function problem(f){note('');if(f==='surdo')surdos++;
 const help=IOS?'No iPhone: Ajustes, Apps, Safari, Microfone, e escolha Permitir.':AND?'No Android: toque no ícone ao lado do endereço da página, depois em Permissões, e libere o microfone.':'No computador: clique no ícone ao lado do endereço da página e libere o microfone.';
 const m={surdo:['O iPhone parou de mandar a sua voz','<p>O microfone abriu, mas nenhum som chegou aqui. É uma falha do próprio iPhone, e não da sua pronúncia.</p>'+(surdos>1?'<p>Para voltar ao normal, feche o navegador por completo e abra de novo, ou espere uns 2 minutos.</p>':'<p>Toque em <b>Tentar de novo</b>, espere a voz dizer <b lang="en">“Go!”</b> e fale.</p>')],
  'not-allowed':['O microfone está bloqueado','<p>'+help+' Depois, recarregue a página.</p>'+(INAPP||IOS?'<p>Se já estiver liberado, '+where(1)+(IOS?' Confira também se a Siri ou o Ditado está ativado nos Ajustes.':'')+'</p>':'')],
  'service-not-allowed':['O reconhecimento de voz está desligado',IOS?'<p>Ative a Siri ou o Ditado nos Ajustes do iPhone e tente de novo.</p>':'<p>Este navegador não liberou o reconhecimento de voz. Para usar, '+where(1)+'</p>'],
  'audio-capture':['Não achei um microfone','<p>Confira se ele está conectado e se outro aplicativo não está usando.</p>'],
  network:['O reconhecimento de voz não respondeu','<p>Confira a internet e tente de novo. Se continuar, '+where(1)+'</p>'],
  'language-not-supported':['O inglês não está disponível aqui','<p>Para treinar, '+where(1)+'</p>']}[f]||['Não ouvi nada','<p>Chegue mais perto do microfone, toque em <b>Tentar de novo</b> e fale logo depois.</p>'];
 $('#t-res').innerHTML=box('info',...m)+TEC}
function result(){
 const r=judge(list[si],hyps,names),h=r.heard,bad=r.words.filter(x=>x.st==='no'),q=r.words.filter(x=>x.st==='quase'&&x.h),nm=r.words.some(x=>x.st==='nome'),b=best(),k=pi+'.'+si;note('');
 // Vale como acerto quando entendeu tudo, ou quase tudo em uma frase mais longa
 const ok=!bad.length||(r.total>=5&&r.score>=80&&!bad.some(x=>x.t==='not'));
 const rep=[...bad,...r.words.filter(x=>x.st==='quase')],at=ok&&rep.length>0;
 b[k]=Math.max(b[k]||0,r.score);store.set('treino-'+P.slug,b);
 foco=new Set(r.words.flatMap((x,i)=>x.st==='no'||x.st==='quase'?[i]:[]));if(!ok&&r.score<50)foco.clear();
 // Passou, mas com palavra errada: marca em amarelo, e não em vermelho
 $('.t-frase').innerHTML=words(at?{words:r.words.map(x=>x.st==='no'?{...x,st:'quase'}:x)}:r);
 const nome=nm?'<p>Nome próprio em cinza não conta, porque o navegador costuma errar nomes.</p>':'';
 const item=x=>{const t=tip(x.t,x.h);return`<li><b lang="en">${esc(x.key)}</b>: ${x.h?`entendi <span lang="en">“${esc(x.h)}”</span>.`:'não ouvi esta palavra.'}${t?`<br>Dica: ${esc(t)}`:''}<br><button data-a="word" data-w="${esc(x.key)}">Ouvir “${esc(x.key)}”</button></li>`};
 const res=$('#t-res'),vez=run,som=f=>{if(opened&&!rec&&certo&&run===vez)f()};
 if(at){const n=rep.length;
  res.innerHTML=`<div class="t-res warn">${lero('surpreso')}<h3><svg class="t-ok" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path d="M24 12v14M24 35v.5"/></svg>Atenção, quase!</h3><p>Você acertou o resto da frase, mas errou ${n===1?'uma palavra':n+' palavras'}.</p><ul>${rep.slice(0,3).map(item).join('')}</ul>${n>3?'<p>As outras estão em amarelo na frase.</p>':''}</div>`;
  botoes('atencao');som(meio)}
 else if(ok){
  res.innerHTML=`<div class="t-res good">${lero('viva')}<h3><svg class="t-ok" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path d="M13 25l8 8 15-17"/></svg>${['Você acertou!','Isso aí, acertou!','Muito bem, acertou!'][(pi+si)%3]}</h3><p>Entendi todas as palavras.</p>${nome}</div>`;
  botoes('certo');som(ding);try{navigator.vibrate?.(60)}catch{}}
 else{const n=bad.length,many=r.score<50;
  res.innerHTML=box('bad',many?'Ouça e tente de novo':`Faltou ${n===1?'uma palavra':n+' palavras'}`,
   `<p>Eu entendi: <span lang="en">${esc(h)}</span></p>${tries>=2?'<p>Às vezes o navegador se engana. Se você acha que falou bem, siga em frente.</p>':''}${many?'':`<ul>${bad.slice(0,2).map(item).join('')}</ul>`}`);
  botoes('erro');if(voice)correct()}
 $('.t-next').textContent='Próxima frase';
 $(ok?'.t-res':'#t-falar').scrollIntoView({block:'center'})}
// Depois de um erro, lê só a frase da tela e devolve a vez para a pessoa
async function correct(){quiet();const my=seq,go=run;await new Promise(ok=>setTimeout(ok,500));await livre(IOS?2500:0);
 if(my!==seq||go!==run||!opened||rec)return;
 if(await sentence(false)&&go===run)note('Ouça a frase e depois toque em Tentar de novo.')}
function next(){hush();quiet();
 if(fila?.length){si=fila.shift();draw();return}
 if(!fila&&si+1<list.length){si++;draw();return}
 fila=null;fim()}
// Avaliação do Lero no fim do parágrafo
function fim(){
 const T=list.length,fez=SR||Object.keys(notas).length,v=list.map((_,i)=>notas[i]),c=v.filter(x=>x===1).length,q=v.filter(x=>x===.5).length,e=v.filter(x=>x===0).length,p=T-c-q-e,falta=T-c;
 const nota=Math.round((c+q/2)/T*100)/10,est=p===T?0:Math.max(1,Math.round(nota/2)),more=pi+1<P.paragraphs.length,fr=n=>n+(n===1?' frase':' frases');
 const[pose,tit,fala]=p===T?['oi','Você pulou as frases','Sem fala não tem nota. Quer tentar agora? Eu espero.']:falta===0?['viva','Nota máxima!','Perfeito! Entendi tudo o que você falou.']:nota>=8?['viva','Mandou muito bem!','Foi por pouco. Mais uma volta e você gabarita.']:nota>=6?['amor','Muito bom!','Você já fala boa parte. Agora é só acertar os detalhes.']:nota>=4?['forca','Está no caminho!','Ouça devagar as frases que faltaram e tente de novo.']:['forca','Todo mundo começa assim!','Sem pressa. Ouça cada frase devagar e repita comigo.'];
 const estrela=i=>`<svg viewBox="0 0 24 24" class="${i<est?'on':''}" style="--d:${i*.12}s" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`;
 const partes=[q&&fr(q)+' quase',e&&fr(e)+' para treinar mais',p&&p<T&&fr(p)+(p===1?' pulada':' puladas')].filter(Boolean);
 si=T;dlg.innerHTML=top()+`<div class="t-body t-fim">${fez?`${lero(pose,'g')}<h2>${tit}</h2><p class="t-fala">${fala}</p>${p===T?'':`<div class="t-est" role="img" aria-label="${est} de 5 estrelas">${[0,1,2,3,4].map(estrela).join('')}</div><p class="t-nota">Sua nota: <b>${String(nota).replace('.',',')}</b></p><p>Você acertou <b>${c} de ${T}</b> ${T===1?'frase':'frases'}.${partes.length?'<br>'+partes.join(', ')+'.':''}</p>`}
<ul class="t-lista">${list.map((f,i)=>`<li class="${v[i]===1?'ok':v[i]===.5?'qs':v[i]===0?'er':'pl'}"><b>${v[i]===1?'Certa':v[i]===.5?'Quase':v[i]===0?'Errou':'Pulou'}</b><span lang="en">${esc(f)}</span></li>`).join('')}</ul>`:`${lero('viva','g')}<h2>Parágrafo terminado</h2><p>Você passou por todas as frases deste parágrafo.</p>`}
<div class="t-acoes">${fez&&falta&&p<T?`<button data-a="refazer">${falta===1?'Treinar a frase que faltou':`Treinar as ${falta} frases que faltaram`}</button>`:''}${more?`<button data-a="np"${fez&&falta&&p<T?' class="alt"':''}>Próximo parágrafo</button>`:''}<button data-a="again" class="alt">Repetir este parágrafo</button><button data-a="x" class="alt">Voltar ao texto</button></div></div>`;
 const np=$('[data-a=np]');if(np)np.onclick=()=>{pi++;si=0;notas={};fila=null;draw()};dlg.scrollTop=0;if(p<T&&typeof Mais!=='undefined')Mais.fala(P.slug,pi,nota);if(nota>=6)livre(1500).then(ding)}
return{IOS,tocou(){suja=true},open,frase,diz,som:toque,quiet,estica,audio,compare,judge,cut,tip,findNames,split}
})();
