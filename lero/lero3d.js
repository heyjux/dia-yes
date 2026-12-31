import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const V=(x,y,z=0)=>new T.Vector3(x,y,z),{max,min,abs,hypot,sqrt}=Math;
const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.32,clearcoat:.7,clearcoatRoughness:.22,sheen:.2,...o});
const Y=M(0xffcf14),PR=M(0x17151c,{roughness:.25}),W=M(0xffffff,{roughness:.35}),CO=M(0xff4d63),AZ=M(0x35bdf0),RX=M(0x6f4be8),MAT=(c)=>M(c,{roughness:.7,clearcoat:0});
// corpo: caixa bem arredondada + elipse + rabinho do balao, tudo fundido
const B=[1.36,1.12,.8],r=.74;
function sdf(x,y,z){
 const q=[abs(x)-B[0]+r,abs(y)-B[1]+r,abs(z)-B[2]+r],rb=hypot(max(q[0],0),max(q[1],0),max(q[2],0))+min(max(...q),0)-r;
 const e=(hypot(x/1.52,y/1.27,z/.96)-1)*.96,b=rb*.5+e*.5;
 const ax=-.62,ay=-.72,bx=-1.04,by=-1.5,dx=bx-ax,dy=by-ay,h=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
 const t=hypot(x-ax-dx*h,y-ay-dy*h,z*1.05)-(.44*(1-h)+.12*h),k=.34,u=max(0,min(1,.5+.5*(t-b)/k));
 return t*(1-u)+b*u-k*u*(1-u)}
const fz=(x,y)=>{let z=1.3;for(let i=0;i<80;i++){const d=sdf(x,y,z);z-=d*.8;if(abs(d)<1e-4)break}return z};
let bodyGeo;function corpo(){
 if(!bodyGeo){const n=128,S=2,m=new MarchingCubes(n,Y,false,false,400000);m.isolation=0;for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++)m.field[k*n*n+j*n+i]=-sdf((i-n/2)/(n/2)*S,(j-n/2)/(n/2)*S,(k-n/2)/(n/2)*S);m.update();
  const c=m.geometry.drawRange.count,ix=m.geometry.index?.array,sr=m.geometry.attributes.position.array,p=new Float32Array(c*3);for(let i=0;i<c;i++){const q=ix?ix[i]:i;p[i*3]=sr[q*3];p[i*3+1]=sr[q*3+1];p[i*3+2]=sr[q*3+2]}const N=new Float32Array(c*3);
  for(let i=0;i<c;i++){const x=p[i*3]*=S,y=p[i*3+1]*=S,z=p[i*3+2]*=S,e=.02,g=V(sdf(x+e,y,z)-sdf(x-e,y,z),sdf(x,y+e,z)-sdf(x,y-e,z),sdf(x,y,z+e)-sdf(x,y,z-e)).normalize();N.set([g.x,g.y,g.z],i*3)}
  bodyGeo=new T.BufferGeometry();bodyGeo.setAttribute('position',new T.BufferAttribute(p,3));bodyGeo.setAttribute('normal',new T.BufferAttribute(N,3))}
 return new T.Mesh(bodyGeo,Y)}
const sp=(r,m,p,s)=>{const o=new T.Mesh(new T.SphereGeometry(r,48,36),m);o.position.copy(p);if(s)o.scale.set(...s);return o};
const tube=(pts,r,m)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,r,20),m);
const cap=(r,l,m,p,rz=0,rx=0)=>{const o=new T.Mesh(new T.CapsuleGeometry(r,l,12,24),m);o.position.copy(p);o.rotation.set(rx,0,rz);return o};
const add=(g,...a)=>(a.flat().forEach(x=>x&&g.add(x)),g);
function luva(p,rot=0,fech=false,lado=1){const g=new T.Group();
 // uma mao so para todas as poses: redonda, com tres dedinhos dobrados e o polegar
 add(g,sp(.285,W,V(0,0),[1.02,1,.86]));
 [[.15,1.42],[-.015,1.52],[-.175,1.36]].forEach(([y,k])=>g.add(sp(.118,W,V(-lado*.035,y,.185),[k,.86,.95])));
 const po=sp(.108,W,V(lado*.2,.13,.14),[1,1.5,1]);po.rotation.z=lado*.35;g.add(po);
 const pu=new T.Mesh(new T.TorusGeometry(.145,.07,20,40),W);pu.position.y=-.27;pu.rotation.x=Math.PI/2;g.add(pu);g.scale.setScalar(1.06);g.position.copy(p);g.rotation.z=rot;return g}
