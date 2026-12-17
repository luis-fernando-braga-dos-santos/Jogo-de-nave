// Colisões: tiro x asteroide, nave x asteroide e asteroide que chega ao fundo
// Retorna true se o jogo acabou
function colisoes(dt){
  // colisão tiro x inimigo
  for(const f of foes){
    for(const s of shots){
      if(!f.dead&&!s.dead&&Math.hypot(f.x-s.x,f.y-s.y)<f.r+4){f.dead=s.dead=true;sfxExplosao();soltarPoeira(f.x,f.y,f);if(f.gold){lives++;score+=30;sfxVida()}else if(f.gray){lentidao=3.5;score+=30;sfxLento()}else{score+=10}updateHud()}
    }
  }
  // colisão nave x inimigo
  invul-=dt;shake=Math.max(0,shake-dt);
  for(const f of foes){
    if(!f.dead&&invul<=0&&Math.hypot(f.x-ship.x,f.y-ship.y)<f.r+14){ // todos os asteroides causam dano
      f.dead=true;soltarPoeira(f.x,f.y,f);if(hurt())return true;
    }
  }
  // asteroide que chega ao fundo causa dano uma única vez e segue em frente, sem ser destruído
  for(const f of foes){
    if(!f.dead&&!f.passou&&f.y+f.r>=H){
      f.passou=true;
      if(hurt())return true;
    }
    if(f.y-f.r>H+20)f.dead=true; // já saiu da caixa: some sem efeito
  }
  foes=foes.filter(f=>!f.dead);
  shots=shots.filter(s=>!s.dead);
  return false;
}
