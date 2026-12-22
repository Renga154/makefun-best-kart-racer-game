import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, lap, order } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { camera, createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params=new URLSearchParams(location.search);
const seed=Number.parseInt(params.get('seed')??(params.has('shot')?'1':''),10);
const world=createWorld(createRandom(Number.isInteger(seed)?seed:Math.floor(Math.random()*4294967296)));
const state=world.state;
const canvas=document.getElementById('game');
const status=document.getElementById('status');
const renderer=createRenderer(canvas);

function shot(name) {
  const screen=stageShot(name,world);
  requestAnimationFrame(()=>{
    renderer.draw(state,screen,false);
    requestAnimationFrame(()=>{
      renderer.draw(state,screen,false);
      window.__shotReady=true;
      canvas.dataset.ready='true';
    });
  });
}
function play() {
  const audio=createAudio(), input=createInput(canvas,audio.unlock);
  let screen='title', last=performance.now(), accumulator=0, dirty=true;
  function setScreen(next) {
    screen=next; dirty=true; accumulator=0;
    input.clearMouse();
    status.textContent={
      title:'Turbo Tide GP. Press Enter or click to race.',
      play:state.countdown?'Starting grid. Wait for GO.':'Racing. Lap '+lap(state.player),
      paused:'Paused. Press Enter, Escape or P to resume.',
      end:'Finished in position '+(order(state).indexOf(state.player)+1)+'. Press Enter to race again.'
    }[next];
    if(next!=='play')audio.engine(0,false);
  }
  canvas.addEventListener('pointermove',e=>{
    const r=canvas.getBoundingClientRect();
    renderer.hover(renderer.hit((e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height,screen));
    dirty=true;
  });
  canvas.addEventListener('pointerleave',()=>{renderer.hover(''); dirty=true;});
  function handle(event) {
    const a=event.action==='click'?renderer.hit(event.x,event.y,screen):event.action;
    if(a==='mute') { audio.toggle(); input.clearMouse(); dirty=true; return; }
    if(screen==='play'){
      if(a==='pause')setScreen('paused');
      else if(['use','road','item'].includes(a)) {
        if(a==='item')input.clearMouse();
        world.use();
      }
    } else if(screen==='paused'){
      if(a==='confirm'||a==='pause')setScreen('play');
    } else if(a==='confirm'){
      if(screen==='end')world.reset();
      setScreen('play'); audio.play('beep');
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && screen==='play')setScreen('paused');
  });
  function frame(now) {
    accumulator+=Math.min(.25,(now-last)/1000);
    last=now;
    while(input.queue.length)handle(input.queue.shift());
    if(screen==='play') {
      while(accumulator>=STEP && !state.done){
        world.step(STEP,input.read(camera(state)));
        accumulator-=STEP;
      }
      for(const e of state.events){
        audio.play(e);
        if(e==='lap'||e==='go'||e==='pickup')status.textContent=e==='go'?'Go!':state.notice;
      }
      state.events.length=0;
      if(state.done)setScreen('end');
      audio.engine(state.player.speed,screen==='play');
      dirty=true;
    } else accumulator=0;
    if(dirty){renderer.draw(state,screen,audio.muted);dirty=false;}
    requestAnimationFrame(frame);
  }
  setScreen('title');
  requestAnimationFrame(frame);
}
if(params.has('shot'))shot(params.get('shot'));
else play();
