import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('quiet stylesheet is loaded and precached in the current release',()=>{
 const v=JSON.parse(read('package.json')).version;
 assert.ok(read('public/index.html').includes('calm.css'));
 assert.ok(read('public/sw.js').includes("'calm.css'"));
 assert.ok(read('public/sw.js').includes('jam-fit-v'+v));
 assert.ok(read('public/coach.mjs').includes("VERSION='"+v+"'"));
});
test('service worker only reads the active version cache and never caches version metadata',()=>{
 const sw=read('public/sw.js');
 assert.match(sw,/caches\.open\(CACHE\)\.then\(async cache/);
 assert.doesNotMatch(sw,/caches\.match\(/);
 assert.match(sw,/if\(!FILES\.includes\(url\.pathname\)\)return/);
 assert.doesNotMatch(sw,/version\.json/);
});

import {readRoute,routeHash} from '../public/upgrade.mjs';
test('exercise links retain the selected guide and invalid hashes are safe',()=>{
 assert.deepEqual(readRoute('#exercise/bridge'),{route:'exercise',preview:'bridge'});
 assert.equal(routeHash('exercise','bridge'),'exercise/bridge');
 assert.deepEqual(readRoute('#unknown'),{route:'today',preview:'squat'});
 assert.equal(readRoute('#exercise/<script>').preview,'squat');
});
