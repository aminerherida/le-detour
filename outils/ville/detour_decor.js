// ===== LE DÉTOUR — décor extérieur : rue pavillonnaire, carrefour en T, rond-point au tilleul, route du lac =====
// Repere monde (metres) : rue principale le long de z (maison familiale z=+150), carrefour en T a z=0, route transversale le long de x,
// rond-point centre (110,0,0), route du lac vers +x, lac au nord-est (z<0).
const VILLE=G();
const tex=(w,h,f,rx=1,ry=1)=>{const t=canv(w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t};
const bruit=(g,w,h,base,n,amp,sz=2)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(rnd()-0.5)*amp;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(rnd()*w,rnd()*h,sz+rnd()*sz,sz+rnd()*sz)}};
const ASPH=tex(512,512,(g,w,h)=>{bruit(g,w,h,'#5b5f66',9000,0.16,1.5);for(let i=0;i<40;i++){g.strokeStyle='rgba(20,20,24,0.25)';g.lineWidth=1+rnd()*2;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-0.5)*60;y+=(rnd()-0.5)*60;g.lineTo(x,y)}g.stroke()}});
const HERBE=tex(512,512,(g,w,h)=>{bruit(g,w,h,'#6d8a4e',14000,0.2,2);for(let i=0;i<300;i++){g.fillStyle=rnd()<0.5?'rgba(150,170,90,0.25)':'rgba(40,70,30,0.25)';g.beginPath();g.arc(rnd()*w,rnd()*h,4+rnd()*14,0,7);g.fill()}});
const TROT=tex(256,256,(g,w,h)=>{g.fillStyle='#b9b2a6';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){const k=0.9+rnd()*0.12;g.fillStyle=`rgb(${200*k|0},${193*k|0},${182*k|0})`;g.fillRect(x+2,y+2,60,60)}});
const TUILE=tex(256,256,(g,w,h)=>{g.fillStyle='#8a3f2c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=-16;x<w;x+=32){const o=(y/32)%2?16:0,k=0.85+rnd()*0.25;const gr=g.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,`rgb(${196*k|0},${96*k|0},${70*k|0})`);gr.addColorStop(1,`rgb(${140*k|0},${62*k|0},${44*k|0})`);g.fillStyle=gr;g.beginPath();g.ellipse(x+o+16,y+14,15,17,0,0,PI);g.fill();g.fillRect(x+o+1,y,30,14)}});
const ENDUIT=tex(256,256,(g,w,h)=>bruit(g,w,h,'#ffffff',5000,0.07,2));
const EAU=tex(512,512,(g,w,h)=>{g.fillStyle='#8aa0b0';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.strokeStyle=`rgba(255,255,255,${0.05+rnd()*0.12})`;g.lineWidth=1;const x=rnd()*w,y=rnd()*h,l=10+rnd()*40;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y);g.stroke()}});
const M={asph:new THREE.MeshStandardMaterial({map:ASPH,roughness:0.92}),herbe:new THREE.MeshStandardMaterial({map:HERBE,roughness:1}),trot:new THREE.MeshStandardMaterial({map:TROT,roughness:0.9}),
 tuile:new THREE.MeshStandardMaterial({map:TUILE,roughness:0.85}),enduit:new THREE.MeshStandardMaterial({map:ENDUIT,roughness:0.9}),
 vitre:new THREE.MeshStandardMaterial({color:0x2a3a4c,roughness:0.06,metalness:0.4}),vitreOn:new THREE.MeshStandardMaterial({color:0xffd59a,emissive:0xffb466,emissiveIntensity:1.6,roughness:0.5}),
 blanc:mc(0xf2ede4,0.7),bois:mc(0x7a5034,0.75),volet:mc(0x6e8fa6,0.7),haie:new THREE.MeshStandardMaterial({color:0x3f6a3a,roughness:1}),fer:mc(0x2a2d33,0.5,0.6),
 lampe:new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffd59a,emissiveIntensity:3}),bord:mc(0xc9c3b8,0.85),
 eau:new THREE.MeshStandardMaterial({map:EAU,color:0xb8c8d4,roughness:0.08,metalness:0.85}),tronc:mc(0x5e4434,0.95)};
