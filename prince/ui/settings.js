// Settings drawer: steering mode, tilt sensitivity and sound
const TILT={on:false,sens:1,value:0,seen:0,zero:0,level:true};
// take the next reading as straight ahead
const levelTilt=()=>{TILT.level=true;TILT.value=0};
try{Object.assign(TILT,{on:localStorage.getItem('steering')==='tilt',sens:+localStorage.getItem('tiltSens')||1})}catch(e){}
const keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
// how far the game screen is rolled left or right, in degrees, whichever way the phone is held
function tiltAngle(beta,gamma,angle,turned){
 const b=beta*Math.PI/180,g=gamma*Math.PI/180,x=Math.cos(b)*Math.sin(g),y=-Math.sin(b);
 let s=angle===90?-y:angle===180?-x:angle===270||angle===-90?y:x;
 // an upright phone showing the game on its side: the game's right is the screen's bottom
 if(turned)s=angle===0?-y:angle===180?y:s;
 // measured against the screen's own up direction, so a phone leaned back reads the same as one held straight
 const up=Math.abs(!turned&&(angle===0||angle===180)?y:x);
 return Math.atan2(s,Math.max(.5,up))*180/Math.PI}
function steerFrom(deg,sens){const dead=1.2,full=10/sens,a=Math.abs(deg);return a<=dead?0:Math.sign(deg)*Math.pow(Math.min(1,(a-dead)/(full-dead)),.8)}
function onTilt(e){
 if(e.beta===null||e.gamma===null||e.beta===undefined)return;TILT.seen++;
 const angle=(window.screen&&screen.orientation&&screen.orientation.angle)??window.orientation??0;
 const deg=tiltAngle(e.beta,e.gamma,angle,app.classList.contains('rot')),counting=mode==='race'&&count>.3,held=Math.max(-35,Math.min(35,deg));
 // during the countdown the centre follows your hands
 if(TILT.level){TILT.zero=held;TILT.level=false}else if(counting)TILT.zero+=(held-TILT.zero)*.2;
 const v=counting?0:steerFrom(deg-TILT.zero,TILT.sens);
 TILT.value+=(v-TILT.value)*.65;
 const dot=$('tiltDot');if(dot)dot.style.left=(50+TILT.value*46)+'%'}
function tiltNote(t){$('tiltNote').textContent=t;$('tiltNote').hidden=!t}
function showControls(){
 $('L').hidden=$('R').hidden=TILT.on;
 $('modeButtons').setAttribute('aria-pressed',!TILT.on);$('modeTilt').setAttribute('aria-pressed',TILT.on);$('tiltBox').hidden=!TILT.on}
function useButtons(note){
 TILT.on=false;TILT.value=0;removeEventListener('deviceorientation',onTilt);showControls();tiltNote(note||'')}
// iOS 13 and later only hands out motion data after a tap and a yes from the player
async function useTilt(){
 const D=window.DeviceOrientationEvent;
 if(!D){useButtons('This device has no motion sensor, so the arrow buttons stay on.');return}
 if(typeof D.requestPermission==='function'){
  let answer='denied';try{answer=await D.requestPermission()}catch(e){}
  if(answer!=='granted'){useButtons('Motion access was not allowed. Close the browser, open the game again and tap Tilt, then Allow.');return}}
 TILT.on=true;TILT.seen=0;levelTilt();keep('steering','tilt');showControls();tiltNote('');
 addEventListener('deviceorientation',onTilt);
 setTimeout(()=>{if(TILT.on&&!TILT.seen){useButtons('No tilt signal from this device, so the arrow buttons stay on.');openSettings()}},1800)}
function showSound(){$('soundOn').setAttribute('aria-pressed',SND.on);$('soundOff').setAttribute('aria-pressed',!SND.on)}
let pausedBySettings=false;
function openSettings(){
 if(!$('drawer').hidden)return;
 if(mode==='race'&&!net){pause();pausedBySettings=true}
 for(const k in keys)keys[k]=false;$('drawer').hidden=false}
function closeSettings(){
 $('drawer').hidden=true;levelTilt();
 if(pausedBySettings&&mode==='pause'){$('over').hidden=true;mode='race';audio()}pausedBySettings=false}
(()=>{
 $('cog').onclick=()=>{audio();$('drawer').hidden?openSettings():closeSettings()};
 $('closeSet').onclick=closeSettings;
 $('modeButtons').onclick=()=>{keep('steering','buttons');useButtons()};
 $('modeTilt').onclick=()=>useTilt();
 $('centre').onclick=()=>{levelTilt();tiltNote('Hold the phone how you like to ride, then tap Done.')};
 addEventListener('orientationchange',levelTilt);
 $('soundOn').onclick=()=>{setSound(true);showSound()};
 $('soundOff').onclick=()=>{setSound(false);showSound()};
 $('sens').value=TILT.sens;$('sens').oninput=()=>{TILT.sens=+$('sens').value||1;keep('tiltSens',TILT.sens)};
 for(const[id,kind]of[['volMusic','music'],['volSfx','sfx']]){$(id).value=SND[kind];$(id).oninput=()=>setVolume(kind,+$(id).value)}
 const wantTilt=TILT.on;TILT.on=false;showControls();showSound();
 // a saved tilt choice needs a fresh tap before iOS will send motion data again
 if(wantTilt){const again=()=>{document.removeEventListener('click',again,true);useTilt()};
  if(window.DeviceOrientationEvent&&typeof window.DeviceOrientationEvent.requestPermission==='function')document.addEventListener('click',again,true);else useTilt()}
})();
