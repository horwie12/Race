// Cars, trucks and buses
// ---------- traffic
function makeCar(type,color){const g=new T.Group(),paint=mat(color,{metalness:.65,roughness:.25}),glass=mat('#182838',{metalness:.9,roughness:.08}),tyre=mat('#0d0d0f',{roughness:.9}),rim=metal('#c4c9d1');
 const L={sedan:4.2,suv:4.3,truck:7,bus:8.5}[type],W=type=='truck'||type=='bus'?2.3:1.95;
 const side=(pts,w,m,bev)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))s.lineTo(...p);const geo=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3});geo.translate(0,0,-(w-bev*2)/2);return add(g,geo,m)};
 const h=L/2;
 if(type=='sedan'){side([[-h,.4],[h,.4],[h,.82],[h-.9,.98],[-h+.5,1],[-h,.9]],W,paint,.1);side([[-1.2,1],[.95,1],[.3,1.52],[-.75,1.55]],W-.25,glass,.05);side([[-.8,1.52],[.33,1.5],[.2,1.6],[-.7,1.62]],W-.22,paint,.04)}
 if(type=='suv'){side([[-h,.45],[h,.45],[h,.95],[h-1,1.12],[-h,1.15]],W,paint,.12);side([[-h+.15,1.15],[.95,1.15],[.4,1.85],[-h+.3,1.85]],W-.2,glass,.06);side([[-h+.2,1.83],[.45,1.83],[.3,1.96],[-h+.35,1.96]],W-.16,paint,.05)}
 if(type=='truck'){side([[1.3,.55],[h,.55],[h,1.9],[h-.5,2.6],[1.3,2.6]],W,paint,.1);side([[h-.85,1.75],[h-.02,1.75],[h-.5,2.4],[h-.85,2.4]],W+.04,glass,.03);
  add(g,new T.BoxGeometry(4.6,2.4,W+.1),mat('#e8eaee',{roughness:.5}),V(-1.15,2.05));for(const s of[-1,1])add(g,new T.PlaneGeometry(4.2,1.6),ad(),V(-1.15,2.05,s*(W/2+.06)),[0,s>0?0:3.1416,0]);add(g,new T.BoxGeometry(L,.25,1.2),tyre,V(0,.65))}
 if(type=='bus'){side([[-h,.55],[h,.55],[h,2.2],[h-.4,2.95],[-h,2.95]],W,paint,.14);add(g,new T.BoxGeometry(L-1,.8,W+.05),glass,V(-.2,2.1));for(const s of[-1,1])add(g,new T.PlaneGeometry(5,.95),ad('banner'),V(-.3,1.15,s*(W/2+.05)),[0,s>0?0:3.1416,0]);for(let x=-h+1;x<h-.6;x+=1.1)add(g,new T.BoxGeometry(.09,.82,W+.08),paint,V(x,2.1))}
 for(const x of type=='bus'||type=='truck'?[-h+1.1,-h+2.3,h-1.2]:[-h+.8,h-.8])for(const s of[-1,1]){add(g,new T.CylinderGeometry(.42,.42,.3,22),tyre,V(x,.42,s*(W/2-.1)),[1.5708,0,0]);add(g,new T.CylinderGeometry(.24,.24,.32,14),rim,V(x,.42,s*(W/2-.09)),[1.5708,0,0])}
 for(const s of[-1,1]){add(g,new T.BoxGeometry(.08,.18,.42),glowM('#fff4cc'),V(h+.08,.82,s*(W/2-.4)));add(g,new T.BoxGeometry(.08,.16,.4),glowM('#ff1f2e'),V(-h-.08,.85,s*(W/2-.4)));add(g,new T.BoxGeometry(.18,.14,.24),paint,V(type=='bus'?h-.3:.9,type=='truck'||type=='bus'?1.9:1.15,s*(W/2+.12)))}
 for(const x of type=='bus'||type=='truck'?[-h+1.1,-h+2.3,h-1.2]:[-h+.8,h-.8])for(const s of[-1,1]){add(g,new T.TorusGeometry(.33,.05,8,24),tyre,V(x,.42,s*(W/2+.055)));for(let i=0;i<5;i++){const a=i*1.2566;add(g,new T.BoxGeometry(.05,.22,.03),rim,V(x-Math.sin(a)*.13,.42+Math.cos(a)*.13,s*(W/2+.075)),[0,0,a])}}
 for(let i=0;i<5;i++)add(g,new T.BoxGeometry(.04,.025,W*.48),rim,V(h+.1,.52+i*.05));
 add(g,new T.BoxGeometry(.03,.14,.52),mat('#f5f3ea'),V(-h-.11,.66));add(g,new T.BoxGeometry(.2,.16,W+.04),tyre,V(h-.02,.42));add(g,new T.BoxGeometry(.2,.16,W+.04),tyre,V(-h+.02,.42));
 merge(g);contact(g,L+1,W+.7);g.userData={L,W};return g}
// ---------- shared materials
const carProtos=[['sedan','#c22a2a'],['sedan','#e8e8ec'],['sedan','#1d4fa0'],['suv','#22262c'],['suv','#d9962a'],['suv','#3f8f6a'],['truck','#1f5fb0'],['truck','#b33a22'],['bus','#ffc21a'],['bus','#1c8c7a']].map(a=>makeCar(...a));
