import { angleDiff, clamp, STEP } from './config.js';
import { at } from './track.js';
import { lap } from './world.js';

// A computer-driven lap uses exactly the same inputs and crossings as a live run.
export function stageShot(name, world) {
  const s=world.state,k=s.player;
  if(name!=='play' && name!=='end')return 'play';
  for(let i=0;i<60*160 && !s.done;i++){
    const a=at(k.progress+7);
    const steer=clamp(angleDiff(Math.atan2(a.y-k.y,a.x-k.x)-k.angle)*4,-1,1);
    if(k.item)world.use();
    world.step(STEP,{gas:!s.countdown,steer});
    if(name==='play' && lap(k)===2 && k.boost>0 && k.item)break;
  }
  return s.done?'end':'play';
}
