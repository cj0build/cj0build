/** JAM FIT Studio: original deterministic vector figures, not motion capture.
 * No external images, tracking, fonts, or rendering dependencies.
 */
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const unit=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/d,(b[1]-a[1])/d]};
function joint(a,b,l1,l2,side=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(.001,Math.hypot(dx,dy));
 const c=Math.min(l1,Math.max(-l1,(l1*l1-l2*l2+d*d)/(2*d)));
 const h=Math.sqrt(Math.max(0,l1*l1-c*c));
 return [a[0]+dx*c/d-dy*h/d*side,a[1]+dy*c/d+dx*h/d*side];
}
export function poseAt(kind,phase=0){
 const p=((Number.isFinite(phase)?phase:0)%1+1)%1,q=(1-Math.cos(p*Math.PI*2))/2;
 let shoulder,hip,knee,ankle,elbow,hand,head,farKnee,farAnkle,farElbow,farHand;
 if(kind==='squat'){
  shoulder=lerp([228,107],[206,174],q);hip=lerp([221,184],[176,248],q);ankle=[236,301];knee=joint(hip,ankle,62,63,-1);
  elbow=add(shoulder,[37,20-20*q]);hand=add(elbow,[41,-4]);head=add(shoulder,[8,-34]);
 }else if(kind==='pushup'){
  ankle=[206,301];shoulder=lerp([283,126],[322,142],q);hip=lerp(ankle,shoulder,.55);knee=lerp(ankle,hip,.48);
  hand=[354,126];elbow=joint(shoulder,hand,43,43,1);const u=unit(ankle,shoulder);head=add(shoulder,[u[0]*33,u[1]*33]);
 }else if(kind==='row'){
  hip=[203,220];shoulder=[273,155];ankle=[204,301];knee=joint(hip,ankle,60,60,-1);head=[301,135];
  hand=lerp([288,247],[230,219],q);elbow=joint(shoulder,hand,49,49,1);
 }else if(kind==='bridge'){
  shoulder=[135,291];const angle=-.45*q;hip=[135+92*Math.cos(angle),291+92*Math.sin(angle)];ankle=[325,302];knee=joint(hip,ankle,76,78,-1);
  elbow=[170,301];hand=[206,301];head=[103,286];
 }else if(kind==='plank'){
  shoulder=[154,226];hip=[239,261];knee=[324,296];ankle=[360,266];elbow=[155,299];hand=[107,299];head=[132,198];
 }else if(kind==='boxing'){
  shoulder=[236+9*q,128];hip=[230+4*q,207];knee=[205,257];ankle=[185,301];farKnee=[273,255];farAnkle=[303,301];
  hand=lerp([278,113],[335,125],q);elbow=joint(shoulder,hand,48,49,1);farElbow=[216,165];farHand=[239,118];head=[241+9*q,94];
 }else{
  const a=Math.sin(p*Math.PI*2);shoulder=[238,123];hip=[236,202];head=[240,88];
  ankle=[221,301-45*Math.max(a,0)];knee=[223-22*Math.max(a,0),251-35*Math.max(a,0)];
  farAnkle=[257,301-45*Math.max(-a,0)];farKnee=[255+22*Math.max(-a,0),251-35*Math.max(-a,0)];
  elbow=[224-27*a,167];hand=[215-40*a,198];farElbow=[254+27*a,167];farHand=[265+40*a,198];
 }
 farKnee ||=add(knee,[-13,0]);farAnkle ||=add(ankle,[-15,0]);farElbow ||=add(elbow,[-12,1]);farHand ||=add(hand,[-12,1]);
 return {head,shoulder,hip,knee,ankle,elbow,hand,farKnee,farAnkle,farElbow,farHand};
}
export function drawPose(canvas,kind,phase=0,options={}){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const w=canvas.clientWidth||480,h=canvas.clientHeight||360,d=Math.min(globalThis.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 const scale=options.guides?Math.min(w/360,h/320):Math.min(w/480,h/360);ctx.setTransform(scale*d,0,0,scale*d,(w/2-240*scale)*d,(h/2-(options.guides?187:180)*scale)*d);
 const p=poseAt(kind,phase),{head,shoulder:sh,hip,knee,ankle,elbow,hand,farKnee,farAnkle,farElbow,farHand}=p;
 const stroke=(pts,color,width=1,dash=[])=>{ctx.beginPath();ctx.moveTo(...pts[0]);for(const x of pts.slice(1))ctx.lineTo(...x);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])};
 const dot=(pt,r,color)=>{ctx.beginPath();ctx.arc(...pt,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()};
 const ellipse=(x,y,rx,ry,color)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()};
 const round=(x,y,ww,hh,r,color)=>{ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);ctx.fillStyle=color;ctx.fill()};
 const gradient=(a,b,colors)=>{const g=ctx.createLinearGradient(...a,...b);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g};
 function limb(a,b,wa,wb,colors){
  const u=unit(a,b),n=[-u[1],u[0]],A=add(a,[n[0]*wa/2,n[1]*wa/2]),B=add(b,[n[0]*wb/2,n[1]*wb/2]);
  ctx.beginPath();ctx.moveTo(...A);ctx.quadraticCurveTo((A[0]+B[0])/2+n[0]*2,(A[1]+B[1])/2+n[1]*2,...B);
  ctx.quadraticCurveTo(b[0]+u[0]*wb*.4,b[1]+u[1]*wb*.4,b[0]-n[0]*wb/2,b[1]-n[1]*wb/2);
  ctx.quadraticCurveTo((a[0]+b[0])/2-n[0]*(wa+wb)/3,(a[1]+b[1])/2-n[1]*(wa+wb)/3,a[0]-n[0]*wa/2,a[1]-n[1]*wa/2);
  ctx.quadraticCurveTo(a[0]-u[0]*wa*.5,a[1]-u[1]*wa*.5,...A);ctx.closePath();
  ctx.fillStyle=gradient(add(a,[-n[0]*wa,-n[1]*wa]),add(a,[n[0]*wa,n[1]*wa]),colors);ctx.fill();ctx.strokeStyle='#05070988';ctx.lineWidth=1.2;ctx.stroke();
 }
 const skin=['#6a737b','#d4d9dc','#f0eeea','#9da5ad'],darkSkin=['#394148','#6c777e','#8e999f'];
 const cloth=['#131921','#35404c','#566371','#202832'],backCloth=['#151b22','#2e3741','#3d4855'];
 // Ground / depth reference. The figure retains its aspect ratio at every screen width.
 if(!canvas.classList?.contains('hero-motion')){
  for(let i=-2;i<=2;i++)stroke([[240+i*35,284],[240+i*107,335]],'#b3c7db09',1);
  [294,313,337].forEach(y=>stroke([[63,y],[411,y]],'#b3c7db0c',1));
 }
 ellipse(243,310,118,10,'#00000055');ellipse(243,310,80,5,'#f0433b0c');
 if(['bridge','plank'].includes(kind)){ctx.beginPath();ctx.moveTo(62,300);ctx.lineTo(390,300);ctx.lineTo(411,318);ctx.lineTo(42,318);ctx.closePath();ctx.fillStyle='#242b32';ctx.fill();stroke([[43,318],[411,318]],'#ff554555',2)}
 if(kind==='squat'){
  stroke([[123,192],[123,254],[187,254]],'#65727c',9);stroke([[127,254],[127,306]],'#55606a',6);stroke([[182,254],[182,306]],'#55606a',6);
  round(117,188,12,47,5,'#9aa5ae');round(119,248,74,12,5,'#727e89');stroke([[125,251],[187,251]],'#b4bec5',2);
 }
 if(kind==='pushup'){
  round(358,62,18,246,2,'#353d46');stroke([[356,62],[356,309]],'#8a969f',3);for(let y=78;y<300;y+=30)stroke([[362,y],[373,y+10]],'#66758244',1);
 }
 const shoe=(a,back=false)=>{ctx.save();ctx.translate(...a);if(kind==='plank')ctx.rotate(-.5);round(-12,-2,33,10,5,back?'#667078':'#dbe0e2');stroke([[-11,8],[21,8]],back?'#363c44':'#7c8791',3);stroke([[2,-1],[7,1]],'#ee4f43',3);ctx.restore()};
 const leg=(k,a,far=false)=>{limb(hip,k,31,20,far?backCloth:cloth);limb(k,a,19,12,far?darkSkin:skin);shoe(a,far)};
 const arm=(e,h,far=false)=>{limb(sh,e,19,14,far?darkSkin:skin);limb(e,h,14,10,far?darkSkin:skin);ellipse(h[0],h[1],7,5,far?'#7d868e':'#cad0d3')};
 leg(farKnee,farAnkle,true);arm(farElbow,farHand,true);leg(knee,ankle);
 // Athletic jersey is a curved silhouette, rather than a line joining joints.
 const u=unit(sh,hip),n=[-u[1],u[0]],sl=add(sh,[n[0]*23,n[1]*23]),sr=add(sh,[-n[0]*23,-n[1]*23]),hl=add(hip,[n[0]*17,n[1]*17]),hr=add(hip,[-n[0]*17,-n[1]*17]);
 ctx.beginPath();ctx.moveTo(...sl);ctx.bezierCurveTo(sl[0]+u[0]*24,sl[1]+u[1]*24,hl[0]-u[0]*26,hl[1]-u[1]*26,...hl);ctx.quadraticCurveTo(hip[0]+u[0]*10,hip[1]+u[1]*10,...hr);ctx.bezierCurveTo(hr[0]-u[0]*22,hr[1]-u[1]*22,sr[0]+u[0]*30,sr[1]+u[1]*30,...sr);ctx.quadraticCurveTo(sh[0]-u[0]*9,sh[1]-u[1]*9,...sl);ctx.closePath();
 ctx.fillStyle=gradient(sl,sr,['#9b1f24','#ea413c','#ff6956','#b72c29']);ctx.fill();ctx.strokeStyle='#ff8c7633';ctx.lineWidth=1;ctx.stroke();
 stroke([add(sh,[n[0]*12+u[0]*16,n[1]*12+u[1]*16]),add(hip,[n[0]*10-u[0]*12,n[1]*10-u[1]*12])],'#ffb29a44',2);
 const badge=add(sh,[u[0]*22-n[0]*6,u[1]*22-n[1]*6]);stroke([badge,add(badge,[6,0])],'#fff1e8bb',3);
 limb(lerp(sh,head,.1),lerp(sh,head,.72),15,13,skin);
 // Profile head and neck remain distinct so spine alignment is readable.
 const face=kind==='bridge'?-1:1;
 ctx.save();ctx.translate(...head);ctx.rotate(kind==='bridge'?-1.1:kind==='row'?.38:kind==='plank'?-.28:0);
 ctx.beginPath();ctx.moveTo(-14,-12);ctx.bezierCurveTo(-12,-25,13,-23,16,-9);ctx.lineTo(16,0);ctx.lineTo(21,5);ctx.lineTo(16,8);ctx.quadraticCurveTo(14,22,3,20);ctx.lineTo(-10,13);ctx.quadraticCurveTo(-18,3,-14,-12);ctx.fillStyle=gradient([-15,-5],[19,0],skin);ctx.fill();
 ctx.beginPath();ctx.moveTo(-15,1);ctx.bezierCurveTo(-23,-20,-6,-27,10,-20);ctx.quadraticCurveTo(20,-18,16,-9);ctx.lineTo(0,-7);ctx.lineTo(-9,5);ctx.closePath();ctx.fillStyle='#20262c';ctx.fill();ellipse(-8,5,3.5,5,'#a9b2b8');stroke([[11,-2],[15,-1]],'#3f474d',2);ctx.restore();
 arm(elbow,hand);
 if(kind==='row'){
  stroke([[hand[0]-6,hand[1]+4],[hand[0]-6,hand[1]-1],[hand[0]+7,hand[1]-1],[hand[0]+7,hand[1]+4]],'#e5e8e9',3);
  round(hand[0]-17,hand[1]+4,39,35,8,gradient([hand[0]-17,0],[hand[0]+22,0],['#4a555f','#1e2730']));round(hand[0]-10,hand[1]+17,25,16,5,'#3d4853');stroke([[hand[0]-7,hand[1]+20],[hand[0]+10,hand[1]+20]],'#fc6451',2);
 }
 if(options.guides){
  const anchors=kind==='squat'?[hip,ankle]:kind==='pushup'?[sh,hand]:kind==='row'?[hip,elbow]:kind==='bridge'?[hip,ankle]:kind==='plank'?[sh,hip]:[sh,elbow];
  for(const [i,a] of anchors.entries()){dot(a,11,'#ff5b4930');dot(a,3,'#ffd6ca');ctx.beginPath();ctx.arc(...a,13,0,Math.PI*2);ctx.strokeStyle='#ff7c6555';ctx.lineWidth=1;ctx.stroke()}
  if(kind==='plank'||kind==='pushup')stroke([sh,hip,kind==='plank'?knee:ankle],'#fce0cf55',1.5,[5,5]);
 }
}
let frame=0,cleanup=()=>{},position=.04,speed=1,playing=true,lastKind='';
export function mountMotion(enabled=true){
 cleanup();cancelAnimationFrame(frame);
 const root=document.querySelector('#focus-modal[open]')||document.querySelector('#view')||document,canvases=[...root.querySelectorAll('canvas[data-motion]')],main=root.querySelector('[data-coach-main]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!main)lastKind=null;
 if(main&&lastKind!==main.dataset.motion){position=.04;playing=false;lastKind=main.dataset.motion}
 let last=performance.now(),lastDraw=0,disposed=false;
 const scrub=root.querySelector('[data-coach-scrub]'),toggle=root.querySelector('[data-coach-toggle]');
 function labels(){
  root.querySelectorAll('[data-coach-step]').forEach(b=>b.setAttribute('aria-pressed',String(!playing&&Math.abs(Number(b.dataset.coachStep)-position)<.001)));
  if(main){main.dataset.phase=String(position);main.dataset.playing=String(playing&&enabled)}
  if(toggle){toggle.setAttribute('aria-pressed',String(playing&&enabled));toggle.textContent=playing&&enabled?toggle.dataset.pause:toggle.dataset.play;toggle.disabled=!enabled;}
  root.querySelectorAll('[data-coach-speed]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.coachSpeed)===speed)));
 }
 function paint(now){
  if(disposed||document.hidden)return;
  const dt=Math.min(64,Math.max(0,now-last));last=now;
  if(main&&enabled&&playing)position=(position+dt/4400*speed)%1;
  if(now-lastDraw>15){
   for(const el of canvases){
    if(!el.isConnected)continue;const rect=el.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)continue;
    const fixed=el.dataset.staticPhase,phase=fixed!==undefined?Number(fixed):el===main?position:enabled&&!reduced?(now%4400)/4400:.18;
    drawPose(el,el.dataset.motion,phase,{guides:el===main});
   }
   if(main){
    main.dataset.phase=String(position);
    if(scrub){scrub.value=String(Math.round(position*100));scrub.setAttribute('aria-valuetext',`${Math.round(position*100)}%`)}
    const phase=root.querySelector('[data-coach-label]');if(phase){const which=position<.08||position>.94?'start':position<=.54?'move':'return';phase.textContent=phase.dataset[which]}
   }lastDraw=now;
  }
  const moving=enabled&&((main&&playing)||(!reduced&&canvases.some(c=>c!==main&&c.dataset.staticPhase===undefined)));
  if(moving)frame=requestAnimationFrame(paint);
 }
 function redraw(){cancelAnimationFrame(frame);lastDraw=0;last=performance.now();labels();paint(last)}
 const click=e=>{
  const b=e.target.closest('[data-coach-toggle],[data-coach-speed],[data-coach-step]');if(!b)return;
  if(b.hasAttribute('data-coach-toggle'))playing=!playing;
  if(b.dataset.coachSpeed)speed=Number(b.dataset.coachSpeed);
  if(b.dataset.coachStep!==undefined){position=Number(b.dataset.coachStep);playing=false;root.querySelectorAll('[data-coach-step]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
  redraw();
 };
 const input=e=>{if(e.target===scrub){position=Number(scrub.value)/100;playing=false;redraw()}};
 const visibility=()=>{cancelAnimationFrame(frame);if(!document.hidden)redraw()};
 root.addEventListener('click',click);root.addEventListener('input',input);document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',redraw);window.addEventListener('scroll',redraw,{passive:true});
 cleanup=()=>{disposed=true;root.removeEventListener('click',click);root.removeEventListener('input',input);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',redraw);window.removeEventListener('scroll',redraw)};
 labels();redraw();
}
