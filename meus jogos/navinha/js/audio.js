// Áudio: música e efeitos sonoros sintetizados com Web Audio (não usa arquivos de som)
let actx=null,master=null,musicaG=null,sfxG=null,musicaSw=null,sfxSw=null,ruido=null,ruidoGrosso=null,motor=null;
// música e efeitos têm liga/desliga separados (a escolha fica guardada no navegador)
let musicaLigada=true,efeitosLigados=true,volMusica=1,volEfeitos=1; // volumes de 0 a 1
try{
  const m=localStorage.getItem('navinha-musica'),ef=localStorage.getItem('navinha-efeitos'),antigo=localStorage.getItem('navinha-som');
  musicaLigada=m!==null?m!=='0':antigo!=='0';
  const vm=parseFloat(localStorage.getItem('navinha-vol-musica')),ve=parseFloat(localStorage.getItem('navinha-vol-efeitos'));
  if(vm>=0&&vm<=1)volMusica=vm;
  if(ve>=0&&ve<=1)volEfeitos=ve;
  efeitosLigados=ef!==null?ef!=='0':antigo!=='0';
}catch(e){}

// O navegador só libera o áudio depois de um clique ou tecla do jogador
function iniciarAudio(){
  if(actx){if(actx.state==='suspended')actx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  actx=new AC();
  master=actx.createGain();master.connect(actx.destination);
  // musicaSw e sfxSw são os "interruptores": 1 = toca, 0 = silêncio
  musicaSw=actx.createGain();musicaSw.gain.value=musicaLigada?volMusica:0;musicaSw.connect(master);
  sfxSw=actx.createGain();sfxSw.gain.value=efeitosLigados?volEfeitos:0;sfxSw.connect(master);
  musicaG=actx.createGain();musicaG.gain.value=.3;musicaG.connect(musicaSw);
  sfxG=actx.createGain();sfxG.gain.value=.55;sfxG.connect(sfxSw);
  ruido=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);
  const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // ruído "granulado" (cada valor se repete 6 amostras): vira o chiado crocante das explosões
  ruidoGrosso=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);
  const d2=ruidoGrosso.getChannelData(0);
  for(let i=0;i<d2.length;i+=6){const v=Math.random()*2-1;for(let j=0;j<6&&i+j<d2.length;j++)d2[i+j]=v}
  proxNota=actx.currentTime+.1;
  setInterval(agendarMusica,60);
}
const audioOk=()=>actx&&actx.state!=='closed';

// nota: oscilador com envelope (f1 > 0 faz deslizar de f0 até f1)
function nota(tipo,f0,f1,t,dur,vol,dest,filtroHz){
  const o=actx.createOscillator(),g=actx.createGain();
  o.type=tipo;o.frequency.setValueAtTime(f0,t);
  if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(vol,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  if(filtroHz){const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=filtroHz;o.connect(f);f.connect(g)}
  else o.connect(g);
  g.connect(dest||sfxG);o.start(t);o.stop(t+dur+.03);
}
// rajada: ruído filtrado (explosões, chiados e percussão)
function rajada(t,dur,vol,f0,f1,dest,tipo,buf){
  const s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();
  s.buffer=buf||ruido;f.type=tipo||'lowpass';f.Q.value=f.type==='bandpass'?1:.5; // Q baixo: sem ressonância (nada de "toc" metálico)
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t,dur/4.5); // queda suave, sem corte seco
  s.connect(f);f.connect(g);g.connect(dest||sfxG);s.start(t);s.stop(t+dur*1.4+.03);
}

// ---------- Música: loop cyberpunk em Lá menor (Am, F, C, G) ----------
const ACORDES=[[220,261.63,329.63],[174.61,220,261.63],[261.63,329.63,392],[196,246.94,293.66]];
const BAIXOS=[55,43.65,65.41,49];
const ARPEJO=[0,1,2,1,0,1,2,1,0,1,2,1,2,1,0,1];
let proxNota=0,passo=0;
function agendarMusica(){
  if(!actx||actx.state!=='running')return;
  if(proxNota<actx.currentTime)proxNota=actx.currentTime+.05;
  while(proxNota<actx.currentTime+.25){
    const t=proxNota,p=passo%16,c=Math.floor(passo/16)%4;
    if(p%2===0)nota('sawtooth',BAIXOS[c]*(p%8===6?2:1),0,t,.2,.5,musicaG,420);
    nota('square',ACORDES[c][ARPEJO[p]]*2,0,t,.1,.12,musicaG,2400);
    if(p%4===0)nota('sine',140,45,t,.18,.9,musicaG);                 // bumbo
    if(p%4===2)rajada(t,.04,.1,7000,7000,musicaG,'highpass');        // chimbal
    if(p===4||p===12)rajada(t,.12,.25,3200,900,musicaG,'bandpass');  // caixa
    proxNota+=.125*(lentidao>0?1.6:1); // com o tempo lento, a música desacelera junto
    passo++;
  }
}
function audioDuck(abaixar){ // música mais baixa durante a pausa
  if(audioOk())musicaG.gain.setTargetAtTime(abaixar?.1:.3,actx.currentTime,.1);
}

