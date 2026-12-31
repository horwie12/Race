// Painted PBR maps (colour, normal, roughness, glow), made in code
function cv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
function tex(c,srgb){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
// turns a grey height picture into a normal map
function normalFrom(c,strength){const w=c.width,h=c.height,src=c.getContext('2d').getImageData(0,0,w,h).data;
 return tex(cv(w,h,g=>{const out=g.createImageData(w,h),d=out.data,at=(x,y)=>src[(((y+h)%h)*w+(x+w)%w)*4]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(at(x-1,y)-at(x+1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;
   d[i]=(dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255}
  g.putImageData(out,0,0)}))}
const grey=v=>`rgb(${v},${v},${v})`;
function speckle(g,w,h,n,lo,hi,a,b){for(let i=0;i<n;i++){g.fillStyle=grey(rnd(lo,hi)|0);const s=rnd(a,b),x=rnd(0,w),y=rnd(0,h);for(const ox of[0,-w,w])for(const oy of[0,-h,h])if(x+ox<w&&x+ox+s>0&&y+oy<h&&y+oy+s>0)g.fillRect(x+ox,y+oy,s,s)}}
// soft round patches that wrap at the edges
function blotch(g,w,h,n,value,alpha,a,b){for(let i=0;i<n;i++){const r=rnd(a,b),x=rnd(0,w),y=rnd(0,h),sx=rnd(1,2.6);
 for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(x+ox,y+oy);g.scale(sx,1);const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(${value},${value},${value},${alpha})`);gr.addColorStop(.7,`rgba(${value},${value},${value},${alpha*.8})`);gr.addColorStop(1,`rgba(${value},${value},${value},0)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,6.284);g.fill();g.restore()}}}

// brushed metal and leather grain shared by the motorcycles and riders
const brushed=tex(cv(128,128,(g,w,h)=>{g.fillStyle=grey(200);g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=grey(rnd(140,255)|0);g.fillRect(rnd(-30,w),rnd(0,h),rnd(10,60),1)}}));
const grainN=normalFrom(cv(128,128,(g,w,h)=>{g.fillStyle=grey(128);g.fillRect(0,0,w,h);speckle(g,w,h,2200,40,220,1,3)}),1.6);grainN.repeat.set(3,3);

