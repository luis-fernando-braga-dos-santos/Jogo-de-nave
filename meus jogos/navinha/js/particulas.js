// Partículas: poeira dos asteroides destruídos e destroços do chefe (fumaça, parafusos e engrenagens)
let particulas=[],fumacaBoss=null;

// cores de cada tipo de asteroide: [principal, clara, escura]
function coresAsteroide(f){
  if(f.gold)return ['#e6b422','#ffd23f','#a87d0c'];
  if(f.gray)return ['#8d95a3','#cfe0ff','#454c5a'];
  return ['#c4301a','#ffb03a','#5c0f0a'];
}

// poeira da mesma cor do asteroide (amarelo solta poeira amarela, cinza solta poeira cinza...)
function soltarPoeira(x,y,f,outras){ // outras: lista de cores própria (usada pelos power-ups)
  const cores=outras||coresAsteroide(f);
  for(let i=0;i<18;i++){
    const a=Math.random()*Math.PI*2,v=40+Math.random()*140,vida=.5+Math.random()*.5;
    particulas.push({t:'d',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*4,vida,max:vida,cor:cores[i%3]});
  }
  for(let i=0;i<4;i++){ // nuvens maiores e suaves no centro
    const vida=.45+Math.random()*.3;
    particulas.push({t:'n',x:x+(Math.random()-.5)*10,y:y+(Math.random()-.5)*10,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,r:10+Math.random()*8,vida,max:vida,cor:cores[0]});
  }
}

// destruição do chefe: fumaça subindo + parafusos e engrenagens na cor dele voando e caindo
function soltarFumaca(x,y,c){
  const vida=1.1+Math.random()*1.1;
  particulas.push({t:'f',x,y,vx:(Math.random()-.5)*50,vy:-(30+Math.random()*60),r:10+Math.random()*10,vida,max:vida,cor:Math.random()<.35?c.dark:'#4a4a55'});
}
function explodirBoss(x,y,c){
  fumacaBoss={x,y,c,t:1.6,acc:0}; // continua soltando fumaça por um tempo
  for(let i=0;i<24;i++){
    const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.3,v=90+Math.random()*220,vida=1.4+Math.random();
    particulas.push({t:i%2?'g':'p',x:x+(Math.random()-.5)*60,y:y+(Math.random()-.5)*30,vx:Math.cos(a)*v,vy:Math.sin(a)*v,
      r:6+Math.random()*7,rot:Math.random()*6,spin:(Math.random()-.5)*10,vida,max:vida,grav:320,cor:c.main,escura:c.dark});
  }
  for(let i=0;i<14;i++)soltarFumaca(x+(Math.random()-.5)*70,y+(Math.random()-.5)*30,c);
}

function atualizarParticulas(dt){
  if(fumacaBoss){
    fumacaBoss.t-=dt;fumacaBoss.acc+=dt;
    while(fumacaBoss.acc>.06){
      fumacaBoss.acc-=.06;
      soltarFumaca(fumacaBoss.x+(Math.random()-.5)*70,fumacaBoss.y+(Math.random()-.5)*30,fumacaBoss.c);
    }
    if(fumacaBoss.t<=0)fumacaBoss=null;
  }
  for(const p of particulas){
    p.vida-=dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.grav)p.vy+=p.grav*dt;
    if(p.t==='d'||p.t==='n'||p.t==='f'){const d=Math.pow(.05,dt);p.vx*=d;p.vy*=p.t==='f'?1:d} // arrasto (a fumaça continua subindo)
    if(p.spin)p.rot+=p.spin*dt;
  }
  particulas=particulas.filter(p=>p.vida>0);
}

function desenharEngrenagem(p){
  const r=p.r,n=8,w=Math.PI/n;
  ctx.beginPath();
  for(let i=0;i<n;i++){
    const a=i*2*w;
    [[a-w*.9,.72],[a-w*.4,1],[a+w*.4,1],[a+w*.9,.72]].forEach(([ang,k],j)=>{
      const px=Math.cos(ang)*r*k,py=Math.sin(ang)*r*k;
      if(i===0&&j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    });
  }
  ctx.closePath();
  ctx.fillStyle=p.cor;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=p.escura;ctx.stroke();
  ctx.fillStyle=p.escura;ctx.beginPath();ctx.arc(0,0,r*.3,0,7);ctx.fill();
}
function desenharParafuso(p){
  const r=p.r;
  ctx.fillStyle=p.cor;ctx.strokeStyle=p.escura;ctx.lineWidth=1.2;
  ctx.fillRect(-r*.25,-r*.55,r*.5,r*1.6);ctx.strokeRect(-r*.25,-r*.55,r*.5,r*1.6); // corpo
  ctx.fillRect(-r*.6,-r,r*1.2,r*.45);ctx.strokeRect(-r*.6,-r,r*1.2,r*.45);         // cabeça
  ctx.beginPath();
  for(let i=0;i<3;i++){ctx.moveTo(-r*.25,r*(-.2+i*.4));ctx.lineTo(r*.25,r*(-.05+i*.4))} // rosca
  ctx.stroke();
}

function drawParticulas(){
  for(const p of particulas){ // primeiro poeira e fumaça (ficam atrás)
    if(p.t==='g'||p.t==='p')continue;
    const k=Math.max(0,p.vida/p.max);
    ctx.save();ctx.translate(p.x,p.y);
    if(p.t==='d'){
      ctx.globalAlpha=k;ctx.fillStyle=p.cor;ctx.beginPath();ctx.arc(0,0,p.r*(.4+.6*k),0,7);ctx.fill();
    }else{
      ctx.globalAlpha=(p.t==='f'?.55:.4)*k;ctx.fillStyle=p.cor;
      ctx.beginPath();ctx.arc(0,0,p.r*(1+(1-k)*(p.t==='f'?1.8:1.2)),0,7);ctx.fill();
    }
    ctx.restore();
  }
  for(const p of particulas){ // depois parafusos e engrenagens
    if(p.t!=='g'&&p.t!=='p')continue;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
    ctx.globalAlpha=Math.min(1,p.vida/p.max*3.3);
    if(p.t==='g')desenharEngrenagem(p);else desenharParafuso(p);
    ctx.restore();
  }
}
