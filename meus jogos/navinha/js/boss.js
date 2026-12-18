// Chefe: nave alienígena tecnológica que surge a cada 1 minuto de jogo
// 3 variantes (verde, roxo, vermelho) sorteadas só pela aparência: o comportamento é igual
const BOSS_VIDA_INICIAL=15,BOSS_VIDA_MAXIMA=100; // 1º chefe: 15 de vida; cada chefe seguinte ganha +5, até 100
function vidaDoChefe(n){return Math.min(BOSS_VIDA_MAXIMA,BOSS_VIDA_INICIAL+5*(n-1))} // n = 1º, 2º, 3º chefe...
const BOSS_CORES=[
  {main:'#2fe07a',dark:'#0e4a2b',glow:'#9dffc4'}, // verde
  {main:'#a066ff',dark:'#341a6b',glow:'#d9bcff'}, // roxo
  {main:'#ff4057',dark:'#5a0f1c',glow:'#ffa3ae'}  // vermelho
];
let boss=null,proximoBoss=60,avisoBoss=0;

function spawnBoss(){
  const v=Math.floor(Math.random()*3),vida=vidaDoChefe(proximoBoss/60); // proximoBoss/60 = número deste chefe
  boss={x:W/2,y:-50,w:110,h:70,hp:vida,max:vida,v,c:BOSS_CORES[v],ph:0,hit:0};
  avisoBoss=2.5;sfxBossChegando();
}

function atualizarBoss(dt){
  if(!boss&&tempo>=proximoBoss){spawnBoss();proximoBoss+=60}
  avisoBoss=Math.max(0,avisoBoss-dt);
  if(!boss)return;
  boss.y+=18*dt;
  boss.ph+=dt;
  boss.x=W/2+Math.sin(boss.ph*.9)*(W/2-boss.w/2-10);
  boss.hit=Math.max(0,boss.hit-dt);
}

// Retorna true se o jogo acabou (chefe chegou ao fim da caixa)
function colisoesBoss(){
  if(!boss)return false;
  for(const s of shots){
    if(!s.dead&&Math.abs(s.x-boss.x)<boss.w/2&&Math.abs(s.y-boss.y)<boss.h/2){
      s.dead=true;boss.hp--;boss.hit=.08;
    }
  }
  shots=shots.filter(s=>!s.dead);
  if(boss.hp<=0){
    explodirBoss(boss.x,boss.y,boss.c); // fumaça, parafusos e engrenagens da cor dele
    boss=null;score+=200;shake=.5;updateHud();
    sfxExplosao(true);setTimeout(()=>sfxExplosao(),280);setTimeout(()=>sfxExplosao(),560); // várias explosões seguidas
    return false;
  }
  if(boss.y+boss.h/2>=H){lives=0;updateHud();end();return true} // game over na hora
  return false;
}

