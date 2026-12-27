// ---------- merging for speed
function merge(root,skip){
 root.updateMatrixWorld(true);
 const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),gone=[];
 (function walk(o){for(const c of o.children){if(c.userData.keep||(skip&&skip.includes(c)))continue;
  if(c.isMesh){const m=c.material;if(!by.has(m))by.set(m,[]);const g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,c.matrixWorld));by.get(m).push(g);gone.push(c)}
  walk(c)}})(root);
 gone.forEach(c=>{c.geometry.dispose();c.parent&&c.parent.remove(c)});
 for(const[m,list]of by){const out=new T.BufferGeometry();
  for(const[n,s]of[['position',3],['normal',3],['uv',2]]){let len=0;for(const g of list)len+=g.attributes.position.count*s;const a=new Float32Array(len);let at=0;
   for(const g of list){if(g.attributes[n])a.set(g.attributes[n].array,at);at+=g.attributes.position.count*s}out.setAttribute(n,new T.BufferAttribute(a,s))}
  list.forEach(g=>g.dispose());const mesh=new T.Mesh(out,m);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh)}
 return root}
function buildRacer(d){
 const u=makeRider(d);
 for(const[w]of u.anim.wheels){merge(w);w.userData.keep=1}
 u.anim.flags.forEach(f=>f.mesh.userData.keep=1);
 u.anim.moving.forEach(o=>o.userData.keep=1);
 merge(u.bike,[u.man]);merge(u.man);
 const root=new T.Group(),lean=new T.Group(),piv=new T.Group();
 piv.position.copy(u.hip);u.man.position.copy(u.hip).multiplyScalar(-1);piv.add(u.man);lean.add(u.bike,piv);root.add(lean);
 return{root,lean,piv,bike:u.bike,hip:u.hip,anim:u.anim}}
// ---------- textures
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const flat=(tex,o={})=>new T.MeshBasicMaterial({map:tex,...o});
const signCache={};
function sign(text,bg,fg,sub){const k=text+bg+sub;return signCache[k]||(signCache[k]=flat(canvas(512,192,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(10,10,w-20,h-20);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=92;do{g.font='italic 900 '+s+'px Impact,Arial Black,sans-serif';s-=4}while(g.measureText(text).width>w-60&&s>30);g.fillText(text,w/2,sub?h*.42:h/2);
 if(sub){g.font='700 30px Arial,sans-serif';g.fillText(sub,w/2,h*.77)}}),{side:T.DoubleSide}))}
