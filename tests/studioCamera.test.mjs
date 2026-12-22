import test from "node:test";
import assert from "node:assert/strict";
import {createCameraTravel} from "../components/portfolio/studio/cameraTravel.mjs";

const home=[0,1.89,0,9.35,.505,.464,.61,.5];
const screen=[-.57,2.39,-1.02,2.17,.19,.19,.32,.48];
const drawer=[2.46,1.137,.37,3.13,.41,.33,.68,.48];
function start() {
  const camera=createCameraTravel();
  camera.move(home,0,false);
  assert.deepEqual(camera.sample(0,850).pose,home);
  camera.move(screen,100,false);
  return camera;
}

test("Normal frames follow the previous studio easing across every camera axis",()=>{
  const camera=start();
  for(let dt=0;dt<=850;dt+=10) {
    const {pose}=camera.sample(100+dt,850);
    const u=dt/850;
    const weight=u*u*(3-2*u);
    pose.forEach((value,i)=>assert.ok(Math.abs(value-(home[i]*(1-weight)+screen[i]*weight))<1e-10));
  }
});

test("Resizing a moving view changes the endpoint without completing the move",()=>{
  const camera=start();
  const first=camera.sample(166,850);
  const resized=[...screen];
  resized[3]=5.4;
  camera.resize(resized);
  const second=camera.sample(210,850);
  assert.ok(second.elapsed>first.elapsed && second.elapsed<.2);
  assert.ok(second.pose[3]>resized[3] && second.pose[3]<home[3]);
  for(let now=260;now<1000;now+=50) camera.sample(now,850);
  assert.deepEqual(camera.sample(1000,850).pose,resized);
});

test("A slow frame and a change of direction keep the rendered pose continuous",()=>{
  const camera=start();
  const frame=camera.sample(2100,850);
  assert.ok(frame.elapsed>0 && frame.elapsed<.1);
  frame.pose[3]*=.82;
  const previous=frame.pose.slice();
  camera.move(drawer,2110,false);
  assert.deepEqual(camera.sample(2110,850).pose,previous);
  const next=camera.sample(2170,850);
  assert.ok(next.pose[3]<previous[3] && next.pose[3]>drawer[3]);
});

test("A paused camera skips interpolation and resumes on the next animated stop",()=>{
  const camera=start();
  camera.sample(120,850);
  camera.move(drawer,130,true);
  assert.deepEqual(camera.sample(132,850).pose,drawer);
  camera.move(home,140,false);
  const {t}=camera.sample(172,850);
  assert.ok(t>0 && t<1);
});
