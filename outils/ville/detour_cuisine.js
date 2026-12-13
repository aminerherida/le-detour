// ===== LE DÉTOUR — décors secondaires : la cuisine d'été (souvenir) et le pavillon familial (les clés) =====
const KX=1000;const CUIS=G(KX,0,0);CUIS.visible=false;
{const P=CUIS;
 // sol carreaux, murs creme, plafond
 const sol=canv(512,512,g=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#e8b27a':'#f3e7d3';g.fillRect(x*64,y*64,64,64)}g.strokeStyle='rgba(120,80,50,0.25)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,512);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(512,i*64);g.stroke()}});sol.wrapS=sol.wrapT=THREE.RepeatWrapping;sol.repeat.set(3,3);
 mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshStandardMaterial({map:sol,roughness:0.5}),0,0,0,P,false).rotation.x=-PI/2;
 const mur=new THREE.MeshStandardMaterial({color:0xf3e2c4,roughness:0.95});
 mesh(new THREE.PlaneGeometry(6,3),mur,0,1.5,-1.8,P,false);const mg=mesh(new THREE.PlaneGeometry(6,3),mur,-2.2,1.5,0,P,false);mg.rotation.y=PI/2;const md=mesh(new THREE.PlaneGeometry(6,3),mur,2.4,1.5,0,P,false);md.rotation.y=-PI/2;
 mesh(new THREE.PlaneGeometry(6,6),mc(0xf6eee0,0.95),0,2.75,0,P,false).rotation.x=PI/2;
 // credence : carrelage metro + frise terre cuite
 const metro=canv(512,256,g=>{g.fillStyle='#d8d2c8';g.fillRect(0,0,512,256);for(let y=0;y<256;y+=32)for(let x=-32;x<512;x+=64){const o=(y/32)%2?32:0;const k=0.96+rnd()*0.05;g.fillStyle=`rgb(${250*k|0},${248*k|0},${242*k|0})`;g.beginPath();g.roundRect(x+o+2,y+2,60,28,6);g.fill()}});metro.wrapS=metro.wrapT=THREE.RepeatWrapping;metro.repeat.set(3,1);
 mesh(new THREE.PlaneGeometry(4.4,0.75),new THREE.MeshStandardMaterial({map:metro,roughness:0.25}),-0.2,1.27,-1.79,P,false);mesh(new THREE.PlaneGeometry(4.4,0.08),mc(0xe8b27a,0.6),-0.2,1.68,-1.788,P,false);
 // fenetre surexposee + rideaux
 const FEN=G(-0.6,1.65,-1.78,P);
 mesh(new THREE.PlaneGeometry(1.3,1.0),new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,0.96,0.87).multiplyScalar(4.5),toneMapped:false}),0,0,-0.02,FEN,false);
 for(const [x,y,w,h] of[[0,0.52,1.44,0.08],[0,-0.52,1.5,0.1],[-0.68,0,0.08,1.1],[0.68,0,0.08,1.1],[0,0,0.05,1.0],[0,0.05,1.3,0.04]])mesh(rbox(w,h,0.08,0.02),mc(0xf8f4ec,0.6),x,y,0.0,FEN);
 for(let i=0;i<9;i++)mesh(SPH(0.06,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(0.75,0.95,0.55).multiplyScalar(2.2),toneMapped:false}),-0.55+rnd()*1.1,-0.4+rnd()*0.6,-0.03,FEN,false).scale.set(1.6,1,0.3);
 window.RIDEAUX=[];for(const a of[-1,1]){const g=new THREE.PlaneGeometry(0.5,1.25,10,14);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xfff6e4,roughness:0.9,transparent:true,opacity:0.8,side:THREE.DoubleSide,emissive:0xffe8c0,emissiveIntensity:0.5}));m.position.set(a*0.72,-0.02,0.1);FEN.add(m);g.userData.base=Float32Array.from(g.attributes.position.array);RIDEAUX.push({m,a});nodep(m)}
 // plan de travail bois + meubles bas
 for(let x=-1.9;x<1.3;x+=0.62){mesh(rbox(0.6,0.76,0.55,0.03),mc(0xf2ead8,0.7),x+0.3,0.38,-1.5,P);mesh(rbox(0.5,0.62,0.02,0.02),mc(0xe8dcc4,0.6),x+0.3,0.4,-1.22,P);mesh(SPH(0.018,10,8),mc(0xb88a3a,0.3,0.8),x+0.5,0.62,-1.2,P)}
 mesh(rbox(3.3,0.05,0.62,0.02),mc(0xc08a57,0.55),-0.3,0.785,-1.5,P);
 // bol de tomates, radio, soleil en couture, bocaux, basilic
 mesh(new THREE.SphereGeometry(0.12,24,12,0,PI*2,PI/2,PI/2),mc(0x3a6a8a,0.3),-1.2,0.93,-1.45,P).scale.set(1,0.7,1);for(let i=0;i<5;i++)mesh(SPH(0.055,16,12),mc(0xe2553f,0.35),-1.2+(rnd()-0.5)*0.12,0.9+rnd()*0.04,-1.45+(rnd()-0.5)*0.12,P);
 const rad=G(0.6,0.9,-1.6,P);mesh(rbox(0.32,0.2,0.14,0.05),mc(0xa8d5c2,0.5),0,0,0,rad);mesh(new THREE.CircleGeometry(0.06,24),mc(0xe8dcc0,0.6),-0.07,0,0.071,rad,false);mesh(rbox(0.1,0.03,0.01,0.01),mc(0xc08a57,0.5),0.08,0.03,0.071,rad,false);
 const sc=G(0.05,0.82,-1.38,P);sc.rotation.x=-PI/2+0.15;{const d=mesh(CYL(0.034,0.034,0.014,32),CM.feutre,0,0,0,sc);d.rotation.x=PI/2;for(let k=0;k<6;k++){const a=k/8*PI*2,r=mesh(new THREE.ConeGeometry(0.011,0.026,10),CM.feutre,Math.cos(a)*0.045,Math.sin(a)*0.045,0,sc);r.rotation.z=a-PI/2;r.scale.z=0.55}barre([0.02,0.02,0.01],[0.09,0.08,0.03],0.0015,CM.chrome,sc);barre([0.09,0.08,0.03],[0.16,0.03,0.0],0.001,CM.ficelle,sc)}
 for(let i=0;i<3;i++){mesh(CYL(0.05,0.05,0.16,16),new THREE.MeshStandardMaterial({color:0xe8f0f0,roughness:0.05,transparent:true,opacity:0.5}),1.0+i*0.13,0.9,-1.65,P);mesh(CYL(0.052,0.052,0.03,16),mc([0xd84a3a,0xe0a526,0x5a8a4a][i],0.5),1.0+i*0.13,0.99,-1.65,P)}
 mesh(CYL(0.07,0.055,0.12,16),mc(0xc8643a,0.8),-1.65,0.87,-1.6,P);for(let i=0;i<12;i++)mesh(SPH(0.045,8,6),mc(0x4a8a3a,0.9),-1.65+(rnd()-0.5)*0.1,0.97+rnd()*0.1,-1.6+(rnd()-0.5)*0.1,P);
 // etagere + assiettes
 mesh(rbox(1.4,0.04,0.25,0.01),mc(0xc08a57,0.6),0.6,2.05,-1.68,P);for(let i=0;i<6;i++){const a=mesh(CYL(0.11,0.11,0.015,24),mc([0xf6f2ea,0xa8d5c2,0xe8b27a][i%3],0.4),0.05+i*0.2,2.18,-1.7,P);a.rotation.x=PI/2-0.15}
 // frigo vintage arrondi vert d'eau + magnets + dessin d'enfant
 const FR=G(-1.75,0,-0.7,P);FR.rotation.y=PI/2;mesh(rbox(0.75,1.6,0.68,0.16),mc(0xa8d5c2,0.35),0,0.8,0,FR);mesh(rbox(0.04,0.3,0.05,0.02),CM.chrome,0.3,1.05,0.36,FR);mesh(rbox(0.7,0.01,0.02,0.005),mc(0x8ab8a4,0.4),0,1.18,0.345,FR,false);
 for(let i=0;i<7;i++)mesh(CYL(0.025,0.025,0.012,14),mc([0xe2553f,0xe0a526,0x3a7ab8,0xf2f2f2,0x6ab86a][i%5],0.4),-0.28+rnd()*0.5,0.6+rnd()*0.9,0.345,FR,false).rotation.x=PI/2;
 const des=canv(256,200,g=>{g.fillStyle='#fffdf6';g.fillRect(0,0,256,200);g.lineWidth=6;g.strokeStyle='#d83a3a';g.fillStyle='#e8504a';g.beginPath();g.roundRect(40,110,150,45,14);g.fill();g.beginPath();g.roundRect(70,80,85,40,12);g.fill();g.fillStyle='#222';g.beginPath();g.arc(75,158,16,0,7);g.fill();g.beginPath();g.arc(160,158,16,0,7);g.fill();g.fillStyle='#e0a526';g.beginPath();g.arc(205,45,26,0,7);g.fill();g.strokeStyle='#e0a526';for(let k=0;k<8;k++){const a=k/8*PI*2;g.beginPath();g.moveTo(205+Math.cos(a)*32,45+Math.sin(a)*32);g.lineTo(205+Math.cos(a)*46,45+Math.sin(a)*46);g.stroke()}g.fillStyle='#3a6ab8';g.font='700 26px "Comic Sans MS",Arial';g.fillText('PAPA',20,40)});
 const dd=mesh(new THREE.PlaneGeometry(0.3,0.235),new THREE.MeshStandardMaterial({map:des,roughness:0.9}),-0.08,1.25,0.346,FR,false);dd.rotation.z=0.06;
 // table ronde + chaises + tasse
 mesh(CYL(0.55,0.55,0.04,40),mc(0xc08a57,0.55),1.25,0.72,-0.1,P);mesh(CYL(0.05,0.08,0.7,16),mc(0x8a5a34,0.6),1.25,0.36,-0.1,P);mesh(CYL(0.3,0.3,0.03,24),mc(0x8a5a34,0.6),1.25,0.02,-0.1,P);
 const nappe=mesh(CYL(0.4,0.4,0.005,32),mc(0xf2f2f2,0.9),1.25,0.745,-0.1,P,false);
 window.TASSE=G(0,0,0,P);mesh(CYL(0.04,0.035,0.09,20),mc(0xf6f2ea,0.3),0,0,0,TASSE);mesh(new THREE.TorusGeometry(0.025,0.007,8,16),mc(0xf6f2ea,0.3),0.045,0,0,TASSE);
 for(const [x,z,r] of[[1.85,-0.1,-PI/2],[1.25,-0.75,0]]){const c=G(x,0,z,P);c.rotation.y=r;mesh(rbox(0.42,0.04,0.42,0.02),mc(0x9a6a44,0.6),0,0.46,0,c);mesh(rbox(0.42,0.5,0.04,0.02),mc(0x9a6a44,0.6),0,0.73,-0.2,c);for(const a of[-0.18,0.18])for(const b of[-0.18,0.18])mesh(CYL(0.02,0.02,0.46,8),mc(0x8a5a34,0.6),a,0.23,b,c)}
 // telephone de la mere (ecran ● REC)
 window.TEL=G(0,0,0,P);mesh(rbox(0.065,0.13,0.012,0.012),mc(0x1a1a1c,0.3),0,0,0,TEL);mesh(new THREE.PlaneGeometry(0.056,0.115),new THREE.MeshBasicMaterial({map:canv(128,256,g=>{g.fillStyle='#120808';g.fillRect(0,0,128,256);g.fillStyle='#ff3030';g.beginPath();g.arc(30,40,12,0,7);g.fill();g.fillStyle='#fff';g.font='900 28px Arial';g.fillText('REC',50,50);g.strokeStyle='#ff8080';g.lineWidth=4;for(let i=0;i<10;i++){const h=10+Math.abs(Math.sin(i*1.7))*50;g.beginPath();g.moveTo(14+i*11,140-h/2);g.lineTo(14+i*11,140+h/2);g.stroke()}g.fillStyle='#ffb454';g.font='700 20px Arial';g.fillText('Maman 12',20,220)}),toneMapped:false}),0,0,0.0065,TEL,false);
 // poussiere doree
 const n=260,pp=new Float32Array(n*3);for(let i=0;i<n;i++){pp[i*3]=-1.4+rnd()*2.2;pp[i*3+1]=0.5+rnd()*1.9;pp[i*3+2]=-1.6+rnd()*2.2}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.userData.base=Float32Array.from(pp);
 window.POUSSIERE=new THREE.Points(pg,new THREE.PointsMaterial({map:haloTex,color:new THREE.Color(1.6,1.25,0.7),size:0.025,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P.add(POUSSIERE);nodep(POUSSIERE);
 // rais de lumiere (plans additifs)
 const rai=canv(64,256,g=>{const r=g.createLinearGradient(0,0,0,256);r.addColorStop(0,'rgba(255,240,210,0.5)');r.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=r;g.fillRect(0,0,64,256)});
 for(let i=0;i<4;i++){const m=mesh(new THREE.PlaneGeometry(0.35,2.6),new THREE.MeshBasicMaterial({map:rai,transparent:true,opacity:0.22,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),-0.9+i*0.22,1.1,-0.9,P,false);m.rotation.set(-0.75,0.05*i,0);nodep(m)}
}
const KSUN=new THREE.SpotLight(0xffd9a0,0,12,0.7,0.6,1.2);KSUN.position.set(KX-0.6,2.6,-3.5);KSUN.target.position.set(KX+0.2,0.6,0.2);KSUN.castShadow=true;KSUN.shadow.mapSize.set(1024,1024);KSUN.shadow.bias=-0.0005;S.add(KSUN);S.add(KSUN.target);
// ---- pavillon familial (bout de la rue, face a -z) ----
const PAV=G(0,0,212,VILLE);
{const P=PAV,w=9,d=7,h=3.3;const fac=new THREE.MeshStandardMaterial({map:ENDUIT,color:0xf0dcc8,roughness:0.9});
 mesh(rbox(w,h,d,0.25),fac,0,h/2,0,P);mesh(rbox(w+0.15,0.5,d+0.15,0.05),M.bord,0,0.25,0,P);
 const rf=mesh(ROOF[1],M.tuile,0,h-0.05,0,P);rf.scale.set((w+0.9)/8,1,(d+0.9)/7.4);rf.rotation.y=PI/2;rf.scale.set((d+0.9)/8,1,(w+0.9)/7.4);
 const F=-d/2;// facade avant a z=-3.5 (vers la rue)
 // porte + perron + marquise
 const PO=G(-1.2,0,F-0.02,P);mesh(rbox(1.35,2.4,0.16,0.04),mc(0xf6f2ea,0.6),0,1.3,0,PO);window.PORTE=G(-0.5,0,-0.06,PO);mesh(rbox(1.0,2.15,0.07,0.03),mc(0x3f5a6e,0.5),0.5,1.2,0,PORTE);for(const y of[0.75,1.7])mesh(rbox(0.8,0.6,0.02,0.02),mc(0x36505e,0.5),0.5,y,-0.04,PORTE);mesh(SPH(0.04,12,10),mc(0xd4a94a,0.25,0.9),0.88,1.15,-0.06,PORTE);
 mesh(new THREE.PlaneGeometry(1.0,2.15),new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,0.8,0.55).multiplyScalar(2.0),toneMapped:false}),0,1.2,0.02,PO,false);
 for(let k=0;k<3;k++)mesh(rbox(2.0-k*0.2,0.16,0.9-k*0.25,0.03),mc(0xc9c3b8,0.85),0,0.08+k*0.16,-0.45+k*0.12,PO);
 mesh(rbox(1.9,0.08,1.0,0.03),mc(0x3a3e46,0.4,0.3),0,2.65,-0.5,PO);for(const a of[-0.85,0.85])barre([a,2.6,-0.95],[a,2.4,-0.05],0.015,M.fer,PO);
 mesh(rbox(0.16,0.24,0.12,0.04),M.fer,0.95,1.95,-0.08,PO);mesh(SPH(0.07,12,10),M.lampe,0.95,1.92,-0.16,PO,false);halo(-1.2+0.95,1.92,212+F-0.2,0.8,0xffc880,0.6,VILLE);
 // fenetres
 for(const x of[1.4,3.2]){mesh(rbox(1.3,1.5,0.14,0.03),M.blanc,x,1.75,F,P);mesh(new THREE.PlaneGeometry(1.08,1.28),x>2?M.vitreOn:M.vitre,x,1.75,F-0.08,P,false).rotation.y=PI;for(const a of[-1,1])mesh(rbox(0.62,1.5,0.08,0.03),M.volet,x+a*0.98,1.75,F-0.04,P);mesh(rbox(1.2,0.2,0.25,0.04),M.bois,x,1.0,F-0.2,P);for(let f=0;f<5;f++)mesh(SPH(0.09,10,8),mc([0xd84a4a,0xf2d0d8,0xe8a040][f%3],0.7),x-0.4+f*0.2,1.17,F-0.22,P,false)}
 mesh(rbox(1.3,1.0,0.14,0.03),M.blanc,-3.3,1.9,F,P);mesh(new THREE.PlaneGeometry(1.08,0.8),M.vitre,-3.3,1.9,F-0.08,P,false).rotation.y=PI;
 // allee, haie, boite aux lettres, arbre
 mesh(new THREE.PlaneGeometry(4,9),M.trot,-1.5,0.02,F-4.5,P,false).rotation.x=-PI/2;
 for(const a of[-1,1])mesh(rbox(0.9,1.1,8,0.3),M.haie,a*5.2,0.55,F-4,P);
 mesh(rbox(0.4,0.32,0.5,0.06),mc(0xc84a3a,0.5),2.2,1.05,F-7.5,P);barre([2.2,0,F-7.5],[2.2,0.9,F-7.5],0.035,M.fer,P);
}
