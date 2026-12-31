// Starting a race and the running order
function startRace(info){
 audio();mode='race';net=info?net:null;if(info){trk=info.track;sel=info.slots[info.you].char}const tr=TRACKS[trk];baseScene(tr,isWet(tr));
 const rand=seeded(info?info.seed:Math.random()*1e9|0),lv=info?1:level;
 $('menu').hidden=true;$('over').hidden=true;$('hud').hidden=false;
 const wet=isWet(tr);makeGround(tr,wet);
 adN=trk;const protos=[];for(let v=0;v<6;v++)protos.push(segment(tr,v));
 segs=[];for(let i=0;i<NSEG;i++){const s=protos[i%6].clone();s.position.x=(i-1)*SEG;s.userData.n=i-1;scene.add(s);segs.push(s)}
 farG=new T.Group();if(tr.id=='woods'||tr.id=='mountain')rollingHills(farG);if(tr.id!='woods')for(let i=0;i<22;i++){const z=-260+i*25+rnd(-8,8),h=tr.cap?rnd(45,95):rnd(14,45),x=rnd(270,330),m=new T.MeshBasicMaterial({color:col(tr.far),fog:false});
   if(tr.id=='city'||tr.id=='highway')add(farG,new T.BoxGeometry(12,h*1.3,16),m,V(x,h*.5,z));else mountain(farG,x,z,h,tr.far,tr.cap,tr.id=='desert'?9:22)}
 farG=mergeFar(farG);scene.add(farG);makeStrips();scene.add(finishLine(LEN));$('finish').hidden=true;levelTilt();setRain(wet);
 U.uSnow.value=tr.snow?1:0;setParticles(tr);
 const GRID=[[6,-1.75],[6,5.25],[3,-5.25],[-4,-1.75],[-4,5.25],[0,1.75]];
 let mine='';try{mine=$('nick').value}catch(e){}
 const names=info?rivalNames(info.slots.filter(s=>!s.bot).map(s=>s.name),seeded(info.seed+7)):rivalNames([mine]);
 if(info){let next=0;racers=info.slots.map(s=>{const r=newRacer(s.char,GRID[s.slot][0],GRID[s.slot][1],s.slot==info.you,s.bot?names[next++]:s.slot==info.you&&mine.trim()?mine.trim():s.name,s.slot==info.you?myBike:s.bot?s.char:s.bike??s.char);r.slot=s.slot;r.human=!s.bot;r.mine=s.slot==info.you||(s.bot&&info.host==info.you);return r});me=racers[info.you];net.host=info.host;net.me=info.you}
 else{const others=D.map((_,i)=>i).filter(i=>i!=sel).sort(()=>Math.random()-.5).slice(0,5);
  me=newRacer(sel,0,1.75,true,mine.trim()||undefined,myBike);me.slot=0;me.mine=true;racers=[me];
  GRID.slice(0,5).forEach((p,k)=>{const id=champ?champ.ids[k]:others[k],r=newRacer(id,p[0],p[1],false,champ?champ.names[k]:names[k]);r.slot=k+1;r.mine=true;racers.push(r)})}
 // online traffic comes from the shared seed so everyone sees the same cars
 plan=[];if(info)for(const dir of[1,-1]){let x=dir>0?70:150;const end=dir>0?LEN+200:LEN+14*190;while(x<end){plan.push({x0:x,dir,z:LANES[(dir>0?2:0)+(rand()*2|0)],p:rand()*carProtos.length|0,car:null,gone:false});x+=44+rand()*50}}
 cars=[];picks=[];
 makeBirds(tr);
 const boltM=glowM('#ffc21a'),shieldM=glowM('#38c8ff');
 for(let x=90,k=0;x<LEN-60;x+=34,k++){const type=k%3==2?'shield':'boost',z=LANES[rand()*4|0];const g=new T.Group();
   if(type=='boost'){const s=new T.Shape();[[.1,.7],[-.4,-.05],[-.05,-.05],[-.15,-.7],[.4,.1],[.05,.1]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const m=add(g,new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false}),boltM);m.rotation.y=1.5708}
   else{add(g,new T.OctahedronGeometry(.45),shieldM);add(g,new T.TorusGeometry(.7,.06,8,28),shieldM,null,[0,1.5708,0])}
   add(g,new T.PlaneGeometry(2.4,2.4),lightMat(type=='boost'?'#ffb21a':'#38c8ff',.45),null,[0,-1.5708,0])
   merge(g);g.position.set(x,1,z);scene.add(g);picks.push({g,x,z,type,off:0})}
 clock=0;count=3.9;freeze=0;shake=0;goAt=performance.now()+3900;sendT=0;useEnv(skyLight(tr,wet,wet?mixHex(tr.sky[0],'#141a2b',.4):tr.sky[0],wet?mixHex(tr.sky[1],'#5d6478',.35):tr.sky[1]));
 say(tr.name+(champ?' · round '+(champ.round+1)+' of 6':''),'#ffc21a',3)}
const ORD=['st','nd','rd','th','th','th'];
const standing=()=>[...racers].sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.x-a.x);
