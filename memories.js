"use strict";
// Four watercolor stories. Each quadrant of the atlas holds four poses.
// Coordinates of eyes, windows, light and water are local to each painted shot.
const Memories=(()=>{
 const titles=["熱海花火大會","大溪陽台的下午茶","富基漁港的午餐","聖誕夜的沙發"];
 const pair="柴犬女孩和藍眼睛的黑白賓士貓男孩";
 const descriptions=[
  pair+"並肩坐在熱海灣看煙火，花火倒映在海面上。",
  pair+"在大溪飯店陽台的藤編圓躺椅上，吃草莓蛋糕、喝冰飲。",
  pair+"在富基漁港的海景餐廳靠窗對坐，午餐有龍蝦、螃蟹、鮮蝦和干貝。",
  "雪花飄過窗外，"+pair+"靠在沙發上，旁邊的矮腳花器裡，粉紫色小玫瑰和綠葉排成三角形。"
 ];
 const lengths=[11.1,8.4,8.3,8.4],tau=2*Math.PI;
 const {sin,cos,abs,max,min,sqrt}=Math,clamp=x=>max(0,min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const ramp=(t,start,d=.44)=>ease((t-start)/d);
 const pulse=(t,start,end,d=.44)=>ramp(t,start,d)-ramp(t,end,d);
 const white="#fff8e4";
 const paths=new Map();
 function pathOf(data){
  if(!paths.has(data))paths.set(data,new Path2D(data));
  return paths.get(data)
 }
 // Opening over the bay, a soft exchange of light in the close-ups, then
 // three symmetrical volleys. Timing and size also govern the soundtrack.
 const colors={
  bay:["#ff729b","#ffbf54","#46ebf9","#4bff91","#ff9470","#c28dff"],
  gold:["#ff966d","#ffbf55","#fff2b6","#ffa845","#fff1ae","#ffc887"],
  snow:["#ff84ac","#ffe1a6","#7acbff","#97ffef","#ff98d1","#b8a2ff"]
 };
 // Seconds, x, height on the sky, radius, ink, shell style.
 const displays=[
  [.72,398,126,104,0],[.96,167,173,89,1],[1.12,548,181,70,2],
  [1.57,287,102,81,3,"ring"],[1.91,89,222,56,4],[2.07,468,168,82,5],
  [2.42,206,144,104,0,"willow"],[2.54,544,104,88,3,"willow"],
  [2.94,330,122,116,1,"heart"],[3.14,91,129,66,2],[3.27,471,216,67,4],
  [3.92,511,175,77,2],[4.64,342,115,113,1],[5.59,155,162,77,5],[6.43,453,181,91,0],
  [7.24,118,174,88,0],[7.29,534,172,89,2],[7.54,309,126,111,1,"ring"],
  [7.98,218,143,96,5,"willow"],[8.02,432,143,96,5,"willow"],
  [8.38,71,106,63,1],[8.45,562,102,65,1],[8.7,320,118,102,4,"ring"],
  [9.04,145,124,117,3,"willow"],[9.09,499,124,117,3,"willow"],
  [9.29,237,185,76,1],[9.32,409,185,76,1],
  [9.56,76,204,72,0],[9.56,572,204,72,0],[9.72,324,108,116,0,"heart"],
  [9.91,165,91,77,2,"ring"],[9.94,483,91,77,2,"ring"]
 ];
 // [time, frequency, duration, level]. The music box follows the picture,
 // so a pause or an early exit also stops the next notes.
 function cues(i){
  const phrases=[
   [71,74,78,0,76,74,71,0,69,71,74,78,81,78,76,0,74,78,81,0],
   [72,76,79,81,0,79,76,0,74,77,81,84,0,81,79,76,72,0,0,0],
   [69,72,76,0,74,72,69,67,65,69,72,76,0,79,76,72,69,0,0,0],
   [67,72,76,0,74,72,71,0,69,72,77,0,76,74,72,67,72,0,0,0]
  ];
  const notes=[],step=(lengths[i]-.6)/20;
  const note=(at,n,len,amp)=>notes.push([at,440*2**((n-69)/12),len,amp]);
  phrases[i].forEach((n,j)=>{
   const t=.28+j*step;
   if(n){note(t,n,1.32,.027);note(t+.008,n+12,.52,.006)}
   if(j%4===0){
    const bass=[[43,40,38,45,43],[48,45,41,43,48],[45,40,41,43,45],[48,43,41,43,48]][i][j/4];
    note(t,bass,1.9,.021);note(t+.17,bass+7,1.32,.014)
   }
  });
  let previous=-1;
  if(!i)for(const [t] of displays){
   // A volley shares a single low thump to avoid clipping on phones.
   if(t-previous<.24)continue;
   previous=t;
   notes.push([t+.06,112,.47,.047],[t+.102,78,.69,.048]);
   for(let j=0;j<6;j++)notes.push([t+.12+j*.043,1399+585*sin(j*2+t),.08,.004])
  }
  return notes.sort((a,b)=>a[0]-b[0])
 }
 function studio(c,show){
  const inks=show==="gold"?colors.gold:show==="snow"?colors.snow:colors.bay;
  function layer(x,y,k,a,fn,sy=k){
   c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(k,sy);fn();c.restore()
  }
  function beam(x,y,r,col){
   const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+"00");circle(x,y,r,f)
  }
  function paint(p,col,s,w){
   if(col){c.fillStyle=col;c.fill(p)}
   if(s){c.lineWidth=w||2;c.strokeStyle=s;c.stroke(p)}
  }
  const shape=(p,...args)=>paint(pathOf(p),...args);
  function oval(x,y,w,h,col,a=0,edge,lw=2){
   c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
   if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
  }
  const circle=(x,y,r,col,stroke,width)=>oval(x,y,r,r,col,0,stroke,width);
  function stroke(col,w,...xy){
   c.beginPath();c.moveTo(xy[0],xy[1]);
   for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function arc(col,w,x,y,dx,dy,tx,ty){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(dx,dy,tx,ty);
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function glint(x,y,k,a,col=white){
   layer(x,y,k,a,()=>shape("M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10",col))
  }
  function heart(x,y,k,a,col){
   layer(x,y,k,a,()=>shape("M0 12C-3 9-17 2-14-7Q-10-17 0-7Q11-17 14-7C17 1 4 9 0 12",col,"#fff8d9",1.4))
  }
  function sweetHearts(t,begin,x,y){
   for(let i=0;i<4;i++){
    const u=(t-begin-i*.29)/1.54;if(u<=0||u>=1)continue;
    c.save();c.globalAlpha=sin(u*Math.PI)**.64;
    heart(x+sin(u*3+i*4)*(29+26*u),y-u*91,sqrt(u)*1.42,sin(i*25+u)*.28,i%2?"#ff8298":"#f33964");c.restore()
   }
  }
  function hanabi(t,lift,x,y,r,ink,style){
   const color=inks[ink];
   const age=t-lift;
   if(age<-.97||age>=1.92)return;
   c.save();c.globalCompositeOperation="lighter";
   if(age<0){
    const u=(1+age/.97),sy=y+(378-y)*(1-u)**2;
    const px=x-21*(1-u);
    for(let q=0;q<20;q++){
     c.globalAlpha=1-q*.049;
     circle(px-q*.171+sin(q*8)*1.15,sy+q*(1.02+3*(1-u)),2.28-q*.091,"#ffb654")
    }
    beam(px,sy,15,"#ff9f37db");c.restore();return
   }
   const u=age/1.92,f=1-Math.exp(-u*4.6),light=(1-u)**1.06;
   beam(x,y,1.4*r,color+"20");beam(x,y,22*light,color+"a0");
   const heartShell=style==="heart", ring=style==="ring";
   const willow=style==="willow"||(show==="gold"&&!style);
   const count=heartShell?76:ring?48:r<80?44:64;
   const behind=1-Math.exp(-max(0,u-.088)*4.6);
   const fall=willow?29:heartShell?11:18;
   for(let j=0;j<count;j++){
    const a=tau*j/count,outer=j%4!==0;
    const rad=ring||heartShell?r:r*(.942+.058*sin(j*67))*(outer?1:.56);
    const dx=heartShell?rad*sin(a)**3:rad*cos(a);
    const dy=heartShell?-rad*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*.061:rad*sin(a);
    const px=x+f*dx,py=y+f*dy+age*age*fall;
    const tint=outer||heartShell?color:inks[1];
    c.globalAlpha=light*(.72+.28*sin(j*87+age*19));
    if(heartShell&&age>.11){
     c.globalAlpha=light*.65;
     circle(px,py,4.3,color+"9a");
     circle(px,py,2.46,color);
     c.globalAlpha=light
    }
    if(willow||(!style&&j%3===1)){
     const alpha=c.globalAlpha;
     c.globalAlpha=alpha*(willow?.56:.35);
     arc(tint,willow?1.22:1,x,y,x+dx*f*.68,y+dy*f*1.07-8,px,py);
     c.globalAlpha=alpha
    }
    stroke(j%5?tint:white,1.86*light+.45,x+dx*behind,y+dy*behind+max(0,age-.16)**2*fall,px,py);
    circle(px,py,1.49*light+.36,white);
    if(j%5===0||show==="snow"&&j%3===1)glint(px,py,(show==="snow"?1.12:.71)*light,a,tint)
   }
   for(let j=0;j<22;j++){
    const w=r*(.15+.63*j/22)*f*abs(cos(9*j+t*.75));
    c.globalAlpha=light*(.18+.36*abs(sin(5*t+j*3)));
    stroke(color,1.76,x-w/2+18*sin(t*2+j*77),391+j*6.45,x+w/2+14*sin(t*2+j*77),391+j*6.45)
   }
   c.restore()
  }
  // Fan shells lift off along the breakwater in unison. Comets and the
  // golden willows above them leave curved trails, broken up on the water.
  function waterfront(t){
   c.save();c.globalCompositeOperation="lighter";
   const big=ramp(t,6.96,1.3);
   for(const launch of [.46,1.84,2.94,6.98,8.04,9.04,9.88]){
    const dt=t-launch;
    if(dt<0||dt>1.69)continue;
    for(let q=0;q<5;q++){
     const age=dt-.052*abs(q-2);
     if(age<0||age>1.46)continue;
     const x=60+q*130;
     const light=pulse(age,0,.76,.46)*(.52+.42*big);
     const lift=1-Math.exp(-age*3.25);
     c.globalAlpha=light;
     beam(x,373,56,"#ff9042c6");
     for(let j=-5;j<=5;j++){
      const a=j*.205,dx=sin(a)*lift*124,dy=cos(a)*lift*(119+27*big)-17*age*age;
      const color=inks[[0,4,1,2,5,3][5-abs(j)]];
      arc(color+"55",5.7,x,378,x+.4*dx,378-.83*dy,x+dx,378-dy);
      arc(j%2?"#fff4c3":color,1.53,x,378,x+.4*dx,378-.83*dy,x+dx,378-dy);
      circle(x+dx,378-dy,2.05,white)
     }
     for(let j=0;j<21;j++){
      const y=394+j*6.59,px=x+sin(t*6+j*17)*9,w=23+11*sin(7*t+j);
      c.globalAlpha=light*(.28+.15*cos(j*77+t*3));
      stroke(j%3?"#ff9050":"#ff589e",3.76,px-w,y,px+w,y)
     }
    }
   }
   if(big>0){
    for(let i=0;i<6;i++){
     const age=t-8.16-.15*(i%3),x=47+i*110,y=204+22*cos(i*3.3);
     if(age<0||age>2.94)continue;
     const amp=pulse(age,0,2.12,.76);
     c.globalAlpha=amp;
     beam(x,y,128,"#ff951737");beam(x,y,51,"#ffe6988a");
     for(let j=0;j<52;j++){
      const a=4.74+2.68*sin(j*3.89+i),r=(1-Math.exp(-age*2.9))*(87+29*cos(49*j));
      const xx=x+r*cos(a),yy=y+r*sin(a)+age*age*(13+8*sin(j*1.35));
      const cx=x+.68*r*cos(a),cy=y+r*sin(a)*1.11-15;
      const col=j%4?inks[1]:inks[0];
      c.globalAlpha=amp*(.26+.16*sin(t*12+j*44));
      arc(col,1.59,x,y,cx,cy,xx,yy);
      c.globalAlpha=amp*(.58+.4*cos(j*152+t*14));
      circle(xx,yy,1.1,"#fff7c7");
      if(j%3===0)glint(xx,yy,.42,0,col)
     }
    }
   }
   c.restore()
  }
  function steam(t,x,y){
   for(let i=0;i<4;i++){
    const u=(t*.414+i*.276)%1;
    c.save();c.globalAlpha=.53*sin(u*Math.PI);
    arc("#fffbec",3.25,x+18*sin(i*5+t+u),y-73*u,x+31*sin(i*5+t+u*4),y-73*u-22,x+24*sin(i*5+t+u*8),y-73*u-38);
    c.restore()
   }
  }
  function sparkle(x,y,t,size=1){
   const k=size*max(0,sin(t))**3;
   if(k<.03)return;
   beam(x,y,17*k,"#fff69daa");glint(x,y,1.04*k,.08*sin(t*3))
  }
  // Eyelids are drawn over the original eyes with curved, tapered lashes.
  function eyes(cat,t,at,points){
   const shut=pulse(t,at,at+.119,.083);
   for(const [x,y,w,h,a,dx=0] of points){
    layer(x,y,1,a,()=>{
     if(shut<.99)sparkle(dx,-h*.22,t*5+x*.004,.51*(1-shut));
     if(!shut)return;
     c.save();
     c.beginPath();c.ellipse(0,0,w*1.28,h*1.18,0,0,tau);c.clip();
     const mid=h*(-1.21+1.53*shut),edge=h*(-1.21+1.09*shut);
     const lid=c.createLinearGradient(0,-h,0,h);
     lid.addColorStop(0,cat?"#483437":"#e99144");lid.addColorStop(1,cat?"#624849":"#ffca80");
     c.beginPath();c.moveTo(-w*1.3,-2*h);c.lineTo(-w*1.3,edge);
     c.quadraticCurveTo(0,2*mid-edge,w*1.3,edge);c.lineTo(w*1.3,-2*h);c.closePath();c.fillStyle=lid;c.fill();
     if(shut>.74){
      c.fillStyle=lid;c.globalAlpha*=clamp((shut-.74)/.23);c.fillRect(-2*w,-h*2,4*w,h*4);
      for(let i=0;i<90;i++){
       const xx=(i*39.31%2-1)*w,yy=sin(i*96)*h;
       stroke(i%2?"#fff8db29":"#6d4a341d",1.4,xx,yy,xx+2.7,yy-1.4)
      }
     }
     c.beginPath();c.moveTo(-w,edge);c.quadraticCurveTo(0,2*mid-edge-h*.264,w,edge);
     c.quadraticCurveTo(0,2*mid-edge+h*.29,-w,edge);c.fillStyle=cat?"#211619":"#5f301e";c.fill();
     c.restore()
    })
   }
  }
  function petals(t,n=12){
   for(let j=0;j<n;j++){
    const u=(j*.483+t*(.115+.007*(j%5)))%1;
    const x=(j*137.7)%735-110+130*u+39*sin(8*u+j);
    layer(x,735*u-48,.48+.43*abs(sin(j*72)),4*u+j+sin(13*u+j),()=>{
     shape("M0 12Q-15 2-5-10L-1-7L2-12Q13-6 0 12","#ffb2bfc9","#fff1eaab",1.3);
     arc("#fff4d498",1,0,10,1,4,0,-4)
    },.21+.84*abs(sin(11*u+j)))
   }
  }
  function sparkleWater(t,left,top,w,h){
   for(let j=0;j<29;j++){
    const y=top+h*(j*13%29)/29,x=left+w*((j*7.313+t*.064)%1);
    const k=max(0,sin(t*3+j*4))**3;
    if(k>.02){
     oval(x,y,9*k,.95*k,"#fffecebb");if(j%3===0)glint(x,y,.78*k,.04)
    }
   }
  }
  function atami(shot,t,u){
   if(shot===0||shot===3){
    c.save();
    // A cut-out for the two silhouettes keeps distant firework reflections
    // behind the ears and yukata.
    const wide=shot===3;
    c.clip(pathOf(wide?"M0 0H640V518H453L402 417L419 376L383 309L355 328L315 317L307 351L287 315L237 350L219 403L238 436L192 518H0Z":"M0 0H640V467H445L412 414L434 331L362 342L334 321L321 365L301 312L258 333L212 326L207 403L224 450L162 468H0Z"));
    layer(0,0,1,0,()=>{
     waterfront(t);displays.forEach(s=>hanabi(t,...s))
    },wide?1.025:.8);
    sparkleWater(t,100,wide?410:321,520,102);c.restore()
   }else{
    const pts=shot===1?[[173,255,22,18,-.23,3],[262,227,18,18,-.24,-2],[391,248,24,22,.27,4],[491,279,23,22,.27,0]]:[[246,284,25,15,-.25,8],[429,265,29,17,-.29,-7]];
    eyes(false,u,.56,pts.slice(0,pts.length/2));
    eyes(true,u,1.11,pts.slice(pts.length/2));
    displays.forEach(([lift,x,y,r,ink])=>{
     const col=inks[ink];
     const f=pulse(t,lift,lift+.32,.17);
     if(f>.01){
      beam(x,0,403,col+Math.round(105*f).toString(16).padStart(2,"0"));
      pts.forEach(([a,b,,,,dx],j)=>{
       const blink=j>=pts.length/2?1.11:.56;
       if(u<blink||u>blink+.21)beam(a+dx+4,b-7,10*f,col+"82")
      })
     }
    });
    if(shot===2){
     sweetHearts(u,.09,324,231);
     // A loose cherry petal pauses on her nose, then lifts in the sea breeze.
     const rest=ramp(u,0,.59),fly=ramp(u,.93,.79);
     layer(173+146*rest+234*fly,128+150*rest-321*fly+.91*sin(6*u),.79,1.54*rest+6.02*fly,()=>{
      shape("M2 12Q-14 0-6-11L-2-8L0-12Q15-6 2 12","#ffb7b1","#ed8a8e",1.25);
      arc("#fff3d6",1.43,2,9,6,1,0,-8)
     })
    }
   }
   petals(t,shot===0||shot===3?13:8)
  }
  function accents(x,y,t,angle){
   const k=pulse(t,.08,.56,.33);
   if(k<.02)return;
   layer(x,y,k,angle,()=>{
    for(let j=-1;j<=1;j++){
     const a=j*.61,l=j?23:33;
     stroke("#ff9855",7,13*cos(a),13*sin(a),l*cos(a),l*sin(a));
     stroke("#fff6b1",4,13*cos(a),13*sin(a),l*cos(a),l*sin(a))
    }
   })
  }
  function bubbles(x,y,u,angle){
   layer(x,y,1,angle,()=>{
    for(let j=0;j<7;j++){
     const f=(.75*u+j*.143)%1;
     circle(20*sin(j*4+5*f),-78*f,1+2.9*sin(f*Math.PI),"#fffbecc9")
    }
    for(let j=0;j<2;j++){
     const f=(u*1.8+j*.29)%1;
     circle(0,-86-f*48,2.7,"#fffce0ee")
    }
   })
  }
  // A short hand-inked lick. The root stays inside the painted mouth while
  // the rounded tongue reaches out, curls and returns under its own curve.
  function taste(x,y,angle,reach,u){
   const k=pulse(u,.26,.55,.24)+.77*pulse(u,1.03,1.24,.22);
   if(k<.008)return;
   const r=12+reach*k,lift=-7*sin(k*Math.PI);
   layer(x,y,1,angle+.07*sin(10*u),()=>{
    c.globalAlpha*=Math.min(1,k*3);
    const ink=c.createLinearGradient(0,-12,0,11);
    ink.addColorStop(0,"#ffb49a");ink.addColorStop(.56,"#f98d7b");ink.addColorStop(1,"#cf6959");
    c.beginPath();c.moveTo(-6,-7);
    c.bezierCurveTo(0,-16,r*.47,-11+lift,r,-9+lift);
    c.bezierCurveTo(r+12,-5+lift,r+8,7+lift,r-1,9+lift);
    c.quadraticCurveTo(r*.51,15,-7,9);
    c.fillStyle=ink;c.fill();c.strokeStyle="#9d503ac7";c.lineWidth=1.42;c.stroke();
    arc("#bb5d557d",1.16,-2,0,r*.55,2+lift,r-3,lift-1);
    arc("#ffd6b5c9",1.74,r*.68,lift-7,r-2,lift-8,r+1,lift-6);
    for(let j=0;j<26;j++)circle((j*.62%1)*r,6*sin(j*4)+lift*.7,.8,"#ffe7c449")
   })
  }
  function balcony(shot,t,u){
   petals(t,7);
   if(!shot||shot===3){
    sparkleWater(t,485,shot===3?226:169,147,36);
    if(shot===3)sweetHearts(u,0,369,158);
    else [233,378].forEach((x,i)=>sparkle(x,477,t*5+i*2,1.4))
   }
   if(shot===1){
    eyes(true,u,.95,[[407,212,22,17,.52,3],[495,241,23,16,.24,-1]]);
    taste(448,281,.18,15,u);accents(209,253,u,2.1);
    for(let j=0;j<8;j++){
     const f=(u-j*.128)*1.36;if(f<0||f>1)continue;
     oval(277+79*f*sin(j*9),270+154*f*f,5*(1-f),4*(1-f),"#ffcf6b",f*4,white,1.5)
    }
    sparkle(472,279,u*6,1.26)
   }
   if(shot===2){
    eyes(false,u,1.31,[[211,236,22,14,-.22,1],[291,206,15,15,-.46,-2]]);
    eyes(true,u,.53,[[406,233,20,16,.5,2],[487,256,22,15,.22,0]]);
    bubbles(271,414,u,.07);bubbles(405,426,u,.194);
    sparkle(233,346,u*5,1.61);sparkle(460,359,u*4+2,1.35)
   }
  }
  function feast(shot,t,u){
   const wide=!shot||shot===3;
   sparkleWater(t,wide?251:308,wide?199:209,wide?151:65,60);
   for(let j=0;j<3;j++){
    const x=163+u*63-j*59,y=43+17*j+6*sin(3*t+j),k=6+cos(j)*2;
    const tip=y-4*sin(6*t+j);
    arc("#fdfbf0",2.35,x-k,tip,x-3,y-2,x,y+2);
    arc("#fdfbf0",2.35,x+k,tip,x+3,y-2,x,y+2)
   }
   if(shot===1){
    eyes(false,u,.99,[[180,248,23,15,-.26,3],[254,211,14,15,-.46,0]]);
    eyes(true,u,.47,[[435,247,17,17,.53,2],[510,273,22,15,.21,0]]);
    taste(224,286,3.86,6,u);accents(298,296,u,-.51);sparkle(279,310,u*5.2,1.2)
   }else if(shot===2){
    eyes(false,u,.72,[[195,251,23,16,-.2,3],[257,216,12,15,-.38,0]]);
    steam(t,444,285);accents(489,286,u,-.13);sparkle(396,304,u*5.4,1.47)
   }else if(shot===3)sweetHearts(u,.06,321,213);
   steam(t,128,wide?457:493);steam(t,wide?420:511,wide?449:494)
  }
  function livingRoom(shot,t,u){
   const [x,w,h]=[[170,327,165],[174,328,91],[230,400,51],[162,300,165]][shot];
   for(let j=0;j<59;j++){
    const v=(j*.361+t*(.236+.04*cos(j)))%1;
    const left=x+15+(j*13.54%1)*(w-30)+14*sin(4*v+j);
    circle(left,h*v,1.3+2*abs(sin(j*14)),"#fffef5cc")
   }
   const lights=[[[61,51],[96,134],[106,246],[24,168],[606,50]],[[45,9],[25,173],[106,91],[574,25]],[[26,36],[143,29],[94,79]],[[73,51],[111,133],[31,156],[55,217],[604,33],[556,63]]][shot];
   lights.forEach(([a,b],j)=>{
    const k=sin(t*3+j*14);
    beam(a,b,42+19*k,"#ffb93277");sparkle(a,b,t*3+j,1.31)
   });
   if(shot!==2){
    const y=shot===1?221:251;
    beam(628,y,118+15*sin(t*7)+11*sin(t*17),"#ffb840a6");
    for(let j=0;j<6;j++){
     const r=(t*.96+j*.171)%1;
     circle(615+21*sin(t*4+j),y+11-66*r,2.6*(1-r),"#fff8acbc")
    }
   }
   if(shot===1){
    eyes(false,u,.49,[[217,233,20,12,-.22,2],[276,209,12,13,-.43,0]]);
    eyes(true,u,1.16,[[344,225,13,14,.38,-2],[404,249,18,12,.22,-5]])
   }
   if(shot===2){
    eyes(false,u,1.24,[[226,266,28,17,-.3,2],[325,206,16,19,-.49,0]]);
    sweetHearts(u,-.14,359,153)
   }
   if(shot===3){
    for(let j=0;j<3;j++){
     const f=(u-.47*j)/1.44;if(f<0||f>1)continue;
     layer(421+23*f+10*sin(f*6),229-93*f,sin(Math.PI*f)*(.7+.4*f),-.2,()=>{
      stroke("#af615a",6,-8,-7,8,-7,-8,7,8,7);stroke(white,3.5,-8,-7,8,-7,-8,7,8,7)
     })
    }
   }
  }
  const cuts=[[0,3.68,5.39,7.25],[0,2.02,4.02,6.12],[0,2.14,4.11,6.15],[0,2.05,3.96,5.98]];
  const effects=[atami,balcony,feast,livingRoom];
  return function draw(i,t,bg,width){
   c.save();c.setTransform(width/640,0,0,width/640,0,0);
   c.lineCap="round";c.lineJoin="round";
   const starts=cuts[i],shot=starts.filter(time=>time<=t).length-1,u=t-starts[shot];
   const duration=(starts[shot+1]||lengths[i])-starts[shot];
   if(bg?.width){
    const w=bg.width/4,h=bg.height/4;
    // Move a single virtual camera. The inked outlines retain their shape.
    const k=1+.055*(shot===3?1-ease(u/duration):ease(u/duration));
    layer(320*(1-k),310*(1-k),k,0,()=>{
     const a=(i%2)*2+shot%2,b=(i>>1)*2+(shot>>1);
     c.drawImage(bg,a*w+3,b*h+3,w-6,h-6,0,0,640,640);
     effects[i](shot,t,u)
    });
    const curtain=1-min(ramp(u,0,.127),shot===3?1:ease((duration-u)/.123));
    if(curtain>0){c.globalAlpha=.34*curtain;c.fillStyle=i?"#fff5da":"#25274a";c.fillRect(0,0,640,640)}
   }
   c.restore()
  }
 }
 return {studio,titles,lengths,descriptions,cues}
})();
