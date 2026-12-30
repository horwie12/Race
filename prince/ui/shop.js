// Locked riders and motorcycles, and the shop
let shopTab=null,trying=0,sure='';
const TABS={helmet:'Helmets',suit:'Clothes',tyre:'Tyres',engine:'Engine'};
// what the showroom shows: 1 a standing rider, 2 a motorcycle, 0 both together
const view=()=>shopTab?(shopTab==='helmet'||shopTab==='suit'?1:2):page;
// your gear, with the item being tried on in the shop
function myGear(){const pick=k=>shopTab===k?trying:garage[k];return{helmet:HELMETS[pick('helmet')],suit:SUITS[pick('suit')],tyre:TYRES[pick('tyre')]}}
// buying takes two taps, so a stray one spends nothing
function priceButton(to,key,price,label,done){
 const short=price-garage.coins,b=btn(to,short>0?`${money(price)} · need ${money(short)} more`:sure===key?'Tap again to buy':`${label} ${money(price)}`,()=>{
  if(sure!==key){sure=key;panel();return}sure='';if(done()){beep(880,.2,'sine',1500);choose()}});
 b.className='go';b.disabled=short>0}
function openShop(tab){shopTab=tab;sure='';trying=tab==='engine'?0:garage[tab];panel();menuScene();$('steps').scrollTop=0}
function closeShop(){shopTab=null;sure='';panel();menuScene()}
function shopPanel(){
 $('coins').textContent=money(garage.coins);$('daily').hidden=!bonusReady();$('daily').textContent='Claim '+money(DAILY);$('shopBtn').hidden=!!shopTab;
 // locks on the rider and motorcycle lists
 for(const[list,kind,name]of[['riders','rider',i=>D[i].name.replace(/'/g,'')],['bikes','bike',bikeName]])[...$(list).children].forEach((c,i)=>{
  c.textContent=name(i);c.classList.toggle('locked',!owns(kind,i));if(!owns(kind,i)){const s=document.createElement('span');s.textContent='🔒 '+money(GOODS[kind].list[i].price);c.append(s)}});
 for(const[box,kind,i]of[['buyRider','rider',sel],['buyBike','bike',myBike]]){$(box).innerHTML='';if(!owns(kind,i))priceButton(box,kind+i,GOODS[kind].list[i].price,'Unlock for',()=>buy(kind,i))}
 const locked=(page===1&&!owns('rider',sel))||(page===2&&!owns('bike',myBike));
 $('forward').disabled=locked;if(locked)$('forward').textContent='Locked';
 $('pShop').hidden=!shopTab;if(!shopTab)return;
 STEPS.forEach(id=>$(id).hidden=true);$('back').hidden=false;$('forward').hidden=true;$('prev').hidden=$('nextOne').hidden=true;
 $('tabs').innerHTML='';for(const k in TABS)btn('tabs',TABS[k],()=>openShop(k)).setAttribute('aria-pressed',k===shopTab);
 $('goods').innerHTML='';$('buyItem').innerHTML='';
 if(shopTab==='engine'){const lv=engineLevel(myBike);
  $('shopNote').textContent=`Parts for ${bikeName(myBike)}. Level ${lv} of ${ENGINE.length}: +${Math.round(lv*ENGINE_STEP*3.6)} km/h.`;
  ENGINE.forEach((p,i)=>{const b=btn('goods',p.name,()=>{});b.disabled=true;const s=document.createElement('span');s.textContent=i<lv?'Fitted':money(p.price);b.append(s)});
  if(ENGINE[lv])priceButton('buyItem','engine'+myBike+'-'+lv,ENGINE[lv].price,'Fit '+ENGINE[lv].name+' for',()=>buyEngine(myBike));
  return}
 const kind=shopTab,list=GOODS[kind].list;
 $('shopNote').textContent={helmet:'Any rider can wear a helmet you own.',suit:'Any rider can wear clothes you own.',tyre:'Tyres fit every motorcycle and add a little grip.'}[kind];
 list.forEach((p,i)=>{const b=btn('goods',p.name,()=>{trying=i;sure='';if(owns(kind,i)){garage[kind]=i;saveGarage()}panel();menuScene()});b.setAttribute('aria-pressed',i===trying);
  const s=document.createElement('span');s.textContent=garage[kind]===i?'In use':owns(kind,i)?'Owned':money(p.price);b.append(s)});
 if(!owns(kind,trying))priceButton('buyItem',kind+trying,list[trying].price,'Buy for',()=>{if(!buy(kind,trying))return false;garage[kind]=trying;saveGarage();return true})}
$('shopBtn').onclick=()=>openShop('helmet');
$('daily').onclick=()=>{if(claimBonus())beep(880,.25,'sine',1700);panel()};
// a new day can begin while the game is left open
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='menu')panel()});