function pe(s){const g=new T.Group();add(g,tube([V(s*.4,-.95,0),V(s*.42,-1.3,.02),V(s*.42,-1.55,0)],.095,PR),sp(.31,CO,V(s*.45,-1.7,.12),[.9,.68,1.18]),sp(.32,W,V(s*.45,-1.84,.12),[.94,.32,1.2]),cap(.034,.14,W,V(s*.45,-1.52,.26),Math.PI/2),cap(.034,.14,W,V(s*.45,-1.58,.37),Math.PI/2));return g}
function olhos(o){const g=new T.Group(),d=.46,y=.16;for(const s of[-1,1]){const z=fz(s*d,y),lx=(o.lx??.03)-s*.035,ly=o.ly??.01;
  add(g,sp(.37,W,V(s*d,y,z-.06),[1,1.1,.5]));const fe=o.fecha===2||o.fecha===s;
  if(fe){const c=o.sono?-1:1,k=[];g.children.pop();add(g,sp(.385,Y,V(s*d,y,z-.07),[1,1.1,.5]));for(let i=0;i<=12;i++){const a=Math.PI*(i/12);k.push(V(s*d+Math.cos(a)*.21,y-.05*c+Math.sin(a)*.15*c,z+.115-abs(Math.cos(a))*.03))}g.add(tube(k,.042,PR))}else{
  const px=s*d+lx,py=y+ly;add(g,sp(.275,M(0x5a3417,{roughness:.2}),V(px,py,z+.05),[1,1.12,.36]),sp(.225,PR,V(px,py+.015,z+.075),[1,1.12,.36]),sp(.1,W,V(px+.085,py+.13,z+.135),[1,1.05,.35]),sp(.048,W,V(px-.1,py-.12,z+.135),[1,1,.35]),sp(.026,W,V(px+.12,py-.06,z+.14),[1,1,.35]))}
  if(!o.oc3d){const t=new T.Mesh(new T.TorusGeometry(.42,.045,24,80),PR);t.position.set(s*d,y,z+.08);t.scale.y=1.06;g.add(t)}
  if(!o.semSob){const b=cap(.038,.13,PR,V(s*(d+.02),y+.64,fz(s*d,y+.64)+.01),Math.PI/2-s*.16);g.add(b)}}
 if(!o.oc3d)add(g,tube([V(-.06,y+.05,fz(0,y)+.09),V(0,y+.075,fz(0,y)+.11),V(.06,y+.05,fz(0,y)+.09)],.042,PR));
 return g}
const ext=(sh,d,m,b=.03)=>new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:8,curveSegments:32}),m);
function boca(o={}){if(o.boca==='o'){const g=new T.Group();add(g,sp(.15,M(0x5a1226,{roughness:.55}),V(0,0),[1,1.2,.3]),sp(.1,M(0xff6f86),V(0,-.07,.03),[1,.7,.3]));g.position.set(0,-.46,fz(0,-.46));return g}
 if(o.boca==='u'){const k=[];for(let i=0;i<=12;i++){const a=Math.PI*(i/12);k.push(V(Math.cos(a)*.17,-.36-Math.sin(a)*.1,fz(0,-.42)+.015))}const g=new T.Group();g.add(tube(k,.036,PR));return g}
 const g=new T.Group(),s=new T.Shape();s.moveTo(-.2,.075);s.quadraticCurveTo(0,.01,.2,.075);s.bezierCurveTo(.25,.09,.25,.04,.235,-.01);s.bezierCurveTo(.2,-.19,.1,-.245,0,-.245);s.bezierCurveTo(-.1,-.245,-.2,-.19,-.235,-.01);s.bezierCurveTo(-.25,.04,-.25,.09,-.2,.075);
 const m=ext(s,.015,M(0x5a1226,{roughness:.55,clearcoat:.25}),.028);const l=new T.Shape();l.moveTo(-.145,-.155);l.bezierCurveTo(-.1,-.03,.1,-.03,.145,-.155);l.quadraticCurveTo(.08,-.232,0,-.232);l.quadraticCurveTo(-.08,-.232,-.145,-.155);const li=ext(l,.02,M(0xff6f86),.01);li.position.z=.035;
 add(g,m,li);g.position.set(0,-.4,fz(0,-.45)-.015);g.rotation.x=.09;return g}