// Real tarmac: fine stone chips, polished wheel tracks, repairs, tar-sealed cracks and worn paint.
// o.px = picture pixels per metre along the road
function asphalt(W,H,tr,wet,o){
 const y=z=>(z+7.5)/15*H,py=H/15;
 // the same repairs and cracks go into colour, height and shine
 const patches=Array.from({length:2},()=>({x:rnd(0,W*.8),z:[-5.25,-1.75,1.75,5.25][Math.random()*4|0]+rnd(-.5,.5),w:rnd(.8,2.2)*o.px,h:rnd(.6,1.3)*py,edge:Array.from({length:12},()=>rnd(.75,1.2))}));
 const blob=(g,q)=>{g.beginPath();q.edge.forEach((k,i)=>{const a=i/12*6.283,px=q.x+Math.cos(a)*q.w/2*k,qy=y(q.z)+Math.sin(a)*q.h/2*k;i?g.lineTo(px,qy):g.moveTo(px,qy)});g.closePath()};
 const cracks=Array.from({length:7},()=>{let x=rnd(0,W),at=rnd(30,H-30);const across=Math.random()<.35,p=[[x,at]];
  for(let k=0;k<10;k++){x+=across?rnd(-4,4):rnd(5,18);at+=across?rnd(4,14):rnd(-3,3);p.push([x,at])}return p});
 const stroke=(g,c,width)=>{g.strokeStyle=c;g.lineWidth=width;g.lineJoin=g.lineCap='round';for(const p of cracks){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}};
 // stone chips are about the same size on the road whatever the picture's shape
 const chips=(g,n,colors,alpha,size)=>{for(let i=0;i<n;i++){g.fillStyle=colors[Math.random()*colors.length|0];g.globalAlpha=alpha*rnd(.5,1);g.fillRect(rnd(0,W),rnd(0,H),size*rnd(.7,1.6),size*rnd(.6,1.3))}g.globalAlpha=1};
 const marks=(g,white,yellow,extra)=>{const line=(z,c,dash,t)=>{g.fillStyle=c;if(dash)for(let x=0;x<W;x+=o.dash)g.fillRect(x,y(z)-t/2,o.dashOn,t);else g.fillRect(0,y(z)-t/2,W,t)};
  const t=.15*py;for(const z of o.edge)line(z,white,0,t*1.15);line(-.16,yellow,0,t*.8);line(.16,yellow,0,t*.8);line(-3.5,white,1,t);line(3.5,white,1,t);if(extra)extra(line,t)};
 const paint=cv(W,H,g=>{marks(g,o.white,o.yellow);
  // paint wears off chip by chip, most where tyres cross it
  g.globalCompositeOperation='destination-out';chips(g,5200,['#000'],.95,2.2);blotch(g,W,H,26,0,.55,4,16);g.globalCompositeOperation='source-over'});
 const color=cv(W,H,g=>{g.fillStyle=o.base;g.fillRect(0,0,W,H);
  blotch(g,W,H,20,20,.16,20,70);blotch(g,W,H,14,190,.06,24,80);
  chips(g,42000,['#77797f','#26282c','#8b877e','#1c1d20','#62646b','#9a9a98'],wet?.28:.5,1.7);
  // tyres polish two tracks in every lane and leave a dark stripe of oil between them
  for(const z of[-5.25,-1.75,1.75,5.25]){for(const d of[-.75,.75]){const gr=g.createLinearGradient(0,y(z+d)-.45*py,0,y(z+d)+.45*py);gr.addColorStop(0,'rgba(14,15,18,0)');gr.addColorStop(.5,'rgba(14,15,18,.2)');gr.addColorStop(1,'rgba(14,15,18,0)');g.fillStyle=gr;g.fillRect(0,y(z+d)-.45*py,W,.9*py)}
   for(let i=0;i<46;i++){g.fillStyle='rgba(8,8,10,'+rnd(.06,.2)+')';g.beginPath();g.ellipse(rnd(0,W),y(z)+rnd(-.2,.2)*py,rnd(3,16),rnd(1,3.5),0,0,6.284);g.fill()}}
  for(const q of patches){blob(g,q);g.fillStyle='rgba(22,23,27,.2)';g.fill();g.strokeStyle='rgba(8,9,11,.3)';g.lineWidth=1.5;g.stroke()}
  stroke(g,'rgba(12,13,15,.5)',1.4);
  g.globalAlpha=.92;g.drawImage(paint,0,0);g.globalAlpha=1;chips(g,7000,['#2c2e32','#55565a'],.35,1.5);
  // grit washed to the sides
  for(let i=0;i<1600;i++){const s=i%2?1:-1;g.fillStyle=['#8d816c','#6f6555','#a39a86'][i%3];g.globalAlpha=rnd(.2,.7);g.fillRect(rnd(0,W),y(s*(7.45-Math.pow(Math.random(),2)*.6)),rnd(1,3),rnd(1,3))}g.globalAlpha=1;
  if(tr.snow){g.fillStyle='rgba(240,248,255,.4)';for(let i=0;i<900;i++)g.fillRect(rnd(0,W),rnd(0,H),rnd(4,34),2)}});
 const height=cv(W,H,g=>{g.fillStyle=grey(128);g.fillRect(0,0,W,H);chips(g,26000,[grey(60),grey(200),grey(90),grey(175)],.75,2);
  for(const q of patches){blob(g,q);g.fillStyle='rgba(150,150,150,.6)';g.fill()}stroke(g,grey(45),1.8);
  g.globalAlpha=.4;g.drawImage(paint,0,0);g.globalAlpha=1});
 const rough=cv(W/2,H/2,g=>{const w=W/2,h=H/2;g.fillStyle=grey(wet?95:222);g.fillRect(0,0,w,h);speckle(g,w,h,2500,wet?70:180,wet?140:255,1,3);
  g.scale(.5,.5);for(const z of[-5.25,-1.75,1.75,5.25])for(const d of[-.75,.75]){g.fillStyle=wet?'rgba(30,30,30,.4)':'rgba(170,170,170,.3)';g.fillRect(0,y(z+d)-.3*py,W,.6*py)}
  for(const q of patches){blob(g,q);g.fillStyle=wet?'rgba(70,70,70,.4)':'rgba(190,190,190,.4)';g.fill()}
  marks(g,grey(wet?60:140),grey(wet?60:140));stroke(g,grey(wet?40:120),2.4);
  g.setTransform(1,0,0,1,0,0);if(wet)blotch(g,w,h,22,8,.98,8,24);else blotch(g,w,h,8,150,.4,8,20)});
 return{map:tex(color,true),normal:normalFrom(height,wet?.8:1.7),roughness:tex(rough)}}
