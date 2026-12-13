// ===== LE DÉTOUR — personnages ronds expressifs (yeux 3D + paupieres, sourcils, bouche dessinee, larmes, mains a doigts, bras IK) =====
// Repere personnage : racine = hanche (assis) ou sol (debout), visage vers +z.
const PEAU=0xc98e63,CHEV=0x24170f;
const peau=(c=PEAU)=>new THREE.MeshPhysicalMaterial({color:c,roughness:0.55,sheen:0.6,sheenColor:new THREE.Color(0xff9a7a),sheenRoughness:0.5,clearcoat:0.05});
const MAT_OEIL=new THREE.MeshPhysicalMaterial({color:0xf4f1ec,roughness:0.15,clearcoat:1,clearcoatRoughness:0.05});
const MAT_PUP=new THREE.MeshStandardMaterial({color:0x07050a,roughness:0.2});
const MAT_BRILL=new THREE.MeshBasicMaterial({color:0xffffff});
const MAT_LARME=new THREE.MeshPhysicalMaterial({color:0xdff2ff,roughness:0.02,clearcoat:1,transparent:true,opacity:0.8,emissive:0x203040,depthWrite:false});
const MAT_HUMIDE=new THREE.MeshPhysicalMaterial({color:0xe8f6ff,roughness:0.0,clearcoat:1,transparent:true,opacity:0.55,depthWrite:false,emissive:0x101820});
const MAT_CIL=mc(0x1a0f0a,0.6);
const tissu=(c,r=0.95)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const rayures=(a,b,n=14)=>new THREE.MeshStandardMaterial({roughness:0.9,map:canv(64,256,g=>{for(let i=0;i<n;i++){g.fillStyle=i%2?b:a;g.fillRect(0,i*256/n,64,256/n+1)}})});
const Y_=V3(0,1,0);
function orienter(m,A,B){const d=B.clone().sub(A);m.position.copy(A).add(B).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(Y_,d.normalize())}
// ---------- main a 4 doigts + pouce ----------
function main(par,mat,cote,taille=1){// cote : +1 main gauche (pouce +x), -1 main droite ; paume vers -z, doigts vers +y
 const h=G(0,0,0,par);h.scale.setScalar(taille);const D=[];
 mesh(rbox(0.074,0.082,0.03,0.014),mat,0,0.046,0,h);
 const X=[-0.027,-0.009,0.009,0.027].map(x=>x*cote*-1);const LG=[0.032,0.036,0.034,0.027];
 for(let i=0;i<4;i++){const k=G(X[i],0.086,0,h);const s1=mesh(CAPS(0.0092,LG[i],8),mat,0,LG[i]/2,0,k);const k2=G(0,LG[i],0,k);mesh(CAPS(0.0087,LG[i]*0.8,8),mat,0,LG[i]*0.4,0,k2);D.push([k,k2])}
 const p=G(cote*0.034,0.022,-0.006,h);p.rotation.z=-cote*0.75;p.rotation.y=cote*0.5;mesh(CAPS(0.011,0.03,8),mat,0,0.017,0,p);const p2=G(0,0.034,0,p);mesh(CAPS(0.0102,0.024,8),mat,0,0.013,0,p2);
 h.userData={D,p,p2,cote};return h}
