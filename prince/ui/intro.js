// Opening title
(()=>{const el=$('intro');if(!el)return;let gone=false;
 const close=tapped=>{if(gone)return;gone=true;if(tapped){audio();beep(70,.9,'sawtooth',340)}el.className='bye';setTimeout(()=>{el.hidden=true},600)};
 el.addEventListener('pointerdown',e=>{e.preventDefault();close(true)});document.addEventListener('keydown',()=>close(true));setTimeout(()=>close(false),5200)})();
