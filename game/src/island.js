import { FOAM, INK, SUN, angleDiff } from './config.js';
import { createRandom } from './random.js';
import { at, COUNT, points } from './track.js';
import { gridSpot } from './world.js';
import { box, c, checker, chevron, dot, glint, line, oval, path, place, poly, pop } from './paint.js';

function loop(offset=0,wave=0) {
  const p=new Path2D();
  for(let i=0;i<COUNT;i++){
    const a=i/COUNT*Math.PI*2;
    const q=at(i,offset+wave*(Math.sin(19*a)+Math.cos(31*a)*.56+Math.sin(63*a)*.21));
    if(i)p.lineTo(q.x,q.y); else p.moveTo(q.x,q.y);
  }
  p.closePath(); return p;
}
const course=loop();
// Pairs of rubber marks follow the racing line through the loaded corners.
const rubber=[];
for(let i=0;i<COUNT;i+=11) {
  const delta=angleDiff(at(i+7).angle-at(i-7).angle);
  if(Math.abs(delta)<.53)continue;
  for(const d of [-18,18]){
    const p=new Path2D();
    for(let j=-8;j<=8;j++){
      const q=at(i+j,d+Math.sign(delta)*(44-.23*j*j));
      if(j===-8)p.moveTo(q.x,q.y);else p.lineTo(q.x,q.y);
    }
    rubber.push({...at(i),p});
  }
}
const shore=[];
for(const sign of [-1,1]) {
  shore.push([loop(sign*313,16),154,'#1cccdc'],[loop(sign*315,16),98,'#53e4da'],
    [loop(sign*318,16),52,'#91f4db'],[loop(sign*317,16),25,'#f4ffea'],
    [loop(sign*290,16),59,'#ffdd91'],[loop(sign*275,16),64,'#ffedac'],
    [loop(sign*219,13),70,'#edc572'],[loop(sign*216,13),68,'#66c54a'],
    [loop(sign*210,13),69,'#a6e754']);
}
const stripes=[...shore,[course,432,'#96dd51'],[course,412,'#60bd51'],
  [course,399,'#255665'],[course,393,'#fefbe0'],[course,362,'#142641'],
  [course,355,'#36465f'],[course,344,'#ffffdd'],[course,337,'#465775'],
  [course,312,'#536380']];
const markings=[];
for(let i=0;i<COUNT;i+=2) for(const side of [-1,1]) {
  const q=[];
  for(const r of [196,181]) for(const j of r===196?[0,1,2]:[2,1,0]) {
    const a=at(i+j,side*r); q.push(a.x,a.y);
  }
  if(i%4===0)markings.push({...at(i+1,side*190),q});
}
const rng=createRandom(5216);
const props=[], specks=[], sea=[];
for(let i=0;i<5100;i++) {
  const p=rng()*COUNT, lane=(rng()-.5)*628;
  const q=at(p,lane);
  if(Math.abs(lane)<165 || Math.abs(lane)>204)
    specks.push({...q,lane,size:1+rng()*4.3,t:rng()});
}
for(let i=0;i<COUNT;i+=1) {
  for(const side of [-1,1]) {
    if(i%6===0) {
      const p=at(i,side*(256+rng()*34)),v=rng();
      props.push({...p,type:v<.55?'palm':v<.70?'board':'shade',t:rng()*14,size:.72+rng()*.45});
    }
    if(i%2===0)props.push({...at(i+rng(),side*(207+rng()*19)),type:'leaf',t:rng()*9,size:.54+rng()*.7});
    if(rng()<.19)props.push({...at(i,side*(269+rng()*33)),type:'star',size:5+rng()*6,t:rng()*9});
  }
}
for(let i=0;i<4900;i++)sea.push({x:rng()*5100-1000,y:rng()*4100-900,t:rng()*6.28,r:3+rng()*18});
const bubbles=[],schools=[],buoys=[];
function clearance(q) {
  let best=Infinity;
  for(const p of points)best=Math.min(best,(p.x-q.x)**2+(p.y-q.y)**2);
  return Math.sqrt(best);
}
function crowded(list,q,min) {
  return list.some(p=>(p.x-q.x)**2+(p.y-q.y)**2<min*min);
}
const decor=[],large=[];
for(const q of props) {
  if(q.type==='leaf')decor.push(q);
  else if(q.type!=='star'&&!crowded(large,q,74)){large.push(q);decor.push(q);}
}
for(const q of props)if(q.type==='star'&&!crowded(large,q,36))decor.push(q);
for(let i=0;i<COUNT;i++) for(const side of [-1,1]){
  const w=i/COUNT*2*Math.PI;
  const ripple=16*(Math.sin(19*w)+Math.cos(31*w)*.56+Math.sin(63*w)*.21);
  for(let j=0;j<3;j++){
    const q={...at(i+rng(),side*(329+rng()*16)+ripple),r:1+rng()*3.5};
    if(clearance(q)>318)bubbles.push(q);
  }
  if(i%22===4)schools.push({...at(i,side*(446+70*rng())),t:rng()*2});
  if(i%15===3){
    const p=at(i,side*(i>COUNT-22?442:387));
    if(clearance(p)>367 && !crowded(buoys,p,158))buoys.push(p);
  }
}

