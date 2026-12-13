// ===== LE DÉTOUR — la voiture : carrosserie + habitacle detaille (repere local : avant = -z, sol y=0) =====
const VOIT=G();
const CM={peinture:new THREE.MeshPhysicalMaterial({color:0xa8493a,roughness:0.32,metalness:0.15,clearcoat:1,clearcoatRoughness:0.12}),
 chrome:new THREE.MeshStandardMaterial({color:0xd8dce0,roughness:0.12,metalness:1}),pneu:mc(0x18181a,0.9),jante:new THREE.MeshStandardMaterial({color:0xb8bcc2,roughness:0.3,metalness:0.9}),
 skai:new THREE.MeshStandardMaterial({color:0x2b2f36,roughness:0.75}),plast:new THREE.MeshStandardMaterial({color:0x3c424c,roughness:0.55}),noirBrillant:new THREE.MeshStandardMaterial({color:0x0c0d10,roughness:0.15,metalness:0.2}),
 siege:new THREE.MeshStandardMaterial({color:0x59606b,roughness:0.95}),ciel:new THREE.MeshStandardMaterial({color:0x8e8c86,roughness:0.95}),moquette:new THREE.MeshStandardMaterial({color:0x26282c,roughness:1}),
 verre:new THREE.MeshStandardMaterial({color:0x8aa0b4,roughness:0.04,metalness:0.2,transparent:true,opacity:0.14,depthWrite:false,side:THREE.DoubleSide}),
 phare:new THREE.MeshStandardMaterial({color:0xeef4ff,emissive:0xdfe8ff,emissiveIntensity:0.6,roughness:0.1}),feuRouge:new THREE.MeshStandardMaterial({color:0x9a1a1a,emissive:0xd02020,emissiveIntensity:0.5,roughness:0.2}),
 cuirVolant:new THREE.MeshStandardMaterial({color:0x2e2925,roughness:0.6}),feutre:new THREE.MeshPhysicalMaterial({color:0xe0a526,roughness:1,sheen:1,sheenColor:new THREE.Color(0xfff0b0),sheenRoughness:0.6}),ficelle:mc(0xb33a3a,0.9)};
// ---- caisse (coque ouverte au-dessus de la ceinture de caisse) ----
mesh(rbox(1.76,0.38,4.1,0.19),CM.peinture,0,0.45,0,VOIT);                     // bas de caisse
mesh(rbox(1.74,0.42,1.25,0.18),CM.peinture,0,0.78,-1.43,VOIT);                 // capot / compartiment moteur
mesh(rbox(1.74,0.46,0.62,0.18),CM.peinture,0,0.8,1.74,VOIT);                   // arriere / coffre bas
for(const a of[-1,1]){mesh(rbox(0.09,0.5,2.75,0.04),CM.peinture,a*0.835,0.76,0.38,VOIT);                     // flancs
 mesh(rbox(0.012,0.4,0.01,0.004),CM.noirBrillant,a*0.882,0.74,0.62,VOIT,false);mesh(rbox(0.04,0.03,0.16,0.012),CM.chrome,a*0.885,0.88,-0.32,VOIT);mesh(rbox(0.04,0.03,0.16,0.012),CM.chrome,a*0.885,0.88,0.82,VOIT);
 mesh(rbox(0.04,0.06,2.6,0.02),CM.chrome,a*0.882,0.97,0.38,VOIT);}
mesh(rbox(1.64,0.09,1.78,0.045),CM.peinture,0,1.49,0.58,VOIT);for(const a of[-1,1])mesh(rbox(0.03,0.02,1.5,0.01),CM.noirBrillant,a*0.55,1.54,0.6,VOIT);                   // toit
mesh(rbox(1.66,0.08,0.3,0.04),CM.peinture,0,1.47,-0.25,VOIT);mesh(rbox(1.66,0.1,0.2,0.04),CM.peinture,0,1.45,1.42,VOIT);
mesh(rbox(1.6,0.03,1.6,0.015),CM.ciel,0,1.44,0.58,VOIT,false);                 // ciel de toit
// montants (A, B, C) : capsules orientees
function barre(a,b,r,mat,par=VOIT){const A=V3(...a),B=V3(...b),d=B.clone().sub(A),m=mesh(CAPS(r,d.length(),8),mat,0,0,0,par);m.position.copy(A).add(B).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());return m}
for(const a of[-1,1]){barre([a*0.8,0.98,-0.86],[a*0.74,1.46,-0.24],0.045,CM.peinture);barre([a*0.8,0.98,0.58],[a*0.78,1.46,0.58],0.05,CM.peinture);barre([a*0.8,1.0,1.78],[a*0.76,1.46,1.42],0.06,CM.peinture);
 barre([a*0.79,0.98,-0.86],[a*0.73,1.44,-0.24],0.038,CM.plast);barre([a*0.78,0.98,0.58],[a*0.76,1.44,0.58],0.045,CM.plast)}
