import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as motion from '../public/motion.mjs';
const kinds=['squat','pushup','row','bridge','plank','boxing','march'];
test('studio exposes deterministic pose geometry for every exercise',()=>{
 assert.equal(typeof motion.poseAt,'function');
 for(const id of kinds)for(let i=0;i<=100;i++){
  const pose=motion.poseAt(id,i/100);
  for(const key of ['head','shoulder','hip','knee','ankle','elbow','hand']){
   assert.equal(pose[key].length,2);
   assert.ok(pose[key].every(n=>Number.isFinite(n)&&n>=0&&n<=480),`${id}: ${key}`);
  }
 }
});
test('chair squat keeps supporting foot stationary and returns to start',()=>{
 assert.equal(typeof motion.poseAt,'function');
 const a=motion.poseAt('squat',0),b=motion.poseAt('squat',.5),c=motion.poseAt('squat',1);
 assert.deepEqual(a.ankle,b.ankle);assert.deepEqual(a,c);assert.ok(b.hip[1]>a.hip[1]);
});
test('wall push-up keeps the palm on its fixed support',()=>{
 assert.equal(typeof motion.poseAt,'function');
 for(const p of [0,.2,.5,.8,1])assert.deepEqual(motion.poseAt('pushup',p).hand,[354,126]);
});
test('bridge keeps shoulders and feet supported',()=>{
 assert.equal(typeof motion.poseAt,'function');
 const a=motion.poseAt('bridge',0),b=motion.poseAt('bridge',.5);
 assert.deepEqual(a.shoulder,b.shoulder);assert.deepEqual(a.ankle,b.ankle);assert.ok(b.hip[1]<a.hip[1]);
});
test('knee-plank torso and thighs form one line',()=>{
 assert.equal(typeof motion.poseAt,'function');
 const {shoulder:s,hip:h,knee:k}=motion.poseAt('plank',0);
 const cross=(h[0]-s[0])*(k[1]-s[1])-(h[1]-s[1])*(k[0]-s[0]);assert.ok(Math.abs(cross)<1);
});
test('studio stylesheet and teaching metadata exist and are precached',()=>{
 const sw=readFileSync('public/sw.js','utf8'),html=readFileSync('public/index.html','utf8');
 for(const file of ['studio.css','coach.mjs']){assert.ok(existsSync('public/'+file));assert.ok(sw.includes(file));}
 assert.ok(html.includes('studio.css'));
});
test('app contains keyboard-operable teaching controls',()=>{
 const app=readFileSync('public/app.mjs','utf8');
 for(const marker of ['data-coach-scrub','data-coach-speed','data-coach-step'])assert.ok(app.includes(marker),marker);
});

test('Studio Android preview preserves original app by using a separate application ID',()=>{
 const manifest=readFileSync('android/AndroidManifest.xml','utf8');
 assert.ok(manifest.includes('package="com.jamtech.fit.studio"'));
 assert.ok(manifest.includes('android:name="com.jamtech.fit.MainActivity"'));
});
