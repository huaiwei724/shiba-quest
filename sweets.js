"use strict";
// Art and hit targets share the same CSS-pixel geometry in both orientations.
const SugarView=(()=>{
 const PI=Math.PI,tau=2*PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const hues=[
  ["#ff8a77","#ff3337","#dd0730","#940629"],
  ["#c0ff4a","#6cde16","#27af15","#127523"],
  ["#fff98e","#ffe325","#ffb80b","#d56c07"],
  ["#75ecff","#15acff","#1863f6","#2733ae"]
 ];
 const shape=[
  "M-25-11Q-25-25-11-25H11Q25-25 25-11V11Q25 25 11 25H-11Q-25 25-25 11Z",
  "M-9-23Q0-31 9-23L24-8Q31 0 24 9L9 24Q0 31-9 24L-24 9Q-31 0-24-8Z",
  "M-6-25Q0-28 6-25L21-16Q25-13 25-8L25 10Q25 15 20 18L5 26Q0 29-6 26L-21 17Q-25 14-25 9V-8Q-25-13-21-16Z",
  "M-20-19Q-9-23 12-25Q28-27 25-12L15 18Q11 33-1 24L-24 0Q-34-15-20-19Z"
 ];
 const heart="M0 18C-6 13-24 2-20-10Q-15-22 0-12Q15-22 20-10C24 2 6 13 0 18Z";
 const star="M0-18L5-7L18-5L9 3L11 15L0 9L-11 15L-9 3L-18-5L-5-7Z";
 const sparkle="M0-12Q2-1 10 0Q2 1 0 12Q-2 1-10 0Q-2-1 0-12";
 function grad(c,y,len,colors){
  const p=c.createLinearGradient(0,y,0,y+len);
  colors.forEach((s,i)=>p.addColorStop(i/(colors.length-1),s));return p
 }
 function fill(c,p,color,stroke,width){
  if(color){c.fillStyle=color;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin="round";c.stroke(p)}
 }
 function disc(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
 }
 function box(c,x,y,w,h,r,color,stroke,sw){
  const p=new Path2D(),t=Math.min(r,h/2,w/2);
  if(p.roundRect)p.roundRect(x,y,w,h,t);
  else{
   p.moveTo(x+t,y);p.lineTo(x+w-t,y);p.quadraticCurveTo(x+w,y,x+w,y+t);
   p.lineTo(x+w,y+h-t);p.quadraticCurveTo(x+w,y+h,x+w-t,y+h);
   p.lineTo(x+t,y+h);p.quadraticCurveTo(x,y+h,x,y+h-t);
   p.lineTo(x,y+t);p.quadraticCurveTo(x,y,x+t,y);p.closePath()
  }
  fill(c,p,color,stroke,sw)
 }
 function at(c,x,y,k,fn,rot=0){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(k,k);fn();c.restore()
 }
 function mark(c,path,x,y,k,col,stroke,w,rot){
  at(c,x,y,k,()=>fill(c,new Path2D(path),col,stroke,w),rot)
 }
 function blossom(c,x,y,k,a=0){
  at(c,x,y,k,()=>{
   for(let i=0;i<5;i++){
    c.rotate(tau/5);
    fill(c,new Path2D("M0 1Q-10-6-5-13Q-3-15 0-12Q4-16 6-12Q10-5 0 1Z"),grad(c,-13,14,["#fff2df","#ff95af","#ed426a"]),"#ffcdda",.7)
   }
   disc(c,0,0,4,"#ffb31b");disc(c,-1,-1,2,"#fff2a6")
  },a)
 }
 function arrow(c,vertical){
  at(c,0,0,1,()=>{
   const rim="#303030";
   // One two-ended arrow. The silver body stays distinct from all four candy flavours.
   const shape="M-29 0L-12-19Q-9-22-9-18V-10H9V-18Q9-22 12-19L29 0L12 19Q9 22 9 18V10H-9V18Q-9 22-12 19Z";
   mark(c,shape,0,2,1,"#505050",rim,2);
   mark(c,shape,0,-1,1,grad(c,-20,39,["#ffffff","#efefef","#a6a6a6","#dfdfdf"]),rim,2.35);
   mark(c,"M-25 0L-12-15V-6H12V-15L25 0Z",0,-1,1,"#fff");
   mark(c,"M-25 0L-12 14V6H12V14L25 0",0,-1,1,null,"#fafafa",1.55);
   for(const r of [0,PI])mark(c,"M13-6L19 0L13 6",0,-1,1,null,rim,3.15,r);
   for(const x of [-4,0,4])box(c,x-1,-6,2,10,1,"#737373");
  },vertical?PI/2:0)
 }
 function propeller(c){
  const blade="M-3 2C-5-6-14-16-10-23C-8-28 4-30 8-24Q12-20 7-11L3 1Z";
  // Dark roots and bright wing tips keep the blade count legible on small screens.
  for(let i=0;i<4;i++){
   at(c,0,0,1,()=>{
    mark(c,blade,0,1,1,"#474747","#292929",2.2);
    mark(c,blade,0,-1,1,grad(c,-28,26,["#fff","#e9e9e9","#939393","#444"]),"#303030",2.1);
    mark(c,"M-8-21Q-1-25 7-21L6-17Q-1-21-8-17Z",0,-1,1,"#595959");
    mark(c,"M-7-15Q-6-12-3-9",0,-1,1,null,"#fff",2.3)
   },i*PI/2+.47)
  }
  disc(c,0,0,10.8,"#272727");disc(c,0,-.8,8.8,"#fff");
  disc(c,0,-.7,6.2,"#606060");disc(c,-1.5,-2.5,2.85,"#fff");
 }

 function gem(c,n){
  const power=Sweet.type(n),k=Sweet.color(n);
  if(power===Sweet.ROW||power===Sweet.COL)return arrow(c,power===Sweet.COL);
  if(power===Sweet.PROP)return propeller(c);
  if(power===Sweet.BALL){
   disc(c,0,2,28,"#491f7b");disc(c,0,0,28,"#ffc43d");
   const rainbow=["#f62858","#ff9a19","#ffeb27","#36e12f","#13cbf6","#5450ff","#d53df8"];
   for(let i=0;i<rainbow.length;i++){
    c.save();c.rotate(i*tau/7);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(11,-5,25,0);c.arc(0,0,25,0,tau/7+.018);c.quadraticCurveTo(11,5,0,0);c.fillStyle=rainbow[i];c.fill();c.restore()
   }
   disc(c,0,0,15,"#642575");mark(c,star,0,0,.737,"#fff2af","#fff",1.45);
   mark(c,sparkle,17,-16,.94,"white")
  }else{
   const [top,mid,base,edge]=hues[k],p=new Path2D(shape[k]);
   c.save();c.translate(0,2.5);fill(c,p,edge,edge,2.4);c.restore();
   c.save();c.translate(0,-1);fill(c,p,grad(c,-26,52,[top,mid,base]),mid,2.2);
   c.scale(.915,.906);fill(c,p,grad(c,-23,49,[mid,base,mid]),"#ffffff46",1.2);
   c.restore();
   if(power===3){
    // Preserve the flavour-coloured shell underneath a raised heart fuse.
    mark(c,heart,0,.8,1.01,"#9e1659","#fff6ae",3.8);
    mark(c,heart,0,-.9,.891,grad(c,-16,28,["#ff9ca9","#ff3469","#cb085f"]),"#ffe6da",1.4);
    mark(c,"M-13-8Q-11-13-6-11",0,0,1,null,"#fff",2.4);
    mark(c,"M6-15Q8-27 19-22",0,0,1,null,"#952558",3.9);
    mark(c,sparkle,17,-21,.93,"#fff6a4","#ff9015",1.7,.29)
   }else{
    const emblems=[heart,"M-11 12Q-22-9 17-18Q22 18-7 14L7-6Z",star,"M-18-5H-3L3-17L5-4H16L3 4L-2 16L-4 5Z"];
    const ex=k===3?2:0;
    mark(c,emblems[k],ex,2.9,.596,"#ffffff47");
    mark(c,emblems[k],ex,1,.596,edge+"63")
   }
  }
  mark(c,"M-17-11C-17-19-7-22 0-19Q-9-16-12-11Q-15-8-17-11",-1,-1,k===1?.76:.94,"#ffffffbc");
  disc(c,-18,-6,1.43,"#ffffffb8")
 }
 const cache=new Map();
 function piece(c,n,x,y,sz,rot=0){
  if(!cache.has(n)){
   const icon=document.createElement("canvas");icon.width=icon.height=160;
   const ctx=icon.getContext("2d");at(ctx,80,80,2.47,()=>gem(ctx,n));cache.set(n,icon)
  }
  at(c,x,y,1,()=>c.drawImage(cache.get(n),-sz/2,-sz/2,sz,sz),rot)
 }
 function layout(w,h){
  const landscape=w/h>=.9,small=h<555;
  const edge=landscape?Math.min(h*.97,w*.94):Math.min((w-6)*1.47,h-clamp(h*.321,178,236));
  const cell=Math.max(10,Math.min(94,edge/(Sweet.H+.42)));
  const gap=cell*.203,width=cell*Sweet.N+2*gap,side=cell*Sweet.H+2*gap;
  const left=(w-width)/2,top=landscape?(h-side)/2:(h-side)*(h-side>=258?.394:.468);
  const rect={w,h,side,left,top,gap,cell,landscape,small,actions:[]};
  const rail=landscape?Math.min(left*.843,h*.295,239):Math.min(w-21,width*1.15);
  const badge=landscape?clamp(Math.min(rail*.471,h*.09),35,67):clamp(Math.min((h-side)*.191,w*.139),39,59);
  const x=landscape?w-left/2:w/2,y=landscape?h*.47:top+side+Math.min(66,(h-side)*.201)+badge*.456;
  rect.rail=rail;rect.badge=badge;
  for(let n=0;n<4;n++){
   rect.actions.push(landscape?[x,y+(n-1.5)*badge*1.255]:[x+(n-1.5)*badge*1.53,y])
  }
  return rect
 }
 function text(c,s,x,y,size,col="#fffaf4",stroke=null,weight=800){
  c.save();c.textAlign="center";c.textBaseline="middle";
  c.font=weight+" "+size+'px system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
  if(stroke){c.strokeStyle=stroke;c.lineWidth=size*.127;c.lineJoin="round";c.strokeText(s,x,y)}
  c.fillStyle=col;c.fillText(s,x,y);c.restore()
 }
 function plaque(c,x,y,w,h,r){
  box(c,x,y+4.1,w,h,r,"#79203a","#8a3241",3);
  box(c,x,y,w,h,r,grad(c,y,h,["#f44470","#cc084c","#a90946"]),"#ffaf54",2.6);
  box(c,x+4,y+4,w-8,h-8,r-3,null,"#ff7190",1.3)
 }
 function cover(c,image,w,h){
  if(image?.width){
   const scale=Math.max(w/image.width,h/image.height);
   c.drawImage(image,(w-image.width*scale)*(w<h?.095:.5),(h-image.height*scale)*.5,image.width*scale,image.height*scale)
  }else{c.fillStyle=grad(c,0,h,["#ffd5ac","#b3e3fa","#ffbfd0","#994831"]);c.fillRect(0,0,w,h)}
 }
 // Walk just the outer edges of the playable cells, rounding each step.
 function framePath(L){
  const {left,top,gap,cell}=L,edges=new Map(),width=Sweet.N+1;
  for(const i of Sweet.cells){
   const x=i%Sweet.N,y=Math.floor(i/Sweet.N),p=y*width+x;
   if(!Sweet.inside(i-Sweet.N))edges.set(p,p+1);
   if(x===Sweet.N-1||!Sweet.inside(i+1))edges.set(p+1,p+width+1);
   if(!Sweet.inside(i+Sweet.N))edges.set(p+width+1,p+width);
   if(!x||!Sweet.inside(i-1))edges.set(p+width,p)
  }
  const loop=[],first=edges.keys().next().value;
  let p=first;
  do{
   loop.push([left+gap+(p%width)*cell,top+gap+Math.floor(p/width)*cell]);p=edges.get(p)
  }while(p!==first);
  const shape=new Path2D(),n=loop.length;
  for(let j=0;j<n;j++){
   const [x,y]=loop[j],[ax,ay]=loop[(j+n-1)%n],[bx,by]=loop[(j+1)%n];
   const r=.306;
   shape[j?"lineTo":"moveTo"](x+(ax-x)*r,y+(ay-y)*r);
   shape.quadraticCurveTo(x,y,x+(bx-x)*r,y+(by-y)*r)
  }
  shape.closePath();return shape
 }
 function background(c,image,L){
  const {w,h,left,top,side,landscape,cell,gap,rail}=L;
  cover(c,image,w,h);
  const contour=L.contour=framePath(L);
  c.save();
  c.shadowColor="#5c0a30ae";c.shadowBlur=cell*.34;c.shadowOffsetY=cell*.16;
  fill(c,contour,"#db5e3f","#93353e",gap*2.06);
  c.restore();
  fill(c,contour,null,grad(c,top,side,["#fffbde","#ffc46d","#ff9056","#ffcf6e"]),gap*1.78);
  fill(c,contour,null,"#fff8e7",gap*1.17);
  fill(c,contour,"#91abda","#819dd3",gap*.62);
  c.save();c.clip(contour);
  for(const i of Sweet.cells){
   const x=i%Sweet.N,y=Math.floor(i/Sweet.N);
   box(c,left+gap+x*cell,top+gap+y*cell,cell+.56,cell+.56,cell*.09,(x+y)%2?"#adceef":"#c8e6ff","#99bade",.72)
  }
  c.restore();
  for(const x of [1,Sweet.N-1])blossom(c,left+gap+x*cell,top+gap+.09*cell,cell*.018,x*.41);
  mark(c,heart,w/2,top+gap+cell*1.48,cell*.015,"#ff5178","#fff2ce",2.4);
  if(!landscape&&(h-side)>Math.max(310,Math.min(354,w*.84))){
   const yy=top-112*Math.min(1.22,Math.max(.94,rail/355));
   text(c,"櫻花糖果店",w/2,yy,Math.min(w*.08,32),"#fff7c6","#a1243f",900);
   for(const s of [-1,1])blossom(c,w/2+s*Math.min(w*.264,116),yy,.98,s*.3)
  }
 }

 function action(c,x,y,r,index,sound){
  at(c,x,y,r/32,()=>{
   disc(c,0,3,31,"#5c1447");disc(c,0,0,31,"#ffce77");disc(c,0,0,29,"#102e85");
   const glass=c.createLinearGradient(0,-29,0,28);
   glass.addColorStop(0,"#91fbff");glass.addColorStop(.46,"#1fc4ff");glass.addColorStop(1,"#1263cc");
   c.beginPath();c.arc(0,-2,27,0,tau);c.fillStyle=glass;c.fill();
   if(index===0){
    for(const s of [-1,1])box(c,s*7-4,-15,8,26,3,"#fff8e2","#3c5198",1.4)
   }else if(index===1){
    mark(c,"M-6 5Q-23-18 0-19Q23-18 6 5Z",0,0,1,"#ffe842","#ed8036",2.6);
    mark(c,"M-7-10Q-6-15 1-15",0,0,1,null,"#fff",3.5);
    box(c,-7,5,14,9,4,"#fff6cd","#334984",2.6);
    mark(c,sparkle,14,-14,.55,"#ffec79")
   }else if(index===2)text(c,"?",0,-3,36,"white","#285da9");
   else{
    mark(c,"M-7 8V-10L13-15V5M-6-4L12-9",0,0,1,null,"#fffdf7",4);
    for(let i=0;i<2;i++)disc(c,-10+i*20,8-i*3,6,"#fffdf7");
    if(!sound)mark(c,"M-16-18L16 16",0,0,1,null,"#cd044e",6)
   }
  })
 }
 function hud(c,L,s){
  const {landscape,rail,left,w,h,side,top,badge,actions}=L;
  const num=s.points.toLocaleString("en-US");
  const starCount=s.total>=s.gold?3:s.total>=s.silver?2:s.total>=s.need?1:0;
  function stars(cx,cy,d){
   for(let i=-1;i<=1;i++)mark(c,star,cx+i*d*1.18,cy+(i?0:-d*.16),d*.0277,i+1<starCount?"#ffdc37":"#8a2449","#ffcb72",2.25,i*.15)
  }
  const progress=Math.min(1,s.amount/s.goal);
  function bar(x,y,w,h){
   box(c,x,y,w,h,h/2,"#912044","#ff8091",1.4);
   if(progress)box(c,x,y,w*progress,h,h/2,grad(c,y,h,["#ffe99a","#ffb500"]),null)
  }
  if(landscape){
   const k=rail/173,x=left/2,y=Math.max(7,Math.min(h*.111,h*.55-rail*1.63));
   at(c,x,y,k,()=>{
    plaque(c,-86,0,172,287,31);stars(0,37,33);
    text(c,"訂單 "+s.total+(s.total<s.need?" / "+s.need:""),0,75,20);
    box(c,-72,94,144,92,19,"#fff3d9","#8e1638",2.7);
    piece(c,s.target,-40,128,48);
    text(c,s.targetName,22,118,18,"#7e3042");
    text(c,s.amount+" / "+s.goal,22,145,21,"#bd1740");
    bar(-59,162,118,12);
    text(c,s.timer,0,216,37,s.fever?"#ffe03a":"white","#771534");
    text(c,num+" 分",0,258,21,"#fff1b3","#803243")
   });
   const end=y+287*k;
   if(s.notice){
    text(c,s.notice,x,Math.min(h-19,end+26),Math.min(rail/(s.notice.length+.7),22),"#fff5bb","#932446")
   }
   const [cx,cy]=actions[0];plaque(c,cx-badge*.77,cy-badge*.76,badge*1.54,badge*5.31,badge*.73);
   if(!s.playing&&h>408){
    const f=clamp(rail*.109,14,20),base=actions[3][1]+badge*.92;
    text(c,"滑動交換",cx,base,f,"#fff","#842039");text(c,"點按引爆",cx,base+f*1.42,f,"#fff","#842039")
   }
  }else{
   const x=w/2,k=Math.min(rail/355,(top-17)/73,1.47);
   at(c,x,top-10-73*k,k,()=>{
    plaque(c,-177,0,354,72,23);
    text(c,s.timer,-128,22,24,s.fever?"#ffe05f":"#fff","#7e183c");
    text(c,num+" 分",-127,48,15,"#fffac4");
    box(c,-79,7,149,57,16,"#fff1de","#972743",1);
    piece(c,s.target,-52,32,42);
    text(c,s.targetName,14,21,15,"#672941");
    text(c,s.amount+" / "+s.goal,14,41,17,"#be1444");
    bar(-67,51,125,9);stars(121,25,22);
    text(c,"訂單 "+s.total+(s.total<s.need?"/"+s.need:""),120,48,15)
   });
   const infoY=(top+side+actions[0][1]-badge*.5)*.5;
   const msg=s.notice||(s.total>=s.need&&s.total<s.gold?"下一顆星・完成 "+(s.total<s.silver?s.silver:s.gold)+" 單":s.fever?"最後 30 秒・雙倍分數":"同色四連變箭頭・2×2 變螺旋槳");
   const f=clamp(w*.041,14,20),tw=Math.min(w-20,Math.max(8,msg.length+.7)*f+20);
   if(s.total<s.need||h-(actions[0][1]+badge/2)>54){
   box(c,x-tw/2,infoY-f*.92,tw,f*1.86,f,"#fff7e8f7","#e89b69",1.6);
   text(c,msg,x,infoY,f,"#a6264d");
   }
   const room=h-(actions[0][1]+badge/2);
   if(room>54&&s.total<s.need){
    const y=h-room/2,sz=Math.min(37,room*.5);
    box(c,x-139,y-24,278,48,24,"#840c3aca","#ffdeaa",1.8);
    piece(c,40,x-106,y,sz);text(c,"＋",x-77,y,17);piece(c,30,x-47,y,sz);
    text(c,"＝ "+Sweet.hearts+" 顆愛心炸彈",x+51,y,16)
   }
  }
  actions.forEach(([x,y],i)=>action(c,x,y,badge/2,i,s.sound))
 }
 // A tiny side-on Shiba. Opposite pairs of paws trade places in the air.
 function sprint(c,x,y,cell,t,vertical){
  const beat=t*tau*2.6,leap=Math.sin(beat),reach=Math.cos(beat),bob=-3.3*leap**2;
  const outline="#733229",fur="#f49a36",cream="#fff3cf";
  at(c,x,y,cell/49,()=>{
   const draw=(d,col,line=outline,w=1.8)=>mark(c,d,0,0,1,col,line,w);
   function paw(front,near){
    const dir=front?1:-1,phase=near?1:-1;
    const angle=dir*(-.21-.96*reach*phase);
    at(c,front?2:-14,5,1,()=>{
     draw("M-4 0 Q-5 5-2 11 Q2 15 6 11 Q7 8 3 7 L4 0",near?fur:"#c25e29");
     disc(c,1,10,2.8,near?cream:"#f7cb8b")
    },angle)
   }
   c.translate(0,bob);
   at(c,-18,1,1,()=>{
    draw("M2 0C-16 1-20-17-9-19C-1-22 4-12-1-9Q-6-7-8-12Q-8-5 3-6Z",fur);
    draw("M-11-15Q-8-19-4-17Q1-15-2-11Q-4-9-6-13Z",cream,null)
   },leap*.21);
   paw(false,false);paw(true,false);
   draw("M-23 4C-23-9-8-10 3-8Q17-7 9 8C4 15-20 14-23 4Z",fur);
   draw("M-17 8Q-2 11 6 1L8 7Q3 14-17 10Z",cream,null);
   paw(false,true);paw(true,true);
   at(c,2,-4,1,()=>{
    draw("M0 0Q-11-10-23-5L-17-1L-22 3Q-13 1-3 5Z","#ee2854");
    draw("M-3-4L9 4L6 9Q-5 7-5-1Z","#ff4066")
   },.16*leap);
   at(c,11,-7,1,()=>{
    draw("M-12 6Q-15 0-13-6L-14-17Q-14-20-4-13Q1-15 5-13L12-18Q15-18 13-6L14-1Q22-1 20 4Q19 13 3 13Q-8 13-12 6Z",fur);
    draw("M-11-13L-10-7L-5-10Z","#e8806a",null);
    draw("M-11 3Q-5 6 0 2Q4-3 12 0L19 1Q22 8 10 11Q-4 14-11 3Z",cream,null);
    disc(c,5,-4,2.3,"#391f23");disc(c,5.6,-4.7,.65,"#fff");
    disc(c,17.6,.2,2.5,"#391f23");disc(c,-1,.4,2,"#fb9c82");
    draw("M8 5Q12 8 15 4",null,outline,1.4);
    blossom(c,-11,-7,.38,.23)
   },-.072*leap)
  },vertical?-PI/2:0)
 }
 function dash(c,line,p,cell,X,Y){
  const {path,row}=line;
  const start=row?path[0]:path.at(-1),end=row?path.at(-1):path[0];
  const x0=X(start),y0=Y(start),length=Math.abs(X(end)-x0)+Math.abs(Y(end)-y0)+cell*1.36;
  const d=p*length-.68*cell,x=x0+(row?d:0),y=y0-(row?0:d);
  c.save();c.globalAlpha=Math.min(1,(1-p)*6,p*10);
  at(c,x,y,1,()=>{
   const l=Math.max(.2,d+cell*.64);
   box(c,-l,-cell*.13,l,cell*.26,cell*.12,"#fff8b5d9","#ffae40",cell*.066);
   box(c,-l,-cell*.026,l,cell*.052,2,"#fff");
   for(let i=0;i<4;i++){
    const u=(p*3+i*.25)%1;
    mark(c,i%2?heart:sparkle,-cell*(.62+1.55*u),cell*(i%2?-1:1)*(.09+.43*u),cell*(.007-.005*u),i%2?"#fc4983":"#fffbed","#fefdd4",1.6)
   }
  },row?0:-PI/2);
  sprint(c,x,y,cell,p,!row);
  c.restore()
 }

 function impact(c,i,p,cell,X,Y){
  const x=X(i),y=Y(i),fade=Math.sin(p*PI);
  for(const k of Sweet.cross(i)){
   const d=k===i?1:.65;
   const u=clamp(p*1.27,0,1);
   c.save();c.globalAlpha=fade*d;
   const cx=x+(X(k)-x)*u,cy=y+(Y(k)-y)*u;
   mark(c,sparkle,cx,cy,cell*(.01+.024*fade),"#fff","#676767",1.1,p*PI);
   c.restore()
  }
  c.save();c.globalAlpha=1-p;
  c.beginPath();c.arc(x,y,cell*(.26+.94*p),0,tau);
  c.strokeStyle="#ffffff";c.lineWidth=cell*.068*(1-p);c.stroke();c.restore()
 }
 function fly(c,L,flight,p,X,Y){
  const {cell,left,top,gap}=L,{from,to}=flight;
  const x0=X(from),y0=Y(from),x1=X(to),y1=Y(to);
  const dx=x1-x0,dy=y1-y0,side=x0+x1<L.w?1:-1;
  const bx=clamp((x0+x1)/2+side*(Math.abs(dy)*.29+.41*cell),left+cell,L.w-left-cell);
  const by=Math.max(top+gap,(y0+y1)/2-Math.min(3.6*cell,1.28*cell+Math.abs(dx)*.39));
  const curve=(a,b,d,u)=>(1-u)**2*a+2*(1-u)*u*b+u*u*d;
  const height=Math.sin(p*PI),t=p*p*(3-2*p);
  const x=curve(x0,bx,x1,t),y=curve(y0,by,y1,t);
  if(reduced){impact(c,to,p,cell,X,Y);return}
  c.save();
  // A ring predicts the landing. The rotor itself flies above all the other pieces.
  const ring=cell*(.55-.15*t);
  c.beginPath();c.arc(x1,y1,ring,0,tau);
  c.strokeStyle="#3c354d99";c.lineWidth=.118*cell;c.stroke();
  c.strokeStyle="#fff";c.lineWidth=.065*cell;c.stroke();
  for(let j=1;j<9;j++){
   const u=t-j*.027;
   if(u<=0)break;
   const cx=curve(x0,bx,x1,u),cy=curve(y0,by,y1,u);
   c.globalAlpha=(1-j/9)*height;
   disc(c,cx,cy,cell*.145,"#fff9e1");
   if(j%3===1)mark(c,sparkle,cx+cell*.25*Math.sin(j),cy+cell*.3*Math.cos(j),cell*.017,"#fff",null,0,u*PI)
  }
  c.globalAlpha=1;
  at(c,x,y+height*cell*.46,1,()=>{
   c.scale(1,.37);disc(c,0,0,cell*.5,"#37244055")
  });
  const size=cell*(1.08+.44*height);
  for(const side of [0,PI]){
   c.beginPath();c.arc(x,y,size*.507,side+p*12,side+p*12+2.05);
   c.strokeStyle="#ffffffcb";c.lineWidth=cell*.05;c.stroke()
  }
  piece(c,50,x,y,size,6*PI*p);
  c.restore()
 }

 function board(c,L,s,fx=null){
  const {cell,left,top,gap}=L,X=i=>left+gap+(i%Sweet.N+.5)*cell,Y=i=>top+gap+(Math.floor(i/Sweet.N)+.5)*cell;
  const p=fx?.p||0,kind=fx?.type,result=fx?.result;
  c.save();c.clip(L.contour||framePath(L));
  for(const i of Sweet.cells){
   if(fx?.gone?.has(i))continue;
   let x=X(i),y=Y(i),size=cell,rot=0,n=fx?.formed?.get(i)??s.board[i];
   if(i===s.selected||s.hint?.includes(i)){
    const w=cell*.925,sel=i===s.selected;
    box(c,x-w/2,y-w/2,w,w,cell*.22,sel?"#fff3a0":"#ffffbc",sel?"#dc2055":"#f8920e",cell*.067);
    size*=.895
   }
   if((kind==="drag"||kind==="swap")&&fx.pair.includes(i)){
    const j=fx.pair.find(k=>k!==i);
    const q=kind==="drag"?p:(1-(fx.release||0))*(1-p)**2;
    x+=(X(j)-x)*q;y+=(Y(j)-y)*q
   }
   if(kind==="fall"&&fx.changed.has(i)){
    const rows=fx.changed.get(i),duration=fx.ms||290;
    const delay=reduced?0:((i%Sweet.N)*5%Sweet.N)*4.2;
    const u=clamp((duration*p-delay)/Sweet.dropTime(rows),0,1);
    // Gravity through the first 72%, then a short damped contact and rebound.
    if(reduced)y-=rows*cell*(1-p);
    else if(u<.72){
     const d=u/.72;y-=rows*cell*(1-(.12*d+.88*d*d));
     size*=1-.026*d
    }else{
     const d=(u-.72)/.28;
     y-=cell*Math.sin(d*PI)*(.087+Math.min(.046,rows*.009))*(1-d*.67);
     size*=1+.061*Math.sin(2*PI*d)*(1-d)
    }
   }
   if(kind==="clear"){
    if(result.armed.has(i)&&!reduced){
     const contact=fx.sweep?.get(i)??.26;
     const charge=clamp((p-contact+.09)*3.6,0,1);
     if(charge>0){
      disc(c,x,y,cell*(.41+.1*charge),"#fffdb4");
      size*=1+.14*charge;
      rot=.11*charge*Math.sin(p*20)
     }
    }
    if(result.fired.get(i)===Sweet.PROP){
     if(!reduced){size*=1+.12*p;rot=p*p*PI*2}
    }else if(result.clear.has(i)){
     const when=fx.sweep?.get(i);
     const a=when==null||reduced?clamp((p-((i*43)%13)/85)*1.35,0,1):clamp((p-when+.119)*6.6,0,1);
     size*=Math.max(0,1+.24*Math.sin(a*PI)-a*a);
     rot=a*.36;
     if(a>.03)for(let j=0;j<4;j++){
      const v=i*17+j*PI/2;
      disc(c,x+Math.cos(v)*cell*a*.6,y+Math.sin(v)*cell*a*.6,cell*(1-a)*.114,["#fff3cd","#ffe491","#ff6999","#ffffff"][j])
     }
    }
    const born=result.converted.get(i)??result.created.get(i);
    if(born!==undefined){
     const d=clamp((p-(i%9)*.038)*1.54,0,1);
     if(d>.29)n=born;
     size*=1+.26*Math.sin(d*PI);rot=-.34*Math.sin(2*d*PI)
    }
   }
   if(size>.4)piece(c,n,x,y,size,rot)
  }
  c.restore();
  if(kind==="fly"){
   for(const flight of fx.flights)fly(c,L,flight,p,X,Y);
   return
  }
  if(kind!=="clear")return;
  c.save();
  if(!reduced){
   for(const to of result.landings)impact(c,to,p,cell,X,Y);
   for(const {from} of result.flights)impact(c,from,p,cell,X,Y)
  }
  if(!result.converted.size){
   const bombs=Array.from(result.fired).filter(([,power])=>power===3);
   if(bombs.length>3){
    // Keep one readable heart silhouette. Other bombs ripple in order of distance.
    const center=bombs[0][0],cx=X(center),cy=Y(center);
    const k=cell*(.28+.72*Math.sin(Math.min(1,p*1.65)*PI*.5));
    c.globalAlpha=Math.min(1,2.2*(1-p));
    mark(c,heart,cx,cy,k*.16,"#ff35766b","#fff9d5",1.35);
    mark(c,heart,cx,cy,k*.151,null,"#ff2468",1.13);
    for(const [i] of bombs){
     const x=X(i),y=Y(i),lag=Math.hypot(x-cx,y-cy)/cell*.037;
     const u=clamp((p-lag)*1.78,0,1);
     if(!u||u>=1)continue;
     const a=Math.sin(PI*u);
     c.globalAlpha=a;
     mark(c,heart,x,y-cell*.33*u,cell*(.011+.019*a),"#ff3976","#fff7ed",2.7,.18*Math.sin(i));
     for(let j=0;j<3;j++){
      const angle=j*tau/3+i*.75;
      mark(c,sparkle,x+Math.cos(angle)*cell*u,y+Math.sin(angle)*cell*u,cell*.014*a,"#fff2a6")
     }
    }
   }else for(const [i] of bombs){
    const x=X(i),y=Y(i),large=bombs.length===2;
    const k=cell*(.33+.67*Math.sin(Math.min(1,p*1.78)*PI*.5))*(large?1.16:1);
    c.globalAlpha=1-p**1.6;
    mark(c,heart,x,y,k*.161,"#ff477563","#fff9d5",1.32);
    mark(c,heart,x,y,k*.15,null,"#fa3d75",.95);
    if(!reduced){
     for(let j=0;j<14;j++){
      const a=tau*j/14,px=x+2.76*k*Math.sin(a)**3;
      const py=y-k*.169*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));
      mark(c,heart,px,py,cell*.008,"#ff5372","#fff5db",2.75,j*.18-.7)
     }
    }
   }
  }
  c.globalAlpha=1;
  for(const line of result.lines){
   if(!reduced)dash(c,line,p,cell,X,Y);
   else for(const i of line.path)mark(c,sparkle,X(i),Y(i),cell*.021,"#fff7c2")
  }
  if(result.converted.size||!result.lines.length&&!result.flights.length&&!result.landings.length&&(result.clear.size>35||fx.chain>=4)){
   const label=result.converted.size?"愛心炸彈 ×"+result.converted.size:fx.chain>=4?fx.chain+" 連鎖！":"大爆發！";
   c.globalAlpha=Math.sin(Math.PI*p)**.45;
   text(c,label,left+gap+cell*Sweet.N/2,top+gap+cell*(Sweet.H/2-p),cell*.72,"#ffef89","#b01045",900)
  }
  c.restore()
 }
 function fit(canvas,L,ratio){
  canvas.width=Math.round(L.w*ratio);canvas.height=Math.round(L.h*ratio);
  const c=canvas.getContext("2d");c.setTransform(ratio,0,0,ratio,0,0);return c
 }
 return {layout,background,hud,board,fit,piece}
})();
