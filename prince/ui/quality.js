// Graphics and weather choices; Auto steps down if the phone struggles
let quality=0; // 0 auto, 1 high, 2 medium, 3 low
try{quality=+localStorage.getItem('quality')||0}catch(e){}
const Q_NAMES=['Auto','High','Medium','Low'],W_NAMES=['Auto','Rain','Clear'];
function markChoices(){[...$('quality').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==quality));[...$('weather').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==weather))}
Q_NAMES.forEach((n,i)=>btn('quality',n,()=>{quality=i;try{localStorage.setItem('quality',i)}catch(e){}slowFor=0;setTier(i?3-i:2);markChoices();if(mode==='menu')menuScene()}));
W_NAMES.forEach((n,i)=>btn('weather',n,()=>{weather=i;try{localStorage.setItem('weather',i)}catch(e){}markChoices();if(mode==='menu')menuScene()}));
let frames=0,since=0,slowFor=0;
function watchSpeed(t){
 if(!since)since=t;frames++;if(t-since<1000)return;
 const fps=frames*1000/(t-since),gap=t-since>2500;frames=0;since=t;
 if(quality||gap||mode!=='race'||count>0){slowFor=0;return}
 slowFor=fps<45?slowFor+1:0;
 if(slowFor>=3&&GFX.tier>0){slowFor=0;setTier(GFX.tier-1)}}
