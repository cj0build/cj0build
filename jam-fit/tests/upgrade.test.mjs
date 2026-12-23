import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validateBackup} from '../public/core.mjs';
import * as upgrade from '../public/upgrade.mjs';
const copy=x=>JSON.parse(JSON.stringify(x));
const meal=id=>({id,date:'2026-12-23',food:'rice',name:'',portion:'1 bowl'});

test('concurrent food additions are both kept',()=>{
 const base=fresh(),local=copy(base),remote=copy(base);local.meals.push(meal('a'));remote.meals.push(meal('b'));
 assert.deepEqual(upgrade.mergeState(base,local,remote).meals.map(x=>x.id).sort(),['a','b']);
});
test('concurrent deletion is not resurrected by an unrelated save',()=>{
 const base=fresh();base.meals=[meal('a')];const local=copy(base),remote=copy(base);remote.meals=[];local.settings.sound=true;
 const result=upgrade.mergeState(base,local,remote);assert.equal(result.meals.length,0);assert.equal(result.settings.sound,true);
});
test('local deletion and remote new record survive together',()=>{
 const base=fresh();base.meals=[meal('a')];const local=copy(base),remote=copy(base);local.meals=[];remote.meals.push(meal('b'));
 assert.deepEqual(upgrade.mergeState(base,local,remote).meals.map(x=>x.id),['b']);
});
test('conflicting session edits are rejected rather than overwritten',()=>{
 const base=fresh();base.active={id:'s',started:1,index:0,sets:[0,0,0,0,0],restEnd:0};const local=copy(base),remote=copy(base);
 local.active.sets[0]=1;remote.active.index=1;assert.throws(()=>upgrade.mergeState(base,local,remote),/conflict/i);
});
test('a stale settings change preserves remote session progress',()=>{
 const base=fresh(),local=copy(base),remote=copy(base);local.lang='ar';remote.active={id:'s',started:1,index:1,sets:[2,0,0,0,0],restEnd:0};
 const result=upgrade.mergeState(base,local,remote);assert.equal(result.lang,'ar');assert.equal(result.active.index,1);
});
test('same record edited differently in two tabs is rejected',()=>{
 const base=fresh();base.meals=[meal('a')];const local=copy(base),remote=copy(base);local.meals[0].portion='2 bowls';remote.meals[0].portion='3 bowls';
 assert.throws(()=>upgrade.mergeState(base,local,remote),/conflict/i);
});
test('old backups get safe defaults for new preferences',()=>{
 const old=fresh();delete old.settings.weeklyGoal;delete old.settings.keepAwake;
 const value=validateBackup(JSON.stringify(old));assert.equal(value.settings.weeklyGoal,3);assert.equal(value.settings.keepAwake,false);
});
test('new settings survive backup round-trip; invalid ones default safely',()=>{
 const state=fresh();state.settings.weeklyGoal=2;state.settings.keepAwake=true;
 let value=validateBackup(JSON.stringify(state));assert.equal(value.settings.weeklyGoal,2);assert.equal(value.settings.keepAwake,true);
 state.settings.weeklyGoal=999;state.settings.keepAwake='yes';value=validateBackup(JSON.stringify(state));assert.equal(value.settings.weeklyGoal,3);assert.equal(value.settings.keepAwake,false);
});
test('weekly schedule has separated strength days and recovery',()=>{
 assert.deepEqual(upgrade.weekSchedule(2),['strength','walk','mobility','strength','walk','mobility','rest']);
 assert.deepEqual(upgrade.weekSchedule(3),['strength','walk','strength','walk','strength','mobility','rest']);
});
test('invalid dates fail predictably without a RangeError',()=>{
 const state=fresh();state.meals=[{...meal('a'),date:'2026-99-10'}];assert.throws(()=>validateBackup(JSON.stringify(state)),/Invalid record/);
});
