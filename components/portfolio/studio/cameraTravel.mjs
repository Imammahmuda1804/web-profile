// Interpolate the focus, framing, orientation and screen offset together.
// Keep the last displayed pose as the starting point if a gesture interrupts a move.
export function createCameraTravel() {
  const pose=[];
  let from, target, lastTime, progress=1;

  return {
    move(next,now,instant) {
      target=next;
      lastTime=now;
      progress=instant || !pose.length ? 1 : 0;
      from=progress===1 ? next : pose.slice();
    },
    resize(next) {
      // A mobile address bar can resize the viewport in the middle of a swipe.
      target=next;
    },
    sample(now,duration) {
      // Shader compilation or a slow frame must not consume the entire journey.
      const delta=Math.min(80,Math.max(0,now-lastTime));
      lastTime=Math.max(now,lastTime);
      progress=Math.min(1,progress+delta/duration);
      const t=progress*progress*(3-2*progress);
      for(let i=0;i<target.length;i++) pose[i]=from[i]*(1-t)+target[i]*t;
      return {pose,elapsed:progress,t};
    },
  };
}
