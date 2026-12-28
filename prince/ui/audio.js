// All sound is synthesised here: soundtrack, engine, rain, tyres and effects
let ac,eng,eng2,engGain,engF;
const SND={on:true,music:.6,sfx:.8};
try{Object.assign(SND,JSON.parse(localStorage.getItem('sound')||'{}'))}catch(e){}
let MIX=null;
function audio(){
 if(ac){if(SND.on)ac.resume();return}
 try{ac=new(window.AudioContext||window.webkitAudioContext)();buildMix();if(!SND.on)ac.suspend()}catch(e){ac=null;MIX=null}}
function gainTo(v,to){const g=ac.createGain();g.gain.value=v;g.connect(to);return g}
function filterTo(type,freq,q,to){const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;f.connect(to);return f}
function buildMix(){
 const limit=ac.createDynamicsCompressor();limit.threshold.value=-12;limit.ratio.value=8;limit.connect(ac.destination);
 const master=gainTo(SND.on?1:0,limit),sfx=gainTo(SND.sfx,master),music=gainTo(SND.music,master),duck=gainTo(1,music),tone=filterTo('lowpass',2200,.7,duck);
 // one second of noise feeds rain, tyres, drums and whooshes
 const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const bed=(type,freq,q)=>{const g=gainTo(0,sfx),f=filterTo(type,freq,q,g),s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.connect(f);s.start();return{g,f}};
 // the engine: a sawtooth with a square an octave down
 engGain=gainTo(0,sfx);engF=filterTo('lowpass',420,2,engGain);
 eng=ac.createOscillator();eng.type='sawtooth';eng.connect(engF);eng.start();
 eng2=ac.createOscillator();eng2.type='square';const low=gainTo(.5,engF);eng2.connect(low);eng2.start();
 // echo for the arpeggio
 const echo=ac.createDelay(1);echo.delayTime.value=STEP*3;const back=gainTo(.34,echo);echo.connect(back);const wet=gainTo(.45,tone);echo.connect(wet);
 MIX={master,sfx,music,duck,tone,noise,echo,rain:bed('highpass',1500,.5),patter:bed('bandpass',650,.8),tyre:bed('bandpass',2600,.6),next:0,step:0}}
function env(g,t,peak,attack,hold){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+attack+hold)}
function note(f,t,len,peak,type,to,attack=.008,slide){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+len);env(g,t,peak,attack,len);o.connect(g);g.connect(to);o.start(t);o.stop(t+attack+len+.05);return o}
function burst(t,len,peak,type,freq,to,slide,attack=.004){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=MIX.noise;f.type=type;f.frequency.setValueAtTime(freq,t);if(slide)f.frequency.exponentialRampToValueAtTime(slide,t+len);env(g,t,peak,attack,len);s.connect(f);f.connect(g);g.connect(to);s.start(t,Math.random());s.stop(t+attack+len+.05)}
function beep(f,d=.15,type='square',to){if(!ac||!SND.on)return;note(f,ac.currentTime,d,.12,type,MIX.sfx,.005,to)}
// one-off effects
const SFX={
 whoosh(){if(!ac||!SND.on)return;const t=ac.currentTime;burst(t,.45,.5,'bandpass',300,MIX.sfx,4200,.12)},
 crash(){if(!ac||!SND.on)return;const t=ac.currentTime;note(140,t,.35,.6,'sine',MIX.sfx,.004,38);burst(t,.5,.55,'lowpass',2600,MIX.sfx,200);burst(t+.07,.18,.3,'highpass',3000,MIX.sfx)},
 bump(){if(!ac||!SND.on)return;const t=ac.currentTime;note(110,t,.14,.35,'sine',MIX.sfx,.004,55);burst(t,.12,.2,'bandpass',900,MIX.sfx)},
 shield(){if(!ac||!SND.on)return;const t=ac.currentTime;[523,784,1047].forEach((f,i)=>note(f,t+i*.04,.5,.1,'sine',MIX.sfx,.02,f*1.5))},
 clang(){if(!ac||!SND.on)return;const t=ac.currentTime;[880,1318,2093].forEach(f=>note(f,t,.35,.09,'triangle',MIX.sfx,.002));burst(t,.08,.3,'highpass',5000,MIX.sfx)}};
