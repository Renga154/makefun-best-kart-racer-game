import { AEGIS, AQUA, FOAM, INK, SLICK, SUN, TURBO } from './config.js';
import { box, c, dot, glint, grad, line, oval, path, place, poly, pop, text } from './paint.js';

export function itemIcon(id,x,y,s) {
  place(x,y,id===TURBO?.29:0,s);
  if(id===TURBO) {
    box(-14,-20,28,40,6,'#ff4631',INK,3);
    box(-12,-16,7,32,2,'#ff7a32');
    box(-15,-22,30,6,3,'#d8ffff',INK,2);
    box(-14,16,28,6,3,'#b1ecf3',INK,2);
    poly([-2,-14,9,-14,2,-3,12,-3,-7,15,-2,3,-12,3],SUN,INK,1.8);
  } else if(id===SLICK) {
    path('M0 -22 C-4 -12 -19 -3 -19 7 A19 17 0 1 0 19 7 Q19 -2 0 -22','#a668fc',INK,3);
    oval(0,8,16,13,'#512692');
    oval(-6,6,3,5,FOAM);oval(6,6,3,5,FOAM); oval(-7,-4,4,2,'#ead8ff');
  } else if(id===AEGIS) {
    dot(0,0,21,'#09b9ec',INK,3); dot(0,0,18,'#2575e9',AQUA,3);
    path('M0 -13 L12 -8 Q12 7 0 14 Q-12 7 -12 -8Z','#dfffff',INK,2);
    path('M0 -10 L9 -6 Q8 5 0 10Z','#43eade'); glint(14,-13,9);
  } else {
    box(-16,-16,32,32,7,'#243a5c','#7394b4',2);
    text('?',0,-1,26,'#93afc9','center');
  }
  pop();
}

