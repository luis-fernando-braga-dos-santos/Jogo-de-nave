// Fundo do universo: estrelas, nebulosas, planetas, galáxias, sóis e buracos negros
stars=Array.from({length:50},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*1.5+.5}));

// fundo do universo: nebulosas, planetas, galáxias, sóis e buracos negros que surgem de vez em quando
const BGC=[['#ff4fd8','#6a3cff'],['#2fe0c8','#2a6bff'],['#ff8a3c','#d6336c'],['#7b5cff','#2fd0ff'],['#9dff5c','#1fa88a']];
let bg=[],bgT=0;
function spawnBg(anywhere){
  const t=['nebula','nebula','planet','planet','galaxy','sun','hole'][Math.floor(Math.random()*7)];
  const r={nebula:110+Math.random()*60,planet:25+Math.random()*30,galaxy:50+Math.random()*30,sun:40+Math.random()*30,hole:30+Math.random()*16}[t];
  const o={t,r,x:Math.random()*W,y:anywhere?Math.random()*H:-r*2,v:{nebula:12,planet:16,galaxy:12,sun:10,hole:14}[t],c:BGC[Math.floor(Math.random()*BGC.length)],rot:Math.random()*6,ring:Math.random()<.4,pts:null};
  if(t==='galaxy')o.pts=Array.from({length:140},(_,i)=>{const d=Math.random();return{a:d*5+(i%2)*Math.PI+Math.random()*.4,d,s:Math.random()*1.6+.4}});
  bg.push(o);
}
function drawBgObj(o){
  const r=o.r;
  ctx.save();ctx.translate(o.x,o.y);
  if(o.t==='nebula'){
    ctx.globalAlpha=.4;
    for(let k=0;k<3;k++){
      const cx=Math.cos(o.rot*3+k*2.1)*r*.5,cy=Math.sin(o.rot*3+k*2.1)*r*.4,rr=r*(.7+k*.15),col=o.c[k%2];
      const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rr);
      g.addColorStop(0,col);g.addColorStop(1,col+'00');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,rr,0,7);ctx.fill();
    }
  }else if(o.t==='sun'){
    const g=ctx.createRadialGradient(0,0,0,0,0,r*1.8);
    g.addColorStop(0,'#fffbe0');g.addColorStop(.3,'#ffd23f');g.addColorStop(.55,'#ff8a2a88');g.addColorStop(1,'#ff6a1a00');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.8,0,7);ctx.fill();
  }else if(o.t==='hole'){
    const rings=['#ffe2a0','#ff9a3c','#ff4fd8'];
    ctx.lineWidth=3;
    const disk=(a0,a1)=>rings.forEach((col,i)=>{ctx.strokeStyle=col;ctx.globalAlpha=.85-i*.15;ctx.beginPath();ctx.ellipse(0,0,r*(1.9-i*.25),r*(.5-i*.06),-.3,a0,a1);ctx.stroke()});
    disk(0,7);
    ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.shadowColor='#b86bff';ctx.shadowBlur=14;
    ctx.beginPath();ctx.arc(0,0,r*.8,0,7);ctx.fill();ctx.shadowBlur=0;
    disk(0,Math.PI);
  }else if(o.t==='planet'){
    const ringArc=(a0,a1)=>{ctx.strokeStyle=o.c[1];ctx.lineWidth=5;ctx.globalAlpha=.6;ctx.beginPath();ctx.ellipse(0,0,r*1.8,r*.4,-.35,a0,a1);ctx.stroke();ctx.globalAlpha=1};
    if(o.ring)ringArc(Math.PI,Math.PI*2);
    const g=ctx.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);
    g.addColorStop(0,o.c[0]);g.addColorStop(.7,o.c[1]);g.addColorStop(1,'#120d2e');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
    ctx.save();ctx.clip();ctx.strokeStyle='#ffffff';ctx.globalAlpha=.12;ctx.lineWidth=r*.12;
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(-r,i*r*.35);ctx.lineTo(r,i*r*.35+r*.15);ctx.stroke()}
    ctx.restore();
    if(o.ring)ringArc(0,Math.PI);
  }else{
    ctx.rotate(o.rot);ctx.scale(1,.55);
    const g=ctx.createRadialGradient(0,0,0,0,0,r*.5);
    g.addColorStop(0,'#fff6e0');g.addColorStop(1,o.c[0]+'00');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*.5,0,7);ctx.fill();
    o.pts.forEach(p=>{ctx.globalAlpha=.8-p.d*.5;ctx.fillStyle=p.d<.5?'#ffffff':o.c[1];ctx.fillRect(Math.cos(p.a)*p.d*r,Math.sin(p.a)*p.d*r,p.s,p.s)});
  }
  ctx.restore();
}

function atualizarFundo(dt){
  bgT-=dt;if(bgT<=0&&bg.length<4){spawnBg();bgT=4+Math.random()*5}
  bg.forEach(o=>{o.y+=o.v*dt;o.rot+=dt*.08});bg=bg.filter(o=>o.y<H+o.r*2.2);
  stars.forEach(s=>{s.y+=s.s*30*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});
}

function drawFundo(){
  bg.forEach(drawBgObj);
  ctx.fillStyle='#cfd0ff';
  stars.forEach(s=>ctx.fillRect(s.x,s.y,s.s,s.s));
}
