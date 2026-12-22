import { INK, FOAM, SUN } from './config.js';
import { box, c, checker, dot, glint, grad, line, oval, path, place, poly, pop, text } from './paint.js';

// Hand-lettered wordmark. Each letter is a path on a 100-unit cap height.
const letters = {
  T:[84,'M0 0H84V25H58V100H26V25H0Z'],
  U:[90,'M0 0H31V64Q31 76 45 76Q59 76 59 64V0H90V63Q90 102 45 102Q0 102 0 63Z'],
  R:[89,'M0 0H52Q87 0 87 33Q87 53 69 61L91 100H56L38 67H31V100H0Z M31 24V45H45Q56 45 56 34Q56 24 45 24Z'],
  B:[90,'M0 0H54Q86 0 86 26Q86 43 70 48Q89 54 89 73Q89 100 57 100H0Z M31 22V39H45Q55 39 55 30Q55 22 45 22Z M31 59V78H47Q58 78 58 68Q58 59 47 59Z'],
  O:[96,'M48 -2Q96 -2 96 50Q96 102 48 102Q0 102 0 50Q0 -2 48 -2Z M48 24Q32 24 32 50Q32 76 48 76Q64 76 64 50Q64 24 48 24Z'],
  I:[33,'M0 0H33V100H0Z'],
  D:[93,'M0 0H41Q93 0 93 50Q93 100 41 100H0Z M32 25V75H39Q60 75 60 50Q60 25 39 25Z'],
  E:[78,'M0 0H77V24H31V38H71V61H31V76H78V100H0Z'],
  G:[96,'M91 14L74 34Q62 25 50 25Q32 25 32 50Q32 77 52 77L65 75V63H48V42H94V92Q75 102 50 102Q0 102 0 50Q0 -2 50 -2Q76 -2 91 14Z'],
  P:[84,'M0 0H49Q84 0 84 36Q84 72 48 72H31V100H0Z M31 24V49H42Q54 49 54 36Q54 24 42 24Z'],
};
function word(str,x,y,w,h,colors) {
  const group=new Path2D();let advance=0;
  for(const char of str) {
    const [width,d]=letters[char];
    group.addPath(new Path2D(d),new DOMMatrix().translate(advance,0));
    advance+=width+5;
  }
  place(x,y,0,w/(advance-5),h/100);
  c.transform(1,0,-.155,1,0,0);
  for(const [offset,width,color] of [[7,20,FOAM],[0,20,FOAM],[9,14,INK],[0,14,INK],[4,3,'#274172']]) {
    place(0,offset);
    c.lineWidth=width; c.strokeStyle=color; c.stroke(group); c.fillStyle=color;c.fill(group,'evenodd');
    pop();
  }
  c.fillStyle=grad(0,100,...colors);c.fill(group,'evenodd');
  c.save();c.clip(group,'evenodd');
  c.translate(0,3); c.strokeStyle='#fffff686'; c.lineWidth=4;c.stroke(group);c.restore();
  pop();
}
export function logo(x,y,s) {
  place(x,y,-.085,s);
  place(454,127,-.06);
  c.transform(1,0,-.31,1,0,0);
  box(-15,-53,146,112,6,FOAM,INK,6);
  checker(-14,-51,7,5,20.5);
  pop();
  for(const [a,b,w] of [[-38,45,96],[-15,79,87],[-64,172,134],[-20,212,67]]){
    poly([a,b,a+w,b-4,a+w-5,b+14],FOAM,INK,5);
  }
  word('TURBO',37,0,516,116,['#fffff2','#fffddd','#ffea79','#ffbf26']);
  word('TIDE',12,129,375,131,['#f5ffff','#5cffff','#13d7f2','#009bfa']);
  word('GP',401,157,180,104,['#ffb064','#ff5a42','#ff234d']);
  glint(59,4,20);glint(371,138,18);glint(563,243,12);
  pop();
}
function cloud(x,y,s) {
  place(x,y,0,s);
  path('M-180 0 Q-165 -21 -120 -18 Q-122 -54 -74 -52 C-58 -126 58 -138 71 -58 Q120 -62 127 -22 Q163 -19 182 0Z','#fffef0');
  path('M-164 0 Q-119 -16 -62 -11 Q-26 -35 2 -21 Q55 -54 80 -19 Q119 -23 162 0Z','#ccf9f5');pop();
}
function coast() {
  box(0,0,1280,720,0,grad(0,410,'#009dec','#32d9ff','#a3f2ff','#fff7b8'));
  dot(1060,195,150,'#fff5a1');
  for(let i=0;i<18;i++){
    place(1060,195,i*.349);
    poly([90,-9,1050,-62,1050,38,90,9],'#fff9bd35');pop();
  }
  cloud(28,134,1.4);cloud(466,196,.65);cloud(755,174,.86);cloud(1230,196,1.33);
  for(const [x,y,s] of [[602,59,.9],[655,35,.6],[1168,90,1.2],[1212,62,.66]]) {
    place(x,y,-.2,s);
    path('M-20 -5Q-5 -7 0 4Q7 -7 20 -5',null,INK,3.5);pop();
  }
  path('M0 332 L0 240 Q92 207 184 303 Q270 281 360 310 Q496 261 561 281 Q626 218 700 244 Q822 258 905 332Z','#4dbdca');
  path('M0 339 L0 287 Q146 229 205 310 Q362 278 404 335 Q579 283 652 314 Q770 247 802 338Z','#178f9c');
  box(0,333,1280,390,0,grad(333,320,'#0aafdb','#01d2de','#03a5d9','#027ed4'));
  for(let j=0;j<57;j++){
    const x=(187*j)%1280, y=337+(j*41)%233;
    oval(x,y,15+j%7*10,1+j%2,j%4?'#6af7f4':'#f7fff2');
  }
  path('M-30 531 Q238 648 502 501 Q456 551 386 572 Q551 549 676 424 L808 587 L13 714Z','#a4fbf5');
  path('M0 558 Q257 680 556 515 L847 702 H0Z','#0784d6');
  path('M225 708 Q756 466 1282 270 L1282 720Z','#f7fdff');
  path('M166 720 Q756 477 1282 286 L1282 720Z','#ff5250');
  for(let j=0;j<7;j++){
    const x=290+j*150,y=683-j*59;
    poly([x,y,x+68,y-27,x+147,y+36,x+48,y+61],FOAM);
  }
  path('M274 720 Q766 484 1282 318 L1282 720Z','#173564');
  path('M328 720 Q779 486 1282 335 L1282 720Z',grad(368,349,'#8696ad','#536384','#263858'));
  for(let j=0;j<16;j++){
    const x=397+67*j;
    poly([x,718,x+41,718,1280,352+j*11],j%3?'#94a5c033':'#162e5044');
  }
}
function wheel(x,y,angle,s) {
  place(x,y,angle,s);
  box(-54,-69,111,138,39,'#172039',INK,8);
  path('M-49 0Q-52 -64 -14 -64H23 Q48 -62 53 -21Q23 -40 -49 0','#394469');
  for(let i=-1;i<2;i++)path('M'+(i*19-14)+' -65q-25 37 -6 125',null,INK,6);
  oval(30,0,33,64,'#283153',INK,5);
  oval(35,1,24,45,'#758ba1','#101836',5);
  oval(36,1,16,35,'#152446');oval(33,1,10,19,'#ffbd30',INK,4);
  pop();
}