function groundMaps(tr,wet){
 const map=noise(tr.ground,9000,.22,512);
 const height=cv(256,256,(g,w,h)=>{g.fillStyle=grey(128);g.fillRect(0,0,w,h);blotch(g,w,h,90,220,.55,4,16);blotch(g,w,h,90,30,.45,4,14);speckle(g,w,h,2500,40,230,1,3)});
 const normal=normalFrom(height,tr.snow?1.4:3);map.repeat.set(6,10);
 return{map,normal}}

// One building front, four bays wide and four floors high. The same drawing gives colour, night glow, shine and relief.
const STOREY=3.2;
function facadeMaps(o){const W=512,H=512,bay=W/4,floor=H/4,win=[];
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const glass=o.kind==='curtain',wide=o.kind==='ribbon';
  win.push({x:i*bay+(glass?3:wide?5:34),y:j*floor+(glass?4:wide?34:24),w:glass?bay-6:wide?bay-10:bay-68,h:glass?floor-22:wide?floor-66:floor-48,on:Math.random()<o.lit,blind:Math.random()<.45?rnd(.2,.75):0,curtain:Math.random()<.35,ac:!glass&&!wide&&Math.random()<.16})}
 const stains=Array.from({length:22},()=>[rnd(0,W),Math.floor(rnd(0,4))*floor+floor-18,rnd(3,9),rnd(20,70)]);
 const color=cv(W,H,g=>{g.fillStyle=o.wall;g.fillRect(0,0,W,H);
  if(o.kind==='brick'){for(let y=0;y<H;y+=8)for(let x=(y/8%2)*-9;x<W;x+=18){g.fillStyle=['rgba(0,0,0,.14)','rgba(255,220,190,.1)','rgba(60,10,0,.14)','rgba(0,0,0,0)'][Math.random()*4|0];g.fillRect(x,y,17,7);g.fillStyle='rgba(225,210,190,.38)';g.fillRect(x+17,y,1,8);g.fillRect(x,y+7,18,1)}}
  else if(o.kind==='stone'){for(let y=0;y<H;y+=21)for(let x=(y/21%2)*-22;x<W;x+=46){g.fillStyle=['rgba(0,0,0,.07)','rgba(255,250,230,.09)','rgba(0,0,0,0)'][Math.random()*3|0];g.fillRect(x,y,45,20);g.fillStyle='rgba(70,60,45,.28)';g.fillRect(x+45,y,1,21);g.fillRect(x,y+20,46,1)}}
  else if(o.kind!=='curtain'){blotch(g,W,H,40,60,.12,10,40);blotch(g,W,H,30,220,.08,10,40)}
  speckle(g,W,H,2600,50,200,1,2);
  // rain streaks below the sills and floor slabs
  for(const[x,y,w,h]of stains){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(25,22,20,.3)');gr.addColorStop(1,'rgba(25,22,20,0)');g.fillStyle=gr;g.fillRect(x,y,w,h)}
  for(let j=0;j<4;j++){const y=j*floor;g.fillStyle=o.slab;g.fillRect(0,y+floor-14,W,14);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,y+floor-14,W,2);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y+floor-2,W,2)}
  for(const q of win){const{x,y,w,h}=q;
   if(o.kind!=='curtain'){g.fillStyle=o.trim;g.fillRect(x-6,y-9,w+12,h+15);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-2,y-2,w+4,h+4)}
   const gr=g.createLinearGradient(x,y,x+w*.4,y+h);
   if(q.on){gr.addColorStop(0,'#ffe9b4');gr.addColorStop(1,'#c88a46')}else{gr.addColorStop(0,o.sky);gr.addColorStop(.45,'#3c5670');gr.addColorStop(1,'#16222f')}
   g.fillStyle=gr;g.fillRect(x,y,w,h);
   // what is inside: blinds, curtains, and the sky sliding across the glass
   if(q.blind){g.fillStyle=q.on?'rgba(150,100,50,.55)':'rgba(205,200,185,.75)';for(let by=y+2;by<y+h*q.blind;by+=5)g.fillRect(x+1,by,w-2,3)}
   else if(q.curtain){g.fillStyle=q.on?'rgba(160,70,40,.6)':'rgba(170,150,130,.6)';for(const e of[0,1]){g.beginPath();g.moveTo(e?x+w:x,y);g.lineTo(e?x+w*.62:x+w*.38,y);g.quadraticCurveTo(e?x+w*.85:x+w*.15,y+h*.6,e?x+w*.9:x+w*.1,y+h);g.lineTo(e?x+w:x,y+h);g.fill()}}
   g.fillStyle='rgba(215,235,255,'+(q.on?.08:.17)+')';g.beginPath();g.moveTo(x+w*.15,y);g.lineTo(x+w*.55,y);g.lineTo(x+w*.2,y+h);g.lineTo(x,y+h);g.lineTo(x,y+h*.4);g.fill();
   g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x,y,w,5);g.fillRect(x,y,4,h);
   g.fillStyle=o.frame;const bars=o.kind==='ribbon'?3:1;for(let k=1;k<=bars;k++)g.fillRect(x+w*k/(bars+1)-1.5,y,3,h);g.fillRect(x,y+h*.3,w,2);g.strokeStyle=o.frame;g.lineWidth=3;g.strokeRect(x,y,w,h);
   if(o.kind!=='curtain'){g.fillStyle=o.trim;g.fillRect(x-9,y+h+4,w+18,7);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-7,y+h+11,w+14,4)}
   if(q.ac){g.fillStyle='#cfd2d4';g.fillRect(x+w-30,y+h+9,32,20);g.strokeStyle='#73787e';g.lineWidth=1.5;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x+w-26,y+h+13+k*3);g.lineTo(x+w-8,y+h+13+k*3);g.stroke()}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+w-28,y+h+29,30,6)}}
  if(o.kind==='curtain'){g.fillStyle=o.frame;for(let i=0;i<=4;i++)g.fillRect(i*bay-3,0,6,H)}
  else for(let i=0;i<=4;i+=2){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(i*bay-2,0,4,H)}});
 const glow=cv(W/2,H/2,g=>{g.fillStyle='#000';g.fillRect(0,0,W,H);g.scale(.5,.5);for(const q of win)if(q.on){g.fillStyle='#e8ae64';g.fillRect(q.x+2,q.y+(q.blind?q.h*q.blind:2),q.w-4,q.h*(1-q.blind)-4);if(q.blind){g.fillStyle='#4a3418';g.fillRect(q.x+2,q.y+2,q.w-4,q.h*q.blind)}g.fillStyle='#000';g.fillRect(q.x+q.w/2-2,q.y,4,q.h)}});
 const rough=cv(W/2,H/2,g=>{g.fillStyle=grey(o.kind==='curtain'?120:225);g.fillRect(0,0,W,H);g.scale(.5,.5);g.fillStyle=grey(16);for(const q of win)g.fillRect(q.x,q.y,q.w,q.h)});
 const height=cv(W/2,H/2,g=>{g.fillStyle=grey(150);g.fillRect(0,0,W,H);g.scale(.5,.5);
  if(o.kind==='brick'){g.fillStyle=grey(120);for(let y=0;y<H;y+=8)g.fillRect(0,y,W,2)}
  g.fillStyle=grey(215);for(let j=0;j<4;j++)g.fillRect(0,j*floor+floor-14,W,14);
  for(const q of win){g.fillStyle=grey(235);if(o.kind!=='curtain'){g.fillRect(q.x-6,q.y-9,q.w+12,q.h+15);g.fillRect(q.x-9,q.y+q.h+4,q.w+18,7)}g.fillStyle=grey(45);g.fillRect(q.x,q.y,q.w,q.h);g.fillStyle=grey(150);g.fillRect(q.x+q.w/2-2,q.y,4,q.h)}});
 return{map:tex(color,true),glow:tex(glow,true),rough:tex(rough),normal:normalFrom(height,2.4)}}
