// Touch and keyboard controls
$('P').onclick=pause;document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(ac&&SND.on)ac.resume();return}if(ac)ac.suspend();if(net)menu();else pause()});
function turbo(){if(mode!='race'||!me)return;if(me.nitro>0){if(!me.turbo&&count<=0){me.turbo=true;beep(240,.4,'sawtooth',900);SFX.whoosh()}}else say('No boost left. Grab a booster','#ffc21a',.8)}
$('B').addEventListener('pointerdown',e=>{e.preventDefault();turbo()});
for(const id of['L','R','K']){const b=$(id),set=v=>e=>{e.preventDefault();keys[id]=v};b.addEventListener('pointerdown',set(true));for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,set(false))}
for(const[id,f]of[['A',attack],['S',shield],['U',ultimate]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();if(mode=='race')f(me)});
app.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(mode!='race')return;keys[e.code]=true;if(/Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;if(e.code=='Space'||e.code=='KeyJ')attack(me);if(e.code=='KeyK')shield(me);if(e.code=='KeyW'||e.code=='ArrowUp')turbo();if(e.code=='KeyL')ultimate(me);if(e.code=='KeyP'||e.code=='Escape')pause()});
addEventListener('keyup',e=>keys[e.code]=false);