function chapeu(){const g=new T.Group(),h=1.05,c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle='#ff4d63';x.fillRect(0,0,512,512);x.fillStyle='#fff';for(let i=0;i<9;i++)for(let j=0;j<5;j++){x.beginPath();x.arc(i*64+(j%2)*32,j*105+50,15,0,7);x.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const k=new T.Mesh(new T.ConeGeometry(.46,h,64),M(0xffffff,{map:t}));k.position.y=h/2;const a=new T.Mesh(new T.TorusGeometry(.45,.07,20,60),AZ);a.rotation.x=Math.PI/2;add(g,k,a,sp(.15,Y,V(0,h+.03)));g.position.set(.42,1.06,.05);g.rotation.z=-.24;return g}
function pipoca(p){const g=new T.Group(),c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');for(let i=0;i<12;i++){x.fillStyle=i%2?'#fff':'#ff4d63';x.fillRect(i*42.67,0,43,64)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 const b=new T.Mesh(new T.CylinderGeometry(.4,.3,.72,64),M(0xffffff,{map:t}));const a=new T.Mesh(new T.TorusGeometry(.4,.035,16,60),W);a.rotation.x=Math.PI/2;a.position.y=.36;add(g,b,a);let s=5;const rn=()=>(s=(s*16807)%2147483647)/2147483647;const PM=M(0xfff0c2,{roughness:.6,clearcoat:.1});
 for(let i=0;i<34;i++){const an=rn()*6.28,ra=sqrt(rn())*.33,h=.42+(1-ra/.33)*.22+rn()*.05,pc=V(Math.cos(an)*ra,h,Math.sin(an)*ra);for(let j=0;j<4;j++)g.add(sp(.058+rn()*.03,PM,pc.clone().add(V((rn()-.5)*.13,(rn()-.5)*.1,(rn()-.5)*.13))))}
 g.position.copy(p);g.rotation.z=-.08;return g}
function oc3d(){const g=new T.Group();for(const s of[-1,1]){const h=new T.Shape(),w=.445,a=.36;h.moveTo(-w,a);h.lineTo(w,a);h.lineTo(w*.9,-a);h.quadraticCurveTo(0,-a*1.15,-w*.9,-a);h.closePath();const i=new T.Path(),W2=.375,a2=.275;i.moveTo(-W2,a2);i.lineTo(W2,a2);i.lineTo(W2*.9,-a2);i.lineTo(-W2*.9,-a2);i.closePath();h.holes.push(i);const f=ext(h,.05,PR,.035);f.position.set(s*.47,.17,1.05);f.rotation.y=s*.12;g.add(f);
  const l=new T.Mesh(new T.PlaneGeometry(.78,.58),new T.MeshPhysicalMaterial({color:s<0?0xff2f4d:0x19a9ff,transparent:true,opacity:.42,roughness:.05,clearcoat:1}));l.position.set(s*.47,.17,1.08);l.rotation.y=s*.12;g.add(l)}g.add(sp(.12,PR,V(0,.26,1.09),[1,.7,.4]));g.position.z=.02;return g}
function mic(p,rz){const g=new T.Group();const c=new T.Mesh(new T.CylinderGeometry(.115,.085,1.02,40),PR);c.position.y=-.24;const a=new T.Mesh(new T.TorusGeometry(.15,.045,20,48),AZ);a.rotation.x=Math.PI/2;a.position.y=.27;const gr=M(0x4a4658,{roughness:.5,metalness:.35});add(g,c,a,sp(.085,PR,V(0,-.75),[1,.5,1]),sp(.25,gr,V(0,.47)));const f=new T.Mesh(new T.TorusGeometry(.252,.022,12,48),AZ);f.rotation.x=Math.PI/2;f.position.y=.47;g.add(f);g.position.copy(p);g.rotation.z=rz;return g}
function pega(p,rz){return luva(V(p.x,p.y,p.z-.06),rz,true,1)}
function fone(){const g=new T.Group();add(g,tube([V(-1.52,.1),V(-1.45,.62),V(-1.2,1.12),V(-.66,1.33),V(0,1.38),V(.66,1.33),V(1.2,1.12),V(1.45,.62),V(1.52,.1)],.085,RX));for(const s of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(.36,.36,.2,48),RX);c.rotation.z=Math.PI/2;c.position.set(s*1.52,.05,0);const t=new T.Mesh(new T.TorusGeometry(.3,.1,20,48),PR);t.rotation.y=Math.PI/2;t.position.set(s*1.42,.05,0);add(g,c,t)}return g}
function lupa(p,rz){const g=new T.Group();const a=new T.Mesh(new T.TorusGeometry(.34,.06,24,64),RX);a.position.y=.68;const v=new T.Mesh(new T.CircleGeometry(.33,48),new T.MeshPhysicalMaterial({color:0xcfeeff,transparent:true,opacity:.4,roughness:.05,clearcoat:1}));v.position.y=.68;add(g,a,v,cap(.085,.72,PR,V(0,-.12)));g.position.copy(p);g.rotation.z=rz;return g}
function moeda(p){const g=new T.Group(),O=M(0xffb300,{metalness:.55,roughness:.28});const c=new T.Mesh(new T.CylinderGeometry(.4,.4,.11,64),O);c.rotation.x=Math.PI/2;const a=new T.Mesh(new T.TorusGeometry(.37,.045,20,64),M(0xffd65c,{metalness:.5}));a.position.z=.05;const e=new T.Shape();for(let i=0;i<10;i++){const q=i*Math.PI/5+Math.PI/2,R=i%2?.09:.2;e[i?'lineTo':'moveTo'](Math.cos(q)*R,Math.sin(q)*R)}const st=ext(e,.03,M(0xfff0b0,{metalness:.3}),.015);st.position.z=.055;add(g,c,a,st);g.position.copy(p);g.rotation.y=-.1;return g}
const vol=(y,a)=>{let q=2.2;for(let i=0;i<90;i++){const d=sdf(Math.sin(a)*q,y,Math.cos(a)*q);q-=d*.8;if(abs(d)<1e-4)break}return q};
function faixa(){const p=[];for(let i=0;i<64;i++){const a=i/64*Math.PI*2,q=vol(.8,a)-.02;p.push(V(Math.sin(a)*q,.8,Math.cos(a)*q))}const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p,true),160,.1,18,true),CO);const g=new T.Group();g.add(t);const p2=p.map(v=>v.clone().multiply(V(1.035,1,1.035)));g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p2,true),160,.035,12,true),W));return g}
function bola(p){const g=new T.Group();g.add(sp(.42,W,V(0,0)));const f=(1+Math.sqrt(5))/2;for(const [a,b] of [[1,f],[-1,f],[1,-f],[-1,-f]])for(const v of [V(0,a,b),V(a,b,0),V(b,0,a)]){const n=v.normalize(),h=new T.Mesh(new T.CylinderGeometry(.13,.13,.03,5),PR);h.position.copy(n.clone().multiplyScalar(.412));h.quaternion.setFromUnitVectors(V(0,1,0),n);g.add(h)}g.position.copy(p);g.rotation.set(.3,.4,0);return g}
function livro(p){const g=new T.Group();for(const s of[-1,1]){const c=new T.Mesh(new T.BoxGeometry(.78,1,.07),CO);c.position.set(s*.38,0,0);c.rotation.y=s*.3;const f=new T.Mesh(new T.BoxGeometry(.72,.93,.1),W);f.position.set(s*.37,0,-.07);f.rotation.y=s*.3;add(g,c,f)}const e=new T.Shape();for(let i=0;i<10;i++){const q=i*Math.PI/5+Math.PI/2,R=i%2?.08:.18;e[i?'lineTo':'moveTo'](Math.cos(q)*R,Math.sin(q)*R)}const st=ext(e,.03,Y,.015);st.position.set(.4,.03,-.05+.0);st.rotation.y=.3;st.position.z=.0;g.add(st);g.position.copy(p);g.rotation.x=-.28;return g}
function coracao(p,k=1,rz=0){const h=new T.Shape();h.moveTo(0,-.42);h.bezierCurveTo(-.62,.02,-.44,.5,-.2,.44);h.bezierCurveTo(-.06,.42,0,.3,0,.24);h.bezierCurveTo(0,.3,.06,.42,.2,.44);h.bezierCurveTo(.44,.5,.62,.02,0,-.42);const m=ext(h,.1,CO,.11);m.geometry.center();m.position.copy(p);m.scale.setScalar(k);m.rotation.set(0,-.15,rz);return m}
function xicara(p){const g=new T.Group();const c=new T.Mesh(new T.CylinderGeometry(.33,.27,.56,64),AZ),b=new T.Mesh(new T.TorusGeometry(.31,.045,16,64),AZ),a=new T.Mesh(new T.TorusGeometry(.17,.055,16,48),AZ),k=new T.Mesh(new T.CylinderGeometry(.29,.29,.02,48),M(0x5b3217));b.rotation.x=Math.PI/2;b.position.y=.28;k.position.y=.24;a.position.x=.36;add(g,c,b,k,a);const V1=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55});for(const x of[-.11,.1])g.add(tube([V(x,.42),V(x+.07,.56),V(x-.05,.7),V(x+.04,.86)],.03,V1));g.position.copy(p);return g}
function zzz(){const g=new T.Group();[[1.15,1.05,.26],[1.5,1.42,.36],[1.92,1.84,.48]].forEach(([x,y,k])=>{const z=new T.Group(),w=k/2;add(z,cap(.05*k/.36,k,W,V(0,w),Math.PI/2),cap(.05*k/.36,k,W,V(0,-w),Math.PI/2),cap(.05*k/.36,k*1.3,W,V(0,0),-Math.PI/4));z.position.set(x,y,.2);z.rotation.z=-.15;g.add(z)});return g}
export function boneco(o={}){const g=new T.Group();add(g,corpo(),olhos(o),boca(o),pe(-1),pe(1),[-1,1].map(s=>sp(.17,M(0xff7f7a,{roughness:.75,clearcoat:0}),V(s*.93,-.32,fz(s*.93,-.32)-.045),[1.2,.82,.34])));
 const A=V(-1.3,-.2,.05),D=V(1.3,-.2,.05);
 const e=o.e||[V(-1.64,-.12,.12),V(-1.78,.2,.18)],d=o.d||[V(1.6,-.36,.15),V(1.7,-.64,.25)];add(g,tube([A,...e],.095,PR),tube([D,...d],.095,PR));
 const Le=e.at(-1).clone(),Ld=d.at(-1).clone();add(g,luva(Le.add(V(...(o.oe||[-.04,.27,.02]))),o.re??.15,o.fe,1),o.pg?pega(V(...o.pg),o.pr||0):luva(Ld.add(V(...(o.od||[.04,-.24,.04]))),o.rd??Math.PI+.25,o.fd,o.ld||1));
 if(o.chapeu)g.add(chapeu());if(o.oc3d)g.add(oc3d());if(o.pipoca)g.add(pipoca(V(...o.pipoca)));if(o.mic)g.add(mic(V(...o.mic),o.mr||0));if(o.fone)g.add(fone());if(o.lupa)g.add(lupa(V(...o.lupa),-.12));if(o.moeda)g.add(moeda(V(...o.moeda)));if(o.faixa)g.add(faixa());if(o.livro)g.add(livro(V(...o.livro)));if(o.coracao)o.coracao.forEach(c=>g.add(coracao(V(...c[0]),c[1],c[2])));if(o.xicara)g.add(xicara(V(...o.xicara)));if(o.sono)g.add(zzz());if(o.bola)g.add(bola(V(...o.bola)));return g}