const ADS=[()=>sign('FAVEZY','#ffc21a','#140e00','PRINCE OF THE ROAD'),()=>sign('$NATIVECTO','#08121f','#36e8b0','RIDE THE FUTURE'),()=>sign('FAVEZY','#0b0b10','#ffc21a','GRAND PRIX'),()=>sign('$NATIVECTO','#36e8b0','#04140f','JOIN THE CTO')];
let adN=0;const ad=()=>ADS[adN++%ADS.length]();
function facade(base,lit){return canvas(256,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<2500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.12})`;g.fillRect(rnd(0,w),rnd(0,h),2,3)}
 for(let y=14;y<h-70;y+=44){g.fillStyle='#0004';g.fillRect(0,y+34,w,5);for(let x=12;x<w-20;x+=40){const on=Math.random()<lit;const gr=g.createLinearGradient(x,y,x+28,y+32);gr.addColorStop(0,on?'#ffe7a8':'#9cc4e0');gr.addColorStop(1,on?'#d99b45':'#1d3146');
   g.fillStyle='#20242c';g.fillRect(x-2,y-2,32,36);g.fillStyle=gr;g.fillRect(x,y,28,32);g.fillStyle='#20242c';g.fillRect(x+13,y,2,32)}}
 g.fillStyle='#14161c';g.fillRect(0,h-62,w,62);for(let x=8;x<w;x+=64){g.fillStyle='#ffd89a';g.fillRect(x,h-48,50,48);g.fillStyle='#3a2a18';g.fillRect(x+23,h-48,3,48)}
 g.fillStyle=['#b3202a','#1c6b4e','#24427a'][Math.random()*3|0];g.fillRect(0,h-66,w,12)})}
// ---------- tracks
const TRACKS=[
 {id:'mountain',name:'Mountains',sky:['#2c5f9e','#cfe3f0'],ground:'#5d6b45',road:'#3c3e43',curve:.0011,hill:.0005,far:'#6d7f94',cap:true,sun:'#fff0d8'},
 {id:'snow',name:'Snow',sky:['#5f7f9f','#dfeaf2'],ground:'#e8f0f6',road:'#59626d',curve:.0008,hill:.00035,far:'#8fa3ba',cap:true,sun:'#eaf4ff',snow:true},
 {id:'highway',name:'Highway',sky:['#2a3f77','#ffb46b'],ground:'#57603f',road:'#2f3137',curve:.0004,hill:.00012,far:'#4a4668',sun:'#ffd2a0'},
 {id:'city',name:'Big city',sky:['#101536','#c2607a'],ground:'#4a4b52',road:'#282a30',curve:.00035,hill:0,far:'#2a2446',sun:'#ffc4a8'},
 {id:'woods',name:'Woods',sky:['#3f7a8c','#c8dfb8'],ground:'#33482a',road:'#3a3a38',curve:.0009,hill:.00025,far:'#3f6150',sun:'#f4ffd8'},
 {id:'desert',name:'Desert',sky:['#3478c0','#ffd9a0'],ground:'#d09a5c',road:'#4a4038',curve:.0006,hill:.0002,far:'#b0704a',sun:'#fff0c8'}];
const SEG=48,NSEG=9;
function segment(tr,v){
 const g=new T.Group(),id=tr.id;
 const gm=add(g,new T.PlaneGeometry(90,SEG,30,12),null,V(SEG/2,-.06),[-1.5708,0,1.5708]);gm.material=groundMat;gm.castShadow=false;
 const rm=add(g,new T.PlaneGeometry(SEG,15,24,1),roadMat,V(SEG/2,0),[-1.5708,0,0]);rm.castShadow=false;
 const cyl=(x,y,z,a,b,h,m,s=8)=>add(g,new T.CylinderGeometry(a,b,h,s),m,V(x,y,z));
 const bx=(x,y,z,w,h,d,m)=>add(g,new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/4)),1,Math.max(1,Math.ceil(d/3))),m,V(x,y,z));
 const both=f=>{for(const s of[-1,1])f(s)};
 const pine=(x,z,s,snowy)=>{cyl(x,.6*s,z,.14*s,.2*s,1.2*s,mat('#4a3322'));for(let k=0;k<4;k++){cyl(x,(1.4+k*.75)*s,z,0,(1.45-k*.28)*s,1.4*s,mat(snowy?'#2f4f4a':'#1f4a2c',{flatShading:true}),9);if(snowy)cyl(x,(1.83+k*.75)*s,z,0,(.82-k*.15)*s,.6*s,mat('#f2f8fc'),9)}};
 const rock=(x,z,r,c)=>add(g,new T.DodecahedronGeometry(r,0),mat(c,{flatShading:true,roughness:1}),V(x,r*.5,z),[rnd(0,3),rnd(0,3),0]);
 const billboard=(x,z,y=4.4)=>{for(const dx of[-1.8,1.8])cyl(x,y/2,z+dx*.35,.09,.12,y,metal('#666c76',.5));const p=add(g,new T.PlaneGeometry(6,2.3),ad(),V(x,y+.9,z),[0,-1.5708+(z>0?-.35:.35),0]);p.castShadow=false;bx(x+.12,y+.9,z,.12,2.5,.2,mat('#222'))};
 const lamp=(x,s)=>{cyl(x,3,s*8.4,.07,.11,6,metal('#777d88',.5));bx(x,5.95,s*7.6,.12,.1,1.7,metal('#777d88',.5));bx(x,5.85,s*6.9,.35,.12,.5,glowM('#ffe2a8'))};
 const house=(x,z,w,h,dp,c,roof)=>{bx(x,h/2,z,w,h,dp,mat(c));const r=add(g,new T.CylinderGeometry(0,Math.max(w,dp)*.78,h*.55,4),mat(roof),V(x,h+h*.27,z),[0,.785,0]);const s=Math.sign(z);for(const dx of[-w*.28,w*.28])bx(x+dx,h*.55,z-s*(dp/2+.02),.8,.8,.06,glowM('#ffd27a'));bx(x,.75,z-s*(dp/2+.03),.8,1.5,.06,mat('#3a2416'));const p=add(g,new T.PlaneGeometry(w*.8,.75),ad(),V(x,h-.45,z-s*(dp/2+.08)),[0,s>0?3.1416:0,0])};
 both(s=>{bx(SEG/2,.04,s*7.8,SEG,.12,.6,mat(id=='city'?'#9a9ca2':'#b8b4a8'))});
 if(id=='mountain'){both(s=>{for(let x=1;x<SEG;x+=3){bx(x,.45,8.5,.14,.9,.14,metal('#aab0b8'))}});bx(SEG/2,.8,8.5,SEG,.28,.08,metal('#cfd4dc',.35));
  for(let x=0;x<SEG;x+=4){rock(x+rnd(-1,1),-rnd(11,13),rnd(2.5,5),'#6e655c');rock(x,-rnd(16,22),rnd(5,9),'#7c7268')}
  for(let i=0;i<9;i++)pine(rnd(0,SEG),rnd(11,26),rnd(.8,1.6));billboard(12,11);if(v%2)house(32,14,6,3,5,'#8a5a38','#4a2c22')}
 if(id=='snow'){both(s=>{for(let x=0;x<SEG;x+=3)add(g,new T.SphereGeometry(1,10,8),mat('#f4f9fd'),V(x,0,s*9),null,[2,rnd(.35,.8),1]);for(let i=0;i<10;i++)pine(rnd(0,SEG),s*rnd(11,30),rnd(.8,1.7),true)});
  house(24,v%2?15:-15,7,3.2,5,'#7a4a30','#f2f8fc');billboard(8,v%2?-10.5:10.5);for(let x=4;x<SEG;x+=16)lamp(x,v%2?1:-1)}
 if(id=='highway'){both(s=>{bx(SEG/2,.55,s*8.5,SEG,.9,.45,mat('#b6b8bc'));for(let x=6;x<SEG;x+=24)lamp(x+(s>0?12:0),s);for(let i=0;i<4;i++){const h=rnd(8,22);tower(g,i*12+6,s*rnd(28,42),8,h,8)}});
  billboard(14,11);billboard(38,-11);
  if(v%2==0){for(const z of[-9.8,9.8])bx(30,3,z,1.4,6,1.4,mat('#9a9da3'));bx(30,6.4,0,3,.9,21,mat('#8b8e95'));add(g,new T.PlaneGeometry(8,1.3),ADS[v%4](),V(28.45,6.4,-3.5),[0,-1.5708,0]);add(g,new T.PlaneGeometry(8,1.3),sign('NATIVECTO CITY 2 km','#14603a','#ffffff'),V(28.45,6.4,5),[0,-1.5708,0])}}
 if(id=='city'){both(s=>{bx(SEG/2,.06,s*9.6,SEG,.14,3,mat('#8d8f96'));let x=0;while(x<SEG-4){const w=Math.min(rnd(7,11),SEG-x),h=rnd(9,30);tower(g,x+w/2,s*15,w-.5,h,8);
     const p=add(g,new T.PlaneGeometry(w-1.6,1.5),ad(),V(x+w/2,3.5,s*10.95),[0,s>0?3.1416:0,0]);if(Math.random()<.4)add(g,new T.PlaneGeometry(4,7),sign(Math.random()<.5?'FAVEZY':'$NATIVECTO','#190b2e','#ff57c8'),V(x+.2,h*.55,s*10.6),[0,-1.5708,0]);x+=w}
   for(let x=6;x<SEG;x+=16){lamp(x,s);cyl(x+5,1,s*9.8,.1,.13,2,mat('#4a3322'));add(g,new T.IcosahedronGeometry(1,1),mat('#2f6b3a',{flatShading:true}),V(x+5,2.5,s*9.8))}});
  if(v%3==0){both(s=>cyl(24,3.2,s*8.6,.14,.14,6.4,mat('#22242a')));const p=add(g,new T.PlaneGeometry(17,1.6),ADS[(v/3|0)%4](),V(24,6.3,0),[0,-1.5708,0])}}
 if(id=='woods'){both(s=>{for(let i=0;i<22;i++)pine(rnd(0,SEG),s*rnd(9.5,28),rnd(.9,2));for(let i=0;i<5;i++)rock(rnd(0,SEG),s*rnd(8.8,11),rnd(.3,.7),'#66705c');const l=cyl(rnd(5,40),.3,s*9.4,.3,.3,3,mat('#5d3f27'));l.rotation.z=1.5708});billboard(20,v%2?-9.6:9.6,3.4);if(v%3==0)house(36,v%2?13:-13,6,2.8,5,'#6d4527','#2d3f24')}
 if(id=='desert'){both(s=>{for(let i=0;i<3;i++){const x=rnd(0,SEG),z=s*rnd(10,24),h=rnd(2,4),m=mat('#3f7a44');cyl(x,h/2,z,.28,.32,h,m);for(const d of[-1,1]){const a=cyl(x,h*.55,z+d*.5,.16,.16,1,m);a.rotation.x=1.5708;cyl(x,h*.55+.55,z+d*.95,.14,.16,1.2,m)}}
    for(let i=0;i<6;i++)rock(rnd(0,SEG),s*rnd(9,20),rnd(.3,1.1),'#a8663c');const x=rnd(6,40),h=rnd(5,13);cyl(x,h/2,s*rnd(34,42),rnd(2,5),rnd(6,8),h,mat('#b45f36',{flatShading:true,roughness:1}),7)});
  billboard(16,v%2?-11:11);if(v%3==1){house(34,14,8,3,5,'#d8b184','#8a3b2a')}}
 if(v==4){both(s=>cyl(2,3.4,s*8.3,.18,.18,6.8,metal('#c9ced6')));add(g,new T.PlaneGeometry(16.6,2),sign(id=='city'?'$NATIVECTO BOULEVARD':'FAVEZY x $NATIVECTO','#0b0b10','#ffc21a'),V(2,6.4,0),[0,-1.5708,0])}
 merge(g);g.children.forEach(c=>c.castShadow=false);return g}
function tower(g,x,z,w,h,d){const m=facades[Math.random()*facades.length|0];const s=Math.sign(z);
 const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){const face=i/4|0;if(face!=2&&face!=3)uv.setY(i,uv.getY(i)*Math.max(1,Math.round(h/14)))}
 add(g,geo,m,V(x,h/2,z));add(g,new T.BoxGeometry(w+.3,.4,d+.3),mat('#6a6d76'),V(x,h+.2,z));add(g,new T.BoxGeometry(w*.35,1.2,d*.35),mat('#50535b'),V(x+w*.15,h+.9,z));
 add(g,new T.CylinderGeometry(.04,.04,3,6),metal('#999'),V(x-w*.3,h+1.9,z))}
// ---------- traffic
function makeCar(type,color){const g=new T.Group(),paint=mat(color,{metalness:.65,roughness:.25}),glass=mat('#182838',{metalness:.9,roughness:.08}),tyre=mat('#0d0d0f',{roughness:.9}),rim=metal('#c4c9d1');
 const L={sedan:4.2,suv:4.3,truck:7,bus:8.5}[type],W=type=='truck'||type=='bus'?2.3:1.95;
 const side=(pts,w,m,bev)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))s.lineTo(...p);const geo=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3});geo.translate(0,0,-(w-bev*2)/2);return add(g,geo,m)};
 const h=L/2;
 if(type=='sedan'){side([[-h,.4],[h,.4],[h,.82],[h-.9,.98],[-h+.5,1],[-h,.9]],W,paint,.1);side([[-1.2,1],[.95,1],[.3,1.52],[-.75,1.55]],W-.25,glass,.05);side([[-.8,1.52],[.33,1.5],[.2,1.6],[-.7,1.62]],W-.22,paint,.04)}
 if(type=='suv'){side([[-h,.45],[h,.45],[h,.95],[h-1,1.12],[-h,1.15]],W,paint,.12);side([[-h+.15,1.15],[.95,1.15],[.4,1.85],[-h+.3,1.85]],W-.2,glass,.06);side([[-h+.2,1.83],[.45,1.83],[.3,1.96],[-h+.35,1.96]],W-.16,paint,.05)}
 if(type=='truck'){side([[1.3,.55],[h,.55],[h,1.9],[h-.5,2.6],[1.3,2.6]],W,paint,.1);side([[h-.85,1.75],[h-.02,1.75],[h-.5,2.4],[h-.85,2.4]],W+.04,glass,.03);
  add(g,new T.BoxGeometry(4.6,2.4,W+.1),mat('#e8eaee',{roughness:.5}),V(-1.15,2.05));for(const s of[-1,1])add(g,new T.PlaneGeometry(4.2,1.6),ad(),V(-1.15,2.05,s*(W/2+.06)),[0,s>0?0:3.1416,0]);add(g,new T.BoxGeometry(L,.25,1.2),tyre,V(0,.65))}
 if(type=='bus'){side([[-h,.55],[h,.55],[h,2.2],[h-.4,2.95],[-h,2.95]],W,paint,.14);add(g,new T.BoxGeometry(L-1,.8,W+.05),glass,V(-.2,2.1));for(const s of[-1,1])add(g,new T.PlaneGeometry(5,.95),ad(),V(-.3,1.15,s*(W/2+.05)),[0,s>0?0:3.1416,0]);for(let x=-h+1;x<h-.6;x+=1.1)add(g,new T.BoxGeometry(.09,.82,W+.08),paint,V(x,2.1))}
 for(const x of type=='bus'||type=='truck'?[-h+1.1,-h+2.3,h-1.2]:[-h+.8,h-.8])for(const s of[-1,1]){add(g,new T.CylinderGeometry(.42,.42,.3,22),tyre,V(x,.42,s*(W/2-.1)),[1.5708,0,0]);add(g,new T.CylinderGeometry(.24,.24,.32,14),rim,V(x,.42,s*(W/2-.09)),[1.5708,0,0])}
 for(const s of[-1,1]){add(g,new T.BoxGeometry(.08,.18,.42),glowM('#fff4cc'),V(h+.08,.82,s*(W/2-.4)));add(g,new T.BoxGeometry(.08,.16,.4),glowM('#ff1f2e'),V(-h-.08,.85,s*(W/2-.4)));add(g,new T.BoxGeometry(.18,.14,.24),paint,V(type=='bus'?h-.3:.9,type=='truck'||type=='bus'?1.9:1.15,s*(W/2+.12)))}
 merge(g);g.userData={L,W};return g}
// ---------- shared materials
const facades=['#8c5a48','#b9b2a4','#4f5d72','#6d4d66','#39485c'].map((c,i)=>new T.MeshStandardMaterial({map:facade(c,i>2?.45:.22),roughness:.55,metalness:.25,envMap,emissive:new T.Color(1,1,1),emissiveIntensity:.0}));
facades.forEach(m=>{m.emissiveMap=m.map;m.emissiveIntensity=.22});
let groundMat,roadMat;
const carProtos=[['sedan','#c22a2a'],['sedan','#e8e8ec'],['sedan','#1d4fa0'],['suv','#22262c'],['suv','#d9962a'],['suv','#3f8f6a'],['truck','#1f5fb0'],['truck','#b33a22'],['bus','#ffc21a'],['bus','#1c8c7a']].map(a=>makeCar(...a));
// ---------- audio
let ac,eng,engGain;
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();eng=ac.createOscillator();eng.type='sawtooth';const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;engGain=ac.createGain();engGain.gain.value=0;eng.connect(f);f.connect(engGain);engGain.connect(ac.destination);eng.start()}catch(e){ac=null}}
function beep(f,d=.15,type='square',to){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}
// ---------- riders' powers
const ULT=['blind','blind','shock','cut','boost','behind','jump','cut','boost','hunt','jump','boost','freeze','boost','ghost'];
const PASSIVE=['Rivals target you less','Boost drains slower','Boost slowly recharges','Curves push you less','Get up much faster','Start with 2 shields','Wider pickup reach','Longer attack reach','Near misses give boost','Survive one crash','Rise with a speed burst','Boosters give more','Harder for rivals to hit','Extra speed in a slipstream','Side swipes of cars cannot knock you'];
// ---------- state
const LEN=2600,LANES=[-5.25,-1.75,1.75,5.25];
let sel=0,trk=0,level=1,champ=null,mode='menu',scene,racers=[],cars=[],segs=[],picks=[],me,clock=0,count=0,shake=0,freeze=0,preview,sun,farG,snowPts,msgT=0;
const keys={};
function say(t,c='#fff',d=1.2){const m=$('msg');m.textContent=t;m.style.color=c;msgT=d}
function clear(){if(!scene)return;const keep=new Set();carProtos.forEach(c=>c.traverse(o=>o.geometry&&keep.add(o.geometry)));scene.traverse(o=>{if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose()})}
function baseScene(tr){
 clear();scene=new T.Scene();
 scene.background=canvas(4,256,(x)=>{const gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,tr.sky[0]);gr.addColorStop(.6,tr.sky[1]);x.fillStyle=gr;x.fillRect(0,0,4,256)});
 scene.fog=new T.Fog(col(tr.sky[1]),70,330);
 scene.add(new T.HemisphereLight(0xcfe0ff,0x4a3a2a,.75));
 sun=new T.DirectionalLight(col(tr.sun),1.8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:80});scene.add(sun,sun.target)}
function menuScene(){
 mode='menu';const tr=TRACKS[trk];baseScene(tr);U.uC.value=U.uH.value=0;
 const d=D[sel];preview=buildRacer(d);scene.add(preview.root);
 const floor=add(scene,new T.CircleGeometry(3,48),mat('#1b2030',{metalness:.6,roughness:.3}),V(0,-.01),[-1.5708,0,0]);floor.castShadow=false;
 add(scene,new T.TorusGeometry(2,.03,8,64),glowM(d.c),V(0,.02),[1.5708,0,0]);
 for(let i=0;i<4;i++){const a=i*1.57+.8;add(scene,new T.PlaneGeometry(3,1.15),ADS[i](),V(Math.cos(a)*6,2.4,Math.sin(a)*6),[0,-a-1.5708,0])}
 sun.position.set(3,6,4)}
function panel(){const d=D[sel];$('stats').style.setProperty('--c',d.c);
 $('stats').innerHTML=`<b style="color:${d.c};font-size:18px">${d.name}</b> · ${d.style}`+['Speed','Handling','Stunts','Toughness'].map((n,i)=>`<div class="s"><span>${n}</span><span><i style="width:${d.st[i]}%"></i></span><span>${d.st[i]}</span></div>`).join('')+`<div>Passive: ${PASSIVE[sel]}</div><div>Ultimate: ${d.ul}</div>`;
 [...$('riders').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==sel));[...$('tracks').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==trk));[...$('diff').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==level))}
const btn=(to,text,fn,c)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(c)b.style.setProperty('--c',c);$(to).append(b);return b};
D.forEach((d,i)=>btn('riders',d.name.replace(/'/g,''),()=>{sel=i;panel();menuScene()},d.c));
TRACKS.forEach((t,i)=>btn('tracks',t.name,()=>{trk=i;panel();menuScene()},t.far));
['Rookie','Pro','Legend'].forEach((n,i)=>btn('diff',n,()=>{level=i;panel()}));
function newRacer(i,x,z,human,label){const d=D[i],m=buildRacer(d),sp=d.st[0],r={i,d,m,human,x,z,vz:0,v:0,top:35+sp*.11,hand:6+d.st[1]*.055,reach:3+d.st[2]*.008,rec:2.3-d.st[3]*.01,
  nitro:35,sh:i==5?2:1,shT:0,fall:0,fallMax:1,inv:2,atk:0,swing:0,wind:0,target:null,ult:20,ultT:0,kind:null,slow:0,lane:z,think:0,life:i==9?1:0,burst:0,done:0,dir:1,anim:0,label:label||d.name,slot:0,mine:true,age:0,tx:x,tv:0};
 r.bubble=add(m.root,new T.IcosahedronGeometry(1.5,2),new T.MeshBasicMaterial({color:col('#38c8ff'),transparent:true,opacity:.28,wireframe:true}),V(0,1.1));r.bubble.castShadow=false;r.bubble.visible=false;
 r.ring=add(m.root,new T.TorusGeometry(1.4,.07,8,40),new T.MeshBasicMaterial({color:col(d.c),transparent:true}),V(0,.12),[1.5708,0,0]);r.ring.castShadow=false;r.ring.visible=false;
 if(human){const a=add(m.root,new T.ConeGeometry(.22,.45,4),glowM('#ffc21a'),V(0,2.9),[3.1416,0,0]);a.castShadow=false}
 else{const tag=add(m.root,new T.PlaneGeometry(1.7,.42),flat(canvas(256,64,(g)=>{g.fillStyle='#000a';g.fillRect(0,0,256,64);g.fillStyle=d.c;g.font='700 30px Arial';g.textAlign='center';g.fillText(label||d.name.replace(/'/g,''),128,43)}),{transparent:true}),V(0,2.85),[0,-1.5708,0]);tag.castShadow=false}
 scene.add(m.root);return r}
function startRace(info){
 audio();mode='race';net=info?net:null;if(info){trk=info.track;sel=info.slots[info.you].char}const tr=TRACKS[trk];baseScene(tr);
 const rand=seeded(info?info.seed:Math.random()*1e9|0),lv=info?1:level;
 $('menu').hidden=true;$('over').hidden=true;$('hud').hidden=false;
 const tex=(c,draw)=>{const t=canvas(512,512,draw);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
 const rt=tex(0,(g,w,h)=>{g.fillStyle=tr.road;g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*.12})`;g.fillRect(rnd(0,w),rnd(0,h),2,2)}
   const line=(z,c,dash)=>{g.fillStyle=c;const y=(z+7.5)/15*h;if(dash)for(let x=0;x<w;x+=128)g.fillRect(x,y-3,70,6);else g.fillRect(0,y-3,w,6)};
   line(-7.1,'#eee');line(7.1,'#eee');line(-.18,'#ffc21a');line(.18,'#ffc21a');line(-3.5,'#eee',1);line(3.5,'#eee',1);
   if(tr.snow){g.fillStyle='#fff5';for(let i=0;i<500;i++)g.fillRect(rnd(0,w),rnd(0,h),rnd(4,30),2)}});
 rt.repeat.set(3,1);
 const gt=noise(tr.ground,9000,.22,512);gt.repeat.set(6,10);
 groundMat=new T.MeshStandardMaterial({map:gt,roughness:1});roadMat=new T.MeshStandardMaterial({map:rt,roughness:tr.id=='city'?.35:.8,metalness:tr.id=='city'?.3:0,envMap,envMapIntensity:.4});
 adN=trk;const protos=[];for(let v=0;v<6;v++)protos.push(segment(tr,v));
 segs=[];for(let i=0;i<NSEG;i++){const s=protos[i%6].clone();s.position.x=(i-1)*SEG;s.userData.n=i-1;scene.add(s);segs.push(s)}
 farG=new T.Group();for(let i=0;i<22;i++){const z=-260+i*25+rnd(-8,8),h=tr.cap?rnd(45,95):rnd(14,45),x=rnd(270,330),m=new T.MeshBasicMaterial({color:col(tr.far),fog:false});
   if(tr.id=='city'||tr.id=='highway')add(farG,new T.BoxGeometry(12,h*1.3,16),m,V(x,h*.5,z));else{add(farG,new T.ConeGeometry(h*.8,h,tr.id=='desert'?4:7,1),m,V(x,h/2-6,z));if(tr.cap)add(farG,new T.ConeGeometry(h*.25,h*.31,7,1),new T.MeshBasicMaterial({color:col('#f4f8ff'),fog:false}),V(x-.5,h*.85-6,z))}}
 scene.add(farG);
 snowPts=null;if(tr.snow||tr.id=='desert'||tr.id=='woods'){const n=700,p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([rnd(-15,45),rnd(0,14),rnd(-18,18)],i*3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));snowPts=new T.Points(g,new T.PointsMaterial({color:col(tr.snow?'#ffffff':tr.id=='woods'?'#d8ff9a':'#f0c890'),size:tr.snow?.14:.07,transparent:true,opacity:.8}));snowPts.frustumCulled=false;scene.add(snowPts)}
 const GRID=[[6,-1.75],[6,5.25],[3,-5.25],[-4,-1.75],[-4,5.25],[0,1.75]];
 if(info){racers=info.slots.map(s=>{const r=newRacer(s.char,GRID[s.slot][0],GRID[s.slot][1],s.slot==info.you,s.name);r.slot=s.slot;r.human=!s.bot;r.mine=s.slot==info.you||(s.bot&&info.host==info.you);return r});me=racers[info.you];net.host=info.host;net.me=info.you}
 else{const others=D.map((_,i)=>i).filter(i=>i!=sel).sort(()=>Math.random()-.5).slice(0,5);
  me=newRacer(sel,0,1.75,true);me.slot=0;me.mine=true;racers=[me];
  GRID.slice(0,5).forEach((p,k)=>{const r=newRacer(champ?champ.ids[k]:others[k],p[0],p[1]);r.slot=k+1;r.mine=true;racers.push(r)})}
 // online traffic comes from the shared seed so everyone sees the same cars
 plan=[];if(info)for(const dir of[1,-1]){let x=dir>0?70:150;const end=dir>0?LEN+200:LEN+14*190;while(x<end){plan.push({x0:x,dir,z:LANES[(dir>0?2:0)+(rand()*2|0)],p:rand()*carProtos.length|0,car:null,gone:false});x+=44+rand()*50}}
 cars=[];picks=[];
 const boltM=glowM('#ffc21a'),shieldM=glowM('#38c8ff');
 for(let x=90,k=0;x<LEN-60;x+=34,k++){const type=k%3==2?'shield':'boost',z=LANES[rand()*4|0];const g=new T.Group();
   if(type=='boost'){const s=new T.Shape();[[.1,.7],[-.4,-.05],[-.05,-.05],[-.15,-.7],[.4,.1],[.05,.1]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const m=add(g,new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false}),boltM);m.rotation.y=1.5708}
   else{add(g,new T.OctahedronGeometry(.45),shieldM);add(g,new T.TorusGeometry(.7,.06,8,28),shieldM,null,[0,1.5708,0])}
   g.position.set(x,1,z);scene.add(g);picks.push({g,x,z,type,off:0})}
 clock=0;count=3.9;freeze=0;shake=0;goAt=performance.now()+3900;sendT=0;say(tr.name+(champ?' · round '+(champ.round+1)+' of 6':''),'#ffc21a',3)}
