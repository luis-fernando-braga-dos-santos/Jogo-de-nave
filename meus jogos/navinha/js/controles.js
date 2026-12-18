// Controles: teclado (setas, A/D, espaço, Q) e toque
addEventListener('keydown',e=>{
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if([' ','ArrowLeft','ArrowRight'].includes(k)&&running&&!paused)e.preventDefault();
  if(k==='q'){if(running&&!e.repeat&&!caixaDeOpcoesAberta())setPause(!paused);return}
  keys[k]=true;
});
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});

function pointerX(e){const r=cv.getBoundingClientRect();return (e.clientX-r.left)/r.width*W}
cv.addEventListener('pointerdown',e=>{touchX=pointerX(e);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(touchX!==null)touchX=pointerX(e)});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{touchX=null}));