// ---------- soundtrack: 108 beats a minute, A minor, four chords, written in semitones from A2
const STEP=60/108/4,CHORDS=[[0,3,7,10],[-4,0,3,7],[3,7,10,14],[-2,2,5,9]],ARP=[0,1,2,3,2,1,3,2,0,2,1,3,2,3,1,2];
const hz=s=>110*Math.pow(2,s/12);
function playStep(n,t,hot){
 const i=n%16,bar=(n/16|0)%8,c=CHORDS[bar%4],out=MIX.tone;
 if(i%4===0){note(130,t,.18,.75,'sine',out,.002,42)}
 if(i===4||i===12){burst(t,.16,.32,'bandpass',1800,out);note(190,t,.08,.2,'triangle',out,.002,120)}
 if(i%2===0)burst(t,.03,i%4===2?.14:.07,'highpass',8000,out);
 if(hot&&i%2)burst(t,.02,.08,'highpass',9500,out);
 if(i%2===0)note(hz(c[0]-12+(i===14?12:0)),t,STEP*1.7,.26,'sawtooth',MIX.bass,.012);
 // shimmering arpeggio, resting for half of every other phrase
 if(bar!==3){const a=c[ARP[i]%4]+24;note(hz(a),t,STEP*.9,.055,'triangle',out,.004);if(i%2===0)note(hz(a),t,STEP*.9,.035,'triangle',MIX.echo,.004)}
 if(i===0)for(const s of c)for(const cents of[-.07,.07])note(hz(s+12+cents),t,STEP*15,.022,'sawtooth',MIX.pad,.4)}
// called every frame: keeps the mix in step with the race
function audioStep(s){
 if(!ac||!MIX||!SND.on)return;const t=ac.currentTime;
 if(!MIX.bass){MIX.bass=filterTo('lowpass',520,4,MIX.tone);MIX.pad=filterTo('lowpass',1300,.5,MIX.tone)}
 const to=(p,v,k=.08)=>p.setTargetAtTime(v,t,k),race=s.mode==='race';
 to(MIX.tone.frequency,s.mode==='pause'?520:s.hot?11000:s.mode==='menu'?1800:2800,.25);
 to(MIX.duck.gain,s.mode==='pause'?.35:s.hot?1.15:1,.2);
 to(engGain.gain,race?.05+(s.hot?.018:0):0);
 const f=48+s.rpm*84+s.gear*11+(s.hot?36:0);to(eng.frequency,f,.04);to(eng2.frequency,f*.5,.04);to(engF.frequency,320+s.rpm*900+(s.hot?500:0));
 to(MIX.rain.g.gain,s.rain?(race?.07:.04):0,.3);to(MIX.patter.g.gain,s.rain?.05:0,.3);
 to(MIX.tyre.g.gain,race?Math.min(1,s.speed/55)*(s.rain?.11:.035):0);to(MIX.tyre.f.frequency,1500+s.speed*40);
 // notes are booked a little ahead so a slow frame cannot make them stumble
 if(MIX.next<t)MIX.next=t+.05;
 while(MIX.next<t+.25){playStep(MIX.step++,MIX.next,s.hot);MIX.next+=STEP}}
function saveSound(){try{localStorage.setItem('sound',JSON.stringify(SND))}catch(e){}}
function setSound(on){SND.on=on;saveSound();if(on)audio();if(!ac)return;MIX.master.gain.value=on?1:0;if(on)ac.resume();else ac.suspend()}
function setVolume(kind,v){SND[kind]=v;saveSound();if(MIX)MIX[kind].gain.value=v}
