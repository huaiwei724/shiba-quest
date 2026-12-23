"use strict";
const Coast=(()=>{
 const {T,PI,tau,sin,cos,clamp,makeGroup,add,shiba,palm,umbrella,lighthouse,boat,rnd}=ShibaWorld;
 const LAP=960,LAPS=2,END=LAP*LAPS;
 const districts=["椰林海灘","螢光森林","夏祭碼頭"];
 const district=m=>Math.floor((((m%LAP)+LAP)%LAP)/(LAP/3));
 const path=m=>13*sin(m*tau/LAP*4)+6*sin(m*tau/LAP*7)+5*cos(m*tau/LAP*2);
 const hill=m=>.43*sin(m*tau/LAP*5)-.34*sin(m*tau/LAP*9);
 const slope=m=>(path(m+.5)-path(m-.5));
 function start(){
  const roll=rnd(127),things=[];
  for(let i=0;i<LAPS;i++){
   for(let m=19;m<LAP-9;m+=i===0?20:16){
    const x=m===19?0:7.82*(roll()-.5),n=things.length,type=(m===19?"heart":n%7===4?"ball":roll()<.5+.07*i?"crab":"heart");
    things.push({m:m+i*LAP,x,type});
    if(type==="crab"&&roll()<.38+.32*i){
     const gap=2.8+roll()*1.0;
     const other=x>0?-3.96+roll()*(x-gap+3.96):3.96-roll()*(3.96-x-gap);
     things.push({m:m+i*LAP,x:other,type:i>0&&roll()<.42?"crab":"heart"})
    }
   }
  }
  return {m:0,x:0,vx:0,aim:0,steer:0,t:0,bounce:0,leap:0,speed:12.7,slow:0,fling:0,chain:0,turbo:0,boost:0,ball:null,cool:0,ammo:3,phase:0,hearts:0,things,lap:1,
   dogs:[{x:-2.9,m:3.5},{x:2.9,m:5.1},{x:.54,m:8.8}].map((r,i)=>({...r,chase:0,phase:i*1.9,bearing:0,speed:13+i*.12})),active:false}
 }
 function toss(r){
  if(!r.ammo||r.cool>0)return false;
  const side=r.x>0?-1:1;
  r.ball={x:r.x,m:r.m+1,time:0,side};r.ammo--;r.cool=4.0;
  for(const dog of r.dogs)if(dog.m<END&&Math.abs(dog.m-r.m)<36)dog.chase=2.1;
  return true
 }
 function jump(r){
  if(r.leap>0)return false;
  r.leap=.84;
  if(r.slow>0){r.slow=0;r.fling=.56;r.boost=1.6}
  return true
 }
 function rank(r){return 1+r.dogs.filter(d=>d.m>r.m).length}
 function step(r,dt,announce=()=>{}){
  const back=r.m; r.t+=dt;
  for(const name of ["cool","slow","boost","leap","turbo","fling"])r[name]=Math.max(0,r[name]-dt);
  r.bounce=r.leap>0?1.73*sin(PI*r.leap/.84):0;
  const accel=r.slow?8.8:r.turbo?18.96:r.boost?15.68:12.86;
  r.speed+=(accel-r.speed)*Math.min(1,dt*6);
  ShibaWorld.steer(r,dt);
  r.m+=r.speed*dt;r.phase+=dt*r.speed*1.46;
  if(r.ball){r.ball.time+=dt;if(r.ball.time>2.38)r.ball=null}
  // Stay in shot for a lap and a half. After that, chasing fades out
  // smoothly and the final sprint runs entirely at each dog's own pace.
  const fade=clamp((r.m-1.5*LAP)/(.418*LAP),0,1);
  const racing=1-fade**3;
  for(const [i,d] of r.dogs.entries()){
   const gap=d.m-r.m,was=d.x;
   const cruise=11.62+i*.19+.42*sin(r.t*1.43+i*5)+.31*sin(r.t*.6+i);
   const slot=5.7+4.9*sin(r.t*.51+i*tau/3)+1.28*sin(r.t*1.18+i);
   const target=clamp(r.speed+clamp((slot-gap)*.98,-5.2,7.9),9.1,25.5);
   let goal=cruise+(target-cruise)*racing;
   let lateral=3.27*sin(r.t*.5+i*2.17)+.57*cos(r.t*1.8+i);
   if(d.chase>0&&r.ball){
    d.chase-=dt;goal=d.chase>1.5?14:6.2;
    lateral=r.ball.side*(4.28-i*.92);
   }else if(Math.abs(gap)<2.7&&Math.abs(lateral-r.x)<1.3)lateral=clamp(r.x+(d.x<=r.x?-1:1)*1.7,-4.5,4.5);
   d.x+=(lateral-d.x)*Math.min(1,dt*(d.chase>0?3.5:1.45));
   d.bearing=clamp((d.x-was)/dt*.09,-1.19,1.19);
   d.speed+=(goal-d.speed)*Math.min(1,dt*5);d.m+=d.speed*dt;d.phase+=d.speed*dt*1.51
  }
  const newLap=Math.min(LAPS,Math.floor(r.m/LAP)+1);
  if(newLap!==r.lap){r.lap=newLap;r.ammo=Math.min(5,r.ammo+2);announce("最後一圈！網球補給","lap")}
  for(const a of r.things){
   if(a.m>r.m+1.12)break;
   if(a.hit||a.m<back-1.08||Math.abs(a.x-r.x)>1.18)continue;
   if(a.type==="crab"&&r.bounce>.53){
    if(r.m>=a.m&&!a.jumped){a.jumped=true;announce("飛越螃蟹！","cleared")}
    continue
   }
   a.hit=true;
   if(a.type==="heart"){
    r.boost=2.85;r.hearts++;r.chain++;
    if(r.chain===3){
     r.chain=0;r.turbo=4.5;r.ammo=Math.min(5,r.ammo+1);
     announce("三心衝刺！網球 +1","turbo")
    }else announce("愛心加速！","heart")
   }
   if(a.type==="crab"){r.slow=2.6;r.fling=0;r.boost=r.chain=r.turbo=0;announce("被夾住了！↑ 跳躍","crab")}
   if(a.type==="ball"){r.ammo=Math.min(5,r.ammo+1);announce("撿到網球！","ball")}
  }
 }
 function road(b,origin){
  const rand=rnd(origin+340);
  for(let m=origin;m<origin+48;m+=2){
   const at=(q=0,y=0,d=0)=>[path(m+d)+q,hill(m+d)+y,-(m+d)];
   function band(lo,hi,c,y=0,y1=y){b.face([at(lo,y),at(hi,y),at(hi,y1,2),at(lo,y1,2)],c)}
   const area=district(m);
   if(area===0)band(-5.2,5.2,m%4?0xffd492:0xffd696);
   else if(area===1){
    band(-5.2,5.2,m%4?0xc6cf6d:0xcdd675);
    for(const d of [-3,0,3])band(d-.66,d+.66,m%4?0xe9d28d:0xe8d58f,.008)
   }else{
    band(-5.2,5.2,m%4?0xe2a564:0xf1b576);
    for(const d of [0,.667,1.334])b.face([at(-5.2,.012,d),at(5.2,.012,d),at(5.2,.012,d+.032),at(-5.2,.012,d+.032)],0x9e5e44)
   }
   for(const s of [-1,1]){
    band(5.2*s,5.67*s,m%4?0xfff7dd:0xf35c68,.009);
    if(area===1){
     band(5.67*s,12*s,0x72b552,.01,.16);
     band(12*s,37*s,0x439859,.16,2.3)
    }else if(area===2){
     band(5.67*s,8.04*s,0xb87854);
     band(8.04*s,8.3*s,0x7f4436,0,-1.63);
     if(m%4===0){
      const [x,y,z]=at(6.28*s);
      b.cyl(x,y+.49,z,.174,.174,1.44,0x8a493c,8);
      b.cyl(x,y+1.23,z,.176,.176,.085,0xffdda1,8);
      for(const ht of [.51,.88])b.face([at(6.28*s,ht),at(6.28*s,ht+.107),at(6.28*s,ht+.107,4),at(6.28*s,ht,4)],0xffeecb)
     }
    }else{
     band(5.67*s,10.6*s,0xffeaad);
     band(10.6*s,11*s,0xfffbdf);
     band(11*s,14*s,0x62e5d9,-.05)
    }
    if(m%8===0){
     const [x,y,z]=at(5.88*s);
     b.cyl(x,y+.27,z,.093,.096,.57,0xe56d48,6);
     b.cyl(x,y+.48,z,.099,.1,.13,0xfffaf2,6)
    }
   }
   for(let i=0;area!==2&&i<6;i++){
    const x=(rand()-.5)*13,offset=rand()*2,y=hill(m+offset)+.018,z=-m-offset;
    b.disc(path(m+offset)+x,y,z,.035+rand()*.058,.035+rand()*.048,rand()<.5?0xebb477:0xffeabb,5)
   }
   if(m%LAP===0){
    for(let i=0;i<18;i++)for(let j=0;j<3;j++){
     const a=(i-9)*.57,z=j*.57;b.face([at(a,.028,z),at(a+.57,.028,z),at(a+.57,.028,z+.57),at(a,.028,z+.57)],(i+j)%2?0xfff7df:0x36304f)
    }
   }
  }
 }
 function grove(b,seed){
  const rand=rnd(228+seed);
  for(let j=0;j<3;j++){
   const x=j*2.82,y=j*.515,z=j%2?-2.75:0,h=4.4+2.6*rand();
   b.cyl(x,y+h*.36,z,.642,.288,h*.94,0x854332,8,0,.08);
   b.cyl(x-.55,y+h*.61,z,.244,.145,h*.47,0xa3543b,6,0,.63);
   for(let k=-1;k<=1;k++)b.ell(x+k*1.81,y+h-k*k*.74,z+.29*k,2.39,2.071,2.47,[0x39aa79,0x88da51,0x209068][(k+seed+j+1)%3],0,0,0,8);
   b.ell(x,y+.437,z,1.169,.726,1.552,0x4eb655,0,0,0,7)
  }
  for(let j=-1;j<=1;j++){
   const k=.313+rand()*.425,z=j*1.45,x=-1.06;
   b.cyl(x,.41*k,z,.155,.143,.723*k,0xffedba,7);
   b.ell(x,.78*k,z,.615*k,.364*k,.61*k,j?0xff6370:0xffac36,0,0,0,8);
   for(let q=0;q<4;q++)b.ell(x+k*.424*cos(q*1.57),k*1.011,z+k*.424*sin(q*1.57),.083,.083,.083,0xfffaf3,0,0,0,6)
  }
 }
 function stall(b,seed){
  const paint=[0xe93351,0x1788ad,0xfb6453,0xed9936][seed%4];
  b.block(0,-.22,0,4.59,.427,4.124,0xa8523f);
  b.block(0,.489,0,3.829,.988,2.8,paint);
  b.block(0,1,0,4.02,.125,3.06,0xffcb76);
  for(const s of [-1,1]){
   b.cyl(s*1.84,1.41,1.24,.094,.094,2.838,0x762d30,7);
   b.ell(s*1.48,2,1.14,.343,.457,.358,0xff5040);
   for(const j of [-1,1])b.cyl(s*1.48,2+j*.415,1.14,.168,.168,.089,0x331a38,8)
  }
  for(let j=-3;j<=3;j++){
   const tint=j%2?0xfff3d4:paint;
   b.block(j*.613,2.83,0,.62,.126,3.681,tint,.265);
   b.block(j*.613,2.277,1.76,.62,.281,.144,tint);
   b.ell(j*.444,1.25,.797,.216,.212,.219,[0xffc627,0x40e6c4,0xff6993][(j+3)%3])
  }
 }
 function gateway(b,big){
  const red=0xe62f54;
  for(const s of [-1,1]){
   b.cyl(s*5.45,2.55,0,.132,.13,5.1,big?red:0x923b36,8);
   b.ell(s*5.45,5.19,0,.237,.237,.237,0xffb622);
   if(big){b.block(s*5.45,1.37,0,.47,2.74,.42,0xfde8a2);b.block(s*5.45,1.91,0,.48,.44,.43,red)}
  }
  for(let i=0;i<20;i++){
   const x=i*.545-5.45,yl=5-.65*cos((x)*.28),yr=5-.65*cos((x+.545)*.28);
   b.face([[x,yl,0],[x+.545,yr,0],[x+.27,(yl+yr)/2-.72,0]],big?(i%2?red:0xfff8de):[0xff6195,0xffcf31,0xfff8ea,0x17b8be][i%4]);
   if(big)for(let j=0;j<2;j++)b.block(x+.27,5.29+j*.52,0,.555,.53,.16,(i+j)%2?0xfff8de:0x26374d)
  }
 }
 function heartModel(b){
  for(const s of [-1,1]){
   b.ell(.197*s,.10,0,.28,.315,.18,0xff3061,0,0,-s*.27);
   b.ell(.17*s,.187,.158,.066,.055,.033,0xffcdd1)
  }
  b.cyl(0,-.16,0,.034,.41,.6,0xff3865,8)
 }
 function ballModel(b){
  b.ell(0,0,0,.4,.4,.4,0xb8f235,0,0,0,13);
  for(const s of [-1,1])b.ring(s*.195,0,0,.353,.029,0xfffbcd,0,PI/2)
 }
 function crabModel(b){
  b.ell(0,.31,0,.54,.33,.428,0xfa4624);
  for(const s of [-1,1]){
   for(let i=-1;i<2;i++)b.cyl(s*.46,.134,i*.21,.044,.076,.45,0xbe3723,6,0,s*1.01);
   b.ell(s*.218,.58,.164,.146,.167,.14,0xfffbdf);b.ell(s*.221,.62,.285,.085,.081,.052,0x312746);
   b.ell(s*.607,.49,0,.217,.171,.185,0xf44221);
   for(const q of [-1,1])b.cyl(s*.620+q*.111,.649,0,.105,.026,.31,0xff481d,6,0,-q*.33)
  }
 }
 function create(w,h){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,w/h,.15,169);
  scene.fog=new T.Fog(0xfff5dd,45,128);
  const rand=rnd(35);
  const ribbons=Array.from({length:5},()=>add(scene,()=>{}));
  const prefab=[];
  for(let i=0;i<20;i++)prefab.push(add(scene,b=>road(b,i*48)));
  for(const mesh of prefab)scene.remove(mesh);
  const decor=Array.from({length:26},(_,i)=>add(scene,b=>{
   const s=i%2?1:-1;
   if(i%13===0)lighthouse(b,0,0,2.3);
   else if(i%4===0)umbrella(b,0,0,1.35,i%8===0?0x27b1cf:0xff4f69);
   else palm(b,0,0,1.52+rand()*.72);
   b.disc(0,.041,0,1.25,.845,0xe6b574)
  }));
  const groveLine=[];
  for(let i=0;i<26;i++){
   if(i<4)groveLine.push(add(scene,b=>grove(b,i)));
   else{const patch=groveLine[i%4].clone();scene.add(patch);groveLine.push(patch)}
  }
  const market=Array.from({length:10},(_,i)=>add(scene,b=>stall(b,i)));
  const glow=add(scene,b=>{
   for(let i=0;i<58;i++)b.ell((i%2?1:-1)*(5.9+rand()*3),.59+rand()*3.21,-rand()*39,.079,.078,.075,0xfffa7c,0,0,0,5)
  });
  const gates=Array.from({length:3},(_,i)=>add(scene,b=>gateway(b,i===0)));
  const boats=Array.from({length:5},(_,i)=>add(scene,b=>boat(b,0,0,0,2+(i%3),i%2?0xffca3b:0xef4c64)));
  const scenery=add(scene,b=>{
   for(let i=-126;i<36;i+=9)b.face([[-136,-1.74,i],[136,-1.74,i],[136,-1.74,i+9],[-136,-1.74,i+9]],0x27c4dc);
   for(let i=0;i<50;i++)b.disc((rand()-.5)*210,-1.69,-rand()*90,.78+rand()*1.51,.24,0x72e4e7,7);
   for(let j=0;j<22;j++){
    const x=rand()*240-120,z=-68-rand()*40,size=5+rand()*16;
    b.ell(x,-3,z,size,size*(.34+rand()*.59),size,0x58b693,0,0,0,8)
   }
   for(let i=0;i<14;i++){
    const x=rand()*200-100,y=9+rand()*17,z=-61-rand()*25;
    for(let j=-1;j<2;j++)b.ell(x+j*6,y-j*j*2,z,6,4+rand()*2,4,0xfffcf6,0,0,0,8)
   }
  });
  const things=Object.fromEntries([["crab",crabModel],["heart",heartModel],["ball",ballModel]].map(([kind,fn])=>[kind,Array.from({length:10},()=>add(scene,fn))]));
  const ball=add(scene,ballModel);
  const dogs=Array.from({length:4},(_,i)=>shiba(scene,i));
  // The pinching crab rides on the animated haunches, facing the chase camera.
  const hitch=makeGroup(dogs[0].torso);
  const pinch=add(hitch,crabModel);
  pinch.scale.setScalar(.66);pinch.rotation.y=PI;
  const marks=add(hitch,b=>{
   for(let i=-1;i<=1;i++)b.cyl(i*.145,.736-.043*i*i,0,.036,.022,.186,0xffcc19,6,0,-i*.433)
  });
  const chaseMarks=Array.from({length:3},()=>add(scene,b=>{b.cyl(0,.17,0,.045,.079,.32,0xffbd22,6);b.ell(0,-.102,0,.085,.09,.085,0xffb029,0,0,0,6)}));
  const spray=Array.from({length:22},(_,i)=>add(scene,b=>b.ell(0,0,0,.08,.065,.115,i%3?0xffefbc:0xffc696,0,0,0,6)));
  let width=w,height=h;
  function resize(w,h){width=w;height=h;cam.aspect=w/h;cam.updateProjectionMatrix()}
  function sync(s,time){
   const t=s.t,p=s.m,x=path(p)+s.x,y=hill(p),a=slope(p),u=clamp((1.45-width/height)*1.2,0,1);
   const running=s.active?1:0,boost=s.boost>.01||s.turbo>0;
   for(let j=0;j<5;j++){
    const ix=Math.floor(p/48)-1+j,seg=ribbons[j];seg.geometry=prefab[(ix%20+20)%20].geometry;seg.position.z=-Math.floor(ix/20)*LAP
   }
   const fov=(54+u*9)+(s.turbo?6.7:boost?4.5:0)-Math.min(1,s.slow*3)*7;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
   const turn=slope(p+4),arm=4.42+1.37*u,shake=running*(s.slow?.037:.012)*cos(s.phase*2);
   const cx=x-s.x*(.16-.11*u);
   cam.position.set(cx-a*arm,y+2.72+u*.73+shake,-p+arm);
   cam.lookAt(cx+turn*9,y+.19-u*.21,-p-9);
   cam.rotateZ(-s.vx*.004);
   scenery.position.set(0,0,-p);
   const area=district(p);
   glow.visible=area===1;
   if(glow.visible)glow.position.set(path(p+11)+.77*sin(t*1.65),hill(p)+.317*sin(t*3),-p);
   for(let i=0;i<decor.length;i++){
    const ix=Math.floor((p-12)/6)+i,d=ix*6;
    const o=decor[((ix%decor.length)+decor.length)%decor.length];
    const side=(ix&1)?1:-1,a=district(d),trees=groveLine[i];
    o.visible=a===0;trees.visible=a===1;
    if(o.visible)o.position.set(path(d)+side*(7.43+(ix%3)*.74),hill(d),-d);
    if(trees.visible){
     trees.position.set(path(d)+side*(11.2+.4*cos(d)),hill(d),-d);
     trees.scale.x=side
    }
   }
   for(let j=0;j<market.length;j++){
    const q=Math.floor((p-10)/12)+j,d=q*12,side=(q&1)?1:-1;
    const shop=market[j];shop.visible=district(d)===2;
    shop.position.set(path(d)+side*8.42,hill(d),-d);shop.rotation.y=-side*1.31-Math.atan(slope(d))
   }
   const gate=Math.floor((p+10)/120);
   gates[0].position.set(path(Math.ceil((p-8)/LAP)*LAP),0,-Math.ceil((p-8)/LAP)*LAP);
   for(let i=1;i<=2;i++){
    const d=(gate+i)*120;gates[i].visible=d%LAP!==0;gates[i].position.set(path(d),hill(d),-d)
   }
   for(let i=0;i<boats.length;i++){
    const q=Math.floor(p/23)+i,d=q*23;
    boats[i].visible=district(d)!==1;
    boats[i].position.set(path(d)+(q%2?-1:1)*(20+q%6*2),-1.51+.12*sin(t*3+i),-d);
    boats[i].rotation.z=.054*sin(t*2+i)
   }
   const used={crab:0,heart:0,ball:0};
   for(const it of s.things){
    if(it.m>p+96)break;
    if(it.m<p-5||it.hit)continue;
    const ob=things[it.type][used[it.type]++];if(!ob)continue;
    ob.visible=true;const crab=it.type==="crab";
    ob.position.set(path(it.m)+it.x,hill(it.m)+(crab?.02:.92+.17*sin(t*5+it.m)),-it.m);
    ob.rotation.y=-Math.atan(slope(it.m))+(crab?.21:.52)*sin(t*4+it.m);ob.rotation.z=crab?.09*sin(t*10):.14*sin(t*4);
    ob.scale.setScalar(crab?1.13:1.25)
   }
   for(const name in used)for(let j=used[name];j<things[name].length;j++)things[name][j].visible=false;
   ball.visible=!!s.ball;
   if(s.ball){
    const k=clamp(s.ball.time/1.13,0,1),m=s.ball.m+22*k+3*(s.ball.time-k);
    ball.position.set(path(m)+s.ball.x*(1-k)+s.ball.side*k*5.12,hill(m)+.48+1.15*(1-k)+2.42*sin(k*PI)+.33*Math.abs(sin(s.ball.time*8)),-m);
    ball.rotation.x=s.ball.time*9
   }
   for(let i=0;i<dogs.length;i++){
    const d=i?s.dogs[i-1]:s,angle=i?d.bearing:s.vx*.049;
    const model=dogs[i],z=d.m;
    model.root.position.set(path(z)+d.x,hill(z)+.037,-z);
    model.root.rotation.y=PI-Math.atan(slope(z))-angle;
    model.root.rotation.x=Math.atan(hill(z+.5)-hill(z-.5));
    model.pose(d.phase,running,angle*1.46,time,i?0:s.bounce);
    if(i){
     const mark=chaseMarks[i-1];mark.visible=d.chase>0;
     mark.position.set(path(z)+d.x,hill(z)+2.20+.136*sin(t*11),-z)
    }
   }
   hitch.visible=s.slow>0||s.fling>0;
   if(hitch.visible){
    const u=s.fling?1-s.fling/.56:0;
    hitch.position.set(-.237-.68*u+.038*sin(t*23),-.27+1.48*sin(PI*u),-.765-u*2.3);
    hitch.rotation.set(.28+u*PI*2,.26,-.24+sin(t*21)*.207);
    hitch.scale.setScalar(1-u*.88);marks.visible=!u
   }
   spray.forEach((o,i)=>{
    const a=(t*2.08+i*.27)%1,m=p-.41-a*2.29;
    o.visible=!!running&&s.bounce<.12;
    o.position.set(path(m)+s.x-s.vx*.13*a+(i%2?1:-1)*(.21+a*.53),hill(m)+.057+.16*sin(a*PI+i),-m);
    o.scale.setScalar((1-a)*(boost?1.45:1))
   })
  }
  return {scene,cam,sync,resize,release(){prefab.forEach(a=>{a.geometry.dispose();a.material.dispose()})}}
 }
 return {create,start,toss,jump,rank,step,LAP,LAPS,END,district,districts}
})();


