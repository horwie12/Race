// Page helpers
const $=id=>document.getElementById(id);
const btn=(to,text,fn,c)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(c)b.style.setProperty('--c',c);$(to).append(b);return b};
function say(t,c='#fff',d=1.2){const m=$('msg');m.textContent=t;m.style.color=c;msgT=d}
