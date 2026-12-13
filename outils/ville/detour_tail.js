// ===== LE DÉTOUR — plans, ambiances, animation, sous-titres, contrat de rendu (window.rendreImage(t)) =====
const DUR=Math.round((DATA.lignes[DATA.lignes.length-1].f+1.5)*30)/30;
// ---------------- trajet de la voiture ----------------
const ring=(deg)=>V3(110+Math.cos(deg*PI/180)*12.3,0,Math.sin(deg*PI/180)*12.3);
const CHEMIN=new THREE.CatmullRomCurve3([V3(1.8,0,200),V3(1.8,0,120),V3(1.8,0,40),V3(1.8,0,12),V3(1.9,0,7),V3(3.3,0,3.4),V3(6.5,0,1.9),V3(12,0,1.8),V3(50,0,1.8),V3(88,0,1.8),V3(95,0,2.6),ring(158),ring(125),ring(90),ring(55),ring(22),V3(126,0,1.8),V3(140,0,1.8),V3(170,0,1.8),V3(240,0,4.6),V3(330,0,8.4),V3(420,0,11.8)],false,'centripetal');
const LCH=CHEMIN.getLength();
function sPres(p){let best=0,bd=1e9;for(let i=0;i<=4000;i++){const u=i/4000,q=CHEMIN.getPointAt(u),d=q.distanceTo(p);if(d<bd){bd=d;best=u}}return best*LCH}
const S_TURN=sPres(V3(1.9,0,7)),S_RP=sPres(ring(158)),S_LAC=sPres(V3(170,0,1.8));
const _p=V3(),_t=V3();
function voiturePos(s){const u=cl(s/LCH,0,1);CHEMIN.getPointAt(u,_p);CHEMIN.getTangentAt(u,_t);return {p:_p.clone(),yaw:Math.atan2(-_t.x,-_t.z)}}
function courbure(s){const a=voiturePos(s-1.5).yaw,b=voiturePos(s+1.5).yaw;let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d/3}
// ---------------- ambiances ----------------
const AMBS={
 froid:{top:0x8fa3b8,hor:0xc9d3dd,bot:0x8a929a,sd:V3(-0.25,0.18,-1),sc:0xcfdceb,si:1.7,ss:0.25,hc:0xc4d2e2,hg:0x4a4c52,hi:1.05,fog:0xb9c6d3,fd:0.009,lamp:1,expo:1.05,tint:[0.96,1.0,1.06],lift:[0.02,0.03,0.05],sat:0.85,bloom:0.22,vig:0.18,pl:0xbcd0ff},
 pluie:{top:0x6c7884,hor:0x9aa4ae,bot:0x5a6068,sd:V3(-0.2,0.4,-1),sc:0xb8c4d0,si:0.7,ss:0,hc:0xa8b4c2,hg:0x3a3c40,hi:1.15,fog:0x8a96a2,fd:0.016,lamp:1,expo:1.1,tint:[0.95,1.0,1.06],lift:[0.02,0.03,0.05],sat:0.75,bloom:0.2,vig:0.2,pl:0xbcd0ff,feuilles:[0x3f6a3a,0x4a7040,0x56783e,0x3a6036]},
 automne:{top:0x9aa8b4,hor:0xe0cdb0,bot:0x8a7a68,sd:V3(-0.4,0.22,-1),sc:0xffd8a8,si:1.9,ss:0.5,hc:0xd8d0c4,hg:0x5a4838,hi:1.0,fog:0xd2c2aa,fd:0.009,lamp:0,expo:1.05,tint:[1.04,1.0,0.94],lift:[0.03,0.02,0.01],sat:0.95,bloom:0.25,vig:0.18,pl:0xffe0c0,feuilles:[0xc8642a,0xd8902e,0xb84a28,0xe0b040]},
 neige:{top:0xb4c0cc,hor:0xe6ecf2,bot:0xd8dde2,sd:V3(-0.2,0.35,-1),sc:0xe8f0ff,si:1.3,ss:0.1,hc:0xe8eef6,hg:0xa0a8b0,hi:1.25,fog:0xe0e6ec,fd:0.014,lamp:1,expo:1.0,tint:[0.97,1.0,1.05],lift:[0.04,0.05,0.06],sat:0.8,bloom:0.22,vig:0.16,pl:0xdfe8ff,neige:1},
 ambre:{top:0x9a8aa8,hor:0xf4c98a,bot:0x8a6a5a,sd:V3(0.9,0.12,-0.75),sc:0xffb04a,si:3.4,ss:1.2,hc:0xf6d2b0,hg:0x5a3e4a,hi:0.85,fog:0xf2d3a8,fd:0.006,lamp:0,expo:1.0,tint:[1.05,1.0,0.92],lift:[0.03,0.01,0.02],sat:1.05,bloom:0.4,vig:0.22,pl:0xffc890},
 revel:{top:0xa898a8,hor:0xf6d2a2,bot:0x8a7060,sd:V3(0.7,0.2,-0.8),sc:0xffc27a,si:2.8,ss:1.0,hc:0xf6dcc0,hg:0x4e3b45,hi:0.95,fog:0xf0d8b8,fd:0.005,lamp:0,expo:1.02,tint:[1.05,1.0,0.93],lift:[0.03,0.02,0.02],sat:1.02,bloom:0.4,vig:0.2,pl:0xffd0a0},
 bleu:{top:0x8aa4c4,hor:0xa9bcd0,bot:0x8a929a,sd:V3(-0.3,0.3,-1),sc:0xdce6f0,si:2.0,ss:0.4,hc:0xd4e0ec,hg:0x50545c,hi:1.05,fog:0xc4d0dc,fd:0.007,lamp:0,expo:1.05,tint:[0.97,1.0,1.04],lift:[0.02,0.03,0.04],sat:0.92,bloom:0.25,vig:0.17,pl:0xd8e4ff},
 doree:{top:0x9fb8d9,hor:0xf7d9a6,bot:0x9a8a7a,sd:V3(0.85,0.16,-0.6),sc:0xffc870,si:3.2,ss:1.1,hc:0xf0e0cc,hg:0x4a3b5c,hi:0.95,fog:0xffe6b0,fd:0.005,lamp:0,expo:1.02,tint:[1.05,1.0,0.94],lift:[0.03,0.02,0.02],sat:1.05,bloom:0.38,vig:0.2,pl:0xffd8a0},
 cuisine:{top:0xfff4de,hor:0xfff4de,bot:0xc8a080,sd:V3(-0.2,0.6,-1),sc:0xffd9a0,si:0,ss:0,hc:0xffe8c8,hg:0x9a6a4a,hi:1.25,fog:0xfff0d8,fd:0.0,lamp:0,expo:1.08,tint:[1.06,1.0,0.9],lift:[0.06,0.035,0.02],sat:1.0,bloom:0.55,vig:0.35,pl:0xffd9a0}};
