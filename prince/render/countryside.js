// The sunny countryside: meadows, leafy trees, stone houses and people by the road
// leaf cards light from their own normals on both faces, so crowns shade softly
function soft(m){m.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',String(T.ShaderChunk.normal_fragment_begin).replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m}
// what grows and stands beside each road
const THEMES={
 woods:{ground:['#2f5219','#537a29','#6a8c31','#857f3c','#3c641f'],grass:['#3f6b1f','#5a8a2a','#77a536','#96b845','#b4bd5a'],hills:['#5f8f3a','#6d9a40'],gravel:['#6e6b5f','#8f8b7e','#55524a','#7d786b','#a29c8d','#5c6b38'],tufts:190},
 mountain:{ground:['#47562c','#66763a','#80864a','#8c7c48','#556634'],grass:['#4c6a2c','#687f34','#85963f','#a2a452','#bcae66'],hills:['#557a3c','#688a44'],gravel:['#706c66','#938d84','#57534d','#807a70','#a59f95','#5f6a3c'],tufts:165,walled:true},
 desert:{ground:['#b9824a','#dca86a','#e6bd82','#a8743f','#c99358'],grass:['#8a6f34','#a98c46','#c4a862','#d9c283','#8f8a4a'],hills:['#bd7a48','#cf9358'],gravel:['#a8784a','#c89a66','#8a603c','#b88a58','#dcb483','#9a7048'],tufts:80,dry:true},
 snow:{hills:['#e6eff8','#f6fafd'],tufts:0,snowy:true}};
let shared=null,lush=null;const kits={};
function lushKit(id){
 const th=THEMES[id];
 if(!shared){
  const leafCard=colors=>tex(cv(256,256,(g,w,h)=>{
   for(let i=0;i<900;i++){const a=rnd(0,6.283),d=Math.pow(Math.random(),.6)*w*.46,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d;
    g.fillStyle=colors[Math.min(colors.length-1,Math.max(0,(1-y/h)*colors.length+rnd(-1,1)|0))];g.save();g.translate(x,y);g.rotate(rnd(0,3.14));g.beginPath();g.ellipse(0,0,rnd(5,10),rnd(2.5,4.5),0,0,6.284);g.fill();g.restore()}}),true);
  const leafy=(map,glow=.16)=>soft(new T.MeshStandardMaterial({map,alphaTest:.45,side:T.DoubleSide,roughness:1,emissive:new T.Color(1,1,1),emissiveMap:map,emissiveIntensity:glow}));
  const paint=(draw,rx=1,ry=1,o={})=>{const map=tex(cv(256,256,draw),true);map.repeat.set(rx,ry);return new T.MeshStandardMaterial({map,roughness:.95,...o})};
  const stone=paint((g,w,h)=>{g.fillStyle='#8d857a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=26)for(let x=(y/26%2)*-20;x<w;x+=rnd(30,52)){g.fillStyle=['#b9ae9c','#a89c8b','#c8bda9','#9b9184'][Math.random()*4|0];g.beginPath();g.ellipse(x+20,y+13,rnd(17,26),11,0,0,6.284);g.fill()}},2,1);
  const tiles=paint((g,w,h)=>{g.fillStyle='#8c3020';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=18)for(let x=(y/18%2)*9;x<w;x+=18){g.fillStyle=['#b5462c','#a33b25','#c2573a','#97331f'][Math.random()*4|0];g.beginPath();g.arc(x+9,y+8,9,0,3.1416);g.fill();g.fillRect(x,y,18,9)}},1,1,{side:T.DoubleSide});
  // every plain colour lives on one swatch sheet, so all of them draw together
  const sheet=cv(64,64,()=>{}),map=tex(sheet,true);map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;
  shared={leafCard,leafy,paint,stone,tiles,sheet,map,swatches:[],
   plain:new T.MeshStandardMaterial({map,roughness:.85,envMapIntensity:.35,side:T.DoubleSide}),
   leaves:[leafy(leafCard(['#24501c','#356b22','#4c8a2c','#6fa838','#93c24a'])),leafy(leafCard(['#1f4a26','#2c6232','#3e7c3a','#589646','#7cb055'])),leafy(leafCard(['#4a661c','#668522','#86a42c','#a9bf3c','#c8d252']))],
   shade:new T.MeshBasicMaterial({map:flare,color:0x000000,transparent:true,opacity:.42,depthWrite:false})};
  // one tuft, reused everywhere: two crossed cards lit from above
  shared.tuft=[0,1.5708].map(turn=>{const g=new T.PlaneGeometry(1,.55);g.translate(0,.27,0);g.rotateY(turn);const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g});
 }
 if(!kits[id]){
  const k=kits[id]={...shared};
  if(th.grass){
   const blades=(flowers,petal)=>tex(cv(256,128,(g,w,h)=>{
    for(let i=0;i<150;i++){const x=rnd(10,w-10),top=rnd(h*.08,h*.7),bend=rnd(-22,22);g.fillStyle=th.grass[Math.random()*th.grass.length|0];g.beginPath();g.moveTo(x-3,h);g.quadraticCurveTo(x+bend*.3,top+30,x+bend,top);g.quadraticCurveTo(x+bend*.4,top+36,x+3,h);g.fill()}
    for(let i=0;i<flowers;i++){const x=rnd(14,w-14),y=rnd(h*.08,h*.55);g.strokeStyle=th.grass[0];g.lineWidth=2;g.beginPath();g.moveTo(x,h);g.lineTo(x,y);g.stroke();
     g.fillStyle=petal[Math.random()*petal.length|0];for(let j=0;j<(petal.length>2?9:5);j++){g.beginPath();g.arc(x+rnd(-4,4),y+j*(petal.length>2?3.4:1)+rnd(-3,3),rnd(2.4,4.2),0,6.284);g.fill()}}}),true);
   k.grass=shared.leafy(blades(0),.2);
   if(!th.dry){k.lupin=shared.leafy(blades(15,['#8d3fb8','#a95ad0','#7a2fa0']),.22);k.daisy=shared.leafy(blades(16,['#ffffff','#ffd83a']),.24)}
   k.gravel=shared.paint((g,w,h)=>{g.fillStyle=th.gravel[0];g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=th.gravel[1+(Math.random()*(th.gravel.length-1)|0)];g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(1,3.5),0,6.284);g.fill()}},8,1);
  }
 }
 return lush=kits[id]}
