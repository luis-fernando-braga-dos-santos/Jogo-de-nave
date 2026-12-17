// Asteroides de lava (e o amarelo raro): surgem, descem e são desenhados aqui
function atualizarAsteroides(dt){
  spawnT-=dt;
  if(spawnT<=0){
    const lvl=Math.min(score/200,6);
    const sorteio=Math.random(); // 6% amarelo (+1 vida), 3% cinza (tempo lento)
    foes.push({x:Math.random()*(W-40)+20,y:-20,r:16,v:80+lvl*18+Math.random()*40,ph:Math.random()*6,gold:sorteio<.06,gray:sorteio>=.06&&sorteio<.09,bonus:sorteio<.09,shape:Array.from({length:9},()=>.75+Math.random()*.4),rot:Math.random()*6,spin:(Math.random()-.5)*2});
    spawnT=Math.max(.35,1-lvl*.1);
  }
  foes.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin(f.y/40+f.ph)*30*dt;f.rot+=f.spin*dt});
}

// asteroide rochoso, irregular, com olhos malvados
function drawRock(f){
  const n=f.shape.length,c=f.gold?['#e6b422','#a87d0c']:f.gray?['#8d95a3','#454c5a']:['#c4301a','#5c0f0a'];
  ctx.save();ctx.translate(f.x,f.y);
  ctx.shadowColor=f.gold?'#ffd23f':f.gray?'#cfe0ff':'#ff4a1c';ctx.shadowBlur=f.bonus?14:18;
  ctx.rotate(f.rot);
  ctx.beginPath();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=f.r*f.shape[i];ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  ctx.closePath();ctx.fillStyle=c[0];ctx.fill();
  ctx.shadowBlur=0;ctx.lineWidth=2;ctx.strokeStyle=c[1];ctx.stroke();
  ctx.fillStyle=f.bonus?c[1]:'#ffb03a';
  ctx.beginPath();ctx.arc(f.r*.4,f.r*.45,f.r*.17,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(-f.r*.5,f.r*.4,f.r*.11,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(f.r*.1,-f.r*.6,f.r*.1,0,7);ctx.fill();
  if(!f.bonus){ctx.strokeStyle='#ffb03a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-f.r*.2,-f.r*.1);ctx.lineTo(f.r*.1,f.r*.15);ctx.lineTo(f.r*.55,f.r*.05);ctx.moveTo(f.r*.1,f.r*.15);ctx.lineTo(-f.r*.1,f.r*.6);ctx.stroke()}
  ctx.restore();
  // olhos (sem girar com a rocha)
  ctx.save();ctx.translate(f.x,f.y-f.r*.1);ctx.scale(f.r/16,f.r/16);
  ctx.shadowColor=f.bonus?'#ff2d3d':'#ffe96b';ctx.shadowBlur=6;ctx.fillStyle=f.bonus?'#ff3b4a':'#fff2a0';
  for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*6,0,4,3,0,0,7);ctx.fill()}
  ctx.shadowBlur=0;ctx.fillStyle='#1a0f1f';
  for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*6,0,1.3,0,7);ctx.fill()}
  ctx.strokeStyle='#1a0f1f';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-11,-6);ctx.lineTo(-2,-2);ctx.moveTo(11,-6);ctx.lineTo(2,-2);ctx.stroke();
  ctx.restore();
}

function drawAsteroides(){
  foes.forEach(drawRock);
}

// Efeito do asteroide cinza: tom azulado na tela e contagem regressiva do tempo lento
function drawLentidao(){
  if(lentidao<=0)return;
  ctx.fillStyle='rgba(120,170,255,.13)';ctx.fillRect(0,0,W,H);
  const w=160,x=(W-w)/2,y=H-26;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x-2,y-2,w+4,10);
  ctx.fillStyle='#9ec5ff';ctx.fillRect(x,y,w*Math.min(1,lentidao/3.5),6);
  ctx.fillStyle='#dbe8ff';ctx.font='11px "Courier New",monospace';ctx.textAlign='center';
  ctx.fillText('TEMPO LENTO '+lentidao.toFixed(1)+'s',W/2,y-6);ctx.textAlign='start';
}