// ---------- Efeitos sonoros ----------
function sfxTiro(){
  if(!audioOk())return;
  nota('square',900,260,actx.currentTime,.1,.1,sfxG,3500);
}
function sfxExplosao(grande){ // explosão feita de ruído (sem tons que lembrem metal): estouro, corpo grave e estilhaços
  if(!audioOk())return;
  const t=actx.currentTime,k=grande?1.5:1,v=.9+Math.random()*.2,g=grande?1.1:1; // v varia o som a cada explosão
  rajada(t,.4*k,.3*g,4200*v,180,sfxG,'lowpass');                  // estouro inicial, com ataque instantâneo
  rajada(t,1.0*k,1.0*g,1100*v,45,sfxG,'lowpass',ruidoGrosso);      // corpo granulado que vai ficando grave
  rajada(t+.02,1.4*k,2.0*g,260,30,sfxG,'lowpass');                 // ronco grave
  nota('sine',62*v,30,t,.3,.45*g,sfxG);                             // pancada de sub-grave, curta
  for(let i=0;i<(grande?9:5);i++)                                  // estilhaços estalando
    rajada(t+.06+Math.random()*.5*k,.06,.35,3500+Math.random()*2500,900,sfxG,'highpass');
}
function sfxLento(){ // asteroide cinza: o tempo "afunda"
  if(!audioOk())return;
  const t=actx.currentTime;
  nota('sawtooth',700,60,t,1.1,.25,sfxG,1800);
  nota('sine',300,40,t,1.1,.3);
  rajada(t,1,.15,3000,200);
}
function sfxLentoFim(){ // o tempo volta ao normal
  if(!audioOk())return;
  nota('sawtooth',80,700,actx.currentTime,.6,.18,sfxG,2500);
}
function sfxVida(){ // asteroide amarelo: ganhou vida
  if(!audioOk())return;
  const t=actx.currentTime;
  [523.25,659.25,783.99,1046.5].forEach((f,i)=>nota('triangle',f,0,t+i*.09,.25,.3));
}
function sfxDano(){
  if(!audioOk())return;
  const t=actx.currentTime;
  rajada(t,.3,.7,1500,120);
  nota('sawtooth',180,50,t,.3,.4,sfxG,900);
}
function sfxBossChegando(){ // sirene de alerta enquanto aparece "CHEFE CHEGANDO!"
  if(!audioOk())return;
  const t=actx.currentTime;
  for(let i=0;i<5;i++)nota('square',i%2?420:640,0,t+i*.5,.45,.2,sfxG,2200);
  rajada(t,2.4,.35,200,60);
}
function sfxClique(){
  if(!audioOk())return;
  nota('square',1300,700,actx.currentTime,.05,.1,sfxG,5000);
}

// Power-ups
function sfxEscudo(){ // pegou o escudo: brilho subindo
  if(!audioOk())return;
  const t=actx.currentTime;
  [523.25,783.99,1174.66].forEach((f,i)=>nota('sine',f,0,t+i*.07,.35,.28));
  rajada(t,.4,.12,6000,9000,sfxG,'highpass');
}
function sfxEngrenagem(){ // pegou a engrenagem: catraca metálica subindo
  if(!audioOk())return;
  const t=actx.currentTime;
  for(let i=0;i<4;i++)nota('square',400+i*130,0,t+i*.06,.05,.14,sfxG,3000);
  nota('sawtooth',200,900,t,.3,.14,sfxG,2500);
}
function sfxEscudoQuebra(){ // o escudo absorveu o dano e estourou
  if(!audioOk())return;
  const t=actx.currentTime;
  rajada(t,.25,.5,8000,1500,sfxG,'highpass');
  nota('sine',1400,260,t,.3,.35,sfxG);
  nota('triangle',900,200,t+.03,.25,.2,sfxG);
}

// Turbinas do chefe: zumbido grave contínuo que fica mais forte quanto mais ele se aproxima
function audioMotorBoss(ligar,aprox){
  if(!audioOk())return;
  const agora=actx.currentTime;
  if(ligar&&!motor){
    const o1=actx.createOscillator(),o2=actx.createOscillator(),lfo=actx.createOscillator(),lg=actx.createGain();
    const f=actx.createBiquadFilter(),g=actx.createGain(),s=actx.createBufferSource(),nf=actx.createBiquadFilter(),ng=actx.createGain();
    o1.type='sawtooth';o1.frequency.value=62;o2.type='square';o2.frequency.value=93;
    lfo.frequency.value=7;lg.gain.value=10;lfo.connect(lg);lg.connect(o1.frequency);lg.connect(o2.frequency);
    f.type='lowpass';f.frequency.value=380;o1.connect(f);o2.connect(f);
    s.buffer=ruido;s.loop=true;nf.type='lowpass';nf.frequency.value=700;ng.gain.value=.5;s.connect(nf);nf.connect(ng);ng.connect(f);
    g.gain.value=.0001;f.connect(g);g.connect(sfxG);
    [o1,o2,lfo,s].forEach(n=>n.start());
    motor={g,parar(){[o1,o2,lfo,s].forEach(n=>{try{n.stop()}catch(e){}})}};
  }
  if(!motor)return;
  if(ligar)motor.g.gain.setTargetAtTime(.12+.25*(aprox||0),agora,.15);
  else{
    motor.g.gain.setTargetAtTime(.0001,agora,.1);
    const m=motor;motor=null;setTimeout(()=>m.parar(),600);
  }
}

