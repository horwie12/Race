// Sky, lights and the menu showroom
function clear(){REF.hide.length=0;REF.wet.value=0;REF.on.value=0;if(!scene)return;const keep=new Set();carProtos.forEach(c=>c.traverse(o=>o.geometry&&keep.add(o.geometry)));scene.traverse(o=>{if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});scene.background&&scene.background.dispose&&scene.background.dispose()}
function baseScene(tr,wet){
 clear();scene=new T.Scene();
 const sky=wet?tr.sky.map((c,i)=>mixHex(c,i?'#5d6478':'#141a2b',.4)):tr.sky;
 scene.background=canvas(4,256,(x)=>{const gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,sky[0]);gr.addColorStop(.6,sky[1]);x.fillStyle=gr;x.fillRect(0,0,4,256)});
 U.uSnow.value=0;
 U.uFill.value=mode==='menu'?0:wet?.5:tr.id=='highway'||tr.id=='city'?.38:tr.snow?.16:.05;
 scene.fog=new T.Fog(col(sky[1]),tr.lush?160:120,tr.lush?430:340);
 U.uMist.value=LOOK[tr.id].mist*(wet?1.25:1);
 if(tr.lush)U.uMist.value*=.25;
 U.uSunDir.value.set(.9,tr.id=='highway'||tr.id=='city'?.14:tr.lush?.5:.3,.34).normalize();U.uSunCol.value.copy(col(wet?'#9aa6c0':tr.sun));
 addSky(tr,wet,sky[0],sky[1]);
 scene.add(new T.HemisphereLight(col(sky[0]).lerp(col('#ffffff'),.6),col(tr.ground),GFX.on?(tr.lush?.45:.34):.75));
 // light bouncing back up off the ground
 const bounce=new T.DirectionalLight(col(tr.ground),wet?.12:.3);bounce.position.set(2,-6,-3);scene.add(bounce);
 sun=new T.DirectionalLight(col(tr.sun),wet?.95:tr.lush?2.0:1.8);sun.castShadow=true;sun.shadow.mapSize.set(GFX.tier==2?2048:1024,GFX.tier==2?2048:1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:80});scene.add(sun,sun.target)}
let menuTag=null;
function showName(){
 if(menuTag)preview.root.remove(menuTag);
 let name='';try{name=$('nick').value.trim()}catch(e){}
 menuTag=nameTag(name||D[sel].name.replace(/'/g,''),D[sel].c,true);menuTag.position.set(0,view()==1?2.3:2.45,0);menuTag.scale.setScalar(.75);preview.root.add(menuTag)}
function menuScene(){
 mode='menu';const tr=TRACKS[trk],wet=isWet(tr);baseScene({...tr,sky:tr.sky.map(c=>mixHex(c,'#070a14',.55))},wet);U.uSnow.value=0;U.uC.value=U.uH.value=0;U.uMist.value*=.5;
 // the rider stands to be chosen, then the motorcycle is shown on its own
 const on=view();preview=on==1?buildStanding(D[sel],myGear()):buildRacer(on==2?D[myBike]:D[sel],1,D[myBike],myGear());if(on==2)preview.piv.visible=false;scene.add(preview.root);
 // your name over your rider
 menuTag=null;if(on!=2)showName();
 // polished showroom floor that mirrors the motorcycle
 const floorM=reflective(new T.MeshStandardMaterial({color:col('#161b28'),metalness:.5,roughness:.16,envMap}),.8);
 const floor=add(scene,new T.CircleGeometry(3,64),floorM,V(0,-.01),[-1.5708,0,0]);floor.castShadow=false;
 REF.wet.value=1;REF.hide.push(floor);
 add(scene,new T.TorusGeometry(2,.03,8,96),glowM((on==2?D[myBike]:D[sel]).c),V(0,.02),[1.5708,0,0]);
 for(let i=0;i<4;i++){const a=i*1.57+.8;add(scene,new T.PlaneGeometry(3,1.15),ADS[i](),V(Math.cos(a)*6,2.4,Math.sin(a)*6),[0,-a-1.5708,0])}
 contact(scene,2.6,1.1);sun.position.set(3,6,4);
 // portrait lights: a soft one from the front so faces read, and a cool rim from behind
 const key=new T.DirectionalLight(col('#fff4ea'),on==1?.6:.3);key.position.set(5,2.2,1.6);const rim=new T.DirectionalLight(col('#8fb4ff'),.5);rim.position.set(-4,3,-3);scene.add(key,rim);setRain(wet);useEnv(envMap)}