// gives a shape one colour from the swatch sheet
function tint(geo,c){
 let i=lush.swatches.indexOf(c);
 if(i<0){i=lush.swatches.push(c)-1;const g=lush.sheet.getContext('2d');g.fillStyle=c;g.fillRect(i%8*8,(i/8|0)*8,8,8);lush.map.needsUpdate=true}
 const u=(i%8+.5)/8,v=1-((i/8|0)+.5)/8,uv=geo.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,u,v);
 return geo}
const piece=(g,geo,c,p,r,s)=>add(g,tint(geo,c),lush.plain,p,r,s);
// long blocks are cut into short lengths so they follow the bends
const block=(g,x,y,z,w,h,d,c)=>piece(g,new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/4)),1,Math.max(1,Math.ceil(d/3))),c,V(x,y,z));
const limb=(g,a,b,r,c)=>place(piece(g,new T.CylinderGeometry(r,r,1,6),c),a,b);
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
 const m=lush.now[Math.random()*lush.now.length|0];
 add(g,new T.CylinderGeometry(.13*s,.24*s,2.6*s,6),FLORA.bark,V(x,1.3*s,z));
 for(const d of[-1,1])rod(g,V(x,2*s,z),V(x+d*.8*s,3.3*s,z+d*.3*s),.08*s,FLORA.bark,.04*s);
 crown(g,x,4.1*s,z,2.1*s,1.8*s,m,13);
 if(shadow)add(g,new T.PlaneGeometry(5.6*s,4.4*s),lush.shade,V(x-.8,.052,z-Math.sign(z)*1.6*s),[-1.5708,0,0])}
