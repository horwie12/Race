const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'../prince');
// every script of the page, in order, run one by one as a browser would
const files=[...fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/<script src="(?!https)([^"?]+)/g)].map(m=>m[1]);
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}setScalar(k){return this.set(k,k,k)}copy(v){return this.set(v.x,v.y,v.z)}clone(){return new V3(this.x,this.y,this.z)}add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z)}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z)}multiplyScalar(k){return this.set(this.x*k,this.y*k,this.z*k)}addScaledVector(v,k){return this.add(v.clone().multiplyScalar(k))}length(){return Math.hypot(this.x,this.y,this.z)}normalize(){return this.multiplyScalar(1/(this.length()||1))}distanceTo(v){return this.clone().sub(v).length()}lerp(v,t){return this.add(v.clone().sub(this).multiplyScalar(t))}}
const any=()=>{const st={};return new Proxy(function(){},{get(_,k){if(k===Symbol.toPrimitive)return()=>1;if(k===Symbol.iterator)return function*(){};if(!(k in st))st[k]=any();return st[k]},set(_,k,v){st[k]=v;return true},apply:()=>any(),construct:()=>any()})};
class Attr{constructor(a,s){this.array=a;this.itemSize=s;this.count=a.length/s}getX(i){return this.array[i*this.itemSize]}getZ(i){return this.array[i*this.itemSize+2]}getY(i){return this.array[i*this.itemSize+1]}setY(i,v){this.array[i*this.itemSize+1]=v}setXY(i,x,y){this.array[i*this.itemSize]=x;this.array[i*this.itemSize+1]=y}setXYZ(i,x,y,z){this.array.set([x,y,z],i*this.itemSize)}}
class Geo{constructor(){this.attributes={position:new Attr(new Float32Array(600),3),normal:new Attr(new Float32Array(600),3),uv:new Attr(new Float32Array(400),2)};this.index=null}translate(){}rotateZ(){}rotateX(){}rotateY(){}computeVertexNormals(){}setIndex(){}dispose(){}clone(){return new Geo}toNonIndexed(){return new Geo}applyMatrix4(){}setAttribute(k,v){this.attributes[k]=v}}
class Obj{constructor(g,m){this.geometry=g;this.material=m;this.position=new V3;this.rotation={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};this.scale=new V3(1,1,1);this.quaternion={setFromUnitVectors(){},setFromAxisAngle(){},copy(){}};this.children=[];this.userData={};this.visible=true;this.matrixWorld={};this.shadow=any();this.target=null}
 add(...a){for(const c of a){c.parent&&c.parent.remove(c);c.parent=this;this.children.push(c)}return this}remove(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1)}traverse(f){f(this);this.children.forEach(c=>c.traverse(f))}updateMatrixWorld(){}
 clone(){const o=new this.constructor(this.geometry,this.material);o.isMesh=this.isMesh;o.position.copy(this.position);o.userData={...this.userData};for(const c of this.children)o.add(c.clone());return o}}
let meshes=0;
global.THREE=new Proxy({Vector3:V3,Vector2:class{constructor(x,y){this.x=x;this.y=y}},Material:class{},BufferGeometry:Geo,BufferAttribute:Attr},{get(t,k){if(k in t)return t[k];
 if(/Geometry$/.test(k))return t[k]=Geo;
 if(k==='Mesh'||k==='Points')return t[k]=class extends Obj{constructor(g,m){super(g,m);this.isMesh=k==='Mesh'}};
 if(k==='InstancedMesh')return t[k]=class extends Obj{constructor(g,m){super(g,m);this.instanceMatrix={}}setMatrixAt(){}dispose(){}};
 if(['Group','Scene','HemisphereLight','DirectionalLight','PointLight'].includes(k))return t[k]=class extends Obj{constructor(){super();if(k==='DirectionalLight')this.target=new Obj}};
 if(k==='PerspectiveCamera')return t[k]=class extends Obj{constructor(){super();this.aspect=1}updateProjectionMatrix(){}lookAt(){}setViewOffset(){}clearViewOffset(){}};
 if(k==='Matrix4')return t[k]=class{copy(){return this}invert(){return this}multiplyMatrices(){return this}makeTranslation(){return this}};
 if(/Material$/.test(k))return t[k]=class{constructor(o){Object.assign(this,o)}};
 return t[k]=any()}});
const els={};function el(){const h={};const e={children:[],style:{setProperty(){}},hidden:false,clientWidth:390,clientHeight:760,innerHTML:'',textContent:'',h,firstElementChild:{style:{}},append(c){this.children.push(c)},classList:{toggle(){},contains(){return false}},prepend(){},insertAdjacentHTML(){throw new Error('BOOT FAILED')},addEventListener(t,f){h[t]=f},setAttribute(){},getContext:()=>any()};return e}
global.document={getElementById:i=>els[i]||(els[i]=el()),createElement:el,addEventListener(){},hidden:false};
global.window={};global.navigator={};global.devicePixelRatio=2;global.innerWidth=390;global.innerHeight=760;global.addEventListener=(t,f)=>{global['on_'+t]=f};global.localStorage={getItem:()=>null,setItem(){}};
let raf=[],timers=[];global.requestAnimationFrame=f=>raf.push(f);global.setTimeout=f=>timers.push(f);
const errs=[];console.error=e=>errs.push(e.stack);
for(const f of files){try{vm.runInThisContext(fs.readFileSync(path.join(dir,f),'utf8'),{filename:f})}catch(e){errs.push(e.stack);break}}
if(errs.length){console.log(errs[0]);process.exit(1)}
let T=0;const frames=n=>{for(let i=0;i<n;i++){T+=33;raf.shift()(T)}};
frames(3);timers.length=0; // the opening title sets its own timer
const txt=i=>els[i].innerHTML||els[i].textContent;
function race(label){let n=0,falls={},hits=0;const msgs={};
 while(timers.length==0&&n<9000){if(n%20==0){const k=['KeyA','KeyD','KeyW'][n/20%3|0];global.on_keyup({code:'KeyA'});global.on_keyup({code:'KeyD'});global.on_keydown({code:k,preventDefault(){}})}
  if(n%45==0)for(const code of['Space','KeyK','KeyL'])global.on_keydown({code,preventDefault(){}});
  frames(1);n++;const m=els.msg.textContent;if(m)msgs[m]=1}
 if(!timers.length)throw new Error(label+' never finished '+txt('info'));timers.shift()();
 console.log(label,(n/30).toFixed(0)+'s',els.over.innerHTML.match(/<h1>(.*?)<\/h1>/)[1],'| knocks:',Object.keys(msgs).filter(m=>/knocked|Crash/.test(m)).length,'| msgs',Object.keys(msgs).length)}
for(let t=0;t<6;t++){els.tracks.children[t].onclick();els.riders.children[t*2].onclick();els.diff.children[t%3].onclick();frames(2);els.start.onclick();race(['mountain','snow','highway','city','woods','desert'][t])}
for(let i=0;i<15;i++){els.over.children=[];els.riders.children[i].onclick();els.start.onclick();frames(150);global.on_keydown({code:'KeyL',preventDefault(){}});frames(60)}
els.champ.onclick();for(let i=0;i<6;i++){els.over.children=[];race('champ'+(i+1));els.over.children[els.over.children.length-2].onclick()}
console.log('ALL OK',errs.length);
