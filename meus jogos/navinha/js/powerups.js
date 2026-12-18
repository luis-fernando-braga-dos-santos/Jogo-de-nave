// Power-ups raros que descem pela tela:
//  - escudo azul: cria uma bolha ao redor da nave que bloqueia 1 dano
//  - engrenagem amarela: tiro em 3 direções por alguns segundos
const TEMPO_TRIPLO=10; // duração do tiro triplo, em segundos
let itens=[],proxItem=20,escudo=false,triplo=0;

function spawnItem(){
  itens.push({tipo:Math.random()<.5?'escudo':'engrenagem',x:30+Math.random()*(W-60),y:-20,r:15,v:55,ph:Math.random()*6,rot:0});
}

function coletarItem(it){
  if(it.tipo==='escudo'){
    escudo=true;sfxEscudo();
    soltarPoeira(it.x,it.y,null,['#7cc8ff','#cfeaff','#2f7fd1']);
  }else{
    triplo=TEMPO_TRIPLO;sfxEngrenagem();
    soltarPoeira(it.x,it.y,null,['#ffd23f','#fff1a8','#a87d0c']);
  }
}

function atualizarPowerups(dt,dtMundo){
  proxItem-=dtMundo;
  if(proxItem<=0){spawnItem();proxItem=25+Math.random()*25} // raro: um item a cada 25 a 50 segundos
  for(const it of itens){
    it.y+=it.v*dtMundo;it.ph+=dtMundo;it.rot+=dtMundo*1.5;
    it.x=Math.max(20,Math.min(W-20,it.x+Math.sin(it.ph*1.5)*14*dtMundo));
    if(Math.hypot(it.x-ship.x,it.y-ship.y)<it.r+16){coletarItem(it);it.coletado=true}
  }
  itens=itens.filter(it=>!it.coletado&&it.y<H+30);
}

// ícone do escudo: escudo azul brilhante
function desenharIconeEscudo(){
  ctx.shadowColor='#4aa8ff';ctx.shadowBlur=14;
  const g=ctx.createLinearGradient(0,-15,0,17);
  g.addColorStop(0,'#6dbbff');g.addColorStop(1,'#1c5fb8');
  ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(13,-10);ctx.lineTo(13,2);ctx.quadraticCurveTo(13,12,0,17);ctx.quadraticCurveTo(-13,12,-13,2);ctx.lineTo(-13,-10);ctx.closePath();
  ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=2;ctx.strokeStyle='#cfeaff';ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(0,12);ctx.moveTo(-8,-3);ctx.lineTo(8,-3);ctx.stroke();
}
// ícone da engrenagem: engrenagem amarela girando
function desenharIconeEngrenagem(){
  ctx.shadowColor='#ffd23f';ctx.shadowBlur=14;
  desenharEngrenagem({r:15,cor:'#ffd23f',escura:'#8a6a0c'});
  ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(0,0,8,Math.PI*1.1,Math.PI*1.6);ctx.stroke();
}
function drawPowerups(){
  for(const it of itens){
    ctx.save();ctx.translate(it.x,it.y);
    if(it.tipo==='escudo')desenharIconeEscudo();
    else{ctx.rotate(it.rot);desenharIconeEngrenagem()}
    ctx.restore();
  }
}

// bolha azul, esférica e transparente, ao redor da nave
function drawEscudo(){
  if(!escudo)return;
  const pulso=reduzirEfeitos?.5:.5+.5*Math.sin(performance.now()/260),r=30;
  ctx.save();ctx.translate(ship.x,ship.y);
  const g=ctx.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);
  g.addColorStop(0,'rgba(190,230,255,.45)');g.addColorStop(.6,'rgba(70,160,255,.16)');g.addColorStop(1,'rgba(70,160,255,.38)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
  ctx.strokeStyle='rgba(160,215,255,'+(.55+.3*pulso)+')';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,r*.78,Math.PI*1.1,Math.PI*1.45);ctx.stroke(); // reflexo de luz
  ctx.restore();
}

// tempo restante do tiro triplo
function drawBarraTriplo(){
  if(triplo<=0)return;
  const w=90,x=14,y=H-26;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x-2,y-2,w+4,10);
  ctx.fillStyle='#ffd23f';ctx.fillRect(x,y,w*Math.min(1,triplo/TEMPO_TRIPLO),6);
  ctx.fillStyle='#fff1a8';ctx.font='11px "Courier New",monospace';ctx.textAlign='left';
  ctx.fillText('TIRO TRIPLO '+triplo.toFixed(1)+'s',x,y-6);ctx.textAlign='start';
}
