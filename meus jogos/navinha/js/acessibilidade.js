// Acessibilidade: "Reduzir efeitos de tela" (sem tremor de tela e sem luzes piscando)
// Começa ligado para quem já pediu menos animação no sistema (prefers-reduced-motion)
let reduzirEfeitos=false;
try{
  const g=localStorage.getItem('navinha-reduzir');
  reduzirEfeitos=g!==null?g==='1':!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
}catch(e){}

function atualizarAcess(){
  const o=$('optReduzir');
  o.setAttribute('aria-pressed',String(reduzirEfeitos));
  o.classList.toggle('ativo',reduzirEfeitos);
  o.querySelector('small').textContent=reduzirEfeitos?'Ligado':'Desligado';
  $('acess').classList.toggle('marcado',reduzirEfeitos); // bolinha azul no ícone quando está ligado
}
function alternarReduzir(){
  reduzirEfeitos=!reduzirEfeitos;
  try{localStorage.setItem('navinha-reduzir',reduzirEfeitos?'1':'0')}catch(e){}
  if(reduzirEfeitos)shake=0;
  atualizarAcess();
}

$('acess').addEventListener('click',()=>abrirCaixa('acessCaixa','optReduzir'));
$('acessFechar').addEventListener('click',()=>fecharCaixa('acessCaixa'));
$('optReduzir').addEventListener('click',alternarReduzir);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('acessCaixa').classList.contains('hide'))fecharCaixa('acessCaixa')});
atualizarAcess();
