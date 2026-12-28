// On-screen race information
let hudT=0,shown=0,last100=0,trendT=0;
// needle and number move every frame; the arrow says speeding up or slowing
function speedo(dt){const kmh=me.v*3.6;shown+=(kmh-shown)*Math.min(1,dt*14);const f=Math.min(1,shown/260);
 $('needle').setAttribute('transform',`rotate(${(135+270*f).toFixed(1)} 60 60)`);$('arc').setAttribute('stroke-dasharray',`${(f*100).toFixed(1)} 100`);
 $('spd').textContent=Math.round(shown);$('gear').textContent=me.v<1?'N':'G'+(me.gear||1);
 trendT+=dt;if(trendT>=.15){const d=kmh-last100;last100=kmh;trendT=0;const t=$('trend');t.textContent=d>1.5?'▲':d<-1.5?'▼':'';t.className=d>0?'up':'down'}}
function hud(dt){speedo(dt);msgT-=dt;if(msgT<=0)$('msg').textContent='';
 hudT-=dt;if(hudT>0)return;hudT=.1;
 const p=standing().indexOf(me);
 $('pos').innerHTML=`${p+1}<small>${ORD[p]} / 6</small>`;
 $('info').innerHTML=`${Math.max(0,Math.round(LEN-me.x))} m · ${clock.toFixed(1)} s`;
 $('prog').innerHTML=racers.map(r=>`<i style="left:${Math.min(100,r.x/LEN*100)}%;background:${r.d.c};${r.human?'border-color:#fff;z-index:1':''}"></i>`).join('');
 $('meter').firstElementChild.style.width=me.nitro+'%';$('B').className=me.turbo?'on':'';
 $('S').textContent='Shield '+me.sh;$('U').textContent=me.ult>=100?'ULT!':'Ult '+(me.ult|0)+'%';$('U').className=me.ult>=100?'ready':'';
 $('A').style.opacity=me.atk>0?.45:1;$('A').style.boxShadow=racers.some(o=>o!==me&&o.fall<=0&&alongside(me,o))?'0 0 0 6px #ff405766':''}
