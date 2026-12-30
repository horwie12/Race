const fs=require('fs'),vm=require('vm');
const mock=fs.readFileSync(__dirname+'/prince.solo.test.js','utf8');
const stubs=mock.slice(mock.indexOf('class V3'),mock.indexOf('const els={}'));
const dir=__dirname+'/../prince';
const files=[...fs.readFileSync(dir+'/index.html','utf8').matchAll(/<script src="(?!https)([^"?]+)/g)].map(m=>m[1]);
let now=0,timers=[],queue=[],tid=0;
const later=(f,ms)=>{const id=++tid;timers.push({id,at:now+ms,f});return id},cancel=id=>{timers=timers.filter(t=>t.id!==id)};
// ---- server
const sends={in:0};
class Sock{constructor(){this.l={};this.open=true}accept(){}addEventListener(t,f){this.l[t]=f}send(d){if(this.open)queue.push({at:now+60,f:()=>this.peer.onmessage&&this.peer.onmessage({data:d})})}close(){if(!this.open)return;this.open=false;queue.push({at:now+60,f:()=>{this.peer.readyState=3;this.peer.onclose&&this.peer.onclose()}})}}
let pair;
const srv={console,setTimeout:later,clearTimeout:cancel,Date:{now:()=>now},URL,Request,Response:class{constructor(b){this.b=b}async text(){return this.b}async json(){return JSON.parse(this.b)}},
 WebSocketPair:function(){const s=new Sock;pair=s;return{0:{},1:s}},DurableObject:class{constructor(ctx,env){this.ctx=ctx;this.env=env}}};
vm.createContext(srv);
vm.runInContext(fs.readFileSync(__dirname+'/../worker.js','utf8').replace(/^import.*$/m,'').replace('export default','globalThis.W=').replace(/export class (\w+)/g,'globalThis.$1=class $1'),srv);
const env={};
const ns=Cls=>{const m=new Map();return{m,idFromName:n=>n,get(n){if(!m.has(n))m.set(n,new Cls({waitUntil(){}},env));const o=m.get(n);return{fetch:(u,i)=>o.fetch(typeof u==='string'?{url:u,headers:{get:()=>'websocket'},json:async()=>JSON.parse(i.body)}:u)}}}};
env.ROOM=ns(srv.Room);env.LOBBY=ns(srv.Lobby);
const req=url=>({url,headers:{get:()=>'websocket'}});
class WS{constructor(url){this.readyState=0;const me=this;later(async()=>{await srv.W.fetch(req(url.replace('ws','http')),env);const s=pair;s.peer=me;me.srv=s;me.readyState=1;me.onopen&&me.onopen()},60)}
 send(d){sends.in++;queue.push({at:now+60,f:()=>this.srv.open&&this.srv.l.message({data:d})})}
 close(){this.readyState=3;queue.push({at:now+60,f:()=>{if(this.srv&&this.srv.open){this.srv.open=false;this.srv.l.close&&this.srv.l.close()}}})}}
const flush=()=>new Promise(r=>setImmediate(r));
async function tick(clients){now+=33;
 for(const t of timers.filter(t=>t.at<=now)){cancel(t.id);await t.f()}
 const due=queue.filter(q=>q.at<=now);queue=queue.filter(q=>q.at>now);for(const q of due)q.f();
 await flush();
 for(const c of clients)if(c.raf.length)c.raf.shift()(now)}
