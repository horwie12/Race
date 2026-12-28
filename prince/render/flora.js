// Trees, rock faces and far mountains
// ragged needle fringe wrapped round each pine tier; transparent below the tips
function needleTex(base,light,snow){return tex(cv(256,128,(g,w,h)=>{
 for(let x=0;x<w;x+=8){const tip=h*rnd(.72,1);g.fillStyle=base;g.beginPath();g.moveTo(x-6,0);g.lineTo(x+14,0);g.lineTo(x+4+rnd(-4,4),tip);g.closePath();g.fill()}
 g.fillStyle=base;g.fillRect(0,0,w,h*.45);
 for(let i=0;i<900;i++){const x=rnd(0,w),y=rnd(0,h*.82);g.strokeStyle=Math.random()<.5?light:'#0d2014';g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-6,6),y+rnd(4,11));g.stroke()}
 if(snow){g.fillStyle='#eef5fb';for(let i=0;i<160;i++){const x=rnd(0,w),y=rnd(0,h*.6);g.beginPath();g.ellipse(x,y,rnd(3,9),rnd(1.5,4),0,0,6.284);g.fill()}}}),true)}
function leafTex(colors){return tex(cv(256,256,(g,w,h)=>{
 for(let i=0;i<520;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*w*.45,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d*.9;
  g.fillStyle=colors[Math.random()*colors.length|0];g.save();g.translate(x,y);g.rotate(rnd(0,3.14));g.beginPath();g.ellipse(0,0,rnd(6,11),rnd(3,5),0,0,6.284);g.fill();g.restore()}}),true)}
const barkTex=tex(cv(64,256,(g,w,h)=>{g.fillStyle='#4b3626';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=['#2b1e14','#6a4e37','#3a2a1c'][i%3];g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(8,40))}}),true);
const cut=(map,o={})=>new T.MeshStandardMaterial({map,alphaTest:.45,side:T.DoubleSide,roughness:.95,...o});
const FLORA={bark:new T.MeshStandardMaterial({map:barkTex,roughness:1}),
 pine:[cut(needleTex('#1d452a','#3f7a45')),cut(needleTex('#285334','#5c9150'))],
 frost:cut(needleTex('#2b4a48','#6d968c',true)),
 leaf:[cut(leafTex(['#3c6b2c','#57872f','#2d5524','#76993a'])),cut(leafTex(['#6d7d2a','#a08a2c','#58702a','#c29a34']))]};
function pineTree(g,x,z,s,snowy){
 add(g,new T.CylinderGeometry(.07*s,.2*s,3.4*s,5),FLORA.bark,V(x,1.7*s,z));
 const m=snowy?FLORA.frost:FLORA.pine[Math.random()*2|0],turn=rnd(0,6);
 for(let k=0;k<4;k++)add(g,new T.ConeGeometry((1.55-k*.31)*s,(1.6-k*.08)*s,8,1,true),m,V(x,(1.4+k*.82)*s,z),[0,turn+k*1.3,0])}
function leafTree(g,x,z,s){
 add(g,new T.CylinderGeometry(.11*s,.22*s,2.4*s,5),FLORA.bark,V(x,1.2*s,z));
 for(const[dx,dz]of[[-.7,.2],[.6,-.3],[.1,.7]])rod(g,V(x,1.9*s,z),V(x+dx*s,3*s,z+dz*s),.06*s,FLORA.bark,.03*s);
 const m=FLORA.leaf[Math.random()<.75?0:1];
 for(let i=0;i<8;i++){const d=(i?rnd(.3,1.1):0)*s,a=i*2.4;add(g,new T.PlaneGeometry(2.1*s,2.1*s),m,V(x+Math.cos(a)*d,(3.1+rnd(-.5,.9))*s,z+Math.sin(a)*d),[rnd(-.4,.4),a+rnd(-.5,.5),rnd(-.3,.3)])}}
// ---------- rock faces
const rockMaps=(()=>{const h=cv(256,256,(g,w,h)=>{g.fillStyle=grey(128);g.fillRect(0,0,w,h);blotch(g,w,h,60,220,.55,6,22);blotch(g,w,h,60,20,.55,5,18);
  g.strokeStyle=grey(20);g.lineWidth=2;for(let i=0;i<26;i++){let x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd(-8,20);y+=rnd(-14,8);g.lineTo(x,y)}g.stroke()}speckle(g,w,h,2600,50,210,1,3)});
 const c=cv(256,256,(g,w,hh)=>{g.drawImage(h,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#b3a08c';g.fillRect(0,0,w,hh)});
 const map=tex(c,true),normal=normalFrom(h,4);map.repeat.set(5,1);normal.repeat.set(5,1);return{map,normal}})();
const cliffM=new T.MeshStandardMaterial({map:rockMaps.map,normalMap:rockMaps.normal,roughness:1,side:T.DoubleSide});
// a ragged wall the length of one road segment; its two ends match so segments join
function cliff(g,z,height,away){
 const geo=new T.PlaneGeometry(SEG,height,36,9),a=geo.attributes.position,w=6.283/SEG,p=[rnd(0,6),rnd(0,6),rnd(0,6)];
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),up=y/height+.5,u=x+SEG/2;
  const bulge=Math.sin(u*w*2+p[0]+up*2)*1.3+Math.sin(u*w*5+p[1]-up*5)*.8+Math.sin(u*w*11+p[2]+up*11)*.4;
  a.setXYZ(i,x,y+Math.sin(u*w*3+p[1])*up*height*.16,away*(up*up*4+bulge*(.35+up*.65)))}
 geo.computeVertexNormals();add(g,geo,cliffM,V(SEG/2,height/2-.4,z))}
// a distant peak with gullies, and snow on the high ground where the track has it
function mountain(g,x,z,h,color,cap,sides){
 const geo=new T.ConeGeometry(h*.85,h,sides,7),a=geo.attributes.position,c=new Float32Array(a.count*3),base=col(color),snow=col('#eef4ff'),p=rnd(0,6);
 for(let i=0;i<a.count;i++){const px=a.getX(i),y=a.getY(i),pz=a.getZ?a.getZ(i):0,up=y/h+.5,ang=Math.atan2(pz,px),rough=1+(Math.sin(ang*5+p+up*7)*.16+Math.sin(ang*11-p-up*13)*.09)*(1-up*.6);
  a.setXYZ(i,px*rough,y,pz*rough);
  const lit=.82+.3*Math.max(0,Math.sin(ang*2+p))+Math.sin(ang*9+up*20)*.07,k=cap&&up>.62+Math.sin(ang*7+p)*.08?snow:base;
  c[i*3]=(k.r||0)*lit;c[i*3+1]=(k.g||0)*lit;c[i*3+2]=(k.b||0)*lit}
 geo.setAttribute('color',new T.BufferAttribute(c,3));
 add(g,geo,new T.MeshBasicMaterial({vertexColors:true,fog:false}),V(x,h/2-6,z))}
