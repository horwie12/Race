// A racer: its numbers and its on-road model
function newRacer(i,x,z,human,label){const d=D[i],m=buildRacer(d,.45),sp=d.st[0],r={i,d,m,human,x,z,vz:0,v:0,top:35+sp*.11,hand:6+d.st[1]*.055,reach:3+d.st[2]*.008,rec:2.3-d.st[3]*.01,
  nitro:35,sh:i==5?2:1,shT:0,fall:0,fallMax:1,inv:2,atk:0,swing:0,wind:0,target:null,ult:20,ultT:0,kind:null,slow:0,lane:z,think:0,life:i==9?1:0,burst:0,done:0,dir:1,anim:0,label:label||d.name,slot:0,mine:true,age:0,tx:x,tv:0};
 r.bubble=add(m.root,new T.IcosahedronGeometry(1.5,2),new T.MeshBasicMaterial({color:col('#38c8ff'),transparent:true,opacity:.28,wireframe:true}),V(0,1.1));r.bubble.castShadow=false;r.bubble.visible=false;
 r.ring=add(m.root,new T.TorusGeometry(1.4,.07,8,40),new T.MeshBasicMaterial({color:col(d.c),transparent:true}),V(0,.12),[1.5708,0,0]);r.ring.castShadow=false;r.ring.visible=false;
 if(human){const a=add(m.root,new T.ConeGeometry(.22,.45,4),glowM('#ffc21a'),V(0,2.9),[3.1416,0,0]);a.castShadow=false}
 else{const tag=add(m.root,new T.PlaneGeometry(1.35,.34),flat(canvas(256,64,(g)=>{g.fillStyle='#000a';g.fillRect(0,0,256,64);g.fillStyle=d.c;g.font='700 30px Arial';g.textAlign='center';g.fillText(label||d.name.replace(/'/g,''),128,43)}),{transparent:true}),V(0,2.85),[0,-1.5708,0]);tag.castShadow=false}
 contact(m.root,2.5,1);scene.add(m.root);return r}
