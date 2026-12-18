// Caixas de opções (som e acessibilidade): abrem sobre o jogo, pausam a partida e prendem o foco dentro delas
const TELAS_DE_FUNDO=['menu','msg','pause','confirma'];
const BOTOES_DO_TOPO=['pausar','acess','som'];

function abrirCaixa(id,focoId){
  if(running&&!paused)setPause(true); // o jogo pausa enquanto você mexe nas opções
  [...TELAS_DE_FUNDO,...BOTOES_DO_TOPO].forEach(i=>$(i).inert=true); // trava o foco: teclado e mouse só alcançam a caixa
  $(id).classList.remove('hide');$(focoId).focus();
}
function fecharCaixa(id){
  $(id).classList.add('hide');
  [...TELAS_DE_FUNDO,...BOTOES_DO_TOPO].forEach(i=>$(i).inert=false);
  const t=telaAberta(),alvo=t&&[...t.querySelectorAll('button')].find(b=>b.offsetParent!==null);
  (alvo||$('som')).focus(); // devolve o foco para a tela que estava por baixo
}
function caixaDeOpcoesAberta(){
  return !$('somCaixa').classList.contains('hide')||!$('acessCaixa').classList.contains('hide');
}
