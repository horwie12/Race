// a rider with pictures of their own is shown by them, on their own motorcycle and in their own clothes
const inPicture=(d,bike,gear)=>!!d.back&&D[bike]===d&&!(gear&&(gear.helmet.c||gear.suit.top));
// loaded as the game opens, so she is there from the first frame of a race
const artTex={};
function artMap(src){let t=artTex[src];if(!t){t=artTex[src]=new T.TextureLoader().load(src);t.encoding=T.sRGBEncoding;t.anisotropy=8}return t}
for(const d of D)if(d.back)artMap(d.back);
// the camera follows from behind, so the view from the back stands in for the whole model
function picture(m,src){
 const map=artMap(src);
 const tall=2.05,geo=new T.PlaneGeometry(tall*480/985,tall);geo.translate(0,tall/2,0);
 const art=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.5,side:T.DoubleSide,color:0xe6e6e6}));
 art.rotation.y=-1.5708;m.bike.visible=m.piv.visible=false;m.lean.add(art);m.art=art}
// A racer: its numbers and its on-road model
function newRacer(i,x,z,human,label,bike=i){const d=D[i],gear=human?myGear():null,m=buildRacer(d,.45,D[bike]||d,gear),sp=d.st[0],r={i,bike,d,m,human,x,z,vz:0,v:0,top:45+sp*.11+(human?engineLevel(bike)*ENGINE_STEP:0),hand:(6+d.st[1]*.055)*(i==3?1.15:1)*(1+(gear?gear.tyre.grip:0)),reach:3+d.st[2]*.008,rec:2.3-d.st[3]*.01,
  nitro:35,sh:i==5?2:1,shT:0,fall:0,fallMax:1,inv:2,atk:0,swing:0,wind:0,target:null,ult:20,ultT:0,kind:null,slow:0,lane:z,think:0,life:i==9?1:0,burst:0,done:0,dir:1,anim:0,label:label||d.name,slot:0,mine:true,age:0,tx:x,tv:0};
 if(inPicture(d,bike,gear))picture(m,d.back);
 r.bubble=add(m.root,new T.IcosahedronGeometry(1.5,2),new T.MeshBasicMaterial({color:col('#38c8ff'),transparent:true,opacity:.28,wireframe:true}),V(0,1.1));r.bubble.castShadow=false;r.bubble.visible=false;
 r.ring=add(m.root,new T.TorusGeometry(1.4,.07,8,40),new T.MeshBasicMaterial({color:col(d.c),transparent:true}),V(0,.12),[1.5708,0,0]);r.ring.castShadow=false;r.ring.visible=false;
 const pool=(w,l,c,o,x,y=.045)=>{const q=add(m.root,new T.PlaneGeometry(w,l),lightMat(c,o),V(x,y),[-1.5708,0,0]);q.castShadow=q.receiveShadow=false;(r.pools||(r.pools=[])).push(q);return q};
 if(!TRACKS[trk].lush){pool(7,2.1,'#ffe9bb',.2,4.2);pool(2.6,1.1,'#ff2030',.42,-1.9,.05)}
 if(GFX.rain.value){r.trail=pool(6,.22,'#8fb4ff',.3,-3.8,.055)}
 if(human){pool(2.8,1.9,'#ffc21a',.34,0,.06)}
 r.tag=nameTag(r.label.replace(/'/g,''),d.c,human);r.tag.position.set(0,2.45,0);m.root.add(r.tag);REF.hide.push(r.tag);
 contact(m.root,2.5,1);scene.add(m.root);return r}