function poplar(g,x,z,s){add(g,new T.CylinderGeometry(.08*s,.16*s,2*s,5),FLORA.bark,V(x,s,z));for(let i=0;i<3;i++)crown(g,x,(2.4+i*1.5)*s,z,(1-i*.2)*s,1.3*s,lush.leaves[1],6)}
// ---------- buildings and roadside things
const pick=a=>a[Math.random()*a.length|0];
const GLASS=()=>mat('#27405c',{metalness:.7,roughness:.1});
function cottage(g,bx,x,z,w,h,d,snowy){
 const s=Math.sign(z),front=z-s*(d/2+.03);
 bx(x,h/2,z,w,h,d,lush.stone);
 const gable=new T.Shape();gable.moveTo(-d/2-.4,0);gable.lineTo(d/2+.4,0);gable.lineTo(0,d*.5);
 const roof=new T.ExtrudeGeometry(gable,{depth:w+.6,bevelEnabled:false});roof.translate(0,0,-(w+.6)/2);roof.rotateY(1.5708);
 if(snowy)piece(g,roof,'#eef5fb',V(x,h,z));else add(g,roof,lush.tiles,V(x,h,z));
 bx(x+w*.3,h+d*.38,z,.6,1.3,.6,lush.stone);
 for(const dx of[-w*.3,w*.3])for(const y of[h*.3,h*.72]){block(g,x+dx,y,front,.95,1.05,.07,'#e9e4d6');bx(x+dx,y,front-s*.02,.72,.84,.07,snowy?glowM('#ffd27a'):GLASS());
  for(const k of[-1,1])block(g,x+dx+k*.68,y,front-s*.01,.32,1.05,.08,'#2f6b58')}
 block(g,x,1,front-s*.01,1,2,.08,'#6b3f24')}
// flat-roofed mud-brick house
function adobe(g,bx,x,z,w,h,d){
 const s=Math.sign(z),front=z-s*(d/2+.03),wall=pick(['#d9a874','#cf9a68','#e2b887']);
 block(g,x,h/2,z,w,h,d,wall);block(g,x,h+.2,z,w+.3,.4,d+.3,'#b9845a');
 for(let dx=-w/2+.6;dx<w/2;dx+=1.2)limb(g,V(x+dx,h-.4,front),V(x+dx,h-.4,front-s*.5),.09,'#6b4a30');
 for(const dx of[-w*.3,w*.3]){block(g,x+dx,h*.5,front,1.1,1.1,.07,'#2f7f86');bx(x+dx,h*.5,front-s*.02,.8,.8,.07,GLASS())}
 block(g,x,1,front-s*.01,1,2,.08,'#2f6a74')}
function cactus(g,x,z,s){const c='#3f7a44',h=3*s;
 piece(g,new T.CylinderGeometry(.26*s,.3*s,h,9),c,V(x,h/2,z));piece(g,new T.SphereGeometry(.26*s,9,4,0,6.283,0,1.5708),c,V(x,h,z));
 for(const[d,y]of[[-1,.45],[1,.62]]){const ax=z+d*.75*s,ay=h*y;limb(g,V(x,ay,z),V(x,ay,ax),.17*s,c);limb(g,V(x,ay,ax),V(x,ay+.9*s,ax),.17*s,c);piece(g,new T.SphereGeometry(.17*s,8,4),c,V(x,ay+.9*s,ax))}}
function person(g,x,z,cheer,winter){
 const shirt=pick(['#d23b32','#2f6fd0','#f2b21d','#2e9a5c','#e9e6de','#8a3fb0']),pants=pick(['#2b3646','#4a5d78','#6b5a45']),skin=pick(['#e0a878','#a8704a','#6e4630','#f0c29a']);
 for(const d of[-.11,.11])piece(g,new T.CylinderGeometry(.08,.07,.82,6),pants,V(x,.41,z+d));
 piece(g,new T.CylinderGeometry(.2,winter?.24:.16,winter?.74:.64,8),shirt,V(x,1.14,z));
 for(const d of[-1,1])limb(g,V(x,1.38,z+d*.2),V(x,cheer&&d>0?1.85:.85,z+d*(cheer?.42:.3)),winter?.08:.055,winter?shirt:skin);
 piece(g,new T.SphereGeometry(.15,8,6),skin,V(x,1.62,z));piece(g,new T.SphereGeometry(winter?.17:.158,8,4,0,6.283,0,1.4),winter?shirt:pants,V(x,1.64,z))}
