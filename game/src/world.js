import { AEGIS, BOOST_SPEED, DRIVERS, GRID, ITEM_NAMES, LAPS, MAX_SPEED, ROAD, SLICK, TURBO, angleDiff, clamp } from './config.js';
import { at, COUNT, project, UNIT } from './track.js';

const gap = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const decay = (v, dt) => Math.max(0, v-dt);
export const gridSpot = slot => at((-76 - slot*53) / UNIT, slot%2 ? 76 : -76);
export const lap = kart => clamp(1 + Math.floor(kart.progress / COUNT), 1, LAPS);
export function order(state) {
  return [...state.karts].sort((a,b) => a.time || b.time
    ? (a.time || Infinity) - (b.time || Infinity) : b.progress - a.progress);
}
export function createWorld(random) {
  const state = {};
  function reset() {
    const karts = DRIVERS.map(([name, color, shade, stripe, number, pace], id) => {
      const slot = GRID[id], point = gridSpot(slot);
      return { id, name, color, shade, stripe, number, pace: pace + (random()-.5)*8,
        ...point, tangent: point.angle, progress: (-76-slot*53)/UNIT, lane: slot%2 ? 76 : -76,
        speed: 0, boost: 0, spin: 0, shield: false, item: 0, deploy: 0, time: 0, stun: 0,
        steer: 0, slide: 0, phase: random()*6.28, bump: 0, skid: [] };
    });
    const boxes = [];
    for (const f of [.052, .189, .318, .448, .576, .719, .843, .94]) {
      for (const lane of [-102, 0, 102]) boxes.push({...at(f*COUNT, lane), cooldown: 0});
    }
    Object.assign(state, {karts, player:karts[0], boxes, slicks:[], particles:[], clock:0,
      countdown:3, early:false, notice:'', noticeTime:0, events:[], done:false, frame:0});
  }
  function notice(label,t=1) { state.notice = label; state.noticeTime = t; }
  function spray(k, count, colors, power) {
    for (let i = 0; i < count; i++) {
      const a = random()*Math.PI*2, s = (random()*.8+.2)*power;
      state.particles.push({x:k.x, y:k.y, dx:s*Math.cos(a), dy:s*Math.sin(a),
        life:.18+random()*.32, color:colors[i%colors.length], size:2+random()*5});
    }
  }
  function use(k) {
    if (!k.item || k.spin || k.time || state.countdown > 0 || k.stun) return;
    if (k.item === TURBO) {
      if (k.boost) return;
      k.boost = 2.5;
      k.speed = Math.max(k.speed, MAX_SPEED);
    } else if (k.item === SLICK) {
      state.slicks.push({x:k.x - 50*Math.cos(k.angle), y:k.y - 50*Math.sin(k.angle),
        owner:k.id, life:12});
    } else if (k.item === AEGIS) {
      if (k.shield) return;
      k.shield = true;
    }
    if (!k.id) {
      state.events.push(k.item === TURBO ? 'turbo' : 'use');
      notice(['', 'TURBO!', 'SLICK DROPPED', 'SHIELD ON'][k.item], .85);
    }
    k.item = 0;
  }
  function drive(k, dt, input) {
    if (k.time) return;
    for (const key of ['boost','spin','stun','bump']) k[key] = decay(k[key],dt);
    const bot = k.id !== 0;
    const grass = Math.abs(k.lane) > ROAD;
    let gas = input.gas, brake = input.brake, turn = input.steer || 0;
    let target = MAX_SPEED;
    if (bot) {
      const band = clamp((state.player.progress-k.progress)*UNIT*.04, -35, 39);
      const offset = 43*Math.sin(state.clock*.9+k.phase) + (k.id-3)*27;
      const aim = at(k.progress+6.7,offset);
      turn = clamp(angleDiff(Math.atan2(aim.y-k.y,aim.x-k.x)-k.angle)*4, -1, 1);
      target = k.pace + band - 57*Math.abs(angleDiff(at(k.progress+10).angle-k.tangent));
      gas = true; brake = false;
      if (k.item && (k.deploy-=dt) <= 0) use(k);
    } else if (input.pointer) {
      turn = clamp(angleDiff(input.pointer.heading-k.angle)*2.1,-1,1);
      gas = true;
    }
    if (k.boost) target = BOOST_SPEED;
    if (grass) target = k.boost ? 235 : 124;
    if (k.spin || k.stun) { target = 0; turn = 0; }
    if (brake || !gas) target = 0;
    const accel = k.boost ? 570 : bot ? 182 : 224;
    const drag = k.spin ? 670 : grass ? 595 : brake ? 425 : gas ? 224 : 102;
    k.speed += clamp(target-k.speed, -drag*dt, accel*dt);
    k.steer += (turn-k.steer)*Math.min(1,dt*11);
    const grip = Math.min(1,k.speed/84);
    // A small self-aligning torque helps a released wheel settle after a bend.
    const align = bot ? 0 : (1-Math.abs(k.steer)) * (input.pointer ? .2 : 1.72);
    k.angle += (k.steer*(k.boost ? 2.68 : 2.38) + angleDiff(k.tangent-k.angle)*align)*dt*grip;
    k.slide += (k.steer*k.speed*.00052-k.slide)*dt*6;
    const heading = k.angle-k.slide;
    k.x += k.speed*dt*Math.cos(heading);
    k.y += k.speed*dt*Math.sin(heading);
    if (state.frame%3 === 0 && k.speed > 52) {
      if (grass || k.spin || Math.abs(k.steer) > .64 || brake)
        spray(k,1,grass ? ['#e6fe7d','#9fc647'] : ['#d9e8f5'],68);
      k.skid.push({x:k.x,y:k.y,angle:k.angle,show:k.spin || brake || Math.abs(k.steer)>.6});
      if (k.skid.length > 24) k.skid.shift();
    }
  }
  function contact(k, b) {
    if (k.time || b.time) return;
    const d = gap(k,b);
    if (d >= 46) return;
    const a = Math.atan2(b.y-k.y,b.x-k.x);
    const x = Math.cos(a)*(46-d)*.52, y = Math.sin(a)*(46-d)*.52;
    k.x-=x; k.y-=y; b.x+=x; b.y+=y;
    if (!k.bump && !b.bump) {
      k.speed *= .944; b.speed *= .944;
      k.bump = b.bump = .3;
      spray(k,4,['#ffea76','#fff'],144);
    }
  }
  function checkTrack(k,dt) {
    if (k.time) return;
    const old = k.progress;
    project(k);
    if (Math.abs(k.lane) > ROAD+58) {
      const side = Math.sign(k.lane);
      k.lane = side*(ROAD+57);
      const p = at(k.progress,k.lane);
      k.x = p.x; k.y = p.y;
      k.angle = p.angle-side*.32;
      k.slide = 0;
    }
    if (k.progress >= COUNT*LAPS) {
      k.time = state.clock-dt*(k.progress-COUNT*LAPS)/(k.progress-old);
      if (!k.id) { state.done=true; state.events.push('finish'); }
      return;
    }
    if (!k.id && old >= 0 && Math.floor(old/COUNT) < Math.floor(k.progress/COUNT)) {
      notice(lap(k)===LAPS ? 'FINAL LAP' : 'LAP '+lap(k),1.35);
      state.events.push('lap');
    }
    for (const s of state.slicks) {
      if (s.life<=0 || k.spin || (k.id===s.owner && s.life>11) || gap(k,s)>37) continue;
      s.life = 0;
      if (k.shield) {
        k.shield = false;
        spray(k,15,['#38fcff','#fff'],145);
        if (!k.id) notice('BLOCKED!');
      } else {
        k.spin=.83; k.boost=0; k.angle=k.tangent;
        spray(k,10,['#271a59','#6a44ce'],112);
        if (!k.id) notice('SPIN OUT!');
      }
      if (!k.id) state.events.push('hit');
    }
    if (!k.item) for (const box of state.boxes) {
      if (box.cooldown || gap(k,box)>43) continue;
      box.cooldown=3.3;
      const r = random();
      k.item = r < .41 ? TURBO : r < .75 || k.shield ? SLICK : AEGIS;
      k.deploy = .85+random()*2.1;
      spray(box,15,['#fff','#6fffff','#ffdb42'],176);
      if (!k.id) { notice(ITEM_NAMES[k.item],.8); state.events.push('pickup'); }
      break;
    }
  }
  function tick(dt,input) {
    state.clock+=dt;
    state.frame++;
    state.noticeTime=decay(state.noticeTime,dt);
    for (const box of state.boxes) box.cooldown=decay(box.cooldown,dt);
    for (const s of state.slicks) s.life-=dt;
    state.slicks=state.slicks.filter(s=>s.life>0);
    for (const p of state.particles) { p.x+=p.dx*dt; p.y+=p.dy*dt; p.life-=dt; }
    state.particles=state.particles.filter(p=>p.life>0);
    for (const k of state.karts) drive(k,dt,input);
    for (const k of state.karts) {
      for (let i=k.id+1;i<state.karts.length;i++) contact(k,state.karts[i]);
    }
    for (const k of state.karts) checkTrack(k,dt);
  }
  function step(dt,input={}) {
    if (state.done) return;
    if (state.countdown>0) {
      const prior=Math.ceil(state.countdown);
      if (input.gas || input.pointer) state.early=true;
      state.countdown=state.countdown<=dt+1e-8?0:state.countdown-dt;
      if(Math.abs(state.countdown-Math.round(state.countdown))<1e-8)state.countdown=Math.round(state.countdown);
      if (Math.ceil(state.countdown)!==prior) state.events.push(state.countdown ? 'beep' : 'go');
      if (!state.countdown && state.early) state.player.stun=.72;
      return;
    }
    tick(dt,input);
    if (state.done) {
      // Resolve the rest of the field with the same simulation and actual crossing times.
      const finish = state.clock;
      while (state.karts.some(k=>!k.time) && state.clock < finish+200) tick(dt,{});
      state.clock=finish;
    }
  }
  reset();
  return {state,reset,step,use:()=>use(state.player)};
}