// ---------- Caixa de som: música e efeitos especiais liga/desliga separados ----------
function guardarSom(){
  try{localStorage.setItem('navinha-musica',musicaLigada?'1':'0');localStorage.setItem('navinha-efeitos',efeitosLigados?'1':'0');localStorage.setItem('navinha-vol-musica',String(volMusica));localStorage.setItem('navinha-vol-efeitos',String(volEfeitos))}catch(e){}
}
function atualizarBotoesSom(){
  const tudoMudo=!musicaLigada&&!efeitosLigados,b=$('som');
  b.classList.toggle('mudo',tudoMudo); // ícone do topo ganha o X só quando tudo está desligado
  const parcial=musicaLigada!==efeitosLigados; // só um dos dois desligado: o ícone ganha uma bolinha vermelha
  b.classList.toggle('parcial',parcial);
  let txt='Opções de som (M liga/desliga tudo)';
  if(tudoMudo)txt='Som desligado: abrir opções (M liga/desliga tudo)';
  else if(parcial)txt=(musicaLigada?'Efeitos especiais desligados':'Música desligada')+': abrir opções (M desliga tudo)';
  b.setAttribute('aria-label',txt);b.title=txt;
  [['optMusica',musicaLigada,'Ligada','Desligada'],['optEfeitos',efeitosLigados,'Ligados','Desligados']].forEach(([id,ligado,on,off])=>{
    const o=$(id);
    o.classList.toggle('desligado',!ligado); // desligado: o botão fica todo vermelho
    o.parentElement.classList.toggle('desligado',!ligado); // e a barra de volume fica mais apagada
    o.setAttribute('aria-pressed',String(ligado));
    o.querySelector('small').textContent=ligado?on:off;
  });
  $('volMusicaTxt').textContent=Math.round(volMusica*100)+'%';
  $('volEfeitosTxt').textContent=Math.round(volEfeitos*100)+'%';
}
function aplicarSom(){
  const t=actx?actx.currentTime:0;
  if(musicaSw)musicaSw.gain.setTargetAtTime(musicaLigada?volMusica:0,t,.02);
  if(sfxSw)sfxSw.gain.setTargetAtTime(efeitosLigados?volEfeitos:0,t,.02);
  guardarSom();atualizarBotoesSom();
}
function alternarMusica(){
  musicaLigada=!musicaLigada;
  if(musicaLigada&&volMusica===0){volMusica=.5;$('volMusica').value=50} // ligar com o volume no zero não adiantaria
  aplicarSom();
}
function alternarEfeitos(){
  efeitosLigados=!efeitosLigados;
  if(efeitosLigados&&volEfeitos===0){volEfeitos=.5;$('volEfeitos').value=50}
  aplicarSom();
}
function ajustarVolume(tipo,valor){ // barras de volume: mexer numa barra desligada liga o som dela
  const v=valor/100;
  if(tipo==='musica'){volMusica=v;if(v>0)musicaLigada=true}
  else{volEfeitos=v;if(v>0)efeitosLigados=true}
  aplicarSom();
}
function alternarTudo(){ // tecla M: silencia tudo, ou religa tudo se já estava tudo desligado
  const ligar=!(musicaLigada||efeitosLigados);
  musicaLigada=efeitosLigados=ligar;aplicarSom();
  if(ligar)sfxClique();
}

function abrirSomCaixa(){abrirCaixa('somCaixa','optMusica')}
function fecharSomCaixa(){fecharCaixa('somCaixa')}

['pointerdown','keydown'].forEach(ev=>addEventListener(ev,iniciarAudio,true));
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))sfxClique()}); // clique em qualquer botão
addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='m'&&!e.repeat)alternarTudo();
  if(e.key==='Escape'&&!$('somCaixa').classList.contains('hide'))fecharSomCaixa();
});
$('som').addEventListener('click',abrirSomCaixa);
$('somFechar').addEventListener('click',fecharSomCaixa);
$('optMusica').addEventListener('click',alternarMusica);
$('optEfeitos').addEventListener('click',alternarEfeitos);
$('volMusica').addEventListener('input',e=>ajustarVolume('musica',+e.target.value));
$('volEfeitos').addEventListener('input',e=>ajustarVolume('efeitos',+e.target.value));
$('volEfeitos').addEventListener('change',()=>sfxTiro()); // ao soltar a barra, toca um efeito de amostra
document.addEventListener('visibilitychange',()=>{if(actx){if(document.hidden)actx.suspend();else actx.resume()}});
$('volMusica').value=Math.round(volMusica*100);$('volEfeitos').value=Math.round(volEfeitos*100);
atualizarBotoesSom();
