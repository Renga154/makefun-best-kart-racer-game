const keys = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD']);
const actions = {Enter:'confirm',NumpadEnter:'confirm',KeyP:'pause',Escape:'pause',Space:'use',KeyM:'mute'};
export function createInput(canvas, unlock) {
  const held = new Set(), queue=[];
  let mouse=null;
  function coords(e) {
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height};
  }
  window.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey || !(keys.has(e.code) || actions[e.code])) return;
    e.preventDefault();
    if (e.repeat) return;
    unlock();
    held.add(e.code);
    if (actions[e.code]) queue.push({action:actions[e.code]});
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',()=>{ held.clear(); mouse=null; });
  canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0) return;
    unlock();
    canvas.setPointerCapture(e.pointerId);
    mouse=coords(e);
    queue.push({action:'click',...mouse});
  });
  canvas.addEventListener('pointermove',e=>{ if(mouse) mouse=coords(e); });
  for (const e of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(e,()=>{ mouse=null; });
  return {
    queue, clearMouse(){mouse=null;},
    read(view) {
      const steer=Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'));
      const pointer=mouse && Math.hypot(mouse.x-view.x,mouse.y-view.y)>26
        ? {heading:Math.atan2(mouse.y-view.y,mouse.x-view.x)-view.rotation} : null;
      return {steer,gas:held.has('KeyW')||held.has('ArrowUp'),brake:held.has('KeyS')||held.has('ArrowDown'),pointer};
    },
  };
}
