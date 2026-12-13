// ===== LE DÉTOUR — moteur : rendu HDR + post-traitement maison (DOF, bloom, ACES, grain, vignette, flash) =====
const q=new URLSearchParams(location.search),L=+q.get('l')||540,H=+q.get('h')||960,KS=L/1080;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.setSize(L,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;R.autoClear=true;
document.body.appendChild(R.domElement);
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(40,L/H,0.02,4000);
const PI=Math.PI,V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),cl01=v=>v<0?0:v>1?1:v,ease=t=>t*t*(3-2*t),eio=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,k)=>a+(b-a)*k,lerpA=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const seg=(t,a,b)=>cl01((t-a)/(b-a));
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// ---- matieres ----
const MATS={};
const mc=(c,r=0.8,m=0)=>{const k=c+'_'+r+'_'+m;return MATS[k]||(MATS[k]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}))};
function rbox(w,h,d,r,seg=3){r=Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4);const g=new THREE.BoxGeometry(w,h,d,seg*2,seg*2,seg*2),p=g.attributes.position,n=g.attributes.normal,v=V3(),c=V3(),hx=w/2-r,hy=h/2-r,hz=d/2-r;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(cl(v.x,-hx,hx),cl(v.y,-hy,hy),cl(v.z,-hz,hz));const dir=v.clone().sub(c);if(dir.lengthSq()>1e-12){dir.normalize();n.setXYZ(i,dir.x,dir.y,dir.z);v.copy(c).add(dir.multiplyScalar(r));p.setXYZ(i,v.x,v.y,v.z)}}g.computeVertexNormals();return g}
const mesh=(g,m,x=0,y=0,z=0,par=S,sh=true)=>{const o=new THREE.Mesh(g,typeof m==='number'||typeof m==='string'?mc(m):m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;par.add(o);return o};
const G=(x=0,y=0,z=0,par=S)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
const SPH=(r,a=24,b=18)=>new THREE.SphereGeometry(r,a,b),CAPS=(r,l,s=10)=>new THREE.CapsuleGeometry(r,l,4,s),CYL=(a,b,h,s=20)=>new THREE.CylinderGeometry(a,b,h,s);
function canv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// ---- instanciation (decor) ----
const LOTS=new Map(),DUM=new THREE.Object3D();
function inst(geo,mat,x,y,z,sx=1,sy=1,sz=1,ry=0,ombre=true,rx=0,rz=0,col=null){if(typeof mat==='number'||typeof mat==='string')mat=mc(mat);const k=geo.uuid+'|'+mat.uuid+(ombre?'o':'');let L=LOTS.get(k);if(!L)LOTS.set(k,L={geo,mat,ombre,m:[],c:[]});DUM.position.set(x,y,z);DUM.rotation.set(rx,ry,rz);DUM.scale.set(sx,sy,sz);DUM.updateMatrix();L.m.push(DUM.matrix.clone());L.c.push(col)}
function vider(par=S){const out=[];for(const L of LOTS.values()){const im=new THREE.InstancedMesh(L.geo,L.mat,L.m.length);L.m.forEach((m,i)=>im.setMatrixAt(i,m));if(L.c.some(c=>c!==null)){const C=new THREE.Color();L.c.forEach((c,i)=>{C.set(c===null?0xffffff:c);im.setColorAt(i,C)})}im.castShadow=L.ombre;im.receiveShadow=true;im.frustumCulled=false;par.add(im);out.push(im)}LOTS.clear();return out}
// ---- objets exclus de la passe de profondeur (verre, halos, brume) ----
const NODEP=[];const nodep=o=>{NODEP.push(o);return o};
const haloTex=canv(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.3,'rgba(255,255,255,0.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
function halo(x,y,z,r,c,op=0.8,par=S){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:c,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(x,y,z);s.scale.set(r,r,1);par.add(s);nodep(s);s.userData.op=op;return s}
// ---- lumieres ----
const hemi=new THREE.HemisphereLight(0xdfe8f5,0x5a5048,0.8);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.02;S.add(sun);S.add(sun.target);
const fill=new THREE.PointLight(0xffffff,0,6,1.6);S.add(fill);
const fill2=new THREE.PointLight(0xffffff,0,6,1.6);S.add(fill2);
// ---- ciel (sphere degrade + soleil) ----
const SKYU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color()},sd:{value:V3(0,0.2,-1).normalize()},sc:{value:new THREE.Color()},ss:{value:1}};
const skyMat=new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vW;void main(){vW=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,hor,bot,sc;uniform vec3 sd;uniform float ss;varying vec3 vW;void main(){float y=vW.y;vec3 c=y>0.?mix(hor,top,pow(clamp(y*1.6,0.,1.),0.7)):mix(hor,bot,clamp(-y*5.,0.,1.));float d=max(dot(normalize(vW),normalize(sd)),0.);c+=sc*(pow(d,900.)*18.*ss+pow(d,40.)*0.55*ss+pow(d,6.)*0.25*ss);gl_FragColor=vec4(c,1.);}'});
const SKY=new THREE.Mesh(SPH(1800,48,24),skyMat);SKY.frustumCulled=false;S.add(SKY);nodep(SKY);
// ---- environnement (reflets) : une carte par ambiance, generee depuis une scene ciel ----
const PMREM=new THREE.PMREMGenerator(R);
function envDe(top,hor,bot,sdir,scol,ss){const sc=new THREE.Scene();const u={top:{value:new THREE.Color(top)},hor:{value:new THREE.Color(hor)},bot:{value:new THREE.Color(bot)},sd:{value:sdir.clone().normalize()},sc:{value:new THREE.Color(scol)},ss:{value:ss}};
 const m=skyMat.clone();m.uniforms=u;sc.add(new THREE.Mesh(SPH(50,32,16),m));return PMREM.fromScene(sc,0.02).texture}
// ================= POST-TRAITEMENT =================
const RT=new THREE.WebGLRenderTarget(L,H,{type:THREE.HalfFloatType,samples:4});
const DRT=new THREE.WebGLRenderTarget(L>>1,H>>1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const FRT=new THREE.WebGLRenderTarget(L,H,{type:THREE.HalfFloatType});
const B1=new THREE.WebGLRenderTarget(L>>2,H>>2,{type:THREE.HalfFloatType}),B2=B1.clone();
const depthMat=new THREE.ShaderMaterial({vertexShader:'varying float vD;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){vec3 transformed=position;vec4 mv=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmv=instanceMatrix*mv;\n#endif\nmv=modelViewMatrix*mv;vD=-mv.z;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying float vD;void main(){gl_FragColor=vec4(vD,0.,0.,1.);}',side:THREE.DoubleSide});
const OC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),QS=new THREE.Scene(),QUAD=new THREE.Mesh(new THREE.PlaneGeometry(2,2));QUAD.frustumCulled=false;QS.add(QUAD);
const VQ='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DOFU={tC:{value:null},tD:{value:null},res:{value:new THREE.Vector2(L,H)},foc:{value:5},ap:{value:0},mx:{value:20*KS}};
const dofMat=new THREE.ShaderMaterial({uniforms:DOFU,vertexShader:VQ,fragmentShader:`uniform sampler2D tC,tD;uniform vec2 res;uniform float foc,ap,mx;varying vec2 vUv;
 float coc(float d){return clamp(abs(d-foc)/max(d,0.01)*ap,0.,mx);}
 void main(){vec3 c0=texture2D(tC,vUv).rgb;float d0=texture2D(tD,vUv).r;float cc=coc(d0);
  if(ap<0.01){gl_FragColor=vec4(c0,1.);return;}
  vec3 acc=c0;float ws=1.;float nearMax=0.;
  for(int i=0;i<40;i++){float r=sqrt((float(i)+0.5)/40.);float a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r*mx;
   vec2 su=vUv+o/res;float ds=texture2D(tD,su).r;float cs=coc(ds);float L_=length(o);
   float w;
   if(ds<d0-0.05) w=clamp(cs-L_+1.,0.,1.); else w=clamp(min(cs,cc)-L_+1.,0.,1.);
   if(ds<d0-0.05&&cs>L_) nearMax=max(nearMax,1.);
   acc+=texture2D(tC,su).rgb*w;ws+=w;}
  gl_FragColor=vec4(acc/ws,1.);}`});
const BRU={tC:{value:null},thr:{value:1.0}};
const briMat=new THREE.ShaderMaterial({uniforms:BRU,vertexShader:VQ,fragmentShader:'uniform sampler2D tC;uniform float thr;varying vec2 vUv;void main(){vec3 c=texture2D(tC,vUv).rgb;float l=max(max(c.r,c.g),c.b);gl_FragColor=vec4(c*clamp((l-thr)/max(l,1e-3),0.,1.),1.);}'});
const BLU={tC:{value:null},dir:{value:new THREE.Vector2()}};
const bluMat=new THREE.ShaderMaterial({uniforms:BLU,vertexShader:VQ,fragmentShader:'uniform sampler2D tC;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(tC,vUv).rgb*0.2270;c+=(texture2D(tC,vUv+dir*1.3846).rgb+texture2D(tC,vUv-dir*1.3846).rgb)*0.3162;c+=(texture2D(tC,vUv+dir*3.2308).rgb+texture2D(tC,vUv-dir*3.2308).rgb)*0.0703;gl_FragColor=vec4(c,1.);}'});
const CPU={tC:{value:null},tB:{value:null},bs:{value:0.25},expo:{value:1},tint:{value:new THREE.Color(1,1,1)},lift:{value:new THREE.Color(0,0,0)},sat:{value:1},vig:{value:0.15},grain:{value:0.02},seed:{value:0},fade:{value:0},flash:{value:0},res:{value:new THREE.Vector2(L,H)},con:{value:1}};
const compMat=new THREE.ShaderMaterial({uniforms:CPU,vertexShader:VQ,fragmentShader:`uniform sampler2D tC,tB;uniform float bs,expo,sat,vig,grain,seed,fade,flash,con;uniform vec3 tint,lift;uniform vec2 res;varying vec2 vUv;
 vec3 aces(vec3 c){c*=0.6;return clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.,1.);}
 vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-0.055,step(0.0031308,c));}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
 void main(){vec3 c=texture2D(tC,vUv).rgb+texture2D(tB,vUv).rgb*bs;c*=expo*1.3*tint;c=aces(c);float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,sat);c=(c-0.5)*con+0.5;c=c+lift*(1.-c);c=srgb(clamp(c,0.,1.));
  vec2 d=vUv-0.5;d.x*=res.x/res.y;c*=1.-vig*smoothstep(0.25,0.95,length(d)*1.25);
  c+=(h(vUv*res)-0.5)*grain;c=mix(c,vec3(1.,0.957,0.871),flash);c*=1.-fade;gl_FragColor=vec4(c,1.);}`});
function passe(mat,cible){QUAD.material=mat;R.setRenderTarget(cible);R.render(QS,OC)}
const POST={foc:5,ap:0,bloom:0.25,thr:1.0,expo:1,tint:[1,1,1],lift:[0,0,0],sat:1,vig:0.15,grain:0.02,fade:0,flash:0,con:1};
function rendreTout(t){
 // 1) profondeur (demi-resolution), sans verre ni halos
 const vis=NODEP.map(o=>o.visible);NODEP.forEach(o=>o.visible=false);const bg=S.background,fg=S.fog;S.overrideMaterial=depthMat;S.background=null;S.fog=null;
 R.setRenderTarget(DRT);R.setClearColor(0xffffff,1);R.clear();R.render(S,cam);S.overrideMaterial=null;S.background=bg;S.fog=fg;NODEP.forEach((o,i)=>o.visible=vis[i]);
 // 2) couleur HDR
 R.setRenderTarget(RT);R.setClearColor(0x000000,1);R.clear();R.render(S,cam);
 // 3) DOF
 DOFU.tC.value=RT.texture;DOFU.tD.value=DRT.texture;DOFU.foc.value=POST.foc;DOFU.ap.value=POST.ap*KS;passe(dofMat,FRT);
 // 4) bloom
 BRU.tC.value=FRT.texture;BRU.thr.value=POST.thr;passe(briMat,B1);
 for(let k=0;k<2;k++){BLU.tC.value=B1.texture;BLU.dir.value.set((1+k*1.5)/(L>>2),0);passe(bluMat,B2);BLU.tC.value=B2.texture;BLU.dir.value.set(0,(1+k*1.5)/(H>>2));passe(bluMat,B1)}
 // 5) composition finale
 Object.assign(CPU.bs,{value:POST.bloom});CPU.tC.value=FRT.texture;CPU.tB.value=B1.texture;CPU.expo.value=POST.expo;CPU.tint.value.setRGB(...POST.tint);CPU.lift.value.setRGB(...POST.lift);CPU.sat.value=POST.sat;CPU.vig.value=POST.vig;CPU.grain.value=POST.grain;CPU.seed.value=(t*30%97)*0.37;CPU.fade.value=POST.fade;CPU.flash.value=POST.flash;CPU.con.value=POST.con;
 passe(compMat,null)}
// ---- miroir plan (retroviseur) : camera virtuelle reflechie (logique Reflector de three) ----
function miroir(w,h,par){const rt=new THREE.WebGLRenderTarget(L,H,{type:THREE.HalfFloatType});const tm=new THREE.Matrix4();
 const mat=new THREE.ShaderMaterial({uniforms:{tD:{value:rt.texture},tm:{value:tm},k:{value:0.82}},vertexShader:'uniform mat4 tm;varying vec4 vU;void main(){vU=tm*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tD;uniform float k;varying vec4 vU;void main(){vec3 c=texture2DProj(tD,vU).rgb*k;gl_FragColor=vec4(c,1.);}'});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);par.add(m);const vc=new THREE.PerspectiveCamera();
 const P=V3(),C=V3(),N=V3(),Vw=V3(),T=V3(),LA=V3(),RM=new THREE.Matrix4(),PL=new THREE.Plane(),CP=new THREE.Vector4(),Q=new THREE.Vector4();
 m.userData.maj=()=>{m.updateMatrixWorld();P.setFromMatrixPosition(m.matrixWorld);C.setFromMatrixPosition(cam.matrixWorld);RM.extractRotation(m.matrixWorld);N.set(0,0,1).applyMatrix4(RM);Vw.subVectors(P,C);if(Vw.dot(N)>0)return;Vw.reflect(N).negate().add(P);
  RM.extractRotation(cam.matrixWorld);LA.set(0,0,-1).applyMatrix4(RM).add(C);T.subVectors(P,LA).reflect(N).negate().add(P);
  vc.position.copy(Vw);vc.up.set(0,1,0).applyMatrix4(RM).reflect(N);vc.lookAt(T);vc.far=cam.far;vc.near=0.02;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  tm.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1);tm.multiply(vc.projectionMatrix);tm.multiply(vc.matrixWorldInverse);tm.multiply(m.matrixWorld);
  PL.setFromNormalAndCoplanarPoint(N,P);PL.applyMatrix4(vc.matrixWorldInverse);CP.set(PL.normal.x,PL.normal.y,PL.normal.z,PL.constant);const pm=vc.projectionMatrix;
  Q.x=(Math.sign(CP.x)+pm.elements[8])/pm.elements[0];Q.y=(Math.sign(CP.y)+pm.elements[9])/pm.elements[5];Q.z=-1;Q.w=(1+pm.elements[10])/pm.elements[14];CP.multiplyScalar(2/CP.dot(Q));pm.elements[2]=CP.x;pm.elements[6]=CP.y;pm.elements[10]=CP.z+1;pm.elements[14]=CP.w;
  m.visible=false;R.setRenderTarget(rt);R.setClearColor(0x000000,1);R.clear();R.render(S,vc);m.visible=true};
 return m}