// ---------- combat and falls
function knock(r,by){
 if(r.fall>0||r.inv>0||r.done||r.kind=='ghost'||r.kind=='jump'||r.kind=='cut')return false;
 if(net&&!r.mine&&by!=='car'){tx({t:'hit',to:r.slot,from:by.slot});return true}
 if(r.shT>0){if(r===me){say('Shield blocked it!','#38c8ff');beep(880,.2,'sine')}else if(by===me)say(r.label+' blocked you','#38c8ff');r.shT=Math.min(r.shT,.4);r.inv=.6;return false}
 if(r.life&&by=='car'){r.life=0;r.inv=2;if(r===me)say('Undying! Crash survived','#c46bff');return false}
 r.fall=r.fallMax=r.rec*(r.i==4?.6:1)+.5;r.v*=.3;r.vz=0;r.side=r.z>0?1:-1;r.wind=0;r.ultT=0;r.kind=null;
 if(r===me){shake=.6;say(by=='car'?'Crash! Get back on':by.label+' knocked you off!','#ff4057',1.6);beep(160,.4,'sawtooth',40);navigator.vibrate&&navigator.vibrate(150)}
 else if(by===me){say('You knocked off '+r.label+'!','#36e8b0');me.ult=Math.min(100,me.ult+18);me.nitro=Math.min(100,me.nitro+20);beep(300,.2,'square',90)}
 if(net&&r.mine&&by!=='car'){tx({t:'fell',slot:r.slot,by:by.slot});if(r.human===false&&by===me)tx({t:'s',r:[pack(r)]})}
 return true}