const FEUILLES=[0x4f7a3a,0x5d8a42,0x6b9448,0x46703a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.95}));
const FACADES=[0xf2e3c6,0xe9d2b4,0xf4ead8,0xdcc8b0,0xe8d9c4,0xd9c2a8,0xf0dcc8,0xc9d4d0,0xe6d0c0];
// geometries partagees
const UB=new THREE.BoxGeometry(1,1,1),URB=rbox(1,1,1,0.12,2),USPH=SPH(1,16,12),UCYL=CYL(1,1,1,14),UICO=new THREE.IcosahedronGeometry(1,3);
// ---- sol ----
mesh(new THREE.PlaneGeometry(3000,3000),M.herbe,0,-0.03,0,VILLE,false).rotation.x=-PI/2;M.herbe.map.repeat.set(300,300);
function route(x0,z0,x1,z1,w){const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),M.asph.clone());m.material.map=ASPH.clone();m.material.map.repeat.set(w/8,l/8);m.material.map.needsUpdate=true;m.rotation.x=-PI/2;m.rotation.z=Math.atan2(dx,dz)+PI;m.position.set((x0+x1)/2,0.01,(z0+z1)/2);m.receiveShadow=true;VILLE.add(m);return m}
function trottoir(x0,z0,x1,z1,w){const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);inst(URB,M.trot,(x0+x1)/2,0.07,(z0+z1)/2,w,0.16,l,ry,false)}
function marquage(x0,z0,x1,z1,pas=6,lg=3){const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);for(let s=pas/2;s<l;s+=pas){const k=s/l;inst(UB,0xe8e6de,x0+dx*k,0.025,z0+dz*k,0.15,0.01,lg,ry,false)}}
// rue principale (le long de z) et route transversale (le long de x)
route(0,4,0,190,8);trottoir(-5.2,8,-5.2,190,2.4);trottoir(5.2,8,5.2,190,2.4);marquage(0,10,0,188);
route(-240,0,96,0,8);trottoir(-240,-5.2,96,-5.2,2.4);trottoir(-240,5.2,-6.5,5.2,2.4);trottoir(6.5,5.2,94,5.2,2.4);marquage(-238,0,-6,0);marquage(6,0,94,0);
// ligne stop / cédez au carrefour
for(let k=-3.6;k<0;k+=0.6)inst(UB,0xf2f0ea,k+0.3,0.026,6.2,0.4,0.01,0.25,0,false);inst(UB,0xf2f0ea,1.9,0.026,6.5,3.6,0.01,0.3,0,false);
// ---- maisons ----
function maison(x,z,ry,v){const w=7+(v%3)*0.8,d=6.5,h=3.1+(v%2)*0.3,col=FACADES[v%FACADES.length];
 const c=Math.cos(ry),s=Math.sin(ry),P=(lx,ly,lz)=>[x+lx*c+lz*s,ly,z-lx*s+lz*c];
 const B=(geo,mat,lx,ly,lz,sx,sy,sz,o=true,col2=null,rx=0)=>{const p=P(lx,ly,lz);inst(geo,mat,p[0],p[1],p[2],sx,sy,sz,ry,o,rx,0,col2)};
 B(URB,M.enduit,0,h/2,0,w,h,d,true,col);B(UB,M.bord,0,0.25,0,w+0.12,0.5,d+0.12,true,null);
 // toit (prisme arrondi)
 const rg=ROOF[v%2];B(rg,M.tuile,0,h-0.05,0,(w+0.9)/8,1,(d+0.9)/7.4,true,null);
 // fenetres facade avant (+z) et porte
 const large=w>7.5,FX_=large?[-w/2+1.5,w/2-1.5]:[-w/2+1.6];const dxp=large?0:w/2-1.7;
 for(let i=0;i<FX_.length;i++){const dx=FX_[i];
  B(URB,M.blanc,dx,1.75,d/2+0.02,1.25,1.4,0.14);B(UB,(v+i)%3===0?M.vitreOn:M.vitre,dx,1.75,d/2+0.08,1.0,1.15,0.04,false);B(UB,M.blanc,dx,1.75,d/2+0.11,0.06,1.15,0.04,false);B(UB,M.blanc,dx,1.06,d/2+0.16,1.4,0.08,0.3);
  for(const a of[-1,1])B(URB,M.volet,dx+a*0.95,1.75,d/2+0.06,0.6,1.45,0.08,true,null);
  if((v+i)%2===0){B(URB,M.bois,dx,1.18,d/2+0.32,1.1,0.2,0.25);for(let f=0;f<5;f++)B(USPH,[0xd84a4a,0xe8a040,0xf2d0d8,0xd85a8a][(f+v)%4],dx-0.4+f*0.2,1.36,d/2+0.33,0.1,0.09,0.1,false)}}
 // fenetres a l'etage sous le pignon
 B(URB,M.blanc,0,h+0.8,d/2+0.66,0.9,0.9,0.12);B(UB,(v%4===0)?M.vitreOn:M.vitre,0,h+0.8,d/2+0.73,0.7,0.7,0.04,false);
 B(URB,M.blanc,dxp,1.15,d/2+0.02,1.3,2.35,0.16);B(URB,[M.bois,mc(0x3f5a6e,0.6),mc(0x8a3a2e,0.6)][v%3],dxp,1.1,d/2+0.08,1.0,2.15,0.1);B(USPH,mc(0xd8b04a,0.3,0.8),dxp+0.36,1.1,d/2+0.16,0.05,0.05,0.05,false);
 B(URB,M.bord,dxp,0.09,d/2+0.6,1.6,0.18,0.9);
 {const p=P(dxp+0.9,2.35,d/2+0.12);inst(USPH,M.lampe,p[0],p[1],p[2],0.1,0.13,0.1,ry,false);LAMPES.push(p)}
 // cheminee
 B(URB,M.enduit,w*0.25,h+1.3,-d*0.15,0.7,1.6,0.7,true,col);B(URB,M.bord,w*0.25,h+2.15,-d*0.15,0.85,0.15,0.85);
 // jardin : haie, cloture, boite aux lettres, arbre
 for(const a of[-1,1]){B(URB,M.haie,a*(w/2+1.6),0.55,d/2+2.2,1.2,1.1,4.8,true,null)}
 for(let k=-3;k<=3;k++)if(Math.abs(k)>0)B(URB,M.blanc,k*1.2,0.45,d/2+4.6,0.12,0.9,0.12);B(UB,M.blanc,-1.8,0.75,d/2+4.6,3.6,0.08,0.06);B(UB,M.blanc,1.8,0.75,d/2+4.6,3.6,0.08,0.06);
 B(URB,[mc(0xc84a3a,0.5),mc(0x3a6a8a,0.5),mc(0xe0c060,0.5)][v%3],2.6,1.0,d/2+4.75,0.35,0.3,0.45);B(UCYL,M.fer,2.6,0.45,d/2+4.75,0.04,0.9,0.04);
 if(v%3!==1){const p=P((v%2?-1:1)*(w/2-0.5),0,d/2+2.6);arbre(p[0],p[2],0.75+((v*7)%5)/10)}}
