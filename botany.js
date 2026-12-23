"use strict";
// Local +Y is the axis of each bloom. Parametric petal, leaf and ribbon
// surfaces share an indexed mesh, including on the software renderer.
const Botany=(()=>{
 const {T,Parts,clamp,PI,tau,sin,cos}=ShibaWorld;
 const {abs,pow,sqrt,min,max}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0);
 const wheel=["#ffb4c8","#e55786","#af1d45","#ff9c68","#ffcb45","#fff3d9","#b994df","#87b4ec","#adced5","#dc8468"];
 const leaves=["#3d7954","#759a56","#548e84","#82ada4","#a7bb70","#2e5b50","#97b48f","#9d695d","#c78037","#ab4546"];
 const colors=["櫻花粉","覆盆子","酒紅","蜜桃","蜂蜜黃","奶油白","霧藤紫","晴空藍","冰藍","玫瑰棕"];
 const greenNames=["森林綠","橄欖綠","孔雀綠","霜綠","嫩芽綠","松針綠","灰綠","銅棕","秋金","楓紅"];
 const ribbons=["#c93455","#df8aa2","#e0ae62","#2b7665","#718bb6","#8b6099","#f7dec2","#762336"];
 const paper=["#f2c1b3","#ecd5b5","#eff0dc","#8caba6","#b4bad9","#a57176","#f0c692","#496063"];
 const catalog=[
  ["洋牡丹",0,.67,0],["繡球花",0,.84,7],["大理花",0,.68,3],["雪松",2,.86,0],
  ["小玫瑰",0,.49,1],["鬱金香",0,.46,0],["百合",0,.82,5],["向日葵",0,.78,4],
  ["銀蓮花",1,.56,5],["波斯菊",1,.54,0],["小雛菊",1,.4,5],["滿天星",1,.68,5],
  ["薰衣草",1,.73,6],["冬青果",1,.57,2],["尤加利",2,.83,3],["玫瑰葉",2,.89,0],
  ["小蒼蘭",1,.7,4],["蕨葉",2,.94,4],["八重櫻",1,.51,0],["聖誕紅",0,.81,2],
  ["雪之戀玫瑰",0,.68,"#fff7ef"]
 ].map(([name,group,r,index],id)=>({id,name,group,r,color:typeof index==="string"?index:(group===2?leaves:wheel)[index]}));
 const baseColors=new Map();
 function rgb(c){
  if(typeof c!=="string")return c;
  if(!baseColors.has(c))baseColors.set(c,new T.Color(c));return baseColors.get(c)
 }
 function meshPart(parent,fn){
  const b=new Garden();
  fn(b);
  return b.build(parent)
 }
 class Garden extends Parts{
  // Explicit pigment gradients at the petal throat, veins and thin curled rims.
  point(x,y,z,paint,light=1,glow=0){
   const c=rgb(paint);
   this.v.push(x,y,z);
   this.c.push(min(1,c.r*light+glow),min(1,c.g*light+glow*.91),min(1,c.b*light+glow*.84))
  }
  // Approximate transmitted light through thin, double-sided petals. Bake
  // the soft side light into vertex pigment for both WebGL and the CPU path.
  build(parent){
   const mesh=super.build(parent),geo=mesh.geometry;
   geo.computeVertexNormals();
   const n=geo.attributes.normal.array,t=geo.attributes.color.array;
   for(let i=0;i<t.length;i+=3){
    const k=abs(.52*n[i]-.69*n[i+1]-.5*n[i+2]),v=.65+.61*k;
    t[i]=min(1,t[i]*v);t[i+1]=min(1,t[i+1]*v);t[i+2]=min(1,t[i+2]*(.96*v+.04))
   }
   geo.deleteAttribute("normal");
   return mesh
  }
  surface(n,m,fn){
   const start=this.v.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    fn(i/n,j/m,i,j);
    if(i&&j){
     const a=start+j*(n+1)+i;
     this.i.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
    }
   }
  }
  dot(p,r,c,k=6,sy=1){
   this.ell(p.x,p.y,p.z,r,r*sy,r,rgb(c),0,0,0,k)
  }
  tube(sample,r,c,steps=6,sides=6){
   let axis=V(1,0,0);
   const cross=[],path=[];
   for(let j=0;j<=steps;j++){
    const t=j/steps,p=sample(t),d=sample(min(1,t+.002)).sub(sample(max(0,t-.002))).normalize();
    if(abs(d.dot(axis))>.98)axis=V(0,0,1);
    const v=d.clone().cross(axis).normalize();
    axis=v.clone().cross(d).normalize();path.push(p);cross.push([axis,v])
   }
   this.surface(sides,steps,(u,t,i,j)=>{
    const rad=r*(1-.16*t),a=u*tau,X=cos(a)*rad,Z=sin(a)*rad,[h,k]=cross[j],p=path[j];
    this.point(p.x+X*h.x+Z*k.x,p.y+X*h.y+Z*k.y,p.z+X*h.z+Z*k.z,c,.54+.23*t+.34*sin(a-.3),.012)
   })
  }
  rod(a,b,r,c){this.tube(t=>a.clone().lerp(b,t),r,c,1,5)}
  leaf(a,b,w,c,roll=0,kind=0){
   const d=b.clone().sub(a),len=d.length(),v=d.clone().normalize();
   let p=v.clone().cross(abs(v.z)>.9?up:V(0,0,1)).normalize().applyAxisAngle(v,roll);
   const out=p.clone().cross(v).normalize(),n=kind===2?4:8;
   this.surface(4,n,(u,t,i,j)=>{
    const s=u*2-1,curve=sin(PI*t),radius=w*pow(curve,kind===1?.42:.8)*(kind===1?1:.78+.38*t)*(j%2?.96:1);
    const height=len*(.115*curve+.035*abs(s)-.02*s*s)*curve;
    const pt=a.clone().addScaledVector(d,t).addScaledVector(out,height).addScaledVector(p,s*radius);
    this.point(pt.x,pt.y,pt.z,c,(.58+.45*t)*(.78+.26*u+.08*cos(roll*5+j*1.7)),(i===2?.047:.008)*curve)
   });
   if(w>.098&&kind!==2)this.tube(t=>a.clone().addScaledVector(d,t*.93).addScaledVector(out,len*.116*sin(t*.93*PI)**2),len*.008,"#c3cb83",5,4)
  }
 }
 // Rounded flowers have overlapping cupped petals. The folds at their free
 // edges are independent from the narrower, upright petals near the centre.
 function cup(b,id,c){
  const tulip=id===5,snow=id===20,rose=id===4||snow;
  const rings=tulip?[3,3]:snow?[7,7,6,6,5,5,4,4,3]:rose?[6,6,5,4,4,3,3]:[10,10,9,9,8,8,7,6,5,4,4];
  rings.forEach((count,j)=>{
   const k=j/(rings.length-1);
   // A soft pink throat under ivory, reflexed outer petals.
   const pigment=snow?rgb(c).clone().lerp(rgb("#f299ad"),.50*k*k):c;
   for(let i=0;i<count;i++){
    const a=tau*i/count+j*(tulip?PI/3:2.4)+.04*sin(i*37+j);
    const width=(rose?5.25:4.45)/count,r=tulip?.84-.16*k:1-.91*k;
    const top=tulip?1.01+.13*k:rose?.095+.548*(1-(1-k)**3):.08+.38*(1-(1-k)**2);
    const noise=sin(j*17+i*27);
    b.surface(tulip?16:12,tulip?12:7,(u,v)=>{
     const s=2*u-1,e=sin(v*PI),end=v**4;
     const curl=snow?.235:rose?.17:.07;
     const angle=a+s*width*(.74+.26*v)+v*(rose?.49:.13)+s*.071*e;
     const h=top+.048*cos(angle*5+k)+(rose?.12:.06)*noise-(tulip?.38:rose?.21:.135)*s*s+.037*sin(7*s+a*19)+.014*sin(15*s+j);
     const rad=r*(.135+v*.77+e*(tulip?.39:.23+.13*k)+end*(curl*(1-k)*cos(s*PI)+s*.063))*(1+noise*.046+.056*sin(angle*3+1.4*k)*v);
     const y=(tulip?-.83:-.41)*(1-v)+v*h+.05*(1-k)*e-.062*s*s*e;
     const l=(.12+.88*v)*(.79+.21*cos(a+1.1)+.06*noise+.04*sin(14*s))*(1-.44*k);
     const light=(.005+.06*v**3+.22*v**14)*(1-.69*k)*(.8+.17*cos(s*6));
     b.point(rad*cos(angle),y,rad*sin(angle),pigment,l,light)
    })
   }
  });
  b.dot(V(0,tulip?.24:rose?.42:.33),tulip?.33:.045,c,9);
  if(!tulip)for(let j=0;j<7;j++){
   const a=j*tau/7;
   b.leaf(V(0,-.42,0),V(.59*cos(a),-.12,.59*sin(a)),.109,"#417046",a,.5)
  }
 }
 function rays(b,id,c){
  const dahlia=id===2,lily=id===6,sun=id===7,anemone=id===8,cosmos=id===9;
  const rings=dahlia?[20,19,18,17,15,13,10,8,6]:lily?[3,3]:sun?[22,20,17]:anemone?[5,5]:cosmos?[9]:[15,15];
  const core=dahlia?.045:lily?.13:sun?.432:anemone?.265:.187;
  rings.forEach((n,j)=>{
   const k=j/rings.length;
   for(let i=0;i<n;i++){
    const a=i*tau/n+j*(lily?PI/3:2.41),dx=cos(a),dz=sin(a),noise=sin(i*37+j*113);
    const width=dahlia?.161:lily?.261:sun?.101:anemone?.38:cosmos?.245:.097;
    const R=(1-(dahlia?.925:lily?.1:.23)*k)*(1+.06*noise);
    b.surface(lily?12:8,lily?13:7,(u,v)=>{
     const s=u*2-1,sq=s*s,vr=v*(1-(cosmos?.17:anemone?.115:.036)*sq);
     const cross=width*(dahlia?1-.56*k:1)*s*(.04+pow(sin(PI*vr**(anemone||cosmos?2:1.3)),anemone||cosmos?.29:.68));
     const r=core*.47+(R-core*.47)*vr;
     const y=-.16*(1-v)+(.045+noise*.093+.26*k)*v+(dahlia?.53*k+.136:lily?.4:.081)*sin(PI*v*.83)+
       (dahlia?.151:lily?.09:.052)*sq*sin(PI*v)+.022*cos(9*s)*v+(lily?-.26*v**5:0);
     const deep=(.35+.75*v)*(.8+.125*sin(a+1)+.09*noise+.07*cos(11*s)+.145*sq);
     b.point(r*dx-cross*dz,y,r*dz+cross*dx,c,deep,.015+.038*sq+.06*v**7+(lily?.14*pow(v,2):0))
    })
   }
  });
  if(lily){
   for(let i=0;i<7;i++){
    const a=i*2.4,p=V(.198*cos(a),.441+.15*cos(i*2),.198*sin(a));
    b.rod(V(0,-.13,0),p,.012,"#ebc579");b.dot(p,.031,"#8f4120",6,1.95)
   }
  }else{
   b.dot(V(0,.07,0),core,dahlia?c:anemone?"#282137":sun?"#542717":"#ce700e",12,.48);
   if(!dahlia){
    const n=sun?150:62;
    for(let i=0;i<n;i++){
     const f=sqrt((i+.4)/n),a=i*2.39996,r=core*f;
     const col=anemone?(f>.77?"#565575":"#20172d"):sun?(f>.86?"#f49618":i%3?"#79411e":"#41272a"):i%3?"#f4a622":"#ffdc64";
     b.dot(V(r*cos(a),.075+core*.49*sqrt(1-f*f),r*sin(a)),sun?.032:.023,col,4,1.4)
    }
   }
  }
 }

 function floret(b,p,axis,r,c,angle,lum=1,n=4){
  const x=axis.clone().cross(abs(axis.z)>.9?up:V(0,0,1)).normalize();
  const y=axis.clone().cross(x).normalize();
  for(let i=0;i<n;i++){
   const a=tau*i/n+angle,cs=cos(a),sn=sin(a);
   b.surface(4,4,(u,t)=>{
    const s=u*2-1,f=t*(1-.22*s*s);
    const w=r*.55*s*pow(sin(f*PI),.44),d=r*f;
    const pt=p.clone().addScaledVector(x,d*cs+w*sn).addScaledVector(y,d*sn-w*cs)
     .addScaledVector(axis,r*(.18*sin(f*PI)+.15*s*s+.08*f));
    b.point(pt.x,pt.y,pt.z,c,lum*(.43+.67*f+.09*sin(a*5)+.19*s*s),.03+.16*f**3)
   })
  }
  b.dot(p.clone().addScaledVector(axis,r*.146),r*.136,"#fbd588",5)
 }
 function spray(b,id,c){
  if(id===1){
   b.dot(V(0,-.127,0),.719,c,12,.91);
   for(let i=0;i<50;i++){
    const y=1-i*.026,a=i*2.39996,r=sqrt(1-y*y);
    const axis=V(r*cos(a),y,r*sin(a)),p=axis.clone().multiplyScalar(.758+.054*sin(i*89));p.y-=.148;
    floret(b,p,axis,.244+.027*sin(i*27),c,a,.78+.26*cos(i*32))
   }
  }else if(id===12||id===16){
   const lavender=id===12;
   for(let j=0;j<(lavender?4:2);j++){
    const a=j*2.39,H=1-.1*j,X=.32*cos(a),Z=.27*sin(a);
    const stem=t=>V(X*t,H*t*1.77-.82,Z*t+.09*t*t);
    b.tube(stem,.017,"#587448",3);
    for(let i=0;i<(lavender?23:6);i++){
     const t=.43+.57*i/(lavender?23:6),angle=i*2.4+j;
     const p=stem(t),d=V(cos(angle),.6,sin(angle)).normalize();
     p.addScaledVector(d,lavender?.052:.14);
     if(lavender){
      b.dot(p,.047+.025*sin(PI*t),i%4?c:"#ecc8f5",6,1.44)
     }else{
      b.rod(stem(t),p,.041,c);
      floret(b,p,d,.245-.019*i,c,angle,1,6)
     }
    }
    b.leaf(stem(.12),V(2*X,.22,2*Z),.063,"#659453",a)
   }
  }else if(id===11||id===13){
   const berry=id===13;
   for(let j=0;j<7;j++){
    const a=2.4*j,h=sin(j*12.1)*.27+.48,R=.59*sqrt(j/7);
    const p=V(R*sin(a),h,R*cos(a));
    b.rod(V(0,-.68,0),p,berry?.019:.011,berry?"#714638":"#718d53");
    for(let q=0;q<(berry?3:6);q++){
     const d=V(sin(q*2.399+a),.78+cos(j*113+q),cos(q*2.399+a)).normalize();
     const src=p.clone().addScaledVector(up,-.12*q);
     const pos=src.clone().addScaledVector(d,berry?.164:.231);
     b.rod(src,pos,berry?.012:.007,"#748557");
     if(berry){
      b.dot(pos,.119,c,8,1.144);b.dot(pos.clone().addScaledVector(up,.13),.025,"#683132",5);
      b.dot(pos.clone().add(V(-.05,.071,.071)),.022,"#fff7c8",5)
     }else floret(b,pos,d,.086,c,a+q,.94,5)
    }
   }
  }else{
   const cedar=id===3,oval=id===14,fern=id===17;
   const stem=t=>V(.17*sin(PI*t),t*1.78-.88,.18*t*t);
   b.tube(stem,.023,"#526239",6);
   const levels=cedar?11:fern?13:oval?7:5;
   for(let i=0;i<levels;i++){
    const t=.08+i*.85/levels,a=oval||id===15?i*2.4:.22*sin(i*4);
    for(const sign of [-1,1]){
     const length=(cedar?.74:fern?.65:oval?.45:.66)*(1-t*.66);
     const p=stem(t),end=p.clone().add(V(sign*cos(a)*length,length*.65,sign*sin(a)*length));
     if(cedar){
      b.rod(p,end,.012,c);
      for(let j=1;j<=9;j++){
       const q=p.clone().lerp(end,j*.103);
       for(let k=-1;k<=1;k+=2)b.leaf(q,q.clone().add(V(sign*(.11+k*.056),.08-k*.067,.071*cos(j))),.031,c,k*.16,2)
      }
     }else{
      b.leaf(p,end,fern?.075*(1-t*.56):oval?.175:.186,c,cos(i*4.2)*.73,oval?1:0)
     }
    }
   }
   b.leaf(stem(.834),V(.014,1.17,.16),cedar?.054:.135,c,0,oval?1:0)
  }
 }
 function flower(b,id,c){
  if(id===18){
   for(let i=0;i<3;i++)floret(b,V(0,.109*i,0),up,1-i*.205,c,i*.63,.96+.09*i,5);
   for(let j=0;j<9;j++)b.dot(V(.164*sin(j*.698),.343+.052*(j%3),.164*cos(j*.698)),.04,"#ffbc66")
  }else if(id===19){
   for(let k=0;k<3;k++)for(let i=0;i<6;i++){
    const a=tau*i/6+k*.532,r=1-k*.216;
    b.leaf(V(0,k*.116,0),V(r*sin(a),.13*k-.093*cos(i*4),r*cos(a)),r*.31,k?c:"#34704a",a+PI/2)
   }
   for(let j=0;j<8;j++)b.dot(V(.118*sin(j*.786),.353+.035*sin(j*2),.118*cos(j*.786)),.071,j%3?"#f7c955":"#abad40")
  }else if(id===0||id===4||id===5||id===20)cup(b,id,c);
  else if(id===1||id===3||id>10)spray(b,id,c);
  else rays(b,id,c)
 }
 const isBranch=id=>id===3||(id>10&&id<18);
 const axisOf=s=>V(sin(s.pan)*sin(s.tilt),cos(s.tilt),cos(s.pan)*sin(s.tilt)).normalize();
 const radius=s=>catalog[s.id].r*s.size;
 function pin(x,z){
  const length=max(1,Math.hypot(x,z));return {x:x/length,z:z/length}
 }
 function anchor(s,vessel){
  if(s.pin)return s.pin;
  if(vessel===1)return pin(s.x*.28,s.z*.27);
  const a=2.39996*s.seed,r=.26+.61*abs(sin(36.02*s.seed));
  return pin(cos(a)*r,sin(a)*r)
 }
 function root(s,vessel){
  const {x,z}=anchor(s,vessel),r=[.297,.766,.251][vessel];
  return V(x*r,vessel===1?.17:.095,z*r)
 }
 function stalk(b,s,vessel,primary){
  const dir=axisOf(s),base=root(s,vessel),top=V(s.x,s.y,s.z);
  const r=radius(s)*(primary?1.18:1);
  const to=top.clone().addScaledVector(dir,-r*(isBranch(s.id)?.74:s.id===5?.75:.18));
  const a=to.clone().sub(base),offset=sin(s.seed*15)*.117;
  const curve=new T.CubicBezierCurve3(base,base.clone().add(V(a.x*.36+offset,a.y*.45,a.z*.36)),to.clone().addScaledVector(dir,-min(.49,a.length()*.29)),to);
  const col=catalog[s.id].group===2?s.color:["#527747","#698644","#3b7352","#42633f"][s.seed%4];
  const stem=t=>curve.getPoint(t);
  b.tube(stem,.029+(s.id<3?.019:.003),col,10);
  if(vessel===2)b.rod(base,V(base.x*1.51,-1.2+offset,base.z*1.5),.037,col);
  if(a.length()>.7&&s.id!==11){
   for(let i=0;i<(s.id===15?6:4);i++){
    const p=stem(.19+i*(s.id===15?.119:.186)),angle=s.seed*1.56+i*2.4;
    const len=.58+.23*sin(i*1.4+s.seed*5),w=s.id===5?.13:s.id===1?.3:.189;
    const end=p.clone().add(V(len*sin(angle),len*(s.id===5?1.91:.51),len*cos(angle)));
    b.leaf(p,end,w,col,sin(angle)*.56)
   }
  }
 }
 function vase(b,paint){
  const wall=[[-1.32,.58],[-1.29,.66],[-1.23,.64],[-1.19,.51],[-1.09,.31],[-.84,.24],[-.78,.35],[-.74,.35],[-.68,.29],[-.62,.34],[-.51,.55],[-.38,.74],[-.12,.9],[.17,.96],[.23,1.02],[.31,1.02],[.32,.95],[.28,.89],[.18,.89],[.14,.22],[.14,0]];
  b.surface(80,wall.length-1,(u,t,i,j)=>{
   const [y,rad]=wall[j],a=u*tau,r=rad+sin(a*24)*(.023*sin(PI*clamp((j-7)/7,0,1)));
   const gold=j===2||j===6||j===15;
   const light=(.746+.23*cos(a-2.28)+.085*sin(24*a))*([0,5,8,9,13,19].includes(j)?.72:1);
   b.point(r*cos(a),y,r*sin(a),j>17?"#2c5c3d":gold?"#dca556":paint,light,.17*max(0,cos(a-2.15))**27)
  })
 }
 function wrapper(b,paint){
  // Two fluted overlapping sheets clasp the stems at the waist.
  for(let k=0;k<2;k++){
   b.surface(132,9,(u,t,i,j)=>{
    const a=(u-.5)*tau+.74*k;
    const crease=cos(11*a+k*8)*.048+.042*sin(6*a);
    const h=1.56-.64*cos(a)+.29*cos(4*a+1.15*k)+.126*cos(9*a)-k*.158;
    const rad=.396+.025*k+(.987+.17*k+.13*h)*t+(crease+.022*sin(3*a))*t+.105*t**5;
    const lum=.81+.117*sin(a*11)+.12*sin(a*6+1)+.10*cos(a+.42)+.067*t;
    b.point(rad*sin(a),h*t+.054,rad*.86*cos(a),k?paint:"#fff0da",lum+(j===9?.19:0),.02+.024*t)
   });
  }
  b.surface(84,7,(u,v)=>{
   const a=u*tau,R=.402+(.24+.032*cos(14*a))*v;
   b.point(R*sin(a),.1-v*(1.36+.123*cos(5*a)),R*.89*cos(a),paint,.724+.14*cos(9*a+v)+.122*cos(a+.73),.038)
  })
 }
 function bow(b,paint,vessel){
  const f=vessel===1?.9:1,y=vessel===1?-.18:.082,r=vessel===1?.91:vessel===2?.31:.479;
  b.surface(64,8,(u,v)=>{
   const a=u*tau,R=r+.019*sin(3*PI*v+a)+(vessel===1?.067*(v-.5):0);
   b.point(R*sin(a),y+.26*(v-.5),R*cos(a),paint,.56+.28*v+.11*sin(3*PI*v+a)+.11*cos(a),.022)
  });
  for(const side of [-1,1]){
   b.surface(30,6,(t,v)=>{
    const a=t*PI,w=(v-.5)*(.16+.21*sin(a)),bend=sin(a);
    const x=.052+1.019*bend+.107*w,y0=.15*bend+.47*sin(2*a)*bend+w;
    const z=r+.069+.248*(cos(a)+.4)+.07*cos(v*PI)*sin(a);
    const L=.53+.36*cos(a)+.166*sin(v*PI)+.22*sin(2*a);
    b.point(side*x*f,y+f*(y0+.074*side*bend),z,paint,L,.014+.136*max(0,cos(a*3-2))**6+.083*(v===1||v===0))
   });
   b.surface(16,6,(t,v)=>{
    const x=.064+(.49-.14*side)*t+.13*sin(4*t)+.29*(v-.5);
    const h=t*(.983+.146*side-.157*(1-abs(2*v-1))*t**4);
    b.point(side*x*f,y-h*f,r+.039+.13*t+.071*sin(t*9+v),paint,.63+.24*sin(8*t+v),.024+.095*max(0,sin(9*t+v))**7)
   })
  }
  b.ell(0,y,r+.177,.214,.187,.17,rgb(paint),0,0,.25,14);
  b.dot(V(0,y,r+.337),.113,"#ffdb8b",10);
  b.dot(V(0,y+.005,r+.39),.086,"#fffae3",10)
 }
 function container(b,model){
  if(model.vessel===0)wrapper(b,model.paper);
  if(model.vessel===1)vase(b,model.paper);
  bow(b,model.ribbon,model.vessel);
  if(!model.tag)return;
  const heart=model.tag==="heart",z=[.479,.91,.31][model.vessel]+.408,y=model.vessel===1?-.18:.082;
  b.tube(t=>V(.18*t,y-.58*t,z+.107*sin(PI*t)),.021,"#ffce6f",10,6);
  const n=heart?48:10;
  function edge(k){
   const a=tau*k/n,r=k%2?.14:.28;
   const x=heart?.25*pow(sin(a),3):r*sin(a);
   const h=heart?.015*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)):r*cos(a);
   return V(.18+x,y-.65+h,z+.087)
  }
  const mid=V(.18,y-.65,z+.15);
  b.surface(n,2,(u,t,i)=>{
   const p=mid.clone().lerp(edge(i),t);
   b.point(p.x,p.y,p.z,heart?"#ef3e65":"#ffbd33",1.14-.35*t+.12*sin(i),.09)
  });
  for(let i=0;i<n;i++)b.rod(edge(i),edge(i+1),.022,"#ffe096")
 }

 const LIMIT=40;
 const safeColor=(raw,fallback)=>/^#[0-9a-f]{6}$/i.test(raw)?raw:fallback;
 const makeStem=(id,x,y,z,seed,ink,size=1,tilt,pan)=>{
  const spec=catalog[id],color=Number.isInteger(ink)?(spec.group===2?leaves:wheel)[ink]:ink;
  return {id,x,y,z,seed,color:color||spec.color,size,tilt:tilt??(isBranch(id)?min(1.03,.13+Math.hypot(x,z)*.31):id===5?.39:.82+.183*z),pan:pan??Math.atan2(x,z+(isBranch(id)?.14:1.34))}
 };
 function starter(which=0){
  const items=[];
  const add=(id,x,y,z,ink,size,tilt,pan)=>items.push(makeStem(id,x,y,z,items.length+1,ink,size,tilt,pan));
  const obj={version:3,stems:items,primary:-1,tag:"",vessel:0,ribbon:ribbons[0],paper:paper[0],bound:false};
  if(which===3)return obj;
  if(which===4){
   add(0,0,2.38,.9,0,1.26,1.05,0);
   add(1,-.97,3.13,-.22,7,1.14,.76,-.47);
   add(2,1.03,2.94,.12,3,1.19,.84,.53);
   add(3,.32,3.87,-.89,0,1.25,.42,2.56);
   obj.primary=0;return obj
  }
  if(which===1){
   obj.vessel=1;obj.paper=paper[2];obj.ribbon=ribbons[1];
   for(const s of [-1,1]){
    add(15,s*.27,4.18,-.34,0,.94);add(15,s*.84,3.14,-.21,5,1.1);add(15,s*1.31,2.18,-.19,0,1.27);
    add(15,s*1.96,1.1,-.23,5,1.08,1.3,s*1.36);add(15,s*.96,1.35,.64,0,1.15);
    add(11,s*.69,3.35,-.08,5,.85);add(11,s*1.29,1.86,.53,5,.84);
    add(4,s*.59,3.73,.04,s===1?"#ec99b6":"#ca6193",.81,.69,s*.7);
    add(4,s*.91,2.9,.31,"#d87cba",.87);add(4,s*1.44,2.12,.26,"#e680af",.9);
    add(4,s*.87,1.54,.89,"#ea91bc",1);add(4,s*2.04,1.15,.29,"#ce75ae",.9)
   }
   add(15,0,2.76,-.68,1,1.1,.28,-3);add(15,0,1.61,1.05,5,1.06,1.15,0);
   add(4,-.17,4.69,-.08,"#cb609b",.7,.45,-.59);
   add(4,.06,3.14,.58,"#dc79ad",.91);add(4,-.37,2.45,1.16,"#f5a1cf",1.07);
   add(4,.45,2.31,1.24,"#cc5393",.94);add(4,.01,1.58,1.44,"#ed7cb0",.87);
   obj.primary=27;
   return obj
  }
  if(which===5){
   obj.paper=paper[2];obj.ribbon=ribbons[4];
   add(3,-1.44,3.94,-.69,1,1.14);add(14,1.42,4.11,-.68,3,1.11);
   add(14,.31,4.28,-1.27,0,1.17);
   for(const j of [-1,1]){
    add(15,j*1.98,2.69,-.06,0,.93);add(14,j*1.47,2.12,.92,3,.97,1.25,j*1.18);
    add(11,j*1.63,3.5,.36,5,.9,.84,j*.82);
    add(11,j*.56,2.33,1.28,5,.69,1.16,j*.69);
    add(20,j*1.04,3.95,-.29,undefined,.96,.53,j*.78);
    add(20,j*1.37,2.44,.72,undefined,.88,1.11,j*.98);
    add(1,j*1.13,3.17,.34,j===1?"#bca7e1":"#8abce8",1.04,.94,j*.91);
    add(20,j*.8,2.91,-1.35,undefined,1,.93,j*2.57)
   }
   add(1,.07,3.86,-.28,"#c8d7fa",.94,.38,.12);
   add(15,-.32,1.97,1.48,2,.82,1.23,-.17);
   add(1,.39,2.23,1.24,"#99bbeb",.85,1.37,.55);
   add(20,-.19,3.09,1.14,undefined,1.14,1.08,-.21);
   obj.primary=items.length-1;
   return obj
  }
  const winter=which===2;
  if(winter){obj.paper=paper[7];obj.ribbon=ribbons[2]}
  add(3,-1.49,3.87,-.75,winter?5:2,1.15);
  add(14,1.54,3.77,-.56,winter?2:3,1.17);
  add(winter?3:17,.41,4.04,-1.16,winter?0:1,1.09);
  add(15,-1.94,2.59,.01,0,1.03);add(14,1.99,2.57,.21,2,1.12);
  add(winter?6:5,-.92,4.05,-.19,5,winter?.87:1.14,.47,-.83);
  add(winter?4:1,.46,3.86,-.37,winter?2:7,1.03,.48,.85);
  add(4,1.38,3.46,.17,winter?5:0,1.13,1.02,1.18);
  add(winter?1:2,-1.15,3.1,.38,winter?5:3,1.04,.99,-.81);
  add(4,-.52,3.03,-1.43,winter?2:1,1.24,.93,-2.95);
  add(winter?3:14,1.28,2.63,-1.27,0,1.07,.99,2.43);
  add(winter?4:9,.69,3.47,-1.28,winter?5:0,.96,1.2,2.45);
  add(winter?13:12,1.48,4.2,-.32,winter?2:6,.98,.49,.49);
  add(11,-1.74,3.42,.24,5);add(11,.39,3.33,1.03,5,.86,1.07,.84);
  add(15,1.57,2.06,1.02,0,.96,1.28,1.13);
  add(14,-1.43,2.04,.94,3,1,1.23,-1);
  add(winter?3:15,.29,1.89,1.49,0,.92,1.28,.01);
  add(winter?2:8,1.19,2.7,.97,winter?2:5,1.1,1.02,.67);
  add(13,-1.23,2.25,1.08,winter?2:1,.89);
  add(4,.55,2.21,1.32,winter?2:3,.91);
  add(10,-.66,2.13,1.53,5,.88,1.19,-.43);
  add(winter?4:0,-.19,3.05,1.29,winter?2:0,winter?1.28:1,1.07,-.25);
  obj.primary=items.length-1;
  return obj
 }
 function restore(data){
  if(!data)return starter(5);
  const fresh=starter();
  if(data.version!==3||!Array.isArray(data.stems)){
   // Import the four stems and ribbon from a pre-3D save.
   const slots=[22,6,8,0];
   slots.forEach((index,id)=>{
    const pos=data.pos?.[id],s=fresh.stems[index],family=Florals.sets[id];
    s.color=family[2][data.colors?.[id]]||s.color;
    if(Number.isFinite(pos?.x)&&Number.isFinite(pos?.y)){
     s.x=clamp((pos.x-290)/91,-2.29,2.29);s.y=clamp(5.62-pos.y/93,1.67,4.53)
    }
   });
   fresh.ribbon=Florals.sets[4][2][data.colors?.[4]]||fresh.ribbon;
   fresh.primary=slots[data.primary]??22;fresh.bound=!!data.bound;
   return fresh
  }
  const valid=(v,lo,hi,backup)=>Number.isFinite(v)?clamp(v,lo,hi):backup;
  const rawStems=data.stems.filter(s=>s&&Number.isInteger(s.id)&&catalog[s.id]).slice(0,LIMIT);
  const stems=rawStems.map((s,i)=>makeStem(s.id,
    valid(s.x,-2.65,2.65,0),valid(s.y,1,5,2),valid(s.z,-2.4,2.4,0),
    Math.round(valid(s.seed,1,1e6,i+1)),safeColor(s.color,catalog[s.id].color),valid(s.size,.47,1.6,1),valid(s.tilt,0,1.63,.7),valid(s.pan,-PI,PI,0)));
  const used=new Set();
  stems.forEach((s,i)=>{
   const p=rawStems[i].pin;
   if(Number.isFinite(p?.x)&&Number.isFinite(p?.z))s.pin=pin(p.x,p.z);
   while(used.has(s.seed))s.seed++;
   used.add(s.seed)
  });
  return {version:3,stems,tag:["heart","star"].includes(data.tag)?data.tag:"",vessel:[0,1,2].includes(data.vessel)?data.vessel:0,paper:safeColor(data.paper,fresh.paper),ribbon:safeColor(data.ribbon,fresh.ribbon),
    primary:Number.isInteger(data.primary)&&stems[data.primary]?data.primary:-1,bound:data.bound===true&&stems.length>0}
 }
 function stage(){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,100);
  const entries=new Map(),ray=new T.Raycaster();
  let wrap,wrapKey,width=1,height=1,half=3.88,center=1.83,zoom=1,rot=0,pitch=.302;
  function drop(mesh){
   if(!mesh)return;
   scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()
  }
  function sync(model){
   const sig=[model.vessel,model.ribbon,model.paper,model.tag].join();
   if(sig!==wrapKey){
    drop(wrap);wrapKey=sig;wrap=meshPart(scene,b=>container(b,model))
   }
   const visible=new Set(model.stems.map(s=>s.seed));
   entries.forEach((part,seed)=>{
    if(!visible.has(seed)){drop(part.head);drop(part.stem);entries.delete(seed)}
   });
   for(let i=0;i<model.stems.length;i++){
    const s=model.stems[i],main=i===model.primary;
    const e=entries.get(s.seed)||{};
    const key=s.id+s.color,scale=radius(s)*(main?1.18:1);
    if(e.key!==key){
     drop(e.head);
     e.head=meshPart(scene,b=>flower(b,s.id,s.color));e.key=key;
     e.head.geometry.computeBoundingSphere()
    }
    const state=[key,scale,s.x,s.y,s.z,s.tilt,s.pan,s.pin?.x,s.pin?.z,model.vessel].join();
    if(e.state!==state){
     drop(e.stem);e.stem=meshPart(scene,b=>stalk(b,s,model.vessel,main));e.state=state;
     e.head.position.set(s.x,s.y,s.z);e.head.scale.setScalar(scale);
     e.head.quaternion.setFromUnitVectors(up,axisOf(s));
     if(!isBranch(s.id))e.head.rotateY(2.4*s.seed)
    }
    e.head.userData.index=i;e.stem.userData.index=i;entries.set(s.seed,e)
   }
   scene.updateMatrixWorld(true)
  }
  function fit(model){
   let maxY=4.5,rad=2.46;
   model.stems.forEach((s,i)=>{
    const extent=radius(s)*(i===model.primary?1.2:1);
    maxY=max(maxY,s.y+extent);
    rad=max(rad,Math.hypot(s.x,s.z)+extent)
   });
   center=(maxY-1.5)/2;
   half=max((maxY+1.53)/2+.56,rad+.39)
  }
  function view(w,h,a=rot,el=pitch,z=zoom){
   width=w;height=h;rot=a;pitch=el;zoom=z;
   const k=half/min(1,w/h)/zoom;
   cam.top=k;cam.bottom=-k;cam.right=k*w/h;cam.left=-cam.right;
   cam.position.set(15*sin(rot)*cos(el),center+15*sin(el),15*cos(rot)*cos(el));
   cam.lookAt(0,center,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  }
  function project(s){
   const p=V(s.x,s.y,s.z).project(cam);
   return {x:(1+p.x)*width*.5,y:(1-p.y)*height*.5,z:p.z,r:radius(s)*height/(cam.top*2)}
  }
  function pick(x,y){
   ray.setFromCamera(new T.Vector2(x*2/width-1,1-y*2/height),cam);
   const hits=ray.intersectObjects(scene.children,false);
   return hits[0]?.object.userData.index??-1
  }
  function movePoint(s,dx,dy){
   const k=cam.top*2/height;
   const delta=V(dx*k,-dy*k,0).applyQuaternion(cam.quaternion);
   return {x:clamp(s.x+delta.x,-2.65,2.65),y:clamp(s.y+delta.y,1,5),z:clamp(s.z+delta.z,-2.4,2.4)}
  }
  function destroy(){for(const child of [...scene.children])drop(child);entries.clear()}
  return {scene,cam,view,fit,sync,project,pick,movePoint,destroy,get span(){return half},get center(){return center}}
 }
 return {catalog,wheel,leaves,colors,greenNames,paper,ribbons,stage,starter,makeStem,restore,meshPart,flower,anchor,pin,LIMIT}
})();
