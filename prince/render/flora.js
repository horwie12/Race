// Trees, rock faces and far mountains
// ragged needle fringe wrapped round each pine tier; transparent below the tips
function needleTex(base,light,snow){return tex(cv(512,256,(g,w,h)=>{
 // hanging sprigs, each a stem bristling with needles; the gaps between them stay clear
 const sprig=(x,len,c,width)=>{const bend=rnd(-14,14);g.strokeStyle=c;g.lineWidth=width;g.beginPath();
  for(let y=0;y<len;y+=3.2){const px=x+bend*y/len,half=(1-y/len)*17+4;for(const s of[-1,1]){g.moveTo(px,y);g.lineTo(px+s*half*rnd(.6,1),y+rnd(5,11))}}g.stroke()};
 g.fillStyle=base;g.fillRect(0,0,w,h*.34);
 for(let x=0;x<=w;x+=20)sprig(x+rnd(-6,6),h*rnd(.66,.97),base,2.6);
 for(let x=10;x<=w;x+=26)sprig(x+rnd(-8,8),h*rnd(.4,.8),light,1.5);
 for(let i=0;i<60;i++)sprig(rnd(0,w),h*rnd(.15,.45),Math.random()<.5?light:'#0b1a10',1.3);
 if(snow){g.fillStyle='#eef5fb';for(let i=0;i<300;i++){const x=rnd(0,w),y=rnd(0,h*.55);g.beginPath();g.ellipse(x,y,rnd(4,13),rnd(2,5),0,0,6.284);g.fill()}}}),true)}
function leafTex(colors){return tex(cv(256,256,(g,w,h)=>{
 for(let i=0;i<520;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*w*.45,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d*.9;
  g.fillStyle=colors[Math.random()*colors.length|0];g.save();g.translate(x,y);g.rotate(rnd(0,3.14));g.beginPath();g.ellipse(0,0,rnd(6,11),rnd(3,5),0,0,6.284);g.fill();g.restore()}}),true)}
const barkTex=tex(cv(64,256,(g,w,h)=>{g.fillStyle='#4b3626';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=['#2b1e14','#6a4e37','#3a2a1c'][i%3];g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(8,40))}}),true);
const cut=(map,o={})=>new T.MeshStandardMaterial({map,alphaTest:.45,side:T.DoubleSide,roughness:.95,...o});
const FLORA={bark:new T.MeshStandardMaterial({map:barkTex,roughness:1}),
 pine:[cut(needleTex('#1d452a','#3f7a45')),cut(needleTex('#285334','#5c9150'))],
 frost:cut(needleTex('#2b4a48','#6d968c',true)),
 leaf:[cut(leafTex(['#3c6b2c','#57872f','#2d5524','#76993a'])),cut(leafTex(['#6d7d2a','#a08a2c','#58702a','#c29a34']))]};
// one whorl of branches: a skirt whose rim dips and reaches out unevenly
function whorl(r,h){const geo=new T.ConeGeometry(r,h,11,1,true),p=geo.attributes.position,a=rnd(0,9);
 for(let i=0;i<p.count;i++)if(p.getY(i)<0){const ang=Math.atan2(p.getZ(i),p.getX(i)),k=1+Math.sin(ang*5+a)*.2+Math.sin(ang*9-a)*.12;p.setXYZ(i,p.getX(i)*k,p.getY(i)-(Math.sin(ang*4+a)+1)*h*.12,p.getZ(i)*k)}
 return geo}
function pineTree(g,x,z,s,snowy){
 add(g,new T.CylinderGeometry(.05*s,.22*s,4.4*s,6,1,true),FLORA.bark,V(x,2.2*s,z));
 const m=snowy?FLORA.frost:FLORA.pine[Math.random()*2|0],turn=rnd(0,6),tall=rnd(.9,1.15);
 for(let k=0;k<7;k++)add(g,whorl((1.6-k*.2)*s,(1.25-k*.07)*s),m,V(x,(1.3+k*.53)*s*tall,z),[0,turn+k*2.4,0])}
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
 const geo=new T.ConeGeometry(h*.85,h,Math.round(sides*1.6),12),a=geo.attributes.position,c=new Float32Array(a.count*3),base=col(color),snow=col('#eef4ff'),p=rnd(0,6);
 for(let i=0;i<a.count;i++){const px=a.getX(i),y=a.getY(i),pz=a.getZ?a.getZ(i):0,up=y/h+.5,ang=Math.atan2(pz,px),
   rough=1+(Math.sin(ang*4+p+up*5)*.2+Math.sin(ang*9-p-up*11)*.11+Math.sin(ang*17+up*23+p)*.06)*(1-up*.75)+Math.sin(up*19+p+ang*2)*.035;
  // broad shoulders and a sharp summit, not a straight-sided cone
  const bow=1-Math.sin(up*3.1416)*.14;a.setXYZ(i,px*rough*bow,y+Math.sin(ang*7+p)*h*.035*(1-up),pz*rough*bow);
  const gully=Math.sin(ang*13+p+Math.sin(up*9)*1.5),lit=.8+.26*Math.max(0,Math.sin(ang*2+p))+gully*.09+Math.sin(ang*23+up*31)*.05,k=cap&&up+gully*.07>.6+Math.sin(ang*7+p)*.09?snow:base;
  c[i*3]=(k.r||0)*lit;c[i*3+1]=(k.g||0)*lit;c[i*3+2]=(k.b||0)*lit}
 geo.setAttribute('color',new T.BufferAttribute(c,3));
 add(g,geo,new T.MeshBasicMaterial({vertexColors:true,fog:false}),V(x,h/2-6,z))}