function plier(h,c=0,cp=0.2,ecart=0){const u=h.userData;u.D.forEach(([k,k2],i)=>{k.rotation.x=-c*(1+i*0.06);k2.rotation.x=-c*1.1;k.rotation.z=(i-1.5)*ecart*0.12*u.cote});u.p.rotation.x=-cp*0.6;u.p2.rotation.x=-cp}
// ---------- visage : texture de bouche ----------
function dessinerBouche(c){const f=c.f,g=c.bg,W=512;const key=[f.smile,f.open,f.wide,f.tight,f.blush,f.trem,f.talkv].map(v=>Math.round((v||0)*40)).join(',');if(key===c.bkey)return;c.bkey=key;
 g.clearRect(0,0,W,W);if(c.barbe)g.drawImage(c.barbe,0,0);
 const U=(x,y)=>[256+x*305,256+y*512];
 if(f.blush>0.01){g.fillStyle=`rgba(225,90,90,${0.3*f.blush})`;for(const s of[-1,1]){const [x,y]=U(s*0.52,-0.16);g.beginPath();g.ellipse(x,y,60,26,0,0,7);g.fill()}}
 const s=f.smile||0,o=Math.max(f.open||0,f.talkv||0),w=f.wide||0,tg=f.tight||0,tr=(f.trem||0)*Math.sin(c.t*38)*0.008;
 const cx=0.17+0.05*w-0.04*tg+0.03*Math.max(0,s),cy=-0.035*s+tr;
 const [lx,ly]=U(-cx,cy),[rx,ry]=U(cx,cy-tr*2);
 g.lineCap='round';g.lineJoin='round';
 if(o<0.06){// bouche fermee
  const [mx,my]=U(0,0.045*s+0.005);g.strokeStyle=c.levre;g.lineWidth=13-5*tg;g.beginPath();g.moveTo(lx,ly);g.quadraticCurveTo(mx,my+(s>0?14:0),rx,ry);g.stroke();
  // levre inferieure (reflet)
  const [ax,ay]=U(0,0.06+0.03*Math.max(0,s));g.strokeStyle='rgba(255,190,170,0.35)';g.lineWidth=7;g.beginPath();g.moveTo(ax-38,ay);g.quadraticCurveTo(ax,ay+10,ax+38,ay);g.stroke()}
 else{const [tx,ty]=U(0,-0.035-0.01*s),[bx,by]=U(0,0.035+o*0.17+0.02*Math.max(0,s));
  g.fillStyle='#3a0e12';g.beginPath();g.moveTo(lx,ly);g.quadraticCurveTo(tx,ty-6,rx,ry);g.quadraticCurveTo(bx,by+12,lx,ly);g.fill();
  g.save();g.clip();g.fillStyle='#f6f0ea';g.fillRect(lx,ty-30,rx-lx,30+o*30);g.fillStyle='#c8505a';g.beginPath();g.ellipse((lx+rx)/2,by,(rx-lx)*0.32,30,0,0,7);g.fill();g.restore();
  g.strokeStyle=c.levre;g.lineWidth=10;g.beginPath();g.moveTo(lx,ly);g.quadraticCurveTo(tx,ty-6,rx,ry);g.quadraticCurveTo(bx,by+12,lx,ly);g.stroke()}
 if(s>0.35){g.strokeStyle='rgba(120,60,40,0.35)';g.lineWidth=6;for(const k of[-1,1]){const [x,y]=U(k*(cx+0.06),cy-0.06);g.beginPath();g.arc(x,y,24,k>0?-0.6:PI-0.6+0.0,k>0?0.9:PI+0.9,false);g.stroke()}}
 if(c.grain){const [x,y]=U(0.13,-0.12);g.fillStyle='#4a2a1a';g.beginPath();g.arc(x,y,6,0,7);g.fill()}
 c.btex.needsUpdate=true}
