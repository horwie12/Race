// Coins, locks and everything on sale. Saved on this device.
// what a finished race pays, first place to sixth
const PAY=[5000,4000,3000,2000,1000,500];
// the first rider and motorcycle are free
const RIDER_PRICE=[0,15000,20000,26000,32000,38000,44000,50000,56000,63000,70000,77000,84000,92000,100000];
const BIKE_PRICE=[0,12000,16000,20000,25000,30000,35000,40000,45000,51000,57000,63000,70000,80000,90000];
const HELMETS=[{name:'Own look',price:0},
 {name:'Racing red',price:8000,c:'#d81f2a',visor:'#1c2430'},
 {name:'Carbon black',price:15000,c:'#17191e',visor:'#3bd1c5'},
 {name:'Arctic white',price:20000,c:'#eef1f5',visor:'#2a6cff'},
 {name:'Neon pulse',price:30000,c:'#2b1750',visor:'#ff4fd8',glow:'#22e0ff'},
 {name:'Gold crown',price:50000,c:'#d9a52e',visor:'#2b1a05',gold:1}];
const SUITS=[{name:'Own clothes',price:0},
 {name:'Black leather',price:10000,top:'#16161a',pant:'#1c1c21',boot:'#0e0e10',trim:'#c9ced6'},
 {name:'Red race suit',price:18000,top:'#c51d27',pant:'#8f131b',boot:'#171717',trim:'#f4f4f4'},
 {name:'Favezy gold',price:30000,top:'#ffc21a',pant:'#17140c',boot:'#17140c',trim:'#17140c'},
 {name:'Nativecto teal',price:30000,top:'#1fc997',pant:'#08231c',boot:'#eef1f5',trim:'#08121f'},
 {name:'White champion',price:45000,top:'#eef0f4',pant:'#dfe2e8',boot:'#eef0f4',trim:'#ffc21a'}];
// tyres change the wheels and add a little grip
const TYRES=[{name:'Stock',price:0,grip:0},
 {name:'Whitewall',price:6000,grip:.02,ring:'#eee9dc'},
 {name:'Red line',price:10000,grip:.04,ring:'#e3242f'},
 {name:'Neon ring',price:22000,grip:.06,ring:'#22e0ff',glow:1},
 {name:'Gold slick',price:36000,grip:.09,ring:'#e3b341',metal:1}];
// engine parts are bought in order, separately for each motorcycle; each adds about 7 km/h
const ENGINE=[{name:'Air filter',price:8000},{name:'Sport exhaust',price:14000},{name:'ECU tune',price:22000},{name:'Turbo kit',price:34000},{name:'Race engine',price:50000}];
const ENGINE_STEP=2;
const GOODS={rider:{list:RIDER_PRICE.map(price=>({price})),have:'riders'},bike:{list:BIKE_PRICE.map(price=>({price})),have:'bikes'},
 helmet:{list:HELMETS,have:'helmets'},suit:{list:SUITS,have:'suits'},tyre:{list:TYRES,have:'tyres'}};
const DAILY=1000;
const garage={claimed:'',coins:0,riders:[0],bikes:[0],helmets:[0],suits:[0],tyres:[0],engine:{},helmet:0,suit:0,tyre:0};
try{const s=JSON.parse(localStorage.getItem('garage')||'{}');
 if(typeof s.claimed==='string'&&/^\d{4}-\d\d-\d\d$/.test(s.claimed))garage.claimed=s.claimed;
 if(Number.isFinite(s.coins))garage.coins=Math.max(0,Math.floor(s.coins));
 for(const k in GOODS){const h=GOODS[k].have;if(Array.isArray(s[h]))garage[h]=[...new Set([0,...s[h].filter(i=>Number.isInteger(i)&&i>0&&i<GOODS[k].list.length)])]}
 for(const k of['helmet','suit','tyre'])if(garage[GOODS[k].have].includes(s[k]))garage[k]=s[k];
 for(const i in s.engine||{})garage.engine[i]=Math.max(0,Math.min(ENGINE.length,s.engine[i]|0))}catch(e){}
const saveGarage=()=>{try{localStorage.setItem('garage',JSON.stringify(garage))}catch(e){}};
const money=n=>'$'+n.toLocaleString('en-US');
const owns=(kind,i)=>garage[GOODS[kind].have].includes(i);
function buy(kind,i){const price=GOODS[kind].list[i].price;if(owns(kind,i)||garage.coins<price)return false;garage.coins-=price;garage[GOODS[kind].have].push(i);saveGarage();return true}
const engineLevel=bike=>garage.engine[bike]||0;
function buyEngine(bike){const next=ENGINE[engineLevel(bike)];if(!next||garage.coins<next.price)return false;garage.coins-=next.price;garage.engine[bike]=engineLevel(bike)+1;saveGarage();return true}
function earn(n){garage.coins+=n;saveGarage()}
// one bonus for each day, by the date on the phone; turning the date back does not pay again
function today(d=new Date()){const two=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}
const bonusReady=()=>today()>garage.claimed;
function claimBonus(){if(!bonusReady())return false;garage.claimed=today();earn(DAILY);return true}
