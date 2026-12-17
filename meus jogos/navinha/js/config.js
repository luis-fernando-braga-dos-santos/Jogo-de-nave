// Configurações e variáveis globais compartilhadas por todos os arquivos
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=400,H=600;
const $=id=>document.getElementById(id);
let ship,shots,foes,stars,score,lives,best=0,running=false,last=0,spawnT,fireT,keys={},touchX=null,invul=0,shake=0;
let paused=false,raf=0; // pausa e id do requestAnimationFrame
let tempo=0,lentidao=0;            // tempo de jogo em segundos (não conta durante a pausa)