function parasol(g,x,z){piece(g,new T.CylinderGeometry(.05,.05,2.6,6),'#d8d8d8',V(x,1.3,z));
 for(let i=0;i<8;i++)piece(g,new T.ConeGeometry(1.7,.65,3,1,true,i*.785,.785),i%2?'#d8362c':'#f4f1ea',V(x,2.75,z))}
function tent(g,x,z,c){piece(g,new T.SphereGeometry(1.5,10,6,0,6.283,0,1.5708),c,V(x,0,z),null,[1.25,.95,1]);piece(g,new T.CircleGeometry(.62,8,0,3.1416),'#1d242e',V(x-1.82,0,z),[0,-1.5708,0])}
function foodVan(g,x,z){const s=Math.sign(z),near=z-s*1.02;
 block(g,x,1.45,z,3.6,1.9,2,'#f2b51c');block(g,x+2.3,1.1,z,1.1,1.2,1.9,'#f2b51c');add(g,new T.BoxGeometry(.9,.55,1.94),GLASS(),V(x+2.32,1.55,z));
 block(g,x-.2,1.6,near,2,.8,.06,'#202830');block(g,x-.2,2.15,near-s*.35,2.3,.08,.8,'#c8332c');block(g,x-.2,1.15,near-s*.14,2.1,.09,.3,'#f4f1ea');
 for(const dx of[-1.2,2.3])for(const d of[-1,1])piece(g,new T.CylinderGeometry(.4,.4,.25,12),'#141416',V(x+dx,.4,z+d*.95),[1.5708,0,0])}
function bale(g,x,z,turn){piece(g,new T.CylinderGeometry(.55,.55,1,14),'#d8b04a',V(x,.55,z),[1.5708,0,turn])}
function chevron(g,x,z){const s=Math.sign(z),board=lush.chevM||(lush.chevM=new T.MeshBasicMaterial({side:T.DoubleSide,map:tex(cv(256,128,(c,w,h)=>{c.fillStyle='#d5261f';c.fillRect(0,0,w,h);c.fillStyle='#fff';for(let i=0;i<3;i++){const x=34+i*72;c.beginPath();c.moveTo(x+44,14);c.lineTo(x,64);c.lineTo(x+44,114);c.lineTo(x+68,114);c.lineTo(x+26,64);c.lineTo(x+68,14);c.fill()}}),true)}));
 add(g,new T.CylinderGeometry(.05,.05,1.2,6),mat('#777d88'),V(x,.6,z));add(g,new T.PlaneGeometry(1.5,.75),board,V(x,1.45,z),[0,-1.5708+s*.25,0])}
