import { AQUA, FOAM, INK, ITEM_NAMES, LAPS, ROAD, SUN, clock, ordinal, clamp } from './config.js';
import { at, points } from './track.js';
import { lap, order } from './world.js';
import { bind, box, c, checker, chevron, dot, glint, grad, line, oval, path, place, poly, pop, text } from './paint.js';
import { drawIsland } from './island.js';
import { drawKart, drawRacers, itemIcon } from './karts.js';
import { coverArt, logo } from './cover.js';
import { createRandom } from './random.js';

const NAVY = '#101f41', MIST = '#a3c9e4';
function plate(x,y,w,h,r=16) {
  box(x,y+4,w,h,r,'#0a173877');
  box(x,y,w,h,r,NAVY,'#f1fffa',3);
}
function prompt(x,y,w,label,hot) {
  place(x,y,0,hot?1.025:1);
  c.transform(1,0,-.15,1,0,0);
  box(-w/2,-29,w,74,16,INK,INK,7);
  box(-w/2,-35,w,72,15,'#ef8a12',INK,7);
  box(-w/2,-35,w,63,15,grad(-35,62,hot?'#ffffff':'#fff36a','#ffd318'));
  line([-w/2+17,-30,w/2-18,-30],'#fffaca',3);
  chevron(w/2-53,-3,1,INK);chevron(w/2-36,-3,1,INK);
  text(label,-21,-4,25,INK,'center',1000);
  pop();
}
function buttonIcon(x,y,type,muted,hot) {
  place(x,y);
  dot(0,3,23,'#17244283'); dot(0,0,22,hot?'#25507a':NAVY,FOAM,2.6);
  if(type==='sound'){
    poly([-12,-5,-7,-5,0,-11,0,11,-7,5,-12,5],FOAM);
    if(!muted)path('M5 -5Q10 0 5 5 M9 -9Q18 0 9 9',null,FOAM,2.7);
    else {line([5,-4,13,4],FOAM,2.5);line([5,4,13,-4],FOAM,2.5);}
  } else {
    box(-8,-9,5.7,18,1.5,FOAM);box(2,-9,5.7,18,1.5,FOAM);
  }
  pop();
}
function map(x,y,w,state) {
  const ratio=w/3150;
  function ribbon(stroke,width) {
    c.beginPath();
    for(const p of points)c.lineTo(x+p.x*ratio,y+(p.y-195)*ratio);
    c.closePath();c.strokeStyle=stroke;c.lineWidth=width;c.stroke();
  }
  ribbon(INK,13);ribbon('#95d3e6',7);ribbon('#e9ffff',3);
  const sx=x+1530*ratio,sy=y+2065*ratio;
  checker(sx-5,sy-6,3,4,3.3);
  if(!state)return;
  const dots=state.karts.map(k=>({k,x:x+k.x*ratio,y:y+(k.y-195)*ratio}));
  // Fan out a bunched field just enough to see all six dots on the grid.
  for(let j=0;j<6;j++)for(const a of dots)for(const b of dots.slice(a.k.id+1)){
    const distance=Math.hypot(a.x-b.x,a.y-b.y);
    const limit=a.k.id?10:14;
    if(distance>=limit)continue;
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    const dx=(limit-distance)*Math.cos(angle)/2,dy=(limit-distance)*Math.sin(angle)/2;
    a.x-=dx;a.y-=dy;b.x+=dx;b.y+=dy;
  }
  for(const {k,x:dx,y:dy} of dots.reverse()){
    if(!k.id)dot(dx,dy,8.5,SUN,INK,1.8);
    dot(dx,dy,k.id?4.7:5.2,k.color,k.id?INK:FOAM,1.6);
  }
}
function title(hot) {
  coverArt();
  prompt(323,463,450,'CLICK OR PRESS ENTER',hot);
  poly([0,597,1280,597,1280,720,0,720],NAVY);
  box(0,594,1280,6,0,AQUA);
  let x=36;
  for(const [key,label,w,advance] of [['WASD','DRIVE',89,208],['SPACE','ITEM',88,191],['P','PAUSE',39,163]]){
    box(x,640,w,37,8,'#304469',MIST,2);
    text(key,x+w/2,658,18,FOAM,'center');
    text(label,x+w+13,658,18,FOAM);
    x+=advance;
  }
  line([614,629,614,688],'#385275',2);
  text('DRIVE WITH ARROW KEYS',642,646,15,MIST);
  text('OR HOLD THE MOUSE',642,671,15,MIST);
  poly([865,720,926,596,1280,596,1280,720],'#1b3453');
  checker(940,628,5,3,6,FOAM,'#1b3453');
  text('3 LAPS',984,638,16,SUN);
  text('CORAL COVE',933,672,23,FOAM,'left',1000,.14);
  map(1110,616,133);
}
function hud(s) {
  const k=s.player, pos=order(s).indexOf(k)+1;
  plate(24,23,269,84,19);
  text(pos,59,65,63,SUN,'center',1000,.14);
  text(ordinal(pos),85,49,20,SUN,'left',1000,.14);
  text('/ 6',84,81,21,FOAM,'left',900,.1);
  line([135,41,126,89],'#436081',2);
  checker(150,51,4,3,8);
  text('LAP',196,49,16,MIST,'left',900,.12);
  text(lap(k)+' / '+LAPS,193,78,29,FOAM,'left',1000,.12);
  plate(533,24,214,51,24);
  dot(561,51,10,null,AQUA,2.4);
  line([558,36,564,36],AQUA,3);line([561,45,561,51,566,52],AQUA,2);
  text(clock(s.clock),654,49,23,FOAM,'center',900,.08);
  plate(936,23,201,83);
  itemIcon(k.item,973,65,1.21);
  text(ITEM_NAMES[k.item],1008,51,16,k.item?SUN:MIST,'left',1000,.09);
  box(1008,69,68,22,5,'#30496a','#829fbb',1);
  text('SPACE',1042,80,13,FOAM,'center');
  place(30,550);
  box(0,0,218,145,25,'#091b38ea','#ffffffda',2.6);
  map(25,13,168,s);pop();
  const speed=Math.round(k.speed*.48);
  place(1150,641);
  plate(-96,-46,197,97,19);
  text(speed,10,-9,48,FOAM,'right',1000,.15);
  text('KM/H',23,-3,16,AQUA,'left',900,.12);
  for(let i=0;i<16;i++){
    const xx=i*10.3-80;
    poly([xx,19,xx+8,19,xx+5,33,xx-3,33],speed>i*15?i>12?'#ff5964':i>9?SUN:AQUA:'#304566');
  }
  pop();
}
function signals(s,view) {
  const x=view.x,y=view.y;
  place(x-8,y-72);
  poly([-32,-15,32,-15,29,14,8,14,0,23,-8,14,-29,14],SUN,INK,3.8);
  text('YOU',0,0,17,INK,'center',1000,.12); pop();
  if(s.countdown>0 || s.clock<.82) {
    const count=Math.ceil(s.countdown);
    place(count?671:640,count?315:166);
    const color=count?SUN:AQUA;
    for(const side of [-1,1]) {
      place(0,0,0,side,1);
      for(const i of [0,1])chevron((count?51:114)+i*16,-4,.92,color);
      pop();
    }
    text(count||'GO!',0,5,98,INK,'center',1000,.14,15);
    text(count||'GO!',0,-4,98,color,'center',1000,.14,10);
    pop();
    if(count){
      logo(52,187,.43);
      box(55,324,163,35,16,INK,FOAM,2);
      text('WAIT FOR GO!',136,341,17,SUN,'center',1000,.1);
    }
    if(s.early)text(count?'FALSE START':'STALLED',640,127,21,'#ffdb40','center',900,0,6);
  } else {
    const warning=s.player.stun?'STALLED':Math.abs(s.player.lane)>ROAD?'OFF TRACK':s.noticeTime?s.notice:'';
    if(warning && !(s.player.boost && warning===ITEM_NAMES[s.player.item]))
      text(warning,640,125,25,SUN,'center',1000,.14,7);
  }
}
function speedLines(s,view) {
  const k=s.player;
  if(!k.boost)return;
  const amount=Math.min(1, k.boost*4,(2.5-k.boost)*4);
  const a=k.angle+view.rotation+Math.PI/2;
  place(view.x,view.y,a);
  for(let i=0;i<122;i++) {
    const side=i%2?1:-1;
    const x=side*(95+((59*i)%823));
    const y=((i*71+s.clock*940)%1450)-920;
    const h=30+((i*31)%178);
    c.globalAlpha=amount*(.2+Math.min(.59,Math.abs(x)/1400));
    poly([x,y,x+side*(i%5+1.1),y+h,x,y+h+50],i%3?'#eeffff':'#78fcff');
  }
  pop();
}
function pause(hot) {
  box(0,0,1280,720,0,'#071735ae');
  plate(348,113,584,490,25);
  text('PAUSED',640,164,52,FOAM,'center',1000,.15);
  text('WASD  /  ARROWS    DRIVE',640,226,18,MIST,'center');
  text('SPACE  /  CLICK    USE ITEM',640,256,18,MIST,'center');
  line([390,285,890,285],'#385475',2);
  for(const [i,desc] of ['Boost for 2.5 seconds','Drop a slippery trap','Block one spin'].entries()){
    const y=328+i*59;
    itemIcon(i+1,413,y,.94);
    text(ITEM_NAMES[i+1],453,y,18,FOAM);
    text(desc,628,y,18,MIST,'left',700);
  }
  prompt(640,538,332,'RESUME',hot);
}
const confetti=createRandom(227);
const flakes=Array.from({length:122},()=>[confetti()*1280,confetti()*720,confetti()*6]);
function trophy(x,y) {
  place(x,y,-.15);
  for(const sign of [-1,1]){
    place(0,0,0,sign,1);
    path('M16 -26H41 Q42 3 14 4',null,INK,12);
    path('M16 -26H41 Q42 3 14 4',null,SUN,5);pop();
  }
  box(-6,5,12,24,2,'#ffaf0f',INK,4);
  path('M-28 -33H28Q26 12 0 14Q-27 12 -28 -33',grad(-33,46,'#fff597','#ffdc2b','#ff8b11'),INK,5);
  box(-31,-38,62,9,4,SUN,INK,4);
  box(-20,25,40,11,4,'#fb8543',INK,5);
  poly([0,-26,4,-18,13,-17,6,-10,8,-2,0,-6,-8,-2,-6,-10,-13,-17,-4,-18],INK);
  glint(-24,-28,12);glint(30,10,6);pop();
}
function results(s,hot) {
  const sorted=order(s), pos=sorted.indexOf(s.player)+1;
  box(0,0,1280,720,0,'#061737b8');
  for(const [x,y,a] of flakes){
    place(x,y,a); box(0,0,7,16,1,[AQUA,SUN,'#ff5465',FOAM,'#ff8dcc'][Math.floor(x)%5]);pop();
  }
  plate(281,91,718,488,29);
  for(const side of [-1,1]){
    place(640+side*290,90,side*.16,side,1);
    c.transform(1,0,-.23,1,0,0);
    checker(-26,-35,7,4,17);
    box(-26,-35,119,68,1,null,INK,4);pop();
  }
  const win=pos===1;
  const headline=win?'YOU WIN':'FINISH — #'+pos;
  text(headline,win?685:640,82,win?83:68,INK,'center',1000,.15,18);
  text(headline,win?685:640,74,win?83:68,win?SUN:FOAM,'center',1000,.15,11);
  if(win)trophy(435,78);
  glint(862,52,13);glint(490,37,7);
  text('CORAL COVE     /     3 LAPS',640,151,18,AQUA,'center',900,.1);
  for(const [label,x] of [['POS',349],['DRIVER',479],['GAP',689],['TIME',863]])text(label,x,201,15,MIST,'center');
  sorted.forEach((k,i)=>{
    const y=246+i*54;
    box(311,y-24,658,47,10,k.id?'#203456':SUN);
    const color=k.id?FOAM:INK;
    text(i+1,349,y,23,color,'center',1000,.1);
    drawKart({...k,boost:0,shield:false,steer:0},408,y,-1.25,.64,0);
    text(k.name.toUpperCase(),446,y,22,color,'left',1000,.1);
    if(!k.id){
      box(556,y-12,51,23,5,INK);
      text('YOU',581,y,14,SUN,'center',900,.12);
    }
    text(i?'+'+(k.time-sorted[0].time).toFixed(3):'—',689,y,17,k.id?MIST:INK,'center',800,.06);
    text(clock(k.time),932,y,22,color,'right',900,.06);
  });
  prompt(640,643,394,'ENTER TO RACE AGAIN',hot);
}
export function camera(s) {
  const k=s.player, ready=s.countdown>0;
  const blend=ready?0:Math.min(1,s.clock/1.3);
  const angle=at(k.progress+3).angle;
  const turbo=clamp((k.speed-370)/139,0,1);
  const rotation=-angle-Math.PI/2+.46-.34*blend+.2*turbo;
  const zoom=1.34-k.speed*.00028;
  const x=482+blend*129-48*turbo,y=495-18*blend;
  return {cx:k.x,cy:k.y,x,y,rotation,zoom,radius:Math.hypot(1280-x,y)/zoom+94};
}
export function createRenderer(canvas) {
  bind(canvas.getContext('2d',{alpha:false}));
  let hover='';
  function resize(){
    const scale=Math.min(innerWidth/1280,innerHeight/720);
    canvas.style.width=1280*scale+'px'; canvas.style.height=720*scale+'px';
    canvas.style.margin='auto';
  }
  function hit(x,y,screen) {
    if(Math.hypot(x-1230,y-49)<26)return 'mute';
    if(screen==='play'&&Math.hypot(x-1173,y-49)<26)return 'pause';
    if(screen==='play')return x>930&&x<1140&&y<110?'item':'road';
    return 'confirm';
  }
  function draw(s,screen,muted) {
    c.setTransform(1,0,0,1,0,0);
    if(screen==='title') title(hover==='confirm');
    else {
      const view=camera(s);
      const t=s.clock+3-s.countdown;
      place(view.x,view.y,view.rotation,view.zoom);
      c.translate(-view.cx,-view.cy);
      drawIsland(view,t);drawRacers(s,view,t);pop();
      if(screen==='end')results(s,hover==='confirm');
      else {
        speedLines(s,view);hud(s);signals(s,view);
        if(screen==='paused')pause(hover==='confirm');
        else buttonIcon(1173,49,'pause',false,hover==='pause');
      }
    }
    buttonIcon(1230,49,'sound',muted,hover==='mute');
  }
  resize();window.addEventListener('resize',resize);
  return {draw,hit,hover(t){hover=t;canvas.style.cursor=t==='road'?'crosshair':'pointer';}};
}