const near=(a,b,dx,dz)=>Math.abs(a.x-b.x)<dx&&Math.abs(a.z-b.z)<dz;
function attack(r){
 if(r.atk>0||r.fall>0||count>0||r.done)return;r.atk=2.4-r.d.st[2]*.008;r.swing=.35;
 const reach=r.reach*(r.i==7?1.35:1);let any=false;
 for(const o of racers)if(o!==r&&near(r,o,reach*(o.i==12?.75:1),3.2*(o.i==12?.8:1))){r.side2=Math.sign(o.z-r.z)||1;any=knock(o,r)||any}
 if(r===me&&!any)beep(500,.1,'triangle',200)}
function shield(r){if(r.sh>0&&r.shT<=0&&r.fall<=0&&!r.done&&count<=0){r.sh--;r.shT=4;if(r===me)beep(600,.3,'sine',1200)}}
function ultimate(r){
 if(r.ult<100||r.fall>0||r.done||count>0)return;r.ult=0;const k=ULT[r.i],ahead=racers.filter(o=>o!==r&&o.x>r.x-4).sort((a,b)=>a.x-b.x);
 if(r===me){say(r.d.ul.split(':')[0]+'!',r.d.c,1.8);shake=.3;beep(200,.7,'sawtooth',900)}else if(Math.abs(r.x-me.x)<90)say(r.label+': '+r.d.ul.split(':')[0],r.d.c);
 r.ring.visible=true;r.ringT=.8;
 if(k=='blind')racers.forEach(o=>{if(o!==r&&o.x>r.x-30)slowDown(o,3.5)});
 if(k=='shock')racers.forEach(o=>{if(o!==r&&Math.abs(o.x-r.x)<28)knock(o,r)});
 if(k=='behind')racers.forEach(o=>{if(o!==r&&o.x<r.x&&r.x-o.x<80)knock(o,r)});
 if(k=='hunt')ahead.slice(0,3).forEach(o=>knock(o,r));
 if(k=='freeze'){if(!net)freeze=3;racers.forEach(o=>{if(o!==r)slowDown(o,3)})}
 if(['boost','cut','jump','ghost'].includes(k)){r.kind=k;r.ultT=k=='jump'?2.4:3.5}}
