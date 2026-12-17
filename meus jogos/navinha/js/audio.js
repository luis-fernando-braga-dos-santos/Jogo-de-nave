// Áudio: música e efeitos sonoros sintetizados com Web Audio (não usa arquivos de som)
let actx=null,master=null,musicaG=null,sfxG=null,ruido=null,ruidoGrosso=null,motor=null,somLigado=true;
try{somLigado=localStorage.getItem('navinha-som')!=='0'}catch(e){}

// O navegador só libera o áudio depois de um clique ou tecla do jogador
function iniciarAudio(){
  if(actx){if(actx.state==='suspended')actx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  actx=new AC();
  master=actx.createGain();master.gain.value=somLigado?1:0;master.connect(actx.destination);
  musicaG=actx.createGain();musicaG.gain.value=.3;musicaG.connect(master);
  sfxG=actx.createGain();sfxG.gain.value=.55;sfxG.connect(master);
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

// ---------- Liga/desliga o som (botão ou tecla M) ----------
function atualizarBotaoSom(){
  const b=$('som');
  b.textContent=somLigado?'🔊 Som (M)':'🔇 Mudo (M)';
  b.setAttribute('aria-pressed',String(somLigado));
}
function alternarSom(){
  somLigado=!somLigado;
  try{localStorage.setItem('navinha-som',somLigado?'1':'0')}catch(e){}
  if(master)master.gain.setTargetAtTime(somLigado?1:0,actx.currentTime,.05);
  atualizarBotaoSom();
}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,iniciarAudio,true));
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))sfxClique()}); // clique em qualquer botão
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat)alternarSom()});
$('som').addEventListener('click',alternarSom);
document.addEventListener('visibilitychange',()=>{if(actx){if(document.hidden)actx.suspend();else actx.resume()}});
atualizarBotaoSom();
