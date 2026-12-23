"use strict";
// Three connected descents. Distances and jump heights are in metres.
const Ski=(()=>{
 const {T,PI,tau,sin,cos,clamp,add,makeGroup,rnd}=ShibaWorld;
 const LEG=640,END=LEG*3,FLIGHT=.98,silver=80,gold=120;
 const names=["初雪松林","極光冰湖","星光小鎮"];
 const bend=d=>6.32*sin(d*.027)+3.2*sin(d*.052);
 const snow=d=>-.132*d+1.184*sin(.039*d)+.349*sin(.104*d);
 const slope=d=>snow(d+.5)-snow(d-.5);
 const turn=d=>bend(d+.5)-bend(d-.5);
 const zone=m=>clamp(Math.floor(m/LEG),0,2);
 const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
 const RUNUP=8,LIP=1.63,HANG=1.39,HALF=1.55;
 const gaps=[40,32,26];
 const ramps=[[[3,.38],[8,2.41],[13,-2.18]],[[3,-.9],[7,2.2],[11,-2.44],[15,1.73]],[[3,-1.56],[7,1.47],[11,-2.29],[15,2.42],[19,-1.08]]]
  .flatMap((rows,s)=>rows.map(([row,x])=>({m:s*LEG+36+row*gaps[s],x})));
 const rise=u=>LIP*u*u;
 const arc=(u,h)=>h*(1-u)+11.48*u*(1-u);
 const pace=m=>11.94+4.54*m/END;
 // Each optional takeoff replaces three pickups, leaving the original total intact.
 function aerial(items,ramp){
  for(const u of [.196,.465,.756]){
   items.push({m:ramp.m+u*HANG*pace(ramp.m),x:ramp.x,type:"air",hit:false,high:arc(u,LIP)+.834})
  }
 }
 function elevation(r,dt,from,notify){
  const wasAirborne=r.jump>0,previousHeight=r.h,climbing=r.bank>0;
  r.jump=Math.max(0,r.jump-dt);
  r.land=Math.max(0,r.land-dt*3.8);
  if(wasAirborne&&!r.jump){
   r.land=1;r.takeoff=0;
   if(r.buffer>0){r.buffer=0;r.jump=FLIGHT;notify("jump")}
  }
  const u=r.jump/FLIGHT;
  r.h=r.takeoff?arc(1-r.jump/HANG,r.takeoff):8.86*u*(1-u);
  r.bank=0;
  const ramp=ramps[r.nextRamp];
  if(!ramp||r.m<ramp.m-RUNUP)return;
  const dx=Math.abs(r.x-ramp.x),lip=r.m>=ramp.m;
  if(lip)r.nextRamp++;
  if(dx>HALF){
   if(climbing&&previousHeight>.042){
    // Leaving the side early follows a short descending arc instead of snapping to the snow.
    r.h=previousHeight;
    r.jump=FLIGHT*.5*(1-Math.sqrt(1-4*r.h/8.86))
   }
   return
  }
  const on=clamp(1+(r.m-ramp.m)/RUNUP,0,1);
  // Keep the board tangent to the kicker, then leave its lip with upward speed.
  if(lip&&from<ramp.m){
   r.takeoff=Math.max(LIP,r.h);
   r.jump=HANG;r.buffer=0;r.ramps++;
   r.h=r.takeoff;notify("launch")
  }else if(r.h<=rise(on)){
   r.jump=0;r.h=rise(on);
   r.bank=Math.atan(2*LIP*on/RUNUP)
  }
 }

 function buildRun(){
  const items=[],rand=rnd(1225);
  const place=(m,x,type)=>items.push({m,x,type,hit:false});
  for(let section=0;section<3;section++){
   const gap=gaps[section],begin=section*LEG;
   const trail=i=>(section===1?-1:1)*(2.95*sin(i*(.891+.068*section))+.76*sin(i*1.607));
   for(let row=0;row*gap+54<LEG;row++){
    const m=begin+44+row*gap,x=trail(row),prev=trail(Math.max(0,row-1)),next=trail(row+1);
    const jump=row%(section===0?5:4)===(section===0?2:1);
    if(row===0){place(m-30,0,"gift");place(m-22,0,"gift")}
    const ramp=ramps.find(rp=>rp.m===m-8);
    if(ramp){
     aerial(items,ramp);
     // At each fork the downhill line grants protection, the jump line has three gold gifts.
     place(ramp.m-1,ramp.x>0?-2.37:2.37,"halo");continue
    }
    if(jump){
     place(m-11,x+.189*(prev-x),"gift");place(m-5.5,x+.084*(prev-x),"gift");
     place(m,0,"bar");place(m,x,"air")
    }else{
     // Scatter hazards on either side of a clear, curving line through the presents.
     const obstacle=()=>rand()<.46?"tree":rand()<.55?"rock":"snowman";
     const near=x>0?-1:1;
     const offset=x+near*(2.27+rand()*1.19);
     if(row===0){place(m,-3.34,"tree");place(m,2.71,"snowman")}
     else{
      place(m,offset,obstacle());
      if(rand()<.36+section*.32){
       const side=x-near*(2.46+rand()*.84);
       const other=Math.abs(side)<4.06?side:offset+near*(2.7+rand()*.75);
       if(Math.abs(other)<4.15)place(m,other,obstacle())
      }
     }
     place(m-9,x+.211*(prev-x),"gift");place(m,x,"gift");
     if(row%3===0)place(m+7,x+.19*(next-x),"gift")
    }
   }
  }
  for(const m of [END-16,END-9,END-3])place(m,0,"gift");
  return items.sort((a,b)=>a.m-b.m)
 }

 const present=o=>o.type==="gift"||o.type==="air";
 function start(){
  const items=buildRun();
  return {m:0,x:0,t:0,aim:0,steer:0,vx:0,h:0,jump:0,buffer:0,ramps:0,nextRamp:0,takeoff:0,bank:0,land:0,stun:0,immune:0,speed:11.8,section:0,gifts:0,hits:0,airGifts:0,shield:false,saves:0,streak:0,bestRun:0,points:0,items,first:0,
   available:items.filter(present).length,done:false,active:false,trail:[],lastMark:-1,burst:null}
 }
 function leap(r){
  if(r.done||!r.active||r.bank>0)return false;
  if(r.jump>0){if(r.jump<.135)r.buffer=.15;return false}
  r.jump=FLIGHT;return true
 }
 function tick(r,dt,notify){
  const from=r.m;
  r.t+=dt;
  for(const k of ["stun","immune","buffer"])r[k]=Math.max(0,r[k]-dt);
  ShibaWorld.steer(r,dt);
  const speed=pace(r.m)-8.4*(slope(r.m)+.132);
  r.speed+=((r.stun>0?speed*.55:speed)-r.speed)*Math.min(1,dt*6);
  r.m=Math.min(END,r.m+dt*r.speed);
  elevation(r,dt,from,notify);
  const area=zone(r.m);
  if(area!==r.section){r.section=area;notify("section")}
  if(r.m>r.lastMark+.503){
   r.trail.push({x:r.x,m:r.m,snow:r.h<.13&&!r.bank});r.lastMark=r.m;
   if(r.trail.length>28)r.trail.shift()
  }
  while(r.first<r.items.length&&r.items[r.first].m<r.m-4.5)r.first++;
  for(let j=r.first;j<r.items.length;j++){
   const ob=r.items[j];if(ob.m>r.m+1.06)break;
   if(ob.hit||ob.m<from-1.02)continue;
   const dx=Math.abs(r.x-ob.x);
   if(ob.type==="halo"){
    if(dx>1.36||r.h>1.385)continue;
    ob.hit=true;r.shield=true;r.points+=100;notify("halo")
   }else if(present(ob)){
    if(ob.high){
     if(!r.takeoff||dx>1.342||Math.abs(ob.high-r.h-.834)>1.65)continue
    }else if(dx>1.145||ob.type==="air"&&r.h<1.031||ob.type==="gift"&&r.h>1.37)continue;
    ob.hit=true;r.gifts++;
    r.streak++;r.bestRun=Math.max(r.bestRun,r.streak);
    r.points+=(ob.type==="air"?300:100)*Math.min(3,1+Math.floor(r.streak/8));
    if(ob.type==="air")r.airGifts++;
    r.burst={t:r.t,ob};notify(ob.type)
   }else{
    if(ob.type!=="bar"&&dx>1.14)continue;
    if(r.immune>0)continue;
    const clearance={rock:.88,bar:.91,snowman:1.63,tree:Infinity}[ob.type];
    if(r.h>=clearance){
     if(ob.type==="bar"&&r.m>=ob.m&&!ob.cleared){ob.cleared=true;notify("clearBar")}
     continue
    }
    ob.hit=true;r.immune=1.74;
    if(r.shield){r.shield=false;r.saves++;notify("save");continue}
    r.hits++;r.streak=0;r.stun=1.12;
    notify("hit")
   }
  }
  if(r.m>=END){r.done=true;r.active=false;notify("end")}
 }
 function step(r,dt,notify=()=>{}){
  if(!r.active||r.done||dt<=0)return;
  const count=Math.ceil(dt*90);
  for(let i=0;i<count&&!r.done;i++)tick(r,dt/count,notify)
 }

 function blossom(b,x,y,z,k){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   b.ell(x+k*sin(a),y+k*cos(a),z,k*.81,k*.834,k*.54,0xff8cb5,0,0,a,6)
  }
  b.ell(x,y,z+k*.487,k*.627,k*.627,k*.527,0xffd435,0,0,0,6)
 }
 function rider(scene){
  const anchor=makeGroup(scene),stance=makeGroup(anchor);
  const torso=makeGroup(stance,0,.871,0),face=makeGroup(torso,0,.988,.145);
  const fur=0xff932b,coat=0x128496;
  const arms=[],legs=[];
  add(stance,ShibaWorld.snowboard);
  for(const side of [-1,1]){
   // Boots stay attached to the bindings even when the knees compress.
   const boot=makeGroup(stance,side*.556,0,0);
   boot.rotation.y=side*.18;
   add(boot,b=>{
    b.ell(0,.369,-.015,.207,.212,.32,0x90432b);
    b.ell(0,.371,.194,.193,.136,.168,0xffeacb);
    b.block(0,.492,.109,.379,.072,.196,0x753329);
    b.block(0,.496,.205,.189,.096,.068,0xffcc56);
    b.ell(0,.514,-.075,.212,.075,.194,0xffdfa8)
   });
   const leg=makeGroup(stance,side*.546,.472,-.067);
   add(leg,b=>{
    b.ell(0,.175,.038,.193,.287,.209,fur);
    b.ell(-side*.071,.343,.052,.233,.216,.226,0x233b59);
    b.ell(-side*.211,.423,-.02,.275,.208,.242,0x244567,0,0,side*.62)
   });
   legs.push({side,leg});
   const arm=makeGroup(torso,side*.431,.447,.11);
   add(arm,b=>{
    b.ell(side*.16,-.152,.038,.178,.346,.187,coat,-.157,0,side*.704);
    b.ell(side*.312,-.297,.092,.179,.138,.188,0xfff1ca,0,0,side*.7);
    b.ell(side*.384,-.367,.141,.156,.174,.155,0xf89544);
    b.ell(side*.412,-.398,.199,.134,.134,.117,0xffe3bf);
    b.ell(side*.415,-.39,.307,.057,.047,.017,0x874332,0,0,0,7);
    for(let j=-1;j<=1;j++)b.ell(side*.415+j*.048,-.456+.019*Math.abs(j),.297,.019,.021,.021,0x874332,0,0,0,6)
   });
   arms.push({side,arm})
  }

  add(torso,b=>{
   b.ell(0,.18,0,.542,.572,.501,coat);
   b.ell(0,-.045,-.01,.514,.152,.471,0xf7edcb);
   b.ell(0,.229,.027,.551,.247,.496,0x167588);
   b.block(0,.264,.515,.052,.493,.031,0xffbf4c);
   for(let i=0;i<3;i++)b.ell(.082,.095+i*.157,.507,.038,.037,.03,0xffce5a);
   b.ell(0,.67,.062,.603,.195,.565,0xee294d);
   b.ell(.253,.662,-.434,.189,.174,.172,0xd71d3b);
   b.block(0,.322,-.461,.554,.434,.199,0x773a2c);
   b.block(0,.384,-.567,.571,.232,.068,0xb76036);
   b.block(0,.399,-.606,.356,.188,.019,0xfff4cf);
   b.ell(0,.388,-.634,.049,.053,.031,0xfb5177)
  });
  add(face,b=>{
   ShibaWorld.shibaFace(b);
   b.ell(0,.239,.011,.523,.09,.458,0x1b3c5f);
   b.ell(0,.256,.448,.438,.148,.084,0xff4477);
   for(const side of [-1,1]){
    b.ell(side*.189,.254,.478,.202,.113,.085,0x263c66);
    b.ell(side*.182,.26,.527,.183,.087,.041,0x3f99bc);
    b.ell(side*.18,.295,.565,.104,.018,.015,0xffe1d5,0,0,.196);
    blossom(b,side*.455,.218,.223,.057);
    b.block(side*.511,.233,.034,.04,.144,.167,0xffbd51)
   }
   b.block(0,.246,-.458,.191,.114,.043,0x254b65);
   b.block(0,.244,-.483,.123,.065,.022,0xffb25f)
  });
  face.scale.setScalar(1.557);
  const tail=makeGroup(torso,-.174,.07,-.461);
  add(tail,b=>{
   b.ring(0,.22,-.131,.261,.132,fur,0,.32,5.747);
   b.ell(.221,.062,-.165,.133,.156,.116,0xfff1d2)
  });
  const scarf=makeGroup(torso,.273,.654,-.477);
  add(scarf,b=>{
   b.block(.197,.034,-.449,.255,.078,.998,0xf52752,.062,-.397);
   b.block(.321,.067,-.768,.261,.082,.09,0xffadbd,.062,-.397);
   b.block(.312,-.043,-.238,.176,.072,.746,0xca153b,-.013,-.871);
   for(let i=0;i<4;i++)b.block(.315+i*.064,.082,-.954+i*.031,.043,.059,.194,0xfb3d66,.062,-.397)
  });
  const shadow=add(anchor,b=>b.disc(0,.018,0,.77,1.292,0x9eb4da));
  function pose(r,t,faceFront,reduced){
   const slide=clamp(r.vx/11,-1,1),air=r.takeoff>0,flight=air?HANG:FLIGHT;
   const progress=1-r.jump/flight,pop=r.jump?sin(progress*PI):0;
   const spin=air&&!reduced&&r.ramps%2===0;
   const twist=spin?tau*progress*progress*(3-2*progress):0;
   const yaw=.177*faceFront+(1-faceFront)*(1.165-.546*slide+(reduced?0:.091*sin(t*2.68)));
   const direction=yaw*(1-pop*(air&&!spin ? .96 : .29))+twist;
   const grab=air&&!spin?pop*pop:0;
   const sink=.114*Math.abs(slide)+.181*pop+(r.stun?.09:0)+.158*r.land;
   anchor.position.set(bend(r.m)+r.x,snow(r.m)+.023,-r.m);
   anchor.rotation.set(Math.atan(slope(r.m))+r.bank,-Math.atan(turn(r.m)),0,"YXZ");
   stance.position.y=r.h+.061*Math.abs(slide);
   const pitch=air ? .385*Math.cos(PI*progress)*(1-progress):0;
   stance.rotation.set(pitch+.181*slide-.21*grab,direction,.186*grab+.214*sin(tau*progress)*pop,"YXZ");
   torso.position.set(.027*slide,.973-sink+.021*sin(t*4),.044*slide-.083*pop);
   torso.rotation.set(.105+.237*pop+.127*r.land+.126*slide,.374*(1-faceFront)*(1-pop),-.086*slide+.179*grab+(r.stun?.09*sin(t*31):0));
   face.rotation.set(-.083-.097*pop+.026*sin(t*3.2),.566*(1-faceFront)*(1-pop)-.147*slide+.11*faceFront*sin(t*2),.054*sin(t*2.8));
   for(const {side,leg} of legs){
    leg.rotation.set(.123+sink*.72,side*.174,.055*side);
    leg.scale.y=1-sink*1.17
   }
   for(const {side,arm} of arms){
    arm.rotation.set(-.144+.09*sin(t*3.48+side),slide*.223,side*(.548+.11*faceFront+.415*pop)+.272*slide+(side<0?grab*1.245:0))
   }
   tail.rotation.z=.18+.245*sin(5*t);
   scarf.rotation.set(.109+.103*sin(6*t),.578*(1-faceFront)+slide*.182+.191*sin(t*4),.178*sin(7*t));
   shadow.scale.setScalar(1-.139*r.h);
   shadow.rotation.y=direction-.5*PI;
   shadow.visible=r.bank===0
  }
  return pose
 }

 function pistes(b,m){
  const rand=rnd(154+m);
  // Mesh strips stitch at their shared distances, including bends and rollers.
  for(let d=m;d<m+48;d+=2){
   const point=(side,y=0,off=0)=>[bend(d+off)+side,snow(d+off)+y,-d-off];
   const band=(a,c,l,r=l,col)=>b.face([point(a,l),point(c,r),point(c,r,2),point(a,l,2)],col);
   const phase=zone(d),lake=phase===1;
   band(-4.93,4.93,0,0,(d%6?[0xf3f8ff,0xdef5ff,0xf4f3ff]:[0xeff6ff,0xd8f2fe,0xeef0ff])[phase]);
   for(const side of [-1,1]){
    band(4.83*side,5.15*side,.012,.035,d%4?0xf65477:0xfff7f4);
    band(5.15*side,6.97*side,.035,.38,0xb3d6f3);
    band(6.97*side,22*side,.38,lake?-.17:.78,lake?0x84d3ed:0xf6faff);
    band(22*side,59*side,lake?-.17:.78,lake?0:4.8,lake?0x71bddc:0xbfd8ef);
    if(d%6===0){
     const [x,y,z]=point(side*5.31);
     b.cyl(x,y+.427,z,.052,.052,.858,0x235b85,6);
     b.cyl(x,y+.823,z,.083,.083,.206,0xff4861,6);
     b.ell(x,y+.956,z,.109,.084,.111,0xffedb6,0,0,0,6)
    }
    if(d%10===0&&lake)b.disc(...point(side*(8+rand()*6),.33),1.42,.132,0xb4faff,8);
    for(let j=0;j<2;j++){
     const [x,y,z]=point(side*(.39+rand()*4.163),.027,rand()*2);
     b.face([[x-.055,y,z],[x,y,z+.09],[x+.05,y,z],[x,y,z-.35]],j?0xc1dbf4:0xffffff)
    }
   }
   if(d===END){
    for(let i=-9;i<9;i++)for(let j=0;j<3;j++){
     const a=i*.543,k=j*.543;
     b.face([point(a,.05,k),point(a+.544,.05,k),point(a+.544,.05,k+.544),point(a,.05,k+.544)],(i+j)%2?0xec4071:0xfff9df)
    }
   }
  }
 }
 function mountain(b,x,z,k,hue){
  const peak=[x+k*.062,k*.849,z],foot=[],rim=[];
  for(let j=0;j<9;j++){
   const a=j*tau/9;
   foot.push([x+k*cos(a),-k*.237,z+k*.72*sin(a)]);
   const u=j%2?.46:.296;
   rim.push(foot[j].map((v,i)=>v*u+(1-u)*peak[i]))
  }
  for(let j=0;j<9;j++){
   const n=(j+1)%9,light=.82+.122*sin(1.44+j*1.337);
   b.face([rim[j],rim[n],peak],0xfbfbff,light+.103);
   b.face([foot[j],foot[n],rim[n],rim[j]],hue,light)
  }
 }
 function lantern(b){
  b.cyl(0,1.284,0,.108,.068,2.61,0x18445f,8);
  b.cyl(0,2.63,0,.246,.216,.126,0x233955,6);
  b.cyl(0,2.939,0,.177,.237,.482,0xffdf73,6);
  b.cyl(0,3.27,0,.328,.068,.243,0xde3151,6);
  b.ell(0,3.421,0,.137,.124,.144,0xfffafa,0,0,0,6);
  b.block(.191,2.175,0,.672,.06,.073,0x273a60);
  b.face([[.109,2.126,0],[.511,2.126,0],[.511,1.23,0],[.302,1.405,0],[.109,1.23,0]],0xe72d58);
  b.ell(.307,1.791,.012,.103,.093,.043,0xffead2)
 }
 function crystal(b){
  for(let j=-1;j<=1;j++){
   const h=j===0?3.62:2.341,shade=j===0?0x4cbed9:0x6bdfeb;
   b.cyl(j*.731,h*.37,0,.623,.438,h*.92,shade,5,0,-.359*j);
   b.cyl(j*1.214,h*.875,0,.44,0,h*.326,0xbdeaff,5,0,-.359*j)
  }
 }
 function gateway(b,big){
  for(const side of [-1,1]){
   for(let j=0;j<12;j++)b.cyl(5.48*side,j*.529+.169,0,.178,.176,.538,j%2?0xffede3:0xd32a54,9);
   b.ell(side*5.48,6.408,0,.294,.301,.298,0xffc82f);
   if(big)for(let j=0;j<5;j++)Island.gift(b,side*(5.5+j*.852),.45*(j%2),.623+.11*(j%3),j%2?0xfe457a:0x2ebda8)
  }
  for(let j=0;j<22;j++){
   const p=k=>-5.49+.499*k,h=k=>6.14-.716*cos(.28*p(k));
   b.block(p(j+.5),h(j+.5),0,.544,.184,.186,0x177363,0,0,.192*sin(.28*p(j+.5)));
   b.ell(p(j+.51),h(j+.5)-.182,.036,.114,.12,.105,[0xffda5d,0xff72ac,0xfff5bd,0x48edc1][j%4],0,0,0,6);
   if(big)for(let i=0;i<2;i++)b.block(p(j+.5),6.31+i*.505,.039,.506,.508,.105,(i+j)%2?0xfff6dc:0xaf204c)
  }
  if(big){
   b.ell(0,6.54,.187,.957,.952,.241,0xfdb936);
   b.ell(0,6.481,.293,.862,.846,.225,0xf23360);
   b.ell(0,6.352,.523,.318,.238,.036,0xfff9eb);
   for(let j=-1;j<2;j++)b.ell(.294*j,6.811-.134*Math.abs(j),.515,.11,.123,.029,0xfff9eb)
  }
 }
 function parcel(b,high){
  const wrap=high?0xffac17:0xf52758,ribbon=high?0xe9325d:0xffd844;
  b.block(0,-.075,0,.846,.746,.841,wrap);
  b.block(0,.306,0,.917,.169,.92,high?0xffc926:0xff4671);
  b.block(0,-.027,0,.154,.858,.939,ribbon);
  b.block(0,-.027,0,.938,.867,.145,ribbon);
  for(const side of [-1,1]){
   b.ell(side*.152,.473,0,.223,.109,.107,ribbon,0,0,side*.473,8);
   b.ell(side*.149,.481,.093,.111,.046,.043,wrap,0,0,side*.473,7)
  }
  b.ell(0,.455,0,.102,.103,.145,ribbon);
  b.ell(0,-.09,.461,.164,.163,.03,0xfff5cb,0,0,0,9);
  b.ell(0,-.08,.492,.082,.076,.021,0xe8315c,0,0,0,7);
  if(high)for(let j=0;j<7;j++){
   const a=j*tau/7;
   b.ell(.787*cos(a),.773*sin(a),0,.066,.071,.055,0xffcd2c,0,0,0,6)
  }
 }
 function kicker(b,ramp){
  // The lip and approach follow the downhill surface, including the bend.
  const start=ramp.m-RUNUP;
  const pt=(x,d,dy=0,ground=false)=>{
   const p=start+d;
   return [bend(p)+ramp.x+x,snow(p)+.031+dy+(ground?0:rise(d/RUNUP)),-p]
  };
  for(let j=0;j<RUNUP*2;j++){
   const a=j/2,c=a+.5;
   const band=(x,y,col,h=0)=>b.face([pt(x,a,h),pt(y,a,h),pt(y,c,h),pt(x,c,h)],col);
   band(-HALF,HALF,j%2?0xf13877:0xf5447f);
   for(const s of [-1,1]){
    band(s*1.242,s*1.326,0xffedc3,.012);
    band(s*1.42,s*HALF,j%4<2?0xffbe24:0xfffbde,.016);
    const edge=(d,g)=>pt(s*(HALF+(g?.195:0)),d,g?-.078:0,g);
    b.face([edge(a,false),edge(c,false),edge(c,true),edge(a,true)],0x9d2b59)
   }
  }
  for(const d of [1.25,3.65,6.05]){
   for(const s of [-1,1]){
    b.face([pt(s*.974,d,.044),pt(0,d+.743,.044),pt(0,d+1.334,.044),pt(s*.974,d+.592,.044)],0xfffbd7)
   }
  }
  b.face([pt(-HALF,RUNUP),pt(HALF,RUNUP),pt(HALF+.195,RUNUP,-.071,true),pt(-HALF-.195,RUNUP,-.071,true)],0xa73161)
 }

 function barrier(b){
  b.block(0,.44,0,9.768,.62,.416,0xb23243);
  b.block(0,.769,0,9.819,.133,.468,0xfffaff);
  for(let j=-10;j<=10;j++)b.block(j*.455,.465,.227,.206,.663,.056,0xffedd2,0,0,-.393);
  for(const x of [-3.72,-1.24,1.24,3.72]){
   b.block(x,.332,.037,.117,.694,.334,0x733b3b);
   b.block(x,.478,.274,.688,.695,.096,0x264675);
   b.block(x,.435,.334,.117,.358,.047,0xfffeee);
   b.face([[x-.242,.533,.37],[x+.242,.533,.37],[x,.76,.37]],0xfffeee)
  }
 }
 function rock(b){
  for(let j=-1;j<=1;j++){
   const k=j===0?.831:.536;
   b.ell(j*.432,k*.278,j*.162,k*.847,k*.696,k*.611,0x53658c,0,0,j*.26,7);
   b.ell(j*.432,k*.708,j*.167,k*.74,k*.33,k*.558,0xedf7ff,0,0,j*.178,7)
  }
 }
 function flurry(scene){
  const rand=rnd(494),flakes=[];
  const mesh=add(scene,b=>{
   for(let j=0;j<171;j++){
    const p={x:rand()*42-21,y:rand()*17,z:rand()*27,v:1.2+rand()*2.1,r:.014+rand()*.039};
    flakes.push(p);
    b.face([[0,p.r,0],[p.r,0,0],[0,-p.r,0],[-p.r,0,0]],0xfdfdff)
   }
  });
  const pos=mesh.geometry.attributes.position;
  mesh.frustumCulled=false;pos.setUsage(T.DynamicDrawUsage);
  return (r,t)=>{
   for(let i=0;i<flakes.length;i++){
    const f=flakes[i],d=r.m+((f.z-r.m)%27+27)%27-4.32;
    const x=f.x+1.08*sin(t*.38+i),y=snow(d)+17-((t*f.v+f.y)%17);
    pos.setXYZ(i*4,x,y+f.r,-d);pos.setXYZ(i*4+1,x+f.r,y,-d);pos.setXYZ(i*4+2,x,y-f.r,-d);pos.setXYZ(i*4+3,x-f.r,y,-d)
   }
   pos.needsUpdate=true
  }
 }

 function create(w,h){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,w/h,.18,205);
  scene.fog=new T.Fog(0xe8e5ff,42,131);
  const rand=rnd(247),pose=rider(scene),flakes=flurry(scene);
  const slabs=[];
  for(let m=-48;m<=END+144;m+=48)slabs.push({m,mesh:add(scene,b=>pistes(b,m))});
  const kickers=ramps.map(rp=>({m:rp.m,mesh:add(scene,b=>kicker(b,rp))}));
  const peaks=add(scene,b=>{
   for(let i=-11;i<=11;i++){
    mountain(b,i*14,-97-rand()*9,19+rand()*32,0x526ba6);
    mountain(b,(i+.36)*12,-78-rand()*11,13+rand()*19,0x708bc4)
   }
  });
  const templates={
   fir:b=>Island.pine(b,0,0,1),lit:b=>Island.pine(b,0,0,1,true),cabin:Island.cabin,
   halo:b=>{
    b.ring(0,1.284,0,1.458,.132,0x188cf1);b.ring(0,1.284,.039,1.351,.072,0x83fbff);
    for(let j=0;j<12;j++)b.ell(1.45*sin(j*PI/6),1.284+1.45*cos(j*PI/6),.087,.094,.094,.078,0xfffbcd);
    for(const f of [-1,1])b.face([[0,2,.03],[.52*f,1.845,.03],[.435*f,1.17,.03],[0,.841,.03]],f>0?0x319af6:0x50dcff);
    b.block(0,1.468,.076,.53,.112,.034,0xffffff);b.block(0,1.468,.078,.105,.496,.036,0xffffff)
   },
   glow:b=>b.ring(0,0,0,.984,.039,0x09cafc,PI/2),
   gondola:b=>{
    b.cyl(0,1.02,0,.045,.048,.96,0x203860,6);b.block(0,1.51,0,.49,.14,.19,0x244775);
    b.block(0,0,0,1.96,1.44,1.43,0xe62653);b.block(0,.075,0,2,.808,1.465,0x233b69);
    for(const x of [-.88,0,.88])b.block(x,.064,0,.089,.849,1.472,0xf83561);
    b.block(0,.764,0,2.09,.14,1.59,0xfffafd);b.block(0,-.46,0,2,.148,1.485,0xffde67)
   },
   light:lantern,ice:crystal,garland:b=>gateway(b,false),
   tree:b=>Island.pine(b,0,0,1.139),snowman:Island.snowman,rock,bar:barrier,
   gift:b=>parcel(b,false),air:b=>parcel(b,true),shade:b=>b.disc(0,.043,0,1,.839,0xabc2de,12),
   powder:b=>b.ell(0,0,0,.092,.086,.189,0xf2fbff,0,0,0,6),
   star:b=>b.ell(0,0,0,.067,.188,.078,0xffbc21,0,0,0,6)
  };
  // Reuse the same geometries for all three kilometres, including off-camera items.
  const pool={};
  for(const [type,fn] of Object.entries(templates))pool[type]={base:add(scene,fn),all:[],n:0};
  for(const box of Object.values(pool)){box.all.push(box.base);box.base.visible=false}
  function take(kind,x,y,z,scale=1,ry=0,rx=0,rz=0){
   const box=pool[kind],j=box.n++;
   if(!box.all[j]){const m=box.base.clone();scene.add(m);box.all.push(m)}
   const obj=box.all[j];
   obj.visible=true;obj.position.set(x,y,z);obj.scale.setScalar(scale);obj.rotation.set(rx,ry,rz,"YXZ");
   return obj
  }
  // Cars cross the piste between stationary towers.
  const lifts=[83,345,611,852].map((m,i)=>{
   const high=snow(m)+6.67;
   const wires=add(scene,b=>{
    for(const x of [-16,16]){
     b.cyl(x,-3.62,0,.29,.177,7.2,0x445781,7);
     b.block(x,.21,0,1.089,.312,.378,0x2a3c6d)
    }
    b.block(0,0,0,33,.066,.066,0x394c6e)
   },bend(m),high,-m);
   return {m,high,wires,i}
  });
  const finish=add(scene,b=>gateway(b,true),bend(END),snow(END),-END);
  const giant=add(scene,b=>Island.pine(b,0,0,5.12,true),bend(END+24),snow(END+24),-END-24);
  const tracks=add(scene,b=>{
   for(let j=0;j<27;j++)b.face([[0,0,0],[0,0,0],[0,0,0],[0,0,0]],0xabc6e9)
  });
  tracks.frustumCulled=false;
  const lines=tracks.geometry.attributes.position;
  lines.setUsage(T.DynamicDrawUsage);
  function trackMarks(r){
   const arr=r.trail;
   for(let j=0;j<27;j++){
    const a=arr[j],b=arr[j+1];
    if(!a?.snow||!b?.snow){lines.array.fill(0,j*12,j*12+12);continue}
    const k=j*4;
    const mark=(i,p,s)=>lines.setXYZ(i,bend(p.m)+p.x+s*.181,snow(p.m)+.024,-p.m);
    mark(k,a,-1);mark(k+1,a,1);mark(k+2,b,1);mark(k+3,b,-1)
   }
   lines.needsUpdate=true
  }
  function scenery(r){
   const p=r.m;
   for(const s of slabs)s.mesh.visible=s.m<p+134&&s.m>p-68;
   for(const k of kickers)k.mesh.visible=k.m>p-10&&k.m<p+113;
   for(const {wires,m,high,i} of lifts){
    wires.visible=m>p-8&&m<p+102;
    if(wires.visible){
     const x=15.5*sin(r.t*.159+i*2.5);
     take("gondola",bend(m)+x,high-1.515,-m,1,0,0,.03*sin(r.t*1.8))
    }
   }
   peaks.position.set(bend(p)*.51,snow(p)-26,-p);
   finish.visible=giant.visible=p>END-119;
   for(let i=Math.floor((p-15)/6);i*6<p+109;i++){
    const d=i*6,section=zone(d),point=bend(d),level=snow(d);
    const flip=i%2===0?1:-1;
    for(const side of [-1,1]){
     const near=side===flip;
     const u=Math.abs((i*7+(side>0?31:5))%13)/13;
     const x=point+side*((near?7.8:13.7)+u*3.44),y=level+.215;
     if(section===2&&((i+side*2)%5===0||!near&&i%2===0)){
      take("cabin",x,y,-d,1.22+u*.83,-side*.626);
     }else if(section===1){
      if(near&&i%3!==0)take("ice",x,level+.31,-d,1.019+u*1.16,-side*.145);
      if(!near&&i%4===0)take("fir",x+side*3,y,-d,1.63+u*1.5)
     }else{
      take(section===2&&near&&i%3===0?"lit":"fir",x,y,-d,(near?1.566:2.35)+u*1.198,.21*i);
      if(!near&&i%3===1)take("fir",x+side*5,y,-d-3.21,3.43)
     }
     if(i%(section===2?2:5)===0)take("light",point+side*5.818,level+.122,-d,1.024,side>0?-.191:.191)
    }
    if(d>0&&d<END-54&&d%(section===2?48:120)===0&&!ramps.some(rp=>d>rp.m-10&&d<rp.m+32))take("garland",point,level,-d)
   }
  }
  function courseObjects(r,t){
   for(let i=r.first;i<r.items.length;i++){
    const ob=r.items[i],d=ob.m;
    if(d>r.m+103)break;
    if(ob.hit||d<r.m-1.4)continue;
    const x=bend(d)+ob.x,y=snow(d);
    if(ob.type==="halo"){
     take("halo",x,y,-d,1,-Math.atan(turn(d)))
    }else if(present(ob)){
     const high=ob.type==="air",height=ob.high||(high?2.34:.818);
     take(ob.type,x,y+height+.118*sin(t*3.73+d),-d,ob.high?1.046:high?1.28:1.059,.449+.391*sin(t*2.09+d),0,.104*sin(t*2.1+d));
     take("shade",x,y,-d,.539,0,Math.atan(slope(d)))
    }else{
     take(ob.type,x,y+.026,-d,ob.type==="snowman"?1.25:1,ob.type==="snowman"?.211:0);
     if(ob.type!=="bar")take("shade",x,y,-d,.95,0,Math.atan(slope(d)))
    }
   }
   const burst=r.burst;
   if(burst&&r.t-burst.t<.511){
    const a=(r.t-burst.t)/.511,p=burst.ob;
    for(let j=0;j<11;j++){
     const angle=j*tau/11,x=bend(r.m)+p.x+sin(angle)*(a*1.27+.236);
     const y=snow(r.m)+1.387+(p.type==="air"?r.h:0)+a*1.603+cos(angle)*a;
     take("star",x,y,-r.m-.976,1.41*(1-a),0,0,-angle-t)
    }
   }
  }
  function resize(w,h){cam.aspect=w/h;cam.fov=54+clamp((1.21-cam.aspect)*11,0,10);cam.updateProjectionMatrix()}
  function sync(r,t,front=0,reduced=false){
   for(const box of Object.values(pool))box.n=0;
   const p=r.m,angle=turn(p+3.6),s=slope(p),narrow=clamp((1.27-cam.aspect)*1.65,0,1);
   const back=7.87+narrow*.7-front*(1.51-narrow*1.178),high=back*(.614-.035*front);
   const aimX=bend(p)+r.x*(.387+.335*narrow);
   const jump=r.h*(r.takeoff ? .496 : .309),base=snow(p);
   const pitch=Math.atan(high/back-s)-Math.atan(.596*Math.tan(cam.fov*PI/360));
   cam.position.set(aimX-angle*back,base+high-s*back+jump,-p+back);
   cam.rotation.set(-pitch,-Math.atan(angle),reduced?0:-r.vx*.00314,"YXZ");
   cam.updateMatrixWorld();
   scenery(r);courseObjects(r,t);pose(r,t,front,reduced);trackMarks(r);
   flakes(r,reduced?0:t);
   if(r.shield){
    take("glow",bend(p)+r.x,base+r.h+.51,-p,1.136,0,.209,.14*sin(3*t));
    for(let i=0;i<5;i++)take("star",bend(p)+r.x+sin(t*4+i*1.26)*1.12,base+r.h+.61,-p+cos(t*4+i*1.26)*1.12,.63)
   }
   for(let j=0;j<24&&r.active&&r.h<.16&&!reduced;j++){
    const u=(r.t*2.82+j*.286)%1,d=p-.61-u*2.42;
    take("powder",bend(d)+r.x-r.vx*.112*u+(j%2?1:-1)*(.31+u*(.426+.52*r.land)),snow(d)+.073+sin(PI*u)*(.179+j%5*.057+.66*r.land),-d,
     (1-u)*(1+Math.abs(r.vx)*.111+.98*r.land),0,-.336,u)
   }
   for(const box of Object.values(pool))for(let i=box.n;i<box.all.length;i++)box.all[i].visible=false
  }
  resize(w,h);
  return {scene,cam,resize,sync}
 }
 return {start,step,leap,create,names,END,LEG,clock,ramps,silver,gold}
})();