const ROOF=[0,1].map(k=>{const sh=new THREE.Shape();sh.moveTo(-4,0);sh.lineTo(0,2.3+k*0.4);sh.lineTo(4,0);sh.lineTo(-4,0);const g=new THREE.ExtrudeGeometry(sh,{depth:7.4,bevelEnabled:true,bevelThickness:0.18,bevelSize:0.18,bevelSegments:3,curveSegments:4});g.translate(0,0,-3.7);g.computeVertexNormals();return g});
const LAMPES=[];
// ---- arbres ----
function arbre(x,z,s=1,type=0){inst(UCYL,M.tronc,x,1.3*s,z,0.13*s,2.6*s,0.13*s,0,true);const m=FEUILLES[Math.floor(rnd()*4)];
 const n=type===1?5:7;for(let i=0;i<n;i++){const a=rnd()*PI*2,r=type===1?0.25:0.4+rnd()*0.6,y=(type===1?2.6+i*1.1:3.1+rnd()*1.4)*s,sc=(type===1?1.15-i*0.08:0.85+rnd()*0.6)*s;inst(UICO,m,x+Math.cos(a)*r*s,y,z+Math.sin(a)*r*s,sc*(type===1?0.9:1),sc*(type===1?1.5:0.85),sc*(type===1?0.9:1),rnd()*6,true)}}
