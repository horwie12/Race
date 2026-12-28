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

function roadMaps(tr,wet){
 const line=(g,w,h,z,c,dash)=>{g.fillStyle=c;const y=(z+7.5)/15*h;if(dash)for(let x=0;x<w;x+=128)g.fillRect(x,y-3,70,6);else g.fillRect(0,y-3,w,6)};
 const lines=(g,w,h,c,yellow)=>{line(g,w,h,-7.1,c);line(g,w,h,7.1,c);line(g,w,h,-.18,yellow);line(g,w,h,.18,yellow);line(g,w,h,-3.5,c,1);line(g,w,h,3.5,c,1)};
 const color=cv(512,512,(g,w,h)=>{g.fillStyle=tr.road;g.fillRect(0,0,w,h);
  for(let i=0;i<14000;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*.12})`;g.fillRect(rnd(0,w),rnd(0,h),2,2)}
  blotch(g,w,h,14,0,.22,14,44);for(const z of[-5.25,-1.75,1.75,5.25])for(const d of[-.7,.7]){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(0,(z+d+7.5)/15*h-6,w,12)}
  lines(g,w,h,'#eee','#ffc21a');speckle(g,w,h,1400,30,90,1,2);
  if(tr.snow){g.fillStyle='#fff5';for(let i=0;i<500;i++)g.fillRect(rnd(0,w),rnd(0,h),rnd(4,30),2)}});
 const height=cv(512,512,(g,w,h)=>{g.fillStyle=grey(128);g.fillRect(0,0,w,h);speckle(g,w,h,9000,60,200,1,3);lines(g,w,h,grey(170),grey(170));
  g.strokeStyle=grey(40);g.lineWidth=1.5;for(let i=0;i<14;i++){let x=rnd(0,w),y=rnd(20,h-20);g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=rnd(4,22);y+=rnd(-9,9);g.lineTo(x,y)}g.stroke()}});
 const rough=cv(512,512,(g,w,h)=>{g.fillStyle=grey(wet?95:215);g.fillRect(0,0,w,h);speckle(g,w,h,2500,wet?70:170,wet?140:255,2,5);
  lines(g,w,h,grey(wet?60:130),grey(wet?60:130));
  if(wet){blotch(g,w,h,22,8,.98,14,40)}else blotch(g,w,h,10,150,.6,16,40)});
 const map=tex(color,true),normal=normalFrom(height,wet?.9:2.4),roughness=tex(rough);map.repeat.set(3,1);
 return{map,normal,roughness}}
function groundMaps(tr,wet){
 const map=noise(tr.ground,9000,.22,512);
 const height=cv(256,256,(g,w,h)=>{g.fillStyle=grey(128);g.fillRect(0,0,w,h);blotch(g,w,h,90,220,.55,4,16);blotch(g,w,h,90,30,.45,4,14);speckle(g,w,h,2500,40,230,1,3)});
 const normal=normalFrom(height,tr.snow?1.4:3);map.repeat.set(6,10);
 return{map,normal}}

// building front: windows are smooth glass, lit ones glow
function facadeMaps(base,lit){const W=256,H=512,win=[];for(let y=14;y<H-70;y+=44)for(let x=12;x<W-20;x+=40)win.push([x,y,Math.random()<lit]);
 const awning=['#b3202a','#1c6b4e','#24427a'][Math.random()*3|0];
 const color=cv(W,H,(g)=>{g.fillStyle=base;g.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=8){g.fillStyle='#0002';g.fillRect(0,y,W,1);for(let x=(y/8%2)*10;x<W;x+=20)g.fillRect(x,y,1,8)}
  for(let i=0;i<2500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.12})`;g.fillRect(rnd(0,W),rnd(0,H),2,3)}
  for(let y=14;y<H-70;y+=44){g.fillStyle='#0004';g.fillRect(0,y+34,W,5)}
  for(const[x,y,on]of win){const gr=g.createLinearGradient(x,y,x+28,y+32);gr.addColorStop(0,on?'#ffe7a8':'#9cc4e0');gr.addColorStop(1,on?'#d99b45':'#1d3146');
   g.fillStyle='#20242c';g.fillRect(x-2,y-2,32,36);g.fillStyle=gr;g.fillRect(x,y,28,32);g.fillStyle='#20242c';g.fillRect(x+13,y,2,32);g.fillStyle='#d8d4c8';g.fillRect(x-3,y+34,34,3)}
  g.fillStyle='#14161c';g.fillRect(0,H-62,W,62);for(let x=8;x<W;x+=64){g.fillStyle='#ffd89a';g.fillRect(x,H-48,50,48);g.fillStyle='#3a2a18';g.fillRect(x+23,H-48,3,48)}
  g.fillStyle=awning;g.fillRect(0,H-66,W,12)});
 const glow=cv(W,H,(g)=>{g.fillStyle='#000';g.fillRect(0,0,W,H);for(const[x,y,on]of win)if(on){g.fillStyle='#ffc978';g.fillRect(x,y,13,32);g.fillRect(x+15,y,13,32)}
  for(let x=8;x<W;x+=64){g.fillStyle='#ffb860';g.fillRect(x,H-48,23,48);g.fillRect(x+26,H-48,24,48)}});
 const rough=cv(W,H,(g)=>{g.fillStyle=grey(220);g.fillRect(0,0,W,H);speckle(g,W,H,900,170,255,2,6);g.fillStyle=grey(20);for(const[x,y]of win)g.fillRect(x,y,28,32);g.fillRect(0,H-48,W,48)});
 const height=cv(W,H,(g)=>{g.fillStyle=grey(160);g.fillRect(0,0,W,H);for(let y=0;y<H;y+=8){g.fillStyle=grey(120);g.fillRect(0,y,W,1)}
  for(const[x,y]of win){g.fillStyle=grey(230);g.fillRect(x-3,y-3,34,40);g.fillStyle=grey(40);g.fillRect(x,y,28,32);g.fillStyle=grey(110);g.fillRect(x+13,y,2,32)}});
 return{map:tex(color,true),glow:tex(glow,true),rough:tex(rough),normal:normalFrom(height,2.5)}}