// ---------- simulation
function drive(r,dt){
 let steer=0,boost=false,brake=false;
 if(r===me){steer=((keys.R||keys.ArrowRight||keys.KeyD)?1:0)-((keys.L||keys.ArrowLeft||keys.KeyA)?1:0);boost=keys.B||keys.ArrowUp||keys.KeyW;brake=keys.ArrowDown||keys.KeyS}
 else{ r.think-=dt;
  if(r.think<=0){r.think=[.45,.25,.13][level];
   const blocked=z=>cars.some(c=>c.g.position.x-r.x>-3&&c.g.position.x-r.x<(c.dir<0?55:28)&&Math.abs(c.z-z)<1.9);
   const want=picks.find(p=>p.off<=0&&p.x>r.x+6&&p.x<r.x+45&&!blocked(p.z));
   const prey=racers.find(o=>o!==r&&o.fall<=0&&near(r,o,9,5.5));
   if(blocked(r.lane)){r.lane=LANES.filter(z=>!blocked(z)).sort((a,b)=>Math.abs(a-r.z)-Math.abs(b-r.z))[0]??r.lane}
   else if(want&&Math.random()<.6)r.lane=want.z;
   else if(prey&&r.atk<=0&&Math.random()<.2+level*.2&&!blocked(prey.z))r.lane=prey.z+(r.z>prey.z?1.6:-1.6);
   else if(Math.random()<.04)r.lane=LANES[Math.random()*4|0]}
  steer=Math.max(-1,Math.min(1,(r.lane-r.z)*.9));
  boost=r.nitro>25||r.boosting&&r.nitro>0;r.boosting=boost&&Math.random()>.004;
  // attacks are signalled first so a shield can answer them
  if(r.wind>0){r.wind-=dt;if(r.wind<=0)attack(r)}
  else if(r.atk<=0&&r.fall<=0){const t=racers.find(o=>o!==r&&o.fall<=0&&o.inv<=0&&near(r,o,r.reach,2.9));
    let odds=[.35,.8,1.4][level];if(t===me&&(me.i==0||me.i==12))odds*=.55;
    if(t&&Math.random()<odds*dt){r.wind=[.9,.65,.5][level];if(t===me)say('⚠ '+r.label+' is attacking! Shield!','#ff9a2a',.7)}}
  if(r.shT<=0&&racers.some(o=>o!==r&&o.wind>0&&near(r,o,4,3.5))&&Math.random()<[.3,1.2,2.4][level]*dt)shield(r);
  if(r.ult>=100&&Math.random()<dt*.6)ultimate(r)}
 if(r.done){boost=false}
 for(const k of['inv','atk','swing','shT','slow'])r[k]=Math.max(0,r[k]-dt);
 r.ult=Math.min(100,r.ult+dt*(3.5+r.d.st[2]*.025));
 if(r.ultT>0){r.ultT-=dt;if(r.ultT<=0){r.kind=null;r.inv=Math.max(r.inv,.8)}}
 if(r.i==2)r.nitro=Math.min(100,r.nitro+dt*4);
 if(r.fall>0){r.fall-=dt;if(r.fall<=0){r.fall=0;r.inv=2.2;if(r.i==10){r.burst=2;}if(r===me)say('Back in the race!','#36e8b0')}}
 boost=boost&&r.nitro>0&&r.fall<=0;if(boost)r.nitro=Math.max(0,r.nitro-dt*(r.i==1?18:27));
 r.burst=Math.max(0,r.burst-dt);
 let tv=r.top;
 if(r!==me){const gap=me.x-r.x;tv*=[.9,.985,1.035][net?1:level];tv+=Math.max(-[6,4,2][level],Math.min([5,8,11][level],gap*.06))}
 if(boost)tv+=14;if(r.kind)tv+=r.i==13?24:18;if(r.burst>0)tv+=10;
 if(r.i==13&&racers.some(o=>o!==r&&o.x-r.x>2&&o.x-r.x<16&&Math.abs(o.z-r.z)<2))tv+=5;
 if(r.slow>0)tv*=.62;if(brake)tv*=.55;if(r.done)tv=18;
 if(r.fall>0)tv=0;
 if(count>0){tv=0;r.v=0}
 r.v+=(tv-r.v)*Math.min(1,dt*(r.fall>0?3.5:tv>r.v?(boost||r.kind?2.2:.9):1.8));
 const tr=TRACKS[trk];
 if(r.fall<=0){const goal=steer*r.hand;r.vz+=(goal-r.vz)*Math.min(1,dt*(tr.snow&&r.i!=5?4.5:11));r.z+=r.vz*dt;
   const bend=U.uC.value/(tr.curve||1);if(!r.done)r.z-=bend*tr.curve*r.v*(r.i==3?20:40)*r.v*dt*.04}
 if(Math.abs(r.z)>7){r.z=7*Math.sign(r.z);r.vz=0;r.v*=1-dt*.8}
 if(count<=0)r.x+=r.v*dt;
 if(!r.done&&r.x>=LEN){r.done=clock;if(r===me)finish()}}
