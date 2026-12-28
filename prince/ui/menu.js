// Rider, track and difficulty selection
function panel(){const d=D[sel];$('stats').style.setProperty('--c',d.c);
 $('stats').innerHTML=`<b style="color:${d.c};font-size:18px">${d.name}</b> · ${d.style}`+['Speed','Handling','Stunts','Toughness'].map((n,i)=>`<div class="s"><span>${n}</span><span><i style="width:${d.st[i]}%"></i></span><span>${d.st[i]}</span></div>`).join('')+`<div>Motorcycle: ${d.bike}</div><div>Passive: ${PASSIVE[sel]}</div><div>Ultimate: ${d.ul}</div>`;
 [...$('riders').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==sel));[...$('tracks').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==trk));[...$('diff').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==level))}
D.forEach((d,i)=>btn('riders',d.name.replace(/'/g,''),()=>{sel=i;panel();menuScene()},d.c));
TRACKS.forEach((t,i)=>btn('tracks',t.name,()=>{trk=i;panel();menuScene()},t.far));
['Rookie','Pro','Legend'].forEach((n,i)=>btn('diff',n,()=>{level=i;panel()}));
