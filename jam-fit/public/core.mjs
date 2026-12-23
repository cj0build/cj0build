import {badges} from './data.mjs';
export const STORAGE_KEY='jamfit.v1';
export function fresh(){return {schema:1,lang:'en',workouts:[],meals:[],activity:[],active:null,settings:{motion:true,sound:false,liveUrl:'',weeklyGoal:3,keepAwake:false}}}
export function dateKey(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export function weekKeys(d=new Date()){let a=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);a.setDate(a.getDate()-((a.getDay()+1)%7));return Array.from({length:7},(_,i)=>{let b=new Date(a);b.setDate(a.getDate()+i);return dateKey(b)})}
export function uid(){return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}
export function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
export function finishWorkout(s,w){if(!s.workouts.some(x=>x.id===w.id))s.workouts.push(w);s.active=null;return s}
export function achievements(s){return badges.map(([id,en,ar,descEn,descAr,test])=>({id,name:{en,ar},description:{en:descEn,ar:descAr},earned:test(s)}))}
export function stats(s){const xp=s.workouts.length*100+s.meals.length*10+s.activity.length*30;return {xp,level:Math.floor(xp/300)+1,next:300-xp%300,minutes:s.workouts.reduce((a,x)=>a+x.minutes,0)+s.activity.reduce((a,x)=>a+x.minutes,0),badges:achievements(s).filter(b=>b.earned).length}}
export function safeLiveUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.endsWith('.onrender.com')&&!u.username&&!u.password?u.origin:''}catch{return ''}}
const validDate=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const date=new Date(v+'T12:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===v};
const text=(v,max)=>typeof v==='string'&&v.length<=max;
const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
export function validateBackup(raw){
 if(typeof raw!=='string'||raw.length>2000000)throw Error('Invalid backup size');
 let v;try{v=JSON.parse(raw)}catch{throw Error('Invalid JSON')}
 if(!v||v.schema!==1||!['en','ar'].includes(v.lang)||!v.settings||typeof v.settings.motion!=='boolean'||typeof v.settings.sound!=='boolean')throw Error('Unsupported backup');
 for(const k of ['workouts','meals','activity'])if(!Array.isArray(v[k])||v[k].length>10000)throw Error('Invalid records');
 for(const list of [v.workouts,v.meals,v.activity]){const ids=new Set();for(const x of list){if(!x||!text(x.id,100)||!x.id||ids.has(x.id)||!validDate(x.date))throw Error('Invalid record');ids.add(x.id)}}
 for(const x of v.workouts)if(!finite(x.minutes,0,600)||!Number.isInteger(x.sets)||x.sets!==10)throw Error('Invalid workout');
 for(const x of v.activity)if(!finite(x.minutes,1,180))throw Error('Invalid activity');
 for(const x of v.meals)if(!text(x.food,40)||!text(x.portion,100)||!text(x.name,100))throw Error('Invalid meal');
 const s=fresh();s.lang=v.lang;s.settings={motion:v.settings.motion,sound:v.settings.sound,liveUrl:safeLiveUrl(v.settings.liveUrl),weeklyGoal:v.settings.weeklyGoal===2?2:3,keepAwake:v.settings.keepAwake===true};
 s.workouts=v.workouts.map(({id,date,minutes,sets})=>({id,date,minutes,sets}));
 s.activity=v.activity.map(({id,date,minutes})=>({id,date,minutes}));
 s.meals=v.meals.map(({id,date,food,portion,name})=>({id,date,food,portion,name}));
 if(v.active!==null&&v.active!==undefined){const a=v.active;if(!a||!text(a.id,100)||!finite(a.started,0,9e15)||!Number.isInteger(a.index)||a.index<0||a.index>4||!Array.isArray(a.sets)||a.sets.length!==5||a.sets.some(x=>!Number.isInteger(x)||x<0||x>2)||!finite(a.restEnd,0,9e15))throw Error('Invalid active session');s.active={id:a.id,started:a.started,index:a.index,sets:[...a.sets],restEnd:a.restEnd}}
 return s;
}
export function load(storage){const raw=storage.getItem(STORAGE_KEY);return raw?validateBackup(raw):fresh()}
