import { INK, FOAM } from './config.js';

// Canvas primitives shared by the track, vehicles and menu illustrations.
export let c;
export function bind(context) {
  c=context;
  c.lineJoin='round'; c.lineCap='round';
  c.textBaseline='middle';
}
export function place(x=0,y=0,angle=0,s=1,sy=s) {
  c.save(); c.translate(x,y); if(angle) c.rotate(angle); c.scale(s,sy);
}
export function pop(){c.restore();}
export function paint(fill,stroke,width=1) {
  if(fill){ c.fillStyle=fill; c.fill(); }
  if(stroke){ c.lineWidth=width; c.strokeStyle=stroke; c.stroke(); }
}
export function path(d,fill,stroke,width=1) {
  const p=new Path2D(d);
  if(fill){ c.fillStyle=fill; c.fill(p); }
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p); }
}
export function poly(points,fill,stroke,width=1,closed=true) {
  c.beginPath(); c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  if(closed)c.closePath();
  paint(fill,stroke,width);
}
export function line(p,color,width=1){poly(p,null,color,width,false);}
export function oval(x,y,rx,ry,fill,stroke,width) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); paint(fill,stroke,width);
}
export function dot(x,y,r,f,s,w) {oval(x,y,r,r,f,s,w);}
export function box(x,y,w,h,r,fill,stroke,width) {
  c.beginPath(); c.roundRect(x,y,w,h,r); paint(fill,stroke,width);
}
export function grad(y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
export function text(value,x,y,size,color=FOAM,align='left',weight=900,skew=0,edge=0) {
  place(x,y); c.transform(1,0,-skew,1,0,0);
  c.font=weight+' '+size+'px "Noto Sans", "Arial Black", Arial, sans-serif';
  c.textAlign=align;
  if(edge){ c.strokeStyle=INK; c.lineWidth=edge; c.strokeText(value,0,0); }
  c.fillStyle=color; c.fillText(value,0,0); pop();
}
export function glint(x,y,s,color='#fff') {
  place(x,y,0,s);
  path('M0 -1 Q.1 -.08 .77 0 Q.1 .09 0 1 Q-.1 .1 -.77 0 Q-.1 -.08 0 -1',color);
  pop();
}
export function checker(x,y,cols,rows,size,a=INK,b=FOAM) {
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    c.fillStyle=(i+j)%2?a:b; c.fillRect(x+i*size,y+j*size,size+.35,size+.35);
  }
}
export function chevron(x,y,s,color) {
  place(x,y,0,s); poly([-9,-12,0,-12,10,0,0,12,-9,12,1,0],color); pop();
}
