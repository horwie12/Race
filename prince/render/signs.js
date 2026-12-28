// Painted signs and FAVEZY / $NATIVECTO adverts
// ---------- textures
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const flat=(tex,o={})=>new T.MeshBasicMaterial({map:tex,...o});
const signCache={};
function sign(text,bg,fg,sub){const k=text+bg+sub;return signCache[k]||(signCache[k]=flat(canvas(512,192,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(10,10,w-20,h-20);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=92;do{g.font='italic 900 '+s+'px Impact,Arial Black,sans-serif';s-=4}while(g.measureText(text).width>w-60&&s>30);g.fillText(text,w/2,sub?h*.42:h/2);
 if(sub){g.font='700 30px Arial,sans-serif';g.fillText(sub,w/2,h*.77)}}),{side:T.DoubleSide}))}
const ADS=[()=>sign('FAVEZY','#ffc21a','#140e00','PRINCE OF THE ROAD'),()=>sign('$NATIVECTO','#08121f','#36e8b0','RIDE THE FUTURE'),()=>sign('FAVEZY','#0b0b10','#ffc21a','GRAND PRIX'),()=>sign('$NATIVECTO','#36e8b0','#04140f','JOIN THE CTO')];
let adN=0;const ad=()=>ADS[adN++%ADS.length]();
