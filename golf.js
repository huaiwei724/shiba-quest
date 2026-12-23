"use strict";
// Positions are metres across (x) and along (s) the course. WebGL uses -s as Z.
const Golf=(()=>{
 const {T,PI,tau,sin,cos,clamp,add,makeGroup,rnd}=ShibaWorld;
 const courses=[
  {name:"楓葉小徑",bank:.029,heights:[[-20,-.5],[0,0],[17,.95],[40,-.46],[57,.95],[92,.03]],par:4,length:80,bend:3,wind:0,tip:"瞄準粉紅旗，按住往前滑，放開揮桿。",
   sand:[[-6,24,4,5],[6,49,4.4,6],[-5,73,2.6,3]],water:[]},
  {name:"銀杏湖畔",bank:-.043,heights:[[-20,.1],[0,0],[15,1.25],[37,-.31],[55,-.31],[81,1.47],[98,-.13],[128,.87]],par:5,length:116,bend:-5.2,wind:-1.2,tip:"讓球飛過湖面，落在對岸的草地。",
   sand:[[-7,27,3.5,5],[5,73,5,5],[-5,109,3.7,4]],water:[[-1,46,14,7.8]]},
  {name:"風車山丘",bank:.055,heights:[[-20,-.5],[0,0],[19,1.74],[51,-.93],[81,-.93],[92,.12],[113,.12],[129,1.47],[158,-.37]],par:6,length:146,bend:7.2,wind:1.6,tip:"留意左側的湖，往右斜滑可以繞過水塘。",
   sand:[[5,27,4,6],[9,77,3.8,6],[-3.6,99,4,7],[5,139,3,5]],water:[[-4.3,66,10.6,13.5],[11,103,4.8,8.1]]}
 ];
 const lane=(c,s)=>c.bend*sin(PI*clamp(s/c.length,0,1))*(1+.23*sin(.12*s));
 const width=(c,s)=>8.34+1.38*cos(.174*s)+.82*sin(.289*s);
 function lie(c,x,s){
  if(Math.abs(x)>18||s<-6||s>c.length+10)return "out";
  const here=([a,b,w,h])=>((x-a)/w)**2+((s-b)/h)**2<=1;
  if(c.water.some(here))return "water";
  if(c.sand.some(here))return "sand";
  if(Math.hypot(x,s-c.length)<=6.57)return "green";
  return Math.abs(x-lane(c,s))>width(c,s)?"rough":"fair"
 }
 // The mesh, forecast, live ball, and slope arrows all share this height field.
 function groundY(c,x,s){
  const h=c.heights;
  let j=1;
  while(j<h.length-1&&h[j][0]<s)j++;
  const [a,y]=h[j-1],[b,z]=h[j],u=clamp((s-a)/(b-a),0,1);
  let cross=c.bank;
  for(const [,m,,radius] of c.water)cross*=clamp((Math.abs(s-m)-radius-1)/11,0,1);
  return y+(z-y)*u+cross*x
 }
 function slopeAt(c,x,s){
  return {x:groundY(c,x+.5,s)-groundY(c,x-.5,s),s:groundY(c,x,s+.5)-groundY(c,x,s-.5)}
 }
 const begin=(i=0,scores=[])=>({index:i,c:courses[i],x:0,s:0,n:0,bias:0,choice:null,scores:[...scores]});
 const left=r=>Math.hypot(r.x,r.c.length-r.s);
 const heading=r=>Math.atan2(-r.x,r.c.length-r.s);
 function clubs(r){
  const surface=lie(r.c,r.x,r.s),penalty=surface==="sand"?.44:surface==="rough"?.75:1;
  return [
   {name:"開球木桿",range:36*penalty,loft:.158},
   {name:"鐵桿",range:28*penalty,loft:.193},
   {name:"挖起桿",range:23*(surface==="sand"?.76:1),loft:.24},
   {name:"沙坑桿",range:19,loft:.278},
   {name:"推桿",range:Math.min(12,Math.max(2.2,left(r)*1.48)),loft:0}
  ]
 }
 function club(r){
  if(r.choice!=null)return clubs(r)[r.choice];
  const d=left(r),ground=lie(r.c,r.x,r.s);
  if(ground==="sand")return {name:"沙坑桿",range:Math.min(19,Math.max(6,d*1.4)),loft:.246};
  if(d<=8.6)return {name:"推桿",range:Math.max(2.2,Math.min(11,d*1.48)),loft:0};
  if(d<=21)return {name:"挖起桿",range:Math.min(25,d*1.44),loft:.229};
  return ground==="rough"?{name:"鐵桿",range:27,loft:.171}:{name:"開球木桿",range:36,loft:.158}
 }
 const swipeLength=(w,h)=>Math.min(218,Math.max(95,h*.256),w*.51);
 function gesture(dx,dy,span){
  const angle=clamp(Math.atan2(dx,Math.max(1,dy))*.755,-1.18,1.18);
  return {valid:dy>=Math.max(8,span*.048),angle,power:clamp(Math.hypot(dx,Math.max(0,dy))/span,0,1)}
 }
 // The dotted guide and the stroke use one sampled ball path, independent of frame rate.
 const rate=90;
 function shot(r,offset,power){
  const {c}=r,k=club(r),a=heading(r)+offset,d=k.range*clamp(power,0,1),ux=sin(a),us=cos(a);
  const loft=k.loft>0,air=loft?.77*d:0,peak=k.loft*d,time=Math.sqrt(8*peak/12.6);
  const wind=loft?c.wind*(time/2)**2:0;
  const path=[{x:r.x,s:r.s,h:0}];
  let outcome="fair",carry=time,ended=false;
  const point=(u,h,drift,canCup=false,roll=null)=>{
   const x=roll?roll.x:r.x+ux*u+us*drift,s=roll?roll.s:r.s+us*u-ux*drift,ground=lie(c,x,s);
   const gap=Math.hypot(x,s-c.length);
   if(h<.09&&(canCup?gap<.474:h>0&&gap<.19)){
    path.push({x:0,s:c.length,h:0});outcome="cup";ended=true;return
   }
   path.push({x,s,h});
   if(h<=.0001){
    outcome=ground;
    if(ground==="water"||ground==="out")ended=true
   }
  };
  let u=0,landing=path[0],impact=0;
  if(loft){
   const n=Math.max(1,Math.round(time*rate));
   carry=n/rate;
   for(let j=1;j<=n&&!ended;j++){
    const t=j/n;u=air*t;
    const y0=groundY(c,r.x,r.s),y1=groundY(c,r.x+ux*air+us*wind,r.s+us*air-ux*wind);
    const below=groundY(c,r.x+ux*u+us*wind*t*t,r.s+us*u-ux*wind*t*t);
    point(u,j===n?0:Math.max(.001,4*peak*t*(1-t)+mix(y0,y1,t)-below),wind*t*t)
   }
   landing=path.at(-1);impact=path.length-1;
   if(!ended&&outcome!=="sand"){
    const bounce=Math.ceil(.183*n);
    for(let j=1;j<=bounce&&!ended;j++){
     const t=j/bounce;u=air+d*.067*t;point(u,.143*peak*t*(1-t),wind)
    }
   }
  }
  // Integrate downhill acceleration in both axes, including the sideways break of a putt.
  const decel=loft?5.9:4.2;
  let speed=Math.sqrt(2*decel*(d-u))*(outcome==="sand"?.27:1);
  let vx=ux*speed,vs=us*speed;
  while(!ended&&speed>.012){
   const q=path.at(-1),slope=slopeAt(c,q.x,q.s);
   const drag=decel*(outcome==="sand"?5.8:outcome==="rough"?2.24:1);
   const gx=vx-9.81*slope.x/rate,gs=vs-9.81*slope.s/rate;
   const v=Math.hypot(gx,gs);
   speed=Math.max(0,v-drag/rate);
   const nx=gx*speed/(v||1),ns=gs*speed/(v||1);
   point(0,0,0,speed<=4.28,{x:q.x+(vx+nx)*.5/rate,s:q.s+(vs+ns)*.5/rate});
   vx=nx;vs=ns
  }
  const end=path.at(-1),penalty=outcome==="water"||outcome==="out";
  const slope=slopeAt(c,landing.x,landing.s),grade=100*(slope.x*ux+slope.s*us),side=100*(slope.x*us-slope.s*ux);
  return {path,end,landing,impact,grade,side,roll:Math.hypot(end.x-landing.x,end.s-landing.s),seconds:(path.length-1)/rate,carry,penalty,outcome,power,offset,dist:Math.hypot(end.x-r.x,end.s-r.s)}
 }
 function warning(r,shotNow){
  const warning=shotNow.outcome==="out"?"預計出界":"預計落水";
  const dx=shotNow.end.x,ds=shotNow.end.s;
  const near=r.c.water.find(([x,s,w,h])=>((x-dx)/w)**2+((s-ds)/h)**2<1.03);
  const prefer=(near?dx-near[0]:-dx)>0?1:-1;
  for(const shift of [.163,.315,.478]){
   for(const sign of [prefer,-prefer]){
    const a=shotNow.offset+shift*sign;
    if(Math.abs(a)>1.18)continue;
    const test=shot(r,a,shotNow.power);
    if(!test.penalty&&test.outcome!=="sand")return warning+(sign<0?"，往左瞄一點":"，往右瞄一點")
   }
  }
  if(shotNow.power<.96&&!shot(r,shotNow.offset,1).penalty)return warning+"，試著滑遠一點";
  return warning+"，縮短距離或換方向"
 }
 function sample(shot,t){
  const f=clamp(t*rate,0,shot.path.length-1),i=Math.floor(f),a=shot.path[i],b=shot.path[i+1]||a,k=f-i;
  return {x:a.x+(b.x-a.x)*k,s:a.s+(b.s-a.s)*k,h:a.h+(b.h-a.h)*k}
 }
 const strokeCount=(r,shot)=>r.n+(shot.penalty?2:1);
 function finish(r,shot){
  r.n=strokeCount(r,shot);r.bias=0;r.choice=null;
  if(!shot.penalty){r.x=shot.end.x;r.s=shot.end.s}
  if(shot.outcome==="cup")r.scores.push(r.n)
 }
 const total=r=>r.scores.reduce((a,b)=>a+b,0);
 function result(r,shot){
  const n=shot?strokeCount(r,shot):r.n;
  if(n===1)return "一桿進洞！";
  return ({"-3":"雙鷹！","-2":"老鷹！","-1":"小鳥！",0:"標準桿！",1:"柏忌"})[n-r.c.par]||"漂亮進洞！"
 }
 const mix=(a,b,u)=>a+(b-a)*u;

 function foliage(b,x,z,k,color){
  b.disc(x+.32*k,.023,z,.557*k,.413*k,0x60944b,9);
  b.cyl(x,1.43*k,z,.147*k,.065*k,2.874*k,0x86442b,7);
  for(const j of [-1,1])b.cyl(x+j*.264*k,1.453*k,z,.091*k,.052*k,1.06*k,0xa6522d,6,0,-j*.668);
  for(const [u,v,w,r] of [[0,2.788,0,.984],[-.617,2.223,0,.725],[.574,2.316,0,.754],[.035,2.189,.507,.737]]){
   b.ell(x+u*k,v*k,z+w*k,r*k,1.18*r*k,.931*r*k,color,0,0,0,7)
  }
 }
 function landscape(scene,c,i){
  const rand=rnd(711+i),L=c.length;
  const leaves=[0xe34323,0xfe7720,0xef422d,0xffbc28,0xff9c21,0xfec735,0xf25721];
  add(scene,b=>{
   // Slice large patches along the same one-metre rows as the fairway so they hug the slopes.
   const disc=b.disc.bind(b);
   b.disc=(x,y,z,rx,rz,color,n)=>{
    if(rz<1)return disc(x,y,z,rx,rz,color,n);
    const rim=u=>rx*Math.sqrt(Math.max(0,1-((u-z)/rz)**2));
    let a=z-rz;
    while(a<z+rz){
     const q=Math.min(Math.floor(a)+1,z+rz);
     b.face([[x-rim(a),y,a],[x+rim(a),y,a],[x+rim(q),y,q],[x-rim(q),y,q]],color);
     a=q
    }
   };
   b.face([[-185,-8,161],[185,-8,161],[185,-8,-L-155],[-185,-8,-L-155]],0x78ad49);
   for(let s=-24;s<L+24;s++)b.face([[-26,-.04,-s],[26,-.04,-s],[26,-.04,-s-1],[-26,-.04,-s-1]],0x83bd47);
   for(let s=-7;s<L+10;s++){
    const pt=(u,v,y)=>[lane(c,u)+v*width(c,u),y,-u];
    for(const [widthScale,h,tint] of [[1.104,.002,0x70b342],[1,.007,Math.floor((s+1)/3)%2?0xaedc5a:0x9ed451]]){
     b.face([pt(s,-widthScale,h),pt(s+1,-widthScale,h),pt(s+1,widthScale,h),pt(s,widthScale,h)],tint)
    }
   }
   for(const side of [-1,1]){
    b.disc(side*3.89,.052,.212,.412,.31,0x79a535);
    b.ell(side*3.89,.285,.212,.298,.29,.292,0xf33660);
    b.ell(side*3.89,.369,.471,.131,.096,.037,0xfff9d8,0,0,0,8);
    for(let j=-1;j<=1;j++)b.ell(side*3.89+.092*j,.5-.029*Math.abs(j),.402,.039,.049,.034,0xfff9ed,0,0,0,7)
   }
   for(let j=0;j<960;j++){
    const s=rand()*(L+11)-4,x=(rand()-.5)*39;
    if(lie(c,x,s)==="rough"){
     const k=rand()*.158+.057,a=rand()*tau;
     b.face([[x,.015,-s],[x+k,.037,-s+k*.5],[x+1.5*k,.027,-s-k*cos(a)],[x+.42*k,.019,-s-k*.62]],leaves[j%7]);
     if(j%4===0)b.cyl(x+.16,.125,-s,.075,.003,.321,0x529332,4,0,.24)
    }else if(j%2)b.disc(x,.009,-s,.029+rand()*.091,.037,0xb7e669,5)
   }
   for(const [x,s,w,h] of c.sand){
    b.disc(x,.014,-s,w*1.074,h*1.044,0x719837,48);
    b.disc(x,.016,-s,w,h,0xd29448,48);
    b.disc(x-.02,.018,-s+.065,w*.94,h*.969,0xffdf9c,48);
    for(let j=0;j<48;j++){
     const a=rand()*tau,r=Math.sqrt(rand())*.866;
     b.disc(x+w*r*cos(a),.021,-s+h*r*sin(a),.049+rand()*.191,.044,0xeab673,6)
    }
   }
   for(const [x,s,w,h] of c.water){
    b.disc(x,.017,-s,w+.501,h+.449,0x579761,64);
    b.disc(x,.019,-s,w+.24,h+.242,0xffe49c,64);
    b.disc(x,.021,-s,w,h,0x83f7df,64);
    b.disc(x,.024,-s,w*.949,h*.94,0x44c8da,64);
    b.disc(x,.026,-s,w*.867,h*.861,0x33b6d0,64);
    for(let j=0;j<54;j++){
     const a=rand()*tau,r=Math.sqrt(rand())*.91;
     b.disc(x+w*r*cos(a),.028,-s+h*r*sin(a),.145+rand()*.604,.034+rand()*.049,j%2?0xe7ffed:0x76edeb,7)
    }
    for(let j=0;j<16;j++){
     const a=j*tau/16,u=x+(w+.19)*cos(a),z=-s+(h+.23)*sin(a);
     b.ell(u,.067,z,.31,.157,.277,j%2?0x999488:0xe8d6a4,0,0,0,7);
     if(j%3===1)for(let k=-1;k<=1;k++)b.cyl(u+k*.113,.207,z,.071,0,.523+rand()*.362,0x74a447,4,0,-.34*k)
    }
   }
   b.disc(0,.028,-L,7.11,7.11,0x64a944,64);
   b.disc(0,.031,-L,6.638,6.638,0xbce860,64);
   b.disc(0,.033,-L,5.947,5.947,0xa7de59,64);
   b.disc(0,.035,-L,.462,.462,0xfff5d8,42);
   b.disc(0,.037,-L,.396,.396,0x312637,42);
   for(const side of [-1,1]){
    for(let j=0;j<30;j++){
     const s=-10+j*(L+21)/29,x=side*(19.66+rand()*6.37),k=1.72+rand()*1.83;
     foliage(b,x,-s,k,leaves[(rand()*leaves.length)|0]);
     if(j%3===0)b.ell(side*(38+rand()*11),1,-s,11.16+rand()*8,6+rand()*5,21,[0xf8b549,0xe5662b,0xc77633][j%8%3],0,0,0,8);
     if(j%2===0)b.ell(x,.307,-s,2.51,1.432,2.177,0x619836,0,0,0,7)
    }
    for(let j=0;j<12;j++)foliage(b,(j-5.5)*4.452,-(side===1?L+15+rand()*7:-16-rand()*6),1.35+rand()*1.33,leaves[j%7]);
    // Low rail marks the edges of play.
    for(let j=-4;j<L+10;j+=3){
     const x=side*18.74;
     b.block(x,.554,-j,.215,1.112,.198,0xa76a3c);b.block(x,1.105,-j,.238,.191,.253,0xfff1cb);
     for(const v of [.417,.871])b.block(x,v,-j-1.5,.111,.14,3.009,0xe7ae74)
    }
    for(let j=0;j<13;j++){
     const u=(j-6)*10.96;
     b.ell(u,0,side>0?-L-47:43,13.4+rand()*13,11+rand()*8,18.68,j%2?0xaa9ba0:0xc48482,0,0,0,10)
    }
    for(let j=0;j<9;j++){
     const a=j*PI/9+.127,x=side*63*sin(a),z=-(L/2+(L*.52+39)*cos(a)),y=12.5+rand()*19;
     for(let k=-1;k<=1;k++)b.ell(x+3.512*k,y-Math.abs(k)*1.147,z,3.307+rand()*1.5,1.87+rand()*1.44,3.149,0xfff5dd,0,0,0,8)
    }
   }
   for(let k=0;k<b.v.length;k+=3){
    const x=b.v[k],s=-b.v[k+2];
    if(Math.abs(x)<=32)b.v[k+1]+=groundY(c,x,s)
   }
  });
  const mills=[[-12.13,L+8.4,3.29],[-20.49,L*.615,3.36],[20.4,L*.247,3.953]];
  const [x,s,k]=mills[i],angles=[.33,.874,-.646],yaw=angles[i];
  const floating=Array.from({length:36},(_,j)=>{
   const color=[0xff8b21,0xffca34,0xf85435,0xfa6b2c][j%4];
   const tile=add(scene,b=>{
    const verts=[[0,.168],[-.034,.083],[-.123,.114],[-.079,.015],[-.172,-.031],[0,-.09],[.134,-.044],[.061,.009],[.109,.099],[.037,.066]];
    for(let k=0;k<verts.length;k++)b.face([[0,0,.037],[...verts[k],0],[...verts[(k+1)%verts.length],0]],color,k%2?.78:1)
   });
   return {tile,x:(j%2?1:-1)*(4+rand()*12.3),s:rand()*L,f:rand(),v:.126+rand()*.134}
  });
  const base=makeGroup(scene,x,groundY(c,x,s),-s);
  base.rotation.y=yaw;base.scale.setScalar(k);
  add(base,Island.windmill);const blades=add(base,Island.sails,0,2,1.139);
  const flag=makeGroup(scene,0,.032+groundY(c,0,L),-L);
  add(flag,b=>{
   for(let j=0;j<6;j++)b.cyl(0,.32+j*.638,0,.048,.048,.647,j%2?0xf85b6d:0xfff7da,9);
   b.ell(0,3.96,0,.107,.124,.107,0xffd458)
  });
  const pennant=add(flag,b=>{
   b.face([[.035,3.821,0],[2.04,3.286,0],[.035,2.698,0]],0xed3363);
   b.face([[.035,3.817,-.002],[.279,3.755,-.002],[.279,2.769,-.002],[.035,2.698,-.002]],0xff80a2);
   b.ell(.731,3.169,.012,.163,.122,.02,0xffffff,0,0,0,8);
   for(let j=-1;j<=1;j++)b.ell(.73+.157*j,3.367-.048*Math.abs(j),.016,.061,.08,.023,0xfff9ed,0,0,0,7)
  });
  return (t,yaw,d)=>{
   for(const p of floating){
    const u=(p.f+t*p.v)%1,a=u*tau;
    p.tile.position.set(p.x+1.283*sin(a)+c.wind*u,5.918*(1-u)+.108,-p.s+.84*cos(a*2));
    p.tile.rotation.set(a,p.s+t*1.724,a+t*.753);p.tile.scale.setScalar(Math.min(1,7*sin(u*PI)))
   }
   blades.rotation.z=.623-t*.441;
   flag.rotation.y=-yaw;pennant.rotation.y=.225*sin(t*2.248);
   flag.scale.setScalar(clamp(.647+d/57,.647,1.91))
  }
 }
 function golfer(scene){
  const root=makeGroup(scene),body=makeGroup(root,-1.652,0,0),chest=makeGroup(body,0,.738,0);
  const head=makeGroup(chest,.061,.965,.066),fur=0xff9234,cream=0xfff6dc;
  add(body,b=>{
   b.disc(.092,.047,.045,.626,.56,0x69913b);
   for(const j of [-1,1]){
    b.ell(-.031,.413,j*.254,.216,.359,.197,fur);
    b.ell(.056,.199,j*.271,.288,.152,.227,cream);
    b.ell(.079,.499,j*.259,.224,.128,.213,0x237683);
    b.ell(.101,.346,j*.278,.197,.05,.169,0xf26678)
   }
   b.ring(-.529,.798,-.13,.302,.146,fur,0,-.219,5.706);
   b.ell(-.275,.63,-.083,.159,.136,.131,cream)
  });
  add(chest,b=>{
   b.ell(0,.243,0,.462,.57,.467,0x17798c);
   b.ell(0,.084,0,.473,.191,.475,0x18486c);
   b.ell(0,.124,0,.491,.076,.493,0xfff6dd);
   b.ell(0,.628,0,.509,.171,.513,0xe52855);
   b.block(-.491,.701,.28,.702,.069,.227,0xf53d62,0,.186,-.098);
   for(let j=0;j<2;j++)b.ell(.43,.298+j*.18,.083,.035,.046,.045,0xffdd59)
  });
  add(head,b=>{
   ShibaWorld.shibaFace(b);
   b.ell(0,.272,.068,.53,.089,.467,0xe43a68);
   b.ell(0,.256,.447,.465,.041,.314,0xf85378,.094);
   b.ell(0,.263,.455,.458,.026,.301,0xffb3bf,.091)
  });
  head.scale.setScalar(1.381);
  const arms=[-1,1].map(j=>{
   const arm=add(root,b=>{
    b.cyl(0,0,0,.135,.115,1,fur,9);
    b.cyl(0,-.292,0,.176,.183,.436,0x19869a,9);
    b.cyl(0,-.083,0,.181,.181,.065,0xfee7cd,9)
   });
   const hand=add(root,b=>b.ell(0,0,0,.163,.177,.164,cream));
   return {j,arm,hand,start:new T.Vector3(-1.48,1.199,j*.319)}
  });
  const pivot=makeGroup(root,-1.369,1.267,.036);
  const stick=makeGroup(pivot);
  const shaft=new T.Vector3(.935,-.858,.257);
  const grip=new T.Vector3(.487,-.372,.089);
  add(stick,b=>{
   b.cyl(0,.669,0,.038,.037,1.338,0xdbebef,9);
   b.cyl(0,.193,0,.059,.059,.467,0x542b42,9);
   b.cyl(0,.434,0,.061,.061,.077,0xff5174,8);
   b.ell(0,1.337,0,.183,.157,.122,0x415265,0,0,0,9);
   b.ell(0,1.348,-.066,.164,.132,.098,0x8ea7ae,0,0,0,9)
  });
  stick.position.copy(grip).multiplyScalar(.436);
  const up=new T.Vector3(0,1,0),axis=new T.Vector3(.713,.701,0).normalize();
  stick.quaternion.setFromUnitVectors(up,shaft.clone().normalize());
  const a=new T.Vector3();
  function pose(swing,t){
   pivot.quaternion.setFromAxisAngle(axis,swing);
   chest.rotation.y=.284*swing;
   head.rotation.set(.17+sin(t*2)*.021,.935+.13*swing,-.133-.049*sin(t*2));
   for(const {j,arm,hand,start} of arms){
    const end=hand.position.copy(grip).multiplyScalar(1+j*.199).applyQuaternion(pivot.quaternion).add(pivot.position);
    a.subVectors(end,start);arm.scale.y=a.length();
    arm.quaternion.setFromUnitVectors(up,a.normalize());arm.position.lerpVectors(start,end,.5)
   }
  }
  return {root,pose}
 }
 function create(r,w,h){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.17,228);
  scene.fog=new T.Fog(0xffdfbb,42,167);
  const animate=landscape(scene,r.c,r.index),pup=golfer(scene);
  const ball=add(scene,b=>{
   b.ell(0,0,0,.191,.191,.191,0xffffff,0,0,0,16);
   for(let i=0;i<3;i++)b.ell((i-1)*.042,.094-Math.abs(i-1)*.012,.162,.016,.018,.021,0xed5376,0,0,0,6);
   b.ell(0,.038,.183,.043,.032,.017,0xed5376,0,0,0,8)
  });
  const shadow=add(scene,b=>b.disc(0,0,0,.215,.167,0x4e813e));
  const target=add(scene,b=>{
   for(const [rad,thick,c] of [[.586,.099,0xffffff],[.469,.094,0xf12c65]])b.ring(0,0,0,rad,thick,c,PI/2)
  });
  const landing=add(scene,b=>{
   b.ring(0,0,0,.58,.101,0xffb91c,PI/2);b.ring(0,0,0,.714,.051,0xfffcd5,PI/2)
  });
  const dots=Array.from({length:40},()=>add(scene,b=>b.ell(0,0,0,1,1,1,0xfffef2,0,0,0,6)));
  const blue=add(scene,b=>b.ell(0,0,0,1,1,1,0x1095ff,0,0,0,8));
  blue.visible=false;
  const white=dots[0].geometry;
  const trail=Array.from({length:13},(_,i)=>add(scene,b=>b.ell(0,0,0,1,1,1,i%2?0xffadc2:0xfff1d8,0,0,0,6)));
  const splash=Array.from({length:24},(_,i)=>add(scene,b=>b.block(0,0,0,.091,.18,.079,[0xef4274,0xffce38,0xffffff,0xff822c][i%4])));
  const pole=new T.Vector3();
  function resize(w,h){
   cam.aspect=w/h;cam.fov=cam.aspect<.85?57:49;cam.updateProjectionMatrix()
  }
  resize(w,h);
  // The camera stays on the line from the ball to the cup while the player aims.
  // During the flight it follows the ball. It only turns back to the pin after landing.
  function sync(r,t,opts={}){
   const {preview=null,flight=null,age=0,swing=0,settled=0,burst=-1,still=false}=opts;
   const ballAt=flight?sample(flight,age):{x:r.x,s:r.s,h:0};
   const d=left(r),yaw=heading(r),following=flight&&!still;
   const angle=opts.yaw??yaw,x=ballAt.x,s=ballAt.s,y=ballAt.h;
   const dogAngle=yaw+(preview?.offset??flight?.offset??0);
   const floor=groundY(r.c,x,s);
   pup.root.position.set(r.x,.041+groundY(r.c,r.x,r.s),-r.s);pup.root.rotation.y=-dogAngle;
   pup.root.visible=settled<.014&&(!flight||age<.316||still);
   pup.pose(swing,t);
   const inCup=flight?.outcome==="cup"&&age>=flight.seconds;
   ball.visible=shadow.visible=(!inCup&&(!flight?.penalty||age<flight.seconds));
   ball.position.set(x,floor+.236+y,-s);ball.rotation.x=flight?-age*15:0;
   shadow.position.set(x+.017,floor+.048,-s);shadow.scale.setScalar(1+Math.min(y*.144,.719));
   const putt=clamp((13-d)/9,0,1);
   const fov=Math.tan(cam.fov*PI/360);
   const distance=Math.max(mix(8.54,7.6,putt),5.9/(2*fov*cam.aspect));
   const pitch=.19+.467*putt,down=pitch+Math.atan(.444*fov);
   const extra=following?clamp(age/.61,0,1)*(1-settled)*clamp(flight.dist/15,.14,1):0;
   const focusX=following?x:r.x,focusS=following?s:r.s;
   const back=distance*cos(down)+extra*1.5;
   cam.position.set(focusX-back*sin(angle),groundY(r.c,focusX,focusS)+distance*sin(down)+.216+(following?y*.583:0)+extra*1.741,-focusS+back*cos(angle));
   cam.rotation.order="YXZ";cam.rotation.set(-pitch-extra*.112,-angle,0);
   cam.updateMatrixWorld();
   const gap=Math.hypot(x,r.c.length-s);
   animate(t,angle,gap);
   pole.set(0,groundY(r.c,0,r.c.length)+4.19*clamp(.647+gap/57,.647,1.91),-r.c.length).project(cam);
   target.visible=!!preview;
   landing.visible=!!preview?.impact;
   if(landing.visible){
    const q=preview.landing;
    landing.position.set(q.x,groundY(r.c,q.x,q.s)+.134,-q.s);
    landing.scale.setScalar(clamp(preview.dist*.058,.35,1.18))
   }
   if(preview){
    target.position.set(preview.end.x,groundY(r.c,preview.end.x,preview.end.s)+.127,-preview.end.s);
    target.scale.setScalar(clamp(preview.dist*.091,.466,1.39)*(1+.067*sin(6*t)));
    target.material.color.setHex(preview.penalty?0xff7744:0xffffff)
   }
   let count=preview?Math.min(40,Math.max(6,Math.ceil(preview.dist*2))):0;
   dots.forEach((dot,j)=>{
    dot.visible=j<count;
    if(!dot.visible)return;
    const p=preview.path[Math.floor((preview.path.length-1)*(j+1)/(count+1))];
    const rolling=Math.floor((preview.path.length-1)*(j+1)/(count+1))>=preview.impact;
    dot.geometry=rolling?blue.geometry:white;
    dot.position.set(p.x,groundY(r.c,p.x,p.s)+p.h+.181,-p.s);
    dot.scale.setScalar(clamp(Math.hypot(p.x-r.x,p.s-r.s)*.0084+.045,.047,.213))
   });
   trail.forEach((dot,j)=>{
    dot.visible=!!flight&&age>(j+1)*.026&&age<flight.seconds+.04;
    if(dot.visible){
     const p=sample(flight,age-(j+1)*.026);
     dot.position.set(p.x,groundY(r.c,p.x,p.s)+p.h+.228,-p.s);dot.scale.setScalar(.109*(1-j/13))
    }
   });
   splash.forEach((piece,j)=>{
    piece.visible=burst>=0&&burst<1;
    if(!piece.visible)return;
    const a=j*tau/24+2.466*j,k=j%4*.33+1;
    piece.position.set(x+burst*k*cos(a),floor+.11+burst*k*7.271-9.61*burst**2,-s+burst*k*sin(a));
    piece.rotation.set(t*8+j,burst*j*3,j+burst*8);
    piece.material.color.setHex(flight?.penalty?0x75cde1:0xffffff)
   });
  }
  sync(r,0);
  return {scene,cam,sync,resize,pole}
 }
 return {begin,left,heading,lie,lane,width,club,clubs,groundY,slopeAt,swipeLength,gesture,shot,warning,sample,finish,total,result,courses,create}
})();

