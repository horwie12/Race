// Solo race, championship and back to menu
function menu(){champ=null;leave();$('over').hidden=true;$('hud').hidden=true;$('menu').hidden=false;panel();menuScene()}
$('start').onclick=()=>{champ=null;landscape();startRace()};
$('champ').onclick=()=>{landscape();champ={round:0,pts:{},ids:D.map((_,i)=>i).filter(i=>i!=sel).sort(()=>Math.random()-.5).slice(0,5)};champ.names=rivalNames([$('nick').value]).slice(0,5);trk=0;startRace()};
