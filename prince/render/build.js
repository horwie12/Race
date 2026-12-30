// Joins the meshes of a finished model so it draws quickly
// ---------- merging for speed
function merge(root,skip){
 root.updateMatrixWorld(true);
 const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),gone=[];
 (function walk(o){for(const c of o.children){if(c.userData.keep||(skip&&skip.includes(c)))continue;
  if(c.isMesh){const own=c.material,m=bakeable(own)?bakedFor(own):own;if(!by.has(m))by.set(m,[]);const g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,c.matrixWorld));by.get(m).push([g,own]);gone.push(c)}
  walk(c)}})(root);
 gone.forEach(c=>{c.geometry.dispose();c.parent&&c.parent.remove(c)});
 for(const[m,parts]of by){const out=new T.BufferGeometry(),list=parts.map(p=>p[0]);
  for(const[n,s]of[['position',3],['normal',3],['uv',2]]){let len=0;for(const g of list)len+=g.attributes.position.count*s;const a=new Float32Array(len);let at=0;
   for(const g of list){if(g.attributes[n])a.set(g.attributes[n].array,at);at+=g.attributes.position.count*s}out.setAttribute(n,new T.BufferAttribute(a,s))}
  if(m!==parts[0][1])bakeInto(out,parts);
  list.forEach(g=>g.dispose());const mesh=new T.Mesh(out,m);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh)}
 return root}
function buildRacer(d,level=1,bike=d,gear){
 detail=level;const u=makeRider(d,{bike,gear});detail=1;heroBake=level<1?'race':'show';
 for(const[w]of u.anim.wheels){merge(w);w.userData.keep=1}
 u.anim.flags.forEach(f=>f.mesh.userData.keep=1);
 u.anim.moving.forEach(o=>o.userData.keep=1);
 merge(u.anim.front);u.anim.front.userData.keep=1;
 merge(u.bike,[u.man]);merge(u.man);u.anim.moving.forEach(o=>{if(o.isGroup)merge(o)});
 // arms and legs at rest are one shape; the separate limbs only show during a punch or kick
 const rest=new T.Group();for(const o of u.anim.moving){const c=o.clone();c.userData={};rest.add(c);o.visible=false}
 merge(rest);u.man.add(rest);u.anim.rest=rest;
 const root=new T.Group(),lean=new T.Group(),piv=new T.Group();
 piv.position.copy(u.hip);u.man.position.copy(u.hip).multiplyScalar(-1);piv.add(u.man);lean.add(u.bike,piv);root.add(lean);
 heroBake=false;
 return{root,lean,piv,bike:u.bike,hip:u.hip,anim:u.anim}}
// the rider on foot, for the rider screen
function buildStanding(d,gear){
 detail=1;const u=makeRider(d,{stand:true,gear});heroBake='show';
 u.anim.flags.forEach(f=>f.mesh.userData.keep=1);merge(u.man);heroBake=false;
 const root=new T.Group();root.add(u.man);
 return{root,anim:{pose(){},wheels:[]}}}
