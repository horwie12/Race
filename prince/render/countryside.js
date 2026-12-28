// The sunny countryside: meadows, leafy trees, stone houses and people by the road
// leaf cards light from their own normals on both faces, so crowns shade softly
function soft(m){m.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',String(T.ShaderChunk.normal_fragment_begin).replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m}
let lush=null;
function lushKit(){
 if(lush)return lush;
 const leafCard=colors=>tex(cv(256,256,(g,w,h)=>{
  for(let i=0;i<900;i++){const a=rnd(0,6.283),d=Math.pow(Math.random(),.6)*w*.46,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d;
   g.fillStyle=colors[Math.min(colors.length-1,Math.max(0,(1-y/h)*colors.length+rnd(-1,1)|0))];g.save();g.translate(x,y);g.rotate(rnd(0,3.14));g.beginPath();g.ellipse(0,0,rnd(5,10),rnd(2.5,4.5),0,0,6.284);g.fill();g.restore()}}),true);
 const blades=(flowers,petal)=>tex(cv(256,128,(g,w,h)=>{
  for(let i=0;i<150;i++){const x=rnd(10,w-10),top=rnd(h*.08,h*.7),bend=rnd(-22,22);g.fillStyle=['#3f6b1f','#5a8a2a','#77a536','#96b845','#b4bd5a'][Math.random()*5|0];g.beginPath();g.moveTo(x-3,h);g.quadraticCurveTo(x+bend*.3,top+30,x+bend,top);g.quadraticCurveTo(x+bend*.4,top+36,x+3,h);g.fill()}
  for(let i=0;i<flowers;i++){const x=rnd(14,w-14),y=rnd(h*.08,h*.55);g.strokeStyle='#4f7a28';g.lineWidth=2;g.beginPath();g.moveTo(x,h);g.lineTo(x,y);g.stroke();
   g.fillStyle=petal[Math.random()*petal.length|0];for(let k=0;k<(petal.length>2?9:5);k++){g.beginPath();g.arc(x+rnd(-4,4),y+k*(petal.length>2?3.4:1)+rnd(-3,3),rnd(2.4,4.2),0,6.284);g.fill()}}}),true);
 const leafy=(map,glow=.16)=>soft(new T.MeshStandardMaterial({map,alphaTest:.45,side:T.DoubleSide,roughness:1,emissive:new T.Color(1,1,1),emissiveMap:map,emissiveIntensity:glow}));
 const paint=(draw,rx=1,ry=1,o={})=>{const map=tex(cv(256,256,draw),true);map.repeat.set(rx,ry);return new T.MeshStandardMaterial({map,roughness:.95,...o})};
 const stone=paint((g,w,h)=>{g.fillStyle='#8d857a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=26)for(let x=(y/26%2)*-20;x<w;x+=rnd(30,52)){g.fillStyle=['#b9ae9c','#a89c8b','#c8bda9','#9b9184'][Math.random()*4|0];g.beginPath();g.ellipse(x+20,y+13,rnd(17,26),11,0,0,6.284);g.fill()}},2,1);
 const tiles=paint((g,w,h)=>{g.fillStyle='#8c3020';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=18)for(let x=(y/18%2)*9;x<w;x+=18){g.fillStyle=['#b5462c','#a33b25','#c2573a','#97331f'][Math.random()*4|0];g.beginPath();g.arc(x+9,y+8,9,0,3.1416);g.fill();g.fillRect(x,y,18,9)}},1,1,{side:T.DoubleSide});
 const gravel=paint((g,w,h)=>{g.fillStyle='#6e6b5f';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#8f8b7e','#55524a','#7d786b','#a29c8d','#5c6b38'][Math.random()*5|0];g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(1,3.5),0,6.284);g.fill()}},8,1);
 const flat=c=>mat(c,{roughness:.85,envMapIntensity:.35});
 lush={stone,tiles,gravel,flat,
  leaves:[leafy(leafCard(['#24501c','#356b22','#4c8a2c','#6fa838','#93c24a'])),leafy(leafCard(['#1f4a26','#2c6232','#3e7c3a','#589646','#7cb055'])),leafy(leafCard(['#4a661c','#668522','#86a42c','#a9bf3c','#c8d252']))],
  grass:leafy(blades(0),.2),lupin:leafy(blades(15,['#8d3fb8','#a95ad0','#7a2fa0']),.22),daisy:leafy(blades(16,['#ffffff','#ffd83a']),.24),
  shade:new T.MeshBasicMaterial({map:flare,color:0x000000,transparent:true,opacity:.42,depthWrite:false})};
 // one tuft, reused everywhere: two crossed cards lit from above
 const tuft=[0,1.5708].map(turn=>{const g=new T.PlaneGeometry(1,.55);g.translate(0,.27,0);g.rotateY(turn);const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g});
 lush.tuft=tuft;return lush}
// ---------- plants
function plant(g,m,x,z,s,turn){for(const geo of lush.tuft)add(g,geo,m,V(x,-.02,z),[0,turn,0],[s,s*rnd(.8,1.25),s])}
function crown(g,x,y,z,rx,ry,m,cards){
 for(let i=0;i<cards;i++){
  // spread the cards evenly over a ball, facing outwards
  const up=1-2*(i+.5)/cards,round=Math.sqrt(1-up*up),a=i*2.4+rnd(-.3,.3),dx=Math.cos(a)*round,dz=Math.sin(a)*round;
  const geo=new T.PlaneGeometry(rx*1.35,rx*1.35);geo.rotateX(-up*.9);geo.rotateY(Math.atan2(dx,dz));geo.translate(dx*rx*.62,up*ry*.62,dz*rx*.62);
  const p=geo.attributes.position,n=geo.attributes.normal;for(let k=0;k<p.count;k++){const px=p.getX(k),py=p.getY(k)+ry*.35,pz=p.getZ(k),l=Math.hypot(px,py,pz)||1;n.setXYZ(k,px/l,py/l,pz/l)}
  add(g,geo,m,V(x,y,z))}}
function roundTree(g,x,z,s,shadow){
 const m=lush.leaves[Math.random()*lush.leaves.length|0];
 add(g,new T.CylinderGeometry(.13*s,.24*s,2.6*s,6),FLORA.bark,V(x,1.3*s,z));
 for(const d of[-1,1])rod(g,V(x,2*s,z),V(x+d*.8*s,3.3*s,z+d*.3*s),.08*s,FLORA.bark,.04*s);
 crown(g,x,4.1*s,z,2.1*s,1.8*s,m,13);
 if(shadow)add(g,new T.PlaneGeometry(5.6*s,4.4*s),lush.shade,V(x-.8,.052,z-Math.sign(z)*1.6*s),[-1.5708,0,0])}
function poplar(g,x,z,s){add(g,new T.CylinderGeometry(.08*s,.16*s,2*s,5),FLORA.bark,V(x,s,z));for(let i=0;i<3;i++)crown(g,x,(2.4+i*1.5)*s,z,(1-i*.2)*s,1.3*s,lush.leaves[1],6)}
// ---------- buildings and roadside things
function cottage(g,bx,x,z,w,h,d){
 const s=Math.sign(z),front=z-s*(d/2+.03);
 bx(x,h/2,z,w,h,d,lush.stone);
 const gable=new T.Shape();gable.moveTo(-d/2-.4,0);gable.lineTo(d/2+.4,0);gable.lineTo(0,d*.5);
 const roof=new T.ExtrudeGeometry(gable,{depth:w+.6,bevelEnabled:false});roof.translate(0,0,-(w+.6)/2);roof.rotateY(1.5708);
 add(g,roof,lush.tiles,V(x,h,z));
 bx(x+w*.3,h+d*.38,z,.6,1.3,.6,lush.stone);
 for(const dx of[-w*.3,w*.3])for(const y of[h*.3,h*.72]){bx(x+dx,y,front,.95,1.05,.07,mat('#e9e4d6'));bx(x+dx,y,front-s*.02,.72,.84,.07,mat('#27405c',{metalness:.7,roughness:.1}));
  for(const k of[-1,1])bx(x+dx+k*.68,y,front-s*.01,.32,1.05,.08,mat('#2f6b58'))}
 bx(x,1,front-s*.01,1,2,.08,mat('#6b3f24'))}
function person(g,x,z,cheer){
 const F=lush.flat,shirt=['#d23b32','#2f6fd0','#f2b21d','#2e9a5c','#e9e6de','#8a3fb0'][Math.random()*6|0],pants=['#2b3646','#4a5d78','#6b5a45'][Math.random()*3|0],skin=['#e0a878','#a8704a','#6e4630','#f0c29a'][Math.random()*4|0];
 for(const d of[-.11,.11])add(g,new T.CylinderGeometry(.08,.07,.82,6),F(pants),V(x,.41,z+d));
 add(g,new T.CylinderGeometry(.2,.16,.64,8),F(shirt),V(x,1.14,z));
 for(const d of[-1,1])rod(g,V(x,1.38,z+d*.2),V(x,cheer&&d>0?1.85:.85,z+d*(cheer?.42:.3)),.055,F(skin));
 add(g,new T.SphereGeometry(.15,8,6),F(skin),V(x,1.62,z));add(g,new T.SphereGeometry(.158,8,4,0,6.283,0,1.4),F(pants),V(x,1.64,z))}
function parasol(g,x,z){const F=lush.flat;add(g,new T.CylinderGeometry(.05,.05,2.6,6),F('#d8d8d8'),V(x,1.3,z));
 for(let i=0;i<8;i++)add(g,new T.ConeGeometry(1.7,.65,3,1,true,i*.785,.785),mat(i%2?'#d8362c':'#f4f1ea',{side:T.DoubleSide,roughness:.8}),V(x,2.75,z))}
function tent(g,x,z,c){const F=lush.flat;add(g,new T.SphereGeometry(1.5,10,6,0,6.283,0,1.5708),F(c),V(x,0,z),null,[1.25,.95,1]);add(g,new T.CircleGeometry(.62,8,0,3.1416),mat('#1d242e',{side:T.DoubleSide}),V(x-1.82,0,z),[0,-1.5708,0])}
function foodVan(g,bx,x,z){const F=lush.flat,s=Math.sign(z),near=z-s*1.02;
 bx(x,1.45,z,3.6,1.9,2,F('#f2b51c'));bx(x+2.3,1.1,z,1.1,1.2,1.9,F('#f2b51c'));bx(x+2.32,1.55,z,.9,.55,1.94,mat('#1f3350',{metalness:.8,roughness:.08}));
 bx(x-.2,1.6,near,2,.8,.06,mat('#202830'));bx(x-.2,2.15,near-s*.35,2.3,.08,.8,F('#c8332c'));bx(x-.2,1.15,near-s*.14,2.1,.09,.3,F('#f4f1ea'));
 for(const dx of[-1.2,2.3])for(const d of[-1,1])add(g,new T.CylinderGeometry(.4,.4,.25,12),mat('#141416'),V(x+dx,.4,z+d*.95),[1.5708,0,0])}
function bale(g,x,z,turn){add(g,new T.CylinderGeometry(.55,.55,1,14),lush.flat('#d8b04a'),V(x,.55,z),[1.5708,0,turn])}
function chevron(g,x,z){const s=Math.sign(z),board=lush.chevM||(lush.chevM=new T.MeshBasicMaterial({side:T.DoubleSide,map:tex(cv(256,128,(c,w,h)=>{c.fillStyle='#d5261f';c.fillRect(0,0,w,h);c.fillStyle='#fff';for(let i=0;i<3;i++){const x=34+i*72;c.beginPath();c.moveTo(x+44,14);c.lineTo(x,64);c.lineTo(x+44,114);c.lineTo(x+68,114);c.lineTo(x+26,64);c.lineTo(x+68,14);c.fill()}}),true)}));
 add(g,new T.CylinderGeometry(.05,.05,1.2,6),mat('#777d88'),V(x,.6,z));add(g,new T.PlaneGeometry(1.5,.75),board,V(x,1.45,z),[0,-1.5708+s*.25,0])}
// ---------- one stretch of road, six variations
function countryside(g,v,bx,billboard){
 const K=lushKit(),both=f=>{for(const s of[-1,1])f(s)};
 both(s=>{const verge=add(g,new T.PlaneGeometry(SEG,2,24,1),K.gravel,V(SEG/2,.012,s*8.45),[-1.5708,0,0]);
  // grass and flowers, thick beside the road and thinning into the field
  for(let i=0;i<190;i++){const near=i<135,x=rnd(0,SEG),z=s*(near?rnd(8.9,12):rnd(12,24));
   const flowery=(v===2||v===5)&&i%5===0;plant(g,flowery?(i%10?K.daisy:K.lupin):K.grass,x,z,near?rnd(.95,1.6):rnd(1.4,2.2),rnd(0,3))}
  for(let x=3;x<SEG;x+=12){bx(x,.45,s*9.15,.12,.9,.12,mat('#f1efe8'));bx(x-.065,.75,s*9.15,.02,.14,.13,glowM('#ff8a1e'))}
  // trees behind the verge
  const count=v===0?6:v===5?9:3;for(let i=0;i<count;i++)roundTree(g,(i+rnd(.2,.8))*SEG/count,s*rnd(v===0?11:13.5,v===0?12.5:22),rnd(.85,1.35),v===0||v===5);
  for(let i=0;i<4;i++)roundTree(g,rnd(0,SEG),s*rnd(28,40),rnd(1,1.8));
  // a soft hill further off
  add(g,new T.SphereGeometry(1,18,8,0,6.283,0,1.5708),K.flat(s>0?'#5f8f3a':'#6d9a40'),V(rnd(10,38),-.4,s*rnd(52,62)),null,[rnd(24,30),rnd(7,13),rnd(16,20)])});
 const side=v%2?1:-1;
 if(v===1){cottage(g,bx,26,-16,7,4.4,5.5);for(let i=0;i<5;i++)bale(g,rnd(5,44),rnd(12,22),rnd(0,3));
  for(let x=0;x<SEG;x+=3){bx(x,.55,10.1,.14,1.1,.14,K.flat('#8a6a45'))}for(const y of[.55,.9])bx(SEG/2,y,10.1,SEG,.08,.06,K.flat('#8a6a45'))}
 if(v===2){for(let i=0;i<7;i++)poplar(g,4+i*6,-15.5,rnd(.9,1.2));billboard(30,11.5)}
 if(v===3){parasol(g,14,11);tent(g,22,-13,'#f2a81d');tent(g,30,-14.5,'#d8452c');foodVan(g,bx,28,12.4);
  for(let i=0;i<9;i++)person(g,rnd(8,40),(i%3?1:-1)*rnd(9.7,11),i%2===0);
  for(let x=6;x<40;x+=1.6)bx(x,.36,-9.35,1.35,.66,.6,K.flat('#d9b44c'))}
 if(v===4){cottage(g,bx,14,15,6,3.8,5);cottage(g,bx,36,-19,8,4.8,6);billboard(30,-11)}
 if(v===0||v===4){for(let x=8;x<SEG;x+=20){bx(x,4,10.4,.18,8,.18,K.flat('#6b4f36'));bx(x,7.6,10.4,.1,.1,1.4,K.flat('#6b4f36'))}for(const dz of[-.6,.6])bx(SEG/2,7.55,10.4+dz,SEG,.025,.025,mat('#23262c'))}
 if(v===1||v===3)for(let i=0;i<4;i++){chevron(g,30+i*4,side*9.6)}
 if(v===5){billboard(18,-10.8);for(let i=0;i<3;i++)person(g,rnd(20,30),9.8,i===1)}}
// ---------- ground and tarmac
function lushGround(){
 const color=cv(512,512,(g,w,h)=>{g.fillStyle='#476a25';g.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){const x=rnd(0,w),y=rnd(0,h);g.strokeStyle=['#2f5219','#537a29','#6a8c31','#857f3c','#3c641f'][Math.random()*5|0];g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(3,9));g.stroke()}
  blotch(g,w,h,16,40,.25,20,50);blotch(g,w,h,12,230,.16,16,44)});
 const map=tex(color,true);map.repeat.set(5,9);return map}
function lushRoad(){
 const W=1024,H=512,y=z=>(z+7.5)/15*H;
 const cracks=Array.from({length:9},()=>{let x=rnd(0,W),at=rnd(40,H-40);const p=[[x,at]];for(let k=0;k<12;k++){x+=rnd(8,34);at+=rnd(-9,9);p.push([x,at])}return p});
 const stroke=(g,c,width)=>{g.strokeStyle=c;g.lineWidth=width;for(const p of cracks){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}};
 const color=cv(W,H,(g,w,h)=>{g.fillStyle='#484b52';g.fillRect(0,0,w,h);
  for(let i=0;i<30000;i++){const v=['#53575f','#3f4248','#4f535b','#62666d','#44474e'][Math.random()*5|0];g.fillStyle=v;g.fillRect(rnd(0,w),rnd(0,h),2,2)}
  blotch(g,w,h,16,20,.16,18,60);blotch(g,w,h,10,170,.07,20,60);
  for(const z of[-5.25,-1.75,1.75,5.25])for(const d of[-.7,.7]){g.fillStyle='rgba(15,16,20,.16)';g.fillRect(0,y(z+d)-7,w,14)}
  stroke(g,'rgba(18,19,22,.85)',2.2);
  const line=(z,c,dash,t=7)=>{g.fillStyle=c;if(dash)for(let x=0;x<w;x+=256)g.fillRect(x,y(z)-t/2,140,t);else g.fillRect(0,y(z)-t/2,w,t)};
  line(-7.05,'#cfd2cc',0,9);line(7.05,'#cfd2cc',0,9);line(-.17,'#c79a26');line(.17,'#c79a26');line(-3.5,'#c6c9c4',1);line(3.5,'#c6c9c4',1);
  for(let i=0;i<2500;i++){g.fillStyle='rgba(60,63,70,.6)';g.fillRect(rnd(0,w),rnd(0,h),2,2)}});
 const height=cv(W,H,(g,w,h)=>{g.fillStyle=grey(128);g.fillRect(0,0,w,h);speckle(g,w,h,22000,70,190,1,3);stroke(g,grey(30),3)});
 const rough=cv(64,64,(g,w,h)=>{g.fillStyle=grey(225);g.fillRect(0,0,w,h);speckle(g,w,h,300,190,255,1,3)});
 const map=tex(color,true),normal=normalFrom(height,2.2),roughness=tex(rough);for(const t of[map,normal,roughness])t.repeat.set(2,1);
 return{map,normal,roughness}}
// rounded green hills fading blue into the distance
function rollingHills(g){
 for(let i=0;i<34;i++){const back=i%2,x=rnd(230,250)+back*70,z=-300+i*18+rnd(-12,12),r=rnd(34,70),h=back?rnd(30,60):rnd(10,26);
  const geo=new T.SphereGeometry(1,40,14,0,6.283,0,1.5708),p=geo.attributes.position,c=new Float32Array(p.count*3),base=col(back?'#6f8aa6':'#56793f'),seed=rnd(0,6);
  for(let k=0;k<p.count;k++){const px=p.getX(k),py=p.getY(k),pz=p.getZ(k),ridge=1+(Math.sin(px*6+pz*4+seed)*.13+Math.sin(px*13-pz*11+seed*2)*.07)*(.3+py),
    l=.82+py*.3+Math.sin(px*9+seed+py*6)*.09+Math.sin(pz*17-seed+py*13)*.08;
   p.setXYZ(k,px,py*ridge,pz);
   c[k*3]=(base.r||0)*l;c[k*3+1]=(base.g||0)*l;c[k*3+2]=(base.b||0)*l}
  geo.setAttribute('color',new T.BufferAttribute(c,3));
  add(g,geo,new T.MeshBasicMaterial({vertexColors:true,fog:false}),V(x,-3,z),null,[r*.7,h,r])}}
