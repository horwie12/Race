// Sky, lights and the menu showroom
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
