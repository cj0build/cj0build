// Original procedural form diagrams. Display-refresh animation, no remote media.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function drawPose(canvas,kind,phase=0){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const w=canvas.clientWidth||420,h=canvas.clientHeight||300,d=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(canvas.width/420,0,0,canvas.height/300,0,0);ctx.clearRect(0,0,420,300);
 const q=(1-Math.cos(phase*Math.PI*2))/2;
 const line=(points,color,width=12)=>{ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};
 const ball=(p,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.fill()};
 ctx.fillStyle='rgba(255,55,65,.09)';ctx.beginPath();ctx.ellipse(212,253,122,13,0,0,Math.PI*2);ctx.fill();
 line([[65,254],[355,254]],'#393238',1);
 let sh,hip,knee,foot,el,hand,head,backKnee,backFoot,backEl,backHand;
 if(kind==='squat'){
  sh=mix([200,95],[185,143],q);hip=mix([196,151],[156,201],q);knee=mix([207,199],[217,204],q);foot=[213,248];el=[sh[0]+35,sh[1]+16];hand=[sh[0]+67,sh[1]+16];head=[sh[0]+2,sh[1]-28];
  line([[124,160],[124,207],[167,207]],'#82757e',6);line([[128,209],[128,248]],'#82757e',5);line([[162,209],[162,248]],'#82757e',5);
 }else if(kind==='pushup'){
  sh=mix([221,114],[256,134],q);foot=[147,248];hip=mix(foot,sh,.51);knee=mix(foot,hip,.52);el=mix([267,120],[273,160],q);hand=[310,116];head=[sh[0]+1,sh[1]-28];line([[314,42],[314,251]],'#82757e',7);
 }else if(kind==='row'){
  hip=[174,171];sh=[234,121];knee=[193,213];foot=[166,248];el=mix([253,159],[209,141],q);hand=mix([258,201],[196,167],q);head=[250,98];
  ctx.fillStyle='#e9dadd';ctx.beginPath();ctx.roundRect(hand[0]-13,hand[1]+3,30,35,7);ctx.fill();line([[hand[0]-5,hand[1]+6],[hand[0]-5,hand[1]-1],[hand[0]+10,hand[1]-1],[hand[0]+10,hand[1]+6]],'#bdb0b8',3);
 }else if(kind==='bridge'){
  sh=[111,231];hip=[192,233-63*q];knee=[260,180];foot=[295,247];el=[140,240];hand=[166,242];head=[84,225];
 }else if(kind==='plank'){
  sh=[142,171];hip=[218,209];knee=[290,246];foot=[329,224];el=[143,244];hand=[107,244];head=[126,145];
 }else if(kind==='boxing'){
  sh=[206,98+q*3];hip=[195,166+q*3];knee=[165,205];foot=[152,248];backKnee=[233,202];backFoot=[259,248];el=mix([237,125],[253,94],q);hand=mix([245,89],[307,92],q);backEl=[183,130];backHand=[202,94];head=[207,70+q*3];
 }else{
  const a=Math.sin(phase*Math.PI*2);sh=[205,99+q*3];hip=[205,166+q*3];knee=[187-10*a,207-18*Math.max(a,0)];foot=[184,247-28*Math.max(a,0)];backKnee=[224+10*a,207-18*Math.max(-a,0)];backFoot=[227,247-28*Math.max(-a,0)];el=[182-15*a,133];hand=[173-20*a,164];backEl=[225+15*a,133];backHand=[235+20*a,164];head=[205,70+q*3];
 }
 backKnee ||= [knee[0]-12,knee[1]+2];backFoot ||= [foot[0]-15,foot[1]];backEl ||= [el[0]-9,el[1]+5];backHand ||= [hand[0]-8,hand[1]+5];
 line([hip,backKnee,backFoot],'#544650',15);line([sh,backEl,backHand],'#aa858d',11);
 line([hip,knee,foot],'#c9bec5',16);line([[foot[0]-6,foot[1]+1],[foot[0]+15,foot[1]+1]],'#f5ebef',9);
 line([sh,hip],'#ff3647',29);line([sh,el,hand],'#f2d7d4',12);
 ball(hip,10,'#2e252e');ball(knee,5,'#fff3f4');ball(el,4,'#fff3f4');
 line([sh,head],'#efc7c3',11);ball(head,18,'#f1d4cf');
 ctx.fillStyle='#231c24';ctx.beginPath();ctx.arc(head[0]-2,head[1]-5,17,Math.PI,Math.PI*1.92);ctx.fill();
 ball([head[0]+10,head[1]-1],2,'#31212a');
}
let frame=0;
export function mountMotion(enabled=true){cancelAnimationFrame(frame);const canvases=[...document.querySelectorAll('canvas[data-motion]')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function loop(now){for(const el of canvases){if(!el.isConnected)continue;const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;drawPose(el,el.dataset.motion,enabled&&!reduced?(now%3600)/3600:0.2)}if(enabled&&!reduced)frame=requestAnimationFrame(loop)}
 loop(performance.now());
}
