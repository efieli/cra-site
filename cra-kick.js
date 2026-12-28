// Kick: Cra's C kicks a ball up and takes it back. No dependencies, nothing is loaded from the network.
// Generated from kick-preview/source; see README.md. Usage: <cra-kick look="outline" style="color:#fff"></cra-kick>
(()=>{
"use strict";
const D={"n":64,"poses":[{"len":335.0511,"h":[-2.5133,-2.5831,-2.6529,-2.7227,-2.7925,-2.8623,-2.9322,-3.002,-3.0718,-3.1416,-3.2114,-3.2812,-3.351,-3.4208,-3.4907,-3.5605,-3.6303,-3.7001,-3.7699,-3.8397,-3.9095,-3.9794,-4.0492,-4.119,-4.1888,-4.2586,-4.3284,-4.3982,-4.468,-4.5379,-4.6077,-4.6775,-4.7473,-4.8171,-4.8869,-4.9567,-5.0265,-5.0964,-5.1662,-5.236,-5.3058,-5.3756,-5.4454,-5.5152,-5.5851,-5.6549,-5.7247,-5.7945,-5.8643,-5.9341,-6.0039,-6.0737,-6.1436,-6.2134,-6.2832,-6.353,-6.4228,-6.4926,-6.5624,-6.6323,-6.7021,-6.7719,-6.8417,-6.9115],"b":[246.178,259.1036]}]}; // the C at rest
const R=25,TAU=Math.PI*2,{asin,sin,cos,min,max,hypot,atan2,acos,PI,exp,sqrt,abs}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,p)=>a+(b-a)*p,ease=x=>(x=clamp(x),x*x*x*(x*(6*x-15)+10));
// How it moves: the values approved on 2026-12-27. `run` is the push up to the kick, `v...` the ball's pace along its way.
const DEF={run:0.41,join:.75,knock:2,react:1.7,crush:0.28,blue:0.77,small:0.55,kick:22,high:130,air:1.91,vOut:2.2,vUp:1.5,vTop:1.2,vDown:2,vIn:2.3,size:26,smear:2,drip:0.1,goo:15,bud:0,recv:3,wait:.75,yellow:0.54,cushion:.8,shove:0.05,slide:23,take:0,open:0.54,bounce:1.05,settle:1.15,hold:0.55,speed:1.2,pause:0,eye:"#f6c34a"};
const V={...DEF},FIXED={lock:0,squeeze:.95,fly:.6};Object.assign(V,FIXED);
function hermite(p0,v0,p1,v1,h,u){const a=u*u,b=a*u;return p0*(2*b-3*a+1)+v0*h*(b-2*a+u)+p1*(3*a-2*b)+v1*h*(b-a)}
function spring(x0,v0,x1,t,hz,zeta){const w=TAU*hz,wd=w*sqrt(1-zeta*zeta),a=x0-x1,b=(v0+zeta*w*a)/wd;return x1+exp(-zeta*w*t)*(a*cos(wd*t)+b*sin(wd*t))}
// ---- the line. It never leaves the C's own ring: all it does is slide along it and squeeze its colours, so it is always
// the same thickness and never goes up or down as a whole. Angles grow from the yellow end to the blue one.
const N=D.n,L0=D.poses[0].len,DEG=PI/180;let R1,H,LEN,END,CUT,G0,G1,KICK,CATCH,FULL,T2,YC,KT,PACK,KNEE,WAY,PEAK,FLY,TIMES,YK,VY,TB,TE;
function points(p){const s=p[0]/N,q=[[0,0]];for(let i=0;i<N;i++){const a=q[i];q.push([a[0]+s*cos(p[3+i]),a[1]+s*sin(p[3+i])])}
  let x,y;x=p[1]-q[N][0];y=p[2]-q[N][1];return q.map(a=>[a[0]+x,a[1]+y])}
const JOIN=[0,.246,.496,.746,1];
// How far each of the four is through its turn, for a push that has gone x colours along. The turns overlap a little and
// always add up to the same speed, so the push runs on from one colour to the next without stopping.
const SOFT=.35,ramp=x=>x<=-SOFT?0:x>=SOFT?x:(x+SOFT)**2/(4*SOFT),turn=(x,i)=>ramp(x-i)-ramp(x-i-1);
const total=c=>c.reduce((n,x,i)=>n+x*(JOIN[i+1]-JOIN[i]),0);
const A0=points([D.poses[0].len,...D.poses[0].b,...D.poses[0].h]),RR=hypot(A0[N][0]-200,A0[N][1]-200);
const Y0=atan2(A0[N][1]-200,A0[N][0]-200),SPAN=atan2(A0[0][1]-200,A0[0][0]-200)+TAU-Y0; // yellow's place, and how far round the C goes
const ringAt=w=>[200+RR*cos(w),200+RR*sin(w)],tipY=t=>ringAt(yellow(t)),tipB=t=>ringAt(yellow(t)+total(colours(t))*SPAN);
// How fast the ball goes, against what gravity alone would do: five values along its way, 1 being natural. Only the pace
// changes, never the path. Way points go from 0, the tip it leaves, to 1, the tip that takes it; PEAK is the top.
const PACE=["vOut","vUp","vTop","vDown","vIn"],stops=()=>[0,PEAK/2,PEAK,(1+PEAK)/2,1];
function pace(w){const p=stops();let i=0;while(i<3&&w>p[i+1])i++;const k=clamp((w-p[i])/(p[i+1]-p[i]));return exp(mix(Math.log(V[PACE[i]]),Math.log(V[PACE[i+1]]),k*k*(3-2*k)))}
const STEPS=240;
function timing(){TIMES=[0];for(let i=0;i<STEPS;i++)TIMES.push(TIMES[i]+V.air/STEPS/pace((i+.5)/STEPS));
  FLY=max(.6,TIMES[STEPS]);const k=FLY/TIMES[STEPS];TIMES=TIMES.map(x=>x*k)} // the C needs some time to get to the other side
const way=s=>{if(s<=0)return 0;if(s>=FLY)return 1;let a=0,b=STEPS;while(b-a>1){const m=(a+b)>>1;TIMES[m]<=s?a=m:b=m}return (a+(s-TIMES[a])/(TIMES[b]-TIMES[a]))/STEPS};
function build(){
  R1=V.run;const g=ringAt(-V.kick*DEG)[1]-100+V.high,l=ringAt((180+V.recv)*DEG)[1]-100+V.high;PEAK=sqrt(max(1,g))/(sqrt(max(1,g))+sqrt(max(1,l)));timing();H=R1+FLY;
  T2=4*V.shove;END=LEN=H+T2+V.take+V.open+V.hold+.3;TB=R1+.05;TE=H-.05;
  KICK=[1-max(V.blue,V.crush),1-V.crush,1-V.crush,1-V.small];YK=-V.kick*DEG;
  // It waits as small as it kicked: the whole line has come along to the left, up to where blue stands.
  CATCH=[1-V.wait,1-V.crush,1-V.crush,1-V.yellow];YC=(180+V.recv)*DEG-total(CATCH)*SPAN;
  FULL=CATCH.map((v,i)=>i?v*(1-.22*V.cushion):min(v,mix(v,KICK[0],V.cushion)));
  G0=ringAt(YK);G1=ringAt((180+V.recv)*DEG);
  const top=100-V.high,a=sqrt(max(1,G0[1]-top)),b=sqrt(max(1,G1[1]-top));VY=min(5,.42*2*(G0[1]-top)*(a+b)/a/V.air/RR*(V.vOut*TIMES[STEPS]/FLY)); // slower than the ball, or it would run into it
  // blue's road to the kick: first it takes up all the squeezing there is, then it takes yellow along
  PACK=(1-total(KICK))*SPAN;WAY=PACK+Y0-YK;KNEE=max(.02,V.join*.98*min(PACK,Y0-YK));VY=min(VY,2.4*WAY/R1);
  KT=[0,1,2,3].map(i=>{let a=0,b=R1;for(let n=0;n<20;n++){const m=(a+b)/2;turn(along(m),i)<.6?a=m:b=m}return b});
  CUT=cut(flight,R1,tipY)}
const fade=t=>ease((LEN-t)/.3);
// The kick is one push. Blue sets off and never stops or turns back until the ball is gone; everything else follows from
// how far it has come. Yellow begins to move before the squeezing is over, so there is no moment when nothing moves.
const pushed=t=>hermite(0,0,WAY,VY,R1,clamp(t/R1));
const carried=t=>{const d=pushed(t)-PACK+KNEE;return d<=0?0:d<2*KNEE?d*d/(4*KNEE):d-KNEE};
// How many colours the push has gone through, for the room it has taken up so far.
function along(t){const room=SPAN-pushed(t)+carried(t);let a=-SOFT,b=4+SOFT;for(let i=0;i<22;i++){const m=(a+b)/2;total(KICK.map((k,j)=>mix(1,k,turn(m,j))))*SPAN>room?a=m:b=m}return (a+b)/2}
// The yellow end: carried forward to the kick, and over to the left while the ball is up.
function yellow(t){
  if(t<R1)return Y0-carried(t);
  if(t<H)return mix(YK-VY*(1-exp(-34*(t-R1)))/34,YC,ease((t-TB)/(TE-TB)));
  // the push of the landing sends it all back to the right, a little past yellow's place
  const z=t-H,far=Y0-V.slide*DEG;return mix(YC,far,ease((z-T2*.2)/(T2*.95)))+(Y0-far)*ease((z-T2-V.take)/(V.open*.7))}
// How open each colour is, from blue to yellow.
function colours(t){
  if(t<R1){const x=along(t);return KICK.map((k,i)=>mix(1,k,turn(x,i)))}
  if(t<=TB)return [...KICK];
  if(t<H){const p=(t-TB)/(TE-TB);return KICK.map((k,i)=>mix(k,CATCH[i],i>2?ease((p-.3)/.7):ease((p-[.2,.1,0][i])/.8)))}
  // The ball lands: blue is squeezed into a ball and pushes red, then green, then yellow, just as before the kick.
  const z=t-H,s=z-T2-V.take;
  if(s<=0){const p=clamp(z/T2),x=mix(-SOFT,4+SOFT,1-(1-p)**1.5);return CATCH.map((k,i)=>mix(k,FULL[i],turn(x,i)))}
  // And back: they open one after the other from yellow to blue, which rides up over the top and opens last.
  const D=V.open,v=.25*V.bounce/D,g=s<D?hermite(0,0,1,v,D,s/D):1,x=mix(-SOFT,4+SOFT,g),over=s<D?0:(spring(1,v*4,1,s-D,2.6*V.settle,.42)-1)*fade(t);
  return FULL.map((k,i)=>mix(k,1,turn(x,3-i))+(i?0:over))}
const round1=c=>clamp((1-c-.55)/.25); // squeezed this far, a colour is a ball
// How the balls take the push: each colour bulges as it is squeezed, thins out as it is let go, swings a little and is
// round again. It is worked out from how its length has just changed, so it follows whatever the sliders do; the landing of
// the ball adds a knock that runs from blue to yellow.
const G1T=.36,GN=12;
function force(t){const out=[0,0,0,0];if(!V.react)return out;let last=colours(max(0,t));
  for(let n=1;n<=GN;n++){const a=G1T*n/GN,was=colours(max(0,t-a)),m=a-G1T/GN/2,w=exp(-9*m)*cos(15*m);for(let i=0;i<4;i++)out[i]+=(was[i]-last[i])*w;last=was}
  return out.map((f,i)=>{const z=t-H-.045*i,hit=z=>z<=0?0:.9*exp(-9*z)*sin(16*z)*(1-.18*i),knock=hit(z)+V.knock*hit(t-KT[i]);return max(-.14,min(.26,V.react*(.34*f+.34*knock)))*fade(t)})}
function dress(t){const c=colours(t),all=total(c),y=yellow(t),q=[];for(let i=0;i<=N;i++)q.push(ringAt(y+all*SPAN*(1-i/N)));
  q.L=all*SPAN*RR;q.F=m=>{let y=0;for(let i=0;i<4;i++)y+=c[i]*clamp((m-JOIN[i])/(JOIN[i+1]-JOIN[i]))*(JOIN[i+1]-JOIN[i]);return y/all};
  q.c=c;q.fat=force(t);q.ball=round1(c[0]);q.sun=round1(c[3]);q.sw=0;q.gu=0;q.gs=0;return q}
// ---- the ball: out through the tip of the yellow end, along the line's own axis, up, over to the left, and down on blue.
const gone=(d,t,out)=>1-(1-clamp((d-.3*R)/(.75*R+V.goo)))*(1-clamp((t-out)/V.drip)**3);
const cut=(f,out,from)=>{for(let t=out;t<out+V.fly;t+=1/480){const a=f(t),b=from(t);if(gone(hypot(a[0]-b[0],a[1]-b[1]),t,out)>.93)return t}return out+V.fly};
function flight(t){const v=way(t-R1),u=v-max(-.6,min(1,(V.drip-.22)/.2))*.9*v*(1-v)**3,top=100-V.high;
  const a=sqrt(max(1,G0[1]-top)),b=sqrt(max(1,G1[1]-top)),m=a/(a+b),y=u<m?top+(G0[1]-top)*(1-u/m)**2:top+(G1[1]-top)*((u-m)/(1-m))**2;
  const lean=2*(G0[1]-top)/m*Math.tan(YK)-(G1[0]-G0[0]); // it starts exactly the way the end points
  return [mix(G0[0],G1[0],u)+lean*u*(1-u)**2,y]}
function scene(t){const ln=dress(t),k=t-CUT,out={ln,L:[],ball:null};if(t<R1||t>=H)return out;
  const p=flight(t),d=.004,a=flight(t-d),b=flight(t+d),vx=(b[0]-a[0])/(2*d),vy=(b[1]-a[1])/(2*d),y=ln[N],bl=ln[0],size=mix(mix(R,V.size,ease((t-CUT)/.2)),R,ease((t-H+.14)/.14)),far=hypot(p[0]-y[0],p[1]-y[1]);
  const e={x:p[0],y:p[1],l:size,s:size,lean:0,dir:atan2(vy,vx),st:V.smear*min(.2,hypot(vx,vy)/4200)*ease(k/.12)*ease((hypot(p[0]-bl[0],p[1]-bl[1])-40)/45)};
  // it buds small, fills through the neck, and takes in its own tail once it is free
  const g=gone(far,t,R1),fill=k<0?.55*(g/.93)**2:mix(.55,1,ease(k/.2)),s=1-V.bud*ease((t-R1)/min(.07,V.drip*.35))*(1-fill);e.l*=s;e.s*=s;
  e.c1=ease(k/.22);e.c2=ease((t-H+.34)/.28);const end={x:y[0],y:y[1],r:R*(1+ln.fat[3])};
  if(k<0)out.L.push({a:end,b:e,m:.92*min(end.r,e.l)*(1-(g/.93)**1.7)});else{const w=1-ease(k/.15);if(w>0)out.L.push({a:end,b:e,m:0,w})}
  out.ball=e;out.up=t<(R1+H)/2;return out}
// ---- drawing
const SEG=[["#f6c34a",120,52],["#4fbe7e",184,114],["#f0574f",248,178],["#3f6df5",308,242]];
function thick(q,s){
  const L=q.L,mid=q.mid||(q.mid=[0,1,2,3].map(i=>(q.F(JOIN[i])+q.F(JOIN[i+1]))/2*L));let f=q.fat[0];
  for(let i=0;i<3;i++)if(s>mid[i])f=mix(q.fat[i],q.fat[i+1],ease((s-mid[i])/max(1,mid[i+1]-mid[i])));
  return R*(1+f)*(1+q.sw*exp(-(((L-s)/48)**2)))*(1+q.gu*exp(-(((s-q.gs)/36)**2)))}
function band(q,a,b,r,ends,c,cup){ // a stretch of the line, a..b in 0..1, round at the tips and softer where it is squeezed
  const L=q.L,k=mix(mix(1,min(1,c),V.squeeze*.6),1,round1(c)),n=q.length-1,o=[];
  const at=s=>{let i=s/L*n,j=min(n-1,max(0,Math.floor(i))),f=i-j;const A=q[j],B=q[j+1];const h=max(1e-6,hypot(B[0]-A[0],B[1]-A[1]));
    const m=(u,v)=>{const x=q[max(0,u)],y=q[min(n,v)];const g=hypot(y[0]-x[0],y[1]-x[1])||1;return [(y[0]-x[0])/g,(y[1]-x[1])/g]};
    const d0=m(j-1,j+1),d1=m(j,j+2),c=clamp(f);const d=[mix(d0[0],d1[0],c),mix(d0[1],d1[1],c)];return [mix(A[0],B[0],f),mix(A[1],B[1],f),d[0],d[1]]};
  const g=r-R,wide=s=>thick(q,s)+g,lon=s=>2*R-thick(q,s)+g,put=(s,v)=>{const p=at(s);v*=wide(s)/r;o.push([p[0]-p[3]*v,p[1]+p[2]*v])};
  const sa=a*L,sb=b*L,ra=ends[0]?lon(sa):ends[1]?mix(R*k+g,lon(sa),q.sun):R*k+g; // at either tip, a colour squeezed right up is a ball
  const rb=ends[1]?lon(sb):ends[0]?mix(R*k+g,lon(sb),q.ball):R*k+g;
  // `cup`: in the outline, green's end bends round the yellow ball, with a line of even thickness
  const A=mix(R*k,-R,q.sun||0),tipx=w=>{const x=rb*cos(w);if(!cup||!q.sun)return x;const u=min(.97,abs(r*sin(w))/R),z=sqrt(1-u*u);return mix(x,A*z+g*sqrt(1+(A*u/(R*z))**2),min(1,q.sun*4))},se=max(sa,sb+min(0,tipx(PI/2)));
  for(let i=0;i<=20;i++){const w=PI/2+PI*i/20;put(sa+ra*cos(w),r*sin(w))}
  for(let i=0;i<=40;i++)put(mix(sa,se,i/40),-r);
  for(let i=0;i<=20;i++){const w=-PI/2+PI*i/20;put(sb+tipx(w),r*sin(w))}
  for(let i=0;i<=40;i++)put(mix(se,sa,i/40),r);return o}
// One side of a neck: it leaves the round (radius r) along its own curve and meets the middle, h away, m thick.
// With m at 0 it is a drop's tail, ending in a point.
function side(x,c,r,w,h,m){
  if(r<=0||h<=0)return;let u=max(.66*h,min(.9*h,1.25*r)),f=asin(min(1,m/r));const X=f=>(r-m*sin(f))/cos(f);
  if(X(f)<u){let a=f,b=PI/2-.001;for(let i=0;i<24;i++){const k=(a+b)/2;X(k)<u?a=k:b=k}f=a}else u=X(f);
  if(u>h){if(m<=0||r*cos(f)>=h)return;u=h}
  const P=(a,b)=>[c.x+a*cos(w)-b*sin(w),c.y+a*sin(w)+b*cos(w)];
  x.beginPath();x.moveTo(...P(0,0));x.lineTo(...P(r*cos(f),r*sin(f)));x.quadraticCurveTo(...P(u,m),...P(h,m));x.lineTo(...P(h,-m));x.quadraticCurveTo(...P(u,-m),...P(r*cos(f),-r*sin(f)));x.closePath();x.fill()}
const round=e=>e.r||min(e.l,e.s);
function half(x,k,flip,g){const c=flip?k.b:k.a,o=flip?k.a:k.b,d=hypot(o.x-c.x,o.y-c.y),r=round(c);if(d<.5)return;
  let h=d/2,m=k.m+g;if(k.w!==undefined)h=mix(min(r*.9,h),h,k.w);if(m<0||k.w!==undefined){const q=clamp(-(k.m+g)/3.6);h=mix(h,min(h,r+g),q*.6);m=0}
  side(x,c,r+g,atan2(o.y-c.y,o.x-c.x),h+(m>0?.3:0),m)}
function neck(x,a,ra,b,rb,g){ // two drops still joined
  const d=hypot(b.x-a[0],b.y-a[1]),far=2*R+26;if(d<4||d>far||ra<=0||rb<=0)return;const v=.55*(1-ease((d-1.15*R)/(far-1.15*R)));if(v<=.16)return;
  let u1=0,u2=0;if(d<ra+rb){const c1=x=>acos(max(-1,min(1,x)));u1=c1((ra*ra+d*d-rb*rb)/(2*ra*d));u2=c1((rb*rb+d*d-ra*ra)/(2*rb*d))}
  const w=atan2(b.y-a[1],b.x-a[0]),a2=acos(max(-1,min(1,(ra-rb)/d))),A=w+u1+(a2-u1)*v,B=w-u1-(a2-u1)*v,E=w+PI-u2-(PI-u2-a2)*v,F=w-PI+u2+(PI-u2-a2)*v;
  const P=(c,r,h)=>[c[0]+r*cos(h),c[1]+r*sin(h)],bc=[b.x,b.y],p1=P(a,ra,A),p2=P(bc,rb,E),p3=P(bc,rb,F),p4=P(a,ra,B);
  const m=min(v*2.4,hypot(p1[0]-p2[0],p1[1]-p2[1])/(ra+rb))*min(1,2*d/(ra+rb)),H=(p,h,r)=>P(p,r*m,h);
  x.beginPath();x.moveTo(...p1);x.bezierCurveTo(...H(p1,A-PI/2,ra),...H(p2,E+PI/2,rb),...p2);x.lineTo(...p3);x.bezierCurveTo(...H(p3,F-PI/2,rb),...H(p4,B+PI/2,ra),...p4);x.closePath();x.fill()}
function ball(x,e,g){x.save();x.translate(e.x,e.y);x.rotate(e.dir);x.scale(1+e.st,1/(1+e.st));x.rotate(-e.dir);x.rotate(e.lean);x.beginPath();x.ellipse(0,0,max(0,e.l+g),max(0,e.s+g),0,0,TAU);x.fill();x.restore()}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const blend=(a,b,q)=>{a=hex(a);b=hex(b);return "#"+a.map((v,i)=>Math.round(mix(v,b[i],q)).toString(16).padStart(2,"0")).join("")},turning=e=>blend(blend("#f6c34a",V.eye,e.c1),"#3f6df5",e.c2);
function parts(x,s,i,g,paint){const [c,a,b]=SEG[i],q=s.ln,e=s.ball;x.fillStyle=paint||c;
  const w=3-i,o=band(q,q.F((308-a)/256),q.F((308-b)/256),R+g,[i==3,i==0],q.c[w]);x.beginPath();o.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();
  if(!e||i!=(s.up?0:3))return; // it belongs to yellow on the way up and to blue on the way down
  if(!s.up)neck(x,q[0],R+g,e,e.s+g,g);for(const k of s.L)half(x,k,0,g);
  if(!paint)x.fillStyle=turning(e);ball(x,e,g);for(const k of s.L)half(x,k,1,g)}
const VIEW=[82,-68,236,386]; // x, y, width and height of the part of the drawing the canvas shows
// Draws the moment t. Nothing is painted behind the C, so whatever is under the canvas shows through.
function draw(canvas,spare,t,look,ink){const w=canvas.width,h=canvas.height,k=w/VIEW[2],x=canvas.getContext("2d"),s=scene(t),set=c=>c.setTransform(k,0,0,k,-VIEW[0]*k,-VIEW[1]*k);
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  if(look=="outline"){set(x);for(let i=0;i<4;i++){x.globalCompositeOperation="source-over";parts(x,s,i,3.6,ink);x.globalCompositeOperation="destination-out";parts(x,s,i,-3.6,"#000")}x.globalCompositeOperation="source-over";return}
  if(spare.width!=w||spare.height!=h){spare.width=w;spare.height=h}const y=spare.getContext("2d");
  for(let i=0;i<4;i++){y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,w,h);set(y);parts(y,s,i,0);x.globalAlpha=.92;x.globalCompositeOperation="multiply";x.drawImage(spare,0,0)}x.globalAlpha=1;x.globalCompositeOperation="source-over"}