function spawnCar(){const dir=Math.random()<.5?1:-1,x=me.x+(cars.length<6&&clock<1?rnd(50,220):rnd(190,260));
 if(cars.some(c=>Math.abs(c.g.position.x-x)<[34,26,21][level]))return;
 const p=carProtos[Math.random()*carProtos.length|0],g=p.clone();g.userData=p.userData;const z=dir>0?LANES[2+(Math.random()*2|0)]:LANES[Math.random()*2|0];
 g.position.set(x,0,z);g.rotation.y=dir>0?0:3.1416;scene.add(g);cars.push({g,z,dir,L:g.userData.L,W:g.userData.W,v:dir*(dir>0?17:14),missed:new Set()})}
function step(dt){
 if(count>0){const a=Math.ceil(count-1);count-=dt;const b=Math.ceil(count-1);$('count').textContent=count>.9?b:count>0?'GO':'';if(a!=b)beep(b>0?440:880,.2)}
 else{clock=net?(performance.now()-goAt)/1000:clock+dt;if(clock>1)$('count').textContent=''}
 freeze=Math.max(0,freeze-dt);
 if(net)for(const e of plan){const x=e.x0+e.dir*(e.dir>0?17:14)*Math.max(0,clock),show=!e.gone&&x-me.x>-60&&x-me.x<280;
   if(show&&!e.car){const p=carProtos[e.p],g=p.clone();g.userData=p.userData;g.rotation.y=e.dir>0?0:3.1416;scene.add(g);e.car={g,z:e.z,dir:e.dir,L:g.userData.L,W:g.userData.W,v:0,missed:new Set(),e};g.position.set(x,0,e.z);cars.push(e.car)}
   if(e.car){e.car.g.position.x=x;if(!show){scene.remove(e.car.g);cars.splice(cars.indexOf(e.car),1);e.car=null}}}
 else{if(cars.length<12)spawnCar();
  if(count<=0&&freeze<=0)for(const c of cars)c.g.position.x+=c.v*dt;
  for(let i=cars.length-1;i>=0;i--){const c=cars[i],dx=c.g.position.x-me.x;if(dx<-60||dx>330){scene.remove(c.g);cars.splice(i,1)}}}
 for(const r of racers){if(!r.mine){follow(r,dt);continue}drive(r,dt);
  for(const c of cars){const dx=c.g.position.x-r.x,dz=Math.abs(c.z-r.z);
   if(Math.abs(dx)<c.L/2+.8&&dz<c.W/2+.35){
     if(r.i==14&&dz>c.W/2-.05){r.z+=Math.sign(r.z-c.z)*dt*5;continue}
     if(r.kind=='cut'){if(c.e)c.e.gone=true;else c.g.position.x+=400;continue}
     if(r.fall<=0&&r.inv<=0&&!r.kind){const hit=knock(r,'car');if(!hit&&r.inv<=0)r.inv=1}}
   else if(r===me&&Math.abs(dx)<2&&dz<c.W/2+1.3&&!c.missed.has(r)&&r.fall<=0){c.missed.add(r);r.nitro=Math.min(100,r.nitro+(r.i==8?22:11));r.ult=Math.min(100,r.ult+4);say('Near miss +boost','#ffc21a',.6)}}
  for(const p of picks){if(p.off>0)continue;if(Math.abs(p.x-r.x)<1.6+r.v*dt&&Math.abs(p.z-r.z)<(r.i==6?2.4:1.3)&&r.fall<=0){
    if(p.type=='boost')r.nitro=Math.min(100,r.nitro+(r.i==11?60:40));else r.sh=Math.min(3,r.sh+1);
    p.off=3;if(r===me){beep(p.type=='boost'?700:520,.18,'sine',1400);say(p.type=='boost'?'Booster eaten':'Shield collected',p.type=='boost'?'#ffc21a':'#38c8ff',.7)}}}}
 for(const p of picks){p.off=Math.max(0,p.off-dt);p.g.visible=p.off<=0&&Math.abs(p.x-me.x)<200}
 // riders do not overlap
 for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++){const a=racers[i],b=racers[j];if(a.fall<=0&&b.fall<=0&&near(a,b,1.7,.9)){const s=Math.sign(a.z-b.z)||1;if(a.mine)a.z+=s*dt*3;if(b.mine)b.z-=s*dt*3}}
 if(net){sendT-=dt;if(sendT<=0){sendT=.1;tx({t:'s',r:racers.filter(r=>r.mine).map(pack)})}}}
// ---------- drawing
function animate(r,dt){const m=r.m,u=m.anim;
 m.root.position.set(r.x,0,r.z);m.root.visible=Math.abs(r.x-me.x)<220&&r.x-me.x>-9;
 r.anim+=r.v*dt;for(const[w,rad]of u.wheels)w.rotation.z=-r.anim/rad;u.pose(r.anim*.45);
 const t=r.anim*.2;
 for(const f of u.flags){const a=f.geo.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const s=-b[i*3]/f.len,w=Math.sin(t*4-s*7+b[i*3+1]*5)*.1*s;if(f.side)a.setXYZ(i,b[i*3],b[i*3+1]+w,w*.6);else a.setXYZ(i,b[i*3],b[i*3+1]*(1+s*.35),w-s*s*.18)}a.needsUpdate=true}
 m.piv.position.copy(m.hip);m.piv.rotation.set(0,0,0);m.bike.position.set(0,0,0);m.bike.rotation.set(0,0,0);
 m.lean.rotation.x=r.vz*.045;m.lean.position.y=0;
 if(r.fall>0){const k=1-r.fall/r.fallMax,s=r.side||1;m.lean.rotation.x=0;
  // thrown off, tumble, lie, get up
  const fly=Math.min(1,k/.35),up=Math.max(0,(k-.72)/.28),down=1-up;
  m.bike.rotation.x=s*1.35*Math.min(1,k/.15)*down;
  m.piv.position.set(m.hip.x+(1.6*fly)*down,m.hip.y+(Math.sin(fly*3.1416)*1.3-(m.hip.y-.28)*fly)*down,-s*1.1*fly*down);
  m.piv.rotation.z=-(fly*7.85)*down;m.piv.rotation.x=s*.3*fly*down}
 else{if(r.swing>0){const k=Math.sin((r.swing/.35)*3.1416);m.piv.rotation.x=(r.side2||1)*.75*k;m.piv.position.z=(r.side2||1)*.3*k}
  else if(r.wind>0){m.piv.rotation.x=Math.sin(r.wind*40)*.12}
  if(r.kind=='jump')m.lean.position.y=Math.sin(Math.max(0,r.ultT)/2.4*3.1416)*4.5}
 r.bubble.visible=r.shT>0;r.bubble.rotation.y+=dt*3;
 r.ringT=Math.max(0,(r.ringT||0)-dt);const sw=r.swing>0?1-r.swing/.35:0;r.ring.visible=r.ringT>0||r.swing>0||r.wind>0||!!r.kind;
 r.ring.scale.setScalar(r.ringT>0?1+(1-r.ringT/.8)*9:r.swing>0?1+sw*1.6:1);r.ring.material.opacity=r.kind=='ghost'?.4:r.ringT>0?r.ringT:.9;
 if(r.kind=='ghost')m.lean.visible=Math.sin(clock*30)>-.3;else m.lean.visible=r.inv<=0||r.fall>0||Math.sin(clock*25)>-.6}