// ---------- one stretch of road, six variations
function countryside(g,v,bx,billboard,lamp,tr){
 const th=THEMES[tr.id],K=lushKit(tr.id),both=f=>{for(const s of[-1,1])f(s)},{snowy,dry,walled}=th,green=!snowy&&!dry;
 K.now=[K.leaves[v%3],K.leaves[(v+1)%3]];
 // where a rock face fills the left side, everything set back moves to the right
 const open=z=>walled&&z<-10?-z:z,side=walled?1:v%2?1:-1;
 const boulder=(x,z,r,c)=>add(g,new T.DodecahedronGeometry(r,0),mat(c,{flatShading:true,roughness:1}),V(x,r*.5,z),[rnd(0,3),rnd(0,3),0]);
 both(s=>{const cliffSide=walled&&s<0;
  if(snowy)for(let x=0;x<SEG;x+=3)piece(g,new T.SphereGeometry(1,10,8),'#f4f9fd',V(x,0,s*9),null,[2,rnd(.35,.8),1]);
  else add(g,new T.PlaneGeometry(SEG,2,24,1),K.gravel,V(SEG/2,.012,s*8.45),[-1.5708,0,0]);
  // grass and flowers, thick beside the road and thinning into the field
  const tufts=cliffSide?60:th.tufts;
  for(let i=0;i<tufts;i++){const near=cliffSide||i<tufts*.7,x=rnd(0,SEG),z=s*(cliffSide?rnd(8.9,10.6):near?rnd(8.9,12):rnd(12,24));
   const flowery=!dry&&(v===2||v===5)&&i%5===0;plant(g,flowery?(i%10?K.daisy:K.lupin):K.grass,x,z,near?rnd(.95,1.6):rnd(1.4,2.2),rnd(0,3))}
  for(let x=3;x<SEG;x+=12){block(g,x,.45,s*9.15,.12,.9,.12,'#f1efe8');bx(x-.065,.75,s*9.15,.02,.14,.13,glowM('#ff8a1e'))}
  if(cliffSide){for(let x=0;x<SEG;x+=4)boulder(x+rnd(-1,1),-rnd(9.6,11),rnd(.4,1.2),'#776d62');return}
  // trees behind the verge
  if(snowy)for(let i=0;i<10;i++)pineTree(g,rnd(0,SEG),s*rnd(11,30),rnd(.8,1.7),true);
  else if(dry){for(let i=0;i<2;i++)cactus(g,rnd(0,SEG),s*rnd(11,24),rnd(.7,1.3));for(let i=0;i<6;i++)boulder(rnd(0,SEG),s*rnd(9.6,20),rnd(.3,1),'#a8663c');
   const h=rnd(5,13);add(g,new T.CylinderGeometry(rnd(2,5),rnd(6,8),h,7),mat('#b45f36',{flatShading:true,roughness:1}),V(rnd(6,40),h/2,s*rnd(34,42)))}
  else{const count=v===0?6:v===5?9:3;for(let i=0;i<count;i++)roundTree(g,(i+rnd(.2,.8))*SEG/count,s*rnd(v===0?11:13.5,v===0?12.5:22),rnd(.85,1.35),v===0||v===5);
   for(let i=0;i<4;i++)roundTree(g,rnd(0,SEG),s*rnd(28,40),rnd(1,1.8));
   if(walled)for(let i=0;i<6;i++)pineTree(g,rnd(0,SEG),rnd(14,30),rnd(.9,1.7))}
  // a soft hill further off
  piece(g,new T.SphereGeometry(1,18,8,0,6.283,0,1.5708),th.hills[s>0?0:1],V(rnd(10,38),-.4,s*rnd(52,62)),null,[rnd(24,30),rnd(7,13),rnd(16,20)])});
 if(walled)cliff(g,-11.8,10,-1);
 const home=(x,z,w,h,d)=>dry?adobe(g,bx,x,open(z),w,h*.9,d):cottage(g,bx,x,open(z),w,h,d,snowy);
 if(v===1){home(26,-16,7,4.4,5.5);if(green)for(let i=0;i<5;i++)bale(g,rnd(5,44),rnd(12,22),rnd(0,3));
  for(let x=0;x<SEG;x+=3)block(g,x,.55,10.1,.14,1.1,.14,'#8a6a45');for(const y of[.55,.9])block(g,SEG/2,y,10.1,SEG,.08,.06,'#8a6a45')}
 if(v===2){for(let i=0;i<7;i++){const x=4+i*6,z=open(-15.5);if(green)poplar(g,x,z,rnd(.9,1.2));else if(dry)cactus(g,x,z,rnd(1,1.5));else pineTree(g,x,z,rnd(1.1,1.5),true)}billboard(30,11.5)}
 if(v===3){if(!snowy)parasol(g,14,11);tent(g,22,open(-13),'#f2a81d');tent(g,30,open(-14.5),'#d8452c');foodVan(g,28,12.4);
  for(let i=0;i<9;i++)person(g,rnd(8,40),(walled||i%3?1:-1)*rnd(9.7,11),i%2===0,snowy);
  for(let x=6;x<40;x+=1.6)block(g,x,.36,walled?9.35:-9.35,1.35,.66,.6,snowy?'#d8452c':'#d9b44c')}
 if(v===4){home(14,15,6,3.8,5);home(36,-19,8,4.8,6);billboard(30,walled?11:-11)}
 if(!snowy&&(v===0||v===4)){for(let x=8;x<SEG;x+=20){block(g,x,4,10.4,.18,8,.18,'#6b4f36');block(g,x,7.6,10.4,.1,.1,1.4,'#6b4f36')}for(const dz of[-.6,.6])block(g,SEG/2,7.55,10.4+dz,SEG,.025,.025,'#23262c')}
 if(v===1||v===3)for(let i=0;i<4;i++)chevron(g,30+i*4,side*9.6);
 if(v===5){billboard(18,walled?10.8:-10.8);for(let i=0;i<3;i++)person(g,rnd(20,30),9.8,i===1,snowy)}
 if(snowy){if(v!==2&&v!==4)billboard(8,v%2?-10.5:10.5);for(let x=4;x<SEG;x+=16)lamp(x,v%2?1:-1)}}