function barbe(densite,col){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let sd=3;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 for(let i=0;i<9000*densite;i++){const x=r()*512,y=150+r()*362;const dx=(x-256)/305,dy=(y-256)/512;if(Math.abs(dx)<0.24&&Math.abs(dy)<0.08)continue;if(dy<-0.12&&Math.abs(dx)<0.45)continue;const e=Math.hypot(dx/0.95,(dy-0.25)/0.55);if(e>1)continue;g.fillStyle=col;g.globalAlpha=0.16+r()*0.2;g.fillRect(x,y,2.2,2.2)}return c}
// ---------- le personnage ----------
function perso(o){const C={o,f:{lid:0.12,lidL:0,brow:0,browIn:0,smile:0,open:0,wide:0,tight:0,blush:0,trem:0,talk:0,talkv:0,gx:0,gy:0,tear:0,well:0,wet:0},t:0,bkey:'',side:1};
 const HR=o.hr||0.125,mp=peau(o.peau||PEAU),mh=tissu(o.chev||CHEV,0.7);C.mp=mp;
 C.g=G();const g=C.g;
 C.buste=G(0,0,0,g);
 // ---- torse ----
 const mt=o.haut;const tr=mesh(CAPS(o.larg||0.155,o.torse||0.17,16),mt,0,0.2,0,C.buste);tr.scale.set(1,1,0.78);
 if(o.ventre)mesh(SPH(0.15,20,14),mt,0,0.1,0.045,C.buste).scale.set(1.05,0.9,0.9);
 for(const a of[-1,1])mesh(SPH(0.085,16,12),mt,a*0.17,0.31,0,C.buste);
 const cou=mesh(CYL(0.045,0.05,0.08,14),mp,0,0.38,0,C.buste);
 if(o.col)mesh(new THREE.TorusGeometry(0.07,0.03,10,24,PI*1.5),o.col,0,0.37,-0.005,C.buste).rotation.set(PI/2,0,PI*0.25+PI/2);
 if(o.zip)mesh(rbox(0.012,0.3,0.01,0.004),CM.chrome,0,0.2,0.122,C.buste,false);
 if(o.tshirt)mesh(rbox(0.1,0.06,0.02,0.01),o.tshirt,0,0.335,0.1,C.buste,false);
 if(o.tablier){const ta=mesh(rbox(0.26,0.34,0.02,0.01),o.tablier,0,0.14,0.125,C.buste);ta.rotation.x=-0.08;mesh(CYL(0.004,0.004,0.22,6),o.tablier,0.08,0.34,0.06,C.buste,false).rotation.z=0.5;mesh(CYL(0.004,0.004,0.22,6),o.tablier,-0.08,0.34,0.06,C.buste,false).rotation.z=-0.5}
 if(o.capuche){C.capDos=mesh(new THREE.TorusGeometry(0.1,0.045,10,24),mt,0,0.36,-0.07,C.buste);C.capDos.rotation.x=PI/2+0.4}
 // ---- jambes (assis par defaut) ----
 C.jambes=G(0,0,0,g);const mj=o.bas||tissu(0x2c3a5a);
 for(const a of[-1,1]){const cu=mesh(CAPS(0.07,0.3,10),mj,a*0.09,0,0.16,C.jambes);cu.rotation.x=PI/2;const ti=mesh(CAPS(0.06,0.22,10),mj,a*0.09,-0.13,0.33,C.jambes);ti.rotation.x=0.15;const pi=mesh(rbox(0.09,0.06,0.2,0.03),o.chaus||mc(0xf2f2f2,0.6),a*0.09,-0.27,0.4,C.jambes)}
 C.jambesDebout=G(0,0,0,g);C.jambesDebout.visible=false;
 for(const a of[-1,1]){mesh(CAPS(0.072,0.62,10),mj,a*0.085,-0.36,0,C.jambesDebout);mesh(rbox(0.1,0.07,0.21,0.03),o.chaus||mc(0xf2f2f2,0.6),a*0.085,-0.75,0.05,C.jambesDebout)}
 // ---- tete ----
 C.tete=G(0,0.4,0,C.buste);
 C.HC=G(0,HR*0.92,HR*0.05,C.tete);C.HC.scale.setScalar(HR);const hc=C.HC;
 const crane=mesh(SPH(1,40,30),mp,0,0,0,hc);crane.scale.set(o.tl||1,1.0,0.95);C.crane=crane;
 if(o.machoire)mesh(SPH(0.7,28,20),mp,0,-0.42,0.18,hc).scale.set(1.25,0.75,1.05);
 const nez=mesh(SPH(o.nez||0.13,20,16),peau(new THREE.Color(o.peau||PEAU).multiplyScalar(0.97).getHex()),0,-0.16,0.97,hc);nez.scale.set(1.05,0.85,0.85);
 for(const a of[-1,1]){const or=mesh(SPH(0.2,16,12),mp,a*(o.tl||1)*0.97,-0.04,0.0,hc);or.scale.set(0.42,1,o.oreilles?0.85:0.65)}
 // decalque bouche
 const bc=document.createElement('canvas');bc.width=bc.height=512;C.bg=bc.getContext('2d');C.btex=new THREE.CanvasTexture(bc);C.btex.colorSpace=THREE.SRGBColorSpace;C.btex.anisotropy=8;
 const dm=new THREE.MeshStandardMaterial({map:C.btex,transparent:true,roughness:0.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const dec=new THREE.Mesh(new THREE.SphereGeometry(1.004,48,32,PI/2-0.9,1.8,1.45,1.0),dm);dec.scale.copy(crane.scale);dec.renderOrder=3;hc.add(dec);
 C.levre=o.levre||'#7a3a2c';C.grain=o.grain;C.barbe=o.barbe?barbe(o.barbe,'#2a1a10'):null;
 // yeux
 C.yeux=[];const ER=o.oeil||0.2,EX=0.36,EY=0.1,EZ=0.79;
 for(const s of[-1,1]){const e=G(s*EX,EY,EZ,hc);const bulbe=G(0,0,0,e);mesh(SPH(ER,28,20),MAT_OEIL,0,0,0,bulbe,false);
  const iris=mesh(new THREE.SphereGeometry(ER*1.006,28,8,0,PI*2,0,0.62),new THREE.MeshPhysicalMaterial({color:o.iris||0x5a3a22,roughness:0.25,clearcoat:1}),0,0,0,bulbe,false);iris.rotation.x=PI/2;
  const pup=mesh(new THREE.SphereGeometry(ER*1.012,24,6,0,PI*2,0,0.3),MAT_PUP,0,0,0,bulbe,false);pup.rotation.x=PI/2;
  const b1=mesh(SPH(ER*0.13,10,8),MAT_BRILL,ER*0.3,ER*0.32,ER*0.95,e,false),b2=mesh(SPH(ER*0.06,8,6),MAT_BRILL,-ER*0.28,-ER*0.25,ER*0.97,e,false);
  const pH=mesh(new THREE.SphereGeometry(ER*1.08,28,14,0,PI*2,0,PI/2),mp,0,0,0,e,false);const pB=mesh(new THREE.SphereGeometry(ER*1.07,28,14,0,PI*2,PI/2,PI/2),mp,0,0,0,e,false);
  const cil=mesh(new THREE.TorusGeometry(ER*1.08,ER*(o.cils?0.075:0.05),6,28,PI),MAT_CIL,0,0,0,pH,false);cil.rotation.x=PI/2;
  if(o.cils){const l=mesh(CAPS(ER*0.05,ER*0.22,4),MAT_CIL,s*ER*0.95,ER*0.12,ER*0.3,pH,false);l.rotation.z=-s*1.0}
  const hum=mesh(new THREE.TorusGeometry(ER*1.04,ER*0.05,6,24,PI*0.8),MAT_HUMIDE,0,0,0,pB,false);hum.rotation.set(PI/2,0,PI*0.1);hum.visible=false;nodep(hum);
  const goutte=mesh(SPH(ER*0.2,14,10),MAT_LARME,0,-ER*0.62,ER*0.86,e,false);goutte.visible=false;nodep(goutte);
  C.yeux.push({s,e,bulbe,pH,pB,b1,b2,hum,goutte})}
 // sourcils (arc epais)
 C.sourcils=[];for(const s of[-1,1]){const p=G(s*0.36,0.42,0.86,hc);const cv=new THREE.QuadraticBezierCurve3(V3(-0.2,-0.03,-0.03),V3(0,0.06,0.04),V3(0.2,-0.02,-0.05));const sb=mesh(new THREE.TubeGeometry(cv,12,o.sourcil||0.055,8,false),mh,0,0,0,p,false);sb.scale.x=s>0?1:-1;
  for(const e of[-1,1])mesh(SPH(o.sourcil||0.055,8,6),mh,s*e*0.2,-0.025,-0.04,p,false);C.sourcils.push({s,p})}
 // larmes (trajet sur la joue) : cote droit du visage (s=+1)
 C.larmes=[];for(const s of[-1,1]){const pts=[];for(let i=0;i<=12;i++){const k=i/12;const d=V3(s*(0.36+0.08*k),-0.12-0.62*k,0.93-0.2*k).normalize();pts.push(d.multiply(crane.scale).multiplyScalar(1.015))}
  const cv=new THREE.CatmullRomCurve3(pts);const tg=new THREE.TubeGeometry(cv,40,0.022,6,false);const tm=new THREE.Mesh(tg,MAT_HUMIDE);hc.add(tm);tm.visible=false;nodep(tm);
  const dr=mesh(SPH(0.05,16,12),MAT_LARME,0,0,0,hc,false);dr.scale.set(0.75,1.25,0.6);dr.visible=false;nodep(dr);C.larmes.push({s,cv,tm,dr,n:tg.index.count})}
 // ---- cheveux ----
 const cal=mesh(new THREE.SphereGeometry(1.045,40,24,0,PI*2,0,o.calotte||1.25),mh,0,0.02,-0.04,hc);cal.rotation.x=-(o.calx||0.42);cal.scale.set(o.tl||1,1,1);
 const meche=(x,y,z,r,sx=1,sy=0.7,sz=1,m=mh)=>{const q=mesh(SPH(r,16,12),m,x,y,z,hc);q.scale.set(sx,sy,sz);return q};
 if(o.style==='pere'){for(let i=0;i<9;i++){const a=-0.9+i*0.225;meche(Math.sin(a)*0.82,0.62+Math.cos(a*1.3)*0.08,0.5+Math.cos(a)*0.08,0.22,1.1,0.55,1)}
  const gris=tissu(0x6e665e,0.8);for(const a of[-1,1]){meche(a*0.93*(o.tl||1),0.2,0.05,0.24,0.22,0.6,0.8,o.gris===false?mh:gris);meche(a*0.86*(o.tl||1),0.38,-0.25,0.33,0.32,0.7,0.95,mh)}}
 if(o.style==='ado'){for(let i=0;i<7;i++){const a=-0.75+i*0.25;meche(Math.sin(a)*0.75,0.7+Math.cos(a*2)*0.05,0.5,0.24,1.1,0.6,1)}meche(0.28,0.45,0.85,0.25,1.5,0.85,0.7).rotation.z=-0.5;meche(-0.05,0.55,0.86,0.2,1.6,0.6,0.6).rotation.z=-0.3;
  for(let i=0;i<10;i++){const a=rnd()*PI*2,b=0.2+rnd()*0.9;meche(Math.sin(a)*Math.sin(b)*0.95,Math.cos(b)*0.95+0.08,Math.cos(a)*Math.sin(b)*0.95-0.1,0.2,1,0.7,1)}}
 if(o.style==='jeune'){for(let i=0;i<7;i++){const a=-0.75+i*0.25;meche(Math.sin(a)*0.75,0.72,0.45,0.22,1.1,0.5,1)}meche(0.3,0.55,0.8,0.24,1.6,0.6,0.7).rotation.z=-0.45;for(const a of[-1,1])meche(a*0.92,0.3,0.0,0.3,0.25,0.6,0.9)}
 if(o.style==='mere'){meche(0,0.95,-0.55,0.42,1,0.85,1);for(let i=0;i<8;i++){const a=-0.8+i*0.23;meche(Math.sin(a)*0.8,0.66,0.5+Math.cos(a)*0.06,0.24,1.1,0.55,1)}
  for(const a of[-1,1]){const l=mesh(CAPS(0.07,0.55,8),mh,a*0.9,-0.15,0.35,hc);l.rotation.z=a*0.12;l.rotation.x=-0.1}
  const band=mesh(new THREE.TorusGeometry(1.06,0.09,10,48),tissu(0xe0a526,0.9),0,0.42,-0.05,hc);band.rotation.x=PI/2-0.75;band.scale.set(o.tl||1,1,1);
  mesh(SPH(0.16,12,10),tissu(0xe0a526,0.9),0.25,1.18,-0.55,hc).scale.set(1.4,0.8,1)}
 // capuche sur la tete
 if(o.capuche){C.capTete=mesh(new THREE.SphereGeometry(1.2,32,20,PI/2+1.05,PI*2-2.1,0,2.2),mt,0,0.05,-0.08,hc);C.capTete.material=mt.clone();C.capTete.material.side=THREE.DoubleSide;C.capTete.visible=false}
 // ecouteurs
 if(o.ecouteurs){C.ecouteurs=G(0,0,0,hc);for(const a of[-1,1]){mesh(SPH(0.09,10,8),mc(0xf2f2f2,0.3),a*0.95,-0.1,0.18,C.ecouteurs,false)}}
 // ---- bras (IK) ----
 C.bras={};const A=o.bra||0.27,B=o.avb||0.26,mm=o.manche||mt;
 for(const s of[-1,1]){const sh=V3(s*0.19,0.31,0);const up=mesh(CAPS(0.058,A-0.05,10),mm,0,0,0,C.buste);const lo=mesh(CAPS(0.05,B-0.04,10),mm,0,0,0,C.buste);const coude=mesh(SPH(0.058,12,10),mm,0,0,0,C.buste);
  const poignet=G(0,0,0,C.buste);mesh(new THREE.TorusGeometry(0.048,0.012,8,20),o.poignet||mm,0,-0.005,0,poignet,false).rotation.x=PI/2;mesh(CYL(0.032,0.036,0.04,12),mp,0,0.02,0,poignet,false);
  const h=main(poignet,mp,s>0?1:-1,o.main||1.1);h.position.y=0.03;
  C.bras[s]={sh,A,B,up,lo,coude,poignet,h};
  if(o.alliance&&s>0){const al=mesh(new THREE.TorusGeometry(0.0115,0.0032,8,20),new THREE.MeshStandardMaterial({color:0xd4a94a,roughness:0.15,metalness:1}),0,0.012,0,h.userData.D[2][0],false);al.rotation.x=PI/2;C.alliance=al}}
 g.updateMatrixWorld(true);return C}
// pose d'un bras : cible du poignet (monde), direction des doigts F et normale de paume N (monde), pole du coude (local buste)
const _q=new THREE.Quaternion(),_m=new THREE.Matrix4();
function bras(C,s,cibleW,F,N,pole){const b=C.bras[s];C.g.updateMatrixWorld(true);const T=C.buste.worldToLocal(cibleW.clone());
 const d=T.clone().sub(b.sh);let Ld=d.length();const Lm=b.A+b.B-0.002;if(Ld>Lm){Ld=Lm}d.normalize();
 const ca=cl((b.A*b.A+Ld*Ld-b.B*b.B)/(2*b.A*Ld),-1,1),an=Math.acos(ca);const P=(pole||V3(s*0.5,-1,-0.2)).clone();P.sub(d.clone().multiplyScalar(P.dot(d))).normalize();
 const el=b.sh.clone().add(d.clone().multiplyScalar(Math.cos(an)*b.A)).add(P.multiplyScalar(Math.sin(an)*b.A));const wr=b.sh.clone().add(d.clone().multiplyScalar(Ld));
 orienter(b.up,b.sh,el);orienter(b.lo,el,wr);b.coude.position.copy(el);b.poignet.position.copy(wr);
 // orientation de la main
 C.buste.getWorldQuaternion(_q);_q.invert();const f=(F||wr.clone().sub(el)).clone();if(F)f.applyQuaternion(_q);f.normalize();let n=(N||V3(0,0,1)).clone();if(N)n.applyQuaternion(_q);
 const z=n.clone().negate();z.sub(f.clone().multiplyScalar(z.dot(f))).normalize();const x=V3().crossVectors(f,z).normalize();_m.makeBasis(x,f,z);b.poignet.quaternion.setFromRotationMatrix(_m)}
function brasRepos(C,s,lx,ly,lz){// main posee (cible en local buste)
 const b=C.bras[s];C.g.updateMatrixWorld(true);const w=C.buste.localToWorld(V3(lx,ly,lz));bras(C,s,w,null,null)}
// ---------- mise a jour du visage ----------
function visage(C,t){C.t=t;const f=C.f;
 // talk : ouverture animee
 f.talkv=f.talk>0?f.talk*(0.25+0.75*Math.abs(Math.sin(t*11.3)*Math.sin(t*7.1+1))):0;
 for(const y of C.yeux){const lid=cl(f.lid+(y.s>0?f.winkR||0:f.winkL||0),0,1),lidL=cl(f.lidL,0,1);
  y.pH.rotation.x=lerp(-0.62,1.5,lid)-f.brow*0.12;y.pB.rotation.x=lerp(0.62,-0.2,lidL)+(lid>0.95?-0.4:0);
  y.bulbe.rotation.set(-f.gy*0.45,f.gx*0.5,0);y.b1.visible=y.b2.visible=lid<0.7;
  y.hum.visible=f.wet>0.05;y.goutte.visible=f.well>0.05&&y.s===C.side;y.goutte.scale.setScalar(0.4+f.well*0.9)}
 for(const b of C.sourcils){b.p.position.y=0.42+f.brow*0.12-(f.browIn<0?-f.browIn*0.03:0);b.p.rotation.z=-b.s*f.browIn*0.32;b.p.position.x=b.s*(0.36-Math.max(0,-f.browIn)*0.03)}
 for(const l of C.larmes){const on=f.tear>0.01&&l.s===C.side;l.tm.visible=on;l.dr.visible=on&&f.tear<0.99;if(on){const k=cl01(f.tear);l.tm.geometry.setDrawRange(0,Math.floor(l.n*k/6)*6);l.dr.position.copy(l.cv.getPointAt(Math.min(0.999,k)))}}
 dessinerBouche(C)}
const EXPR={neutre:{},ferme:{lid:0.3,brow:-0.25,browIn:-0.3,smile:-0.15,tight:0.6},severe:{lid:0.3,brow:-0.4,browIn:-0.8,smile:-0.4,tight:0.8},agace:{lid:0.35,brow:-0.2,browIn:-0.5,smile:-0.45,tight:0.3},
 dort:{lid:1,lidL:0.2,smile:0.05},fauxdort:{lid:1,lidL:0.5,brow:-0.2,browIn:-0.2,tight:0.4},inquiet:{lid:0.1,brow:0.35,browIn:0.6,smile:-0.2},ecoute:{lid:0.45,brow:0.15,browIn:0.55,smile:0.1,wet:1},
 triste:{lid:0.35,brow:0.1,browIn:0.9,smile:-0.45,wet:1},rire:{lid:0.55,lidL:0.6,brow:0.4,smile:1,open:0.75,wide:0.6,blush:0.6},sourire:{lid:0.25,lidL:0.35,smile:0.85,blush:0.35},
 tendre:{lid:0.3,lidL:0.3,brow:0.1,browIn:0.3,smile:0.6,blush:0.3},comprend:{lid:0.05,brow:0.45,browIn:0.7,open:0.12,smile:-0.1,wet:0.6},doux:{lid:0.35,lidL:0.15,brow:0.05,browIn:0.25,smile:0.35},
 concentre:{lid:0.25,brow:-0.15,browIn:-0.2,smile:-0.05,tight:0.3},hesite:{lid:0.2,brow:0.2,browIn:0.5,smile:-0.25,tight:0.5},decide:{lid:0.2,brow:-0.05,browIn:0.1,smile:0.2},soupir:{lid:0.6,brow:0.3,browIn:-0.1,open:0.18,smile:-0.3}};
function expr(C,nom,k=1,extra){const base={lid:0.12,lidL:0,brow:0,browIn:0,smile:0,open:0,wide:0,tight:0,blush:0,trem:0,talk:0,gx:0,gy:0,tear:0,well:0,wet:0,winkL:0,winkR:0};const e=Object.assign({},base,EXPR[nom]||{});
 for(const k_ in base)C.f[k_]=lerp(base[k_],e[k_],k);if(extra)Object.assign(C.f,extra)}
function melange(C,a,b,k,extra){const A=Object.assign({lid:0.12,lidL:0,brow:0,browIn:0,smile:0,open:0,wide:0,tight:0,blush:0,wet:0},EXPR[a]||{}),B=Object.assign({lid:0.12,lidL:0,brow:0,browIn:0,smile:0,open:0,wide:0,tight:0,blush:0,wet:0},EXPR[b]||{});
 expr(C,'neutre');for(const k_ in A)C.f[k_]=lerp(A[k_],B[k_],k);if(extra)Object.assign(C.f,extra)}
// clignement naturel
const cligne=(t,ph=0)=>{const x=((t+ph)%3.7);return x<0.13?Math.sin(x/0.13*PI):0};
// ---------- les personnages du film ----------
const BLEU=tissu(0x2c3e5c,0.8),GRISCH=tissu(0x8a8f96,0.95);
const PERE=perso({hr:0.13,style:'pere',haut:BLEU,col:BLEU,zip:1,ventre:1,machoire:1,tl:1.06,nez:0.15,barbe:1,iris:0x5a3a22,alliance:1,larg:0.165,bra:0.32,avb:0.31,main:1.0,oeil:0.19,sourcil:0.06,bas:tissu(0x3a3e46)});
const FILS=perso({hr:0.122,style:'ado',haut:tissu(0x6b7f6a,0.95),capuche:1,ecouteurs:1,iris:0x7a5a2e,oreilles:1,larg:0.13,torse:0.15,oeil:0.21,nez:0.11,bra:0.25,avb:0.24,bas:tissu(0x34405a)});
const FILS18=perso({hr:0.124,style:'jeune',haut:BLEU,manche:BLEU,col:BLEU,tshirt:tissu(0xede6da),iris:0x7a5a2e,oreilles:1,larg:0.14,torse:0.16,oeil:0.2,nez:0.115,bra:0.31,avb:0.3,main:1.0,barbe:0.25,bas:tissu(0x34405a)});
const MERE=perso({hr:0.122,style:'mere',haut:rayures('#f5f1e8','#2c3e5c',16),manche:rayures('#f5f1e8','#2c3e5c',10),tablier:tissu(0x9db89a),iris:0x7a5a2e,cils:1,grain:1,levre:'#b04a4a',larg:0.13,torse:0.16,oeil:0.21,nez:0.105,bra:0.26,avb:0.25,bas:tissu(0x5a5048)});
const PEREJ=perso({hr:0.13,style:'pere',gris:false,haut:tissu(0x9a5a48,0.95),col:null,ventre:0,machoire:1,tl:1.05,nez:0.15,barbe:0.4,iris:0x5a3a22,alliance:1,larg:0.16,bra:0.29,avb:0.28,oeil:0.19,sourcil:0.06});
const TOUS=[PERE,FILS,FILS18,MERE,PEREJ];