export function foto(o,w=900,h=900){const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(w,h);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.02;
 const S=new T.Scene(),pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.62;
 const k=new T.DirectionalLight(0xfff4e0,2.1);k.position.set(-2.2,6.5,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4});k.shadow.radius=6;k.shadow.bias=-.0006;k.shadow.normalBias=.02;const rl=new T.DirectionalLight(0xa98bff,2.2);rl.position.set(5,1.5,-3);S.add(k,rl);
 const g=boneco(o);g.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true}});g.rotation.set(o.rx??.05,o.ry??-.22,o.rz??0);S.add(g);
 if(o.chao!==false){const f=new T.Mesh(new T.CircleGeometry(4,64),new T.ShadowMaterial({opacity:.32}));f.rotation.x=-Math.PI/2;f.position.y=-1.97;f.receiveShadow=true;S.add(f)}
 const c=new T.PerspectiveCamera(26,w/h,.1,50);c.position.set(0,.55,o.dist||11.2);c.lookAt(0,o.cy??.12,0);R.render(S,c);const u=R.domElement.toDataURL('image/png');R.dispose();return u}
export const POSES={
 oi:{},
 reporter:{d:[V(1.72,-.26,.25),V(1.94,-.55,.6),V(1.82,-.86,.95),V(1.63,-.84,1.06)],pg:[1.56,-.5,1.12],pr:.2,mic:[1.51,-.24,1.12],mr:.2,lx:.02,ry:-.14},
 cinema:{oc3d:true,semSob:true,d:[V(1.72,-.45,.35),V(1.62,-.8,.72)],od:[-.02,.02,.05],rd:.4,fd:true,pipoca:[1.42,-.52,1.02],ry:-.16},
 festa:{chapeu:true,d:[V(1.64,-.12,.12),V(1.78,.2,.18)],od:[.04,.27,.02],rd:-.15,ld:-1,ry:-.12},
 musica:{fone:true,semSob:true,d:[V(1.72,-.26,.25),V(1.94,-.55,.6),V(1.82,-.86,.95),V(1.63,-.84,1.06)],pg:[1.56,-.5,1.12],pr:.2,mic:[1.51,-.24,1.12],mr:.2,ry:-.1},
 viva:{e:[V(-1.62,.05,.12),V(-1.74,.5,.18)],oe:[-.03,.27,.02],d:[V(1.62,.05,.12),V(1.74,.5,.18)],od:[.03,.27,.02],rd:-.15,ld:-1,ry:0,ly:.05,lx:0},
 forca:{e:[V(-1.62,-.36,.15),V(-1.68,-.66,.2)],oe:[-.03,-.24,.04],re:Math.PI-.25,d:[V(1.6,-.3,.35),V(1.62,.12,.62)],od:[0,.24,.04],rd:-.1,fd:true,ld:-1,lx:.06,ly:-.02,ry:.12},
 lupa:{d:[V(1.72,-.26,.25),V(1.94,-.55,.6),V(1.82,-.86,.95),V(1.63,-.84,1.06)],pg:[1.56,-.5,1.12],pr:-.12,lupa:[1.56,-.3,1.12],lx:.09,ry:-.14},
 moeda:{d:[V(1.66,-.4,.4),V(1.6,-.52,.95)],od:[0,.06,.05],rd:.2,fd:true,moeda:[1.62,.1,1.05],lx:.09,ry:-.16},
 esporte:{faixa:true,semSob:true,bola:[1.35,-1.5,.75],d:[V(1.64,-.12,.12),V(1.78,.2,.18)],od:[.04,.27,.02],rd:-.15,ld:-1,ry:-.12},
 lendo:{e:[V(-1.6,-.5,.5),V(-1.05,-.86,1.12)],oe:[.12,.02,.08],re:-.9,fe:true,d:[V(1.6,-.5,.5),V(1.05,-.86,1.12)],od:[-.12,.02,.08],rd:.9,fd:true,livro:[0,-.92,1.12],boca:'u',ly:-.09,lx:0,ry:-.1,rx:.1},
 amor:{fecha:2,semSob:true,e:[V(-1.6,-.5,.45),V(-1,-.84,1.08)],oe:[.14,.06,.06],re:-.9,fe:true,fd:true,d:[V(1.6,-.5,.45),V(1,-.84,1.08)],od:[-.14,.06,.06],rd:.9,ld:-1,coracao:[[[0,-.78,1.3],1.05,0],[[1.5,1.15,.2],.42,-.25],[[-1.42,1.3,.1],.32,.3]],ry:-.08},
 piscando:{fecha:1,d:[V(1.62,-.2,.35),V(1.6,.2,.72)],od:[0,.24,.04],rd:-.05,fd:true,ld:-1,ry:.1,lx:.05},
 surpreso:{boca:'o',lx:0,ly:.06,e:[V(-1.62,-.5,.3),V(-1.5,-.62,.72)],oe:[.04,.22,.1],re:-.12,d:[V(1.62,-.5,.3),V(1.5,-.62,.72)],od:[-.04,.22,.1],rd:.12,ld:-1,ry:0},
 cafe:{fecha:2,semSob:true,boca:'u',d:[V(1.66,-.42,.4),V(1.62,-.6,.86)],od:[-.02,.04,.05],rd:.2,fd:true,xicara:[1.36,-.42,1.14],e:[V(-1.6,-.36,.15),V(-1.68,-.64,.22)],oe:[-.03,-.24,.04],re:Math.PI-.25,ry:-.14},
 dormindo:{fecha:2,sono:true,boca:'o',semSob:true,e:[V(-1.5,-.45,.3),V(-1.5,-.8,.5)],oe:[0,-.22,.05],re:Math.PI,d:[V(1.5,-.45,.3),V(1.5,-.8,.5)],od:[0,-.22,.05],rd:Math.PI,rz:-.09,ry:-.1}};