// Pip, an otter with a striped crash helmet and a windblown neckerchief.
function pilot() {
  path('M78 30 Q142 8 167 34 Q205 63 282 -4 Q250 51 225 56 L270 65 Q193 118 93 72Z','#ffbe15',INK,7);
  path('M112 45 Q187 91 250 27 Q187 101 112 64Z','#fc7512');
  path('M-70 40 Q9 -24 80 47 L119 150 L-98 154Z','#f53640',INK,8);
  path('M-45 65L-6 136L34 72Z','#fff8d8',INK,5);
  place(-10,-26,-.13);
  // Helmet shell, white racing stripe and side vents.
  path('M-131 22 C-155 -84 -103 -153 -4 -155 C102 -159 151 -95 141 18 Q143 87 54 99 L-65 93Z','#ff3746',INK,8);
  path('M51 -140 Q118 -111 111 -6 L140 24Q152 -110 51 -140','#c6193c');
  path('M-98 -66 Q-82 -141 -27 -153L19 -153Q-29 -135 -39 -70Z','#fff9df');
  path('M-111 -62Q-102 -119 -60 -142',null,'#fff5d4',5);
  path('M37 -136Q91 -123 106 -73 Q80 -103 33 -110Z','#ff8371');
  for(let i=0;i<3;i++)line([47+i*14,-94+i*5,42+i*14,-82+i*5],INK,6);
  // Round ears and the padded rim around the face opening.
  for(const sign of [-1,1]){
    const x=sign<0?-119:104, y=sign<0?-56:-40;
    dot(x,y,29,'#9c4928',INK,7);dot(x,y+1,17,'#fc9b76',INK,4);
  }
  path('M-132 11 Q-139 -73 -61 -81 Q65 -86 92 -26 Q131 75 26 94 Q-121 109 -132 11Z','#fff6de',INK,7);
  path('M-123 15 Q-132 -58 -62 -67 Q45 -74 77 -21 Q104 54 24 82 Q-108 101 -123 15Z','#b96430',INK,6);
  path('M-112 8 Q-97 -46 -54 -48 Q31 -56 65 -15 L61 38 L-72 60Z','#de8341');
  path('M-113 39 Q-109 16 -86 14 Q-79 -1 -48 1 Q-31 -2 -16 10 Q31 -3 46 28 Q57 77 -33 85 Q-95 82 -113 39','#fff0c6');
  for(const [x,y] of [[-89,-7],[3,-5]]){
    oval(x,y,11,17,INK);dot(x-2,y-6,4.4,'white');
    path('M'+(x-12)+' '+(y-25)+'q12 -7 20 -1',null,INK,5);
  }
  oval(-103,19,10,5,'#fe8663');oval(29,17,13,6,'#fe8663');
  path('M-76 33 Q-49 39 -15 26 Q-17 64 -42 63 Q-64 65 -76 33',INK,INK,3);
  path('M-61 54Q-49 41 -28 48Q-40 68 -61 54','#fa6776');
  path('M-68 14Q-69 2 -47 4 Q-23 5 -36 18Q-54 33 -68 14',INK);
  oval(-55,9,6,2.7,'#8f9bb3');
  line([-52,21,-51,33],INK,4);
  for(const x of [-86,6])for(let j=0;j<3;j++)dot(x+j*5,27+j%2*6,1.9,'#8b4c36');
  box(80,-8,49,72,19,'#e51f3d',INK,6);
  dot(105,24,18,'#ffcf26',INK,4);poly([105,10,96,26,104,26,101,37,115,19,107,19,111,10],FOAM);
  glint(45,-127,11);pop();
}
function hero() {
  place(956,281,-.12,1.02);
  oval(-20,273,344,59,'#11254c73');
  path('M140 166 L360 141 L281 170 L390 175 L222 193 L354 209 L100 224Z','#86fdff');
  path('M96 89L194 39L278 57L268 86L207 78L196 146Z','#de2337',INK,7);
  path('M101 60L268 45L288 64L119 84Z','#ff4842',INK,6);
  wheel(201,163,.11,1.12);
  pilot();
  wheel(-222,166,-.2,.92);
  path('M-221 186 L-127 121 L135 108 L214 157 L167 244 L-131 277Z','#b61e36',INK,8);
  path('M-147 135 L81 97 L173 137 L127 192 L-180 213Z','#ff4141',INK,6);
  path('M2 155 L143 135 L128 165 L46 182Z','#ffbd1c',INK,5);
  // Steering wheel, gloves and cuffs.
  oval(-86,126,78,43,null,INK,18);
  for(const [x,y,a] of [[-155,107,-.48],[-10,112,.27]]) {
    place(x,y,a);
    box(-26,-18,64,45,16,'#ff3440',INK,6);
    box(-26,-24,46,54,12,'#fdf2d7',INK,5);
    path('M-35 14 Q-47 -16 -30 -24Q-19 -33 -12 -27Q7 -36 13 -18Q23 -4 10 14Q-7 26 -35 14','#fffdef',INK,5);
    line([-25,-19,-22,-10],'#7893af',4);line([-10,-21,-8,-11],'#7893af',4);
    pop();
  }
  path('M-259 199 Q-237 141 -129 131 L-75 130 Q-35 139 34 207 L-37 257 L-213 247Z','#ff413c',INK,7);
  path('M-161 139 L-119 134 L-182 223 L-241 226Z',FOAM);
  path('M-73 151Q-17 176 -3 203 L-86 226Z','#c10e32');
  place(-117,176,-.12,1,.74);text('07',0,1,57,FOAM,'center',1000,.28,10);pop();
  path('M-285 199 L-80 215 L39 202 L71 251 L-42 285 L-284 253 Q-307 222 -285 199Z','#e22136',INK,8);
  path('M-292 208L-81 224L61 212L53 233L-75 252L-297 230Z','#ff4541');
  path('M-294 240 L-77 265 L39 241 L46 261 L-58 293 L-287 260Z','#414d68',INK,7);
  path('M-270 213 L-215 218 L-190 242 L-251 233Z',SUN,INK,5);
  path('M-93 229 L-33 225 L-56 246 L-119 250Z',SUN,INK,5);
  wheel(104,226,.1,1.3);
  glint(-241,166,17);glint(74,181,12);
  pop();
}
export function coverArt() {
  coast();
  hero();
  logo(61,123,1);
}
