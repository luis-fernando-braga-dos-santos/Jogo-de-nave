// A nave: movimento, dano e desenho
// dano: ignorado durante a invencibilidade (3s); retorna true se o jogo acabou
function hurt(){
  if(invul>0)return false;
  if(escudo){ // o escudo azul absorve este dano e estoura
    escudo=false;invul=1;shake=.25;sfxEscudoQuebra();
    soltarPoeira(ship.x,ship.y,null,['#7cc8ff','#cfeaff','#2f7fd1']);
    return false;
  }
  lives--;invul=3;shake=.4;updateHud();sfxDano();
  if(lives<=0){end();return true}
  return false;
}

// Alerta de vida baixa: luz vermelha subindo do fundo da caixa e piscando enquanto restar 1 vida
function drawAlertaVida(){
  if(lives!==1||!running)return;
  const pulso=reduzirEfeitos?.4:.5+.5*Math.sin(performance.now()/130); // 0..1, pisca sem parar (fixa com efeitos reduzidos)
  const h=170,g=ctx.createLinearGradient(0,H,0,H-h);
  g.addColorStop(0,'rgba(255,40,60,'+(.15+.5*pulso)+')');
  g.addColorStop(1,'rgba(255,40,60,0)');
  ctx.fillStyle=g;ctx.fillRect(-10,H-h,W+20,h+10);
}

function moverNave(dt){
  const sp=320;
  if(keys.ArrowLeft||keys.a)ship.x-=sp*dt;
  if(keys.ArrowRight||keys.d)ship.x+=sp*dt;
  if(touchX!==null)ship.x+=(touchX-ship.x)*Math.min(1,dt*14);
  ship.x=Math.max(ship.w/2,Math.min(W-ship.w/2,ship.x));
}

// nave tecnológica: asas em flecha, cabine luminosa e motores duplos
function drawShip(){
  ctx.save();ctx.translate(ship.x,ship.y);
  const fl=9+Math.sin(performance.now()/50)*3+Math.random()*3;
  for(const s of[-1,1]){
    ctx.fillStyle='#ff9d4d';
    ctx.beginPath();ctx.moveTo(s*6-3,14);ctx.lineTo(s*6,14+fl);ctx.lineTo(s*6+3,14);ctx.fill();
    ctx.fillStyle='#fff1b0';
    ctx.beginPath();ctx.moveTo(s*6-1.5,14);ctx.lineTo(s*6,14+fl*.55);ctx.lineTo(s*6+1.5,14);ctx.fill();
  }
  ctx.lineWidth=1.5;ctx.strokeStyle='#8fe3ff';
  for(const s of[-1,1]){
    ctx.save();ctx.scale(s,1);
    ctx.fillStyle='#34427a';
    ctx.beginPath();ctx.moveTo(4,-2);ctx.lineTo(19,12);ctx.lineTo(19,18);ctx.lineTo(8,14);ctx.lineTo(4,15);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.arc(18,16,1.8,0,7);ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle='#dfe8ff';
  ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(5,-6);ctx.lineTo(6,14);ctx.lineTo(-6,14);ctx.lineTo(-5,-6);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#8a97c9';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-5,6);ctx.lineTo(5,6);ctx.moveTo(-5.5,10);ctx.lineTo(5.5,10);ctx.stroke();
  ctx.shadowColor='#38d6ff';ctx.shadowBlur=8;ctx.fillStyle='#38d6ff';
  ctx.beginPath();ctx.ellipse(0,-5,2.8,6,0,0,7);ctx.fill();
  ctx.restore();
}
