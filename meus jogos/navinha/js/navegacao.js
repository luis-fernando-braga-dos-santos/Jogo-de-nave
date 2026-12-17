// Navegação por teclado nos menus: as setas movem entre os botões e Enter/Espaço aperta o botão focado
const TELAS=['confirma','pause','msg','menu']; // da mais à frente para a mais ao fundo
function telaAberta(){
  for(const id of TELAS){const el=$(id);if(!el.classList.contains('hide'))return el}
  return null; // nenhuma tela aberta: o jogo está rolando e as setas movem a nave
}

// escolhe o botão mais próximo na direção da seta (esquerda/direita ficam na mesma linha)
function proximoBotao(botoes,atual,tecla){
  const r=atual.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const horiz=tecla==='ArrowLeft'||tecla==='ArrowRight',sinal=(tecla==='ArrowRight'||tecla==='ArrowDown')?1:-1;
  let melhor=null,menor=Infinity;
  for(const b of botoes){
    if(b===atual)continue;
    const q=b.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;
    const prim=(horiz?dx:dy)*sinal,perp=Math.abs(horiz?dy:dx);
    if(prim<=1)continue;
    if(horiz&&perp>r.height*.6)continue;
    const nota=prim*4+perp;
    if(nota<menor){menor=nota;melhor=b}
  }
  if(melhor)return melhor;
  // sem vizinho na direção: esquerda/direita seguem a ordem dos botões, cima/baixo dão a volta
  const i=botoes.indexOf(atual);
  if(horiz)return botoes[(i+sinal+botoes.length)%botoes.length];
  return sinal>0?botoes[0]:botoes[botoes.length-1];
}

addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  const tela=telaAberta();
  if(!tela)return;
  const botoes=[...tela.querySelectorAll('button')].filter(b=>b.offsetParent!==null);
  if(!botoes.length)return;
  e.preventDefault();
  const atual=botoes.includes(document.activeElement)?document.activeElement:null;
  (atual?proximoBotao(botoes,atual,e.key):botoes[0]).focus();
});
