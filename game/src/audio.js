const tunes = {
  beep: [480], go:[960], pickup:[690,1040,1390], turbo:[280,420,560,840],
  use:[770,980], hit:[250,170,93], lap:[660,880,1320],
  finish:[523,659,784,1047,0,784,1047,1319,1568],
};
export function createAudio() {
  let ctx, master, motor, volume, mute=false;
  function unlock() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      master=ctx.createGain();
      master.connect(ctx.destination);
      master.gain.value=mute?0:.34;
      volume=ctx.createGain(); volume.gain.value=0;
      volume.connect(master);
      motor=ctx.createOscillator();
      motor.type='triangle';
      motor.connect(volume);
      motor.start();
    }
    if (ctx.state==='suspended') ctx.resume();
  }
  function play(name) {
    if (!ctx || mute) return;
    const step=name==='finish'?.115:.055;
    tunes[name].forEach((f,i)=>{
      if (!f) return;
      const o=ctx.createOscillator(), a=ctx.createGain(), t=ctx.currentTime+step*i;
      o.type=name==='hit'?'triangle':'sine';
      o.frequency.value=f;
      const end=t+(name==='go'?.5:name==='finish'?.36:.18);
      a.gain.setValueAtTime(.001,t);
      a.gain.exponentialRampToValueAtTime(.46,t+.009);
      a.gain.exponentialRampToValueAtTime(.001,end);
      o.connect(a); a.connect(master);
      o.start(t); o.stop(end);
    });
  }
  return {unlock,play,get muted(){return mute;},
    toggle() {
      mute=!mute;
      if(ctx) master.gain.setTargetAtTime(mute?0:.34,ctx.currentTime,.02);
    },
    engine(speed,active) {
      if(!ctx) return;
      const t=ctx.currentTime;
      motor.frequency.setTargetAtTime(48+speed*.31+Math.sin(t*37)*2.5,t,.04);
      volume.gain.setTargetAtTime(active ? .085+speed*.00024 : 0,t,.034);
    }};
}
