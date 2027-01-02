// Juggle: Cra's C with a ball. No dependencies, nothing is loaded from the network. Grown from cra-kick.js.
// <cra-juggle mode="drop">   it kicks a ball up, brings it down, juggles it three times and lets it fall on the ground.
// <cra-juggle mode="catch">  a ball comes from the left: it lifts it, traps it, juggles it twice and takes it in on the right.
//   With `heel` in the values of a drop, it does not lose the ball: it draws back and kicks it away behind it, to the left.
//   With `above` in its values, the ball falls on it from above instead, that many seconds after it has begun.
(()=>{
"use strict";
const D={"n":64,"poses":[{"len":335.0511,"h":[-2.5133,-2.5831,-2.6529,-2.7227,-2.7925,-2.8623,-2.9322,-3.002,-3.0718,-3.1416,-3.2114,-3.2812,-3.351,-3.4208,-3.4907,-3.5605,-3.6303,-3.7001,-3.7699,-3.8397,-3.9095,-3.9794,-4.0492,-4.119,-4.1888,-4.2586,-4.3284,-4.3982,-4.468,-4.5379,-4.6077,-4.6775,-4.7473,-4.8171,-4.8869,-4.9567,-5.0265,-5.0964,-5.1662,-5.236,-5.3058,-5.3756,-5.4454,-5.5152,-5.5851,-5.6549,-5.7247,-5.7945,-5.8643,-5.9341,-6.0039,-6.0737,-6.1436,-6.2134,-6.2832,-6.353,-6.4228,-6.4926,-6.5624,-6.6323,-6.7021,-6.7719,-6.8417,-6.9115],"b":[246.178,259.1036]}]}; // the C at rest
const R=25,TAU=Math.PI*2,{asin,sin,cos,min,max,hypot,atan2,acos,PI,exp,sqrt,abs}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,p)=>a+(b-a)*p,ease=x=>(x=clamp(x),x*x*x*(x*(6*x-15)+10));
const KICKS={run:0.41,join:.75,knock:2,react:1.7,crush:0.28,blue:0.77,small:0.55,kick:22,high:130,air:1.91,vOut:2.2,vUp:1.5,vTop:1.2,vDown:2,vIn:2.3,size:26,smear:2,drip:0.1,goo:15,bud:0,recv:3,wait:.75,yellow:0.54,cushion:.8,shove:0.05,slide:23,take:0,open:0.54,bounce:1.05,settle:1.15,hold:0.55,speed:1.2,pause:0,eye:"#f6c34a"};
// What can be changed, for each of the two (chutes.html is the editor)
const DEFAULTS={
  drop:{ball:25,touches:3,hop:100,beat:.62,swing:9,give:13,trap:.24,miss:58,away:105,spring:.46,sad:.3,droop:20,recv:3,speed:1,high:130,shove:.05,hold:.3},
  catch:{ball:25,touches:2,hop:100,beat:.62,swing:9,give:13,trap:.24,come:.95,ready:.86,low:135,scoop:.07,lifted:.66,lob:95,over:.86,droop:0,recv:3,speed:1,high:120,shove:.05,hold:.3}};
// `again`: the ball rolls back to it from where it lay, is lifted, juggled, and falls once more
DEFAULTS.again={...DEFAULTS.catch,...DEFAULTS.drop,from:9,come:.8};
function make(mode,values={}){const kicks=mode=="drop",drops=mode!="catch";
const V={...KICKS,squeeze:.95,fly:.6,...DEFAULTS[mode],...values};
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
  R1=V.run;const g=ringAt(-V.kick*DEG)[1]-100+V.high,l=ringAt((180+V.recv)*DEG)[1]-(R+V.ball)-100+V.high;PEAK=sqrt(max(1,g))/(sqrt(max(1,g))+sqrt(max(1,l)));timing();H=R1+FLY;
  T2=4*V.shove;END=LEN=H+T2+V.take+V.open+V.hold+.3;TB=R1+.05;TE=H-.05;
  KICK=[1-max(V.blue,V.crush),1-V.crush,1-V.crush,1-V.small];YK=-V.kick*DEG;
  // It waits as small as it kicked: the whole line has come along to the left, up to where blue stands.
  CATCH=[1-V.wait,1-V.crush,1-V.crush,1-V.yellow];YC=(180+V.recv)*DEG-total(CATCH)*SPAN;
  FULL=CATCH.map((v,i)=>i?v*(1-.22*V.cushion):min(v,mix(v,KICK[0],V.cushion)));
  G0=ringAt(YK);G1=ringAt((180+V.recv)*DEG);G1[1]-=R+V.ball;
  const top=100-V.high,a=sqrt(max(1,G0[1]-top)),b=sqrt(max(1,G1[1]-top));VY=min(5,.42*2*(G0[1]-top)*(a+b)/a/V.air/RR*(V.vOut*TIMES[STEPS]/FLY)); // slower than the ball, or it would run into it
  // blue's road to the kick: first it takes up all the squeezing there is, then it takes yellow along
  PACK=(1-total(KICK))*SPAN;WAY=PACK+Y0-YK;KNEE=max(.02,V.join*.98*min(PACK,Y0-YK));VY=min(VY,2.4*WAY/R1);
  KT=[0,1,2,3].map(i=>{let a=0,b=R1;for(let n=0;n<20;n++){const m=(a+b)/2;turn(along(m),i)<.6?a=m:b=m}return b});
  CUT=cut(flight,R1,tipY);plan()}
const fade=t=>ease((LEN-t)/.3);
// The kick is one push. Blue sets off and never stops or turns back until the ball is gone; everything else follows from
// how far it has come. Yellow begins to move before the squeezing is over, so there is no moment when nothing moves.
const pushed=t=>hermite(0,0,WAY,VY,R1,clamp(t/R1));
const carried=t=>{const d=pushed(t)-PACK+KNEE;return d<=0?0:d<2*KNEE?d*d/(4*KNEE):d-KNEE};
// How many colours the push has gone through, for the room it has taken up so far.
function along(t){const room=SPAN-pushed(t)+carried(t);let a=-SOFT,b=4+SOFT;for(let i=0;i<22;i++){const m=(a+b)/2;total(KICK.map((k,j)=>mix(1,k,turn(m,j))))*SPAN>room?a=m:b=m}return (a+b)/2}
// The yellow end: carried forward to the kick, and over to the left while the ball is up.
function kickYellow(t){
  if(t<R1)return Y0-carried(t);
  if(t<H)return mix(YK-VY*(1-exp(-34*(t-R1)))/34,YC,ease((t-TB)/(TE-TB)));
  return YC}
// How open each colour is, from blue to yellow, up to the first landing.
function kicking(t){
  if(t<R1){const x=along(t);return KICK.map((k,i)=>mix(1,k,turn(x,i)))}
  if(t<=TB)return [...KICK];
  const p=(t-TB)/(TE-TB);return KICK.map((k,i)=>mix(k,CATCH[i],i>2?ease((p-.3)/.7):ease((p-[.2,.1,0][i])/.8)))}
// ---- the ball away from the C: a list of arcs, one after the other, each {t,d,x,y,vx,vy,g}, and the touches
let S={},ARCS=[],HITS=[],REST,N1=null,SPILL=false; // N1 and SPILL: the juggling is cut short, see hurry()
const arc=(t,d,a,b,top)=>{const u=sqrt(max(1,a[1]-top)),w=sqrt(max(1,b[1]-top)),g=2*((u+w)/d)**2;return {t,d,x:a[0],y:a[1],vx:(b[0]-a[0])/d,vy:-u*2*(u+w)/d,g}};
const HEEL=-38,BACK=-82,FOLLOW=30,WIND=.66; // `heel`: where the tip meets the ball, how far it has drawn back, how far it follows through, in degrees from its place, and when it turns
const GROUND=200+RR+R,on=a=>{const p=ringAt(a);return [p[0],p[1]-R-V.ball]};
function plan(){
  const P=on((180+V.recv)*DEG),n=N1??Math.round(V.touches),T=ringAt((180+V.recv)*DEG),yg=GROUND-V.ball;ARCS=[];S={P,T,n,yg};let t;
  if(kicks)S.land=H;
  else if(V.above){S.land=V.above;ARCS.push(arc(0,V.above,[P[0],P[1]-400],P,P[1]-401))}
  else{ // it comes along the ground, meets the tip that waits for it down there, and is lifted
    const low=ringAt(V.low*DEG),r=R+V.ball,x=low[0]-sqrt(max(0,r*r-(yg-low[1])**2));S.at=V.come;S.x=x;S.lift=S.at+V.scoop;S.land=S.lift+V.lifted;
    ARCS.push({...arc(S.lift,V.lifted,[x,yg],P,P[1]-V.lob),curl:300})}
  S.go=S.land+(SPILL&&!n?0:V.trap);t=S.go;S.touch=[t];
  for(let i=0;i<n;i++){const last=drops&&i==n-1&&!SPILL,w=(180+V.recv+HEEL)*DEG,d=V.beat*(last?1.12:1),f=V.miss*DEG,to=last&&V.heel?[200+RR*cos(w)-(R+V.ball)*sin(w),200+RR*sin(w)+(R+V.ball)*cos(w)]:last?[T[0]-(R+V.ball)*sin(f),T[1]-(R+V.ball)*cos(f)]:P;
    ARCS.push(arc(t,d,P,to,P[1]-V.hop*(last?1.25:1)));t+=d;S.touch.push(t);S.edge=to}
  if(drops&&V.heel){ // off it goes, out of the picture
    const [x,y]=S.edge,vx=-980,vy=-420,g=2300,d=(-vy+sqrt(vy*vy+2*g*(yg-y)))/g;S.slip=t;ARCS.push({t,d,x,y,vx,vy,g});S.floor=S.still=t+d;REST=[-55,yg];S.open=t+.42;LEN=END=S.open+V.open+V.hold+.35}
  else if(drops){ // the last one slips off the side, hops on the ground and rolls a little
    let [x,y]=SPILL?P:S.edge,vx=SPILL?-150:-V.away,vy=SPILL?-330:-V.away*.9,g=2300;S.slip=t;
    for(let i=0;i<5;i++){const d=(-vy+sqrt(vy*vy+2*g*max(0,yg-y)))/g;ARCS.push({t,d,x,y,vx,vy,g});t+=d;x+=vx*d;y=yg;vy=-(vy+g*d)*V.spring;vx*=.72;if(!i)S.floor=t;if(-vy<60)break}
    const d=.7;ARCS.push({t,d,x,y:yg,vx,vy:0,g:0,roll:1});REST=[x+vx*d/3,yg];S.still=t+d;S.open=S.floor+V.sad;LEN=END=max(S.still,S.open+V.open)+V.hold+.35}
  else{S.pass=t;const G=ringAt(-V.recv*DEG);ARCS.push(arc(t,V.over,P,G,100-V.high));S.home=t+V.over;S.open=S.home+4*V.shove;S.back=[...CATCH].reverse();LEN=END=S.open+V.open+V.hold+.35}
  HITS=[...(kicks?KT.map(k=>[k,V.knock,0]):V.above?[]:[[S.at,.8,0]]),[S.land,V.above?1.7:1,0],...S.touch.map(k=>[k,.8,0]),...(S.home?[[S.home,1.6,1]]:[])]}
// Somebody is leaving already. Nothing goes faster: there is just less of it. `quick`: the ball bounces off the next time
// it comes down; if not, there is one more kick, the one that goes wrong. What has been seen up to `t` stays as it was.
function hurry(t,quick){if(!drops||SPILL||t>=S.touch[S.n-1]&&t>=S.go)return;let i=-1;while(i+1<S.touch.length&&t>=S.touch[i+1])i++;
  if(V.heel){if(i+2<S.n){N1=i+2;plan()}return}
  if(quick&&(t<S.land||i>=0)){N1=i+1;SPILL=true}else{const n=i+2;if(n>=S.n)return;N1=n}plan()}
// Whether the ball touches the ground between two moments, or lies on it
const grounded=(a,b)=>!!S.floor&&b>=S.floor&&ARCS.some(k=>k.t>=S.floor-1e-6&&(k.t>a&&k.t<=b||k.roll&&b>=k.t));
// Where the ball is once it is out of the C's hands. `free` is false while it lies on the tip.
function ballAt(t){
  if(S.at!==undefined){if(t<S.at){const k=t/S.at;return [mix(V.from??-62,S.x,V.from===undefined?1-(1-k)*(1+.25*k):k*k*(1.8-.8*k)),S.yg]}if(t<S.lift)return [S.x,S.yg]}
  if(t>=S.land&&t<S.go){const p=tip(t);return [p[0],p[1]-R-V.ball]}
  let a=ARCS[0];for(const k of ARCS)if(k.t<=t)a=k;const u=min(t-a.t,a.d);
  return a.roll?[a.x+a.vx*a.d*(1-(1-u/a.d)**3)/3,a.y]:[a.x+a.vx*u-(a.curl||0)*(u/a.d)*(1-u/a.d)**2,a.y+a.vy*u+a.g*u*u/2]}
// How far the tip is from its place, in degrees: up is more. It gives as the ball lands, throws it, follows it up a little,
// drops to take a run and comes back up through the same spot just as the ball does.
function swing(t){
  const w=V.swing,v0=w*TAU/V.beat;if(t<S.land)return 0;
  if(t<S.go){const d=S.go-S.land;return hermite(0,-V.give*TAU/d*.75,0,v0,d,(t-S.land)/d)}
  const tt=S.touch,hit=440;if(drops&&V.heel){ // it follows the ball up, draws right back, and comes through it
    const a=tt[S.n-1],D=S.slip-a,m=a+WIND*D;if(t>=S.slip)return spring(HEEL,hit,FOLLOW,t-S.slip,1.35,.62);if(t>=m)return hermite(BACK,0,HEEL,hit,S.slip-m,(t-m)/(S.slip-m));if(t>=a)return hermite(0,v0,BACK,0,m-a,(t-a)/(m-a))}
  for(let i=0;i<S.n;i++)if(t<tt[i+1]){const p=(t-tt[i])/(tt[i+1]-tt[i]),big=S.pass&&i==S.n-1?1+1.1*ease((p-.3)/.4):1;return w*big*sin(TAU*p)}
  const z=t-tt[S.n],v=v0*(S.pass?2.1:1);
  return S.pass?spring(0,v,0,z,1.5,.5)*(1-ease((z-.1)/.5)):spring(0,v,-V.droop,z,1.9,.45)}
const tip=t=>{const c=colours(t);return ringAt(yellow(t)+total(c)*SPAN)};
const bend=(c,d)=>{const k=d*DEG*.6/SPAN;return c.map((x,i)=>i==1||i==2?x+k/.5:x)}; // red and green are the leg
const opened=(from,s)=>{const D=V.open,v=.25*V.bounce/D,g=s<=0?0:s<D?hermite(0,0,1,v,D,s/D):1,x=mix(-SOFT,4+SOFT,g),over=s<D?0:(spring(1,v*4,1,s-D,2.6*V.settle,.42)-1)*fade(S.open+s);return from.map((k,i)=>mix(k,1,turn(x,3-i))+(i?0:over))};
function colours(t){
  if(kicks&&t<H)return kicking(t);
  if(drops&&t>=S.land){return opened(bend(CATCH,swing(t)*(1-ease((t-S.open)/.25))),t-S.open)}
  if(t<S.land){ // round it comes to wait low on the left, and up again under the ball
    const p=t/((S.at??S.land)*V.ready),q=CATCH.map((k,i)=>mix(1,k,ease((p-[.12,.06,0,.2][i])/.8)));return q}
  if(t<S.pass)return bend(CATCH,swing(t));
  if(t<S.home){const p=(t-S.pass)/V.over;return bend(CATCH,swing(t)).map((k,i)=>mix(k,S.back[i],ease((p-.22-.05*i)/.55)))}
  const z=t-S.home,x=mix(-SOFT,4+SOFT,1-(1-clamp(z/(4*V.shove)))**1.5),full=S.back.map((v,i)=>v*(i==3?1:1-.22*V.cushion));
  return opened(S.back.map((k,i)=>mix(k,full[i],turn(x,3-i))),t-S.open)}
function yellow(t){
  if(kicks&&t<H)return kickYellow(t);
  if(drops&&t>=S.land){return mix(YC+.4*swing(t)*DEG,Y0,ease((t-S.open)/(V.open*.8)))}
  if(V.above&&t<S.land)return mix(Y0,YC,ease(t/(S.land*V.ready)));
  const LOW=V.low*DEG-total(CATCH)*SPAN,RC=-V.recv*DEG;
  if(t<S.land){const down=mix(Y0,LOW,ease((t/(S.at*V.ready)-.05)/.95)),nudge=-5*DEG*sin(PI*clamp((t-S.at)/V.scoop));return mix(down+nudge,YC,ease((t-S.lift-.09)/(V.lifted*.6)))}
  if(t<S.pass)return YC+.4*swing(t)*DEG;
  if(t<S.home)return mix(YC+.4*swing(t)*DEG,RC,ease(((t-S.pass)/V.over-.2)/.65));
  const z=t-S.home,far=Y0+V.slide*.6*DEG;return mix(RC,far,1-(1-clamp(z/(4*V.shove+V.open*.55)))**2.2)+(Y0-far)*ease((z-4*V.shove-V.open*.35)/(V.open*.8))}
const round1=c=>clamp((1-c-.55)/.25); // squeezed this far, a colour is a ball
// How the balls take the push: each colour bulges as it is squeezed, thins out as it is let go, swings a little and is
// round again. It is worked out from how its length has just changed, so it follows whatever the sliders do; the landing of
// the ball adds a knock that runs from blue to yellow.
const G1T=.36,GN=12;
function force(t){const out=[0,0,0,0];if(!V.react)return out;let last=colours(max(0,t));
  for(let n=1;n<=GN;n++){const a=G1T*n/GN,was=colours(max(0,t-a)),m=a-G1T/GN/2,w=exp(-9*m)*cos(15*m);for(let i=0;i<4;i++)out[i]+=(was[i]-last[i])*w;last=was}
  const hit=z=>z<=0?0:.9*exp(-9*z)*sin(16*z);return out.map((f,i)=>{let k=0;for(const [h,much,right] of HITS){const j=right?3-i:i;k+=much*hit(t-h-.045*j)*(1-.18*j)}return max(-.14,min(.26,V.react*(.34*f+.34*k)))*fade(t)})}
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
function scene(t){const ln=dress(t),out={ln,L:[],ball:null},kick=kicks&&t<H;if(kicks&&t<R1||S.home&&t>=S.home)return out;
  const at=kick?flight:ballAt,d=.004,p=at(t),a=at(max(0,t-d)),b=at(t+d),vx=(b[0]-a[0])/(2*d),vy=(b[1]-a[1])/(2*d),y=ln[N];
  let size=V.ball,st=V.smear*min(.16,hypot(vx,vy)/4600),dir=atan2(vy,vx),low=0;if(abs(vy)<8)st=0; // it rolls round
  for(const h of [S.land,...S.touch.slice(0,S.slip?-1:undefined),...ARCS.filter(k=>S.slip&&k.t>S.slip+1e-6).map(k=>k.t)]){const z=t-h;if(abs(z)<.13&&!(kick&&z<-.05)){const k=exp(-((z/.05)**2));const much=h>S.slip+.01?-.13*exp(-1.6*(h-S.floor)):-.15;st=mix(st,much,k);if(k>.5)dir=PI/2;low=max(low,k*-much)}}
  p[1]+=size*low; // it stays on what it touches
  if(kick){const k=t-CUT,free=ease(k/.2),g=gone(hypot(p[0]-y[0],p[1]-y[1]),t,R1);size=mix(R,V.ball,free)*(k<0?.55*(g/.93)**2:mix(.55,1,ease(k/.2)));
    const e={x:p[0],y:p[1],l:size,s:size,lean:0,dir,st:max(-.2,st)*ease(k/.12)},end={x:y[0],y:y[1],r:R*(1+ln.fat[3])};
    if(k<0)out.L.push({a:end,b:e,m:.92*min(end.r,e.l)*(1-(g/.93)**1.7)});else{const w=1-ease(k/.15);if(w>0)out.L.push({a:end,b:e,m:0,w})}
    out.ball=e;out.up=1;return out}
  if(S.home){const k=S.home-t;if(k<.3){size=mix(size,R,ease(1-k/.2));out.up=out.near=1;st*=ease((hypot(p[0]-y[0],p[1]-y[1])-40)/45)}}
  out.ball={x:p[0],y:p[1],l:size,s:size,lean:0,dir,st};return out}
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
function parts(x,s,i,g,paint){const [c,a,b]=SEG[i],q=s.ln,e=s.ball;x.fillStyle=paint||c;
  const w=3-i,o=band(q,q.F((308-a)/256),q.F((308-b)/256),R+g,[i==3,i==0],q.c[w]);x.beginPath();o.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();
  if(!e||i!=(s.up?0:3))return; // it comes out of yellow, goes back into it, and is in front of the C in between
  x.fillStyle=paint||SEG[0][0];if(s.near)neck(x,q[N],R+g,e,e.s+g,g);for(const k of s.L)half(x,k,0,g);ball(x,e,g);for(const k of s.L)half(x,k,1,g)}

const VIEW=[-90,-75,420,390]; // x, y, width and height of the part of the drawing the canvas shows
function draw(canvas,spare,t,look,ink,ground,bare){const w=canvas.width,h=canvas.height,k=w/VIEW[2],x=canvas.getContext("2d"),s=scene(t),set=c=>c.setTransform(k,0,0,k,-VIEW[0]*k,-VIEW[1]*k);
  if(bare){s.ball=null;s.L=[]}x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  if(look!="color"){set(x);for(let i=0;i<4;i++){x.globalCompositeOperation="source-over";parts(x,s,i,3.6,ink);x.globalCompositeOperation="destination-out";parts(x,s,i,-3.6,"#000")}x.globalCompositeOperation="source-over"}
  else{if(spare.width!=w||spare.height!=h){spare.width=w;spare.height=h}const y=spare.getContext("2d");
    for(let i=0;i<4;i++){y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,w,h);set(y);parts(y,s,i,0);x.globalAlpha=.92;x.globalCompositeOperation="multiply";x.drawImage(spare,0,0)}x.globalAlpha=1;x.globalCompositeOperation="source-over";set(x)}
  if(ground){x.strokeStyle=ink;x.lineWidth=7.2;x.lineCap="round";x.beginPath();x.moveTo(-90,GROUND);x.lineTo(360,GROUND);x.stroke()}
}
build();
return {V,VIEW,draw,scene,hurry,grounded,ballAt,get end(){return END},get marks(){return S},get rest(){return REST},R};
}
const still=matchMedia("(prefers-reduced-motion: reduce)");
class CraJuggle extends HTMLElement{
  static observedAttributes=["look","ground"];
  #canvas=document.createElement("canvas");#spare=document.createElement("canvas");#m;#t=0;#last=0;#frame=0;#sizes;#values={};
  constructor(){super();const root=this.attachShadow({mode:"open"}),css=document.createElement("style");css.textContent=":host{display:block;line-height:0}canvas{display:block;width:100%;height:auto;aspect-ratio:420/390}";
    this.#canvas.setAttribute("aria-hidden","true");root.append(css,this.#canvas)}
  connectedCallback(){this.#m??=make(this.getAttribute("mode")||"drop",this.#values);this.#sizes=new ResizeObserver(()=>this.#show());this.#sizes.observe(this.#canvas)}
  disconnectedCallback(){this.pause();this.#sizes.disconnect()}
  attributeChangedCallback(){this.#show()}
  get model(){return this.#m} get long(){return this.#m.end} get playing(){return !!this.#frame}
  /** The values of `DEFAULTS` to use instead. */
  get values(){return this.#values} set values(v){this.#values={...v};if(this.#m){this.#m=make(this.getAttribute("mode")||"drop",this.#values);this.#t=Math.min(this.#t,this.long);this.#show()}}
  get time(){return this.#t} set time(t){this.#t=Math.max(0,Math.min(this.long,t));this.#show()}
  rate=1;
  /** Without its ball: it is somewhere else on the page. */
  #bare=false;get bare(){return this.#bare} set bare(v){if(v!=this.#bare){this.#bare=v;this.#show()}}
  play(from){if(from!==undefined)this.#t=from;if(this.#frame)return;if(still.matches&&!this.hasAttribute("force")){this.time=this.long;this.dispatchEvent(new Event("finish"));return}if(this.#t>=this.long)this.#t=0;this.#last=0;this.#frame=requestAnimationFrame(this.#tick)}
  pause(){cancelAnimationFrame(this.#frame);this.#frame=0}
  #tick=now=>{this.#t+=this.#last?Math.min(.05,(now-this.#last)/1000)*this.#m.V.speed*this.rate:0;this.#last=now;const over=this.#t>=this.long;if(over)this.#t=this.long;this.#show();this.dispatchEvent(new Event("step"));
    if(over){this.#frame=0;this.dispatchEvent(new Event("finish"))}else this.#frame=requestAnimationFrame(this.#tick)};
  #show(){if(!this.#m)return;const c=this.#canvas,w=Math.round(c.clientWidth*Math.min(3,devicePixelRatio||1));if(!w)return;const v=this.#m.VIEW,h=Math.round(w*v[3]/v[2]);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
    this.#m.draw(c,this.#spare,this.#t,this.getAttribute("look")||"outline",getComputedStyle(this).color,this.hasAttribute("ground"),this.#bare)}
}
CraJuggle.DEFAULTS=DEFAULTS;CraJuggle.make=make;
if(!customElements.get("cra-juggle"))customElements.define("cra-juggle",CraJuggle);
})();