// vitres
function vitre(pts){const g=new THREE.BufferGeometry();const v=[];const [a,b,c,d]=pts;v.push(...a,...b,...c,...a,...c,...d);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();const m=new THREE.Mesh(g,CM.verre);m.renderOrder=5;VOIT.add(m);nodep(m);return m}
const PAREBRISE=vitre([[-0.77,0.98,-0.87],[0.77,0.98,-0.87],[0.72,1.45,-0.25],[-0.72,1.45,-0.25]]);
for(const a of[-1,1]){vitre([[a*0.81,0.99,-0.84],[a*0.81,0.99,0.56],[a*0.77,1.44,0.56],[a*0.75,1.44,-0.24]]);vitre([[a*0.81,0.99,0.6],[a*0.81,0.99,1.76],[a*0.77,1.44,1.4],[a*0.77,1.44,0.6]])}
const LUNETTE=vitre([[-0.76,1.0,1.8],[0.76,1.0,1.8],[0.74,1.44,1.43],[-0.74,1.44,1.43]]);
// macaron "A" (visible a la fin) colle a l'interieur de la lunette arriere, cote droit
const MACARON=mesh(new THREE.CircleGeometry(0.075,32),new THREE.MeshStandardMaterial({map:canv(128,128,g=>{g.fillStyle='#d7263d';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#fff';g.font='900 96px "Arial Black",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('A',64,70)}),roughness:0.5,side:THREE.DoubleSide}),0.45,1.12,1.715,VOIT,false);MACARON.rotation.x=-0.85;MACARON.visible=false;
// roues
const ROUES=[];for(const a of[-1,1])for(const b of[-1.3,1.32]){const w=G(a*0.79,0.32,b,VOIT);const t=mesh(new THREE.TorusGeometry(0.24,0.09,12,28),CM.pneu,0,0,0,w);t.rotation.y=PI/2;t.scale.z=1.3;const j=mesh(CYL(0.19,0.19,0.16,24),CM.jante,0,0,0,w);j.rotation.z=PI/2;for(let k=0;k<5;k++){const r=mesh(rbox(0.03,0.15,0.05,0.012),mc(0x7a7e84,0.4,0.8),a*0.085,0,0,w);r.rotation.x=k/5*PI*2;r.position.y=0;r.translateY(0.08)}mesh(CYL(0.05,0.05,0.18,16),CM.chrome,0,0,0,w).rotation.z=PI/2;ROUES.push(w);
 const arc=mesh(new THREE.TorusGeometry(0.4,0.05,8,24,PI),CM.noirBrillant,a*0.85,0.32,b,VOIT);arc.rotation.y=PI/2}
// face avant / arriere
for(const a of[-1,1]){mesh(rbox(0.36,0.14,0.08,0.05),CM.phare,a*0.6,0.72,-2.06,VOIT,false);mesh(rbox(0.3,0.12,0.06,0.04),CM.feuRouge,a*0.64,0.86,2.05,VOIT,false);mesh(rbox(0.12,0.06,0.04,0.02),mc(0xffa030,0.3),a*0.75,0.58,-2.07,VOIT,false)}
mesh(rbox(0.7,0.14,0.05,0.03),CM.noirBrillant,0,0.68,-2.06,VOIT);mesh(rbox(1.8,0.16,0.18,0.07),mc(0x4a4e54,0.5),0,0.38,-2.04,VOIT);mesh(rbox(1.8,0.16,0.18,0.07),mc(0x4a4e54,0.5),0,0.4,2.06,VOIT);
const plaq=canv(256,64,g=>{g.fillStyle='#f2f2f0';g.fillRect(0,0,256,64);g.fillStyle='#1a3a9a';g.fillRect(0,0,26,64);g.fillRect(230,0,26,64);g.fillStyle='#111';g.font='900 40px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('DT-742-AR',128,34)});
for(const z of[-2.14,2.15]){const p=mesh(new THREE.PlaneGeometry(0.5,0.12),new THREE.MeshStandardMaterial({map:plaq,roughness:0.5}),0,0.5,z,VOIT,false);if(z<0)p.rotation.y=PI}
for(const a of[-1,1]){const r=G(a*0.92,1.04,-0.62,VOIT);mesh(rbox(0.16,0.1,0.07,0.035),CM.peinture,a*0.04,0,0,r);mesh(new THREE.PlaneGeometry(0.11,0.07),CM.chrome,a*0.04,0,0.04,r,false)}
// ================= HABITACLE =================
const HAB=G(0,0,0,VOIT);
mesh(new THREE.PlaneGeometry(1.6,2.4),CM.moquette,0,0.625,0.45,HAB,false).rotation.x=-PI/2;mesh(rbox(1.52,0.04,0.5,0.02),CM.moquette,0,0.64,-0.6,HAB,false);for(const a of[-1,1])mesh(rbox(0.04,0.3,2.3,0.02),CM.plast,a*0.79,0.6,0.35,HAB,false);
// panneaux de portes interieurs
for(const a of[-1,1]){for(const [z0,z1] of[[-0.84,0.56],[0.6,1.6]]){const zc=(z0+z1)/2,l=z1-z0;mesh(rbox(0.06,0.4,l,0.025),CM.plast,a*0.785,0.8,zc,HAB);mesh(rbox(0.03,0.2,l*0.7,0.02),CM.siege,a*0.755,0.82,zc,HAB);mesh(rbox(0.09,0.04,l*0.5,0.02),CM.skai,a*0.75,0.72,zc,HAB);mesh(rbox(0.07,0.03,0.12,0.012),CM.chrome,a*0.75,0.9,z0+0.15,HAB)}}
// tableau de bord
const TDB=G(0,0,0,HAB);
mesh(rbox(1.56,0.22,0.36,0.09),CM.skai,0,0.9,-0.76,TDB);                                // dessus
mesh(rbox(1.54,0.26,0.16,0.06),CM.plast,0,0.74,-0.66,TDB);                              // facade
mesh(rbox(0.3,0.2,0.3,0.06),CM.plast,0,0.52,-0.47,TDB);                                // console
mesh(rbox(0.22,0.06,0.5,0.03),CM.plast,0,0.66,-0.15,TDB);                               // accoudoir central
// coutures (pointilles) sur le dessus
for(let x=-0.7;x<0.7;x+=0.035)mesh(UB,mc(0x8a8e96,0.6),x,1.011,-0.68,TDB,false).scale.set(0.018,0.003,0.004);
// visiere des compteurs + compteurs
mesh(rbox(0.42,0.1,0.18,0.05),CM.skai,-0.38,1.0,-0.66,TDB);
const CADRAN=canv(256,256,g=>{g.fillStyle='#0b0d10';g.beginPath();g.arc(128,128,126,0,7);g.fill();g.strokeStyle='#ff8a3d';g.lineWidth=5;g.beginPath();g.arc(128,128,108,PI*0.75,PI*2.25);g.stroke();for(let i=0;i<=12;i++){const a=PI*0.75+i/12*PI*1.5;g.lineWidth=i%2?3:6;g.beginPath();g.moveTo(128+Math.cos(a)*92,128+Math.sin(a)*92);g.lineTo(128+Math.cos(a)*106,128+Math.sin(a)*106);g.stroke()}g.fillStyle='#ff8a3d';g.font='700 22px Arial';g.textAlign='center';for(let i=0;i<=6;i++){const a=PI*0.75+i/6*PI*1.5;g.fillText(String(i*30),128+Math.cos(a)*72,136+Math.sin(a)*72)}});
const AIGUILLES=[];for(const dx of[-0.085,0.085]){const c=mesh(new THREE.CircleGeometry(0.068,40),new THREE.MeshStandardMaterial({map:CADRAN,emissiveMap:CADRAN,emissive:0xffffff,emissiveIntensity:0.9,roughness:0.4}),-0.38+dx,0.93,-0.71,TDB,false);c.rotation.x=-0.25;
 mesh(new THREE.TorusGeometry(0.069,0.006,8,40),CM.chrome,-0.38+dx,0.93,-0.708,TDB,false).rotation.x=-0.25;const ai=G(-0.38+dx,0.93,-0.705,TDB);ai.rotation.x=-0.25;const n=mesh(UB,new THREE.MeshStandardMaterial({color:0xff6a20,emissive:0xff5010,emissiveIntensity:2}),0,0.025,0,ai,false);n.scale.set(0.004,0.05,0.002);AIGUILLES.push(ai)}
const VOYANT=mesh(new THREE.CircleGeometry(0.012,20),new THREE.MeshStandardMaterial({color:0x103010,emissive:0x40ff60,emissiveIntensity:0}),-0.38,0.985,-0.7,TDB,false);VOYANT.rotation.x=-0.25;
// aerations rondes chromees
for(const x of[-0.68,-0.16,0.16,0.68]){const a=mesh(new THREE.TorusGeometry(0.04,0.01,8,24),CM.chrome,x,0.86,-0.585,TDB);mesh(new THREE.CircleGeometry(0.038,20),mc(0x111214,0.7),x,0.86,-0.588,TDB,false);for(let k=-1;k<=1;k++)mesh(UB,mc(0x2a2c30,0.5),x,0.86+k*0.022,-0.586,TDB,false).scale.set(0.07,0.004,0.01)}
// desodorisant pince a l'aeration passager
mesh(rbox(0.04,0.06,0.012,0.006),mc(0x3aa860,0.6),0.68,0.81,-0.57,TDB);
// ---- ECRAN GPS (CanvasTexture 1024x600) ----
const GPSC=document.createElement('canvas');GPSC.width=1024;GPSC.height=600;const GPST=new THREE.CanvasTexture(GPSC);GPST.colorSpace=THREE.SRGBColorSpace;GPST.anisotropy=16;GPST.generateMipmaps=false;GPST.minFilter=THREE.LinearFilter;
const GPSM=new THREE.MeshBasicMaterial({map:GPST,toneMapped:false});GPSM.color.setScalar(1.25);
const GPSG=G(0,0.93,-0.566,TDB);GPSG.rotation.x=-0.22;
mesh(rbox(0.29,0.18,0.03,0.014),CM.noirBrillant,0,0,-0.012,GPSG);
const GPS=mesh(new THREE.PlaneGeometry(0.256,0.15),GPSM,0,0,0.0045,GPSG,false);
const GPSVITRE=mesh(new THREE.PlaneGeometry(0.256,0.15),new THREE.MeshStandardMaterial({color:0x000000,roughness:0.05,metalness:0.0,transparent:true,opacity:0.06,depthWrite:false}),0,0,0.006,GPSG,false);nodep(GPSVITRE);
const GPSLUM=new THREE.PointLight(0x4fc3f7,0.0,1.2,1.5);GPSLUM.position.set(0,0.93,-0.5);HAB.add(GPSLUM);
// molette volume + autoradio sous le GPS
const RADC=document.createElement('canvas');RADC.width=256;RADC.height=64;const RADT=new THREE.CanvasTexture(RADC);RADT.colorSpace=THREE.SRGBColorSpace;
const RADM=new THREE.MeshBasicMaterial({map:RADT,toneMapped:false});
const RADIO=G(0,0.775,-0.572,TDB);RADIO.rotation.x=-0.1;mesh(rbox(0.28,0.07,0.03,0.01),mc(0x1a1c20,0.4),0,0,-0.01,RADIO);mesh(new THREE.PlaneGeometry(0.12,0.03),RADM,-0.02,0,0.0065,RADIO,false);
const BOUTON_RADIO=mesh(CYL(0.012,0.012,0.012,16),CM.chrome,0.085,0,0.008,RADIO);BOUTON_RADIO.rotation.x=PI/2;
const MOLETTE=G(-0.1,0,0.012,RADIO);{const m=mesh(CYL(0.02,0.02,0.02,24),mc(0x2a2c30,0.4,0.6),0,0,0,MOLETTE);m.rotation.x=PI/2;for(let k=0;k<12;k++){const r=mesh(UB,CM.chrome,0,0,0,MOLETTE,false);r.scale.set(0.003,0.004,0.022);r.rotation.z=k/12*PI*2;r.translateY(0.02)}mesh(UB,mc(0xffffff,0.5),0,0.012,0.011,MOLETTE,false).scale.set(0.003,0.01,0.002)}
// horloge numerique verte (au-dessus de la console, sur le tableau de bord)
const HORC=document.createElement('canvas');HORC.width=256;HORC.height=96;const HORT=new THREE.CanvasTexture(HORC);HORT.colorSpace=THREE.SRGBColorSpace;
const HORG=G(0,1.03,-0.7,TDB);HORG.rotation.x=-0.55;mesh(rbox(0.13,0.05,0.03,0.012),CM.noirBrillant,0,0,-0.012,HORG);mesh(new THREE.PlaneGeometry(0.11,0.04),new THREE.MeshBasicMaterial({map:HORT,toneMapped:false}),0,0,0.0045,HORG,false);
function horloge(txt){const g=HORC.getContext('2d');g.fillStyle='#04100a';g.fillRect(0,0,256,96);g.fillStyle='#7cffb2';g.shadowColor='#7cffb2';g.shadowBlur=14;g.font='700 76px "Consolas","Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,52);g.shadowBlur=0;HORT.needsUpdate=true}
function radio(on){const g=RADC.getContext('2d');g.fillStyle=on?'#0a1a3a':'#06080c';g.fillRect(0,0,256,64);if(on){g.fillStyle='#6ab8ff';g.shadowColor='#6ab8ff';g.shadowBlur=10;g.font='700 40px "Consolas",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('RADIO 98.4',128,34);g.shadowBlur=0}RADT.needsUpdate=true}
horloge('07:42');radio(true);
// boite a gants / vide-poche + permis rose
mesh(rbox(0.2,0.02,0.1,0.01),mc(0x1c1e22,0.8),0,0.67,-0.33,TDB);
const PERMIS=mesh(rbox(0.085,0.004,0.054,0.004),new THREE.MeshStandardMaterial({map:canv(256,160,g=>{g.fillStyle='#f4b6c2';g.fillRect(0,0,256,160);g.fillStyle='#d88a9a';g.fillRect(0,0,256,30);g.fillStyle='#fff';g.font='900 22px Arial';g.fillText('PERMIS DE CONDUIRE',16,22);g.fillStyle='#c8a0a8';g.fillRect(16,48,64,80);g.fillStyle='#8a5a64';for(let i=0;i<4;i++)g.fillRect(96,52+i*20,130-i*20,8)}),roughness:0.4}),0.0,0.684,-0.33,TDB,false);PERMIS.rotation.y=0.3;PERMIS.visible=false;
// levier de vitesse, frein a main, thermos, mouchoirs
barre([0,0.68,-0.32],[0,0.8,-0.36],0.012,CM.chrome,TDB);mesh(SPH(0.03,16,12),CM.noirBrillant,0,0.82,-0.365,TDB);mesh(rbox(0.07,0.02,0.08,0.01),mc(0x222428,0.9),0,0.69,-0.32,TDB);
const THERMOS=mesh(CYL(0.035,0.035,0.2,20),new THREE.MeshStandardMaterial({color:0xc8ccd0,roughness:0.25,metalness:1}),-0.07,0.76,-0.22,TDB);mesh(CYL(0.037,0.037,0.04,20),mc(0x222222,0.5),-0.07,0.87,-0.22,TDB);
mesh(rbox(0.1,0.04,0.06,0.015),mc(0xe8eef2,0.9),0.07,0.7,-0.18,TDB);
// pare-soleil conducteur baisse avec ticket
const PS=G(-0.4,1.42,-0.25,HAB);mesh(rbox(0.36,0.015,0.16,0.01),CM.ciel,0,0,-0.08,PS);PS.rotation.x=1.25;mesh(new THREE.PlaneGeometry(0.06,0.09),mc(0xf6f0dc,0.8),0.1,-0.01,-0.04,PS,false).rotation.x=PI/2;
// ---- VOLANT (centre, rayon 0.19) ----
const VOLANT_C=V3(-0.38,0.93,-0.26);
const VOLANT=G(VOLANT_C.x,VOLANT_C.y,VOLANT_C.z,HAB);VOLANT.rotation.x=-0.42;
const VROT=G(0,0,0,VOLANT);          // rotor (tourne autour de z local)
mesh(new THREE.TorusGeometry(0.19,0.019,14,48),CM.cuirVolant,0,0,0,VROT);
for(const a of[PI*0.83,PI*0.17,-PI*0.5]){const sp=mesh(rbox(0.03,0.15,0.016,0.008),CM.cuirVolant,Math.cos(a)*0.09,Math.sin(a)*0.09,0,VROT);sp.rotation.z=a-PI/2}
mesh(rbox(0.11,0.08,0.04,0.03),CM.cuirVolant,0,0,0.01,VROT);mesh(new THREE.CircleGeometry(0.018,24),mc(0x55595e,0.5,0.6),0,0,0.031,VROT,false);
barre([0,0,-0.02],[0,0,-0.36],0.035,CM.plast,VOLANT);
// commodo de clignotant (a gauche de la colonne)
const COMMODO=G(-0.04,0.02,-0.07,VOLANT);{const s=mesh(CAPS(0.008,0.15,8),mc(0x18181a,0.5),-0.075,0,0,COMMODO);s.rotation.z=PI/2;mesh(CYL(0.012,0.012,0.03,12),mc(0x2a2a2e,0.5),-0.16,0,0,COMMODO).rotation.z=PI/2}
// ---- SIEGES ----
function siege(x,z,larg=0.52){const g=G(x,0,z,HAB);mesh(rbox(larg,0.12,0.5,0.06),CM.siege,0,0.68,0,g);const d=G(0,0.7,0.24,g);d.rotation.x=-0.22;mesh(rbox(larg,0.5,0.13,0.06),CM.siege,0,0.26,0,d);
 for(const a of[-1,1])mesh(rbox(0.08,0.42,0.16,0.04),CM.siege,a*(larg/2-0.02),0.24,0.01,d);mesh(rbox(0.22,0.13,0.09,0.045),CM.siege,0,0.6,0.03,d);barre([-0.07,0.5,0.03],[-0.07,0.55,0.03],0.006,CM.chrome,d);barre([0.07,0.5,0.03],[0.07,0.55,0.03],0.006,CM.chrome,d);return g}
const SIEGE_G=siege(-0.38,0.12),SIEGE_D=siege(0.38,0.12);
// banquette arriere
mesh(rbox(1.46,0.13,0.5,0.06),CM.siege,0,0.66,1.02,HAB);{const d=G(0,0.68,1.3,HAB);d.rotation.x=-0.18;mesh(rbox(1.46,0.56,0.13,0.06),CM.siege,0,0.28,0,d);for(const a of[-0.38,0.38])mesh(rbox(0.22,0.14,0.09,0.04),CM.siege,a,0.62,0.0,d)}
// sac a dos noir sur la banquette (a gauche)
const SAC=G(-0.42,0.73,1.05,HAB);mesh(rbox(0.3,0.36,0.16,0.07),mc(0x2a2a2a,0.85),0,0.15,0,SAC);mesh(rbox(0.22,0.16,0.06,0.04),mc(0x333333,0.85),0,0.08,-0.1,SAC);barre([-0.08,0.3,0.07],[-0.08,0.05,0.1],0.015,mc(0x222222,0.9),SAC);
// ---- RETROVISEUR INTERIEUR (vrai miroir) + soleil en feutre ----
const RETRO_P=V3(0,1.34,-0.36);
const RETRO=G(RETRO_P.x,RETRO_P.y,RETRO_P.z,HAB);
barre([0,1.44,-0.27],[0,1.36,-0.35],0.012,mc(0x1a1a1c,0.5),HAB);
const RETRO_B=G(0,0,0,RETRO);mesh(rbox(0.25,0.075,0.035,0.03),mc(0x141416,0.45),0,0,-0.012,RETRO_B);
const MIROIR=miroir(0.232,0.06,RETRO_B);MIROIR.position.z=0.0065;
// soleil en feutre au bout d'une ficelle rouge, accroche a la tige
const SOLEIL_P=G(0.0,1.38,-0.33,HAB);    // pivot du pendule
const SOLF=G(0,0,0,SOLEIL_P);
{const fil=mesh(CYL(0.0015,0.0015,0.13,6),CM.ficelle,0,-0.065,0,SOLF,false);
 const s=G(0,-0.16,0,SOLF);window.SOLEIL=s;
 const disque=mesh(CYL(0.034,0.034,0.014,32),CM.feutre,0,0,0,s);disque.rotation.x=PI/2;
 for(let k=0;k<8;k++){const a=k/8*PI*2,r=mesh(new THREE.ConeGeometry(0.011,0.026,10),CM.feutre,Math.cos(a)*0.045,Math.sin(a)*0.045,0,s);r.rotation.z=a-PI/2;r.scale.z=0.55}
 for(const f of[-1,1]){for(const a of[-1,1])mesh(SPH(0.0035,8,6),mc(0x1a1210,0.6),a*0.011,0.007,f*0.0075,s,false);const sm=mesh(new THREE.TorusGeometry(0.011,0.0018,6,16,PI),mc(0x6a2a1a,0.8),0,-0.004,f*0.0075,s,false);sm.rotation.z=PI;if(f<0)sm.rotation.y=PI}
 // point de couture rouge
 mesh(new THREE.TorusGeometry(0.03,0.0011,4,40),CM.ficelle,0,0,0.0075,s,false);mesh(new THREE.TorusGeometry(0.03,0.0011,4,40),CM.ficelle,0,0,-0.0075,s,false)}
// lumiere de remplissage de l'habitacle (froide/chaude selon l'ambiance)
const PLAFONNIER=new THREE.PointLight(0xffffff,0,2.5,1.5);PLAFONNIER.position.set(0,1.38,0.4);HAB.add(PLAFONNIER);
// ---- dessin de l'ecran GPS ----
function fleche(g,x,y,s,dir,col){g.save();g.translate(x,y);g.scale(s*dir,s);g.lineJoin='round';g.lineCap='round';g.strokeStyle=col;g.lineWidth=26;g.beginPath();g.moveTo(20,70);g.lineTo(20,0);g.quadraticCurveTo(20,-22,-2,-22);g.lineTo(-30,-22);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(-62,-22);g.lineTo(-22,-58);g.lineTo(-22,14);g.closePath();g.fill();g.restore()}
function demiTour(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=col;g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(30,60);g.lineTo(30,-10);g.arc(0,-10,30,0,PI,true);g.lineTo(-30,30);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(-62,24);g.lineTo(2,24);g.lineTo(-30,66);g.closePath();g.fill();g.restore()}
function carte(g,t,chaud,off){// carte vue de dessus inclinee qui defile
 const W=1024,H=600;g.fillStyle=chaud?'#4a3524':'#1d3a55';g.fillRect(0,0,W,H);
 g.save();g.translate(W/2,H*0.78);g.transform(1,0,-0.0,0.62,0,0);
 const dy=(t*160)%200;g.strokeStyle=chaud?'rgba(255,220,180,0.08)':'rgba(120,180,220,0.09)';g.lineWidth=2;for(let x=-900;x<900;x+=100){g.beginPath();g.moveTo(x,-1000);g.lineTo(x,400);g.stroke()}for(let y=-1000+dy;y<400;y+=200){g.beginPath();g.moveTo(-900,y);g.lineTo(900,y);g.stroke()}
 g.fillStyle=chaud?'#5e4630':'#2c5274';for(let k=0;k<14;k++){const bx=((k*173)%1400)-700,by=((k*311)%1200)-1000+dy;g.fillRect(bx,by,120,70)}
 g.strokeStyle=chaud?'#8a6a4c':'#6a8fae';g.lineWidth=50;g.beginPath();g.moveTo(-900,-400+dy);g.lineTo(900,-400+dy);g.stroke();g.beginPath();g.moveTo(0,400);g.lineTo(0,-1000);g.stroke();
 g.strokeStyle=chaud?'#fff1dc':'#57c8ff';g.lineWidth=40;g.lineCap='round';g.beginPath();g.moveTo(0,300);g.lineTo(0,-400+dy);if(!off)g.lineTo(-900,-400+dy);else g.lineTo(900,-400+dy);g.stroke();
 g.restore();
 // la voiture (triangle)
 g.fillStyle='#ffffff';g.strokeStyle='#0a0a0a';g.lineWidth=6;g.beginPath();g.moveTo(W/2,H*0.7);g.lineTo(W/2-28,H*0.7+60);g.lineTo(W/2,H*0.7+44);g.lineTo(W/2+28,H*0.7+60);g.closePath();g.fill();g.stroke()}
const POL='"Segoe UI Black","Arial Black",Arial';
function bandeau(g,col,txt,sous,icone){g.fillStyle=col;g.beginPath();g.roundRect(20,18,984,170,26);g.fill();if(icone)icone();g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.font='900 92px '+POL;g.fillText(txt,230,88);if(sous){g.font='800 46px '+POL;g.globalAlpha=0.9;g.fillText(sous,234,156);g.globalAlpha=1}}
function onde(g,amp,t,col,y0=505){g.fillStyle='rgba(0,0,0,0.45)';g.beginPath();g.roundRect(60,y0-70,904,140,30);g.fill();const n=44;for(let i=0;i<n;i++){const x=110+i*(804/(n-1));const e=Math.sin(i*0.55+t*9)*0.5+0.5,f=Math.sin(i*0.21-t*5)*0.5+0.5;const hgt=8+amp*(18+100*e*f*(0.4+0.6*Math.sin(PI*i/(n-1))));g.fillStyle=col;g.beginPath();g.roundRect(x-6,y0-hgt/2,12,hgt,6);g.fill()}}
function gps(mode,o={}){const g=GPSC.getContext('2d'),W=1024,H=600,t=o.t||0;g.save();
 if(mode==='nav'||mode==='volume'){carte(g,t,o.chaud,false);
  bandeau(g,o.chaud?'#8a6a3a':'#1e6fd9','À GAUCHE',o.dist||'150 m',()=>fleche(g,118,104,1.15,1,'#fff'));
  g.fillStyle='rgba(0,0,0,0.55)';g.beginPath();g.roundRect(20,500,984,82,20);g.fill();g.fillStyle='#e8f4ff';g.font='800 48px '+POL;g.textAlign='left';g.fillText(o.heure||'07:42',50,543);g.textAlign='right';g.fillText('Lycée · 6 min',990,543);
  if(mode==='volume'){const n=o.vol||3;g.fillStyle='rgba(8,14,22,0.9)';g.beginPath();g.roundRect(150,215,724,265,30);g.fill();g.fillStyle='#fff';g.font='900 60px '+POL;g.textAlign='left';g.fillText('Volume',200,275);
   g.beginPath();g.moveTo(205,385);g.lineTo(240,385);g.lineTo(280,345);g.lineTo(280,455);g.lineTo(240,415);g.lineTo(205,415);g.closePath();g.fill();for(let i=0;i<10;i++){g.fillStyle=i<n?'#4fc3f7':'rgba(255,255,255,0.18)';g.beginPath();g.roundRect(320+i*52,440-(i+1)*14-30,36,(i+1)*14+30,8);g.fill()}
   g.textAlign='right';g.font='900 64px '+POL;g.fillStyle='#4fc3f7';g.fillText(String(n),830,275)}}
 else if(mode==='recalc'){carte(g,t,true,true);const sp=t*6;bandeau(g,'#e07a1f','Recalcul…',"de l'itinéraire",()=>{demiTour(g,112,100,1.1,'#fff')});
  if(o.amp!==undefined)onde(g,o.amp,t,'#ffb454');}
 else if(mode==='voix'){g.fillStyle='#14100c';g.fillRect(0,0,W,H);g.fillStyle='#2a2018';g.fillRect(0,0,W,110);g.fillStyle='#fff1dc';g.font='900 54px '+POL;g.textAlign='left';g.textBaseline='middle';g.fillText('Réglages  ›  Voix',40,58);
  g.fillStyle='#ffb454';g.font='800 44px '+POL;g.fillText('Voix personnalisée : Maman',40,160);
  const n=Math.floor(o.n===undefined?12:o.n);const LG=[0.3,0.22,0.35,0.26,0.4,0.2,0.33,0.28,0.24,0.37,0.3,0.95];
  for(let i=0;i<12;i++){const der=i===11,col=der?0:i%2,row=der?6:Math.floor(i/2),x=40+col*500,y=218+row*54;const on=i<n;g.fillStyle=der&&on?'rgba(255,180,84,0.25)':'rgba(255,255,255,0.06)';g.beginPath();g.roundRect(x,y-22,(der?944:460),44,14);g.fill();
   const L_=(der?880:420)*LG[i];for(let k=0;k*12<L_;k++){const h=8+Math.abs(Math.sin(k*1.7+i*3))*30;g.fillStyle=on?(der?'#ffb454':'#c8b8a0'):'#3a3228';g.fillRect(x+20+k*12,y-h/2,7,h)}}
  // la derniere phrase occupe toute la largeur : decaler les lignes
 }
 else if(mode==='noir'){g.fillStyle='#000';g.fillRect(0,0,W,H)}
 g.restore();GPST.needsUpdate=true}
gps('nav',{t:0});