function drawBoss(){
  if(!boss)return;
  const b=boss,c=b.c,t=performance.now()/1000;
  const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
  const oval=(x,y,rx,ry)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7)};
  ctx.save();ctx.translate(b.x,b.y);
  ctx.shadowColor=c.main;ctx.shadowBlur=16;
  if(b.v===1){ // roxo: asas em lâmina
    ctx.fillStyle=c.dark;ctx.strokeStyle=c.main;ctx.lineWidth=2;
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*40,0);ctx.lineTo(s*80,-18);ctx.lineTo(s*70,6);ctx.lineTo(s*82,22);ctx.lineTo(s*40,18);ctx.closePath();ctx.fill();ctx.stroke()}
  }
  if(b.v===2){ // vermelho: espinhos
    ctx.fillStyle=c.main;
    for(let i=-3;i<=3;i++){const k=Math.abs(i);ctx.beginPath();ctx.moveTo(i*13-5,-8+k*2);ctx.lineTo(i*13,-34+k*5);ctx.lineTo(i*13+5,-8+k*2);ctx.fill()}
  }
  // casco em disco
  const g=ctx.createLinearGradient(0,-12,0,28);
  g.addColorStop(0,c.main);g.addColorStop(1,c.dark);
  ctx.fillStyle=g;oval(0,8,55,20);ctx.fill();
  ctx.shadowBlur=0;ctx.lineWidth=2;ctx.strokeStyle=c.glow;ctx.stroke();
  // painéis tecnológicos e luzes piscando
  ctx.strokeStyle=c.dark;ctx.lineWidth=1.5;oval(0,8,38,12);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-14,-10);ctx.lineTo(-14,26);ctx.moveTo(14,-10);ctx.lineTo(14,26);ctx.stroke();
  for(let i=-3;i<=3;i++){
    ctx.fillStyle=(reduzirEfeitos||(Math.floor(t*4)+i)%2===0)?c.glow:c.dark;
    dot(i*14,8+Math.sqrt(Math.max(0,1-(i*14/55)**2))*15,2.4);
  }
  // cúpula de vidro
  ctx.fillStyle='rgba(255,255,255,.18)';ctx.strokeStyle=c.glow;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,0,26,22,0,Math.PI,Math.PI*2);ctx.closePath();ctx.fill();ctx.stroke();
  // olhos e detalhes de cada variante
  ctx.shadowColor=c.glow;ctx.shadowBlur=8;
  if(b.v===0){ // verde: olho grande e antenas
    ctx.fillStyle='#fff';oval(0,-8,10,7);ctx.fill();
    ctx.fillStyle=c.dark;oval(0,-8,2.5,6);ctx.fill();
    ctx.strokeStyle=c.glow;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-10,-20);ctx.lineTo(-18,-38);ctx.moveTo(10,-20);ctx.lineTo(18,-38);ctx.stroke();
    ctx.fillStyle=c.glow;dot(-18,-38,3);dot(18,-38,3);
  }else if(b.v===1){ // roxo: três olhos
    for(const x of[-10,0,10]){ctx.fillStyle='#fff';dot(x,-8,3.8);ctx.fillStyle=c.dark;dot(x,-8,1.6)}
  }else{ // vermelho: olho único furioso
    ctx.fillStyle='#fff3c4';oval(0,-8,11,6);ctx.fill();
    ctx.fillStyle=c.dark;oval(0,-8,2,6);ctx.fill();
    ctx.strokeStyle=c.dark;ctx.lineWidth=3;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-16,-18);ctx.lineTo(-3,-13);ctx.moveTo(16,-18);ctx.lineTo(3,-13);ctx.stroke();
  }
  ctx.shadowBlur=0;
  // propulsores
  ctx.fillStyle=c.glow;
  for(const s of[-1,1]){const x=s*30,f=8+Math.sin(t*30)*3;ctx.beginPath();ctx.moveTo(x-4,26);ctx.lineTo(x,26+f);ctx.lineTo(x+4,26);ctx.fill()}
  // flash ao levar tiro
  if(b.hit>0&&!reduzirEfeitos){
    ctx.globalAlpha=.55;ctx.fillStyle='#fff';oval(0,8,55,20);ctx.fill();
    ctx.beginPath();ctx.ellipse(0,0,26,22,0,Math.PI,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function drawBarraBoss(){
  if(!boss)return;
  const w=240,x=(W-w)/2,y=10,hp=Math.max(0,boss.hp);
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-2,y-2,w+4,12);
  ctx.fillStyle=boss.c.main;ctx.fillRect(x,y,w*hp/boss.max,8);
  ctx.strokeStyle=boss.c.glow;ctx.lineWidth=1;ctx.strokeRect(x-2,y-2,w+4,12);
  ctx.fillStyle='#fff';ctx.font='11px "Courier New",monospace';ctx.textAlign='center';
  ctx.fillText('CHEFE  '+hp+'/'+boss.max,W/2,34);
  ctx.textAlign='start';
}

function drawAvisoBoss(){
  if(avisoBoss<=0||(!reduzirEfeitos&&Math.floor(avisoBoss*4)%2!==0))return;
  ctx.fillStyle='#ff4057';ctx.font='bold 22px "Courier New",monospace';ctx.textAlign='center';
  ctx.shadowColor='#ff4057';ctx.shadowBlur=10;
  ctx.fillText('CHEFE CHEGANDO!',W/2,H/2);
  ctx.shadowBlur=0;ctx.textAlign='start';
}