function peuplier(x,z,s=1){inst(UCYL,M.tronc,x,1.5*s,z,0.15*s,3*s,0.15*s,0,true);const m=FEUILLES[Math.floor(rnd()*4)];for(let i=0;i<4;i++)inst(UICO,m,x+(rnd()-0.5)*0.4,(3.6+i*2.3)*s,z+(rnd()-0.5)*0.4,1.5*s*(1-i*0.12),2.3*s,1.5*s*(1-i*0.12),rnd()*6,true)}
// rangées de maisons
let vv=0;
for(let z=20;z<185;z+=15){maison(-14,z+rnd()*1.5,PI/2,vv++);maison(14,z+3+rnd()*1.5,-PI/2,vv++)}
for(let x=-30;x>-235;x-=15){maison(x,14,PI,vv++);maison(x+5,-14,0,vv++)}
for(let x=28;x<88;x+=15){maison(x,14,PI,vv++)}
// maison familiale (z=150, cote droit x=+14) : marquee
const MAISON_F={x:14,z:150};
// lampadaires
function lampadaire(x,z,ry){inst(UCYL,M.fer,x,2.6,z,0.07,5.2,0.07,0,true);inst(UCYL,M.fer,x,0.15,z,0.18,0.3,0.18,0,true);const c=Math.cos(ry),s=Math.sin(ry);inst(UB,M.fer,x+s*0.6,5.15,z+c*0.6,0.08,0.08,1.2,ry,true);const p=[x+s*1.15,5.0,z+c*1.15];inst(URB,M.fer,p[0],5.12,p[2],0.5,0.18,0.35,ry,true);inst(USPH,M.lampe,p[0],p[1],p[2],0.2,0.1,0.16,ry,false);LAMPES.push(p)}
for(let z=14;z<185;z+=26){lampadaire(-6.3,z,PI/2);lampadaire(6.3,z+13,-PI/2)}
for(let x=-20;x>-235;x-=26)lampadaire(x,-6.3,0);for(let x=16;x<92;x+=26)lampadaire(x,6.3,PI);
// voitures garees (simplifiees, rondes)
const CARC=[0x8a9aa8,0xd8d4cc,0x3a4a5e,0x9a3a34,0x4a6a58,0xc8b080];
function garee(x,z,ry,k){const c=Math.cos(ry),s=Math.sin(ry),P=(lx,ly,lz)=>[x+lx*c+lz*s,ly,z-lx*s+lz*c];const col=CARC[k%6];
 let p=P(0,0.62,0);inst(URB,mc(0xffffff,0.35,0.3),p[0],p[1],p[2],1.7,0.6,3.9,ry,true,0,0,col);p=P(0,1.12,0.2);inst(URB,mc(0xffffff,0.35,0.3),p[0],p[1],p[2],1.5,0.5,2.0,ry,true,0,0,col);p=P(0,1.12,0.2);inst(URB,M.vitre,p[0],p[1],p[2],1.53,0.4,1.85,ry,false);
 for(const a of[-1,1])for(const b of[-1.25,1.25]){p=P(a*0.8,0.34,b);inst(UCYL,mc(0x1c1c20,0.8),p[0],p[1],p[2],0.34,0.24,0.34,ry,true,0,PI/2)}}