export function palm(x,y,angle,size) {
  place(x,y,angle,size);
  oval(8,11,44,31,'#21544e3d');
  dot(0,0,9,'#ac602f',INK,2);
  for(let j=0;j<8;j++) {
    place(0,0,j*.785,(j%3===0?1.1:.85),j%2?1:.89);
    path('M-3 2 Q11 -22 36 -12 L30 -8 L40 -10 Q52 -5 56 7 Q47 2 40 4 L38 0 L36 5 L26 6 L22 1 L21 7 Q11 9 -3 2',
      j%2?'#0d9958':'#12ae54','#105d50',1.8);
    path('M-2 1 Q12 -21 36 -12 L30 -8 L40 -10 Q50 -6 56 7 Q34 -9 -2 1',j%2?'#67d839':'#a1e640');
    path('M1 0 Q28 -9 49 1',null,'#237a40',1.3); pop();
  }
  dot(-4,-2,4,'#ffba31','#724125',1); dot(3,2,4,'#f19119','#724125',1); pop();
}
function parasol(x,y,t,size) {
  place(x,y,t,size);
  const color=['#ff5567','#08bcd6','#ff932d'][Math.floor(t)%3];
  dot(6,8,34,'#a9603b4d');
  for(let j=0;j<10;j++) {
    place(0,0,j*Math.PI/5);
    path('M0 0 L31 -10 Q37 0 31 10Z',j%2?FOAM:color,'#b062462e',1);
    poly([0,0,31,8,31,10],'#70304c23'); pop();
  }
  dot(0,0,4,FOAM,'#cb653d',1.5); pop();
}
function surfboard(x,y,t,size) {
  place(x,y,t,size);
  oval(4,6,12,34,'#94462954');
  path('M0 -38 Q21 -21 10 30 Q0 35 -10 30 Q-21 -21 0 -38',FOAM,'#844f3b',1.8);
  path('M0 -36 Q10 -17 5 31 L-5 31 Q-10 -17 0 -36','#13bac8');
  poly([-12,1,12,-10,12,-4,-12,8],'#ff4763');
  poly([-11,11,12,0,11,4,-11,16],'#ffa31e');
  line([0,19,0,27],INK,2.6);pop();
}
function fish(x,y,t,angle) {
  place(x,y,angle+.14*Math.sin(t));
  for(const [u,v,s] of [[-25,-10,.8],[2,0,1.2],[31,-14,.9],[-20,15,.63],[25,16,.65]]) {
    place(u+Math.sin(v+t)*8,v,.14*Math.sin(t+v),s);
    path('M-5 0 Q2 -6 11 0 Q3 6 -5 0 L-11 4 L-10 -4Z','#007db9a1');
    pop();
  }
  pop();
}
function buoy(q) {
  place(q.x,q.y,q.t,q.size);
  dot(3,4,17,'#004b6b44');
  dot(0,0,12,null,'#af4232',11);
  dot(0,0,12,null,'#ff5337',9);
  for(let j=0;j<4;j++){place(0,0,j*1.57);poly([7,-2,16,-4,16,4,7,2],FOAM);pop();}
  pop();
}
function foliage(x,y,t,size) {
  place(x,y,t,size);
  for(let i=0;i<5;i++){
    place(0,0,i*1.26);
    oval(7,0,10,5,'#198950'); oval(9,-1,8,3,'#4bba37');
    pop();
  }
  if(t>4) {
    for(let j=0;j<5;j++) dot(Math.cos(j*1.26)*4,Math.sin(j*1.26)*4,3.5,t>7?'#ff5960':FOAM);
    dot(0,0,2.5,'#ffb325');
  }
  pop();
}
function starfish(x,y,t,size) {
  place(x,y,t,size);
  const pts=[];
  for(let j=0;j<10;j++) {const r=j%2?.4:1;pts.push(r*Math.cos(.628*j),r*Math.sin(.628*j));}
  poly(pts,'#ff8055','#e05c3b',.17); dot(0,0,.18,'#fff794');pop();
}
function stroke(p,width,color) {
  c.strokeStyle=color; c.lineWidth=width; c.stroke(p);
}
function grid() {
  place(points[0].x,points[0].y,points[0].angle);
  box(-33,-169,66,338,0,INK);
  checker(-30,-170,3,17,20,INK,'#fffee9');
  for(const side of [-1,1]) {
    place(0,side*195,side<0?0:Math.PI);
    box(-11,-17,22,34,5,INK);box(-7,-13,14,26,3,'#fa444f');
    box(-6,-12,12,7,2,'#fffaba');
    line([0,2,0,-76],INK,6);line([0,2,0,-76],FOAM,2);
    box(-50,-76,50,32,1,FOAM,INK,3);
    checker(-49,-75,6,4,8);
    dot(0,-78,4,SUN,INK,1.2);pop();
  }
  pop();
  for(let i=0;i<6;i++){
    const p=gridSpot(i); place(p.x,p.y,p.angle);
    line([-21,-39,33,-39,33,39,-21,39],'#ffffff89',3.2);
    line([-32,-27,-32,27],'#ffffff5b',2);
    pop();
  }
}
export function drawIsland(view,t) {
  const near=q=>(q.x-view.cx)**2+(q.y-view.cy)**2 < view.radius**2;
  box(view.cx-1250,view.cy-1250,2500,2500,0,'#0bb6d7');
  for(const q of schools) if(near(q))fish(q.x,q.y,t+q.t,q.angle);
  for(const q of sea) if(near(q)) {
    const w=Math.sin(t*1.6+q.t);
    if(q.r<6)glint(q.x,q.y,4+3*w,'#ddfff6');
    else {
      place(q.x,q.y+.9*w,-.39);
      oval(0,0,q.r,2.4,w>0?'#5cdeed':'#19c7df');
      if(q.r>16)oval(-15,6,5,1.6,'#78e4e4');pop();
    }
  }
  for(const stripe of stripes)stroke(...stripe);
  for(const q of rubber)if(near(q)) {
    stroke(q.p,9,'#1429410a');stroke(q.p,5,'#15213414');
  }
  for(const q of bubbles) if(near(q))dot(q.x,q.y,q.r*(1+.2*Math.sin(t*3+q.x)),'#edfff2b6');
  for(const q of buoys)if(near(q))buoy({...q,t:q.angle+t*.1,size:.86});
  for(const mark of markings) if(near(mark))poly(mark.q,'#ff4356');
  for(let i=0;i<COUNT;i+=13) {
    const p=points[i]; if(!near(p) || i<15 || i>COUNT-30)continue;
    place(p.x,p.y,p.angle);
    for(const side of [-1,1]) {
      for(let j=-1;j<=1;j++)chevron(j*16,side*142,.85,'#ffe678d1');
    }
    pop();
  }
  for(const q of specks) if(near(q)) {
    const road=Math.abs(q.lane)<170,grass=Math.abs(q.lane)<238;
    const color=road?(q.t<.48?'#192f4729':'#ced8eb23'):grass?'#42ae4d94':'#e0a55871';
    oval(q.x,q.y,q.size,road?.85:1.5,color);
  }
  for(let j=0;j<COUNT;j+=3){
    const p=points[j];
    if(!near(p) || j>COUNT-27 || j<6) continue;
    place(p.x,p.y,p.angle); box(-13,-2,26,4,1,'#f6fafa64');pop();
  }
  for(const q of decor) if(near(q)) {
    const fn={palm,shade:parasol,leaf:foliage,star:starfish,board:surfboard}[q.type];
    fn(q.x,q.y,q.t,q.size);
  }
  if(near(points[0])||near(points[COUNT-16]))grid();
}