// ---- game clients
function client(name){const c={raf:[],els:{},keys:{},errs:[]};
 const g={console:{log:console.log,error:e=>c.errs.push(e.stack)},URLSearchParams,performance:{now:()=>now},WebSocket:WS,setTimeout:later,
  location:{host:'x.test',protocol:'https:',search:'',origin:'https://x.test',pathname:'/'},
  fetch:async()=>{const r=await srv.W.fetch(req('https://x.test/join'),env);return{ok:true,json:async()=>JSON.parse(await r.text())}},
  requestAnimationFrame:f=>c.raf.push(f),devicePixelRatio:1,innerWidth:390,innerHeight:760,addEventListener:(t,f)=>c['on'+t]=f,localStorage:{getItem:()=>null,setItem(){}},navigator:{},window:{}};
 vm.createContext(g);
 g.global=g;vm.runInContext(stubs+`
 const els={};function el(){const h={};const e={children:[],style:{setProperty(){}},classList:{v:new Set,toggle(n,on){on?this.v.add(n):this.v.delete(n)},contains(n){return this.v.has(n)}},hidden:false,value:'${name}',clientWidth:760,clientHeight:390,_h:'',textContent:'',h,get innerHTML(){return this._h},set innerHTML(v){this._h=v;this.children=[]},firstElementChild:{style:{},textContent:''},append(x){this.children.push(x)},prepend(){},insertAdjacentHTML(){throw new Error('BOOT FAILED')},addEventListener(t,f){h[t]=f},setAttribute(){},getContext:()=>any()};return e}
 globalThis.document={getElementById:i=>els[i]||(els[i]=el()),createElement:el,addEventListener(){},hidden:false,documentElement:{}};globalThis.ELS=els;`,g);
 for(const f of files)vm.runInContext(fs.readFileSync(dir+'/'+f,'utf8'),g,{filename:f});c.g=g;c.els=g.ELS;return c}
(async()=>{
 const clients=['Ayo','Bola','Chidi'].map(client);
 for(const c of clients){if(c.errs.length)throw c.errs[0];c.els.riders.children[clients.indexOf(c)*3].onclick();c.els.bikes.children[14-clients.indexOf(c)].onclick();c.els.online.onclick();for(let i=0;i<10;i++)await tick(clients)}
 const rooms=[...env.ROOM.m.keys()];console.log('rooms',rooms.length,'players',env.ROOM.m.get(rooms[0]).players.size,'| rotated on upright phone:',clients[0].els.app.classList.contains('rot'));
 for(let i=0;i<400&&!clients.every(c=>vm.runInContext('racers.length',c.g));i++)await tick(clients);
 // everyone must see the motorcycle each player picked
 for(const c of clients){const seen=vm.runInContext('JSON.stringify(racers.filter(r=>r.human).map(r=>[r.i,r.bike]).sort((a,b)=>a[0]-b[0]))',c.g);if(seen!=='[[0,14],[3,13],[6,12]]')throw new Error('chosen motorcycles not shared: '+seen)}
 console.log('chosen motorcycles shared with every player');
 let n=0;const press=(c,code)=>c.onkeydown({code,preventDefault(){}});
 while(n<7000&&!clients.every(c=>/<h1>/.test(c.els.over._h)&&/place|win/.test(c.els.over._h))){
  for(const[k,c]of clients.entries()){if(n%20==0){press(c,'KeyW');if((n/20+k)%2)press(c,'Space')}if(n%200==50){press(c,'KeyK');press(c,'KeyL')}}
  await tick(clients);n++}
 for(const[k,c]of clients.entries())console.log('client',k,(c.els.over._h.match(/<h1>(.*?)<\/h1>/)||[])[1],c.els.info._h,'errors',c.errs.length,c.els.over._h.split('class="card">')[1].replace(/<[^>]+style[^>]*>/g,' | ').replace(/<\/?(div|span)[^>]*>/g,' ').replace(/ +/g,' '));
 console.log('messages per second per player',(sends.in/(n*.033)/3).toFixed(1));
 for(let i=0;i<20;i++)await tick(clients);
 // ---- 500 joins
 const socks=[],retry=[];const join=async i=>{const r=await(await srv.W.fetch(req('https://x.test/join'),env)).text();const w=new WS('wss://x.test/ws?room='+JSON.parse(r).room);w.onopen=()=>w.send(JSON.stringify({t:'join',name:'p'+i,char:i%15,track:i%6}));w.got={};w.onmessage=e=>{const m=JSON.parse(e.data);w.got[m.t]=1;if(m.t==='full')retry.push(i)};socks[i]=w};for(let i=0;i<500;i++){await join(i);for(let k=0;k<3;k++)await tick([])}
 let re=0;for(let i=0;i<900;i++){await tick([]);while(retry.length){re++;await join(retry.shift())}}console.log('retries',re);
 console.log('500 joins: started',socks.filter(w=>w.got.start).length,'turned away',socks.filter(w=>w.got.full).length,'rooms',env.ROOM.m.size-1);
})().catch(e=>{console.log(e.stack||e);process.exit(1)});
