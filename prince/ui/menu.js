// The menu, one step at a time: home, rider, bike, city, race type
const STEPS=['pHome','pRider','pBike','pCity','pMode'],NEXT=['Start','Next','Next','Next',''];
let page=0,closeUp=false;
const recall=(k,max)=>{try{const v=+localStorage.getItem(k);return Number.isInteger(v)&&v>=0&&v<max?v:0}catch(e){return 0}};
const remember=()=>{try{if(owns('rider',sel))localStorage.setItem('rider',sel);if(owns('bike',myBike))localStorage.setItem('bike',myBike);localStorage.setItem('track',trk)}catch(e){}};
sel=recall('rider',D.length);myBike=recall('bike',D.length);if(!owns('rider',sel))sel=0;if(!owns('bike',myBike))myBike=0;trk=recall('track',TRACKS.length);
const bikeName=i=>D[i].bike.split(',')[0];
function panel(){const d=D[sel],b=D[myBike];
 $('stats').style.setProperty('--c',d.c);
 $('stats').innerHTML=`<b style="color:${d.c};font-size:18px">${d.name}</b> · ${d.style}`+['Speed','Handling','Stunts','Toughness'].map((n,i)=>`<div class="s"><span>${n}</span><span><i style="width:${d.st[i]}%"></i></span><span>${d.st[i]}</span></div>`).join('')+`<div>Passive: ${PASSIVE[sel]}</div><div>Ultimate: ${d.ul}</div>`;
 $('bikeInfo').innerHTML=`<b style="color:${b.c};font-size:18px">${bikeName(myBike)}</b><div>${b.bike.slice(bikeName(myBike).length+2)}</div><div style="color:#aeb9c9">Rider: ${d.name}. Any rider can ride any bike.</div>`;
 $('pick').innerHTML=`<b style="color:${d.c}">${d.name}</b> on ${bikeName(myBike)} · ${TRACKS[trk].name}<div style="color:#aeb9c9">A championship starts here and visits all six cities.</div>`;
 for(const[id,on]of[['riders',sel],['bikes',myBike],['tracks',trk],['diff',level]])[...$(id).children].forEach((c,i)=>c.setAttribute('aria-pressed',i==on));
 STEPS.forEach((id,i)=>$(id).hidden=i!=page);
 $('back').hidden=page==0;$('forward').hidden=page==4;$('forward').textContent=NEXT[page];
 $('prev').hidden=$('nextOne').hidden=page!=1&&page!=2;shopPanel();portrait()}
// a rider with pictures of their own shows them: standing while being chosen, seated on the motorcycle elsewhere.
// The bike page stays a bare motorcycle, and the shop keeps the model so helmets and clothes can be seen
function portrait(){const img=$('portrait'),at=view(),d=D[sel];
 const art=shopTab?null:at===1?d.art:at!==2&&inPicture(d,myBike,myGear())?d.side:null;
 img.hidden=!art;if(art&&img.getAttribute('src')!==art)img.src=art;img.classList.toggle('side',art===d.side&&!!art);img.classList.toggle('near',closeUp&&at===1);if(preview)preview.root.visible=!art}
function choose(){remember();panel();menuScene();portrait()}
function goStep(n){sure='';closeUp=false;if(n>2){if(!owns('rider',sel))n=1;else if(!owns('bike',myBike))n=2}page=Math.max(0,Math.min(STEPS.length-1,n));panel();menuScene();portrait();$('steps').scrollTop=0}
// one rider or bike along, round and round
function cycle(by){if(shopTab)return;sure='';if(page==1)sel=(sel+by+D.length)%D.length;else if(page==2)myBike=(myBike+by+D.length)%D.length;else return;choose()}
D.forEach((d,i)=>btn('riders',d.name.replace(/'/g,''),()=>{sel=i;choose()},d.c));
D.forEach((d,i)=>btn('bikes',bikeName(i),()=>{myBike=i;choose()},d.c));
TRACKS.forEach((t,i)=>btn('tracks',t.name,()=>{trk=i;choose()},t.far));
['Rookie','Pro','Legend'].forEach((n,i)=>btn('diff',n,()=>{level=i;panel()}));
try{$('nick').value=localStorage.getItem('nick')||''}catch(e){}
$('nick').oninput=()=>{try{localStorage.setItem('nick',$('nick').value)}catch(e){}if(view()!=2&&preview)showName()};
$('back').onclick=()=>shopTab?closeShop():goStep(page-1);$('forward').onclick=()=>goStep(page+1);
$('prev').onclick=()=>cycle(-1);$('nextOne').onclick=()=>cycle(1);
{let from=null;
 // an upright phone shows the game on its side, so its left and right run down the screen
 const along=e=>app.classList.contains('rot')?[e.clientY,-e.clientX]:[e.clientX,e.clientY];
 $('stage').addEventListener('pointerdown',e=>{from=along(e)});
 $('stage').addEventListener('pointerup',e=>{if(!from)return;const to=along(e),dx=to[0]-from[0],dy=to[1]-from[1];from=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))cycle(dx<0?1:-1);
  // a tap on the standing rider looks closer
  else if(Math.abs(dx)<10&&Math.abs(dy)<10&&view()===1){closeUp=!closeUp;portrait()}});
 $('stage').addEventListener('pointercancel',()=>{from=null})}
