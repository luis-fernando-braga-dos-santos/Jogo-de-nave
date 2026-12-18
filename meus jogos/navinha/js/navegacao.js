// Navegação por teclado nos menus: as setas movem entre os botões (↑ no topo chega ao botão de som) e Enter/Espaço aperta o botão focado
const TELAS=['somCaixa','acessCaixa','confirma','pause','msg','menu']; // da mais à frente para a mais ao fundo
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
  // sem vizinho na direção: esquerda/direita seguem a ordem dos botões, para baixo dá a volta
  // e para cima devolve null (nada acima da tela: o chamador sobe para o botão de som)
  const i=botoes.indexOf(atual);
  if(horiz)return botoes[(i+sinal+botoes.length)%botoes.length];
  return sinal>0?botoes[0]:null;
}

addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  const tela=telaAberta();
  if(!tela)return;
  const atual=document.activeElement;
  if(atual&&atual.type==='range'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return; // ←/→ mexem na barra de volume
  const botoes=[...tela.querySelectorAll('button,input[type="range"]')].filter(b=>b.offsetParent!==null&&!b.disabled);
  if(!botoes.length)return;
  e.preventDefault();
  const topo=['pausar','acess','som'].map($).filter(b=>!b.disabled&&!b.inert);
  if(topo.includes(atual)){ // linha de botões do topo: ←/→ trocam de botão e ↓ volta para a tela
    const i=topo.indexOf(atual);
    if(e.key==='ArrowLeft'&&i>0)topo[i-1].focus();
    if(e.key==='ArrowRight'&&i<topo.length-1)topo[i+1].focus();
    if(e.key==='ArrowDown')botoes[0].focus();
    return;
  }
  const caixa=tela.id==='somCaixa'||tela.id==='acessCaixa';
  if(!botoes.includes(atual)){ // foco fora da tela aberta: volta para ela
    (caixa?botoes.find(b=>!b.classList.contains('fechar'))||botoes[0]:e.key==='ArrowUp'?$('som'):botoes[0]).focus();
    return;
  }
  (proximoBotao(botoes,atual,e.key)||(caixa?atual:$('som'))).focus(); // ↑ no primeiro botão sobe para o topo (dentro de uma caixa, fica nela)
});
