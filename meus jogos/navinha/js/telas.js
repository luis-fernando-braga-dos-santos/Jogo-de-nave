// Placar, início, fim de jogo e pausa
function formatarTempo(s){
  s=Math.floor(s);
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
function updateHud(){$('score').textContent=score;$('lives').textContent=lives;$('best').textContent=best;$('time').textContent=formatarTempo(tempo)}

function start(){
  reset();running=true;paused=false;
  $('msg').classList.add('hide');$('pause').classList.add('hide');
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}

// manter=true (botão Finalizar): encerra a partida mas deixa o progresso salvo no menu
function end(manter){
  running=false;audioMotorBoss(false);audioDuck(false);best=Math.max(best,score);updateHud();
  if(slotAtual>=0){saves[slotAtual].best=best;if(!manter)saves[slotAtual].estado=null;gravarSaves()} // morrer apaga o jogo salvo; Finalizar mantém; o recorde sempre fica
  $('title').textContent='Fim de jogo';
  $('sub').textContent='Você fez '+score+' pontos em '+formatarTempo(tempo)+(manter?'. Seu progresso continua salvo no menu.':'. Tente de novo!');
  $('btn').textContent='Jogar de novo';
  $('msg').classList.remove('hide');$('btn').focus();
}

function setPause(p){
  if(p&&!running)return;
  paused=p;$('pause').classList.toggle('hide',!p);audioDuck(p);
  cancelAnimationFrame(raf);
  if(p){keys={};touchX=null;audioMotorBoss(false);salvarSlot();$('resume').focus()}
  else{last=performance.now();raf=requestAnimationFrame(loop)}
}
$('resume').addEventListener('click',()=>setPause(false));
$('quit').addEventListener('click',()=>{salvarSlot();paused=false;$('pause').classList.add('hide');end(true)});
$('pmenu').addEventListener('click',()=>{salvarSlot();mostrarMenu()});
$('btnMenu').addEventListener('click',mostrarMenu);
$('btn').addEventListener('click',start);

// ---------- Botão de pausa (celular) e pausa automática ao sair da janela ----------
$('pausar').addEventListener('click',()=>setPause(true));
setInterval(()=>{$('pausar').disabled=!(running&&!paused)},150); // só funciona durante a partida
function pausarSeJogando(){if(running&&!paused)setPause(true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausarSeJogando()}); // trocou de aba
addEventListener('blur',pausarSeJogando); // clicou fora da janela do jogo
