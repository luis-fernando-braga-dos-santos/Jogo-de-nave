// Tiros da nave (com o power-up da engrenagem, saem 3 de uma vez: reto e dois na diagonal)
function dispararTiros(){
  const x=ship.x,y=ship.y-ship.h/2;
  shots.push({x,y,vx:0});
  if(triplo>0)shots.push({x,y,vx:-170},{x,y,vx:170});
}

function atualizarTiros(dt){
  fireT-=dt;
  triplo=Math.max(0,triplo-dt);
  if((keys[' ']||touchX!==null)&&fireT<=0){dispararTiros();fireT=.22;sfxTiro()}
  shots.forEach(s=>{s.y-=520*dt;s.x+=(s.vx||0)*dt});
  shots=shots.filter(s=>s.y>-10&&s.x>-20&&s.x<W+20);
}

function drawTiros(){
  ctx.fillStyle='#ffe28a';
  shots.forEach(s=>{
    ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vx||0,520)); // tiros diagonais ficam inclinados
    ctx.fillRect(-2,-8,4,14);ctx.restore();
  });
}
