"use strict";
// Shared toy-sized world. Geometry is merged per rigid part with baked skylight.
const ShibaWorld=(()=>{
 const T=THREE, PI=Math.PI,tau=2*PI,sin=Math.sin,cos=Math.cos,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const proto=new Map(),palette=new Map();
 const makeGroup=(parent,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o};
 const geo=(key,fn)=>{if(!proto.has(key))proto.set(key,fn());return proto.get(key)};
 const ink=c=>{if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)};
 class Parts{
  constructor(){this.v=[];this.c=[];this.i=[]}
  vertex(x,y,z,c,b=1){this.v.push(x,y,z);const a=ink(c);this.c.push(Math.min(a.r*b,1),Math.min(a.g*b,1),Math.min(a.b*b,1))}
  face(points,c,b=1){
   const at=this.v.length/3;
   points.forEach(p=>this.vertex(p[0],p[1],p[2],c,b));
   for(let i=2;i<points.length;i++)this.i.push(at,at+i-1,at+i)
  }
  shape(geom,x,y,z,sx,sy,sz,color,rx=0,ry=0,rz=0,light=1){
   const P=geom.attributes.position,N=geom.attributes.normal;
   const basis=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)),v=new T.Vector3(),n=new T.Vector3(),first=this.v.length/3;
   for(let i=0;i<P.count;i++){
    v.fromBufferAttribute(P,i);v.set(v.x*sx,v.y*sy,v.z*sz).applyMatrix4(basis);
    n.fromBufferAttribute(N,i);n.set(n.x/sx,n.y/sy,n.z/sz).normalize().applyMatrix4(basis);
    const shade=.55+.24*n.y+.52*Math.max(0,n.y*.77-n.x*.50+n.z*.35);
    this.vertex(v.x+x,v.y+y,v.z+z,color,shade*light);
   }
   if(geom.index)for(const a of geom.index.array)this.i.push(a+first);
   else for(let i=0;i<P.count;i++)this.i.push(first+i)
  }
  ell(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,k=10){this.shape(geo("e"+k,()=>new T.SphereGeometry(1,k,Math.max(4,Math.round(k*.68)))),x,y,z,w,h,d,c,rx,ry,rz)}
  block(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){this.shape(geo("box",()=>new T.BoxGeometry()),x,y,z,w,h,d,c,rx,ry,rz)}
  cyl(x,y,z,bt,tp,h,c,n=12,rx=0,rz=0){const r=tp/bt;this.shape(geo("c"+n+"-"+r.toFixed(3),()=>new T.CylinderGeometry(r,1,1,n)),x,y,z,bt,h,bt,c,rx,0,rz)}
  ring(x,y,z,r,th,c,rx=0,ry=0,arc=tau){this.shape(geo("r"+th/r+"-"+arc,()=>new T.TorusGeometry(1,th/r,7,18,arc)),x,y,z,r,r,r,c,rx,ry)}
  disc(x,y,z,rx,rz,c,k=20){const a=this.v.length/3;this.vertex(x,y,z,c);for(let i=0;i<=k;i++){const t=tau*i/k;this.vertex(x+rx*cos(t),y,z+rz*sin(t),c);if(i)this.i.push(a,a+i,a+i+1)}}
  build(parent,x=0,y=0,z=0){
   const buf=new T.BufferGeometry();
   buf.setAttribute("position",new T.Float32BufferAttribute(this.v,3));buf.setAttribute("color",new T.Float32BufferAttribute(this.c,3));buf.setIndex(this.i);
   const m=new T.Mesh(buf,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);parent.add(m);return m
  }
 }
 function add(parent,fn,x=0,y=0,z=0){const b=new Parts();fn(b);return b.build(parent,x,y,z)}
 // Software z-buffer uses exactly the same perspective, triangle meshes and poses when WebGL is unavailable.
 function cpuSurface(canvas){
  const ctx=canvas.getContext("2d",{alpha:true});
  let W,H,depth,frame,rgba,buf=new Float32Array(0),rgb=new Float32Array(0),plane=new Float32Array(0);
  const vp=new T.Matrix4(),mvp=new T.Matrix4(),frustum=new T.Frustum(),lut=new Float32Array(2049);
  for(let i=0;i<lut.length;i++)lut[i]=Math.min(255,255*Math.pow(i/2048,.46));
  function draw(scene,camera){
   if(!ctx)return;
   if(canvas.width!==W||canvas.height!==H){
    W=canvas.width;H=canvas.height;depth=new Float32Array(W*H);frame=ctx.createImageData(W,H);rgba=frame.data
   }
   depth.fill(10);rgba.fill(0);
   scene.updateMatrixWorld();camera.updateMatrixWorld();
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
   scene.traverseVisible(o=>{
    if(!o.isMesh||!frustum.intersectsObject(o))return;
    const {position,color}=o.geometry.attributes,a=position.array,c=color.array,id=o.geometry.index.array,M=mvp.multiplyMatrices(vp,o.matrixWorld).elements;
    if(buf.length<a.length+9){buf=new Float32Array(a.length+9);rgb=new Float32Array(buf.length);plane=new Float32Array(buf.length)}
    const fog=scene.fog,alpha=o.material.transparent?o.material.opacity:1;
    for(let j=0;j<a.length;j+=3){
     const x=a[j],y=a[j+1],z=a[j+2],w=M[3]*x+M[7]*y+M[11]*z+M[15],k=1/Math.max(.05,w);
     buf[j]=(1+(M[0]*x+M[4]*y+M[8]*z+M[12])*k)*W*.5;
     buf[j+1]=(1-(M[1]*x+M[5]*y+M[9]*z+M[13])*k)*H*.5;
     buf[j+2]=(M[2]*x+M[6]*y+M[10]*z+M[14])*k;
     plane[j]=buf[j+2]/k+w;plane[j+1]=1/k;plane[j+2]=w;
     const f=fog?clamp((w-fog.near)/(fog.far-fog.near),0,1):0;
     rgb[j]=lut[c[j]*2048|0]*(1-f)+f*230;rgb[j+1]=lut[c[j+1]*2048|0]*(1-f)+f*247;rgb[j+2]=lut[c[j+2]*2048|0]*(1-f)+f*255
    }
    for(let t=0;t<id.length;t+=3){
     const A=id[t]*3,B=id[t+1]*3,C=id[t+2]*3;
     if(plane[A]>=0&&plane[B]>=0&&plane[C]>=0){triangle(A,B,C);continue}
     if(plane[A]<0&&plane[B]<0&&plane[C]<0)continue;
     // Keep the visible part of road triangles that cross the camera plane.
     const poly=[],input=[A,B,C];let slot=a.length;
     for(let i=0;i<3;i++){
      const l=input[i],r=input[(i+1)%3];
      if(plane[l]>=0)poly.push(l);
      if((plane[l]<0)===(plane[r]<0))continue;
      const f=plane[l]/(plane[l]-plane[r]),w=(1-f)*plane[l+2]+f*plane[r+2];
      for(let q=0;q<2;q++){
       const offset=q?H/2:W/2;
       buf[slot+q]=offset+((1-f)*plane[l+1]*(buf[l+q]-offset)+f*plane[r+1]*(buf[r+q]-offset))/w
      }
      buf[slot+2]=-1;
      for(let q=0;q<3;q++)rgb[slot+q]=rgb[l+q]*(1-f)+rgb[r+q]*f;
      poly.push(slot);slot+=3
     }
     for(let i=2;i<poly.length;i++)triangle(poly[0],poly[i-1],poly[i])
    }
    function triangle(A,B,C){
     const z=buf[A+2],v=buf[B+2],u=buf[C+2];if(z>1&&v>1&&u>1)return;
     const x=buf[A],y=buf[A+1],b=buf[B],e=buf[B+1],d=buf[C],h=buf[C+1];
     const xmin=Math.max(0,Math.ceil(Math.min(x,b,d))),xmax=Math.min(W-1,Math.max(x,b,d)|0),ymin=Math.max(0,Math.ceil(Math.min(y,e,h))),ymax=Math.min(H-1,Math.max(y,e,h)|0);
     if(xmax<xmin||ymax<ymin)return;
     const det=(e-h)*(x-d)+(d-b)*(y-h);if(Math.abs(det)<.001)return;
     const ax=(e-h)/det,ay=(d-b)/det,bx=(h-y)/det,by=(x-d)/det;
     for(let py=ymin;py<=ymax;py++){
      let w1=ax*(xmin-d)+ay*(py-h),w2=bx*(xmin-d)+by*(py-h);
      for(let px=xmin,idx=py*W+xmin;px<=xmax;px++,idx++,w1+=ax,w2+=bx){
       if(w1<-.00001||w2<-.00001||w1+w2>1.00001)continue;
       const w3=1-w1-w2,dep=w1*z+w2*v+w3*u;
       if(dep< -1||dep>=depth[idx])continue;
       depth[idx]=dep;
       const p=idx*4;
       if(alpha<1){
        for(let j=0;j<3;j++)rgba[p+j]=rgba[p+j]*(1-alpha)+alpha*(rgb[A+j]*w1+rgb[B+j]*w2+rgb[C+j]*w3);
        rgba[p+3]=255;
        continue
       }
       rgba[p]=rgb[A]*w1+rgb[B]*w2+rgb[C]*w3;rgba[p+1]=rgb[A+1]*w1+rgb[B+1]*w2+rgb[C+1]*w3;rgba[p+2]=rgb[A+2]*w1+rgb[B+2]*w2+rgb[C+2]*w3;rgba[p+3]=255
      }
     }
    }
   });ctx.putImageData(frame,0,0)
  }
  return draw
 }
 function surface(canvas,cpuPixels=224000){
  let renderer=null;
  try{
   const opt={alpha:true,antialias:true,powerPreference:"high-performance"};
   const gl=canvas.getContext("webgl2",opt)||canvas.getContext("webgl",opt);
   if(gl&&gl.getParameter)renderer=new T.WebGLRenderer({...opt,canvas,context:gl})
  }catch{}
  const render=renderer?(s,c)=>renderer.render(s,c):cpuSurface(canvas);
  let width,height,pixels;
  function resize(w,h,budget=cpuPixels){
   if(w===width&&h===height&&pixels===budget)return;
   width=w;height=h;pixels=budget;
   const ratio=renderer?Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(2300000/(w*h))):Math.min(1.25,Math.sqrt(budget/(w*h)));
   const W=Math.max(2,Math.round(w*ratio)),H=Math.max(2,Math.round(h*ratio));
   if(renderer)renderer.setSize(W,H,false);else{canvas.width=W;canvas.height=H}
  }
  function dispose(scene){
   const used=new Set();scene.traverse(o=>{if(o.isMesh){used.add(o.geometry);used.add(o.material)}});
   used.forEach(a=>a.dispose());if(renderer){renderer.dispose();renderer.forceContextLoss()}
  }
  return {resize,render,dispose,gpu:!!renderer}
 }
 // Her small pink blossom is part of the rigid head mesh. Both faces of
 // the pin have a gold centre so it reads from the chase camera too.
 function flowerPin(b){
  const x=-.467,y=.446,z=.041,rx=-.23,ry=-.59;
  const tilt=new T.Euler(rx,ry,0);
  for(let i=0;i<5;i++){
   const angle=i*tau/5+.18;
   const offset=new T.Vector3(.081*cos(angle),.081*sin(angle),0).applyEuler(tilt);
   b.ell(x+offset.x,y+offset.y,z+offset.z,.078,.055,.033,0xff759f,rx,ry,angle,8)
  }
  b.ell(x,y,z,.057,.057,.057,0xffde73,0,0,0,8)
 }
 function shibaFace(b,fur=0xff993c,corgi=false,player=true){
  const ivory=0xfff6dc,brown=0x402335;
   b.ell(0,.07,.035,.498,.45,.455,fur,0,0,0,16);
   b.ell(0,-.06,.195,.50,.30,.313,ivory);
   for(const s of [-1,1]){
    if(corgi){
     b.ell(s*.399,.426,-.025,.219,.338,.113,fur,.026,0,-.43*s);
     b.ell(s*.399,.453,.047,.151,.234,.06,0xff9990,.026,0,-.43*s)
    }else{
    b.cyl(s*.319,.411,.005,.231,.033,.437,fur,6,-.11,-.31*s);
    b.cyl(s*.329,.429,.088,.146,.02,.302,0xf69d84,5,-.28,-.31*s)
    }
    b.ell(s*.204,.091,.466,.053,.069,.034,brown);
    b.ell(s*.213,.105,.499,.016,.017,.008,0xfffafa,0,0,0,6);
    b.ell(s*.195,.216,.425,.070,.035,.030,ivory,0,0,s*.25);
    b.ell(s*.33,-.01,.413,.068,.032,.022,0xffa399);
    b.ell(s*.066,-.065,.502,.103,.096,.082,ivory)
   }
   if(corgi)b.ell(0,.142,.452,.063,.236,.043,ivory,-.28);
   b.ell(0,-.125,.472,.113,.097,.063,brown);b.ell(0,-.19,.53,.074,.07,.029,0xf77884);
   b.ell(0,-.014,.576,.078,.05,.049,brown);
   if(player)flowerPin(b)
  }
 function shiba(scene,index=0){
  const corgi=index===3;
  const fur=[0xff993c,0x494050,0xfffbef,0xe99b49][index],back=[0xe47623,0x272237,0xf7dbb5,0xbd642b][index],scarf=[0xed224d,0x55dad3,0x605dea,0x42ab48][index];
  const ivory=0xfff6dc,brown=0x402335;
  const root=makeGroup(scene),torso=makeGroup(root),head=makeGroup(torso,0,.42,.39);
  add(torso,b=>{
   b.ell(0,-.01,0,.372,.37,.615,fur);
   b.ell(0,.07,-.06,.329,.32,.54,back);
   b.ell(0,-.102,.29,.358,.34,.36,ivory);
   b.ell(0,-.08,-.42,.32,.272,.234,ivory);
   b.ell(0,.226,.30,.444,.174,.441,scarf,-.1);
   b.ell(-.335,.25,.065,.14,.123,.123,scarf);
   if(corgi){
    // Two cream haunches, a white ruff and a green neckerchief.
    for(const sign of [-1,1])b.ell(sign*.166,-.091,-.486,.191,.224,.20,ivory,0,0,-sign*.31);
    b.ell(0,.11,.18,.399,.315,.144,ivory,.29)
   }
   if(!index){
    b.block(.34,.02,-.09,.136,.34,.43,0x195362,0,0,.1);
    b.block(.36,.098,-.097,.16,.169,.442,0x297480);
    b.ell(.455,.078,-.10,.025,.056,.056,0xffb3ce)
   }
  });
  add(head,b=>shibaFace(b,fur,corgi,index===0));
  if(corgi){
   torso.scale.set(1.14,.845,1.36);head.scale.set(.968,1.14,.758);
   head.position.set(0,.402,.412)
  }
  const tail=makeGroup(torso,0,.09,-.514);
  add(tail,b=>{
   if(corgi){b.ell(0,.046,-.114,.117,.117,.108,ivory);return}
   b.ring(.012,.25,-.045,.218,.12,fur,0,.39,5.98);
   b.ell(.17,.23,-.151,.124,.141,.101,ivory);
   b.ell(0,.02,0,.147,.195,.119,back)
  });
  const cloth=makeGroup(torso,-.33,.26,.064);
  add(cloth,b=>{b.block(-.108,0,-.239,.232,.047,.55,scarf,.13,.41,0);b.block(-.185,.024,-.413,.24,.054,.067,0xffbdc0,.13,.41,0);
   b.block(-.263,0,-.144,.16,.035,.551,scarf,.22,1.0,0)});
  const legs=[];
  for(const front of [false,true])for(const side of [-1,1]){
   const thigh=makeGroup(torso,.206*side,-.087,front?.37:-.356),shin=makeGroup(thigh,0,-.236,0);
   add(thigh,b=>b.ell(0,-.114,0,.137,.238,front?.121:.171,fur,0,0,0,8));
   add(shin,b=>{b.ell(0,-.102,0,.091,.169,.09,ivory,0,0,0,8);b.ell(0,-.234,.041,.11,.082,.156,ivory,0,0,0,8);b.ell(0,-.291,.04,.069,.027,.075,0x9f5b4f,0,0,0,7)});
   if(corgi)thigh.scale.set(1,.752,.806);
   legs.push({thigh,shin,front,side})
  }
  const shadow=add(root,b=>b.disc(0,0,0,.465,.69,0xb77b54),0,.037,0);
  shadow.material.transparent=true;shadow.material.opacity=.37;shadow.material.depthWrite=false;
  function pose(phase,effort,lean=0,t=0,hop=0){
   const w=effort,resp=.013*sin(3.6*t),arc=.5-.5*cos(phase*2);
   torso.position.y=(corgi?.435:.641)+resp+(arc*(corgi?.107:.172)+.03)*w+hop;
   torso.rotation.set(.093*w*sin(phase+.4),0,-.17*lean+.025*w*cos(phase));
   head.rotation.set(-.055+.047*sin(phase*2-.45)*w-.33*(1-w),.20*lean+.063*cos(phase)*w,.044*sin(2*t));
   tail.rotation.set(.18+.22*w*sin(2*phase),.4,-.31+.4*sin((1+w)*5*t));
   cloth.rotation.x=.32+.35*w*sin(phase*2)-.27*(1-w);cloth.rotation.y=.12+.3*sin(phase)*(w+.1);
   for(const {thigh,shin,front,side} of legs){
    const stride=phase+(front?0:Math.PI*.86)+side*.44;
    const swing=Math.sin(stride),flex=.5-.5*Math.cos(stride);
    thigh.rotation.x=w*(.94*swing+(front?-.26:.25));
    shin.rotation.x=w*(front?1:-1)*(.25+flex*.99);
   }
   shadow.scale.setScalar(1-.12*w*arc-.27*hop)
  }
  // Island trot. The planted paw travels backwards relative to the shoulder at
  // the dog's exact forward speed. A two-bone solve lets the elbow follow it.
  const strideLength=1.52,stance=.345;
  const feet=legs.map(({front,side})=>({front,side,offset:(side>0?.5:0)+(front?0:.548),x:side*(front?.216:.19),z:(front?.37:-.356)+strideLength*stance/2}));
  function walk(cycle,walking,t){
   if(!walking){pose(0,0,0,t);return}
   const phase=tau*cycle;
   pose(phase,.55,0,t);
   torso.position.y=.556+.034*(1-cos(phase*2-.86));
   torso.rotation.set(0,.026*sin(phase),.023*sin(phase));
   for(let i=0;i<feet.length;i++){
    const foot=feet[i],{thigh,shin}=legs[i],p=(cycle+foot.offset)%1;
    const u=clamp((p-stance)/(1-stance),0,1);
    const forward=p<stance?strideLength*(stance*.5-p):-strideLength*stance*.5*cos(PI*u);
    const down=torso.position.y-.168-.139*sin(u*PI);
    const dist=Math.min(.472,Math.hypot(down,forward));
    const bend=(foot.front?1:-1)*Math.acos(dist/.473);
    thigh.position.x=foot.x;thigh.rotation.x=Math.atan2(-forward,down)+bend;
    shin.rotation.x=-2*bend+.173
   }
  }
  pose(0,0);
  return {root,pose,shadow,torso,walk,feet,strideLength}
 }
 function palm(b,x,z,k=1){
  b.cyl(x,1.23*k,z,.18*k,.10*k,2.55*k,0xb66842,8,0,-.12);
  for(let i=0;i<8;i++){
   const a=i*.785,dx=sin(a),dz=cos(a),h=.25+(i%2)*.28;
   const at=(l,y,w)=>[x+k*(.153+dx*l+dz*w),(2.47+y)*k,z+k*(dz*l-dx*w)];
   const center=at(0,0,0),high=at(.82,h+.08,0),tip=at(1.76,-.49+i%2*.33,0);
   for(const side of [-1,1]){
    const edge=at(.83,h-.14,side*.385);
    b.face([center,edge,high],side>0?0x25a66a:0x6ada68);b.face([high,edge,tip],side>0?0x18865c:0x43b660)
   }
  }
  for(let i=-1;i<2;i++)b.ell(x+(.15+.19*i)*k,2.37*k,z+.1,.16*k,.18*k,.16*k,0x965437,0,0,0,7)
 }
 function umbrella(b,x,z,k=1,c=0xf44a68){
  b.cyl(x,.8*k,z,.052*k,.055*k,1.65*k,0xaf6740,7);
  for(let i=0;i<12;i++){
   const point=(a,l,y)=>[x+l*cos(tau*a/12)*k,y*k,z+l*sin(tau*a/12)*k];
   b.face([point(0,0,1.93),point(i,1.09,1.47),point(i+1,1.09,1.47)],i%2?0xfff2d7:c);
   b.face([point(i,1.09,1.47),point(i+.5,1.04,1.31),point(i+1,1.09,1.47)],i%2?0xf8deb5:c,.83)
  }
  b.ell(x,1.935*k,z,.095*k,.095*k,.095*k,0xffbf41)
 }
 function lighthouse(b,x,z,k=1){
  for(let i=0;i<5;i++)b.cyl(x,(i+.5)*.56*k,z,(.74-i*.064)*k,(.74-(i+1)*.064)*k,.56*k,i%2?0xe83854:0xfff7da);
  b.cyl(x,2.8*k,z,.65*k,.65*k,.13*k,0x334b61);
  b.cyl(x,3.12*k,z,.39*k,.39*k,.55*k,0xffca43);
  b.cyl(x,3.62*k,z,.68*k,.05*k,.56*k,0xe43752);
  b.block(x,.42*k,z+.68*k,.37*k,.81*k,.1*k,0x285170);
  b.ell(x,1.39*k,z+.573*k,.144*k,.16*k,.055*k,0x2e7392)
 }
 function boat(b,x,y,z,k=1,flag=0xef4a5f){
  b.ell(x,y,z,.99*k,.24*k,.36*k,0x954032,0,0,0,7);
  b.block(x,y+.85*k,z,.06*k,1.58*k,.06*k,0xc67934);
  b.face([[x,y+1.79*k,z],[x-.83*k,y+.37*k,z],[x,y+.33*k,z]],0xfffbdd);
  b.face([[x+.09*k,y+1.52*k,z],[x+.85*k,y+.31*k,z],[x+.09*k,y+.32*k,z]],flag)
 }
 // A lateral target in metres shared by the beach race and ski run. The character
 // eases into a turn, and keeps the chosen offset when the player lets go.
 const EDGE=4.17;
 function steer(r,dt){
  r.aim=clamp(r.aim+r.steer*dt*8.46,-EDGE,EDGE);
  const dx=r.aim-r.x;
  const speed=clamp(dx*17.1,-13.4,13.4);
  r.vx+=(speed-r.vx)*(1-Math.exp(-dt*33));
  const d=r.vx*dt;
  if((Math.abs(dx)<.002&&Math.abs(r.vx)<.22)||(dx*d>0&&Math.abs(d)>=Math.abs(dx))){
   r.x=r.aim;r.vx=0
  }else r.x=clamp(r.x+d,-EDGE,EDGE)
 }
 function steering(canvas,r,buttons,jump,enabled,signal){
  const keys=new Set(),held=new Map();
  let drag=null;
  function axis(){
   const directions=[...held.values(),...keys];
   r.steer=Number(directions.includes(1))-Number(directions.includes(-1))
  }
  function stop(){
   keys.clear();held.clear();drag=null;r.steer=0
  }
  function nudge(dir,amount){r.aim=clamp(r.aim+dir*amount,-EDGE,EDGE)}
  function down(dir){
   drag=null;
   if(!r.steer)nudge(dir,.32)
  }
  for(const button of buttons){
   const dir=+button.dataset.turn;
   button.oncontextmenu=button.onselectstart=e=>e.preventDefault();
   button.onpointerdown=e=>{
    if(!enabled()||e.button!==0)return;
    if(e.cancelable)e.preventDefault();
    down(dir);held.set(e.pointerId,dir);axis();button.setPointerCapture(e.pointerId)
   };
   button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{held.delete(e.pointerId);axis()};
   button.onclick=e=>{if(enabled()&&!e.detail)nudge(dir,.52)}
  }
  const dirs={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
  function key(e){
   const dir=dirs[e.code];
   if(!dir||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.type==="keyup"){keys.delete(dir);axis();return}
   if(!enabled())return;
   e.preventDefault();if(e.repeat)return;
   down(dir);keys.add(dir);axis()
  }
  window.addEventListener("keydown",key,{signal});window.addEventListener("keyup",key,{signal});
  window.addEventListener("blur",stop,{signal});document.addEventListener("visibilitychange",stop,{signal});
  canvas.onpointerdown=e=>{
   if(!enabled()||e.isPrimary===false||e.button!==0)return;
   const {width,height}=canvas.getBoundingClientRect();
   const span=clamp(Math.min(width,height*1.12),240,720);
   stop();
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,scale:13.6/span,up:clamp(span*.075,22,38),moving:false,jumped:false};
   canvas.setPointerCapture(e.pointerId)
  };
  function dragTo(e){
   if(!drag||drag.id!==e.pointerId||!enabled())return;
   const dx=e.clientX-drag.x,dy=drag.y-e.clientY;
   // An upward flick can start partway through a horizontal drag.
   if(!drag.jumped&&dy>drag.up+Math.abs(dx)*.42){
    drag.jumped=true;jump()
   }
   drag.y=Math.max(e.clientY,drag.y-Math.abs(dx)*.42);
   if(!drag.moving&&Math.abs(dx)<(drag.jumped?12:4))return;
   drag.moving=true;
   nudge(dx,drag.scale);drag.x=e.clientX
  }
  function end(e){if(drag?.id===e.pointerId)drag=null}
  canvas.onpointermove=dragTo;
  canvas.onpointerup=e=>{dragTo(e);end(e)};
  canvas.onpointercancel=canvas.onlostpointercapture=end;
  return stop
 }

 // One curved deck. The island display and the rider share the same graphic.
 function snowboard(b){
  const profile=[[0,.424,0],[.62,.448,0],[1.16,.49,.014],[1.34,.475,.065],[1.49,.418,.13],[1.611,.309,.185],[1.686,.192,.212],[1.72,.073,.226]];
  for(const end of [-1,1]){
   for(let i=1;i<profile.length;i++){
    const pt=(j,f,h)=>[profile[j][0]*end,profile[j][2]+h,profile[j][1]*f];
    const band=(a,c,y,z,color)=>b.face([pt(i-1,a,y),pt(i-1,c,z),pt(i,c,z),pt(i,a,y)],color);
    band(-.91,.91,.123,.123,0xf43d71);
    band(-1,1,.012,.012,0x822844);
    for(const s of [-1,1]){
     band(.91*s,s,.123,.123,0xff9db8);
     band(s,s,.123,.056,0xde245a);band(s,s,.056,.012,0x54203f)
    }
    if(i===profile.length-1)b.face([pt(i,-1,.123),pt(i,1,.123),pt(i,1,.012),pt(i,-1,.012)],0xde245a)
   }
   b.block(end*.951,.144,0,.066,.022,.911,0xffcc48);
   b.block(end*1.029,.147,0,.036,.022,.928,0xfffdea);
   b.block(end*.556,.164,0,.521,.09,.751,0x552639,0,end*.18);
   b.block(end*.556,.224,0,.463,.047,.677,0xde8334,0,end*.18)
  }
  for(const [x,y,z,k] of [[-1.28,.187,.02,.109],[1.28,.187,-.04,.109],[0,.142,.045,.132],[.236,.14,.236,.054],[-.224,.14,-.185,.055]]){
   for(let j=0;j<5;j++){
    const a=j*tau/5,u=k*sin(a);
    b.ell(x+u,y+u*x*.23,z+k*cos(a),k*.72,.024,k*.795,0xffede4,0,a,x*.21,8)
   }
   b.ell(x,y+.022,z,k*.51,.034,k*.51,0xffbf36)
  }
 }

 function rnd(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 return {T,PI,tau,sin,cos,clamp,steer,steering,snowboard,makeGroup,Parts,add,surface,shiba,shibaFace,palm,umbrella,lighthouse,boat,rnd}
})();
