// Núcleo do jogo: reinício, atualização, desenho e laço principal
function reset(){
  ship={x:W/2,y:H-60,w:36,h:36};
  shots=[];foes=[];score=0;lives=3;tempo=0;lentidao=0;particulas=[];fumacaBoss=null;boss=null;proximoBoss=60;avisoBoss=0;itens=[];proxItem=15+Math.random()*10;escudo=false;triplo=0;bg=[];bgT=3;spawnBg(1);spawnBg(1);spawnT=0;fireT=0;invul=0;shake=0;
  updateHud();
}

function update(dt){
  tempo+=dt;
  if(Math.floor(tempo)!==Math.floor(tempo-dt))updateHud(); // atualiza o relógio a cada segundo
  let dtMundo=dt; // asteroide cinza: só o mundo desacelera, a nave e os tiros seguem normais
  if(lentidao>0){lentidao-=dt;dtMundo=dt*.35;if(lentidao<=0)sfxLentoFim()}
  moverNave(dt);
  atualizarTiros(dt);
  atualizarAsteroides(dtMundo);
  atualizarBoss(dtMundo);
  atualizarPowerups(dt,dtMundo);
  audioMotorBoss(!!boss,boss?Math.min(1,Math.max(0,boss.y/H)):0); // turbinas do chefe
  if(colisoes(dt))return;
  if(colisoesBoss())return;
  atualizarFundo(dtMundo);
  atualizarParticulas(dtMundo);
}

function draw(){
  ctx.clearRect(0,0,W,H);
  const m=reduzirEfeitos?0:shake*40; // sem tremor com efeitos reduzidos
  ctx.save();ctx.translate((Math.random()-.5)*m,(Math.random()-.5)*m);
  drawFundo();
  drawTiros();
  drawAsteroides();
  drawPowerups();
  drawBoss();
  drawParticulas();
  // nave (pisca quando invulnerável)
  if(invul<=0||reduzirEfeitos||Math.floor(invul*10)%2===0){
    if(reduzirEfeitos&&invul>0)ctx.globalAlpha=.5; // efeitos reduzidos: em vez de piscar, a nave fica translúcida
    drawShip();ctx.globalAlpha=1;
  }
  drawEscudo();
  drawBarraBoss();
  drawBarraTriplo();
  drawAvisoBoss();
  drawAlertaVida();
  drawLentidao();
  ctx.restore();
}

function loop(t){
  if(!running)return;
  const dt=Math.min(.05,(t-last)/1000);last=t;
  update(dt);
  if(running&&!paused){draw();raf=requestAnimationFrame(loop)}
}

carregarSaves();reset();draw();desenharSlots();