build();

// ---- <cra-kick look="color|outline" loop="seconds" label="text">
const still=matchMedia("(prefers-reduced-motion: reduce)");
class CraKick extends HTMLElement{
  static observedAttributes=["look","label","loop"];
  #canvas=document.createElement("canvas");#spare=document.createElement("canvas");#t=0;#last=0;#frame=0;#wait=0;#seen=false;#sizes;#sight;
  constructor(){super();const root=this.attachShadow({mode:"open"}),css=document.createElement("style");
    css.textContent=`:host{display:inline-block;width:140px;line-height:0;vertical-align:bottom}:host([hidden]){display:none}canvas{display:block;width:100%;height:auto;aspect-ratio:${VIEW[2]}/${VIEW[3]}}`;
    this.#canvas.part="canvas";root.append(css,this.#canvas);this.addEventListener("pointerenter",()=>this.play())}
  connectedCallback(){this.#name();
    this.#sizes=new ResizeObserver(()=>this.#show());this.#sizes.observe(this.#canvas);
    this.#sight=new IntersectionObserver(([e])=>{const seen=e.intersectionRatio>=.6;if(seen==this.#seen)return;this.#seen=seen;seen?this.play():this.stop()},{threshold:[0,.6]});this.#sight.observe(this);
    still.addEventListener("change",this.#calm)}
  disconnectedCallback(){this.stop();this.#seen=false;this.#sizes.disconnect();this.#sight.disconnect();still.removeEventListener("change",this.#calm)}
  attributeChangedCallback(){if(!this.isConnected)return;this.#name();this.#show()}
  /** Plays the kick once, from the start. Does nothing while it is already playing, or if the visitor asked for less motion. */
  play(){if(still.matches||this.#frame||!this.isConnected)return;clearTimeout(this.#wait);this.#t=0;this.#last=0;this.#frame=requestAnimationFrame(this.#tick)}
  /** Stops and goes back to the C. */
  stop(){clearTimeout(this.#wait);cancelAnimationFrame(this.#frame);this.#frame=0;this.#t=0;this.#show()}
  #calm=()=>{if(still.matches)this.stop()};
  #tick=now=>{this.#t+=this.#last?Math.min(.05,(now-this.#last)/1000)*V.speed:0;this.#last=now;
    if(this.#t<END){this.#show();this.#frame=requestAnimationFrame(this.#tick);return}
    this.#frame=0;this.#t=0;this.#show();this.dispatchEvent(new Event("finish"));
    if(this.hasAttribute("loop")&&this.#seen)this.#wait=setTimeout(()=>this.play(),1000*(parseFloat(this.getAttribute("loop"))||3))};
  #name(){const label=this.getAttribute("label"),c=this.#canvas;if(label){c.setAttribute("role","img");c.setAttribute("aria-label",label);c.removeAttribute("aria-hidden")}else{c.setAttribute("aria-hidden","true");c.removeAttribute("role");c.removeAttribute("aria-label")}}
  #show(){const c=this.#canvas,w=Math.round(c.clientWidth*Math.min(3,devicePixelRatio||1));if(!w)return;const h=Math.round(w*VIEW[3]/VIEW[2]);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
    draw(c,this.#spare,this.#t,this.getAttribute("look")=="outline"?"outline":"color",getComputedStyle(this).color)}
}
if(!customElements.get("cra-kick"))customElements.define("cra-kick",CraKick);
})();