// Shop fronts for the ground floor: three shops to a picture
function shopMaps(awnings){const W=512,H=256,names=['CAFE','MOTO','BOOKS','BAKERY','MARKET','DINER','PHARMACY','TYRES'],first=Math.random()*names.length|0;
 const glowing=[];
 const color=cv(W,H,g=>{g.fillStyle='#4a4640';g.fillRect(0,0,W,H);speckle(g,W,H,1500,40,160,1,3);
  for(let i=0;i<3;i++){const x=i*W/3+10,w=W/3-20;
   g.fillStyle=awnings[i];g.fillRect(x-4,34,w+8,34);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-4,62,w+8,6);
   g.fillStyle='#f4ead2';g.font='700 22px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(names[(first+i*3)%names.length],x+w/2,51,w-8);
   g.fillStyle='#1c1d20';g.fillRect(x,76,w,H-76-12);
   const gr=g.createLinearGradient(0,80,0,H-14);gr.addColorStop(0,'#f1c98a');gr.addColorStop(1,'#7c5432');g.fillStyle=gr;g.fillRect(x+6,82,w*.62,H-112);g.fillRect(x+w*.68,82,w*.28,H-96);
   for(let k=0;k<26;k++){g.fillStyle='rgba('+[60,20,30].map(v=>v+rnd(0,120)|0)+',.75)';g.fillRect(x+10+rnd(0,w*.52),rnd(120,H-44),rnd(6,15),rnd(8,26))}
   g.fillStyle='#22242a';g.fillRect(x+6+w*.31,82,4,H-112);g.fillRect(x+w*.82,82,3,H-96);g.fillStyle='#d8b35a';g.fillRect(x+w*.71,170,6,4);
   g.fillStyle='rgba(220,240,255,.2)';g.beginPath();g.moveTo(x+14,82);g.lineTo(x+52,82);g.lineTo(x+20,H-30);g.lineTo(x+8,H-30);g.fill();
   glowing.push([x+6,82,w*.62,H-112],[x+w*.68,82,w*.28,H-96])}
  g.fillStyle='#8b857c';g.fillRect(0,H-12,W,12);g.fillStyle='#b4ada2';g.fillRect(0,0,W,16);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,16,W,5)});
 const glow=cv(W/2,H/2,g=>{g.fillStyle='#000';g.fillRect(0,0,W,H);g.scale(.5,.5);g.globalAlpha=.75;for(const[x,y,w,h]of glowing)g.drawImage(color,x,y,w,h,x,y,w,h)});
 return{map:tex(color,true),glow:tex(glow,true)}}
