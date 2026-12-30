// Finish table and pause screen
function finish(){
 mode='done';const tr=TRACKS[trk];$('finish').hidden=false;SFX.whoosh();
 // rivals still riding are timed by the distance they have left
 const res=racers.map(r=>({r,t:r.done||clock+(LEN-r.x)/Math.max(30,r.top)+(r.fall||0)})).sort((a,b)=>a.t-b.t);
 const place=res.findIndex(o=>o.r===me)+1,pay=PAY[place-1];earn(pay);
 let best='';try{const k='best-'+tr.id,o=+localStorage.getItem(k)||0;if(!o||me.done<o){localStorage.setItem(k,me.done);best='New best time!'}else best='Your best: '+o.toFixed(1)+' s'}catch(e){}
 let table=res.map((o,i)=>`<div class="res" style="color:${o.r===me?'#ffc21a':'#fff'}"><span>${i+1}</span><span>${o.r===me?o.r.label+' (you)':o.r.label}</span><span>${o.t.toFixed(1)} s</span></div>`).join('');
 let title=place==1?'You win!':place+ORD[place-1]+' place',next='Race again';
 const who=i=>+i==sel?me.label:champ.names[champ.ids.indexOf(+i)];
 if(champ){res.forEach((o,i)=>champ.pts[o.r.i]=(champ.pts[o.r.i]||0)+[10,7,5,3,2,1][i]);champ.round++;
  const tab=Object.entries(champ.pts).sort((a,b)=>b[1]-a[1]);
  table+=`<div style="margin-top:10px"><b>Championship points</b></div>`+tab.map(([i,p],n)=>`<div class="res"><span>${n+1}</span><span>${who(i)}</span><span>${p}</span></div>`).join('');
  if(champ.round==6){title=+tab[0][0]==sel?'Champion!':who(tab[0][0])+' takes the title';next='Back to menu'}else next='Next: '+TRACKS[(champ.start+champ.round)%TRACKS.length].name}
 $('over').innerHTML=`<h1>${title}</h1><div class="pay">+${money(pay)} · you have ${money(garage.coins)}</div><div>${tr.name} · ${best}</div><div class="card">${table}</div>`;
 if(net)next='Race online again';
 btn('over',next,()=>{if(net){const f=net.friends;leave();return goOnline(f)}if(champ){if(champ.round==6)return menu(0);trk=(champ.start+champ.round)%TRACKS.length}startRace()}).className='go';
 btn('over','Change rider or city',()=>menu(1));btn('over','Shop',()=>{menu(0);openShop('helmet')});
 setTimeout(()=>{if(mode=='done'){$('over').hidden=false;$('hud').hidden=true;$('finish').hidden=true}},2600)}
function pause(){if(mode!='race')return;if(!net)mode='pause';for(const k in keys)keys[k]=false;$('over').innerHTML='<h1>Paused</h1>';$('over').hidden=false;
 btn('over','Resume',()=>{levelTilt();$('over').hidden=true;mode='race';audio()}).className='go';btn('over','Quit to menu',()=>menu(0))}