// ---------- ground and tarmac
function lushGround(tr){
 const colors=THEMES[tr.id].ground;
 const color=cv(512,512,(g,w,h)=>{g.fillStyle=tr.ground;g.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){const x=rnd(0,w),y=rnd(0,h);g.strokeStyle=colors[Math.random()*colors.length|0];g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(3,9));g.stroke()}
  blotch(g,w,h,16,40,.25,20,50);blotch(g,w,h,12,230,.16,16,44)});
 const map=tex(color,true);map.repeat.set(5,9);return map}
function lushRoad(tr,wet){
 const W=1024,H=512,y=z=>(z+7.5)/15*H;
 const cracks=Array.from({length:9},()=>{let x=rnd(0,W),at=rnd(40,H-40);const p=[[x,at]];for(let k=0;k<12;k++){x+=rnd(8,34);at+=rnd(-9,9);p.push([x,at])}return p});
 const stroke=(g,c,width)=>{g.strokeStyle=c;g.lineWidth=width;for(const p of cracks){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}};
 const color=cv(W,H,(g,w,h)=>{g.fillStyle=wet?'#34373f':'#484b52';g.fillRect(0,0,w,h);
  for(let i=0;i<30000;i++){const v=['#53575f','#3f4248','#4f535b','#62666d','#44474e'][Math.random()*5|0];g.fillStyle=v;g.globalAlpha=wet?.55:1;g.fillRect(rnd(0,w),rnd(0,h),2,2)}
  g.globalAlpha=1;
  blotch(g,w,h,16,20,.16,18,60);blotch(g,w,h,10,170,.07,20,60);
  for(const z of[-5.25,-1.75,1.75,5.25])for(const d of[-.7,.7]){g.fillStyle='rgba(15,16,20,.16)';g.fillRect(0,y(z+d)-7,w,14)}
  stroke(g,'rgba(18,19,22,.85)',2.2);
  const line=(z,c,dash,t=7)=>{g.fillStyle=c;if(dash)for(let x=0;x<w;x+=256)g.fillRect(x,y(z)-t/2,140,t);else g.fillRect(0,y(z)-t/2,w,t)};
  line(-7.05,'#cfd2cc',0,9);line(7.05,'#cfd2cc',0,9);line(-.17,'#c79a26');line(.17,'#c79a26');line(-3.5,'#c6c9c4',1);line(3.5,'#c6c9c4',1);
  for(let i=0;i<2500;i++){g.fillStyle='rgba(60,63,70,.6)';g.fillRect(rnd(0,w),rnd(0,h),2,2)}
  if(tr.snow){g.fillStyle='rgba(240,248,255,.4)';for(let i=0;i<900;i++)g.fillRect(rnd(0,w),rnd(0,h),rnd(4,34),2)}});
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
