// Birds: flocks crossing the sky, big birds soaring, and some that take off from the verge as you come
const BIRDS=[];
// one bird pointing along +x: [x,y,z,flap,shade]; flap says how far that corner swings with the wingbeat
const BIRD=(()=>{const t=[],tri=(...v)=>t.push(...v);
 const nose=[.34,.02,0,0,.9],back=[0,.085,0,0,1],belly=[0,-.07,0,0,.75],rear=[-.26,.01,0,0,.85],l=[.02,0,.07,0,.9],r=[.02,0,-.07,0,.9];
 tri(nose,back,l);tri(nose,r,back);tri(back,rear,l);tri(back,r,rear);tri(nose,l,belly);tri(nose,belly,r);tri(belly,l,rear);tri(belly,rear,r);
 tri([.34,.03,.025,0,.55],[.44,0,0,0,.45],[.34,.03,-.025,0,.55]);
 tri([-.22,.01,.02,0,.8],[-.5,.01,.13,0,.6],[-.5,.01,-.13,0,.6]);tri([-.22,.01,.02,0,.8],[-.5,.01,-.13,0,.6],[-.22,.01,-.02,0,.8]);
 for(const s of[-1,1]){const a=[.13,.02,s*.06,0,.95],b=[-.1,.02,s*.06,0,.9],c=[.09,.02,s*.55,.55,.85],d=[-.14,.02,s*.55,.55,.75],tip=[-.14,.02,s*1.05,1.5,.4],e=[-.24,.02,s*.86,1.15,.45];
  tri(a,c,b);tri(b,c,d);tri(c,tip,d);tri(d,tip,e)}
 return t})();
function flock(kind,n,colour,span){
 const count=BIRD.length,pos=new Float32Array(n*count*3),col3=new Float32Array(n*count*3),base=col(colour);
 for(let i=0;i<n;i++)for(let k=0;k<count;k++){const sh=BIRD[k][4],at=(i*count+k)*3;col3[at]=base.r*sh;col3[at+1]=base.g*sh;col3[at+2]=base.b*sh}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col3,3));
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));mesh.frustumCulled=false;scene.add(mesh);REF.hide.push(mesh);
 const birds=Array.from({length:n},(_,i)=>({phase:rnd(0,6.3),rate:rnd(.85,1.15),size:span/2.1*rnd(.85,1.15),
  // flocks fly in a loose V, soaring birds circle far apart, perched ones are scattered along the verge
  dx:kind==='flock'?Math.ceil(i/2)*-1.5+rnd(-.6,.6):rnd(-7,7),dy:kind==='flock'?rnd(-.6,.6):rnd(-2,2),dz:kind==='flock'?Math.ceil(i/2)*(i%2?1:-1)*1.5+rnd(-.5,.5):rnd(-2.5,2.5)}));
 const f={kind,mesh,birds,t:rnd(0,20),x:0,y:0,z:0,side:1,gone:true};BIRDS.push(f);return f}
function makeBirds(tr){
 BIRDS.length=0;const snowy=!!tr.snow,dry=tr.id==='desert',town=tr.id==='city'||tr.id==='highway';
 const sky=snowy?'#23262e':town?'#e4e6ea':dry?'#3a2c22':tr.id==='mountain'?'#33291f':'#262a33';
 for(let i=0;i<2;i++){const f=flock('flock',town?9:7,sky,1.5);f.z=i?14:-12;f.y=9+i*4;f.x=me.x+45+i*55;f.side=i?-1:1}
 if(tr.id==='mountain'||dry||tr.id==='woods'){const f=flock('soar',3,dry?'#2a2019':'#4a3420',3.6);f.x=me.x+110;f.y=21;f.z=8}
 const ground=flock('ground',8,town?'#8d929c':snowy?'#1d2026':'#3b3026',.85);ground.x=me.x+55;ground.side=Math.random()<.5?1:-1}
function birdStep(dt){
 for(const f of BIRDS){f.t+=dt;const p=f.mesh.geometry.attributes.position.array,count=BIRD.length;let rise=0;
  if(f.kind==='flock'){f.x+=dt*7;f.z+=dt*f.side*2.2;if(f.x<me.x+6||f.x>me.x+190||Math.abs(f.z)>34){f.x=me.x+rnd(80,150);f.side=-Math.sign(f.z)||1;f.z=-f.side*rnd(16,30);f.y=rnd(7.5,14)}}
  else if(f.kind==='soar'){if(f.x<me.x+40)f.x=me.x+rnd(150,190);f.x+=dt*4}
  else{if(f.x<me.x-10){f.x=me.x+rnd(120,220);f.side=Math.random()<.5?1:-1;f.lift=0;f.up=false}
   if(!f.up&&f.x-me.x<30){f.up=true;f.lift=0}if(f.up)f.lift+=dt;rise=f.lift||0}
  f.mesh.visible=f.x-me.x<200;
  for(let i=0;i<f.birds.length;i++){const b=f.birds[i];let x=f.x+b.dx,y=f.y+b.dy,z=f.z+b.dz,head=f.kind==='flock'?Math.atan2(f.side*2.2,7):0,wing,tilt=0;
   if(f.kind==='flock'){const beat=f.t*9*b.rate+b.phase,gliding=Math.sin(f.t*.9+b.phase)>.55;wing=gliding?.12:Math.sin(beat)*.62;y+=Math.sin(beat+1.6)*.05}
   else if(f.kind==='soar'){const a=f.t*.35+i*2.1;x=f.x+Math.cos(a)*(9+i*3);z=f.z+Math.sin(a)*(9+i*3);y=f.y+i*1.8;head=a+1.5708;tilt=.35;wing=.14+Math.sin(f.t*3+b.phase)*.04}
   else{const go=Math.max(0,rise-i*.07);x=f.x+b.dx+go*(9+b.dy);z=f.side*(9.4+b.dz*.45+go*(3+b.dy));y=.12+go*(3.4+b.dy*.5)+go*go*.8;
    head=go?Math.atan2(f.side*3,9):b.phase;wing=go?Math.sin(f.t*19*b.rate+b.phase)*.95:-.32}
   const c=Math.cos(head),sn=Math.sin(head),s=b.size,perched=f.kind==='ground'&&wing<0&&!f.up,peck=perched?Math.max(0,Math.sin(f.t*4+b.phase*3))*.09:0;
   for(let k=0;k<count;k++){const v=BIRD[k],at=(i*count+k)*3;let vx=v[0],vy=v[1]+v[3]*wing,vz=v[2]*(perched&&v[3]?.16:1-v[3]*Math.abs(wing)*.12);
    if(perched){if(v[3]){vy=v[1]+.03;vx-=.08}if(vx>.2)vy-=peck}
    vy+=vz*tilt;p[at]=x+(vx*c-vz*sn)*s;p[at+1]=y+vy*s;p[at+2]=z+(vx*sn+vz*c)*s}}
  f.mesh.geometry.attributes.position.needsUpdate=true}}