const ORD=['st','nd','rd','th','th','th'];
const standing=()=>[...racers].sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.x-a.x);
let hudT=0;
function hud(dt){msgT-=dt;if(msgT<=0)$('msg').textContent='';
 hudT-=dt;if(hudT>0)return;hudT=.1;
 const p=standing().indexOf(me);
 $('pos').innerHTML=`${p+1}<small>${ORD[p]} / 6</small>`;
 $('info').innerHTML=`${Math.round(me.v*3.6)} km/h<br>${Math.max(0,Math.round(LEN-me.x))} m · ${clock.toFixed(1)} s`;
 $('prog').innerHTML=racers.map(r=>`<i style="left:${Math.min(100,r.x/LEN*100)}%;background:${r.d.c};${r.human?'border-color:#fff;z-index:1':''}"></i>`).join('');
 $('meter').firstElementChild.style.width=me.nitro+'%';
 $('S').textContent='Shield '+me.sh;$('U').textContent=me.ult>=100?'ULT!':'Ult '+(me.ult|0)+'%';$('U').className=me.ult>=100?'ready':'';
 $('A').style.opacity=me.atk>0?.45:1;$('A').style.boxShadow=racers.some(o=>o!==me&&o.fall<=0&&near(me,o,me.reach,3.2))?'0 0 0 6px #ff405766':''}
function finish(){
 mode='done';const tr=TRACKS[trk];
 // rivals still riding are timed by the distance they have left
 const res=racers.map(r=>({r,t:r.done||clock+(LEN-r.x)/Math.max(30,r.top)+(r.fall||0)})).sort((a,b)=>a.t-b.t);
 const place=res.findIndex(o=>o.r===me)+1;
 let best='';try{const k='best-'+tr.id,o=+localStorage.getItem(k)||0;if(!o||me.done<o){localStorage.setItem(k,me.done);best='New best time!'}else best='Your best: '+o.toFixed(1)+' s'}catch(e){}
 let table=res.map((o,i)=>`<div class="res" style="color:${o.r===me?'#ffc21a':'#fff'}"><span>${i+1}</span><span>${o.r===me?'You':o.r.label}</span><span>${o.t.toFixed(1)} s</span></div>`).join('');
 let title=place==1?'You win!':place+ORD[place-1]+' place',next='Race again';
 if(champ){res.forEach((o,i)=>champ.pts[o.r.i]=(champ.pts[o.r.i]||0)+[10,7,5,3,2,1][i]);champ.round++;
  const tab=Object.entries(champ.pts).sort((a,b)=>b[1]-a[1]);
  table+=`<div style="margin-top:10px"><b>Championship points</b></div>`+tab.map(([i,p],n)=>`<div class="res"><span>${n+1}</span><span>${D[i].name}</span><span>${p}</span></div>`).join('');
  if(champ.round==6){title=+tab[0][0]==sel?'Champion!':D[tab[0][0]].name+' takes the title';next='Back to menu'}else next='Next: '+TRACKS[champ.round].name}
 $('over').innerHTML=`<h1>${title}</h1><div>${tr.name} · ${best}</div><div class="card">${table}</div>`;
 if(net)next='Race online again';
 btn('over',next,()=>{if(net){const f=net.friends;leave();return goOnline(f)}if(champ){if(champ.round==6)return menu();trk=champ.round}startRace()}).className='go';
 btn('over','Change rider or track',menu);
 setTimeout(()=>{if(mode=='done'){$('over').hidden=false;$('hud').hidden=true}},1400)}
function menu(){champ=null;leave();$('over').hidden=true;$('hud').hidden=true;$('menu').hidden=false;panel();menuScene()}
$('start').onclick=()=>{champ=null;landscape();startRace()};
$('champ').onclick=()=>{landscape();champ={round:0,pts:{},ids:D.map((_,i)=>i).filter(i=>i!=sel).sort(()=>Math.random()-.5).slice(0,5)};trk=0;startRace()};
function pause(){if(mode!='race')return;if(!net)mode='pause';for(const k in keys)keys[k]=false;$('over').innerHTML='<h1>Paused</h1>';$('over').hidden=false;
 btn('over','Resume',()=>{$('over').hidden=true;mode='race';audio()}).className='go';btn('over','Quit to menu',menu)}
$('P').onclick=pause;document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(net)menu();else pause()});
for(const id of['L','R','B']){const b=$(id),set=v=>e=>{e.preventDefault();keys[id]=v};b.addEventListener('pointerdown',set(true));for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,set(false))}
for(const[id,f]of[['A',attack],['S',shield],['U',ultimate]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();if(mode=='race')f(me)});
app.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(mode!='race')return;keys[e.code]=true;if(/Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;if(e.code=='Space'||e.code=='KeyJ')attack(me);if(e.code=='KeyK')shield(me);if(e.code=='KeyL')ultimate(me);if(e.code=='KeyP'||e.code=='Escape')pause()});
addEventListener('keyup',e=>keys[e.code]=false);
// landscape always: an upright phone gets the whole game turned on its side
function size(){const vw=innerWidth,vh=innerHeight,rot=vh>vw;
 app.classList.toggle('rot',rot);app.style.width=rot?vh+'px':'';app.style.height=rot?vw+'px':'';app.style.left=rot?vw+'px':'';
 const w=rot?vh:vw,h=rot?vw:vh;app.classList.toggle('wide',w>=560);ren.setSize(w,h);cam.aspect=w/h;cam.fov=58;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
let last=0,spin=.6,time=0;
// speed meter: add ?fps=1 to the link
const meter=(()=>{try{if(!/[?&]fps=1/.test(location.search))return null}catch(e){return null}
 const el=document.createElement('div');el.style.cssText='position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:9;background:#000c;color:#0f0;padding:4px 10px;border-radius:6px;font:700 13px monospace;pointer-events:none;white-space:nowrap';app.append(el);
 let prev=0,n=0,sum=0,worst=0;return t=>{const d=prev?t-prev:0;prev=t;if(!d||d>1000)return;n++;sum+=d;worst=Math.max(worst,d);
  if(sum>=1000){el.textContent=`${mode} · ${Math.round(n*1000/sum)} fps · slowest ${Math.round(1000/worst)} · ${ren.info.render.calls} draws · ${Math.round(ren.info.render.triangles/1000)}k tris`;n=sum=worst=0}}})();
function loop(t){requestAnimationFrame(loop);if(meter)meter(t);const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(engGain)engGain.gain.value=mode=='race'?.035:0;
 if(mode=='menu'){{const side=app.classList.contains('wide');cam.setViewOffset(1000*cam.aspect,1000,side?270*cam.aspect:0,side?0:230,1000*cam.aspect,1000)}spin+=dt*.35;time+=dt;U.uX.value=1e6;preview.anim.pose(time*2);for(const[w,r]of preview.anim.wheels)w.rotation.z-=dt*2/r;
  const tall=cam.aspect<1,d=tall?6.2:6;cam.position.set(Math.sin(spin)*d,2.1,Math.cos(spin)*d);cam.lookAt(0,tall?-.35:.2,0);ren.render(scene,cam);return}
 if(mode=='pause'){ren.render(scene,cam);return}
 cam.clearViewOffset();
 const tr=TRACKS[trk];
 // road bends and climbs ahead of you
 const c=tr.curve*(Math.sin(me.x/170)+Math.sin(me.x/73)*.35),h=tr.hill*Math.sin(me.x/125+1);
 U.uC.value=c;U.uH.value=h;U.uX.value=me.x;
 step(dt);
 if(eng)eng.frequency.value=55+me.v*3.2+(me.v%14)*4;
 for(const r of racers)animate(r,dt);
 for(const s of segs)if((s.userData.n+1)*SEG<me.x-14){s.userData.n+=NSEG;s.position.x=s.userData.n*SEG}
 farG.position.x=me.x;
 if(snowPts){const p=snowPts.geometry.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i)-dt*(tr.snow?2.5:.2);if(y<0)y=14;x-=dt*(tr.snow?1:4);if(x<-15)x+=60;p.setXY(i,x,y)}p.needsUpdate=true;snowPts.position.x=me.x}
 sun.position.set(me.x-8,18,me.z+9);sun.target.position.set(me.x+6,0,me.z);
 shake=Math.max(0,shake-dt);const sk=shake*.35;
 const tall=cam.aspect<1,back=(tall?6.4:6)+(me.kind||me.v>me.top+6?.9:0);
 cam.position.set(me.x-back,(tall?3.6:3)+(me.m.lean.position.y*.6)+rnd(-sk,sk),me.z*.82+rnd(-sk,sk));
 cam.lookAt(me.x+9,1,me.z*.9);cam.rotation.z+=c*18;
 hud(dt);ren.render(scene,cam)}

