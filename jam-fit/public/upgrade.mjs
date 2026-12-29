/** Small, deterministic v2.1 utilities. No network or personal-data upload. */
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const clone=value=>JSON.parse(JSON.stringify(value));
function choose(base,local,remote){
 if(equal(local,base))return remote;
 if(equal(remote,base)||equal(local,remote))return local;
 throw new Error('Concurrent edit conflict');
}
function mergeRecords(base,local,remote){
 const before=new Map(base.map(x=>[x.id,x])),here=new Map(local.map(x=>[x.id,x])),there=new Map(remote.map(x=>[x.id,x]));
 const result=[];
 for(const id of new Set([...there.keys(),...here.keys()])){
  const b=before.get(id),l=here.get(id),r=there.get(id);
  // A deliberate deletion wins over an unchanged copy. Never resurrect deleted logs.
  if(b&&(!l||!r))continue;
  const value=b?choose(b,l,r):l&&r?choose(undefined,l,r):l||r;
  if(value)result.push(clone(value));
 }
 return result;
}
export function mergeState(base,local,remote){
 const next=clone(remote);
 for(const key of ['workouts','meals','activity'])next[key]=mergeRecords(base[key],local[key],remote[key]);
 next.active=clone(choose(base.active,local.active,remote.active));
 // Preferences are user choices; only locally changed keys override remote changes.
 next.lang=local.lang===base.lang?remote.lang:local.lang;
 for(const key of Object.keys(local.settings))next.settings[key]=equal(local.settings[key],base.settings[key])?remote.settings[key]:local.settings[key];
 return next;
}
export function weekSchedule(goal=3){
 return goal===2?['strength','walk','mobility','strength','walk','mobility','rest']:['strength','walk','strength','walk','strength','mobility','rest'];
}

const routeNames=new Set(['today','train','food','progress','settings','session','exercise']);
const guideNames=new Set(['squat','pushup','row','bridge','plank','boxing','march']);
export function readRoute(hash=''){
 const [route,guide]=String(hash).replace(/^#/,'').split('/');
 return {route:routeNames.has(route)?route:'today',preview:guideNames.has(guide)?guide:'squat'};
}
export function routeHash(route,guide){return route==='exercise'?'exercise/'+(guideNames.has(guide)?guide:'squat'):routeNames.has(route)?route:'today'}