function race(field,life){
 field.innerHTML=`<div class="seaRace" data-lap="1">
 <canvas id="seaCanvas" aria-label="紅圍巾柴犬與黑柴、白柴和柯基在海岸賽跑"></canvas>
 <div class="speedLines" hidden></div>
 <div class="raceHud">
  <div class="podium"><b id="place">第 4 名</b><span id="turboGauge" aria-label="集滿三顆愛心可衝刺">♡♡♡</span></div>
  <div class="raceBar"><div><span id="raceLap">第 1 / 2 圈</span><span id="raceTime">0:00</span></div><div class="metre"><i></i></div></div>
  <button class="round" id="raceHold" aria-label="暫停">${svg(24,24,'<path d="M8 5V19M16 5V19" fill="none" stroke-width="4"/>')}</button>
  <div id="raceArea"><span id="raceZone">椰林海灘</span><span id="coastMission"></span></div>
 </div>
 <div id="actionMsg" role="status"></div>
 <div class="raceKeys">
 <button data-turn="-1" aria-label="向左">左</button><button data-turn="1" aria-label="向右">右</button>
 <button id="jump">跳躍</button><button id="throw">${icon(1)}<span>丟球 × 3</span></button></div>
 <div class="startStrip"><h2>柴柴海灘賽</h2><p>對戰黑柴、白柴、柯基，跑完兩圈！<br>左右拖曳，上滑跳躍，丟球引開對手。<br>集滿三顆愛心就能衝刺！${progress.beachBest?"<br>個人最快 "+progress.beachBest.toFixed(1)+" 秒":""}</p>
 <button id="startRace" class="cta">開始比賽</button>
 <div class="links"><button class="textbutton" data-go="-2">回小島</button><button class="textbutton" id="raceRules">操作說明</button></div></div>
 </div>`;
 const cv=$("#seaCanvas"),surf=ShibaWorld.surface(cv),track=Coast.create(cv.clientWidth||400,cv.clientHeight||640),r=Coast.start();
 const cover=$(".startStrip"),keys=$(".raceKeys"),pause=$("#raceHold"),panel=$(".seaRace"),action=$("#actionMsg"),launch=$("#throw"),leap=$("#jump");
 const updateSize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(w&&h){surf.resize(w,h);track.resize(w,h)}};
 const obs=new ResizeObserver(updateSize);obs.observe(cv);updateSize();
 let mode="ready",prev=0,raf,until=0,now=0,elapsed=0,nextTick=4;
 let beachHearts=0;
 function announce(s,kind){
  const z=Coast.district(r.m);
  const earned=(z===0&&(kind==="heart"||kind==="turbo")&&++beachHearts>=5)||
    (z===1&&kind==="toss")||(z===2&&kind==="cleared");
  if(earned&&awardPrize(z))s="解鎖 "+challenges[z][2]+"！";
  action.textContent=s;until=r.t+(kind==="crab"?2.6:1.1);
  if(kind==="crab")tone(192,.24);else chord(kind==="lap"||kind==="turbo"?[523,659,784,1047]:[690,978],.08)
 }
 function controls(){
  panel.dataset.state=mode;cover.hidden=mode==="running"||mode==="count";
  pause.disabled=mode!=="running";keys.hidden=mode!=="running"
 }
 function hud(){
  const format=n=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
  $("#place").textContent=`第 ${Coast.rank(r)} 名`;
  $("#raceTime").textContent=format(r.t);
  const zone=Coast.district(r.m);
  if(String(zone)!==panel.dataset.zone){
   panel.dataset.zone=zone;$("#raceZone").textContent=Coast.districts[zone]
  }
  const mission=missionText(zone,zone===0?" ("+beachHearts+"/5)":"");
  if($("#coastMission").textContent!==mission)$("#coastMission").textContent=mission;
  $("#raceLap").textContent=`第 ${r.lap} / 2 圈`;panel.dataset.lap=r.lap;
  $(".metre i").style.width=Math.min(100,100*r.m/Coast.END)+"%";
  launch.disabled=r.cool>0||r.ammo===0;
  $("span",launch).textContent=r.cool>0?Math.ceil(r.cool)+" 秒":"丟球 × "+r.ammo;
  leap.disabled=r.leap>0;
  $(".speedLines").hidden=r.boost<=0&&r.turbo<=0;
  $("#turboGauge").textContent=r.turbo>0?"衝刺！":"♥".repeat(r.chain)+"♡".repeat(3-r.chain);
  leap.textContent=r.slow?"甩開":"跳躍";
  if(r.t>=until)action.textContent=""
 }
 const stopInput=ShibaWorld.steering(cv,r,keys.querySelectorAll("[data-turn]"),jump,()=>mode==="running"&&!popup.open,life.signal);
 function hold(){
  if(mode!=="running"&&mode!=="count")return;
  mode="paused";stopInput();r.active=false;action.textContent="";
  cover.innerHTML=`<h2>中場休息</h2><p>第 ${r.lap} 圈　已跑 ${Math.floor(r.m)} 公尺</p><button class="cta" id="resumeRace">繼續比賽</button>
  <div class="links"><button class="textbutton" data-go="-2">回小島</button><button class="textbutton" id="raceRules">說明</button><button class="textbutton" id="raceAssist">略過本關</button></div>`;
  $("#resumeRace").onclick=()=>{mode="running";prev=0;r.active=true;controls()};
  $("#raceRules").onclick=help;$("#raceAssist").onclick=askAssist;controls()
 }
 function frame(tm){
  if(!life.active)return;raf=requestAnimationFrame(frame);
  if((mode==="paused"||mode==="ready")&&tm-prev<(surf.gpu?42:105))return;
  if(popup.open||document.hidden){prev=tm;return}
  const dt=prev?Math.min(.24,(tm-prev)/1000):0;prev=tm;now+=dt;
  if(mode==="count"){
   elapsed-=dt;
   if(elapsed<=0){mode="running";controls();r.active=true;announce("出發！","lap")}
   else if(Math.ceil(elapsed)!==nextTick){nextTick=Math.ceil(elapsed);action.textContent=String(nextTick);tone(440,.14)}
  }else if(mode==="running"){
   const steps=Math.ceil(dt/.024);
   for(let j=0;j<steps;j++)Coast.step(r,dt/steps,announce);
   hud();
   if(r.m>=Coast.END){
    const record=progress.beachBest&&r.t<progress.beachBest;
    progress.beachBest=Math.min(r.t,progress.beachBest||Infinity);save();
    mode="done";controls();action.textContent=record?"個人新紀錄！":"衝線！";
    life.wait(()=>win(false,`第 ${Coast.rank(r)} 名 ・ ${$("#raceTime").textContent} ・ ${r.hearts} 顆愛心`),1050)
   }
  }
  track.sync(r,now);surf.render(track.scene,track.cam)
 }
 function toss(){if(mode==="running"&&Coast.toss(r)){if(r.dogs.some(d=>d.chase>0))announce("引開對手！","toss");else announce("丟出網球！","ball");hud()}}
 function jump(){if(mode==="running"&&Coast.jump(r)){if(r.fling)announce("甩掉螃蟹！","shake");chord([550,780],.07)}}
 function listen(o,k,fn){o.addEventListener(k,fn,{signal:life.signal})}
 $("#raceRules").onclick=help;
 $("#startRace").onclick=()=>{elapsed=3;mode="count";controls()};
 launch.onclick=toss;leap.onclick=jump;pause.onclick=hold;
 function input(e){
  if(popup.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==="Escape"||e.code==="KeyP"){if(!e.repeat)hold();return}
  if(mode!=="running"||!["Space","ArrowUp","KeyW"].includes(e.code))return;
  e.preventDefault();if(!e.repeat){if(e.code==="Space")toss();else jump()}
 }
 listen(window,"keydown",input);listen(window,"blur",hold);
 listen(document,"visibilitychange",()=>{if(document.hidden)hold()});
 life.cleanup=()=>{cancelAnimationFrame(raf);obs.disconnect();surf.dispose(track.scene);track.release()};
 controls();raf=requestAnimationFrame(frame)
}
