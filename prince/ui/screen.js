// Landscape layout
// landscape always: an upright phone gets the whole game turned on its side
function size(){const vw=innerWidth,vh=innerHeight,rot=vh>vw;
 app.classList.toggle('rot',rot);app.style.width=rot?vh+'px':'';app.style.height=rot?vw+'px':'';app.style.left=rot?vw+'px':'';
 const w=rot?vh:vw,h=rot?vw:vh;app.classList.toggle('wide',w>=560);ren.setSize(w,h);cam.aspect=w/h;cam.fov=58;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