function ski(field,life){
 const r=Ski.start(),signal=life.signal;
 const giftIcon=svg(36,36,`<g stroke="#be3454" stroke-linejoin="round" stroke-width="1.5">
 <path d="M18 11C3 11 5-1 13 5L18 11C27-4 34 11 18 11Z" fill="#ffd763"/>
 <rect x="5" y="14" width="26" height="18" rx="3" fill="#fc4d78"/><rect x="3" y="10" width="30" height="8" rx="2" fill="#ff809c"/>
 <path d="M15 10H21V32H15Z" fill="#ffdb5a"/></g>`);
 const arrow=svg(32,32,'<path d="M6 17L16 7 26 17M16 7V26" fill="none" stroke="currentColor" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>');
 const moves=[-1,0,1].map((a,i)=>`<button type="button" data-slide="${a}" ${a?'data-turn="'+a+'"':""} aria-label="${["向左滑行","跳躍","向右滑行"][i]}">${arrow}</button>`).join("");
 field.innerHTML=`<section class="skiRun" data-state="ready" data-zone="0" aria-label="柴柴單板滑雪">
  <div class="winterSky" aria-hidden="true">
   <svg viewBox="0 0 840 200" preserveAspectRatio="none">
    <defs><linearGradient id="polar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ad77ff" stop-opacity="0"/><stop offset=".58" stop-color="#5ceeff" stop-opacity=".56"/><stop offset="1" stop-color="#83ffd7"/></linearGradient></defs>
    ${rep(121,i=>{
     const x=i*7,y=99+Math.sin(i*.075)*40+Math.cos(i*.129)*13;
     return `<path d="M${x} ${y}l35 ${-75-18*Math.sin(i*7)}" stroke="url(#polar)" stroke-width="9" opacity="${.41+.23*Math.sin(i*2)}"/>`
    })}
   </svg>
   ${skyBursts()}
  </div>
  <canvas id="piste" aria-label="左右拖曳自由轉向，往上滑跳躍。也可以用鍵盤方向鍵或下方按鈕。"></canvas>
  <button class="round" id="skiPause" aria-label="暫停滑雪">${svg(24,24,'<path d="M8 5V19M16 5V19" style="stroke-width:4"/>')}</button>
  <button id="skiBack" data-go="-2"><span>‹</span> 回小島</button>
  <div class="skiTitle">
   <div lang="en">Snowboard Quest</div>
   <h2>柴柴單板滑雪</h2>
   <p><span>↔</span> 拖曳閃避　<span>↑</span> 上滑跳躍<br>粉紅跳台搶金禮　藍圈拿護盾</p>
  </div>
  <div class="skiStart">
   <button class="cta" id="startSki">${giftIcon}出發撿禮物</button>
   <p>${progress.snowPoints?"最高 "+progress.snowPoints.toLocaleString()+" 分　·　":""}全程 ${Ski.END.toLocaleString('en-US')} 公尺　·　約 2 分 20 秒<br><strong>滑到終點拿雪松，收集禮物拚星星</strong></p>
  </div>
  <div class="skiSack">${giftIcon}<b id="skiScore">0</b><small id="skiNext">/ ${Ski.silver} ★★</small></div>
  <div class="skiTrip">
   <div><span id="skiPlace">${Ski.names[0]}</span><span id="skiLeft">還有 ${Ski.END.toLocaleString('en-US')} m</span></div>
   <div class="skiBar"><i></i></div><span id="snowMission">${missionText(3)}</span>
  </div>
  <div class="skiStats" hidden><span id="skiPoints">0 分</span><span id="skiChain"></span><span hidden id="guard">✚ 護盾</span></div>
  <div id="skiCall" role="status" hidden></div>
  <div class="skiPad">${moves}</div>
 </section>`;
 const root=$(".skiRun"),canvas=$("#piste"),call=$("#skiCall"),score=$("#skiScore"),
 place=$("#skiPlace"),left=$("#skiLeft"),meter=$(".skiBar i"),controls=[...root.querySelectorAll("[data-slide]")];
 const surf=ShibaWorld.surface(canvas,330000),model=Ski.create(390,740);
 let hinted=-1,raf=0,last=0,t=0,count=0,finish=0,remaining=-1,cueUntil=0,dirty=true;
 function resize(){
  const rect=canvas.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height);
  model.resize(w,h);surf.resize(w,h);dirty=true
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 life.cleanup=()=>{cancelAnimationFrame(raf);observer.disconnect();surf.dispose(model.scene)};
 function say(text,duration,style=""){
  call.hidden=false;call.textContent=text;call.dataset.kind=style;cueUntil=t+duration
 }
 function launch(){
  if(root.dataset.state!=="ready")return;
  root.dataset.state="count";count=2;
  say("2",1,"number");tone(659)
 }
 function pause(){
  if(!r.active||popup.open)return;
  stopInput();
  showBox(`<h2 id="modal-title">雪道休息站</h2><p>${Ski.names[r.section]}　·　${Ski.clock(r.t)}<br>已收集 ${r.gifts} 份禮物，還有 ${Math.ceil(Ski.END-r.m)} 公尺。<br>到終點拿雪松・${Ski.silver} 份兩星・${Ski.gold} 份三星</p>
   <button id="resumeSki" class="cta" data-close>繼續滑雪</button>
   <div class="back"><button class="textbutton" data-go="3">重新開始</button><button class="textbutton" data-go="-2">回小島</button></div>
   <div class="back"><button class="textbutton" id="skiAssist">略過本關</button></div>`,"pause");
  $("#skiAssist").onclick=askAssist
 }
 $("#startSki").onclick=launch;$("#skiPause").onclick=pause;
 document.addEventListener("visibilitychange",()=>{last=0;if(document.hidden)pause()},{signal});
 window.addEventListener("blur",pause,{signal});
 popup.addEventListener("close",()=>{last=0},{signal});
 let goldRun=0,bars=0;
 function challenge(kind){
  if(kind==="launch")goldRun=0;
  if(kind==="air"&&r.takeoff)goldRun++;
  if(kind==="clearBar"&&r.section===2)bars++;
  const id=3+r.section;
  const met=[r.streak>=8,goldRun>=3&&!!r.takeoff,bars>=2][r.section];
  if(met&&awardPrize(id))say("解鎖 "+challenges[id][2]+"！",1.8,"gold");
  const n=[r.streak,goldRun,bars][r.section];
  $("#snowMission").textContent=missionText(id,n?" ("+n+"/"+[8,3,2][r.section]+")":"")
 }
 function event(kind){
  if(["halo","gift","air","hit","save"].includes(kind)){
   $(".skiStats").hidden=false;
   $("#guard").hidden=!r.shield;
   $("#skiPoints").textContent=r.points.toLocaleString()+" 分";
   $("#skiChain").textContent=r.streak?"連收 "+r.streak+(r.streak>=8?" ×"+Math.min(3,1+Math.floor(r.streak/8)):""):""
  }
  switch(kind){
   case "halo":say("護盾就緒！",.96,"zone");chord([594,784,1175]);break;
   case "save":say("護盾擋下了！",.87,"gold");chord([988,697]);break;
   case "gift":case "air":{
    score.textContent=r.gifts;
    $("#skiNext").textContent=r.gifts<Ski.silver?`/ ${Ski.silver} ★★`:r.gifts<Ski.gold?`/ ${Ski.gold} ★★★`:"★★★";
    if(!reduced)score.animate?.([{transform:"scale(1.42)",color:"#ff8433"},{transform:"scale(1)"}],{duration:215});
    if(kind==="air"){if(!r.takeoff)say("金色禮物 +1",.7,"gold");chord([784,1047,1319],.065)}
    else tone([659,784,880,988,1047,1319][(r.gifts-1)%6],.28,0,.03);
    if(r.streak===8||r.streak===16)say("連收 "+r.streak+"・分數 ×"+(1+r.streak/8),1,"gold");
    break
   }
   case "section":
    root.dataset.zone=r.section;place.textContent=Ski.names[r.section];say(place.textContent,1.55,"zone");chord([523,659,784]);break;
   case "hit":
    say("減速！",.84,"bump");tone(247,.18);tone(165,.21,.091);break;
   case "launch":
    say(r.ramps%2===0&&!reduced?"360° 轉體！":"飛起來囉！",1.24,"zone");
    chord([523,659,784,1047],.072);break;
   case "jump":tone(523,.17);tone(784,.21,.066);break;
   case "end":
    root.dataset.state="finish";finish=1.8;say("抵達終點！",1.82,"zone");chord([784,880,988,1047]);break
  }
  challenge(kind)
 }
 function award(){
  const best=progress.snowPoints||0,stars=r.gifts>=Ski.gold?"★★★":r.gifts>=Ski.silver?"★★":"★";
  progress.skiBest=Math.max(progress.skiBest||0,r.gifts);progress.snowPoints=Math.max(best,r.points);
  win(false,`${stars}　禮物 ${r.gifts} / ${r.available}<br>跳台 ${r.ramps} / ${Ski.ramps.length}　·　${Ski.clock(r.t)}<br>${r.points.toLocaleString()} 分　最高連收 ${r.bestRun}${best&&r.points>best?"<br>刷新個人紀錄！":""}`)
 }
 function jump(){
  if(popup.open||document.hidden||!Ski.leap(r))return;
  event("jump");
  if(call.dataset.kind==="jump")call.hidden=true;
  if(!reduced)controls[1].animate?.([{transform:"scale(.86)"},{transform:"scale(1)"}],{duration:155})
 }
 const stopInput=ShibaWorld.steering(canvas,r,root.querySelectorAll("[data-turn]"),jump,()=>r.active&&!popup.open&&!document.hidden,signal);
 controls[1].onclick=jump;
 window.addEventListener("keydown",e=>{
  if(popup.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==="KeyP"||e.code==="Escape"){if(!e.repeat)pause();return}
  if(!r.active||!["ArrowUp","KeyW","Space"].includes(e.code))return;
  e.preventDefault();if(!e.repeat)jump()
 },{signal});
 function updateTrip(){
  const distance=Math.ceil(Ski.END-r.m);
  if(distance===remaining)return;
  remaining=distance;
  left.textContent="還有 "+distance.toLocaleString("en-US")+" m";
  meter.style.width=(100*r.m/Ski.END)+"%";
  const ramp=Ski.ramps[r.nextRamp];
  if(r.active&&!r.jump&&ramp&&hinted!==r.nextRamp&&ramp.m-r.m<r.speed*2.03&&ramp.m-r.m>9){
   hinted=r.nextRamp;say(ramp.x>0?"← 護盾　跳台 →":"← 跳台　護盾 →",1.37,"gold")
  }
  // Show the jump cue only when a swipe will now clear the rail.
  if(!r.active||r.jump>0)return;
  for(let i=r.first;i<r.items.length;i++){
   const o=r.items[i],gap=o.m-r.m;
   if(gap>.8*r.speed)break;
   if(o.type==="bar"&&gap>.19*r.speed&&!o.hit){
    if(call.hidden||call.dataset.kind!=="jump")say("↑ 上滑跳躍",gap/r.speed,"jump");
    break
   }
  }
 }
 function draw(now){
  if(!life.active)return;
  raf=requestAnimationFrame(draw);
  const dt=last?Math.max(0,Math.min((now-last)*.001,.15)):0;
  last=now;
  if(popup.open||document.hidden){stopInput();if(!dirty)return}
  else{
   t+=dt;
   if(!call.hidden&&cueUntil<=t)call.hidden=true;
   if(count>0){
    const before=count;count=Math.max(0,count-dt);
    if(count===0){
     root.dataset.state="run";r.active=true;say("出發！",.67,"zone");chord([784,1047],.088)
    }else if(before>1&&count<=1){say("1",1,"number");tone(659)}
   }else if(r.active){
    Ski.step(r,dt,event);updateTrip()
   }else if(r.done){
    finish-=dt;
    if(finish<=0){award();return}
   }
  }
  const turn=r.done?Math.min(1,(1.8-finish)/.92):root.dataset.state==="ready"?1:Math.max(0,count-1);
  const front=reduced?Math.round(turn):turn*turn*(3-2*turn);
  model.sync(r,t,front,reduced);surf.render(model.scene,model.cam);dirty=false
 }
 raf=requestAnimationFrame(draw)
}