function pickup(q,t) {
  const pulse=Math.sin(t*4+q.x);
  place(q.x,q.y,0,1+pulse*.045);
  oval(0,8,27,21,'#20254d54');
  const g=c.createRadialGradient(0,0,5,0,0,42);
  g.addColorStop(0,'#5dffffda');g.addColorStop(1,'#5dffff00');
  dot(0,0,42,g);
  place(0,-3-pulse*2,.15+pulse*.14);
  box(-19,-16,38,38,7,'#1b5dbc',INK,2.2);
  box(-19,-20,38,36,7,grad(-20,37,'#9ffffe','#00e0f5','#148cfe'),'#edffff',2.8);
  path('M-16 3 L5 -17 H14 L-16 12Z','#ffffff55');
  text('?',0,-3,30,FOAM,'center',1000,0,4);
  pop(); glint(-19,-17,7+pulse*3); glint(21,9,6-pulse*3);pop();
}
function exhaust(t) {
  const len=60+12*Math.sin(t*46);
  for(const sign of [-1,1]) {
    place(sign*11,28,sign*-.065);
    const g=grad(0,len*1.5,'#ffffcb','#08f8ff','#18c4ff00');
    poly([-8,0,-12,22,-7,18,-6,len*1.2,0,len*.95,4,len*1.54,11,20,7,0],g);
    poly([-7,0,-5,28,0,len*.91,6,21,7,0],'#43fff6');
    poly([-5,0,-4,18,0,len*.59,5,16,5,0],'#fffcd2');
    pop();
  }
  for(let j=0;j<14;j++) {
    const d=(t*340+j*32.7)%131;
    const x=(j%2?-1:1)*(11+j*1.3);
    poly([x,28+d,x+2,28+d,x,53+d],j%3?AQUA:FOAM);
  }
}
function tire(x,y,angle) {
  place(x,y,angle);
  box(-6.5,-9,13,19,3.6,'#192034','#070f27',2);
  box(-4.5,-7.5,9,5,1.4,'#46506a');
  line([-4,5,4,5],'#303951',2);line([-1,-7,-1,7],'#0b172b',1.5);pop();
}
export function drawKart(k,x,y,angle,scale,t) {
  place(x,y,angle+Math.PI/2+k.spin*7.57,scale);
  if(k.shield){
    dot(0,0,41,'#42ffff2d','#aaffff',2.2);
    dot(0,0,44,null,'#3cfcffad',2); glint(30,-30,9);
  }
  oval(2,5,26,32,'#0c173c57');
  box(-22,-17,44,46,10,'#111939b3');
  if(k.boost)exhaust(t);
  box(-18,-21,36,47,7,'#202838',INK,2);
  for(const sign of [-1,1]) {
    tire(18*sign,-13,k.steer*.38);
    tire(19*sign,15,0);
    box(10*sign-4,20,8,11,2,'#9bb2be',INK,2);
    box(10*sign-3,27,6,3,1,INK);
    place(0,0,0,sign,1);
    path('M10 -8 L22 -3 L22 7 L12 15Z',k.color,INK,1.7);
    line([15,2,20,0],k.stripe,2.3);
    pop();
  }
  path('M-12 -19 L-17 -23 L-13 -29 Q0 -34 13 -29 L17 -23 L12 -19 L10 0 H-10Z',k.color,INK,2.1);
  path('M-5 -30 L5 -30 L4 -16 L-4 -16Z',k.stripe);
  line([-12,-26,-8,-27],'#fffdd0',2.5); line([12,-26,8,-27],'#fffdd0',2.5);
  box(-14,3,28,19,6,k.shade,INK,1.5);
  for(const sign of [-1,1]){
    dot(sign*11,-10,4.4,k.stripe,INK,1.6);
    oval(sign*10,4,5,8,k.color,INK,1.2);
  }
  if(!k.id){
    place(-8,7,.58+.16*Math.sin(t*24)*Math.min(1,k.speed/120));
    path('M0 0 Q-7 1 -5 10 L-8 18 L-2 15 L1 19 Q6 12 2 4Z',SUN,INK,1.5);
    line([-2,4,-3,10],'#ff9418',1.4);pop();
  }
  // Helmet, chin guard, tinted visor and helmet stripe.
  place(k.steer*1.9,-1,k.steer*.2);
  dot(0,1,14.7,k.shade,INK,2.4);
  dot(0,-1,13.7,k.color);
  path('M-3 -13 Q-6 -3 -4 12 L4 12 Q6 -3 3 -13Z',k.stripe);
  path('M-13 -4 Q-12 -16 0 -16 Q12 -16 13 -4 Q0 -11 -13 -4Z','#102a50',INK,1.6);
  path('M-10 -8 Q-4 -17 6 -12 Q-4 -12 -10 -8','#5eebff');
  if(!k.id)for(const sign of [-1,1]) {
    dot(sign*12,-2,3.7,'#ae572a',INK,1.5);dot(sign*12,-2,1.8,'#ffaf78');
  }
  oval(-7,1,2.8,4,'#ffffffb8'); line([-8,10,-6,11],'#ffffff77',1.7);pop();
  box(-19,18,38,9,2,k.shade,INK,2);
  box(-18,17,36,6,1.5,k.color,INK,1.1);
  box(-14,18,28,1.7,.6,'#ffffff9e');
  for(const s of [-1,1])box(s*18-1.8,16,3.6,10,1,k.stripe,INK,1.2);
  pop();
}
export function drawRacers(state,view,t) {
  const near=q=>(q.x-view.cx)**2+(q.y-view.cy)**2<view.radius**2;
  for(const k of state.karts) {
    if(!near(k))continue;
    for(let j=1;j<k.skid.length;j++){
      const b=k.skid[j],a=k.skid[j-1]; if(!b.show)continue;
      for(const sign of [-16,16]){
        line([a.x+Math.sin(a.angle)*sign,a.y-Math.cos(a.angle)*sign,
          b.x+Math.sin(b.angle)*sign,b.y-Math.cos(b.angle)*sign],'#18233850',5);
      }
    }
  }
  for(const q of state.boxes)if(!q.cooldown&&near(q)) {
    place(q.x,q.y,-view.rotation); pickup({x:0,y:0},t+q.x); pop();
  }
  for(const q of state.slicks) if(near(q)) {
    place(q.x,q.y,t*.12);
    path('M-20 2 C-35 -19 -8 -15 -4 -20 C21 -31 18 -12 27 -4 C42 9 13 24 3 20 Q-35 23 -20 2','#20193a','#aa76fb',2);
    oval(-9,-9,8,3,'#9962ec');dot(9,9,4,'#54478c');pop();
  }
  for(const p of state.particles) if(near(p)){
    c.globalAlpha=Math.min(1,p.life*4);dot(p.x,p.y,p.size,p.color);
  }
  c.globalAlpha=1;
  for(const k of [...state.karts].reverse())if(!k.time&&near(k))drawKart(k,k.x,k.y,k.angle,1.16,t);
}