// ---------- online
const SERVER='';  // leave empty when the game is served by the game server itself
let net=null,plan=[],goAt=0,sendT=0;
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const tx=m=>{if(net&&net.ws&&net.ws.readyState===1)net.ws.send(JSON.stringify(m))};
const n2=v=>Math.round(v*100)/100;
const pack=r=>[r.slot,n2(r.x),n2(r.z),n2(r.v),n2(r.vz),n2(r.fall),n2(r.fallMax),n2(r.shT),r.kind,n2(r.swing),n2(r.wind),n2(r.done),r.side||1,n2(r.ultT),r.side2||1];
function slowDown(o,d){o.slow=d;if(net&&!o.mine)tx({t:'slow',to:o.slot,d})}
function follow(r,dt){r.age+=dt;r.swing=Math.max(0,r.swing-dt);r.shT=Math.max(0,r.shT-dt);r.fall=Math.max(0,r.fall-dt);
 const goal=r.tx+r.tv*Math.min(r.age,.5);r.x+=r.v*dt;const err=goal-r.x;r.x+=Math.abs(err)>25?err:err*Math.min(1,dt*6);
 if(r.tz!==undefined)r.z+=(r.tz-r.z)*Math.min(1,dt*10);
 if(r.wind>0&&near(r,me,4,3.5))say('⚠ '+r.label+' is attacking! Shield!','#ff9a2a',.4)}
function receive(m){
 if(m.t==='s'){for(const a of m.r){const r=racers[a[0]];if(!r||r.mine)continue;
   r.tx=a[1];r.tz=a[2];r.v=r.tv=a[3];r.vz=a[4];r.fall=a[5];r.fallMax=a[6]||1;r.shT=a[7];r.kind=a[8];r.swing=a[9];r.wind=a[10];r.done=a[11];r.side=a[12];r.ultT=a[13];r.side2=a[14];r.age=0}}
 else if(m.t==='hit'){const r=racers[m.to],by=racers[m.from];if(r&&by&&r.mine)knock(r,by)}
 else if(m.t==='fell'){const r=racers[m.slot],by=racers[m.by];if(r&&!r.mine){r.fall=r.fallMax=r.rec+.5;if(by===me){say('You knocked off '+r.label+'!','#36e8b0');me.ult=Math.min(100,me.ult+18);me.nitro=Math.min(100,me.nitro+20)}}}
 else if(m.t==='slow'){const r=racers[m.to];if(r&&r.mine)r.slow=m.d}
 else if(m.t==='left'){const r=racers[m.slot];if(r){r.human=false;r.mine=net.host===net.me}}
 else if(m.t==='host'){net.host=m.host;if(m.host===net.me)for(const r of racers)if(!r.human){r.mine=true;r.lane=r.z}}}
function landscape(){try{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();p&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
function leave(){const n=net;net=null;if(n&&n.ws){n.ws.onclose=n.ws.onmessage=null;n.ws.close()}}
function overlay(title,lines){$('menu').hidden=true;$('hud').hidden=true;$('over').hidden=false;$('over').innerHTML='<h1></h1><div class="card" id="room"></div>';
 $('over').firstElementChild.textContent=title;const box=$('room');for(const l of lines){const d=document.createElement('div');d.textContent=l;box.append(d)}
 btn('over','Cancel',menu)}
const newCode=()=>Math.random().toString(36).slice(2,7);
async function goOnline(friends){
 landscape();audio();leave();champ=null;
 const here=net={friends,ws:null},host=SERVER||location.host,secure=SERVER?true:location.protocol!=='http:';
 overlay('Connecting',['Finding a race…']);
 const offline=()=>{if(net!==here)return;leave();overlay('No game server',['Online play works on the game server link (it ends in workers.dev).','You can still play Solo race here.'])};
 try{
  let room=friends?'f-'+friends:null;
  if(!room){const res=await fetch((secure?'https://':'http://')+host+'/join');if(!res.ok)throw 0;room=(await res.json()).room}
  if(net!==here)return;
  const ws=here.ws=new WebSocket((secure?'wss://':'ws://')+host+'/ws?room='+room);let joined=false;
  ws.onopen=()=>{let name='';try{name=$('nick').value;localStorage.setItem('nick',name)}catch(e){}ws.send(JSON.stringify({t:'join',name,char:sel,track:trk}))};
  ws.onmessage=e=>{if(net!==here)return;const m=JSON.parse(e.data);
   if(m.t==='room'){joined=true;const s=Math.ceil(m.in/1000);
     overlay(friends?'Friends room '+friends:'Waiting for riders',[`${m.players.length} of 6 joined · race starts in ${s} s`,...m.players.map(p=>p.name+' as '+D[p.char].name),...(friends?['Send friends this link:',location.origin+location.pathname+'?room='+friends]:[])])}
   else if(m.t==='start'){$('over').hidden=true;startRace(m)}
   else if(m.t==='full'){leave();if(friends)overlay('Race already running',['Try again when your friends finish.']);else goOnline()}
   else receive(m)};
  ws.onclose=()=>{if(net!==here)return;if(mode==='race'){net=null;for(const r of racers){r.mine=true;r.human=r===me;r.lane=r.z}say('Connection lost. Finishing against computer riders','#ff9a2a',3)}else if(mode!=='done'){if(joined){leave();overlay('Connection lost',['Go back and try again.'])}else offline()}}
 }catch(e){offline()}}
$('online').onclick=()=>goOnline(invite);
$('friends').onclick=()=>goOnline(invite||newCode());
const invite=(()=>{try{const c=new URLSearchParams(location.search).get('room');return /^[a-z0-9]{3,12}$/.test(c||'')?c:null}catch(e){return null}})();
if(invite)$('online').textContent='Join friends';
try{$('nick').value=localStorage.getItem('nick')||''}catch(e){}
panel();menuScene();requestAnimationFrame(loop);
