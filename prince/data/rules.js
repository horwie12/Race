// Race rules: ultimates, passives, distance and lanes
// ---------- riders' powers
const ULT=['blind','blind','shock','cut','boost','behind','jump','cut','boost','hunt','jump','boost','freeze','boost','ghost'];
const PASSIVE=['Rivals target you less','Boost drains slower','Boost slowly recharges','Curves push you less','Get up much faster','Start with 2 shields','Wider pickup reach','Longer attack reach','Near misses give boost','Survive one crash','Rise with a speed burst','Boosters give more','Harder for rivals to hit','Extra speed in a slipstream','Side swipes of cars cannot knock you'];
const LEN=2600,LANES=[-5.25,-1.75,1.75,5.25];
// the names of the riders you race against
const RIVALS=['Favezy','Laura','trenchkid','Horwie','Arhel','maverick'];
function rivalNames(taken,random=Math.random){const used=taken.map(n=>String(n||'').trim().toLowerCase());
 const list=RIVALS.filter(n=>!used.includes(n.toLowerCase()));for(let i=list.length-1;i>0;i--){const j=random()*(i+1)|0;[list[i],list[j]]=[list[j],list[i]]}return list}
