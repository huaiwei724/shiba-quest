"use strict";
// Four animated greeting cards drawn in ink on a 640-unit stage.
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
  // Atami Bay • relief-printed silhouettes and a fixed screen of paper fibres.
  // Everything below is local to a studio. One tile is reused across frames.
  let atamiPaper;
  function inkPaper(){
   if(!atamiPaper){
    const n=320,o=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(n,n):
     typeof document!=="undefined"?document.createElement("canvas"):new c.canvas.constructor(n,n);
    o.width=o.height=n;
    const g=o.getContext("2d"),d=g.createImageData(n,n);
    let seed=1747;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<d.data.length;i+=4){
     const light=rnd()>.53;
     d.data[i]=light?255:20;d.data[i+1]=light?224:20;d.data[i+2]=light?179:52;
     d.data[i+3]=rnd()**4*(light?30:46)+(rnd()>.987?76:0)
    }
    g.putImageData(d,0,0);
    for(let j=0;j<2200;j++){
     const x=rnd()*n,y=rnd()*n;
     g.strokeStyle=j%2?"#ffedbf26":"#111a3629";g.lineWidth=.5+rnd()*.64;
     g.beginPath();g.moveTo(x,y);g.lineTo(x+1.65*rnd(),y-rnd()*2);g.stroke()
    }
    atamiPaper=o
   }
   for(let x=0;x<640;x+=320)for(let y=0;y<640;y+=320)c.drawImage(atamiPaper,x,y,320,320)
  }
  function inkSakura(x,y,r,a,petal="#ffb0a1",edge="#ffe5bb",detail=true){
   layer(x,y,r/10,a,()=>{
    for(let j=0;j<5;j++){
     c.rotate(tau/5);
     shape("M0 1C-6-3-5-9-1.5-10L0-8L1.6-10Q7-8 3-2L0 1",petal,edge,.53);
     if(detail){
      stroke("#df7776",.55,0,0,-1.8,-4.2,0,-1,.9,-5.5);
      circle(.9,-5.5,.49,"#ffdf99")
     }
    }
    circle(0,0,2.46,"#f5b048");circle(-.46,-.54,1.36,"#ffe7a4")
   })
  }
  // The same model works for the reverse angle and three-quarter portraits.
  // Local x points towards a companion. 'turn' runs from 0 front to 1 profile.
  function inkHead(cat,t,turn,shut,joy,back=false,flash=0){
   const dark="#171a33",gold="#ffd398",cream="#ffe4bc",fur=cat?"#17192d":"#e28642",
    shade=cat?"#101328":"#bd562f",lit=cat?"#343455":"#ffac57";
   const p=turn,d=back?0:p;
   const outline="M-53-22C-49-43-28-52-5-52Q26-54 44-36C56-25 60-10 58 4Q64 13 60 21L57 19Q57 26 51 30C40 46 18 50-4 50C-27 50-55 40-59 23L-64 25L-61 16L-65 16Q-62 5-58 1Q-59-11-53-22Z";
   const ear=(side)=>{
    const far=side>0?d:0,near=side<0?d:0;
    layer(side*(37-5*far-12*near),-32+8*far,side*(1-.5*far),side*(.025*sin(t*4+side*5)+.12*p),()=>{
     shape("M-22-14Q-15-24-1-39C5-45 9-48 13-40Q23-13 18 16L-10 13Z",fur,gold,1.65);
     if(back){
      shape("M2-36Q10-45 11-36Q21-10 16 3Q12-24 2-36",lit);
      stroke(gold,.82,-11,-25,1,-37,6,-40)
     }else{
      shape("M-14-12Q-3-29 7-35Q15-27 14-1Q-1-9-14-12",cat?"#b26763":"#af4d36");
      shape("M-11-11Q0-25 7-30L9-18L6-21L10-8Q1-8-11-11",cat?"#f2aa96":"#ffb988");
      stroke(cream,1.04,8,-6,12,-12,11,-7,16,-10)
     }
    },1-.13*far)
   };
   ear(1);ear(-1);
   shape(outline,fur);
   shape("M-52-27Q-59-11-58 1L-65 16L-61 16L-64 25L-59 23C-55 40-27 50-4 50C18 50 40 46 51 30Q57 26 57 19L60 21Q64 13 58 4Q60-11 51-28M-22-49Q-5-55 21-49",null,gold,1.65);
   c.save();c.clip(pathOf(outline));
   shape("M-65 0Q-50 34-10 36Q39 42 69 5V59H-75",shade);
   shape("M-57-10Q-51-43-13-48Q-46-37-57-10",lit);
   if(!cat)shape("M-62 13Q-58 21-51 21L-54 18Q-37 31-19 33L-28 29Q6 39 40 27Q54 22 63 10L54 53H-67",cream);
   if(!back){
    layer(43*p,0,1-.16*p,0,()=>{
     if(cat)shape("M-148 17C-93-27-59 14-25 5Q-13 3-9-11Q-3-38 3-28Q8-23 11-10Q13 3 30 5L91-1L88 64L-150 64Z",cream);
     else shape("M-151-1C-107 14-72-26-31 8Q-18 11-9 3Q-2-2 6 1Q21 9 25 10Q36 12 48 1L96 0L99 54H-153",cream);
    });
    const eye=(x,side)=>{
     const far=side===1?1-ease((p-.49)/.36):1;
     if(far<.02)return;
     layer(x,-6-1.55*side*p,far,-.09*side,()=>{
      if(!cat)oval(-side*2,-12,6,3.12,cream,.18*side);
      else arc("#ffe3b69b",.87,-6,-12,-1,-14,4,-12);
      if(shut<.83){
       layer(0,-.3,1,0,()=>{
        oval(0,0,cat?6.2:5.45,cat?7.24:6.5,cat?"#81cee6":dark,0,dark,1.12);
        if(cat){
         oval(.65,-.6,3.42,5.33,"#122344");
         arc("#c4f0ff",1,-4,3,-2,7,2,5.2)
        }
        circle(-1.54,-2.57,1.24,"#fff1c9");
        if(flash>.1)circle(2.2,1.45,.88+flash,"#ffe9aa")
       },1-shut)
      }else arc(cat?"#faddb5":dark,1.98,-5,1,0,-3,5,1);
      oval(side*8,13.8,8.3,4.52,cat?"#eb89738f":"#ed805e9d",-.13*side);
      for(let i=-1;i<=1;i++)stroke("#e5655369",.83,side*8+3*i-1,15,side*8+3*i+1,12)
     },1)
    };
    eye(-24+50*p,-1);eye(24+36*p,1)
   }
   c.restore();
   // Keep the ear roots continuous with the crown.
   if(!back){
    layer((cat?61:62)*p,8-1.7*p,1-.31*p,0,()=>{
     if(p>.34)oval(-6,8,14*ease((p-.34)/.48),11,cream);
     shape(cat?"M-5 1Q-7-4 0-3Q7-3 5 1Q0 7-5 1":"M-7 1Q-9-5-1-5Q8-6 7 1Q4 6 0 6Q-4 6-7 1",cat?"#b76052":dark);
     oval(-2,-2,1.71,.87,cat?"#ffceb0":"#fbd09cbd",-.16);
     stroke(dark,1.29,0,5,0,9);
     if(joy>.02){
      layer(-3,11,1,0,()=>{
       shape("M-7 0Q-1 1 6-1Q3 11-3 7Q-7 6-7 0",dark);
       shape("M-5 4Q-2 2 3 4Q-1 10-5 4","#ee8b7d")
      },joy)
     }
     shape("M-13 8Q-8 15 0 9Q4 13 8 8",null,dark,1.55)
    });
   }
   if(cat){
    for(const side of [-1,1])if(side<0||p<.4||back){
     for(let j=-1;j<=1;j++)arc("#ffda9dd1",1.03,side*51,14+5*j,side*63,12+8*j,side*(77-abs(j)*4),12+12*j)
    }
   }else{
    layer(-49+7*d,-27-4*p,1,.09*sin(t*3.4),()=>{
     shape("M0 4Q-24 0-20-16Q-5-16 0 4M-1 5Q-21 23-25 9Q-18 1-1 5","#467673",cream,.83);
     inkSakura(-11,8,9,-.14,"#ffdbb2");
     inkSakura(11,-12,8,.38,"#f5827c");
     inkSakura(0,-1,17,.1,"#ffaaa2");
     for(let i=0;i<2;i++)layer(i*6-7,10,1,.12*sin(t*3.9+i),()=>{
      stroke(gold,1.03,0,0,0,16+6*i);circle(0,16+6*i,2.23,cream)
     })
    })
   }
   for(let i=0;i<4;i++)stroke(cat?"#ffddab55":"#ffdf9b9d",.83,-9+i*6,-44-i%2*2,-12+i*6,-40);
   if(flash>.02){
    c.save();c.globalAlpha*=flash*.7;arc("#ffe7b6",2.02,-21,-49,1,-54,21,-48);c.restore()
   }
  }
  function inkRobe(cat,t,back){
   const base=cat?"#273660":"#d76862",edge="#fac98b",fold=cat?"#121e3d":"#aa4147",light=cat?"#526080":"#f59077";
   const coat="M-34 31Q-48 46-52 62Q-64 75-69 99Q-70 108-62 112Q-70 130-76 149Q-86 180-61 186Q-22 195 42 190Q81 189 75 161Q70 129 61 115Q72 113 68 98Q65 78 52 63Q44 43 30 30Z";
   shape(coat,base,edge,1.64);
   c.save();c.clip(pathOf(coat));
   shape("M-76 95Q-58 103-49 77Q-44 113-62 134Q-78 170-43 174Q20 192 81 156L83 199H-87M43 70Q48 94 70 104Q60 128 53 112Z",fold);
   shape("M-55 56Q-33 43 35 52Q5 59-12 81Q-23 99-28 112L-45 93L-46 78L-71 103",light);
   if(cat){
    for(let j=0;j<7;j++)for(let i=-3;i<4;i++){
     const x=i*30+(j%2)*15,y=64+18.75*j;
     for(let q=0;q<3;q++){
      const r=14-4*q;
      arc("#ebd19598",1.02,x-r,y+2,x,y-2*r,x+r,y+2)
     }
     circle(x,y,2,"#b9c6bb89")
    }
   }else{
    for(let i=0;i<30;i++){
     const x=(i%5-2)*32+sin(i*7)*10,y=56+Math.floor(i/5)*23+cos(i*26)*7;
     if(i%3)inkSakura(x,y,7+2*cos(4*i),i,i%2?"#ffdbc0":"#ffafa1","#ffce95",false);
     else{oval(x,y,2.5,5,"#ffc08f",i);oval(x+7,y-3,3,5.4,"#ffcca2",i+1)}
    }
   }
   shape("M-52 49Q0 71 48 47L37 24H-45",cat?"#111a34":"#ae3542",edge,1.5);
   if(!back){
    shape("M-39 41L-11 70L-1 62L-25 34ZM-45 98L26 37L40 44L-24 99Z",cat?"#415077":"#ba464b",edge,1.37);
    stroke("#ffecbe",1.61,-36,96,25,44)
   }
   shape("M-65 101Q0 89 62 101L67 126Q0 116-65 126Z",cat?"#be8054":"#e6953f",fold,2.2);
   shape("M-64 103Q-9 91 61 103L63 116Q16 109-62 118Z",cat?"#f7c48f":"#ffcd6f");
   arc("#fff1be",1.63,-64,111,-4,99,65,110);
   shape("M-13 96L-11 120L10 119L11 96Z",cat?"#e1a471":"#e89135",edge,1.4);
   arc(edge,1.15,-61,112,-48,106,-48,83);
   arc(edge,1.15,61,111,46,105,46,84);c.restore();
   if(!cat&&back){
    for(let j of [-1,1])layer(0,106,j,.021*sin(3*t),()=>{
     shape("M0 2L18 2L39 28L25 26L17 35Z","#ef923f","#a64433",1.33);
     shape("M0-7C18-21 38-25 39-11L38 9Q38 20 24 17L3 7Z","#ffc867","#9f4029",1.75);
     shape("M6 1Q26-7 33-4Q29-2 10 4L33 12Q20 12 6 6","#eb8938");
     arc("#fff0a4",2,7,-8,28,-20,35,-16)
    },1);
    shape("M-10 97Q0 92 10 97L11 116Q0 119-11 115Z","#ffda7b","#ac4d32",1.42)
   }
  }
  function inkTail(cat,t){
   if(cat){
    layer(29,184,1,.079*sin(2.66*t-.6),()=>{
     shape("M0 5C49 10 95-16 98-64C102-116 55-139 55-108C55-96 73-104 75-76Q83-4 0-9","#171a30","#ffd498",1.67);
     shape("M61-109C63-124 99-110 94-58Q91-103 61-109","#353550");
     arc("#ffcc8077",1.08,91,-45,88,-20,65,-11)
    })
   }else{
    layer(-50,150,1,.126*sin(t*3.1),()=>{
     shape("M15 39C-46 50-66-31-13-43C42-54 54 8 25 17C0 25-12 0 6-8Q-10-9-11 7Q-12 30 17 38","#e68239","#ffe1a8",1.9);
     shape("M17 39C-26 45-46 9-30-19Q-17-40 10-34Q-31-27-17 14Q-11 31 17 39","#ffdcad");
     shape("M6-8Q21-13 14 3Q28 0 26-15Q20-38-14-34C8-47 37-33 35-7Q32 20 14 17Q-7 10 6-8","#ffca82");
     arc("#ffefb8",1.57,-28,-33,-1,-54,23,-31)
    })
   }
  }
  function inkTown(t,h){
   const light="#ffd390",n="#141c3c";
   const under=c.createLinearGradient(0,h-167,0,h);
   under.addColorStop(0,"#24274900");under.addColorStop(1,"#714258");
   c.fillStyle=under;c.fillRect(0,h-167,640,167);
   layer(0,h,1,0,()=>{
    shape("M0-128C36-122 66-93 91-95Q129-97 193-49Q223-45 250-28Q287-15 342-3L640-5V9H0Z","#2c345d","#936676",1.16);
    shape("M0-95Q34-104 69-76Q102-62 136-69Q186-68 229-24Q261-12 337 1H0Z",n);
    for(let i=0;i<42;i++){
     const x=(i*69.187)%263,w=6+9*abs(sin(i*51)),y=-(.12+.19*abs(sin(i*41)))*(264-x);
     c.fillStyle=i%3?"#1d2446":"#323457";c.fillRect(x,y,w,-y+2);
     stroke("#c78966",.79,x,y,x+w,y);
     for(let j=0;j<6;j++){
      const q=x+2+j%3*(w-4)*.43,z=y+4+5*Math.floor(j/3);
      if(z<0&&cos(j+3*i)>-.44)stroke(j%2?"#ffc078":"#ffe3a9",1.62,q,z,q+1.36,z)
     }
    }
    // Atami Castle on the ridge.
    layer(102,-71,.77,0,()=>{
     stroke(light,1.4,0,-41,0,-60);
     circle(0,-61,1.52,light);
     for(let j=0;j<4;j++){
      layer(0,-j*12,1-.155*j,0,()=>{
       c.fillStyle="#eac188";c.fillRect(-19,-9,38,11);
       for(let k=-2;k<=2;k++)stroke(n,2,k*7,-6,k*7,-3);
       shape("M-27-8Q-12-11 0-19Q14-10 27-8Q11-6-27-8",n,light,1.35)
      },1)
     }
    });
    for(let j=0;j<114;j++){
     const x=243*((j*.38197)%1),y=-(258-x)*(.079+.257*abs(sin(j*72.85)));
     circle(x,y,.48+.8*abs(cos(j*3)),j%2?"#ffd589":"#ffc97b");
     if(j%14===0)glint(x,y,.42,0,"#ffdba1")
    }
    shape("M0-7Q100-3 213-9L266-5Q324-10 362-2H640V3H0",n);
    for(let j=0;j<52;j++){
     const x=j*7.15;
     circle(x,-4+sin(j*.1)*2,1.06+.5*cos(j*12+2*t),j%3?light:"#ff9966")
    }
   });
   c.fillStyle="#21365b";c.fillRect(0,h,640,650-h);
   for(let j=0;j<195;j++){
    const x=j*83.541%683-20+sin(t*1.85+j)*4,y=h+2+(j*.573%1)*(535-h);
    const w=(4+13*abs(sin(4*j+t*.65)))*(1+(y-h)/258);
    oval(x,y,w,.43+abs(sin(j*39)),j%3?"#6289a577":"#142348")
   }
   for(const x of [11,51,88,132,212,253,536]){
    for(let j=0;j<(x===536?36:19);j++){
     const w=2+abs(sin(2.6*t+j*37+x))*9,px=x+9*sin(t*1.5+j*14+x),y=h+j*(x===536?4.5:3.4)+2;
     oval(px,y,w,.68+.33*cos(t*4+j),j%2?"#ffdf94bc":"#ffb57587")
    }
   }
  }
  function inkBranch(t){
   shape("M-15 97Q26 51 59 44Q89 39 148-5L123-5Q64 31 29 36L41-8H31Q28 24 15 39L-17 54","#17172f","#c48664",1.33);
   shape("M43 48Q86 59 119 66L79 49Q140 45 190 19M17 62Q23 72 20 102M117 12Q134 35 168 40",null,"#d29470",2.14);
   for(let j=0;j<39;j++){
    const s=j*1.9477,k=22*abs(sin(j*49));
    const [a,b]=[[28,42],[12,89],[69,44],[92,31],[140,17],[132,53],[182,15],[13,4],[56,-1]][j%9];
    const x=a+k*sin(s),y=b+k*cos(s);
    if(j%3===1)oval(x+5,y+6,12,4.2,"#637774",j);
    inkSakura(x+sin(j+t)*1.16,y+cos(j*.63+t)*1.74,6+11*abs(cos(j*26)),j+sin(t*1.38+j)*.12,j%3?"#ef9190":"#ffd2b9","#ffcbad",j%2)
   }
  }
  function inkAtami(shot,t,u){
   const back=!shot||shot===3,end=shot===3,profile=shot===2;
   const h=back?(end?381:319):370;
   c.save();c.fillStyle="#191f40";c.fillRect(0,0,640,640);
   for(let j=0;j<87;j++){
    const x=(j*147.527)%640,y=j*257.46%h,k=.59+.4*sin(j+t*1.67);
    if(j%15===0)glint(x,y,k*.78,0,"#ffdb96");
    else circle(x,y,k*1.3,"#f9dbae")
   }
   layer(back?536:316,back?67:75,1,.39,()=>{
    shape("M4-31C-43-30-38 37 7 30Q26 28 31 13C1 28-19-12 4-31","#ffc975","#ffe6bb",1.11);
    arc("#ef9e44",1,-15,-19,-34,12,-4,24)
   });
   inkTown(t,h);
   let flash=0;
   for(const [start] of displays)flash=max(flash,pulse(t,start,start+.08,.21));
   layer(0,0,1,0,()=>{
    if(back)waterfront(t);
    for(const s of displays)hanabi(t,...s)
   },h/378);
   sparkleWater(t,12,h+5,616,129);
   if(back){
    // Timber promenade and amber light catching the edges of the rail.
    c.fillStyle="#63404a";c.fillRect(0,553,640,90);
    for(let j=-6;j<=6;j++){
     const x=320+j*67;
     stroke("#30213b",1.67,x,553,x+j*17,643);
     stroke("#e5956599",.84,x+2,553,x+j*17+2,643)
    }
    for(let j=0;j<101;j++){
     const x=j*59.23%640,y=j*19.36%84+554;
     stroke(j%2?"#e193694c":"#301d3645",.96,x,y,x+(x-320)*.041,y+14)
    }
    for(let x=28;x<640;x+=73){
     c.fillStyle="#20203a";c.fillRect(x-5,498,11,62);
     stroke("#e2986c",1.75,x-6,511,x-6,559)
    }
    c.fillStyle="#21213d";c.fillRect(0,491,640,18);
    stroke("#ffcf8c",2.65,0,491,640,491);
    stroke("#99555a",1.31,0,496,640,496);
    for(const x of [30,610]){
     c.fillStyle="#30203b";c.fillRect(x-13,483,26,86);
     stroke("#bf775a",3.1,x-11,488,x-11,566);
     stroke("#ffcf8c",3.34,x-16,483,x+16,483);
     circle(x,498,2.53,"#d1986b")
    }
    oval(320,599,168,14,"#2b1d37ad");
    for(let j=0;j<12;j++){
     const x=(j*61.478)%640;
     if(x<160||x>480)oval(x,574+49*abs(sin(j*26)),8,3.17,"#fbaf9d",sin(j)*.65)
    }
   }
   inkBranch(t);
   const cuddle=end?ramp(u,.29,.92):profile?pulse(u,.08,1.32,.52):0;
   for(const cat of [true,false]){
    const phase=cat?1.4:0,dir=cat?-1:1,breathe=sin(t*3.13+phase);
    const k=back?(cat?1.07:1):(profile?2.59:2.28);
    const x=320-dir*(back?68:profile?171:145),y=back?(cat?392:409):(cat?254:281);
    layer(x,y,k*dir,0,()=>{
     if(back&&cat)layer(0,0,-1,0,()=>inkTail(true,t),1);
     layer(0,breathe*1.42,1,0,()=>inkRobe(cat,t,back),1-breathe*.007);
     if(back&&!cat)inkTail(false,t);
     const turn=back?.1+.28*sin(t*1.24+phase):profile?.89+.05*cuddle:
      .11+.3*ramp(u,cat?.44:.75,.76);
     const angle=back?.13*cuddle+.035*sin(t*2+phase):
      profile?(cat?.059:-.089)+.02*sin(5*t+phase):
      -.1+.076*sin(u*3+phase);
     const blink=back?0:pulse(u,cat?.93:.43,(cat?.93:.43)+.137,.077);
     const shut=profile?max(blink,pulse(u,cat?.81:.64,1.29,.21)):blink;
     const dx=(back?3.4*sin(t*1.5+phase):profile?0:1.4*sin(u*3+phase))+(back?9:4.15)*cuddle;
     const dy=breathe*1.9+(profile?(cat?2.5:-2.5)*cuddle:-2.6*sin(u*2.32+phase));
     layer(dx,dy,1,angle,()=>inkHead(cat,t,turn,shut,profile?0:.82,back,flash))
    },k)
   }
   if(profile){
    const a=pulse(u,.22,1.32,.38);
    if(a>.01)heart(324,147-22*a,1.34*a,.11*sin(u*5),"#ff7964");
    const land=ramp(u,0,.51),fly=ramp(u,1.02,.75);
    layer(181+133*land+234*fly,107+162*land-283*fly+sin(8*u),.81,1.72*land+6.02*fly,()=>{
     shape("M2 12Q-14 0-6-11L-2-8L0-12Q15-6 2 12","#ffb7b1","#ed8a8e",1.25);
     arc("#fff3d6",1.43,2,9,6,1,0,-8)
    })
   }
   petals(t,back?9:2);
   inkPaper();
   c.restore()
  }

  // Table companions and the sofa share a single seated figure. The scarf
  // and bow move with the head, leaving the paws free to handle the food.
  function inkRect(x,y,w,h,color){
   c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  function inkPaw(x,y,k=1,a=0){
   layer(x,y,k,a,()=>{
    shape("M-19 5Q-21-8-10-13Q2-18 12-10Q20-4 18 5Q17 11 2 11Q-16 12-19 5Z","#ffe7c2","#b87b64",1.35);
    arc("#ce9572",1,-9,10,-10,7,-8,4);arc("#ce9572",1,5,10,4,6,6,4)
   })
  }
  function inkFriend(cat,t,x,y,k,turn,shut,joy,angle,table,reach=0){
   const dir=cat?-1:1,breath=sin(t*2.7+(cat?1.5:0)),dy=breath*1.32;
   const fur=cat?"#191c35":"#df7839",lit=cat?"#303451":"#f4a054",edge="#ffcf94",cream="#ffe6c0";
   layer(x,y,k*dir,0,()=>{
    if(!table&&cat)layer(0,0,-1,0,()=>inkTail(true,t),1);
    else if(cat)layer(-16,11,-.73,-.10,()=>inkTail(true,t),.75);
    else if(table)layer(-17,-4,.89,.14,()=>inkTail(false,t));
    shape("M-32 27Q-60 48-57 104C-85 116-90 161-60 174Q2 195 56 171C79 156 67 119 55 105Q58 62 35 27Z",fur,edge,1.62);
    oval(-39,142,40,33,lit,-.43);
    shape("M-18 34L28 29Q54 58 43 121Q42 153 18 166Q-8 167-24 125Q-35 80-18 34",cream);
    if(!table){
     for(const j of [-1,1]){
      layer(28*j,101,1,-j*.11,()=>{
       oval(0,5,16,60,fur,0,edge,1.19);
       inkPaw(0,66,1,j*.08)
      })
     }
     inkPaw(-56,165,.95,-.13);
     if(!cat)layer(1,-8,1,0,()=>inkTail(false,t))
    }
    layer(0,dy*.75,1,angle*.45,()=>{
     if(cat){
      for(const j of [-1,1])layer(6,56,j,.08*sin(t*2),()=>{
       shape("M0-6C28-26 31-20 30-4Q31 17 24 17L0 5Z","#33676c","#f5c88c",1.65);
       shape("M3 0L23-9L10 0L24 4L7 6Z","#649589");
       stroke("#96bca6",1,4,-1,20,-8)
      },1);
      oval(6,56,9,10,"#598880",0,"#f3cd90",1.1)
     }else{
      layer(-27,52,1,-.07+.07*breath,()=>{
       shape("M4 0Q10 48-19 80L-39 70Q-15 38-17-7Z","#a8363f","#ffb475",1.25);
       for(let j=0;j<5;j++)stroke(edge,1.5,-37+j*4,69+j*2,-40+j*4,75+j*2);
       stroke("#ef9161",3,-31,59,-12,68);
       stroke("#df6353",1.5,-29,55,-10,64)
      });
      shape("M-52 34Q-34 23-2 31L44 31Q55 56 27 64C-15 79-55 55-52 34","#c54a47","#f8bf78",1.74);
      arc("#f59465",2.3,-47,42,-12,70,38,53);arc("#8e3143",1.42,-39,36,-11,64,26,48)
     }
    });
    layer(2+turn*6+6*reach,dy+8*reach,1,angle,()=>inkHead(cat,t,turn,shut,joy,false,0))
   },k)
  }


  // A table for two by the north-facing picture window at Fuji Harbor.
  function inkHarbor(t){
   const cream="#fff1cf",blue="#265374",rust="#bb493a",pine="#245051";
   inkRect(0,0,640,640,"#92cbdc");
   for(let j=0;j<5;j++){
    const x=(t*2+j*173)%812-92,y=35+j%3*28;
    layer(x,y,.74+sin(j*37)*.3,0,()=>{
     shape("M-104 5Q-86-4-60-3Q-55-26-32-18Q-5-52 29-16Q53-20 62-7Q86-7 99 5Z",cream)
    })
   }
   shape("M0 15L39 32Q65 27 101 59Q132 57 188 91Q204 87 219 106L280 129L383 162H0","#619e94");
   shape("M0 31Q74 46 106 94L189 101L224 126Q247 128 267 158H0",pine);
   shape("M640 63L569 82Q539 94 528 107L495 112L417 147L398 155H640","#6f9d8e");
   inkRect(0,150,640,178,"#3792a6");
   inkRect(0,157,640,23,"#63b3bd");
   for(let j=0;j<24;j++){
    const x=j*13.6-18,top=146-(15+abs(sin(j*71))*31)*(1-x/367);
    inkRect(x,top,19,153-top,j%3?"#f6d4a3":"#ebb584");
    inkRect(x,top-3,19,4,j%2?blue:rust);
    for(let k=0;k<2;k++)for(let n=0;n<3;n++)if(top+9+10*n<153)inkRect(x+3+7*k,top+6+10*n,4,4,blue)
   }
   inkRect(0,152,320,7,blue);inkRect(410,152,230,8,blue);inkRect(409,149,231,3,cream);
   layer(395,149,.83,0,()=>{
    shape("M-16 0L-10-45H10L16 0",cream,rust,1.7);
    shape("M-12-36H12L14-19H-14",rust);
    inkRect(-11,-61,22,15,rust);inkRect(-5,-58,10,9,"#ffdc82");
    shape("M-16-61L0-73L16-61M-16-44H16V-40H-16",rust);
    stroke(blue,1.5,0,-72,0,-81)
   });
   for(let j=0;j<154;j++){
    const x=(j*137.6)%644,y=164+(j*19.85)%119,w=13+5*sin(t*4+j);
    stroke(j%3===0?"#19608074":"#b4dfd799",1.3,x-w,y,x+w,y)
   }
   sparkleWater(t,88,158,460,108);
   for(const [x,y,k] of [[365-t*4,171,-.35],[189+t*3,199,.57],[360-t*4,240,-.95],[521+t*4,212,.66]]){
    layer(x,y+sin(t*3+y)*1.57,k,.037*sin(2.7*t+x),()=>{
     oval(0,8,68,4,"#18557c70");
     shape("M-56-10H23L65-18L40 5H-43Z",cream,blue,1.62);
     shape("M-52-5Q0-1 52-10L39 3H-43Z",rust);
     inkRect(-24,-32,42,22,cream);inkRect(-31,-35,51,4,blue);
     for(let j=-1;j<2;j++)inkRect(-8+j*12,-29,9,9,blue);
     stroke(blue,2,-17,-35,-17,-60);stroke(blue,1,-50,-11,-17,-56,29,-12);
     shape("M-17-60L4-54L-17-50Z",rust);
     stroke(cream,2,-70,3,-61,5,-34,4);circle(25,-7,5,blue);circle(25,-7,2,cream)
    },abs(k))
   }
   for(let i=0;i<4;i++){
    const x=186+33*i+t*26,y=33+i%2*21+sin(2*t+i)*7,flap=8*sin(t*7+i);
    arc(blue,2,x-11,y-3+flap,x-4,y-5,x,y+2);arc(blue,2,x,y+2,x+4,y-5,x+11,y-3+flap)
   }
   for(const x of [0,608,75,551]){
    inkRect(x,0,27,322,"#864432");inkRect(x+4,0,12,322,"#b8643c");inkRect(x+14,0,4,322,"#ffc37d")
   }
   inkRect(0,280,640,98,"#a45637");inkRect(0,280,640,12,"#ffd390");inkRect(0,296,640,6,"#733334");
   for(let j=0;j<9;j++){
    const x=640-j*21,y=88-j*9+sin(j*5)*23;
    layer(x,y,.69+sin(j)*.3,j+.11*sin(t*3+j),()=>{
     shape("M0 18L-7 8L-21 5L-15 1L-27-10L-9-5L-14-22L-3-13L0-34L7-10L17-22L12-6L27-13L18 1L23 4L8 9Z",j%2?"#d85436":"#f6973d","#ffdc8a",1.3);
     stroke("#f8c172",1,0,-22,0,15)
    })
   }
  }
  function inkPort(shot,t,u){
   const red="#c1412d",orange="#f47138",cream="#fff0c6",brown="#833a2e",teal="#226376";
   function prawn(x,y,k,a){
    layer(x,y,k,a,()=>{
     shape("M-2 21C-47 12-25-33 8-21Q34-14 29 10L14 5C13-15-18-14-12 8L4 14Z",orange,brown,1.5);
     shape("M14-4Q23 1 34-1L34 15L27 11L22 18L15 12ZM-19 14Q-3 2 17 16L29 26L0 22Q-10 24-19 14",red,brown,1.3);
     for(let i=0;i<5;i++){
      const a=3.15+i*.66;
      stroke(cream,2,12*cos(a),11*sin(a),23*cos(a),20*sin(a))
     }
     circle(9,14,2.1,brown);arc(red,1.4,19,16,47,12,39,-14)
    })
   }
   function shell(x,y,k){
    layer(x,y,k,0,()=>{
     shape("M-12 16C-27 6-39-3-26-12Q-21-22-12-18Q-3-25 6-20Q15-23 20-14C46-6 20 15 12 16L17 20H-17Z",cream,brown,1.39);
     for(let j=-3;j<4;j++)stroke("#d59069",1.43,j*2,12,8.63*j,-17+abs(j)*4);
     oval(0,1,15,10,"#c87040");oval(0,-3,13,8,"#ffbe62");
     arc(cream,2.92,-9,-4,-5,-10,6,-6);
     for(let j=0;j<4;j++)oval(12-j*5,3+3*sin(j*5),3.3,1.5,"#307052",j)
    })
   }
   function mainDish(crab){
    for(const j of [-1,1])layer(0,0,j,0,()=>{
     for(let f=0;f<4;f++){
      const x=63+6*f,y=34-14*f;
      stroke(brown,8,22,10-f*5,x,y,x+8,y+16);
      stroke(orange,5,22,10-f*5,x,y,x+8,y+16)
     }
     stroke(red,11,23,3,58,-22,71,-37);
     shape("M60-21Q45-36 64-56L72-43L84-58Q102-34 79-22Z",orange,brown,1.94);
     arc(cream,2,62,-32,60,-40,64,-47)
    },1);
    if(!crab){
     for(let j=4;j>=0;j--){
      oval(0,3+10*j,25-2*j,10,orange,0,brown,1.5);
      arc(cream,2.3,-11,10*j,0,10*j-4,11,10*j)
     }
     shape("M0 39L28 50Q15 63 0 54Q-14 64-27 50Z",red,brown,1.6);
     for(const j of [-1,1])arc(red,1.8,5*j,-20,8*j,-68,58*j,-72)
    }
    oval(0,-6,crab?49:31,crab?34:28,red,0,brown,2);
    oval(-2,-12,crab?44:27,22,orange);
    for(const j of [-1,1]){
     circle(15*j,-31,4.4,brown);circle(15*j-1,-33,1.75,cream);
     arc(cream,2,-5*j,-23,-19*j,-25,-21*j,-9)
    }
    for(let q=0;q<7;q++)circle(14*sin(q*5),9*cos(q*5)-6,1.87,cream)
   }
   const first=shot===1,second=shot===2,last=shot===3;
   const zoom=first||second?1.24:1;
   const eat=first||second?pulse(u,.06,1.27,.71):0;
   layer((1-zoom)*(first?163:473),-29*(zoom-1),zoom,0,()=>{
    inkHarbor(t);
    for(const cat of [true,false]){
     const e=(cat?second:first)?eat:0,x=cat?492:148,y=cat?200:220,k=cat?1.28:1.21;
     const shut=max(pulse(u,cat?.52:1.04,cat?.67:1.22,.082),e>.9?ramp(e,.9,.08):0,last?pulse(u,.41,1.61,.33):0);
     const facing=last?.41-.3*ramp(u,.11,.82):.86-.5*(first||second?.87:0);
     const tilt=(cat?1:-1)*(.070+.09*sin(3*t)+e*.18+(last?.13:0));
     inkFriend(cat,t,x,y-7*shut,k,facing,shut,.31+.64*(1-e),tilt,true,e)
    }
    shape("M82 345L558 345L682 650H-42Z","#e4a469","#86402d",4);
    for(let i=0;i<90;i++){
     const y=353+(i*89)%286,x=(i*97)%530+61;
     stroke(i%2?"#fbd197":"#c37752",1.15,x,y,x+18+i%31,y)
    }
    shape("M266 346H374L411 640H222Z","#34737b");
    for(let j=0;j<14;j++)for(let k=-1;k<=1;k++)arc("#86b3a2",1.4,294+39*k,364+21*j,317+39*k,336+21*j,335+39*k,364+21*j);
    for(const side of [-1,1]){
     const e=(side<0?first:second)?eat:0,cat=side>0;
     const x=cat?492:148;
     for(const j of [-1,1]){
      const px=x+j*29-side*e*(cat?44:50),py=350-e*(cat?98:85);
      if(e>0){
       stroke(cat?"#191c35":"#d7773b",29,x+j*26,308,px,py);
      }
      inkPaw(px,py,1.06,j*.13)
     }
     if((cat?second:first)&&e>.001){
      const fx=x-side*e*(cat?44:50),fy=369-e*(cat?132:118);
      if(cat)shell(fx,fy,1.04);else prawn(fx-5,fy,.94,-.54+e*.55);
      if(eat>.91)glint(fx+43,fy-8,.84,.09,cream)
     }
    }
    for(const row of [0,1])for(const side of [-1,1]){
     const x=320+side*(row?132:112),y=row?548:426;
     layer(x,y,row?1.13:.97,0,()=>{
      oval(1,9,107,53,"#7a332961");
      oval(0,0,107,54,cream,0,teal,2.7);
      oval(0,-1,98,46,"#f4d8ac",0,teal,1.96);
      for(let j=0;j<15;j++){
       const a=4.1+j*.25;oval(80*cos(a),33*sin(a),14,6,j%2?"#216251":"#83a243",a)
      }
      if(!row)mainDish(side===1);
      else for(let j=-1;j<=1;j++){
       if(side<0)prawn(j*48,j*j*8,.98,j*.92-1.6);
       else shell(j*53,8-j*j*8,1.09)
      }
     })
    }
    steam(t,302,412);steam(t,452,417);
    if(last)sweetHearts(u,.14,323,185)
   });
   inkPaper()
  }


  function inkTree(t){
   const edge="#f0c17a",pine="#215051";
   layer(88,47,1,0,()=>{
    inkRect(-11,213,22,111,"#573445");
    for(let j=3;j>=0;j--){
     layer(0,3+j*49,.77+.28*j,0,()=>{
      shape("M0 0Q18 32 47 48L38 49Q59 69 72 74Q55 84 36 77L45 85Q12 92 0 86Q-17 96-53 88L-41 82Q-61 85-75 76Q-36 62-46 49Q-24 37 0 0",pine,"#0f3440",1.32);
      for(let h=-5;h<=5;h++){
       const x=h*10;
       stroke(h%2?"#387166":"#58826a",1.36,x*.65,45+abs(h)*2,x+4*sin(h*3),78+4*cos(h*5));
       if(h%2===0)stroke("#819168",1.38,x*.72,62,x-5,70)
      }
      arc(edge,1.09,-49,55,-4,94,49,55)
     });
     for(let h=0;h<7;h++){
      const x=(h-3)*(12+j*5),y=64+j*67+19*cos((h-3)*.49),lamp=(j+h)%2;
      if(lamp){
       const v=(.5+.5*sin(t*3.6+h*31+j));
       beam(x,y,13+12*v,"#ffba3694");circle(x,y,3.2,"#ffe78b");glint(x,y,.46+.58*v,.22)
      }else{
       stroke(edge,1,x,y-10,x,y);
       circle(x,y,7,j%2?"#da5749":"#edab48",edge,1);
       circle(x-2,y-3,2.3,"#ffe2b1")
      }
     }
    }
    beam(0,0,46,"#ffb42a99");
    shape("M0-29L7-10L28-10L12 4L17 24L0 13L-17 24L-12 4L-28-10L-7-10Z","#f4b947","#ffec9c",2.3);
    glint(0,-2,1.14+.45*sin(t*2),0)
   })
  }
  function inkRoses(t){
   // A classical symmetrical triangular design with one high leader, a
   // pair of low lateral stems and a larger focal rose above the bowl.
   const green="#204836",edge="#f5c58c",rose="#af476a";
   layer(527,488,.76,0,()=>{
    function leaf(x,y,r,a,col){
     layer(x,y,r,a,()=>{
      shape("M0 0Q-23-14 3-42Q25-20 0 0",col,"#8ba266",.92);
      stroke("#b6b577",1.1,0,0,2,-29)
     })
    }
    for(let i=0;i<27;i++){
     const a=i*.7443,r=1-i/30;
     const x=103*cos(a)*(1-r*.6),y=-29-r*185,lean=sin(a*2)*15;
     arc(green,2.65,0,10,x*.34+lean,-77,x,y);
     leaf(x,y,.88+.12*sin(2*i),x*.013+.35*sin(102*i),i%2?"#2b6650":"#1b463d")
    }
    for(const [x,y,k] of [[-4,-225,.75],[30,-179,.86],[-30,-161,.9],[6,-131,1],[-51,-107,.9],[48,-105,.93],[29,-68,.89],[-24,-80,1.03],[-61,-54,.9],[73,-47,.96],[0,-40,1.15],[99,-20,.76],[-100,-23,.83]]){
     const tilt=x/119;
     arc("#416641",3,0,5,x*.77,y*.5,x,y);
     leaf(x-9,y+14,.8,tilt-.72,green);leaf(x+9,y+14,1,tilt+.73,"#2c5941");
     for(let h=0;h<6;h++){
      const px=x+22*cos(y*12+h*.735),py=y+23*sin(y*12+h*.735);
      circle(px,py,2.45,h%2?"#f3d9ae":"#fff3d2")
     }
     layer(x,y,k,tilt,()=>{
      for(let j=0;j<6;j++){
       const a=j*tau/6;
       oval(9*cos(a),9*sin(a),9,11,j%2?"#df7fa0":"#e88f9b",a,rose,1.24)
      }
      for(let j=0;j<4;j++){
       c.rotate(1.56);
       shape("M-9-6Q-7-19 9-11Q14-4 5 8Q7-3-9-6",j%2?"#d95e80":"#f5a4b7","#f9bcc2",1.09)
      }
      circle(0,0,7,rose);arc("#ffbdca",1.5,-5,-2,2,-9,4,2);arc("#f290a8",1.53,2,1,-4,5,-2,-1)
     })
    }
    shape("M-44-3H44Q43 23 12 29Q3 49 29 55L31 61H-31L-29 55Q-5 49-12 29Q-43 25-44-3Z","#edc097","#734645",1.8);
    shape("M-37 1Q-29 20-11 21Q-6 28 14 28Q32 24 41 10Q30 27 13 30L10 39H-10L-12 29Q-31 26-37 1","#bb7868");
    for(let j=-3;j<4;j++)arc("#fff0bf",1.7,j*11,0,j*9,12,j*5,20);
    stroke(edge,4,-46,-4,46,-4);stroke("#894f43",3,-30,55,30,55);
    glint(-17,11,.28+.19*sin(t*3),0)
   })
  }
  function inkLounge(shot,t,u){
   const amber="#f8c185",pine="#25494d",cream="#ffe4bc";
   const snug=shot===2||shot===3,near=shot===1||shot===2;
   const z=[1,1.27,1.97,1][shot];
   const lean=shot===1?ramp(u,.82,1.01):snug?1:0;
   layer(320-286*z+(near?0:-32),near?320-z*300:0,z,0,()=>{
    inkRect(-80,-40,830,710,"#a95a40");
    for(let j=0;j<20;j++){
     inkRect(j*36,0,6,596,"#753c39");inkRect(j*36+6,0,3,596,"#e98759")
    }
    inkRect(110,-3,389,323,"#582e34");inkRect(122,-3,365,309,"#16234a");
    circle(393,74,30,"#ffd886");circle(405,67,29,"#16234a");
    for(let f=0;f<20;f++){
     const x=f*18+126,y=146+15*sin(f*8),h=10+f%4*13;
     inkRect(x,y,19,166,"#263758");inkRect(x-2,y-5,24,6,"#b6c3da");
     for(let j=0;j<3;j++)inkRect(x+j*5,y+8,3,6,j%2?"#f5bb67":"#ef8b56");
     layer(x,202,h/42,0,()=>{
      shape("M0-54L22-22H14L36 1H-32L-15-20H-22Z",pine,"#97b8c0",.83)
     })
    }
    for(let h=0;h<80;h++){
     const f=(h*.61+.13*t*(.84+.5*cos(2*h)))%1,x=135+(h*193.5)%335+11*sin(5*f+h);
     circle(x,242*f,1+1.55*abs(sin(h*23)),"#fffce2d9")
    }
    for(let x of [115,222,354,483]){
     inkRect(x,0,12,258,"#5c3333");inkRect(x,0,3,258,"#ffba7d")
    }
    inkRect(117,110,369,11,"#593032");inkRect(117,110,369,2,"#ffba7d");
    arc(pine,6,110,5,300,89,492,5);
    for(let i=0;i<14;i++){
     const x=123+i*27.5,y=53-.001*(x-300)**2;
     beam(x,y,17+7*sin(3.4*t+i),"#ffc342ab");circle(x,y,4.5,i%2?"#fff0a0":"#ffa962");
     if(i%3===0)glint(x,y,.65+.25*sin(3*t+i),0)
    }
    layer(564,48,1,.02*sin(2*t),()=>{
     stroke("#47283a",3,0,-53,0,0);
     beam(0,37,124,"#fdb443ad");circle(0,39,12,"#ffebaf");
     shape("M-18-7H18L39 34H-39Z","#ef9d52","#ffe2a0",3);
     for(let j=-2;j<=2;j++)stroke("#ffca74",1.75,j*6,-5,j*13,34)
    });
    inkRect(0,542,670,102,"#6c3532");
    for(let j=0;j<13;j++)stroke("#f6a56167",1.5,j*48,544,j*57,661);
    inkTree(t);
    const cushion="#b84c43",piping="#f99d68",seam="#7c3042";
    inkRect(56,512,34,74,"#482335");inkRect(461,512,34,74,"#482335");
    shape("M26 463V288Q26 221 85 214Q272 195 481 217Q532 221 532 285V472Z",cushion,seam,5);
    shape("M45 434V278Q46 238 94 231Q242 211 475 230Q516 235 516 274V433Z",null,piping,2.15);
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
     const x=72+66*i,y=265+j*45;
     stroke("#94373c",1.3,x-8,y-8,x+7,y+7);circle(x,y,4.6,"#90303d");circle(x+2,y-2,1.5,piping)
    }
    for(const s of [-1,1])layer(280+s*165,351,1,.16*s,()=>{
     shape("M-59-57Q0-49 62-62Q50 10 64 69Q-7 62-60 70Q-47 4-59-57",s<0?"#d4a057":"#edc18a",cream,2);
     for(let k=-3;k<=3;k++)for(let j=-3;j<=3;j++)if(!((j+k)%2))inkSakura(15*k,16*j,5,k,cream,amber,false)
    });
    shape("M28 548Q4 510 21 432Q269 411 532 432Q554 507 523 548Z","#923643",seam,4);
    shape("M36 439Q160 399 519 432Q531 460 516 503Q243 522 25 502Z","#d95844",piping,2.5);
    oval(273,482,218,23,"#7a3234ac");
    layer(400,442,1,.04,()=>{
     inkRect(-34,0,101,129,"#427169");
     for(let j=0;j<5;j++){
      inkRect(-33+j*21,0,7.5,128,"#9eb59587");inkRect(-34,j*26+6,101,8,"#ffe3996b");
      stroke(amber,1.5,-23+j*21,0,-23+j*21,129);
      stroke(cream,1.2,-34,j*26+16,67,j*26+16)
     }
     for(let j=0;j<20;j++)stroke(cream,2,-33+j*5,129,-34+j*5,138)
    });
    for(const s of [-1,1])layer(279+s*240,444,s,0,()=>{
     shape("M-37 77L-35-25Q-49-84 2-85Q56-90 42-25L40 75Z",cushion,seam,4);
     circle(1,-50,34,cushion,piping,2);
     arc(seam,3,-20,-62,32,-97,19,-34)
    },1);
    for(const cat of [true,false]){
     const blink=pulse(u,cat?.51:1.07,cat?.67:1.24,.09);
     const sleep=shot===1?ramp(u,1.35,.45):snug?1:0;
     const x=cat?359-7*lean:204+12*lean;
     const y=(cat?295:314)+6*lean+1.8*sin(2.8*t+Number(cat));
     const look=(.24+.13*sin(t*2+cat))*(1-.85*lean);
     const tilt=(cat?1:-1)*(.039*sin(t*2.6)+.03+.145*lean);
     inkFriend(cat,t,x,y,cat?1.146:1.079,look,max(sleep,blink),.71*(1-sleep),tilt,false)
    }
    if(shot===2)sweetHearts(u,.21,279,231);
    if(shot===3)for(let j=0;j<3;j++){
     const q=(u-.42*j)/1.4;
     if(q>0&&q<1)layer(414+29*q+11*sin(q*6),238-77*q,sin(q*Math.PI)*(.6+.5*q),.24*sin(q*4),()=>{
      stroke("#87474a",6,-9,-8,9,-8,-9,8,9,8);stroke(cream,3,-9,-8,9,-8,-9,8,9,8)
     })
    }
    inkRect(535,542,42,99,"#572938");inkRect(549,552,9,88,"#9e4e39");
    oval(561,544,126,37,"#5b3037");oval(561,529,126,36,"#bf6542",0,amber,3);
    oval(545,535,66,10,"#8d4540");
    inkRoses(t)
   });
   inkPaper()
  }


  // Summer in Daxi. The two close-ups have independent poses; treats and
  // paws share their targets, so the straw can follow the mouth through a sip.
  function inkBalcony(shot,t,u){
   const wide=shot===0||shot===3,ending=shot===3,sip=shot===2;
   const navy="#17223a",brown="#85403e",rim="#f9bf7a",china="#fff4da",ice="#fff9e8";
   const lean=ending?ramp(u,.13,.83):0;
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
   function hills(){
    box(0,0,640,640,"#79bfd3");
    circle(429,58,36,"#ffe6a2");
    for(const [x,y,s] of [[293,75,1.18],[418,48,.45],[517,66,.85],[134,36,.72]]){
     layer(x+6*t,y,s,0,()=>{
      shape("M-59 0Q-52-8-35-7Q-29-19-17-14C-4-44 25-35 30-16Q42-17 51-6Q64-8 72-1Q20 2-59 0",china);
      stroke("#e5ebd8",1.68,-36,5,33,5)
     })
    }
    shape("M-5 129Q90 69 178 100C238 122 317 111 368 83Q419 66 453 86C516 104 539 65 646 47V259H-6","#60969a");
    shape("M-6 166Q65 132 144 131C292 142 332 62 441 99Q490 105 531 91L643 71V262H-6","#417b76");
    shape("M-5 173C123 132 220 178 317 131C415 83 519 123 646 84V264H-5","#305b5a");
    for(let i=0;i<170;i++){
     const x=i*96.272%671-12,y=146-.076*x+28*sin(i*73.86)**2+7*sin(.027*x),r=3+9*abs(sin(i*36));
     const col=["#76a96f","#63905c","#94b469","#305e59","#43755a"][i%5];
     circle(x,y,r,col);circle(x+r*.74,y-3,r*.59,col);
     if(i%3===1)arc("#b7ca77",1.31,x-4,y-3,x-3,y-r,x+3,y-r*.73)
    }
    // The sunlit wing of the hotel, with balconies and a tiled roof.
    layer(517,69,1,0,()=>{
     box(0,-2,151,74,"#f9d895");box(0,-2,10,74,"#f1b474");
     shape("M-10 2L11-12H146V1Z","#b95743",china,1.65);
     for(let j=0;j<2;j++){
      for(let i=0;i<6;i++){
       const x=12+20*i,y=7+j*29;
       box(x,y,14,18,"#355675");box(x+2,y+2,3,10,"#72a9ba");
       stroke("#e3a05f",1.5,x+7,y,x+7,y+17)
      }
      box(-7,21+29*j,138,5,china);box(-4,26+29*j,138,2,"#ce8357")
     }
     shape("M51-10V-23L76-35L98-23V-10Z","#fff1cd",rim,1.39);
     shape("M43-20L75-39L108-20L101-18L75-32L49-17Z","#bc5545");
     circle(75,-18,5,"#2f5870",rim,1.28)
    });
    box(0,153,640,182,"#ffd799");
    for(let j=0;j<76;j++){
     const x=j*28.98%665-8,y=152-23*abs(sin(j*23));
     circle(x,y,9+5*cos(j*7),j%2?"#467453":"#80a256");
     arc("#aace74",1.24,x-4,y-4,x-1,y-9,x+3,y-8)
    }
    box(0,184,640,145,"#54b6be");box(0,185,640,6,"#96d7c7");
    for(let j=0;j<95;j++){
     const x=j*74.123%661-10+6*sin(2*t+j*1.38),y=191+91*((j*.331)%1);
     oval(x,y,6+7*abs(cos(t*2.35+j)),.7+.75*sin(j)**2,j%3?"#9de2d5":"#3089a6")
    }
    for(const x of [394,480,533,605]){
     c.save();c.translate(0,-13);
     stroke("#b67743",2.32,x,149,x,192);
     layer(x,150,.81,0,()=>{
      shape("M-43 3Q-11-18 0-19Q17-17 43 3Q38 9 31 3Q22 10 12 3Q5 9-5 3Q-13 10-25 3Q-33 8-43 3",china);
      shape("M-27 3Q-16-10 0-19L-8 3Q-18 10-27 3M9 3L0-19Q13-12 30 3Q19 9 9 3","#ed8f66")
     });
     stroke("#ed8f66",3.52,x-26,181,x-20,188,x+11,188);
     stroke(china,1.85,x-25,179,x-19,186,x+10,186);c.restore()
    }
    for(let i=0;i<10;i++){
     const x=518+i*12,y=211+42*abs(sin(i*12));
     const s=max(0,sin(4*t+i*92))**4;
     if(s>.01)glint(x,y,.64*s,.05,china)
    }
    box(0,280,640,367,"#ecb980");
    for(let i=0;i<8;i++){
     const x=i*84;
     stroke("#c0875b",2.4,x,283,x+(x-320)*.5,643)
    }
    const rail="#202a3b";
    for(let j=0;j<12;j++){
     const x=j*57;
     stroke(rail,6,x,148,x,298);
     circle(x,173,5,rail);
     arc(rail,3.3,x,185,x+26,116,x+57,185);
     arc(rail,3.3,x+1,208,x+24,266,x+56,208);
     layer(x+28.5,185,1,0,()=>{
      shape("M0-24Q4-8 19 0Q4 8 0 23Q-5 8-19 0Q-4-9 0-24",null,rail,2.47);
      circle(0,0,5.5,rail);circle(-1,-1,2.25,rim)
     })
    }
    box(0,144,640,10,rail);box(0,144,640,2.13,rim);
    box(0,279,640,10,rail);
    box(-4,0,75,350,"#ffd899");box(54,0,16,340,"#d18f62");box(49,0,4,300,china)
   }
   function bougainvillea(){
    layer(0,0,wide?1:.83,0,()=>{
     shape("M-15 196Q0 138 54 99Q82 76 179 31Q245 9 257-11L230-9Q146 29 103 36Q63 47 50 68Q25 73-17 101","#694239",rim,1.16);
     shape("M35 95Q48 137 41 181M94 49Q109 86 91 113M112 51L157 81M157 35Q217 60 241 21",null,"#593b36",2.4);
     const groups=[[27,12],[41,61],[2,107],[43,124],[12,158],[82,23],[96,73],[122,7],[162,50],[203,8],[226,32]];
     for(let i=0;i<60;i++){
      const [a,b]=groups[i%11];
      const x=a+29*cos(i*1.329)+2*sin(t*1.6+i),y=b+32*sin(3.8*i);
      layer(x,y,.56+.6*abs(sin(i*3.21)),2.3*cos(i*74)+.1*sin(t*1.71+i),()=>{
       shape("M0 0Q-16 17 2 31Q16 12 0 0",i%3?"#37604b":"#76964d","#fed088",.75);
       shape("M1 2Q11 20 2 30Q4 21 1 2",i%3?"#659152":"#a3b757");
       arc("#ffeaa08a",.85,1,2,4,19,2,27)
      })
     }
     for(let i=0;i<40;i++){
      const [a,b]=groups[i%11];
      const x=a+17*cos(i*1.371)+2*sin(t*1.6+i),y=b+18*sin(4.8*i);
      layer(x,y,.62+.66*abs(cos(i*47)),i+.12*sin(t*2+i),()=>{
       for(let j=0;j<3;j++){
        c.rotate(tau/3);
        shape("M1 1Q-17-9-5-16Q5-14 8-10Q12-2 1 1",["#db3c64","#f45c75","#ee7a82"][(i+j)%3],"#ffb287",.57);
        stroke("#ffd69d9c",.73,-3,-13,1,-3)
       }
       for(let j=-1;j<=1;j++)circle(2*j,j%2?0:2,1.38,china)
      })
     }
    })
   }
   function chaise(){
    const basket="M-10 398C-42 69 682 66 650 398L626 541Q606 648 330 662Q46 663 16 550Z";
    shape(basket,"#172037","#392332",5);
    c.save();c.clip(pathOf(basket));
    for(let i=0;i<67;i++){
     const y=i*8+140,a=y>407?-1:1;
     arc("#64464a",4.54,-5,y+91*a,320,y-81*a,645,y+91*a);
     arc("#cf865b99",1,-5,y+88*a,320,y-84*a,645,y+88*a)
    }
    for(let j=0;j<49;j++){
     const x=j*14-14;
     arc("#131728",4.25,x-18,108,320+(x-320)*1.2,340,x+36,673);
     arc("#826359",1.12,x-16,108,322+(x-320)*1.2,340,x+38,673);
     arc("#292131",2.87,x+42,108,320+(x-320)*1.2,340,x-42,673);
     arc("#b47d5e",.77,x+43,108,321+(x-320)*1.2,340,x-41,673)
    }
    c.restore();
    shape("M-10 398C-42 69 682 66 650 398",null,"#242236",14);
    shape("M-9 392C-40 64 680 61 650 392",null,"#d69c66",2.54);
    oval(320,419,322,178,"#d39d86",0,"#252136",4.35);
    oval(320,402,322,176,china,0,"#e7bda1",3);
    oval(320,413,304,149,"#fff9e7",0,"#f3d7bd",2.1);
    for(let j=0;j<2;j++)layer(j?471:169,330,j?-.91:.91,j?-.13:.13,()=>{
     shape("M-127-111C-80-95 56-132 118-94Q99-12 114 44Q29 101-91 95C-136 18-102-26-127-111Z","#fbe6cc","#bd8773",2.26);
     shape("M-120-103C-79-71 32-117 107-87L79 58Q-54 37-99 70Q-95 15-109-68Z","#fff7e4");
     shape("M-123-98L-55-51L-101-64M-99 80L-48 23L-62 72M75-74L95-96L93-62","#ecd6bb");
     shape("M-117-99Q-36-78 109-92Q84-11 106 43M-120-94Q-103-16-93 72",null,"#dda485",1.08);
     for(let i=0;i<7;i++)stroke("#ebbf92",1.5,-117+i*1.85,-98-i*1.6,-131+i*1.86,-118-i*1.17)
    },1);
    oval(320,403,238,39,"#e5b8a694")
   }
   function tray(){
    shape("M-158-94Q-149-103-125-101H124Q147-103 158-94L191-6Q201 28 171 32H-171Q-201 28-191-6Z","#974531",brown,2.6);
    shape("M-156-92Q-150-102-124-101H125Q149-102 156-92L190-8Q196 17 171 18H-171Q-196 17-190-8Z","#e69154","#ffc881",2.57);
    shape("M-145-84Q-140-92-121-92H122Q143-92 145-84L171-8Q179 5 166 6H-166Q-179 5-170-8Z","#ffc884","#ae5336",2.21);
    for(let j=0;j<47;j++){
     const x=(j*.2832%1)*262-144,y=(j*.4697%1)*86-86;
     arc("#b571484d",1,x,y,x+21,y+1.69,x+37,y)
    }
    for(const j of [-1,1])stroke(brown,4,162*j,-65,173*j,-31);
    arc("#f9b06a",1.42,-156,24,24,22,166,25)
   }
   function plate(done=false){
    oval(0,1,55,14,"#b655397a");oval(0,-3,54,14,china,0,"#e9a669",1.6);
    oval(0,-4,48,9,ice,0,"#659297",1.15);
    for(let j=-6;j<=6;j++){
     const a=j*.218;
     oval(50*sin(a),-3+11.8*cos(a),2,.95,j%2?"#f38267":"#68a8b2",-.25*sin(a))
    }
    if(done)for(let i=0;i<11;i++){
     const x=32*sin(i*49.77),y=-3+4*cos(i*27);
     oval(x,y,1.6+abs(cos(i*63)),1.77,i%2?"#eba05d":"#efba62")
    }
   }
   function strawberry(){
    shape("M0-14C16-14 14 5 5 12Q1 17-5 12C-17 3-12-13 0-14","#ef4344","#c73d39",1.15);
    shape("M-9-5Q-5-13 6-10Q-8-7-6 5Z","#ff8a73");
    for(let i=0;i<10;i++)oval(7*sin(i*84),-6+i*1.62,.73,1.22,"#ffe5a5",-.22);
    shape("M-2-12Q-5-19-12-17L-8-13L-15-10Q-7-8-2-11Q-2-6 4-6L2-11Q10-8 14-12Q9-16 5-14L8-19Q4-19-2-12","#41764b","#6c9e4a",.89)
   }
   function cake(bitten=0){
    shape("M-36-34L32-31L36-5Q31 0 1 0L-37-6Z","#ecaa53","#b35330",1.46);
    shape("M-36-31L-9-39L34-26L34-18L-36-22Z","#fbd68c");
    shape("M-36-25Q-2-17 35-20L36-10L4-7L-37-13Z",ice,rim,1);
    for(let q=0;q<3;q++){
     const x=q*22-26,y=-18+(q===0?0:3);
     oval(x,y,7.61,5.31,"#f36555",.1);
     oval(x-1.7,y-.75,4,2.2,"#ffac77")
    }
    shape("M-36-37L12-45L35-32L36-24Q30-22 26-25Q20-22 14-24Q9-19 4-23Q-2-19-8-23Q-16-21-22-25Q-29-20-32-26Q-38-24-36-37",ice,"#e6ad6e",1.16);
    for(let j=-2;j<=2;j++){
     layer(j*13,-33+sin(j*2.29)*2,.76+.09*cos(j),.08*j,()=>{
      shape("M-9 1Q-10-3-5-6Q-5-13 3-14Q2-10 7-8Q14-1 9 2Q-2 7-9 1",ice,"#edbc85",1.12);
      arc("#f1cca5",1.27,-7,-3,0,1,6,-5)
     })
    }
    if(bitten<1)layer(4,-48+bitten*4,1-bitten,2.86,strawberry);
    for(let j=0;j<9;j++)circle(-32+j*7,-6+.07*j+.41*sin(j*8),.65,"#c87b46")
   }
   function citrus(x,y,r,a){
    layer(x,y,r/15,a,()=>{
     circle(0,0,15,"#ffbc39",china,1.35);
     for(let j=0;j<8;j++){
      c.rotate(tau/8);
      shape("M2 0L13 0Q13 6 10 9Z","#ffe583","#fff3ad",.84);
      stroke("#f8b945",.83,5,1,11,4)
     }
     circle(0,0,2.3,china)
    })
   }
   // Glass coordinates are relative to its foot. The straw tip in the hand
   // shot is derived from the same pose as the nose, including the head tilt.
   function drink(cat,full,tx,ty){
    const col=cat?"#f59531":"#42b1c0",liquid=cat?"#ffb137":"#77d9d3";
    const edge=cat?"#b76638":"#498393";
    const glass="M-24-72Q-1-81 24-72L19-4Q18 1 0 1Q-18 1-19-4Z";
    shape(glass,"#edf7ec99",edge,1.57);
    c.save();c.clip(pathOf(glass));
    const level=-9-54*full;
    box(-26,level,52,70,liquid);box(-24,level+3,4,70,col);
    oval(0,level,25,5,col);
    for(let i=0;i<5;i++){
     const y=level+6+(i*.5269%1)*max(0,54*full-6),x=13*sin(i*54.31);
     layer(x,y,1,i+t*.35,()=>{
      shape("M-6-7H6Q8-5 8-3L6 6L-5 7L-8 4Z","#fffcef76","#fff7da",.84);
      stroke("#fff8d9",1.37,-5,-5,3,-5)
     })
    }
    citrus(-5,-11-28*full,12+3*full,.4*sin(t*2));
    for(let j=0;j<13;j++){
     const a=((t*.56+j*.2738)%1);
     if(full>.05)circle(18*sin(j*5.41),-8+(level+10)*a,.41+.83*abs(cos(4*t+j)),"#fff9d9cc")
    }
    c.restore();
    const bx=2,by=-9;
    stroke(cat?"#d2614b":"#4285ad",5.16,bx,by,tx,ty);
    for(let j=1;j<=10;j++){
     const f=j*.1,d=f-.038;
     stroke(china,3.7,bx+(tx-bx)*d-1,by+(ty-by)*d,bx+(tx-bx)*f+1,by+(ty-by)*f)
    }
    oval(0,-72,24,5.32,"#fffce82b",ice,1.57);
    if(full>.25){
     layer(-13,-66,1,0,()=>{
      shape("M0 0Q-16-4-14-13Q-5-14 0-5Q2-16 12-13Q11-1 0 0","#4b8d4e","#c0cf64",.97);
      arc("#e7ec91",.87,-10,-10,-7,-9,-2,-3)
     })
    }
    shape(glass,null,"#fff6e3",.72);
    stroke(ice,1.89,-20,-65,-17,-22);
    oval(0,-4,18.64,3.7,"#fff7d965",china,.82);
    const shine=max(0,sin(t*4+4*cat))**3;
    if(shine>.01)glint(20,-55,.84*shine,0,ice)
   }
   function friend(cat){
    const phase=cat?2.17:0,k=wide?(cat?1.35:1.27):2.05;
    const x=320-(cat?-1:1)*(wide?84:140),y=wide?(cat?247:260):(cat?194:211);
    const fur=cat?"#17192f":"#eb9348",shade=cat?"#101328":"#c76132",cream="#ffe4bd";
    const breath=1.66*sin(t*3.18+phase),delay=cat?.22:0;
    const eat=shot===1?pulse(u,.04+delay,.93+delay,.55):0;
    const gulp=sip?pulse(u,.01+delay,1.41+delay,.36):0;
    const blink=pulse(u,cat?.71:1.39,(cat?.71:1.39)+.132,.083);
    const content=ending?ramp(u,.49+delay,.38):0;
    const shut=max(blink,content,sip?pulse(u,.53+delay,1.16+delay,.17):0,
     shot===1?pulse(u,.49+delay,.98+delay,.23):0);
    const turn=ending?.18:wide?.12+.17*ramp(u,.49+delay,.79):.19+.05*sin(u*3.3+phase);
    const dx=(wide?2.01*sin(t*2.1+phase):0)+lean*7+.98*eat;
    const dy=breath+3.71*eat+1.43*sin(t*12)*gulp-lean*1.81;
    const a=-.053+.061*sin(t*2.92+phase)+lean*.19-.082*eat;
    const mx=dx+(cat?61:62)*turn*cos(a)-17*sin(a),my=dy+17*cos(a)+62*turn*sin(a);
    const joy=sip?0:ending?.44*(1-lean):wide?.82:1-eat*.54;
    layer(x,y,cat?-k:k,0,()=>{
     if(cat)layer(-2,-64,-.92,0,()=>inkTail(true,t),.94);
     else layer(-25,-57,.89,-.02,()=>inkTail(false,t));
     // Rounded haunches, a white chest and toes peeking over the cushion.
     shape("M-35 25Q-54 34-59 67Q-83 72-78 103Q-76 119-56 120Q-31 122 19 118Q53 115 56 89Q56 50 37 25Z",fur,rim,1.57);
     shape("M-75 102Q-67 118-47 86Q-47 100-34 104Q-1 124 46 95Q36 122-49 119Q-74 121-75 102",shade);
     shape("M-33 46C-21 77-29 98 3 111Q29 93 35 45Z",cream);
     shape("M-77 101Q-85 74-60 66L-56 70Q-70 72-77 101",cat?"#353455":"#ffb361");
     // A teal bow and a red summer neckerchief.
     layer(0,48+breath*.5,1,.024*sin(t*5),()=>{
      if(cat){
       shape("M-29-7Q-32-13-26-14L-2-5L26-15Q32-13 30-6L29 10Q30 17 21 13L-1 5L-22 14Q-30 16-29 10Z","#368184","#174055",1.53);
       shape("M-25-8L-3-4L-23 3L-16 0ZM23-8L4-3L24 7L17 0","#71b3a1");
       shape("M-7-9Q0-10 7-8V9Q2 12-7 9Z","#5ca396","#164555",1.32)
      }else{
       shape("M-35-8L36-12L24 8L7 24Q-12 20-38 1Z","#cf393c","#973a31",1.6);
       shape("M-36 0Q-55-3-64 8Q-49 11-39 6Q-54 12-49 28Q-34 20-34 5Z","#e65241","#96382f",1.54);
       circle(-36,1,7,"#db453d","#982e2a",1.33);
       stroke("#ffaf66",1.4,-25,6,7,20,25,5);
       for(let i=0;i<4;i++)circle(i*9-12,8+4*sin(3*i),1.42,"#ffd48d")
      }
     });
     function paw(px,py,w,angle){
      layer(px,py,w/12,angle,()=>{
       shape("M-12 4Q-14-7-3-9Q10-11 13 0Q15 9 6 9L-6 9Q-13 10-12 4",cream,cat?"#bb8566":"#bd6f45",1.12);
       arc("#c7875c",.87,-5,8,-7,5,-4,2);arc("#c7875c",.87,3,8,2,5,4,2)
      })
     }
     paw(-52,112,13,-.11);
     if(wide){
      for(const j of [-1,1]){
       layer(j*21,0,j,0,()=>{
        shape("M-8 82Q-12 96-6 107Q5 114 15 102Q22 90 19 75Q-5 62-8 82",fur,shade,1.43)
       },1);
       paw(j*24,113,13,.07*j)
      }
     }
     layer(dx,dy,1,a,()=>{
      inkHead(cat,t,turn,shut,joy);
      if(shot===1){
       const dab=pulse(u,.72+delay,1.57+delay,.19);
       if(dab>.01)layer(61*turn-10,19,dab,0,()=>{
        shape("M-5-1Q-7-6-2-4Q4-8 5-2Q8 2 6 5Q1 7-2 4Q-8 5-5-1",ice,rim,.43)
       });
       const lick=pulse(u,1.19+delay,1.44+delay,.23);
       if(lick>.01)layer(62*turn,19,lick,.14,()=>{
        shape("M4 0Q-2 10-11 4Q-16-4-12-7Q-6-7-7-3Q-5 1 4 0","#f27d71","#b25249",.76);
        arc("#ffb2a1",.75,-11,-5,-12,-3,-9,1)
       })
      }
     });
     if(!wide){
      const targetX=mx-3,targetY=sip?my+91+25*(1-gulp):my+67-5*eat+22*(1-eat);
      const width=sip?22:33-5*ramp(u,.64+delay,.25);
      for(let side of [-1,1]){
       const px=targetX+width*side,py=targetY-(sip?28:9);
       arc(shade,24,side*38,78,side*46,103,px,py);
       arc(fur,21,side*38,78,side*46,103,px,py)
      }
      layer(targetX,targetY,1,0,()=>{
       if(sip){
        const fill=1-.85*ramp(u,.39+delay,.84);
        drink(cat,fill,3+(1-gulp)*13,my-targetY+16*(1-gulp))
       }else{
        const bite=ramp(u,.64+delay,.25);
        layer(0,-2,1-.24*bite,-.06*eat,()=>cake(bite));
        if(bite>0&&bite<1)for(let j=0;j<8;j++){
         circle(12*sin(j*8)+sin(j*26)*36*bite,-58+89*bite*bite,2*(1-bite),"#ed8d4f")
        }
       }
      });
      for(let j of [-1,1])paw(targetX+j*width,targetY-(sip?28:9),10.9,-j*.76)
     }
    },k)
   }
   c.save();
   hills();
   if(wide)layer(15,57,.952,0,chaise,.907);else layer(-64,-81,1.2,0,chaise);
   bougainvillea();
   friend(true);friend(false);
   if(wide){
    layer(320,555,1.08,0,()=>{
     tray();
     for(const side of [-1,1]){
      layer(side*31,-34,1.12,0,()=>drink(side>0,ending?.03:1,-9*side,-99));
      layer(side*109,-18,1.14,0,()=>{
       plate(ending);
       if(!ending)layer(0,-5,1,0,()=>cake(0))
      })
     }
    })
   }else{
    layer(320,611,1.48,0,()=>{
     tray();
     for(let j of [-1,1]){
      if(!sip)layer(j*33,-27,1.08,0,()=>drink(j>0,1,-j*6,-104));
      layer(j*88,-11,1.17,0,()=>{
       plate(true);
       if(sip)layer(0,-7,.65,0,()=>cake(1))
      })
     }
    })
   }
   if(ending){
    const a=pulse(u,.51,1.83,.39);
    if(a>.01)heart(322+sin(u*5)*5,130-49*ease((u-.5)/1.46),a*1.29,.09*sin(4*t),"#ee5361")
   }
   for(let j=0;j<7;j++){
    const v=(j*.526+t*(.095+j*.002))%1;
    const x=22+j*17+402*v+123*sin(v*5.47+j);
    const fade=wide?1:1-pulse(v,.109,.6,.1);
    if(fade<.01)continue;
    layer(x,711*v-56,.52+.21*cos(j*6),v*8+j,()=>{
     c.globalAlpha*=fade;shape("M-8-8Q4-12 8 5Q-4 11-8-8","#ee7e82cf","#ffd3ab",1.28)
    },.28+.58*abs(sin(v*7+j)))
   }
   inkPaper();c.restore()
  }

  const cuts=[[0,3.68,5.39,7.25],[0,2.02,4.02,6.12],[0,2.14,4.11,6.15],[0,2.05,3.96,5.98]];
  const effects=[inkAtami,inkBalcony,inkPort,inkLounge];
  return function draw(i,t,width){
   c.save();c.setTransform(width/640,0,0,width/640,0,0);
   c.lineCap="round";c.lineJoin="round";
   const starts=cuts[i],shot=starts.filter(time=>time<=t).length-1,u=t-starts[shot];
   const duration=(starts[shot+1]||lengths[i])-starts[shot];
   const k=1+.055*(shot===3?1-ease(u/duration):ease(u/duration));
   layer(320*(1-k),310*(1-k),k,0,()=>effects[i](shot,t,u));
   const curtain=1-min(ramp(u,0,.127),shot===3?1:ease((duration-u)/.123));
   if(curtain>0){c.globalAlpha=.34*curtain;c.fillStyle=i?"#fff5da":"#25274a";c.fillRect(0,0,640,640)}
   c.restore()
  }
 }
 return {studio,titles,lengths,descriptions,cues}
})();