let kk=0;for(let z=30;z<180;z+=23){garee(-3.0,z,0,kk++);if(z%2)garee(3.0,z+9,PI,kk++)}for(let x=-40;x>-200;x-=31)garee(x,2.9,-PI/2,kk++);
// ---- carrefour : panneau directionnel (face a la voiture qui arrive, vers +z) ----
const PANNEAU=G(0,0,-7.2,VILLE);
{mesh(CYL(0.07,0.07,3.4,12),M.fer,0,1.7,0,PANNEAU);
 const plaque=(txt,dir,y)=>{const t=canv(1024,200,g=>{g.fillStyle='#f6f4ee';g.beginPath();if(dir<0){g.moveTo(0,100);g.lineTo(110,0);g.lineTo(1024,0);g.lineTo(1024,200);g.lineTo(110,200)}else{g.moveTo(1024,100);g.lineTo(914,0);g.lineTo(0,0);g.lineTo(0,200);g.lineTo(914,200)}g.closePath();g.fill();g.strokeStyle='#1f2a3a';g.lineWidth=12;g.stroke();g.fillStyle='#1f2a3a';g.font='900 96px "Segoe UI Black","Arial Black",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,512+dir*-30,106)});
  const m=mesh(new THREE.PlaneGeometry(2.6,0.5),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:0.5,roughness:0.6,side:THREE.DoubleSide}),dir*1.3,y,0.09,PANNEAU);return m};
 plaque('Lycée · Centre',-1,3.0);plaque('Route du lac',1,2.4)}