for(const k in AMBS){const a=AMBS[k];a.env=envDe(a.top,a.hor,a.bot,a.sd,a.sc,a.ss)}
const FEUILLES0=FEUILLES.map(m=>m.color.getHex());const HERBE0=M.herbe.color.getHex();
const NEIGE=(()=>{const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(rnd()-0.5)*12;p[i*3+1]=rnd()*6;p[i*3+2]=(rnd()-0.5)*14}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.userData.b=Float32Array.from(p);const pt=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:0.05,map:haloTex,transparent:true,depthWrite:false}));VOIT.add(pt);nodep(pt);pt.visible=false;return pt})();
// pluie sur la vitre arriere droite (gouttes)
const PLUIE=(()=>{const t=canv(256,256,g=>{for(let i=0;i<120;i++){const x=rnd()*256,y=rnd()*256,r=1.5+rnd()*4;g.fillStyle='rgba(230,240,255,0.55)';g.beginPath();g.ellipse(x,y,r,r*1.3,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.9)';g.beginPath();g.arc(x-r*0.3,y-r*0.4,r*0.35,0,7);g.fill();if(rnd()<0.25){g.strokeStyle='rgba(220,235,255,0.35)';g.lineWidth=r*0.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*6,y-20-rnd()*50);g.stroke()}}});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.48),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide}));m.position.set(0.8,1.21,1.1);m.rotation.y=-PI/2;m.rotation.x=0.04;VOIT.add(m);nodep(m);m.visible=false;return m})();
function ambiance(nom,k2,nom2){const a=AMBS[nom];const b=nom2?AMBS[nom2]:null;const mix=(x,y)=>b?new THREE.Color(x).lerp(new THREE.Color(y),k2):new THREE.Color(x);
 SKYU.top.value.copy(mix(a.top,b&&b.top));SKYU.hor.value.copy(mix(a.hor,b&&b.hor));SKYU.bot.value.copy(mix(a.bot,b&&b.bot));SKYU.sd.value.copy(b?a.sd.clone().lerp(b.sd,k2).normalize():a.sd.clone().normalize());SKYU.sc.value.copy(mix(a.sc,b&&b.sc));SKYU.ss.value=b?lerp(a.ss,b.ss,k2):a.ss;
 sun.color.copy(mix(a.sc,b&&b.sc));sun.intensity=b?lerp(a.si,b.si,k2):a.si;hemi.color.copy(mix(a.hc,b&&b.hc));hemi.groundColor.copy(mix(a.hg,b&&b.hg));hemi.intensity=b?lerp(a.hi,b.hi,k2):a.hi;
 if(!S.fog)S.fog=new THREE.FogExp2(0xffffff,0.01);S.fog.color.copy(mix(a.fog,b&&b.fog));S.fog.density=b?lerp(a.fd,b.fd,k2):a.fd;S.environment=(b&&k2>0.5?b:a).env;
 const lamp=b?lerp(a.lamp,b.lamp,k2):a.lamp;for(const h of HALOS)h.material.opacity=0.55*lamp;M.lampe.emissiveIntensity=0.3+2.7*lamp;M.vitreOn.emissiveIntensity=0.4+1.2*lamp;
 Object.assign(POST,{expo:b?lerp(a.expo,b.expo,k2):a.expo,tint:b?lerpA(a.tint,b.tint,k2):a.tint,lift:b?lerpA(a.lift,b.lift,k2):a.lift,sat:b?lerp(a.sat,b.sat,k2):a.sat,bloom:b?lerp(a.bloom,b.bloom,k2):a.bloom,vig:b?lerp(a.vig,b.vig,k2):a.vig});
 const fe=a.feuilles||FEUILLES0;FEUILLES.forEach((m,i)=>m.color.setHex(fe[i]));M.herbe.color.setHex(a.neige?0xe8eef4:HERBE0);M.tuile.color.setHex(a.neige?0xf0f4f8:0xffffff);
 NEIGE.visible=!!a.neige;PLUIE.visible=nom==='pluie';PLAFONNIER.color.setHex(a.pl);return a}
// ---------------- poses ----------------
function placerAssis(C,par,x,y,z){if(C.g.parent!==par)par.add(C.g);C.g.position.set(x,y,z);C.g.rotation.set(0,PI,0);C.g.scale.setScalar(1);C.g.visible=true;C.jambes.visible=true;C.jambesDebout.visible=false;C.buste.position.set(0,0,0);C.buste.rotation.set(0,0,0);C.tete.rotation.set(0,0,0);C.tete.rotation.order='YXZ'}
function placerDebout(C,par,x,z,ry,sc=1.2){if(C.g.parent!==par)par.add(C.g);C.g.position.set(x,0.8*sc,z);C.g.rotation.set(0,ry,0);C.g.scale.setScalar(sc);C.g.visible=true;C.jambes.visible=false;C.jambesDebout.visible=true;C.buste.position.set(0,0,0);C.buste.rotation.set(0,0,0);C.tete.rotation.set(0,0,0);C.tete.rotation.order='YXZ'}
function respire(C,t,ph=0,a=1){C.buste.scale.set(1,1+Math.sin(t*1.6+ph)*0.006*a,1);C.buste.rotation.x+=Math.sin(t*1.6+ph)*0.006*a}
// regarder un point (monde) avec la tete (k = part de la tete, le reste par les yeux)
const _v=V3();
function regarder(C,pW,k=0.7,yeux=true){C.g.updateMatrixWorld(true);const hc=C.HC.getWorldPosition(V3());const loc=C.buste.worldToLocal(pW.clone());const base=C.buste.worldToLocal(hc.clone());const d=loc.sub(base);
 const yaw=Math.atan2(d.x,d.z),pit=-Math.atan2(d.y,Math.hypot(d.x,d.z));C.tete.rotation.y=cl(yaw*k,-1.1,1.1);C.tete.rotation.x=cl(pit*k,-0.6,0.6);if(yeux){C.f.gx=cl((yaw-C.tete.rotation.y)*1.6,-1,1);C.f.gy=cl(-(pit-C.tete.rotation.x)*1.6,-1,1)}}
// mains sur le volant (angles en degres sur la jante, dans le repere du rotor)
const _o=V3(),_n=V3(),_w=V3();
function mainVolant(C,s,deg,serre=1.35,avance=0){VOLANT.updateMatrixWorld(true);const a=deg*PI/180;const P=VROT.localToWorld(V3(Math.cos(a)*0.19,Math.sin(a)*0.19,0));const c=VROT.getWorldPosition(V3());
 const out=P.clone().sub(c).normalize();const nrm=V3(0,0,1).transformDirection(VROT.matrixWorld);const F=nrm.clone().negate().multiplyScalar(0.85).add(out.clone().multiplyScalar(-0.25)).normalize();
 const wr=P.clone().add(out.clone().multiplyScalar(0.03*C.g.scale.x)).add(nrm.clone().multiplyScalar(0.03-avance));bras(C,s,wr,F,out.clone().negate(),V3(s*0.8,-1,-0.1));plier(C.bras[s].h,serre,0.9)}
function conduire(C,volAng,serre=1.35){VROT.rotation.z=volAng;mainVolant(C,1,150,serre);mainVolant(C,-1,30,serre)}
function mainsGenoux(C,s=0){for(const a of[-1,1]){if(s&&a!==s)continue;const w=C.buste.localToWorld(V3(a*0.11,0.02,0.3));bras(C,a,w,C.buste.localToWorld(V3(a*0.02,-0.02,1)).sub(C.buste.getWorldPosition(V3())).normalize(),V3(0,-1,0).transformDirection(C.buste.matrixWorld),V3(a*0.6,-1,0.3));plier(C.bras[a].h,0.5,0.3)}}
function brasCroises(C){C.g.updateMatrixWorld(true);const B=C.buste,wq=V3();
 bras(C,1,B.localToWorld(V3(-0.13,0.17,0.16)),V3(-1,0.15,0).transformDirection(B.matrixWorld),V3(0,0,-1).transformDirection(B.matrixWorld),V3(1,-0.6,0.4));plier(C.bras[1].h,0.9,0.4);
 bras(C,-1,B.localToWorld(V3(0.13,0.21,0.19)),V3(1,0.2,0).transformDirection(B.matrixWorld),V3(0,0,-1).transformDirection(B.matrixWorld),V3(-1,-0.6,0.4));plier(C.bras[-1].h,0.9,0.4)}
function brasLocal(C,s,lx,ly,lz,fx,fy,fz,nx,ny,nz,pole,c=0.6,cp=0.3){C.g.updateMatrixWorld(true);const B=C.buste;bras(C,s,B.localToWorld(V3(lx,ly,lz)),V3(fx,fy,fz).normalize().transformDirection(B.matrixWorld),V3(nx,ny,nz).normalize().transformDirection(B.matrixWorld),pole||V3(s*0.7,-1,0));plier(C.bras[s].h,c,cp)}
function index(h,c=1.5){const u=h.userData;u.D.forEach(([k,k2],i)=>{const cc=i===0?0.1:c;k.rotation.x=-cc;k2.rotation.x=-cc*1.1});u.p.rotation.x=-0.6;u.p2.rotation.x=-0.8}
// ---------------- rendu d'un plan ----------------
const SH=[];
const sh=(t0,nom,o)=>SH.push(Object.assign({t0,nom},o));
const pos=(o,k)=>o?(Array.isArray(o[0])?lerpA(o[0],o[1],k):o):null;
const IN=(a,b,c)=>[a,b,c];
// raccourcis camera habitacle
const C_GPS=[[0,1.065,0.03],[0,1.058,-0.01]],L_GPS=[[0,0.9,-0.566],[0,0.9,-0.566]];
// --------- liste des plans (temps absolus, cales sur timing.json) ---------
sh(0.00,'P01 hook GPS gauche / volant a droite',{amb:'froid',int:1,s0:S_TURN-4.5,v:6,cam:[[0.14,1.33,0.8],[0.12,1.32,0.7]],look:[[-0.2,1.0,-0.6],[-0.17,1.0,-0.6]],fov:[56,54],foc:1.2,ap:8,gps:'nav',dist:t=>Math.max(0,50-t*40)|0,p:'pere',f:'fils_tel'});
sh(2.00,'P02 carrefour vu de haut, la voiture prend a droite',{amb:'froid',s0:S_TURN-4.5,v:6,t00:0,cam:[[9,6.5,24],[9.5,6.2,22.5]],look:[[0,0.8,0],[3,0.8,0]],fov:[50,50],foc:24,ap:2,ext:1,p:'pere',f:'fils_vitre'});
sh(3.10,'P03a le fils veut demander',{amb:'froid',int:1,s0:S_TURN+20,v:7,rel:'FILS',cam:[[-0.16,0.58,0.66],[-0.14,0.58,0.62]],look:[[0,0.52,0],[0,0.52,0]],fov:[48,46],ap:12,p:'pere',f:'fils_demande'});
sh(4.05,'P03b le retro : le pere dit non',{amb:'froid',int:1,s0:S_TURN+27,v:7,cam:[[0.17,1.26,0.27],[0.16,1.26,0.24]],look:[[0.03,1.32,-0.36],[0.03,1.32,-0.36]],fov:[30,29],foc:0.64,ap:10,p:'pere_non',f:'fils_tait',miroir:'pere'});
sh(5.35,'P04 la route, 20 minutes de plus',{amb:'froid',s0:S_TURN+36,v:9,rep:'voit',cam:[[3.4,1.5,6.5],[3.0,1.6,5.2]],look:[[0.2,0.9,-0.5],[0,0.9,-0.8]],fov:[42,42],foc:6.2,ap:3,p:'pere',f:'fils_vitre'});
sh(7.97,'P05 silence dans l habitacle (a travers le pare-brise)',{amb:'froid',s0:S_TURN+60,v:9,rep:'voit',verre:1,cam:[[0.1,1.24,-1.75],[0.08,1.24,-1.62]],look:[[0.05,1.18,0.5],[0.05,1.18,0.5]],fov:[42,41],foc:1.9,ap:6,p:'pere',f:'fils_vitre'});
sh(10.73,'P06 GPS : a gauche',{amb:'froid',int:1,s0:S_TURN-60,v:7,cam:C_GPS,look:L_GPS,fov:[42,40],foc:0.6,ap:10,gps:'nav',dist:t=>Math.max(0,100-(t)*65)|0,p:'pere'});
sh(12.32,'P07 la main met le clignotant a droite',{amb:'froid',int:1,s0:S_TURN-20,v:5,cam:[[-0.2,1.06,-0.02],[-0.21,1.05,-0.04]],look:[[-0.57,0.95,-0.33],[-0.57,0.95,-0.33]],fov:[38,36],foc:0.48,ap:14,p:'pere_clic',clic:12.85});
sh(13.76,'P08 de cote, il tourne. Toujours.',{amb:'froid',s0:S_TURN-3,v:6.5,cam:[[-12,2.2,14],[-11,2.1,13]],look:[[4,0.8,3],[8,0.8,2]],fov:[40,40],foc:14,ap:2,ext:1,p:'pere',f:'fils_vitre'});
sh(14.73,'P09a pluie : il leve les yeux au ciel',{amb:'pluie',int:1,s0:S_TURN+70,v:8,cam:[[0.04,1.3,0.32],[0.04,1.3,0.36]],look:[[0.4,1.2,1.12],[0.4,1.2,1.12]],fov:[40,39],foc:0.84,ap:9,p:'pere',f:'fils_yeuxciel'});
sh(15.73,'P09b automne : soupir',{amb:'automne',int:1,s0:S_TURN+40,v:8,cam:[[0.04,1.3,0.32],[0.04,1.3,0.36]],look:[[0.4,1.2,1.12],[0.4,1.2,1.12]],fov:[40,39],foc:0.84,ap:9,p:'pere',f:'fils_soupir'});
sh(16.73,'P09c neige : bras croises, front contre la vitre',{amb:'neige',int:1,s0:S_TURN+52,v:6,cam:[[0.04,1.3,0.32],[0.04,1.3,0.36]],look:[[0.4,1.2,1.12],[0.4,1.2,1.12]],fov:[40,39],foc:0.84,ap:9,p:'pere',f:'fils_croise'});
sh(17.73,'P10a moi je ralais',{amb:'froid',int:1,s0:S_TURN+80,v:8,rel:'FILS',cam:[[-0.12,0.57,0.62],[-0.11,0.57,0.58]],look:[[0,0.52,0],[0,0.52,0]],fov:[48,46],ap:13,p:'pere',f:'fils_rale'});
sh(18.95,'P10b lui ne repondait jamais',{amb:'froid',int:1,s0:S_TURN+90,v:8,rel:'PERE',cam:[[-0.45,0.57,0.48],[-0.43,0.57,0.45]],look:[[-0.02,0.51,0.08],[-0.02,0.51,0.08]],fov:[46,44],ap:12,p:'pere_ferme'});
sh(20.49,'P10c il serrait le volant',{amb:'froid',int:1,s0:S_TURN+100,v:8,cam:[[-0.08,1.16,0.12],[-0.09,1.15,0.08]],look:[[-0.4,0.96,-0.27],[-0.4,0.96,-0.27]],fov:[40,38],foc:0.55,ap:12,p:'pere_serre'});
sh(22.23,'P11 il fait semblant de dormir',{amb:'froid',int:1,s0:S_TURN+60,v:8,rel:'FILS',cam:[[0.2,0.53,0.58],[0.18,0.53,0.54]],look:[[-0.06,0.47,0],[-0.06,0.47,0]],fov:[46,44],ap:13,p:'pere',f:'fils_dort'});
sh(24.78,'P12 il coupe la radio',{amb:'froid',int:1,s0:S_TURN+75,v:8,cam:[[0.09,0.94,-0.3],[0.08,0.93,-0.32]],look:[[0.0,0.775,-0.575],[0.0,0.775,-0.575]],fov:[36,34],foc:0.33,ap:14,p:'pere_radio',radioOff:25.12});
sh(25.94,'P13 il monte le son du GPS',{amb:'froid',int:1,s0:S_TURN+85,v:8,cam:[[0.1,1.0,-0.24],[0.09,1.0,-0.26]],look:[[-0.03,0.86,-0.565],[-0.03,0.86,-0.565]],fov:[42,41],foc:0.4,ap:12,gps:'volume',p:'pere_molette'});
sh(27.18,'P14 il regarde le retro, tourne a droite',{amb:'froid',amb2:'ambre',int:1,s0:S_RP-24,v:7,rel:'PERE',cam:[[-0.48,0.57,0.48],[-0.45,0.57,0.44]],look:[[0,0.52,0.05],[0,0.52,0.05]],fov:[46,44],ap:11,p:'pere_retro'});
sh(28.92,'P15 SILENCE 1 : plongee sur le rond-point',{amb:'ambre',s0:S_RP-12,v:15,cam:[[110-34,30,34],[110-24,24,30]],look:[[110,0,2],[112,0,0]],fov:[40,40],foc:40,ap:0.8,ext:1,brume:1,fd:0.0025,p:'pere',f:'fils_dort'});
sh(31.52,'P16 MERE : GPS recalcul + onde',{amb:'ambre',int:1,s0:S_LAC+10,v:9,cam:C_GPS,look:L_GPS,fov:[38,35],foc:0.77,ap:10,gps:'recalc',p:'pere_ecoute'});
sh(33.60,'P17 MERE : le pere articule, larme',{amb:'ambre',int:1,s0:S_LAC+30,v:9,rel:'PERE',cam:[[-0.38,0.56,0.45],[-0.35,0.56,0.42]],look:[[0,0.52,0.03],[0,0.52,0.03]],fov:[44,42],ap:14,p:'pere_levres'});
sh(35.82,'P18 SILENCE 2 : l oeil du fils s ouvre',{amb:'ambre',int:1,s0:S_LAC+45,v:9,rel:'FILS',tete:1,cam:[[0.04,0.07,0.6],[0.04,0.07,0.54]],look:[[0.06,0.06,0],[0.06,0.06,0]],fov:[26,24],ap:16,p:'pere',f:'fils_oeil'});
sh(36.75,'P19 SILENCE 2 : le retro, il essuie sa larme',{amb:'ambre',int:1,s0:S_LAC+55,v:9,cam:[[0.17,1.26,0.27],[0.17,1.26,0.25]],look:[[0.03,1.32,-0.36],[0.03,1.32,-0.36]],fov:[30,29],foc:0.64,ap:10,p:'pere_essuie',f:'fils_oeil',miroir:'pere'});
sh(37.42,'P20 C etait la voix de ma mere : push-in GPS -> blanc',{amb:'revel',int:1,s0:S_LAC+60,v:9,cam:[[0.22,1.16,-0.02],[0.015,0.965,-0.47]],look:[[0,0.935,-0.6],[0,0.933,-0.6]],fov:[40,40],foc:0.7,ap:8,gps:'recalc',p:'pere_doux',flashFin:0.35});
sh(41.22,'P21 SOUVENIR cuisine : la speakerine',{amb:'cuisine',set:'cuisine',cam:[[0.35,1.42,3.0],[0.75,1.42,2.95]],look:[[0.45,1.12,-0.6],[0.6,1.12,-0.6]],fov:[54,54],foc:3.6,ap:6,flashDebut:0.3,k:'speakerine'});
sh(44.42,'P22 il reste douze phrases',{amb:'revel',int:1,s0:S_LAC+80,v:9,cam:C_GPS,look:L_GPS,fov:[40,38],foc:0.6,ap:10,gps:'voix',p:'pere_doux',fondu:0.25});
sh(46.57,'P23 SOUVENIR : la mere face au telephone, clin d oeil',{amb:'cuisine',set:'cuisine',rel:'MERE',cam:[[0.0,0.57,0.52],[0.0,0.57,0.48]],look:[[0,0.52,0],[0,0.52,0]],fov:[44,44],ap:14,k:'clin',bouge:1});
sh(49.77,'P24a la boucle du detour vue du ciel',{amb:'revel',s0:S_LAC+40,v:12,cam:[[190,600,-92],[190,560,-92]],look:[[190,0,-93],[190,0,-93]],up:[0,0,-1],rot:[1.62,1.8],fov:[50,50],foc:560,ap:0,ext:1,trace:1,brume:1,fd:0.0005,flashDebut:0.12});
sh(51.55,'P24b horloge 07:42 -> 08:02',{amb:'revel',int:1,s0:S_LAC+100,v:9,cam:[[0.1,1.21,-0.4],[0.09,1.2,-0.42]],look:[[0,1.03,-0.7],[0,1.03,-0.7]],fov:[34,33],foc:0.36,ap:14,horloge:1,p:'pere_doux'});
sh(52.52,'P25 profil du pere, lumiere doree',{amb:'revel',int:1,s0:S_LAC+110,v:9,rel:'PERE',cam:[[-0.52,0.53,0.52],[-0.49,0.53,0.48]],look:[[-0.05,0.5,0.2],[-0.05,0.5,0.2]],fov:[38,36],ap:9,p:'pere_doux',f:'fils_regarde'});
sh(56.12,'P26a le fils : j avais rale deux ans',{amb:'revel',int:1,s0:S_LAC+140,v:9,rel:'FILS',cam:[[-0.12,0.57,0.64],[-0.11,0.57,0.58]],look:[[0,0.52,0],[0,0.52,0]],fov:[48,46],ap:12,p:'pere_doux',f:'fils_regard_lent'});
sh(58.90,'P26b larme du fils',{amb:'revel',int:1,s0:S_LAC+160,v:9,rel:'FILS',cam:[[-0.09,0.55,0.5],[-0.08,0.55,0.45]],look:[[-0.02,0.5,0],[-0.02,0.5,0]],fov:[44,42],ap:14,p:'pere_doux',f:'fils_larme'});
sh(61.88,'P27 trois ans plus tard : le fils conduit (meme cadre)',{amb:'bleu',int:1,s0:S_TURN-150,v:0,rel:'FILS18',cam:[[-0.52,0.53,0.52],[-0.49,0.52,0.5]],look:[[-0.05,0.5,0.2],[-0.1,0.42,0.3]],fov:[38,42],ap:9,p:'fils18_permis',permis:1});
sh(64.13,'P28a les cles, sans rien dire',{amb:'bleu',set:'pavillon',k:'cles',cam:[[0.12,1.45,200.75],[0.1,1.42,200.85]],look:[[0,1.15,202.0],[0,1.15,202.0]],fov:[36,34],foc:1.2,ap:14});
sh(66.45,'P28b Prends ton temps : le pere de dos',{amb:'bleu',set:'pavillon',k:'dos',cam:[[0.2,1.6,201.8],[0.15,1.6,202.1]],look:[[-1.2,1.55,207.0],[-1.2,1.55,207.0]],fov:[30,29],foc:5.2,ap:7});
sh(68.48,'P29 premiere fois seul',{amb:'bleu',int:1,s0:S_TURN-15,v:4,cam:[[0.22,1.34,1.0],[0.2,1.34,0.95]],look:[[-0.2,1.02,-0.6],[-0.2,1.02,-0.6]],fov:[52,51],foc:1.0,ap:5,p:'fils18_retro',vide:1});
sh(70.63,'P30 GPS : a gauche (meme cadre que P06)',{amb:'bleu',int:1,s0:S_TURN-8,v:3,cam:C_GPS,look:L_GPS,fov:[38,36],foc:0.77,ap:10,gps:'nav',dist:t=>Math.max(0,50-t*20)|0,heure:'07:41',p:'fils18'});
sh(72.48,'P31 SILENCE 3 : ses yeux dans le retro',{amb:'bleu',int:1,s0:S_TURN-3,v:0.6,cam:[[0.17,1.26,0.27],[0.17,1.26,0.25]],look:[[0.03,1.32,-0.36],[0.03,1.32,-0.36]],fov:[30,29],foc:0.64,ap:10,p:'fils18_hesite',miroir:'fils18'});
sh(73.70,'P32 SILENCE 3 : sa main hesite puis clignotant a droite',{amb:'bleu',int:1,s0:S_TURN-2.5,v:0.5,cam:[[-0.2,1.06,-0.02],[-0.21,1.05,-0.04]],look:[[-0.57,0.95,-0.33],[-0.57,0.95,-0.33]],fov:[38,36],foc:0.48,ap:14,p:'fils18_clic',clic:74.45});
sh(74.88,'P33 J ai tourne a droite : le carrefour dore, grue',{amb:'doree',s0:S_TURN-3,v:5.5,cam:[[9,6.5,24],[0,36,40]],look:[[0,0.8,0],[30,0,-6]],fov:[50,50],foc:24,ap:1.5,ext:1,macaron:1,noir:[77.0,77.35],brume:0,p:'fils18'});
SH.forEach((s,i)=>s.t1=i<SH.length-1?SH[i+1].t0:DUR);
// ---------------- animation des personnages par plan ----------------
function animPerso(s,t,u,lt){const P_=PERE,F_=FILS,F8=FILS18;for(const C of TOUS){C.g.visible=false;C.f.talk=0}
 const vol=s.volant||0;
 if(s.set==='cuisine'){animCuisine(s,t,u,lt);return}
 if(s.set==='pavillon'){animPavillon(s,t,u,lt);return}
 if(!s.int&&!s.rep&&!s.ext)return;
 // conducteur
 const cour=courbure(s.s0+s.v*lt);let va=cl(-cour*9,-2.4,2.4);
 if(s.p&&s.p.startsWith('fils18')){placerAssis(F8,HAB,-0.38,0.74,0.24);F8.buste.rotation.x=0.04;expr(F8,'concentre');respire(F8,t,1);conduire(F8,va,1.3);regarder(F8,HAB.localToWorld(V3(-0.1,1.1,-3)),0.6);
  if(s.p==='fils18_permis'){const k=seg(lt,0.6,1.6);regarder(F8,HAB.localToWorld(V3(lerp(-0.1,0.0,k),lerp(1.1,0.68,k),lerp(-3,-0.33,k))),0.65);expr(F8,'concentre',1,{smile:0.15*k})}
  if(s.p==='fils18_retro'){const k=seg(lt,0.3,0.9)-seg(lt,1.6,2.0);regarder(F8,lerpV(HAB.localToWorld(V3(-0.1,1.1,-3)),HAB.localToWorld(V3(0,1.34,-0.36)),k),0.55);expr(F8,'hesite',k*0.6)}
  if(s.p==='fils18_hesite'){regarder(F8,HAB.localToWorld(V3(0,1.34,-0.36)),0.35);expr(F8,'hesite',1,{lid:0.2+0.6*cligne(t,0.4)});const k=seg(lt,0.55,0.95);if(k>0&&k<1)F8.tete.rotation.x+=Math.sin(k*PI)*0.04;F8.f.gy=lerp(0.25,-0.35,seg(lt,0.6,1.0));F8.f.gx=lerp(0.1,0.25,seg(lt,0.6,1.0))}
  if(s.p==='fils18_clic'){const k=seg(t,s.clic-0.12,s.clic+0.08);clicMain(F8,k,lt);expr(F8,'decide',seg(lt,0.6,1.1))}
  F8.f.lid=Math.max(F8.f.lid,cligne(t,1.3))}
 else if(s.p){placerAssis(P_,HAB,-0.38,0.74,0.24);P_.buste.rotation.x=0.05;respire(P_,t);expr(P_,'ferme');let serre=1.35;
  regarder(P_,HAB.localToWorld(V3(-0.05,1.15,-4)),0.6);
  if(s.p==='pere_non'){const k=seg(lt,0.55,1.15);regarder(P_,HAB.localToWorld(V3(0,1.34,-0.36)),0.25);P_.tete.rotation.y+=Math.sin(k*PI*2)*0.09*(k>0&&k<1?1:0);expr(P_,'severe',seg(lt,0.2,0.6));P_.f.gx=-0.65;P_.f.gy=0.35}
  if(s.p==='pere_clic'){const k=seg(t,s.clic-0.12,s.clic+0.08);clicMain(P_,k,lt)}
  if(s.p==='pere_ferme'){expr(P_,'ferme',1,{tight:0.9});P_.tete.rotation.x+=0.02;serre=1.45}
  if(s.p==='pere_serre'){serre=1.3+0.35*seg(lt,0.2,0.9)}
  if(s.p==='pere_radio'){P_.buste.rotation.x=0.05+0.3*seg(lt,0,0.3);P_.g.updateMatrixWorld(true);const k=seg(t,s.radioOff-0.35,s.radioOff),r=seg(t,s.radioOff+0.15,s.radioOff+0.6);const B_=TDB.localToWorld(V3(0.085,0.775,-0.565));const app=B_.clone().add(V3(0.0,0.06,0.18).transformDirection(HAB.matrixWorld));
   mainVolant(P_,1,150,serre);bras(P_,-1,lerpV(lerpV(app,B_.clone().add(V3(0,0.0,0.05).transformDirection(HAB.matrixWorld)),k),app,r),V3(0,-0.4,-1).normalize().transformDirection(HAB.matrixWorld),V3(0,-1,0.2).normalize().transformDirection(HAB.matrixWorld),V3(-0.7,-1,0));index(P_.bras[-1].h);regarder(P_,B_,0.15)}
  else if(s.p==='pere_molette'){P_.buste.rotation.x=0.33;P_.g.updateMatrixWorld(true);const k=seg(lt,0.15,1.1);const B_=TDB.localToWorld(V3(-0.1,0.775,-0.56));bras(P_,-1,B_.clone().add(V3(0.0,0.03,0.07).transformDirection(HAB.matrixWorld)),V3(0,0.1,-1).normalize().transformDirection(HAB.matrixWorld),V3(1,0,0).transformDirection(HAB.matrixWorld),V3(-0.7,-1,0));plier(P_.bras[-1].h,0.9,1.0);MOLETTE.rotation.z=-k*2.6;mainVolant(P_,1,150,serre);regarder(P_,B_,0.1)}
  else if(s.p==='pere_essuie'){mainVolant(P_,1,150,serre);const hc=P_.HC.getWorldPosition(V3());const k=seg(lt,0.05,0.4);const eye=P_.HC.localToWorld(V3(-0.3,-0.25,1.25));bras(P_,-1,lerpV(eye.clone().add(V3(0,-0.25,0.05)),eye,k),V3(0,1,0.3).normalize(),V3(0,0,1).transformDirection(HAB.matrixWorld),V3(-0.6,-1,0.4));plier(P_.bras[-1].h,1.3,0.1);expr(P_,'triste',1,{smile:0.15,wet:1});regarder(P_,HAB.localToWorld(V3(0,1.34,-0.36)),0.2);P_.f.gx=-0.5;P_.f.gy=0.3}
  else if(s.p!=='pere_clic')conduire(P_,va,serre);
  if(s.p==='pere_retro'){const k=seg(lt,0.1,0.5)-seg(lt,0.9,1.3);regarder(P_,lerpV(HAB.localToWorld(V3(-0.05,1.15,-4)),HAB.localToWorld(V3(0,1.34,-0.36)),k),0.45);expr(P_,'inquiet',k*0.7);VROT.rotation.z=-seg(lt,1.1,1.75)*1.1;conduire(P_,VROT.rotation.z,serre)}
  if(s.p==='pere_ecoute'){expr(P_,'ecoute',seg(lt,0.2,1.2));P_.f.well=seg(lt,0.6,2.0)*0.6}
  if(s.p==='pere_levres'){expr(P_,'ecoute',1,{well:0.6+0.4*seg(lt,0.8,2.0),wet:1});const e=enveloppeMere(t+0.1);P_.f.open=e*0.32;P_.f.wide=0.1;P_.tete.rotation.x-=0.03;P_.f.lid=0.5}
  if(s.p==='pere_doux'){expr(P_,'doux');P_.f.lid=Math.max(P_.f.lid,0.35);P_.f.wet=0.4}
  if(!['pere_essuie','pere_levres'].includes(s.p))P_.f.lid=Math.max(P_.f.lid,cligne(t));}
 // passager arriere : le fils de 15 ans
 if(s.f){placerAssis(F_,HAB,0.38,0.74,1.17);respire(F_,t,2,1.2);expr(F_,'agace',0.4);F_.capTete.visible=false;F_.ecouteurs.visible=true;mainsGenoux(F_);regarder(F_,HAB.localToWorld(V3(0.2,1.15,-3)),0.5);const lk=lt;
  if(s.f==='fils_tel'){regarder(F_,HAB.localToWorld(V3(0.42,0.9,0.9)),0.7);F_.tete.rotation.x+=0.15;brasLocal(F_,-1,-0.02,0.12,0.26,0,0.4,1,0,1,-0.3,null,0.9,0.6);expr(F_,'neutre',1,{lid:0.45})}
  if(s.f==='fils_demande'){regarder(F_,HAB.localToWorld(V3(-0.3,1.25,0)),0.55);const o=seg(lk,0.25,0.4)-seg(lk,0.7,0.85);expr(F_,'inquiet',0.6,{open:o*0.35,brow:0.3});F_.buste.rotation.x=-0.08*seg(lk,0,0.3)}
  if(s.f==='fils_tait'){regarder(F_,HAB.localToWorld(V3(0.6,1.1,0.5)),0.6);expr(F_,'agace',1);F_.f.lid=0.5}
  if(s.f==='fils_vitre'){regarder(F_,HAB.localToWorld(V3(3,1.15,0.6)),0.6);expr(F_,'agace',0.5,{lid:0.4})}
  if(s.f==='fils_yeuxciel'){const k=seg(lk,0.15,0.5)-seg(lk,0.75,0.95);expr(F_,'agace',1,{gy:0.9*k,lid:0.35-0.2*k,brow:0.25*k});F_.tete.rotation.x-=0.1*k}
  if(s.f==='fils_soupir'){const k=Math.sin(seg(lk,0.1,0.9)*PI);F_.buste.position.y=0.035*k;expr(F_,'soupir',k);F_.tete.rotation.x+=0.12*k}
  if(s.f==='fils_croise'){brasCroises(F_);F_.tete.rotation.set(0.12,-0.55,-0.3);F_.buste.rotation.z=-0.12;expr(F_,'agace',1,{lid:0.55,gx:-0.8})}
  if(s.f==='fils_rale'){expr(F_,'agace',1,{talk:0.4,brow:-0.3});F_.f.gy=0.4*Math.sin(lk*2);F_.tete.rotation.z=Math.sin(lk*5)*0.05;brasLocal(F_,-1,-0.02,0.2,0.3,0.2,1,0.4,0,0,-1,null,0.6,0.4)}
  if(s.f==='fils_dort'){F_.capTete.visible=true;F_.tete.rotation.set(0.05,-0.2,-0.38);F_.buste.rotation.z=-0.1;expr(F_,'fauxdort',1);F_.f.lid=1;F_.f.tight=0.6}
  if(s.f==='fils_oeil'){F_.capTete.visible=true;F_.tete.rotation.set(0.05,-0.2,-0.38);F_.buste.rotation.z=-0.1;const k=seg(lk,0.15,0.85);expr(F_,'fauxdort',1-k);F_.f.lid=lerp(1,0.15,eio(k));F_.f.lidL=lerp(0.5,0,k);F_.f.gx=-0.6;F_.f.gy=0.2;F_.f.brow=0.25*k;F_.f.browIn=0.5*k}
  if(s.f==='fils_regarde'){regarder(F_,P_.HC.getWorldPosition(V3()),0.5);expr(F_,'comprend',1)}
  if(s.f==='fils_regard_lent'){const k=eio(seg(lk,0.4,2.4));regarder(F_,lerpV(HAB.localToWorld(V3(0.5,0.85,0.6)),P_.HC.getWorldPosition(V3()),k),0.55);expr(F_,'comprend',k,{wet:0.5*k})}
  if(s.f==='fils_larme'){regarder(F_,P_.HC.getWorldPosition(V3()),0.5);expr(F_,'triste',0.7,{wet:1,smile:-0.25,trem:0.6});F_.side=-1;F_.f.tear=eio(seg(lk,0.3,2.6));F_.f.well=0.5*(1-seg(lk,0.2,0.5));F_.f.lid=Math.max(0.3,cligne(t,0.9))}
  if(!['fils_dort','fils_oeil','fils_larme'].includes(s.f))F_.f.lid=Math.max(F_.f.lid,cligne(t,0.7));}
}
const lerpV=(a,b,k)=>a.clone().lerp(b,k);
function clicMain(C,k,lt){// main gauche du conducteur sur le commodo : pousse vers le haut (= droite)
 VOLANT.updateMatrixWorld(true);COMMODO.rotation.z=-k*0.28;const tip=COMMODO.localToWorld(V3(-0.15,0,0));mainVolant(C,-1,30,1.35);
 const up=V3(0,1,0).transformDirection(VOLANT.matrixWorld),fw=V3(0,0,-1).transformDirection(VOLANT.matrixWorld),lf=V3(-1,0,0).transformDirection(VOLANT.matrixWorld);
 const app=seg(lt,0.0,0.35);const w=tip.clone().add(up.clone().multiplyScalar(-0.05+0.02*k)).add(fw.clone().multiplyScalar(0.02)).add(lf.clone().multiplyScalar(0.03));const wr=lerpV(w.clone().add(up.clone().multiplyScalar(-0.12)),w,app);
 bras(C,1,wr,lf.clone().multiplyScalar(-0.3).add(fw).add(up.clone().multiplyScalar(0.3)).normalize(),up.clone().negate().add(fw.clone().multiplyScalar(0.3)).normalize(),V3(0.8,-1,0));plier(C.bras[1].h,0.55+0.25*k,0.5)}
// ---------------- souvenir : la cuisine ----------------
function animCuisine(s,t,u,lt){const Mr=MERE,Pj=PEREJ;placerDebout(Mr,CUIS,-0.15,-0.6,0.3,1.18);respire(Mr,t,0.5);
 placerAssis(Pj,CUIS,1.25,0.6,-0.7);Pj.g.rotation.y=-0.35;Pj.g.scale.setScalar(1.15);Pj.jambes.visible=true;respire(Pj,t,2);
 // tasse dans la main gauche du pere
 const Tw=CUIS.localToWorld(V3(1.4,0.79,-0.02));TASSE.position.set(1.15,0.79,-0.3);
 if(s.k==='speakerine'){const rire=seg(lt,1.75,2.15);
  // telephone comme un micro, main droite
  const tel=Mr.buste.localToWorld(V3(-0.05,0.47,0.17));brasLocal(Mr,-1,-0.06,0.4,0.16,0.05,1,0.3,0,0.2,1,V3(-0.8,-1,0),1.3,0.9);const hp=Mr.bras[-1].h.getWorldPosition(V3());TEL.position.copy(CUIS.worldToLocal(hp.clone().add(V3(0,0.06,0.02))));TEL.rotation.set(-0.5,0.3,0.15);
  brasLocal(Mr,1,0.17,0.12,0.12,0,-1,0.3,-1,0,0,null,0.4,0.2);
  regarder(Mr,CUIS.localToWorld(V3(0.3,1.35,2.5)),0.6);expr(Mr,'neutre',1,{brow:-0.35,browIn:-0.2,talk:0.6*(1-rire),smile:0.1});Mr.tete.rotation.x+=0.08*(1-rire);
  if(rire>0){melange(Mr,'neutre','rire',rire);Mr.tete.rotation.x=-0.35*rire;Mr.buste.rotation.x=-0.1*rire;Mr.f.talk=0;Mr.f.open=0.7*rire+0.08*Math.sin(t*20)*rire}
  regarder(Pj,Mr.HC.getWorldPosition(V3()),0.6);melange(Pj,'sourire','rire',seg(lt,1.3,2.2));const pr=seg(lt,1.9,2.6);
  brasLocal(Pj,1,0.08,0.18,0.26,0,0.3,1,0,1,0,null,1.2,1.0);brasLocal(Pj,-1,lerp(-0.1,-0.05,pr),lerp(0.2,0.55,pr),lerp(0.3,0.24,pr),0,1,0.2,0,0,-1,null,0.4,0.3);Pj.tete.rotation.x+=-0.15*pr;
  TASSE.position.copy(CUIS.worldToLocal(Pj.bras[1].h.getWorldPosition(V3()).add(V3(0,0.06,0))))}
 if(s.k==='clin'){// face au telephone (la camera)
  Mr.g.rotation.y=0.05;Mr.g.updateMatrixWorld(true);regarder(Mr,Mr.buste.localToWorld(V3(0,0.56,0.45)),0.3);const w=seg(lt,1.85,2.0)-seg(lt,2.15,2.35),r=seg(lt,2.45,2.8);
  expr(Mr,'tendre',1,{talk:lt>0.25&&lt<1.75?0.5:0,winkR:w});Mr.f.lid=Math.max(Mr.f.lid,cligne(t,0.2)*(1-w));if(r>0){melange(Mr,'tendre','rire',r,{});Mr.f.open=0.5*r}
  brasLocal(Mr,-1,lerp(0.0,0.02,r),lerp(0.25,0.55,r),lerp(0.3,0.22,r),0,1,0.3,0,0,-1,V3(-0.8,-1,0),lerp(0.6,0.3,r),0.3);brasLocal(Mr,1,0.15,0.3,0.35,-0.2,0.6,1,0,1,0,V3(1,-1,0),1.1,1.0);
  TEL.position.set(-100,0,0)}
 for(const C of[Mr,Pj])C.f.lid=Math.max(C.f.lid,C===Mr&&s.k==='clin'?0:cligne(t,C===Mr?0.4:1.8))}
// ---------------- le pavillon : les cles ----------------
const CLES=G();{const a=mesh(new THREE.TorusGeometry(0.018,0.0025,8,24),CM.chrome,0,0,0,CLES);for(let k=0;k<2;k++){const c=G(0,-0.02,0,CLES);c.rotation.z=(k-0.5)*0.5;mesh(rbox(0.016,0.022,0.003,0.004),k?mc(0x2a2a2e,0.4):mc(0xc8a84a,0.3,0.9),0,-0.012,0,c);mesh(rbox(0.006,0.045,0.002,0.001),mc(0xc8ccd0,0.25,0.9),0,-0.045,0,c)}
 const pt=G(0.012,-0.022,0,CLES);mesh(CYL(0.01,0.01,0.004,16),CM.feutre,0,0,0,pt).rotation.x=PI/2}
CLES.visible=false;CLES.scale.setScalar(1.6);
function animPavillon(s,t,u,lt){const P_=PERE,F8=FILS18;// la voiture garee dans l'allee, nez vers la rue
 VOIT.position.set(-1.6,0,201.5);VOIT.rotation.set(0,0,0);
 if(s.k==='cles'){placerDebout(P_,VILLE,-0.36,202.0,PI/2,1.2);placerDebout(F8,VILLE,0.36,202.0,-PI/2,1.2);
  regarder(P_,V3(0,1.1,202.0),0.5);expr(P_,'doux',1,{wet:0.5});regarder(F8,V3(0,1.1,202.0),0.45);expr(F8,'comprend',0.6);
  const k=eio(seg(lt,0.15,1.2)),rel=seg(lt,1.2,1.35),fall=seg(lt,1.3,1.5);
  // le fils tend la main gauche, paume vers le haut, entre eux deux
  bras(F8,1,V3(0.05,1.06,202.06),V3(-1,0.15,0).normalize(),V3(0,1,0),V3(0.6,-1,0.2));plier(F8.bras[1].h,lerp(0.3,0.95,seg(lt,1.6,2.1)),0.4);
  const paume=F8.bras[1].h.localToWorld(V3(0,0.05,-0.02));
  // le pere descend sa main droite, doigts pinces sur l'anneau, puis lache
  bras(P_,-1,V3(-0.02,lerp(1.3,1.17,k),201.98),V3(1,-0.35,0).normalize(),V3(0.2,-1,0).normalize(),V3(-0.6,-1,0.2));plier(P_.bras[-1].h,lerp(1.05,0.4,rel),lerp(1.0,0.3,rel));
  CLES.visible=true;if(CLES.parent!==S)S.add(CLES);const pinc=P_.bras[-1].h.localToWorld(V3(0,0.1,-0.03));CLES.position.copy(lerpV(pinc.clone().add(V3(0,-0.02,0)),paume.clone().add(V3(0,0.012,0)),fall));CLES.rotation.set(fall*1.4,0.5+Math.sin(t*2)*0.15*(1-fall),0.1);
  brasLocal(P_,1,0.21,-0.22,0.04,0,-1,0.1,-1,0,0,V3(1,0,-0.3),0.5,0.3);brasLocal(F8,-1,-0.21,-0.22,0.04,0,-1,0.1,1,0,0,V3(-1,0,-0.3),0.5,0.3);
  F8.f.lid=Math.max(F8.f.lid,cligne(t,0.5));P_.f.lid=Math.max(P_.f.lid,cligne(t,1.1))}
 if(s.k==='dos'){CLES.visible=false;placerDebout(P_,VILLE,-1.2,206.9,PI*0.02,1.2);const k=seg(lt,0.6,1.4);P_.tete.rotation.y=-0.55*k;P_.tete.rotation.x=0.05;brasLocal(P_,1,0.21,-0.22,0.03,0,-1,0.1,-1,0,0,V3(1,0,-0.3),0.5,0.3);brasLocal(P_,-1,-0.21,-0.22,0.03,0,-1,0.1,1,0,0,V3(-1,0,-0.3),0.5,0.3);expr(P_,'doux',1,{talk:lt>1.3&&lt<1.9?0.3:0});
  PORTE.rotation.y=-0.9}
}
// enveloppe de la voix de la mere (pour l'onde et les levres)
const MERE_T=DATA.lignes.find(l=>l.m);
function enveloppeMere(t){const e=DATA.envMere;if(!e.length||!MERE_T)return 0;const i=Math.floor((t-MERE_T.d)*30);if(i<0||i>=e.length)return 0;return cl01((e[i]-0.08)*1.4)}
// ---------------- sous-titres ----------------
const SUB=document.getElementById('sub'),MSUB=document.getElementById('mere');
{const st=SUB.style;st.left=Math.round(60*KS)+'px';st.width=Math.round(840*KS)+'px';st.top=Math.round(1300*KS)+'px';st.fontSize=Math.round(72*KS)+'px';
 const o=Math.max(1,Math.round(6*KS));const sh_=[];for(let a=0;a<16;a++){const x=Math.cos(a/16*PI*2)*o,y=Math.sin(a/16*PI*2)*o;sh_.push(`${x.toFixed(1)}px ${y.toFixed(1)}px 0 #1a1a1a`)}sh_.push(`0 ${Math.round(8*KS)}px ${Math.round(14*KS)}px rgba(0,0,0,0.55)`);st.textShadow=sh_.join(',');
 const m=MSUB.style;m.left=Math.round(60*KS)+'px';m.width=Math.round(840*KS)+'px';m.top=Math.round(1300*KS)+'px';m.fontSize=Math.round(70*KS)+'px';m.textShadow=sh_.map(x=>x.replace('#1a1a1a','#2a1606')).join(',')}
let subKey='';
function sousTitres(t,cache){let html='';if(!cache){for(const g of DATA.groupes){if(t>=g.t0-0.02&&t<g.t1){let last=-1;for(const k of g.k)if(DATA.mots[k].t<=t+0.02)last=k;html=g.k.map(k=>{const w=DATA.mots[k];const vis=w.t<=t+0.02;return `<span style="visibility:${vis?'visible':'hidden'};color:${k===last?'#FFE9A8':'#FFFFFF'}">${w.w}</span>`}).join(' ');break}}}
 if(html!==subKey){SUB.innerHTML=html;subKey=html}
 // phrase de la mere : italique ambre, en fondu, en deux temps
 let mo=0,mt='';if(MERE_T&&!cache){const coupe=33.6;if(t>=MERE_T.d-0.1&&t<MERE_T.f+0.35){const p1=t<coupe;mt=p1?'« Fais demi-tour, mon cœur. »':'« Je te ramène à la maison. »';const a=p1?MERE_T.d-0.1:coupe;mo=Math.min(1,(t-a)/0.3)*Math.min(1,(MERE_T.f+0.35-t)/0.3)}}
 if(MSUB.textContent!==mt)MSUB.textContent=mt;MSUB.style.opacity=String(cl01(mo))}
// ---------------- rendu d'une image ----------------
const DBG={};
window.rendreImage=async(t)=>{let s=SH[0],i=0;for(let k=0;k<SH.length;k++)if(t>=SH[k].t0){s=SH[k];i=k}const lt=t-s.t0,u=cl01(lt/(s.t1-s.t0)),k=eio(u);
 // decors visibles
 const cuis=s.set==='cuisine';CUIS.visible=cuis;VILLE.visible=!cuis;VOIT.visible=!cuis;
 // ambiance
 const A=ambiance(s.amb,s.amb2?seg(lt,0.8,1.7):0,s.amb2);
 if(s.fd!==undefined&&S.fog)S.fog.density=s.fd;
 if(cuis){S.fog=null;sun.intensity=0;KSUN.intensity=60;}else{KSUN.intensity=0}
 // voiture
 if(!cuis&&s.set!=='pavillon'){const vp=voiturePos(s.s0+(s.v||0)*lt);VOIT.position.copy(vp.p);VOIT.rotation.set(0,vp.yaw,0);
  const cour=courbure(s.s0+(s.v||0)*lt);VOIT.rotation.z=cl(cour*(s.v||0)*0.012,-0.03,0.03);ROUES.forEach(w=>w.rotation.x=-(s.s0+(s.v||0)*lt)/0.33);}
 VOIT.updateMatrixWorld(true);
 MACARON.visible=!!s.macaron;CM.verre.opacity=s.int||s.verre?0.12:0.5;CM.verre.color.setHex(s.int||s.verre?0x8aa0b4:0x2a3a4a);PERMIS.visible=!!(s.permis||(s.p&&s.p.startsWith('fils18')));
 SAC.visible=!s.vide&&!(s.p&&s.p.startsWith('fils18'));
 // tableau de bord
 const blink=(s.clic&&t>s.clic)||s.p==='pere_retro'||s.nom.startsWith('P01')||s.nom.startsWith('P33')?(Math.floor((t*3))%2===0?1:0):0;VOYANT.material.emissiveIntensity=blink*4;
 AIGUILLES.forEach((a,j)=>a.rotation.z=j?(-0.8+0.3*Math.sin(t*0.3)):(-0.4-(s.v||0)*0.05+Math.sin(t*0.7)*0.02));
 radio(t<25.12);
 if(s.horloge){const k2=seg(lt,0.08,0.75);const m=Math.round(lerp(42,62,k2));horloge('0'+(7+Math.floor(m/60))+':'+String(m%60).padStart(2,'0'))}else horloge(t>61.88?'07:39':t>49?'08:02':'07:42');
 // GPS
 const chaud=t>=37.42&&t<61.88;
 if(s.gps==='nav')gps('nav',{t,dist:(s.dist?s.dist(lt):150)+' m',chaud,heure:s.heure});
 else if(s.gps==='volume')gps('volume',{t,vol:3+Math.round(7*seg(lt,0.15,1.0)),dist:'80 m'});
 else if(s.gps==='recalc')gps('recalc',{t,amp:Math.max(enveloppeMere(t),s.nom.startsWith('P20')?0.25*(1-u):0)});
 else if(s.gps==='voix')gps('voix',{n:1+11*seg(lt,0.1,1.3)});
 else gps(t>=37.42&&t<61.88?'recalc':'nav',{t,chaud,amp:0,dist:'300 m'});
 GPSLUM.intensity=s.int?0.25:0;GPSLUM.color.setHex(chaud?0xffb454:0x4fc3f7);
 // soleil en feutre : pendule
 const cour2=s.int||s.rep?courbure(s.s0+(s.v||0)*lt):0;SOLF.rotation.z=cl(-cour2*(s.v||0)*0.25,-0.3,0.3)+Math.sin(t*2.3)*0.05*(s.miroir==='fils18'?0.2:1);SOLF.rotation.x=Math.sin(t*1.7+1)*0.04;SOLEIL.rotation.y=t*(s.miroir?0.25:0.6);
 // personnages
 animPerso(s,t,u,lt);for(const C of TOUS)if(C.g.visible)visage(C,t);
 // trace aerienne
 TRACE.visible=!!s.trace;if(s.trace){TRACEG.setDrawRange(0,Math.floor(TRACEN*eio(seg(lt,0.0,1.6))/3)*3)}
 for(const n of NAPPES){n.visible=!!s.brume;n.material.opacity=n.userData.op*(s.brume?1:0);n.material.color.copy(S.fog?S.fog.color:new THREE.Color(1,1,1))}
 for(const b of BLAC){b.material.color.copy(S.fog?S.fog.color:new THREE.Color(1,1,1))}
 // neige
 if(NEIGE.visible){const p=NEIGE.geometry.attributes.position,b=NEIGE.geometry.userData.b;for(let j=0;j<p.count;j++){p.array[j*3+1]=((b[j*3+1]-t*1.2)%6+6)%6;p.array[j*3]=b[j*3]+Math.sin(t+j)*0.2}p.needsUpdate=true}
 // rideaux + poussiere (cuisine)
 if(cuis){for(const r of RIDEAUX){const g=r.m.geometry,p=g.attributes.position,b=g.userData.base;for(let j=0;j<p.count;j++){const y=b[j*3+1],x=b[j*3];const w=(0.625-y)/1.25;p.array[j*3+2]=Math.sin(t*1.6+x*6+y*2)*0.05*w+w*0.06;p.array[j*3]=x+Math.sin(t*1.1+y*3)*0.02*w}p.needsUpdate=true;g.computeVertexNormals()}
  const p=POUSSIERE.geometry.attributes.position,b=POUSSIERE.geometry.userData.base;for(let j=0;j<p.count;j++){p.array[j*3]=b[j*3]+Math.sin(t*0.3+j)*0.08;p.array[j*3+1]=b[j*3+1]+Math.sin(t*0.21+j*1.3)*0.06;p.array[j*3+2]=b[j*3+2]+Math.cos(t*0.25+j)*0.08}p.needsUpdate=true}
 // camera
 let P,Lk;const cp=pos(s.cam,k),lp=pos(s.look,k);
 const RELC={PERE,FILS,FILS18,MERE,PEREJ};const ref=s.rel?(s.tete?RELC[s.rel].tete:RELC[s.rel].buste):s.set==='cuisine'?CUIS:s.int||s.rep==='voit'?VOIT:null;if(ref)ref.updateMatrixWorld(true);
 if(ref){P=ref.localToWorld(V3(...cp));Lk=s.oeil?RELC[s.oeil].yeux[1].e.getWorldPosition(V3()):ref.localToWorld(V3(...lp))}else{P=V3(...cp);Lk=V3(...lp)}
 // tremble camera portee
 const hh=s.bouge?0.006:s.int?0.0025:0.03*(s.ext?0.3:1);P.x+=Math.sin(t*1.3)*hh+Math.sin(t*3.1)*hh*0.4;P.y+=Math.cos(t*1.7)*hh;Lk.x+=Math.sin(t*1.1+1)*hh*0.5;
 cam.position.copy(P);cam.up.set(...(s.up||[0,1,0]));if(s.up&&s.rot){const a=lerp(s.rot[0],s.rot[1],k);cam.up.set(Math.sin(a),0,-Math.cos(a))}cam.lookAt(Lk);
 if(window.CAMDBG){const d=window.CAMDBG;cam.position.copy(VOIT.localToWorld(V3(...d.p)));cam.up.set(0,1,0);cam.lookAt(VOIT.localToWorld(V3(...d.l)));Lk=VOIT.localToWorld(V3(...d.l))}
 cam.fov=window.CAMDBG?window.CAMDBG.fov:lerp(s.fov[0],s.fov[1],k);cam.near=s.int||s.set?0.02:0.3;cam.far=4000;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 SKY.position.copy(cam.position);
 // soleil + ombres (cadrees sur le sujet)
 const tgt=(s.int||s.rep||s.rel)&&s.set!=='cuisine'&&s.set!=='pavillon'?VOIT.position.clone().add(V3(0,1,0)):s.set==='pavillon'?V3(0,1,203):Lk.clone();const big=s.ext||s.trace?(s.trace?260:45):s.set==='pavillon'?8:3.2;
 sun.target.position.copy(tgt);sun.position.copy(tgt).add(SKYU.sd.value.clone().normalize().multiplyScalar(big*3+20));const sc=sun.shadow.camera;sc.left=-big;sc.right=big;sc.top=big;sc.bottom=-big;sc.near=1;sc.far=big*6+60;sc.updateProjectionMatrix();
 // remplissage (carton reflecteur) pour les visages dans l'habitacle
 const fillI=s.int?(s.amb==='froid'||s.amb==='pluie'||s.amb==='neige'||s.amb==='bleu'?1.4:1.0):0;fill.intensity=fillI;fill.color.copy(sun.color).lerp(new THREE.Color(1,1,1),0.5);fill.position.copy(cam.position).add(V3(0,0.12,0));fill.distance=2.2;
 PLAFONNIER.intensity=s.int?0.6:0;fill2.intensity=cuis?3:0;fill2.position.copy(CUIS.localToWorld(V3(0.4,1.9,1.4)));fill2.color.setHex(0xffe0b8);fill2.distance=6;
 // miroir
 if(s.miroir){RETRO_B.updateMatrixWorld(true);const mp=MIROIR.getWorldPosition(V3());const cible=(s.miroir==='fils18'?FILS18:PERE).HC.localToWorld(V3(0,0.1,0.8));const n=cam.position.clone().sub(mp).normalize().add(cible.clone().sub(mp).normalize()).normalize();
  const qp=RETRO.getWorldQuaternion(new THREE.Quaternion()).invert();RETRO_B.quaternion.copy(qp.multiply(new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),n)));RETRO_B.updateMatrixWorld(true);MIROIR.userData.maj()}
 else{RETRO_B.quaternion.setFromEuler(new THREE.Euler(-0.05,0.25,0));if(VOIT.visible&&s.int){RETRO_B.updateMatrixWorld(true);const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));if(fr.containsPoint(MIROIR.getWorldPosition(V3())))MIROIR.userData.maj()}}
 // post
 let foc=s.foc===undefined?cam.position.distanceTo(Lk):s.foc;if(s.focFils){foc=lerp(1.45,0.9,seg(lt,0.4,1.6))}
 POST.foc=foc;POST.ap=window.CAMDBG?0:(s.ap||0);POST.grain=s.set==='cuisine'?0.045:0.025;POST.con=s.set==='cuisine'?0.95:1.04;
 let fl=0,fa=0;if(s.flashFin&&s.t1-t<s.flashFin)fl=Math.pow(1-(s.t1-t)/s.flashFin,1.5);if(s.flashDebut&&lt<s.flashDebut)fl=Math.max(fl,1-lt/s.flashDebut);if(s.fondu&&lt<s.fondu)fl=Math.max(fl,0.7*(1-lt/s.fondu));
 if(s.noir){fa=seg(t,s.noir[0],s.noir[1])}if(t>=DUR-0.2)fa=1;POST.flash=fl;POST.fade=fa;
 if(s.amb2){}
 sousTitres(t,fa>0.5);
 rendreTout(t);DBG.plan=s.nom;return {plan:i,nom:s.nom}};
window.shotsInfo=()=>SH.map((s,i)=>[i,s.nom,+s.t0.toFixed(2),+s.t1.toFixed(2)]);
window.DUREE=DUR;
window.pret=true;
