// Painted signs and FAVEZY / $NATIVECTO adverts
// ---------- textures
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const flat=(tex,o={})=>new T.MeshBasicMaterial({map:tex,...o});
const signCache={};
// text on the back of a board reads the right way round, not mirrored
function readable(m){m.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec2 suv=gl_FrontFacing?vUv:vec2(1.-vUv.x,vUv.y);vec4 texelColor=mapTexelToLinear(texture2D(map,suv));diffuseColor*=texelColor;')};return m}
const STYLES=[['#ffc21a','#140e00','#7a4b00','PRINCE OF THE ROAD'],['#08121f','#36e8b0','#ffffff','RIDE THE FUTURE'],['#0b0b10','#ffc21a','#ffffff','GRAND PRIX'],['#36e8b0','#04140f','#0d4a39','JOIN THE CTO']];
// every billboard carries both names. kind: 'board', 'banner' (long and low) or 'tall'
// bolts in the corners and a wet glare across the face
function finish2(g,w,h){const glare=g.createLinearGradient(0,0,w*.6,h);glare.addColorStop(.3,'rgba(255,255,255,0)');glare.addColorStop(.45,'rgba(255,255,255,.13)');glare.addColorStop(.55,'rgba(255,255,255,0)');g.fillStyle=glare;g.fillRect(0,0,w,h);
 for(const x of[22,w-22])for(const y of[22,h-22]){g.fillStyle='#3a3f47';g.beginPath();g.arc(x,y,7,0,6.284);g.fill();g.fillStyle='#d9dee6';g.beginPath();g.arc(x-1.5,y-1.5,3.5,0,6.284);g.fill()}
 g.strokeStyle='rgba(235,245,255,.22)';g.lineWidth=1.5;for(let i=0;i<40;i++){const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x-1,y+rnd(4,14));g.stroke()}}
const roadSigns={};
function roadSign(aspect){return roadSigns[aspect]||(roadSigns[aspect]=readable(flat(canvas(Math.round(192*aspect),192,(g,w,h)=>{
 g.fillStyle='#0f6b45';g.fillRect(0,0,w,h);g.strokeStyle='#f4f7f5';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.textBaseline='middle';
 const line=(a,b,y)=>{g.fillStyle='#fff';g.font='700 '+Math.min(50,w/17)+'px Arial,Helvetica,sans-serif';g.textAlign='left';g.fillText(a,48,y,w*.68);g.textAlign='right';g.fillText(b,w-48,y,w*.24)};
 line('FAVEZY CITY','2 km',h*.34);line('NATIVECTO  EXIT 7','↗',h*.7);g.fillRect(46,h*.515,w-92,3);finish2(g,w,h)}),{side:T.DoubleSide})))}
function sign(style,kind='board',foot,aspect){const k=style+kind+(foot||'')+(aspect||'');if(signCache[k])return signCache[k];
 const[bg,main,second,motto]=STYLES[style%4],[w0,H]={board:[512,208],banner:[1024,144],tall:[256,448]}[kind],W=aspect?Math.round(H*aspect):w0;
 return signCache[k]=readable(flat(canvas(W,H,(g,w,h)=>{
  const shade=g.createLinearGradient(0,0,0,h);shade.addColorStop(0,'rgba(255,255,255,.16)');shade.addColorStop(.5,'rgba(255,255,255,0)');shade.addColorStop(1,'rgba(0,0,0,.28)');
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=shade;g.fillRect(0,0,w,h);g.strokeStyle=main;g.lineWidth=8;g.strokeRect(9,9,w-18,h-18);
  g.textAlign='center';g.textBaseline='middle';
  const write=(t,x,y,size,max,c)=>{g.fillStyle=c;do{g.font='italic 900 '+size+'px Impact,Arial Black,sans-serif';size-=3}while(g.measureText(t).width>max&&size>18);g.fillText(t,x,y)};
  if(kind==='banner'){write('FAVEZY',w*.25,h/2,96,w*.44,main);write('$NATIVECTO',w*.73,h/2,96,w*.46,second);g.fillStyle=main;g.fillRect(w*.475,h*.26,7,h*.48)}
  else{const tall=kind==='tall';write('FAVEZY',w/2,h*(tall?.2:.28),100,w-46,main);
   g.fillStyle=main;g.fillRect(w*.2,h*(tall?.34:.49),w*.6,5);
   write('$NATIVECTO',w/2,h*(tall?.5:.68),92,w-46,second);
   g.fillStyle=second;g.font='700 '+(tall?22:24)+'px Arial,sans-serif';g.fillText(foot||motto,w/2,h*(tall?.78:.88),w-40)}finish2(g,w,h)}),{side:T.DoubleSide}))}
const ADS=STYLES.map((_,i)=>(kind,aspect)=>sign(i,kind,'',aspect));
let adN=0;const ad=(kind,aspect)=>ADS[adN++%ADS.length](kind,aspect);

// a small name that floats over a rider's head, seen from behind
function nameTag(text,colour,mine){
 const map=canvas(256,64,g=>{g.font='700 32px Arial';g.textAlign='center';g.textBaseline='middle';const w=Math.min(250,g.measureText(text).width+30);
  g.fillStyle='#000c';g.fillRect(128-w/2,8,w,48);g.fillStyle=colour;g.fillRect(128-w/2,50,w,6);g.fillStyle=mine?'#ffd24a':'#e6e9ef';g.fillText(text,128,31,w-16)});
 const tag=new T.Mesh(new T.PlaneGeometry(1.3,.325),flat(map,{transparent:true,depthTest:false,depthWrite:false,fog:false}));
 tag.rotation.y=-1.5708;tag.renderOrder=10;tag.castShadow=tag.receiveShadow=false;return tag}
// the checkered line and arch at the end of the race
function finishLine(x){
 const g=new T.Group(),check=(w,h,cols,rows)=>canvas(cols*16,rows*16,c=>{for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){c.fillStyle=(i+j)%2?'#101010':'#f2f2f2';c.fillRect(i*16,j*16,16,16)}});
 const line=add(g,new T.PlaneGeometry(3,14.9),flat(check(3,14.9,4,20),{fog:false,toneMapped:false,color:0x9a9a9a}),V(0,.03),[-1.5708,0,0]);line.castShadow=false;
 const post=metal('#c9ced6');for(const z of[-7.8,7.8])add(g,new T.BoxGeometry(.35,6.6,.35),post,V(0,3.3,z));
 const board=canvas(1024,192,c=>{c.fillStyle='#0b0e14';c.fillRect(0,0,1024,192);for(let i=0;i<64;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#101010':'#f2f2f2';c.fillRect(i*16,j*16,16,16);c.fillRect(i*16,160+j*16,16,16)}
  c.textAlign='center';c.fillStyle='#fff';c.font='italic 900 92px Arial';c.fillText('FINISH',512,116);c.fillStyle='#ffc21a';c.font='italic 700 34px Arial';c.fillText('favezy',512,152)});
 add(g,new T.PlaneGeometry(15.6,2.9),flat(board,{side:T.DoubleSide,fog:false,toneMapped:false,color:0x9a9a9a}),V(0,5.2),[0,-1.5708,0]);
 g.position.x=x;return g}
