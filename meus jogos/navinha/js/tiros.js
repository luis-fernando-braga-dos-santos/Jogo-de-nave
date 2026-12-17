// Tiros da nave
function atualizarTiros(dt){
  fireT-=dt;
  if((keys[' ']||touchX!==null)&&fireT<=0){shots.push({x:ship.x,y:ship.y-ship.h/2});fireT=.22;sfxTiro()}
  shots.forEach(s=>s.y-=520*dt);
  shots=shots.filter(s=>s.y>-10);
}

function drawTiros(){
  ctx.fillStyle='#ffe28a';
  shots.forEach(s=>ctx.fillRect(s.x-2,s.y-8,4,14));
}
