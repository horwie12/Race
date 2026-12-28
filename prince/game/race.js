// Starting a race and the running order
function startRace(info){
 audio();mode='race';net=info?net:null;if(info){trk=info.track;sel=info.slots[info.you].char}const tr=TRACKS[trk];baseScene(tr);
 const rand=seeded(info?info.seed:Math.random()*1e9|0),lv=info?1:level;
 $('menu').hidden=true;$('over').hidden=true;$('hud').hidden=false;
 const tex=(c,draw)=>{const t=canvas(512,512,draw);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
 const rt=tex(0,(g,w,h)=>{g.fillStyle=tr.road;g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*.12})`;g.fillRect(rnd(0,w),rnd(0,h),2,2)}
   const line=(z,c,dash)=>{g.fillStyle=c;const y=(z+7.5)/15*h;if(dash)for(let x=0;x<w;x+=128)g.fillRect(x,y-3,70,6);else g.fillRect(0,y-3,w,6)};
   line(-7.1,'#eee');line(7.1,'#eee');line(-.18,'#ffc21a');line(.18,'#ffc21a');line(-3.5,'#eee',1);line(3.5,'#eee',1);
   if(tr.snow){g.fillStyle='#fff5';for(let i=0;i<500;i++)g.fillRect(rnd(0,w),rnd(0,h),rnd(4,30),2)}});
 rt.repeat.set(3,1);
 const gt=noise(tr.ground,9000,.22,512);gt.repeat.set(6,10);
 groundMat=new T.MeshStandardMaterial({map:gt,roughness:1});roadMat=new T.MeshStandardMaterial({map:rt,roughness:tr.id=='city'?.35:.8,metalness:tr.id=='city'?.3:0,envMap,envMapIntensity:.4});
 adN=trk;const protos=[];for(let v=0;v<6;v++)protos.push(segment(tr,v));
 segs=[];for(let i=0;i<NSEG;i++){const s=protos[i%6].clone();s.position.x=(i-1)*SEG;s.userData.n=i-1;scene.add(s);segs.push(s)}
 farG=new T.Group();for(let i=0;i<22;i++){const z=-260+i*25+rnd(-8,8),h=tr.cap?rnd(45,95):rnd(14,45),x=rnd(270,330),m=new T.MeshBasicMaterial({color:col(tr.far),fog:false});
   if(tr.id=='city'||tr.id=='highway')add(farG,new T.BoxGeometry(12,h*1.3,16),m,V(x,h*.5,z));else{add(farG,new T.ConeGeometry(h*.8,h,tr.id=='desert'?4:7,1),m,V(x,h/2-6,z));if(tr.cap)add(farG,new T.ConeGeometry(h*.25,h*.31,7,1),new T.MeshBasicMaterial({color:col('#f4f8ff'),fog:false}),V(x-.5,h*.85-6,z))}}
 scene.add(farG);
 snowPts=null;if(tr.snow||tr.id=='desert'||tr.id=='woods'){const n=700,p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([rnd(-15,45),rnd(0,14),rnd(-18,18)],i*3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));snowPts=new T.Points(g,new T.PointsMaterial({color:col(tr.snow?'#ffffff':tr.id=='woods'?'#d8ff9a':'#f0c890'),size:tr.snow?.14:.07,transparent:true,opacity:.8}));snowPts.frustumCulled=false;scene.add(snowPts)}
 const GRID=[[6,-1.75],[6,5.25],[3,-5.25],[-4,-1.75],[-4,5.25],[0,1.75]];
 if(info){racers=info.slots.map(s=>{const r=newRacer(s.char,GRID[s.slot][0],GRID[s.slot][1],s.slot==info.you,s.name);r.slot=s.slot;r.human=!s.bot;r.mine=s.slot==info.you||(s.bot&&info.host==info.you);return r});me=racers[info.you];net.host=info.host;net.me=info.you}
 else{const others=D.map((_,i)=>i).filter(i=>i!=sel).sort(()=>Math.random()-.5).slice(0,5);
  me=newRacer(sel,0,1.75,true);me.slot=0;me.mine=true;racers=[me];
  GRID.slice(0,5).forEach((p,k)=>{const r=newRacer(champ?champ.ids[k]:others[k],p[0],p[1]);r.slot=k+1;r.mine=true;racers.push(r)})}
 // online traffic comes from the shared seed so everyone sees the same cars
 plan=[];if(info)for(const dir of[1,-1]){let x=dir>0?70:150;const end=dir>0?LEN+200:LEN+14*190;while(x<end){plan.push({x0:x,dir,z:LANES[(dir>0?2:0)+(rand()*2|0)],p:rand()*carProtos.length|0,car:null,gone:false});x+=44+rand()*50}}
 cars=[];picks=[];
 const boltM=glowM('#ffc21a'),shieldM=glowM('#38c8ff');
 for(let x=90,k=0;x<LEN-60;x+=34,k++){const type=k%3==2?'shield':'boost',z=LANES[rand()*4|0];const g=new T.Group();
   if(type=='boost'){const s=new T.Shape();[[.1,.7],[-.4,-.05],[-.05,-.05],[-.15,-.7],[.4,.1],[.05,.1]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const m=add(g,new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false}),boltM);m.rotation.y=1.5708}
   else{add(g,new T.OctahedronGeometry(.45),shieldM);add(g,new T.TorusGeometry(.7,.06,8,28),shieldM,null,[0,1.5708,0])}
   g.position.set(x,1,z);scene.add(g);picks.push({g,x,z,type,off:0})}
 clock=0;count=3.9;freeze=0;shake=0;goAt=performance.now()+3900;sendT=0;say(tr.name+(champ?' · round '+(champ.round+1)+' of 6':''),'#ffc21a',3)}
const ORD=['st','nd','rd','th','th','th'];
const standing=()=>[...racers].sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.x-a.x);
