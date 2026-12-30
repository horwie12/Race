// Solo race, championship and back to menu
function menu(to=0){champ=null;shopTab=null;leave();$('over').hidden=true;$('hud').hidden=true;$('menu').hidden=false;$('finish').hidden=true;goStep(to)}
$('start').onclick=()=>{champ=null;landscape();startRace()};
$('champ').onclick=()=>{landscape();champ={start:trk,round:0,pts:{},ids:D.map((_,i)=>i).filter(i=>i!=sel).sort(()=>Math.random()-.5).slice(0,5)};champ.names=rivalNames([$('nick').value]).slice(0,5);startRace()};
