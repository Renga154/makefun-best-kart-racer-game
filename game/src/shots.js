import { angleDiff, clamp, STEP, TURBO, AEGIS } from './config.js';
import { at, COUNT } from './track.js';
import { lap, order } from './world.js';

// A computer-driven lap uses exactly the same inputs and crossings as a live run.
function replay(world,play,attempt) {
  const s=world.state,k=s.player;
  const lane=play?97:attempt%3*18;
  for(let i=0;i<60*160 && !s.done;i++){
    const a=at(k.progress+7,lane);
    const steer=clamp(angleDiff(Math.atan2(a.y-k.y,a.x-k.x)-k.angle)*4,-1,1);
    // In the action shot save a turbo for the run into the next pickup row.
    if(k.item && (!play || k.item!==TURBO || (k.progress>=COUNT*.73 && s.boxes.some(q=>{
      const dx=q.x-k.x,dy=q.y-k.y,d=Math.hypot(dx,dy);
      return d<548 && d>150 && Math.cos(k.angle)*dx+Math.sin(k.angle)*dy>0;
    }))))world.use();
    world.step(STEP,{gas:!s.countdown && (!play||k.speed<306||k.boost>0),steer});
    if(play && lap(k)===2 && k.boost>0 && k.item && i>=2781 &&
       s.karts.some(b=>b.id && Math.abs(b.progress-k.progress)<12))return true;
    if(play && lap(k)===3)return false;
  }
  return s.done && order(s)[0]===k;
}
export function stageShot(name,world) {
  if(name!=='play' && name!=='end')return 'play';
  const play=name==='play';
  for(let attempt=0;attempt<3;attempt++) {
    if(replay(world,play,attempt))return play?'play':'end';
    if(!play && attempt===2)return 'end';
    world.reset();
  }
  // Alternate seeds can leave no double pickup on lap two. Stage a pack in
  // the same bend in that case, using the race's regular kart and item states.
  const s=world.state;
  s.countdown=0; s.clock=43.35;
  const lanes=[85,-45,-82,22,90,-41],gaps=[0,11,4,-5,-11,-16];
  for(const k of s.karts) {
    k.progress=COUNT*1.57+gaps[k.id]; k.lane=lanes[k.id]; k.speed=k.pace;
    Object.assign(k,at(k.progress,k.lane));k.tangent=k.angle;
  }
  Object.assign(s.player,{speed:509,boost:1.36,item:AEGIS});
  return 'play';
}
