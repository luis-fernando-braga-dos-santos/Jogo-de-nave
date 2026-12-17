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

function end(){
  running=false;audioMotorBoss(false);audioDuck(false);best=Math.max(best,score);updateHud();
  if(slotAtual>=0){saves[slotAtual].best=best;saves[slotAtual].estado=null;gravarSaves()} // fim de jogo apaga o jogo salvo, mantém o recorde
  $('title').textContent='Fim de jogo';
  $('sub').textContent='Você fez '+score+' pontos em '+formatarTempo(tempo)+'. Tente de novo!';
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
$('quit').addEventListener('click',()=>{paused=false;$('pause').classList.add('hide');end()});
$('pmenu').addEventListener('click',()=>{salvarSlot();mostrarMenu()});
$('btnMenu').addEventListener('click',mostrarMenu);
$('btn').addEventListener('click',start);
