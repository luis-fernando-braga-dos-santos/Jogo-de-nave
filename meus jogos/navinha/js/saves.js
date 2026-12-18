// Saves: 3 slots guardados no navegador (localStorage), menu inicial e retomada do jogo pausado
const CHAVE_SAVES='navinha-saves-v1';
let saves=[{best:0,estado:null},{best:0,estado:null},{best:0,estado:null}];
let slotAtual=-1,apagarSlot=-1; // apagarSlot: save que está na caixa de confirmação

function carregarSaves(){
  try{
    const s=JSON.parse(localStorage.getItem(CHAVE_SAVES));
    if(Array.isArray(s)&&s.length===3)saves=s.map(x=>({best:+(x&&x.best)||0,estado:(x&&x.estado)||null}));
  }catch(e){}
}
function gravarSaves(){
  try{localStorage.setItem(CHAVE_SAVES,JSON.stringify(saves))}catch(e){}
}

// foto do jogo neste instante (nave, tiros, asteroides, chefe, vidas, pontos e tempo)
function tirarFoto(){
  return JSON.parse(JSON.stringify({ship,shots,foes,score,lives,tempo,invul,spawnT,fireT,boss,proximoBoss,avisoBoss,lentidao,escudo,triplo,itens,proxItem}));
}
function restaurarFoto(f){
  ({ship,shots,foes,score,lives,tempo,invul,spawnT,fireT,boss,proximoBoss,avisoBoss}=f);
  lentidao=f.lentidao||0;foes.forEach(a=>{if(a.gold)a.bonus=true}); // compatível com saves antigos
  escudo=!!f.escudo;triplo=f.triplo||0;itens=f.itens||[];proxItem=f.proxItem||20; // power-ups (saves antigos não têm)
  if(boss&&!boss.max)boss.max=50; // chefe de um save antigo tinha 50 de vida
  shake=0;bg=[];bgT=3;spawnBg(1);spawnBg(1);
}

function salvarSlot(){
  if(slotAtual<0||!running)return;
  saves[slotAtual].estado=tirarFoto();
  gravarSaves();
}

function desenharSlots(){
  $('slots').innerHTML=saves.map((s,i)=>{
    const e=s.estado;
    const info=e?'Pontos '+e.score+' · Vidas '+e.lives+' · '+formatarTempo(e.tempo):'Vazio · novo jogo';
    const rec=s.best>0?'Recorde '+s.best:'';
    const botaoApagar=(e||s.best>0)
      ?'<button class="del alt" data-del="'+i+'" aria-label="Apagar save '+(i+1)+'">'+'✕'+'</button>':'';
    return '<div class="slot"><button class="slotbtn" data-i="'+i+'"><b>Save '+(i+1)+'</b><span>'+info+'</span><span>'+rec+'</span></button>'+botaoApagar+'</div>';
  }).join('');
}

function mostrarMenu(){
  running=false;paused=false;cancelAnimationFrame(raf);audioMotorBoss(false);audioDuck(false);
  $('msg').classList.add('hide');$('pause').classList.add('hide');
  slotAtual=-1;best=0;fecharConfirma();
  reset();updateHud();draw();
  desenharSlots();$('menu').classList.remove('hide');
  const p=$('slots').querySelector('button');if(p)p.focus();
}

function entrarNoSlot(i){
  slotAtual=i;best=saves[i].best;
  $('menu').classList.add('hide');
  if(saves[i].estado){ // retoma o jogo pausado de onde parou
    reset();restaurarFoto(saves[i].estado);updateHud();
    running=true;paused=true;audioDuck(true);cancelAnimationFrame(raf);
    draw();$('pause').classList.remove('hide');$('resume').focus();
  }else start();
}

function fecharConfirma(){
  const i=apagarSlot;
  apagarSlot=-1;$('confirma').classList.add('hide');
  if(i>=0){ // devolve o foco ao botão que abriu a caixa, para continuar pelo teclado
    const b=$('slots').querySelector('[data-del="'+i+'"]')||$('slots').querySelector('[data-i="'+i+'"]');
    if(b)b.focus();
  }
}
$('slots').addEventListener('click',ev=>{
  const del=ev.target.closest('[data-del]'),sl=ev.target.closest('[data-i]');
  if(del){ // abre a caixa de confirmação: Sim / Não
    apagarSlot=+del.dataset.del;
    $('confirmaTxt').textContent='Deseja apagar o Save '+(apagarSlot+1)+'? O progresso e o recorde dele serão perdidos.';
    $('confirma').classList.remove('hide');$('confirmaNao').focus();return;
  }
  if(sl)entrarNoSlot(+sl.dataset.i);
});
$('confirmaSim').addEventListener('click',()=>{
  const i=apagarSlot;
  if(i>=0){saves[i]={best:0,estado:null};gravarSaves()}
  fecharConfirma();desenharSlots();
  const p=$('slots').querySelector('[data-i="'+Math.max(i,0)+'"]');if(p)p.focus();
});
$('confirmaNao').addEventListener('click',fecharConfirma);
addEventListener('keydown',e=>{if(e.key==='Escape')fecharConfirma()});