function golf(field,life){
 const {clamp}=ShibaWorld;
 field.innerHTML=`<section class="golfGame" aria-label="楓葉高爾夫">
  <canvas id="links" aria-label="往上滑後放開來揮桿，斜滑調整方向。也可用方向鍵和空白鍵。" tabindex="0"></canvas>
  <div class="gScore"><strong id="gNumber"></strong><div><h2 id="gName"></h2><span id="gStrokes"></span></div></div>
  <button id="gPause" class="round" aria-label="暫停與選單">${svg(24,24,'<path d="M8 5V19M16 5V19" fill="none" stroke-width="4"/>')}</button>
  <div id="gWind"></div><div id="gMap" aria-hidden="true"></div>
  <div id="gForecast" hidden><div id="gSlope"></div><svg viewBox="0 0 116 97" aria-hidden="true">
   <path stroke="#ffffff44" stroke-width="1" d="M15 10H101M15 35H101M15 60H101M15 85H101M33 8V88M58 8V88M83 8V88"/>
   <path id="gRoll" stroke="#68e5ff" fill="none" stroke-width="3.5" stroke-linecap="round"/>
   <circle id="gLandDot" cx="58" cy="84" r="5" stroke="white" stroke-width="2" fill="#ffbd13"/>
   <circle id="gStopDot" r="5" stroke="white" stroke-width="2" fill="#ef275d"/>
   </svg><span id="gRunout"></span></div>
  <div id="gPin"></div>
  <div id="gCall" role="status" hidden></div>
  <div class="gBottom">
   <div class="gClub"><button id="gClub" aria-label="選擇球桿"></button>
    <div class="gNudges"><button data-nudge="-1" aria-label="左調半度">−</button><output id="gAngle">0°</output><button data-nudge="1" aria-label="右調半度">＋</button></div>
    <b id="gReadout"></b></div>
   <div class="gTrack"><span id="gFill"></span><i id="gMark"></i></div>
   <div id="gHint"></div>
  </div>
  <div id="gCard" hidden></div>
 </section>`;
 const canvas=$("#links"),panel=$(".golfGame"),surf=ShibaWorld.surface(canvas,535000);
 const strokes=$("#gStrokes"),pin=$("#gPin"),hint=$("#gHint"),call=$("#gCall"),card=$("#gCard"),menu=$("#gPause");
 const club=$("#gClub"),reading=$("#gReadout"),fill=$("#gFill"),mark=$("#gMark");
 const put=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 let r=Golf.begin(),model,mode="aim",width=0,height=0,span=0,tm=0,prev=0,raf,age=0;
 let drag=null,chosen=null,flight=null,infoUntil=0,contact=false,lastYaw=0,wasAiming=false;
 let dot,end,trace;
 const metres=d=>d<10?d.toFixed(1):Math.round(d).toString();
 const view=(x,s)=>[24+x,12+r.c.length-s];
 function size(){
  const rect=canvas.getBoundingClientRect();
  width=rect.width||window.innerWidth||400;height=rect.height||window.innerHeight||700;
  span=Golf.swipeLength(width,height);surf.resize(width,height);model?.resize(width,height)
 }
 function map(){
  const {c}=r,L=c.length;
  const sides=j=>Array.from({length:32},(_,k)=>{
   const s=(j===1?k:31-k)*L/31;
   return view(Golf.lane(c,s)+j*Golf.width(c,s),s).join(",")
  });
  const traps=(list,color)=>list.map(([x,s,rx,ry])=>`<ellipse cx="${24+x}" cy="${L+12-s}" rx="${rx}" ry="${ry}" fill="${color}"/>`).join("");
  $("#gMap").innerHTML=`<svg viewBox="0 0 48 ${L+24}">
    <rect x="0" y="0" width="48" height="${L+24}" rx="14" fill="#548146"/>
    <polygon points="${sides(1).concat(sides(-1)).join(" ")}" fill="#a8d951"/>
    ${traps(c.sand,"#ffda87")}${traps(c.water,"#57dae8")}
    <circle cx="24" cy="12" r="7.5" fill="#d7f887"/>
    <path d="M24 13V2l7 3-7 2" fill="#ea2863" stroke="#b1254a" stroke-width="1.1"/>
    <circle cx="24" cy="12" r="1.4" fill="#3c3524"/>
    <path id="gTrace" stroke="white" stroke-width="1.4" stroke-dasharray="2 1.6" fill="none"/>
    <path id="gTraceRoll" stroke="#0faafa" stroke-width="1.9" fill="none"/>
    <circle id="gLand" r="2.1" fill="#ffbf0d" stroke="#fff" stroke-width="1"/>
    <circle id="gEnd" r="3.1" fill="#f73973" stroke="#fff" stroke-width="1.2"/>
    <circle id="gDot" r="3.1" fill="white" stroke="#9d2b42" stroke-width="1.1"/>
   </svg>`;
  dot=$("#gDot");end=$("#gEnd");trace=$("#gTrace")
 }
 function place(el,pt){
  const [x,y]=view(pt.x,pt.s);el.setAttribute("cx",x);el.setAttribute("cy",y)
 }
 function forecast(plan){
  const card=$("#gForecast");card.hidden=!plan;
  $("#gLand").style.display=plan?.impact?"":"none";
  const roll=$("#gTraceRoll");roll.setAttribute("d","");
  if(!plan)return;
  place($("#gLand"),plan.landing);
  const pts=plan.path.slice(plan.impact).filter((_,i)=>i%5===0).concat(plan.end);
  roll.setAttribute("d","M"+pts.map(p=>view(p.x,p.s).join(",")).join("L"));
  // Rotate to the player's view and magnify the break on a local top-down diagram.
  const a=Golf.heading(r),sn=Math.sin(a),cs=Math.cos(a);
  const pts2=pts.map(p=>{
   const x=p.x-plan.landing.x,y=p.s-plan.landing.s;
   return [x*cs-y*sn,x*sn+y*cs]
  });
  const zoom=1/Math.max(.006,...pts2.map(([x,y])=>Math.max(Math.abs(x)/45,y/73)));
  const line=pts2.map(([x,y])=>[58+x*zoom,84-y*zoom]);
  $("#gRoll").setAttribute("d","M"+line.map(p=>p.join(",")).join("L"));
  const [x,y]=line.at(-1);
  $("#gStopDot").setAttribute("cx",x);$("#gStopDot").setAttribute("cy",y);
  $("#gSlope").textContent=(Math.abs(plan.grade)<.5?"平地":(plan.grade>0?"上坡 ":"下坡 ")+Math.round(Math.abs(plan.grade))+"%")+(Math.abs(plan.side)<.5?"":plan.side>0?" ↙":" ↘");
  $("#gRunout").textContent=plan.penalty?(plan.outcome==="water"?"落水":"出界"):"滾 "+plan.roll.toFixed(1)+" m"
 }
 function drawAim(){
  const k=Golf.club(r),d=Golf.left(r),p=chosen?.power||0;
  club.textContent=k.name;
  club.setAttribute("aria-label",k.name+"，點按換桿");
  $("#gAngle").textContent=((chosen?.offset??r.bias)*180/Math.PI).toFixed(1)+"°";
  forecast(chosen);
  reading.textContent=chosen?`${chosen.dist.toFixed(1)} m · ${Math.round(p*100)}%`:`約 ${metres(k.range)} m`;
  fill.style.width=(p*100)+"%";mark.hidden=d>k.range;mark.style.left=100*clamp(d/k.range,0,1)+"%";
  panel.classList.toggle("aiming",!!chosen);
  panel.classList.toggle("hazard",!!chosen?.penalty);
  end.style.display=chosen?"":"none";
  if(chosen){
   const pts=chosen.path.slice(0,chosen.impact).filter((_,j)=>j%11===0).concat(chosen.landing);
   trace.setAttribute("d","M"+pts.map(p=>view(p.x,p.s).join(",")).join("L"));
   place(end,chosen.end);
   hint.textContent=chosen.penalty?Golf.warning(r,chosen):chosen.outcome==="sand"?"前方有沙坑，試試別的落點":k.loft?"黃圈落地 · 藍線滾動 · 粉圈停止":"藍線滾動 · 粉圈停止";
   if(!drag&&!chosen.penalty)hint.textContent="往上滑揮桿 · 或按空白鍵"
  }else{
   trace.setAttribute("d","");
   const lie=Golf.lie(r.c,r.x,r.s);
   hint.textContent=k.loft===0?"輕輕往上滑，把球推進洞口":lie==="sand"?"沙坑救球！往上滑把球打出去":lie==="rough"?"長草區 · 往上滑回到球道":r.n===0?r.c.tip:"往上滑，放開揮桿 · 斜滑調整方向"
  }
 }
 function clearInput(){
  drag=null;chosen=null;
  if(mode==="aim"&&model)drawAim()
 }
 function updateScore(){
  strokes.textContent=`標準 ${r.c.par} 桿 · 已打 ${r.n} 桿`;
  const w=r.c.wind,putting=!Golf.club(r).loft;
  $("#gWind").textContent=putting?"果嶺 · 輕推":w?`側風 ${w>0?"→":"←"} ${Math.abs(w)} m/s`:"無風";
  place(dot,r)
 }
 function newHole(i,scores){
  r=Golf.begin(i,scores);age=0;mode="aim";card.hidden=true;menu.disabled=false;
  panel.dataset.course=i;panel.dataset.state=mode;drag=chosen=flight=null;call.hidden=true;infoUntil=0;
  if(model)model.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  model=Golf.create(r,width,height);
  $("#gNumber").innerHTML=`${i+1}<small> / 3</small>`;
  $("#gName").textContent=r.c.name;map();updateScore();drawAim();
  lastYaw=Golf.heading(r);prev=0
 }
 function say(msg,duration=1.4){call.textContent=msg;call.hidden=false;infoUntil=tm+duration}
 function pause(){
  if(popup.open||mode==="card")return;
  clearInput();
  const total=Golf.total(r)+r.n;
  showBox(`<h2 id="modal-title">楓葉高爾夫</h2>
   <p>第 ${r.index+1} 洞　${r.c.name}<br>這一洞 ${r.n} 桿，累計 ${total} 桿${progress.golfBest?"<br>三洞最佳 "+progress.golfBest+" 桿":""}</p>
   <button data-close class="cta">繼續打球</button>
   <div class="back"><button class="textbutton" id="gRetry">重打這一洞</button><button class="textbutton" data-go="2">三洞重來</button></div>
   <div class="back"><button class="textbutton" data-go="-2">回小島</button><button class="textbutton" id="assist">略過本關</button></div>`,"golf");
  $("#gRetry").onclick=()=>{popup.close();newHole(r.index,r.scores)};
  $("#assist").onclick=askAssist
 }
 function scorecard(){
  mode="card";panel.dataset.state=mode;menu.disabled=true;
  const total=Golf.total(r);
  if(r.index===2){
   const prevBest=progress.golfBest;
   progress.golfBest=Math.min(prevBest||Infinity,total);
   const medal=total<=15?"★★★":total<=19?"★★":"★";
   win(false,`${medal}　三洞共 ${total} 桿<br>${r.scores.map((n,i)=>`第 ${i+1} 洞 ${n} 桿`).join(" · ")}${prevBest&&total<prevBest?"<br>刷新個人紀錄！":""}`);
   return
  }
  const next=Golf.courses[r.index+1];
  card.innerHTML=`<div class="scoreSheet"><span>${r.c.name}　${r.n} 桿</span>
   <h2>${Golf.result(r)}</h2>
   <div class="gRow">${Golf.courses.map((c,i)=>`<span>第 ${i+1} 洞<b>${r.scores[i]||"–"}</b></span>`).join("")}</div>
   <p>目前共 ${total} 桿 · 下一洞 ${next.length} m</p>
   <button id="gNext" class="cta">前往${next.name}</button>
   <button class="textbutton" data-go="-2">回小島</button></div>`;
  card.hidden=false;
  $("#gNext").onclick=()=>{tone(834);newHole(r.index+1,r.scores)};
  $("#gNext").focus({preventScroll:true})
 }
 club.onclick=()=>{
  if(!canAim()||drag)return;
  const bag=Golf.clubs(r),selected=r.choice;
  const recommended=Golf.club({...r,choice:null});
  showBox(`<h2 id="modal-title">選擇球桿</h2>
   <div class="gBag">${[recommended,...bag].map((k,i)=>`<button data-club="${i-1}" aria-pressed="${(selected??-1)===i-1}">${!i?"自動 · ":""}${k.name}<b>${metres(k.range)} m</b></button>`).join("")}</div>
   <button class="textbutton" data-close>取消</button>`,"clubs");
  for(const b of popup.querySelectorAll("[data-club]"))b.onclick=()=>{
   const value=+b.dataset.club;
   r.choice=value<0?null:value;popup.close();
   chosen=Golf.shot(r,r.bias,Math.min(1,Golf.left(r)/Golf.club(r).range));updateScore();drawAim()
  }
 };
 for(const button of panel.querySelectorAll("[data-nudge]"))button.onclick=()=>{
  if(!canAim()||drag)return;
  r.bias=clamp(r.bias+Number(button.dataset.nudge)*Math.PI/360,-1.18,1.18);
  chosen=Golf.shot(r,r.bias,chosen?.power??Math.min(1,Golf.left(r)/Golf.club(r).range));
  drawAim()
 };
 function aim(dx,dy){
  const input=Golf.gesture(dx,dy,span);
  chosen=input.valid?Golf.shot(r,clamp(input.angle+r.bias,-1.18,1.18),input.power):null;drawAim()
 }
 function swing(){
  if(!chosen||mode!=="aim"||popup.open||!life.active)return;
  mode="swing";panel.dataset.state=mode;flight=chosen;chosen=null;drag=null;
  contact=false;age=0;call.hidden=true;infoUntil=0;
  trace.setAttribute("d","");end.style.display="none";forecast(null);
  hint.textContent="揮桿！";tone(332,.13)
 }
 function canAim(){return life.active&&mode==="aim"&&!popup.open&&!document.hidden}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||!canAim()||drag||e.button>0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
  chosen=null;call.hidden=true;drawAim()
 };
 canvas.onpointermove=e=>{
  if(drag?.id===e.pointerId&&canAim())aim(e.clientX-drag.x,drag.y-e.clientY)
 };
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!canAim()){clearInput();return}
  aim(e.clientX-drag.x,drag.y-e.clientY);
  drag=null;if(chosen)swing();else drawAim()
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)clearInput()};
 function listen(o,k,fn){o.addEventListener(k,fn,{signal:life.signal})}
 menu.onclick=pause;
 listen(window,"keydown",e=>{
  if(popup.open||mode==="card"||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==="KeyP"||e.code==="Escape"){
   if(!e.repeat){if(chosen||drag)clearInput();else pause()}
   return
  }
  if(!canAim()||drag)return;
  if(e.code==="Space"&&e.target.tagName!=="BUTTON"){
   e.preventDefault();if(e.repeat)return;
   if(!chosen){chosen=Golf.shot(r,r.bias,.67);drawAim()}swing();return
  }
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code))return;
  e.preventDefault();let power=chosen?.power??.52,angle=chosen?.offset??r.bias;
  if(e.code==="ArrowUp")power+=.025;else if(e.code==="ArrowDown")power-=.025;
  else angle+=(e.code==="ArrowRight"?1:-1)*Math.PI/360;
  chosen=Golf.shot(r,clamp(angle,-1.18,1.18),clamp(power,.025,1));
  drawAim()
 });
 listen(document,"visibilitychange",()=>{if(document.hidden)clearInput();prev=0});
 listen(window,"blur",clearInput);
 function completeStroke(){
  lastYaw=Golf.heading(r);
  Golf.finish(r,flight);const result=flight.outcome;
  if(result==="cup"){scorecard();return}
  mode="settle";panel.dataset.state=mode;age=0;flight=null;
  updateScore();drawAim();
  if(result==="water")say("落水 ＋1 桿 · 回原位",1.7);
  else if(result==="out")say("出界 ＋1 桿 · 回原位",1.7);
  else if(result==="sand")say("進沙坑了！");
  else if(Golf.left(r)<8.6)say("換推桿囉！",.88)
 }
 function frame(stamp){
  if(!life.active)return;
  raf=requestAnimationFrame(frame);
  if(popup.open||document.hidden||mode==="card"){prev=stamp;return}
  if(mode==="aim"&&stamp-prev<(drag||chosen?14:surf.gpu?28:97))return;
  const dt=prev?Math.min(.115,(stamp-prev)/1000):0;prev=stamp;tm+=dt;age+=dt;
  if(infoUntil<=tm)call.hidden=true;
  const opts={still:reduced};
  let at=r;
  if(mode==="aim"){
   opts.preview=chosen;opts.swing=chosen?-chosen.power*(Golf.club(r).loft?1.718:.516):0;
   if(chosen&&!wasAiming)call.hidden=true;
   wasAiming=!!chosen
  }else if(mode==="swing"){
   const speed=Golf.club(r).loft?1.83:.49;
   opts.preview=flight;
   opts.swing=-speed*flight.power*(age<.119?1:clamp(1-((age-.119)/.166)**2,0,1));
   if(age>=.285){
    mode="fly";panel.dataset.state=mode;age=0;
    chord([1092,628],.043);strokes.textContent=`標準 ${r.c.par} 桿 · 第 ${r.n+1} 桿`;
    hint.textContent=Golf.club(r).loft?"飛行中":"推桿"
   }
  }else if(mode==="fly"){
   const dtEnd=age-flight.seconds;
   at=Golf.sample(flight,age);place(dot,at);
   if(age>=flight.carry)put(hint,"滾動中 · "+Math.hypot(at.x-flight.landing.x,at.s-flight.landing.s).toFixed(1)+" m");
   opts.flight=flight;opts.age=age;opts.swing=(.4+flight.power)*Math.min(age/.19,1);
   if(dtEnd>=0){
    if(!contact){
     contact=true;
     if(flight.outcome==="cup"){chord([660,831,988,1320],.107);say(Golf.result(r,flight),1.16)}
     else if(flight.penalty)tone(156,.281);
     else tone(415,.126)
    }
    if(flight.outcome==="cup"||flight.penalty)opts.burst=dtEnd;
    opts.settled=clamp(dtEnd/.49,0,1);
    if(dtEnd>(flight.outcome==="cup"?1.22:flight.penalty?.78:.49)){completeStroke();return}
   }
  }else if(mode==="settle"){
   const alpha=reduced?1:clamp(age/.49,0,1),delta=Golf.heading(r)-lastYaw;
   opts.yaw=lastYaw+Math.atan2(Math.sin(delta),Math.cos(delta))*alpha*alpha*(3-2*alpha);
   if(alpha===1){mode="aim";panel.dataset.state=mode;wasAiming=false}
  }
  const d=Math.hypot(at.x,r.c.length-at.s);
  put(pin,metres(d)+" m");model.sync(r,reduced?0:tm,opts);
  pin.hidden=mode==="fly"||mode==="settle";
  pin.style.top=Math.max(height<480?52:84,(1-model.pole.y)*height*.5-8)+"px";
  surf.render(model.scene,model.cam)
 }
 size();newHole(0,[]);
 const obs=new ResizeObserver(()=>{clearInput();size()});obs.observe(canvas);
 life.cleanup=()=>{cancelAnimationFrame(raf);obs.disconnect();surf.dispose(model.scene)};
 raf=requestAnimationFrame(frame)
}