// mur de pierre + haie derriere le carrefour, champ
inst(URB,mc(0xb8ad9c,0.95),0,0.6,-10,24,1.2,0.8,0,true);for(let x=-11;x<=11;x+=2.2)inst(UICO,M.haie,x,1.7,-10.4,1.4,1.0,0.9,rnd(),true);arbre(-8,-14,1.3);arbre(9,-15,1.1);
// ---- rond-point au tilleul ----
const RP=V3(110,0,0);
{const ring=new THREE.Mesh(new THREE.RingGeometry(7.6,17,72),M.asph);ring.rotation.x=-PI/2;ring.position.set(RP.x,0.012,RP.z);ring.receiveShadow=true;VILLE.add(ring);
 mesh(CYL(7.6,7.8,0.28,72),M.bord,RP.x,0.14,RP.z,VILLE);mesh(CYL(7.3,7.3,0.3,72),M.herbe,RP.x,0.16,RP.z,VILLE).material=new THREE.MeshStandardMaterial({color:0x5f8a48,roughness:1});
 for(let i=0;i<48;i++){const a=i/48*PI*2;inst(UB,0xe8e6de,RP.x+Math.cos(a)*12.2,0.025,RP.z+Math.sin(a)*12.2,0.15,0.01,0.9,-a,false)}
 // massifs de fleurs en couronne
 for(let i=0;i<90;i++){const a=rnd()*PI*2,r=5.6+rnd()*1.3;inst(USPH,[0xd84a5a,0xf2a040,0xf2e2a0,0xb86ad8][i%4],RP.x+Math.cos(a)*r,0.42,RP.z+Math.sin(a)*r,0.22,0.18,0.22,0,false)}
 // le tilleul
 const T=G(RP.x,0.3,RP.z,VILLE);window.TILLEUL=T;
 mesh(CYL(0.38,0.6,4.2,16),M.tronc,0,2.1,0,T);
 for(let i=0;i<5;i++){const a=i/5*PI*2,b=mesh(CYL(0.12,0.22,3,10),M.tronc,Math.cos(a)*0.7,4.6,Math.sin(a)*0.7,T);b.rotation.set(Math.sin(a)*0.6,0,-Math.cos(a)*0.6)}
 for(let i=0;i<46;i++){const a=rnd()*PI*2,r=rnd()*3.6,y=5.4+rnd()*3.2-r*0.3,sc=1.3+rnd()*1.1;const o=mesh(UICO,FEUILLES[i%4],Math.cos(a)*r,y,Math.sin(a)*r,T);o.scale.set(sc,sc*0.85,sc)}
 // banc
 const bc=G(RP.x-3.4,0.3,RP.z+3.4,VILLE);bc.rotation.y=-PI/4;for(let k=0;k<3;k++)mesh(rbox(1.8,0.06,0.14,0.03),M.bois,0,0.48,-0.18+k*0.16,bc);mesh(rbox(1.8,0.32,0.06,0.03),M.bois,0,0.78,-0.3,bc);for(const a of[-0.8,0.8])mesh(rbox(0.06,0.48,0.5,0.02),M.fer,a,0.24,-0.05,bc);
 route(RP.x,17,RP.x,200,8);marquage(RP.x,19,RP.x,198);route(126,0,170,0,8);
 // panneaux du rond-point
 const pan=(txt,x,z,ry)=>{const g=G(x,0,z,VILLE);g.rotation.y=ry;mesh(CYL(0.06,0.06,2.6,10),M.fer,0,1.3,0,g);const t=canv(512,160,c=>{c.fillStyle='#f6f4ee';c.fillRect(0,0,512,160);c.strokeStyle='#1f2a3a';c.lineWidth=10;c.strokeRect(5,5,502,150);c.fillStyle='#1f2a3a';c.font='900 70px "Segoe UI Black","Arial Black",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,256,84)});mesh(new THREE.PlaneGeometry(1.8,0.56),new THREE.MeshStandardMaterial({map:t,roughness:0.6,side:THREE.DoubleSide}),0,2.4,0.07,g)};
 pan('Lycée ↓',RP.x+6,RP.z+19,PI);pan('Lac →',RP.x+19,RP.z-6,-PI/2)}
// maisons et arbres autour du rond-point et de la route du Lycee
for(let z=34;z<200;z+=16){maison(RP.x-14,z,PI/2,vv++);maison(RP.x+14,z+5,-PI/2,vv++)}
for(let i=0;i<10;i++)arbre(RP.x-22+rnd()*44,-26-rnd()*16,1+rnd()*0.4);
// ---- route du lac (vers +x) : peupliers, lac au nord, collines ----
const LACX=290,LACZ=-120;
route(170,0,420,10,8);marquage(172,0,418,10,7,3.4);
for(let x=132;x<420;x+=9){const zz=(x-170)/250*10*(x>170?1:0);peuplier(x,zz-6.5,0.95+rnd()*0.2);peuplier(x+4,zz+6.5,0.95+rnd()*0.2)}
{const lac=new THREE.Mesh(new THREE.CircleGeometry(1,96),M.eau);lac.scale.set(150,85,1);lac.rotation.x=-PI/2;lac.position.set(LACX,0.03,LACZ);VILLE.add(lac);EAU.repeat.set(6,4);
 const rive=new THREE.Mesh(new THREE.RingGeometry(1,1.06,96),mc(0xb8a888,1));rive.scale.set(150,85,1);rive.rotation.x=-PI/2;rive.position.set(LACX,0.035,LACZ);VILLE.add(rive);
 for(let i=0;i<160;i++){const a=rnd()*PI*2,r=1.02+rnd()*0.05;inst(UCYL,mc(0x7a8a4a,1),LACX+Math.cos(a)*150*r,0.6,LACZ+Math.sin(a)*85*r,0.08,1.2+rnd(),0.08,0,false)}
 // ponton
 for(let k=0;k<8;k++)inst(UB,M.bois,LACX-20,0.35,LACZ+82-k*1.2,2.2,0.1,1.0,0,true);}
// collines
for(let i=0;i<22;i++){const a=-PI*0.95+i/22*PI*1.9,r=520+rnd()*160;inst(USPH,mc(0x6a8a6a,1),LACX+Math.cos(a)*r,-30,LACZ+Math.sin(a)*r*0.9-80,160+rnd()*90,70+rnd()*50,160+rnd()*90,0,false)}
for(let i=0;i<16;i++){const a=PI*0.1+i/16*PI*0.8,r=650+rnd()*200;inst(USPH,mc(0x6a8a6a,1),Math.cos(a)*r-100,-30,Math.sin(a)*r,190,60+rnd()*40,190,0,false)}
// champs (patchwork) pour les vues aeriennes
{const CH=[0x8a9a58,0xa8a060,0x6f8a4a,0xb8aa70,0x7a9a5a,0x9aa868];for(let i=0;i<70;i++){const x=-260+rnd()*760,z=-320+rnd()*620;if(Math.abs(x)<40&&z>-20&&z<200)continue;if(Math.hypot((x-LACX)/170,(z-LACZ)/100)<1)continue;if(x>-250&&x<100&&Math.abs(z)<30)continue;
  inst(UB,mc(0xffffff,1),x,0.0,z,30+rnd()*50,0.02,30+rnd()*50,rnd()*0.5,false,0,0,CH[i%6])}}
// bois
for(let i=0;i<140;i++){const x=180+rnd()*300,z=40+rnd()*160;arbre(x,z,1.2+rnd()*0.6)}
for(let i=0;i<120;i++){const a=rnd()*PI*2,r=1.15+rnd()*0.4;arbre(LACX+Math.cos(a)*150*r,LACZ+Math.sin(a)*85*r,1.2+rnd()*0.6)}
// centre-ville au loin (a gauche, -x) : immeubles
for(let i=0;i<26;i++){const x=-260-rnd()*160,z=-80+rnd()*160,h=8+rnd()*16;inst(URB,M.enduit,x,h/2,z,10+rnd()*8,h,10+rnd()*8,rnd()*0.4,true,0,0,FACADES[i%9])}
// clocher du lycee / centre
inst(URB,M.enduit,-300,12,-20,7,24,7,0,true,0,0,0xd8c8b0);inst(new THREE.ConeGeometry(1,1,4),M.tuile,-300,27,-20,6,7,6,PI/4,true);
vider(VILLE);
// halos des lampes (allumees le matin)
const HALOS=LAMPES.map(p=>halo(p[0],p[1],p[2],2.4,0xffc880,0.55,VILLE));
// ---- brume en nappes (vues aeriennes) ----
const BRUME=tex(512,512,(g,w,h)=>{for(let i=0;i<160;i++){const x=rnd()*w,y=rnd()*h,r=30+rnd()*90;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,0.22)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}});
const NAPPES=[];for(const [y,op] of[[3,0.16],[9,0.1],[18,0.07]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),new THREE.MeshBasicMaterial({map:BRUME,color:0xffffff,transparent:true,opacity:op,depthWrite:false,fog:false}));m.rotation.x=-PI/2;m.position.set(150,y,-40);BRUME.repeat.set(4,4);VILLE.add(m);nodep(m);m.userData.op=op;NAPPES.push(m)}
// brume basse sur le lac (sprites)
const BLAC=[];{const bt=canv(256,128,g=>{for(let i=0;i<40;i++){const x=30+rnd()*196,y=50+rnd()*30,r=20+rnd()*40;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,0.3)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,128)}});
 for(let i=0;i<30;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bt,transparent:true,opacity:0.6,depthWrite:false}));const a=rnd()*PI*2,r=rnd()*0.9;s.position.set(LACX+Math.cos(a)*140*r,4,LACZ+Math.sin(a)*75*r);s.scale.set(70,14,1);VILLE.add(s);nodep(s);BLAC.push(s)}}
// ---- trace lumineuse du detour (vue aerienne) ----
const BOUCLE=new THREE.CatmullRomCurve3([V3(2,0.8,40),V3(1.8,0.8,4),V3(20,0.8,1.8),V3(96,0.8,1.8),V3(110,0.8,12),V3(124,0.8,2),V3(170,0.8,1),V3(240,0.8,6),V3(330,0.8,4),V3(440,0.8,-60),V3(400,0.8,-190),V3(260,0.8,-225),V3(140,0.8,-170),V3(60,0.8,-90),V3(-20,0.8,-40),V3(-60,0.8,0),V3(-40,0.8,1.8),V3(-6,0.8,1.8)],false,'catmullrom',0.4);
const TRACEG=new THREE.TubeGeometry(BOUCLE,600,3.2,8,false);const TRACE=new THREE.Mesh(TRACEG,new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,0.62,0.22).multiplyScalar(2.2),fog:false,transparent:true,opacity:0.95,depthWrite:false}));TRACE.visible=false;VILLE.add(TRACE);nodep(TRACE);
const TRACEN=TRACEG.index.count;
