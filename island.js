"use strict";
const Island=(()=>{
 const {T,sin,cos,PI,tau,clamp,shiba,add,palm,boat,lighthouse,umbrella,rnd}=ShibaWorld;
 const land=[0xb3df68,0xffdf99,0xffb852,0xe7f6ff],shade=[0x85bf52,0xedba6a,0xdb802e,0xb7d9eb];
 const themes=[0xe95583,0x1397b5,0xd7622b,0x4481d2];
 const spawn=.075,bridges=[-.52,.545];
 function islandSize(w,h){
  const r=w/h,portrait=clamp((1.2-r)/.49,0,1);
  const X=17.65-2.83*portrait,Z=13.05+portrait*clamp(9/r-8,3.4,8);
  const H=Math.max(1.604*X/r,1.607*Z);
  const far=Math.max(2.115*X/r,1.995*Z),close=Math.max(12.55,13.55/r,H*.46);
  return {X,Z,H,far,close,ratio:r,portrait}
 }
 function edge(t){
  return (.94-.103*cos(t*4)+.024*sin(t*13)+.019*cos(t*9)-.047*cos(t*8))*
   (Math.abs(cos(t))**3.5+Math.abs(sin(t))**3.5)**(-1/3.5)
 }
 function fits(x,z,X,Z,pad=.055){return Math.hypot(x/X,z/Z)<edge(Math.atan2(z/Z,x/X))-pad}
 function river(z,Z){const t=z/Z;return .64*sin(10*t)*cos(2*t)+.265*sin(15.9*t)}
 function track(x,X){return .4*sin(x*9/X)*cos(x*2/X)}
 function waterWidth(z,Z){return 1.06+.12*cos(19*z/Z)}
 function crossing(z,Z,pad=0){return bridges.findIndex(at=>Math.abs(z-at*Z)<.92-pad)}
 function altitude(x,z,Z){
  const u=x-river(z,Z);
  return crossing(z,Z)>=0&&Math.abs(u)<2.28?.167+.37*(1-(u/2.28)**2):.108
 }
 // One scalloped pad and four staggered, rounded toe pads.
 function paw(b,x,y,z,scale,color,dir=1){
  const loop=[[-.162,-.125],[-.142,-.06],[-.089,.013],[-.051,.049],[0,.055],[.05,.048],[.103,.006],[.153,-.08],[.16,-.143],[.132,-.179],[.091,-.187],[.053,-.175],[.002,-.164],[-.047,-.177],[-.099,-.19],[-.145,-.177]];
  const pt=([a,d])=>[x+a*scale,y,z+dir*d*scale];
  loop.forEach((v,i)=>b.face([pt([0,-.061]),pt(v),pt(loop[(i+1)%loop.length])],color));
  for(const side of [-1,1])for(const outer of [0,1]){
   const a=side*(outer?.172:.064),d=outer?.044:.147,r=outer?.055:.051,h=outer?.071:.079;
   const center=pt([a,d]),p=i=>{
    const u=tau*i/12;
    return pt([a+r*cos(u)-.015*side*sin(u),d+h*sin(u)])
   };
   for(let i=0;i<12;i++)b.face([center,p(i),p(i+1)],color);
  }
 }
 function terrain(m,b){
  const {X,Z,rand,sites}=m;
  const co=(a,r,y)=>[X*cos(a)*edge(a)*r,y,Z*sin(a)*edge(a)*r];
  const n=160;
  for(let i=0;i<n;i++){
   const a=tau*i/n,d=tau*(i+1)/n,mid=(a+d)*.5,id=(cos(mid)>0?1:0)+(sin(mid)>0?2:0);
   const base=land[id];
   b.face([[0,0,0],co(a,1,0),co(d,1,0)],base);
   const rim=(r,h,s,y,c,f=1)=>b.face([co(a,r,h),co(d,r,h),co(d,s,y),co(a,s,y)],c,f);
   rim(1,0,1.012,-.18,base,.88);
   rim(1.012,-.18,1.011,-.295,base,.68);
   rim(1.011,-.295,1.006,-.84,i%5===0?0xe9a265:0xd18c57,.84+.21*cos(a));
   rim(1.006,-.84,1.026,-.95,0xf9bc78);
   rim(1.026,-.95,1.043,-.984,0xffdf91);
   rim(1.043,-.984,1.076,-1.04,0xfffef3);
   rim(1.076,-1.04,1.148,-1.07,0x91eddf);
   rim(1.148,-1.07,1.245,-1.085,0x6ce1de);
   if(i%3===0){const p=co(a,1.091+rand()*.071,-1.008);b.disc(...p,.085+rand()*.22,.075,0xe7fffb,7)}
  }
  for(let i=0;i<830;i++){
   const x=(rand()-.5)*X*3.87,z=(rand()-.5)*Z*3.25;
   if(fits(x,z,X,Z,-.11))continue;
   b.disc(x,-1.12,z,.08+rand()*.64,.022+rand()*.039,i%5===0?0xd7fdfd:0x72e4ed,7)
  }
  for(let i=0;i<595;i++){
   const x=(rand()-.5)*X*2,z=(rand()-.5)*Z*2;
   if(!fits(x,z,X,Z,.065)||Math.abs(x)<2||Math.abs(z)<1||Math.hypot(x,z)<3||
      sites.some(([u,v])=>(x-u)**2+(z-v)**2<3.25))continue;
   const id=(x>0?1:0)+(z>0?2:0);
   if(i%5||id===1||id===3)b.disc(x,.005,z,.058+rand()*.121,.04+rand()*.052,[0xdcf690,0xf3c372,0xff953f,0xc5e3ef][id],6);
   else for(const j of [-1,0,1])b.cyl(x+j*.074,.069,z,.053,0,.136+rand()*.175,[0x74b048,0xedc074,0xe47421][id],4,0,-.42*j)
  }
  // A curved, cobbled east–west trail and four branches to the paw markers.
  const trail=(route,r,n)=>{
   for(let j=0;j<n;j++){
    const a=route(j/n),d=route((j+1)/n),t=Math.atan2(d[1]-a[1],d[0]-a[0]);
    for(const [w,y,c] of [[r+.107,.011,0xe2ab6d],[r,.017,0xffe9bc]]){
     const pt=(p,k)=>[p[0]+sin(t)*k*w,y,p[1]-cos(t)*k*w];
     b.face([pt(a,1),pt(d,1),pt(d,-1),pt(a,-1)],c);
     b.disc(a[0],y,a[1],w,w,c,11)
    }
    if(j%2===1)b.disc(a[0]+rand()*.25,.022,a[1]+rand()*.34-.2,.154+rand()*.16,.13,0xefd29f,7)
   }
  };
  trail(t=>{const x=(t-.5)*1.55*X;return [x,track(x,X)]},.673,51);
  sites.forEach(([x,z],i)=>{
   trail(t=>[x*t,z*t+sin(t*PI)*.54],.622,18);
   const c=themes[i];
   b.disc(x,.048,z,1.739,1.48,0xfff6da,36);b.disc(x,.055,z,1.61,1.36,c,36);
   b.disc(x,.061,z,1.291,1.074,0xffedbe,36);
   paw(b,x,.071,z,2.64,c,-1);
   for(let j=0;j<26;j++)b.disc(x+cos(tau*j/26)*1.444,.065,z+sin(tau*j/26)*1.222,.057,.057,0xfff5db,7)
  });
 }
 function brook(m,b){
  const {Z,rand}=m;
  // Stones, soft banks and a narrow waterfall on the south coast.
  const point=(t,k,h)=>[river(t*Z,Z)+waterWidth(t*Z,Z)*k,h,t*Z];
  const strip=(a,d,l,r,h,c)=>b.face([point(a,l,h),point(d,l,h),point(d,r,h),point(a,r,h)],c);
  const start=-edge(-PI/2),end=edge(PI/2);
  for(let i=0;i<92;i++){
   const a=start+(end-start)*i/92,d=start+(end-start)*(i+1)/92;
   strip(a,d,-1.34,1.34,.026,0xffecb5);
   strip(a,d,-1.13,1.13,.029,0x82ebdf);
   strip(a,d,-.9,.9,.033,0x42c5d5);
   strip(a,d,-.78,.68,.037,0x3ab5cf);
   if(i%3===0)b.disc(...point(a,rand()-.5,.039),.1+rand()*.2,.022,0xbcffff,7);
   if(i%4===0&&Math.abs(a)>.22){
    const side=i%8?1:-1,r=rand()*.123+.08;
    b.ell(...point(a,side*1.08,.025),r*1.25,r*.9,r*1.13,a>0&&side===1?0xb4cadd:0xb3a391,0,0,0,6);
    if(a<0&&side===-1)for(let j=-1;j<=1;j++)b.cyl(...point(a+.011,side*1.2+j*.058,.19),.052,0,.39+rand()*.34,0x47a664,4,0,-.39*j)
   }
  }
  const endZ=end*Z,dx=river(endZ,Z);
  for(let i=0;i<13;i++){
   const x=dx+(i-6)*.181;
   b.block(x,-.516,endZ+.327,.192,1.37,.222,[0x48d3e3,0x7be3e9,0x6de4f3][i%3],-.49);
   b.ell(x,-1.002,endZ+.69+rand()*.24,.264,.154+rand()*.23,.361,i%2?0xe6ffff:0xffffff,0,0,0,6)
  }
  bridges.forEach((at,j)=>{
   const center=river(at*Z,Z),z=at*Z;
   for(let n=-6;n<=6;n++){
    const x=n*.34,y=.11+.37*(1-(x/2.28)**2);
    b.block(center+x,y,z,.335,.14,2.135,n%2?0xde8858:0xf4ad6a,0,0,-.137*x);
    for(const k of [-1,1]){
     const shade=j===0?0xc64942:0x904332;
     b.block(center+x,y+.49,z+k,.372,.092,.129,shade,0,0,-.137*x);
     if(n%3===0){
      b.block(center+x,y+.21,z+k,.167,.78,.177,shade);
      b.cyl(center+x,y+.614,z+k,.132,.093,.116,0xffd879,6)
     }
    }
   }
  })
 }
 function square(m,b){
  b.disc(0,.052,0,3.024,2.54,0xc26253,64);b.disc(0,.058,0,2.955,2.46,0xfd9d93,64);
  b.disc(0,.065,0,2.706,2.215,0xfff1c9,64);
  b.disc(0,.072,0,2.44,1.951,0xffe0b9,56);b.disc(0,.077,0,2.365,1.875,0xfff3d6,56);
  for(let j=0;j<36;j++)b.disc(2.822*cos(tau*j/36),.068,2.333*sin(tau*j/36),.073,.073,0xfffadf,8);
  // Round mail pillar with a raised flag and a heart seal.
  b.disc(.112,.085,-1.511,.948,.656,0xe5b486);
  b.cyl(0,.998,-1.61,.591,.591,1.73,0xe82a42,18);
  b.cyl(0,.222,-1.61,.706,.706,.261,0xa7303a,18);
  b.cyl(0,1.818,-1.61,.701,.701,.14,0xc3203a,18);
  b.ell(0,1.888,-1.61,.701,.286,.689,0xff4b54);
  b.block(0,1.455,-1.057,.661,.178,.097,0x502535);
  b.block(0,.91,-1.015,.526,.339,.043,0xfff4d8);
  for(const i of [-1,1])b.ell(i*.047,.926,-.979,.073,.116,.022,0xff4262,0,0,i*-.58,7);
  b.cyl(.58,1.883,-1.61,.043,.042,1.39,0xb17545,8);
  b.face([[.58,2.584,-1.61],[1.298,2.38,-1.61],[.58,2.091,-1.61]],0xf44d7c);
  b.ell(.58,2.61,-1.61,.086,.087,.084,0xffbe3f);
  m.block(0,-1.61,.875)
 }
 function placeTree(b,x,z,size,c,fall=false){

  const a=(u,v,w)=>[x+u*size,v*size,z+w*size];
  b.cyl(...a(0,.77,0),.13*size,.1*size,1.54*size,0x9b5737,7);
  for(const i of [-1,1])b.cyl(...a(.17*i,1.1,0),.09*size,.056*size,.79*size,0x964630,6,0,i*-.75);
  for(const [dx,dy,dz,k] of [[0,2.11,.02,.88],[.48,1.7,.1,.62],[-.48,1.71,.04,.68],[0,1.71,.41,.58]]){
   b.ell(...a(dx,dy,dz),size*k,size*k*(fall?1.2:.82),size*k,c,0,0,0,10);
   if(!fall)for(let j=0;j<3;j++){
    const t=j*1.28+dx*2;
    b.ell(...a(dx+k*.734*cos(t),dy+.459*k,dz+k*.734*sin(t)),.142,.108,.142,j%2?0xffe5e3:0xffbbd1,0,0,0,6)
   }
  }
 }
 function pine(b,x,z,k,festive=false){
  b.cyl(x,k*.35,z,.15*k,.16*k,.7*k,0x94512b);
  for(let i=0;i<3;i++){
   const r=(.97-i*.19)*k,y=(1+i*.53)*k;
   b.cyl(x,y,z,r,0,1.24*k,festive?0x107966:0x228578,10);
   b.cyl(x,y+.155*k,z,r*.92,0,1.06*k,0xfffaff,10);
   if(festive)for(let j=0;j<9;j++){
    const a=j*tau/9+i*.3;
    b.ell(x+cos(a)*r*.829,y-.41*k,z+sin(a)*r*.829,.085*k,.085*k,.085*k,[0xff3961,0xffbd23,0xff90c2][j%3],0,0,0,6)
   }
  }
  if(festive){
   for(let i=0;i<10;i++){
    const at=j=>[x+.385*cos(j*PI/5+PI/2)*(j%2?.5:1)*k,(2.86+.385*sin(j*PI/5+PI/2)*(j%2?.5:1))*k,z];
    b.face([[x,2.87*k,z+.126*k],at(i),at(i+1)],i%2?0xffb510:0xffe755)
   }
  }
 }
 function gift(b,x,z,k,c){b.block(x,.39*k,z,k,.78*k,k,c);b.block(x,.8*k,z,1.06*k,.19*k,1.06*k,c);b.block(x,.46*k,z,.164*k,.91*k,1.09*k,0xffde66);b.block(x,.46*k,z,1.09*k,.91*k,.16*k,0xffcd4c);
  for(const i of [-1,1])b.ring(x+i*.147*k,1.01*k,z,.14*k,.046*k,0xffe277)}
 function bakery(b,x,z){
  b.block(x,.81,z,2.65,1.62,1.72,0xffe9bc);
  b.block(x,.64,z+.91,.61,1.23,.13,0x9d5341);
  for(const i of [-1,1]){b.block(x+.804*i,.73,z+.894,.61,.61,.11,0x57bfcc);
   b.block(x+.804*i,.73,z+.964,.071,.65,.05,0xfffded);b.block(x+.804*i,.73,z+.972,.66,.073,.05,0xfffded)}
  for(let i=-4;i<=4;i++)b.block(x+.317*i,1.385,z+1.192,.319,.19,.87,i%2?0xf04c75:0xfffbdd,.29);
  b.cyl(x,1.922,z,1.64,.73,.93,0xf67292,14);
  for(let i=0;i<14;i++)b.ell(x+cos(i*tau/14)*1.418,1.555,z+sin(i*tau/14)*1.418,.272,.145,.263,i%2?0xff8aa3:0xffb6bd,0,0,0,7);
  b.ell(x,2.34,z,.83,.216,.78,0xfffbeb);
  b.ell(x,2.65,z,.371,.44,.36,0xff3945);
  b.ell(x+.15,3.04,z,.247,.091,.11,0x80c83f,0,0,.25)
 }
 function puttingGreen(b){
  b.disc(0,.035,0,1.569,1.142,0x65a93f,32);
  b.disc(0,.042,0,1.437,1.025,0x9ed952,32);
  b.disc(-.31,.046,-.1,.235,.186,0x3c4532);
  for(let i=0;i<6;i++)b.cyl(-.31,.209+.371*i,-.1,.045,.045,.377,i%2?0xeeeadd:0x71383c,8);
  b.ell(-.31,2.297,-.1,.105,.106,.109,0xffbf33);
  b.face([[-.26,2.205,-.1],[.981,1.892,.012],[-.26,1.493,-.1]],0xf33772);
  b.ell(.648,.255,.447,.241,.239,.239,0xffffff);
  b.disc(.656,.049,.454,.269,.223,0x588b45)
 }
 function fence(b,x,z,count,step=.41,c=0xfff1ce){
  for(let i=0;i<count;i++){
   b.block(x+i*step,.37,z,.223,.714,.137,c,0,0,.053*sin(i));
   b.cyl(x+i*step,.78,z,.154,.022,.127,c,4)
  }
  for(let j=0;j<2;j++)b.block(x+step*(count-1)/2,.228+j*.289,z-.073,step*count,.106,.136,0xc0764b)
 }
 function flowers(b,x,z,k,petal){
  for(let i=0;i<5;i++){
   const a=i*tau/5;b.disc(x+k*cos(a),.053,z+k*sin(a),k*.792,k*.804,petal,7)
  }
  b.disc(x,.058,z,k*.65,k*.65,0xffba13,8)
 }
 function picnic(b){
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
   b.block(i*.339,.043,j*.339,.341,.052,.341,[0xfffaf0,0xffb7b3,0xe95667][Math.abs(i%2)+Math.abs(j%2)]);
  b.block(-.57,.266,-.29,.754,.399,.586,0xc07d43);
  b.block(-.57,.456,-.29,.792,.102,.625,0xffc873);
  b.ring(-.57,.46,-.29,.287,.046,0x9e5439,0,0,PI);
  b.cyl(.48,.138,.175,.36,.39,.067,0xffffff,14);
  for(const [dx,dz] of [[.365,.046],[.62,.079],[.449,.324]]){
   b.ell(dx,.269,dz,.138,.144,.138,0xf04158,0,0,0,7);
   b.ell(dx+.046,.409,dz,.092,.033,.047,0x72bd46,0,0,.42,6)
  }
  b.cyl(.654,.254,-.442,.147,.17,.342,0x4ec5cd,8);
  b.cyl(.654,.43,-.442,.116,.116,.015,0x75432e,8)
 }
 function castle(b){
  const dune=0xe9ac57,top=0xffdb88;
  b.block(0,.381,0,1.86,.76,1.12,dune);
  for(const side of [-1,1]){
   for(const z of [-.45,.45]){
    const x=side*.823;
    b.cyl(x,.539,z,.399,.311,1.057,dune,10);
    b.cyl(x,1.09,z,.356,.356,.111,top,10);
    for(let i=0;i<6;i++)b.block(x+.267*cos(i*PI/3),1.221,z+.267*sin(i*PI/3),.183,.195,.158,top,0,-i*PI/3)
   }
  }
  b.cyl(0,.888,-.196,.611,.465,1.787,top,12);
  b.cyl(0,1.869,-.196,.531,.046,.525,0xfb8e62,12);
  b.block(0,.246,.579,.408,.491,.052,0xa35a36);
  b.cyl(0,.492,.58,.208,.209,.061,0xa35a36,10,PI/2);
  b.cyl(0,2.291,-.2,.026,.026,.71,0x984d37,6);
  b.face([[0,2.677,-.20],[.64,2.495,-.201],[0,2.279,-.20]],0xe73365)
 }
 function crab(b){
  b.disc(0,.044,.039,.517,.28,0xd99950);
  b.ell(0,.242,0,.417,.233,.291,0xfe5135,0,0,0,8);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)b.block(s*.352,.147,(j-1)*.171,.417,.071,.072,0xdf452f,0,s*(1-j)*.409,-s*.32);
   b.ell(s*.509,.45,.069,.187,.188,.156,0xff6740,0,0,0,6);
   b.ell(s*.143,.42,.111,.089,.119,.091,0xffffff,0,0,0,6);
   b.ell(s*.143,.471,.179,.051,.061,.025,0x4d2632,0,0,0,6)
  }
 }
 function windmill(b){
  b.cyl(0,1.218,0,1.007,.642,2.434,0xffe8b7,12);
  b.cyl(0,.178,0,1.044,.987,.315,0xa7573a,12);
  b.cyl(0,2.476,0,1.052,.076,1.308,0xaf392f,12);
  b.cyl(0,1.84,0,1.079,1.015,.16,0xe86441,12);
  b.ell(0,3.165,0,.133,.166,.135,0xffc41b);
  b.block(0,.416,.962,.369,.794,.112,0x7d3831);
  for(const j of [-1,1]){
   b.block(j*.579,1.025,.623,.267,.4,.129,0x477782,0,j*.553);
   b.block(j*.603,.83,.669,.327,.083,.143,0xaf5634,0,j*.553)
  }
 }
 function sails(b){
  for(let i=0;i<4;i++){
   const a=PI*.5*i,x=cos(a),y=sin(a);
   const pt=(r,k,z)=>[r*x-k*y,r*y+k*x,z];
   b.block(...pt(.795,0,0),1.62,.093,.073,0x85422d,0,0,a);
   b.face([pt(.381,.05,-.024),pt(1.622,.055,-.024),pt(1.582,.401,-.024),pt(.381,.166,-.024)],0xfff8ce);
   for(let j=0;j<4;j++){
    const r=.55+.313*j,h=.182+j*.069;
    b.block(...pt(r,h/2,.008),.063,h,.061,j===3?0xeb4e33:0xd58e59,0,0,a)
   }
  }
  b.cyl(0,0,.043,.201,.201,.163,0xffc937,12,PI/2)
 }
 function pumpkin(b,x,z,k){
  b.disc(x+.046,.042,z+.048,.44*k,.3*k,0xd28029,10);
  for(let n=0;n<6;n++){
   const a=n*PI/3;
   b.ell(x+.171*k*cos(a),.286*k,z+.171*k*sin(a),.208*k,.268*k,.193*k,n%2?0xfe861c:0xf96415,0,0,0,6)
  }
  b.cyl(x,k*.573,z,.06*k,.039*k,.228*k,0x63733a,6,0,-.29);
  b.ell(x-.133*k,.55*k,z,.141*k,.04*k,.072*k,0x7e993e,0,0,-.28,6)
 }
 function cabin(b){
  b.block(0,.726,0,2.231,1.459,1.822,0xc9754a);
  for(let j=1;j<6;j++)b.block(0,.235*j,.921,2.264,.056,.06,0x94503c);
  b.face([[-1.109,1.452,.9],[1.109,1.452,.9],[0,2.662,.9]],0x8d402e);
  b.block(0,.546,.977,.515,1.144,.102,0x338583);
  b.ell(.139,.478,1.043,.048,.051,.037,0xffcd55,0,0,0,6);
  b.block(0,.086,1.141,.735,.162,.381,0xfbfcff);
  b.ring(0,.858,1.064,.156,.047,0x3fb16a);
  b.block(0,.733,1.108,.139,.117,.054,0xf7424f);
  b.cyl(0,1.818,.94,.237,.237,.117,0xffca55,12,PI/2);
  b.ring(0,1.818,1.013,.246,.061,0xfff3e0);
  for(const s of [-1,1]){
   b.block(.704*s,1.985,0,2.09,.211,2.48,0xa83241,0,0,-.796*s);
   b.block(.753*s,2.139,0,2.092,.193,2.37,0xfff9fc,0,0,-.796*s);
   for(let j=0;j<5;j++)b.ell(s*(.229+j*.269),2.5-j*.274,1.27,.079,.082,.078,[0xffcc33,0xff4872,0x4be2cd][j%3],0,0,0,6);
   const x=.723*s;
   b.block(x,.781,1,.511,.613,.094,0xffd550);
   for(const i of [-1,0,1]){
    b.block(x+i*.265,.781,1.051,.055,.635,.046,0xffefdd);
    b.block(x,.781+.291*i,1.055,.576,.074,.048,0xffefdd)
   }
  }
  b.block(.733,2.312,-.345,.371,1.499,.395,0xae4641);
  b.block(.733,3.038,-.345,.475,.144,.475,0xfffbff)
 }
 function snowman(b){
  b.ell(0,.409,0,.517,.534,.528,0xfffefd);
  b.ell(0,1.064,0,.401,.409,.414,0xffffff);
  b.cyl(0,1.58,0,.321,.267,.321,0x324864);
  b.cyl(0,1.423,0,.475,.468,.082,0x37425a);
  b.cyl(0,.806,0,.441,.406,.159,0xe4445a);
  b.block(.198,.63,.394,.147,.438,.123,0xe4445a,.273,0,.22);
  b.cyl(0,1.057,.435,.092,.014,.291,0xfe6a21,7,PI/2);
  for(const i of [-1,1]){
   b.ell(.141*i,1.169,.362,.051,.063,.053,0x522938,0,0,0,6);
   b.block(.591*i,.672,0,.071,.598,.076,0x805140,0,0,-i*.848)
  }
 }
 function decorate(m,b){
  const {X,Z,rand,scene,block,motion}=m;
  const shadow=(x,z,k,c)=>b.disc(x+.119*k,.031,z+.106*k,k,.693*k,c,19);
  // Model origins stay shared between the visible objects and their collision shapes.
  function put(x,z,k,draw,r=0,contact=0,yaw=0){
   x*=X;z*=Z;
   if(r)block(x,z,r*k+.243);
   if(contact)shadow(x,z,k*contact,shade[(x>0?1:0)+(z>0?2:0)]);
   const first=b.v.length,c=cos(yaw),s=sin(yaw);
   draw(b);
   for(let i=first;i<b.v.length;i+=3){
    const u=b.v[i]*k,v=b.v[i+2]*k;
    b.v[i]=x+c*u+s*v;b.v[i+1]*=k;b.v[i+2]=z+c*v-s*u
   }
  }
  // Spring. A blossom grove around the strawberry sweet shop.
  put(-.443,-.601,1.277,b=>bakery(b,0,0),1.419,1.78,.085);
  put(-.234,-.69,1.111,picnic,0,0,-.206);
  for(const [i,[x,z,k]] of [[-.712,-.616,1.392],[-.789,-.379,1.047],[-.315,-.785,.818],[-.171,-.352,.866],[-.625,-.81,.848],[-.654,-.235,.881],[-.578,-.485,.6]].entries()){
   shadow(x*X,z*Z,k*.941,shade[0]);block(x*X,z*Z,.418*k+.219);
   placeTree(b,x*X,z*Z,k,[0xff8fab,0xffb5ca,0xff86ac][i%3])
  }
  fence(b,-.569*X,-.793*Z,6);
  fence(b,-.83*X,-.239*Z,4);
  for(let j=0;j<83;j++){
   const x=-(.112+rand()*.727)*X,z=-(.082+rand()*.744)*Z;
   if(!fits(x,z,X,Z,.047)||Math.hypot(x+.443*X,z+.315*Z)<1.921||Math.abs(z-x*.315*Z/(.443*X)-.287)<.88||
      Math.hypot(x+.234*X,z+.69*Z)<1.661)continue;
   flowers(b,x,z,rand()*.073+.063,[0xfc6b97,0xfffdf3,0xfffae5,0xffadce][j%4])
  }
  for(const [x,z] of [[-.62,-.393],[-.291,-.457],[-.218,-.738]]){
   b.cyl(X*x,.391,z*Z,.041,.04,.769,0xfffeee,6);
   b.ell(X*x,.838,z*Z,.262,.266,.243,0xf54781,0,0,0,9);
   b.ring(X*x,.858,z*Z,.245,.036,0xfff1c7,1.489,.81)
  }
  // Summer. Beacon, parasols, beach towels and a tiny sand fort.
  put(.471,-.61,1.206,b=>lighthouse(b,0,0),.779,1.136,-.159);
  for(const [x,z,k] of [[.184,-.657,.927],[.766,-.564,1.172],[.835,-.314,.768],[.265,-.787,.706],[.686,-.743,.708]]){
   shadow(x*X,z*Z,.853*k,shade[1]);palm(b,x*X,z*Z,k);block(x*X,z*Z,.456*k)
  }
  for(const [x,z,k,c] of [[.652,-.249,1.04,0xf24362],[.311,-.571,.791,0x48c4e8],[.613,-.685,.574,0xffac2b]]){
   umbrella(b,x*X,z*Z,k,c);shadow(x*X,z*Z,k,shade[1]);block(x*X,z*Z,.288*k)
  }
  put(.687,-.134,1,b=>{
   for(let j=-3;j<=3;j++)b.block(j*.121,.053,0,.122,.054,1.339,j%2?0xfffaf3:0xf3656d)
  },0,0,.228);
  put(.188,-.321,.869,castle,.961,1.336,.112);
  for(const [x,z] of [[.41,-.736],[.619,-.391],[.264,-.102]]){
   b.ring(x*X,.099,z*Z,.337,.121,0xff503b,PI/2);
   for(let j=0;j<4;j++)b.ell(x*X+.334*cos(j*PI/2),.112,z*Z+.334*sin(j*PI/2),.123,.124,.119,0xffffef,0,0,0,6)
  }
  const friend=add(scene,crab);
  motion.push(t=>{friend.position.set(.7*X+.968*sin(t*1.116),.025*Math.abs(sin(11*t)),-.441*Z+.173*sin(t*2.232));friend.rotation.y=.24*cos(t*1.116)});
  // Autumn. A moving mill overlooks the pumpkin patch.
  put(-.703,.321,1.277,windmill,1,1.234,.09);
  const blades=add(scene,sails,-.703*X+.125,2.54,.321*Z+1.414);
  blades.scale.setScalar(1.277);blades.rotation.y=.09;
  motion.push(t=>{blades.rotation.z=.604-t*.575});
  put(-.442,.213,1.137,puttingGreen,.47,0,.061);
  for(const [x,z,k,c] of [[-.812,.56,1.211,0xff7223],[-.681,.73,1.118,0xec5330],[-.548,.771,.833,0xff8e20],[-.241,.691,.995,0xde422b],[-.216,.148,.868,0xf96a29],[-.565,.119,.908,0xff9b2b],[-.843,.351,.664,0xfb4a29]]){
   shadow(x*X,z*Z,.897*k,shade[2]);placeTree(b,x*X,z*Z,k,c,true);block(x*X,z*Z,k*.426+.198)
  }
  fence(b,-.534*X,.749*Z,8,.45,0xffd89b);
  for(const [x,z,k] of [[-.74,.507,1.31],[-.665,.499,.89],[-.693,.551,.719],[-.351,.788,.886],[-.324,.727,1.144],[-.15,.355,.782],[-.603,.685,.918]])pumpkin(b,x*X,z*Z,k);
  for(const [x,z] of [[-.62,.247],[-.742,.649],[-.463,.729],[-.181,.315],[-.279,.621]]){
   for(let k=0;k<2;k++){
    const u=x*X+k*.345;
    b.cyl(u,.146,z*Z,.099,.074,.277,0xfff6dc,6);
    b.ell(u,.269,z*Z,.232-k*.053,.171,.231-k*.049,0xcb3131,0,0,0,8);
    for(const j of [-1,1])b.ell(u+j*.072,.401,z*Z+.043,.043,.034,.033,0xfff4cf,0,0,0,6)
   }
  }
  for(let i=0;i<49;i++){
   const x=-(.1+rand()*.76)*X,z=(.066+rand()*.726)*Z,a=rand()*tau;
   if(!fits(x,z,X,Z,.041)||Math.hypot(x+.443*X,z-.443*Z)<1.96||Math.abs(x+.443*X*z/(.443*Z))<1.31)continue;
   for(let j=0;j<3;j++){
    const t=a+(j-1)*1.117,pt=(u,r)=>[x+r*cos(u),.049,z+r*sin(u)];
    b.face([pt(t,0),pt(t-.757,.153),pt(t,j===1?.364:.263),pt(t+.757,.153)],i%2?0xc54d2c:0xff6e24)
   }
  }
  // Winter. A warm cabin, a snowman and the decorated fir.
  put(.71,.354,1.169,cabin,1.289,1.785,-.226);
  for(let j=0;j<4;j++){
   const puff=add(scene,b=>b.ell(0,0,0,.277,.238,.265,0xf5ffff,0,0,0,7));
   motion.push(t=>{const u=(j*.25+t*.279)%1;
    puff.position.set(.71*X+.885+.88*u+.133*sin(t*1.76+u*6),3.673+2.073*u,.354*Z-.225);
    puff.scale.setScalar((1.211+u*.541)*Math.pow(sin(u*PI),.693))
   })
  }
  for(const [x,z,k] of [[.829,.219,1.059],[.731,.616,1.106],[.526,.749,.977],[.617,.727,.724],[.225,.681,.891],[.221,.268,.81],[.652,.156,.776],[.865,.458,.767],[.453,.217,1.572]]){
   pine(b,x*X,z*Z,k,k>1.52);shadow(x*X,z*Z,1.01*k,shade[3]);block(x*X,z*Z,k*.769+.125)
  }
  put(.16,.432,1.165,snowman,.487,.691,-.237);
  const snowboard=add(scene,ShibaWorld.snowboard,.16*X+.722,.867,.432*Z+.356);
  snowboard.scale.setScalar(.542);snowboard.rotation.set(1.33,-.196,1.517,"YXZ");
  // Lanterns in the snow leave the base of the star-topped fir empty.
  for(const [u,v,k] of [[.579,.257,.88],[.615,.26,.56],[.659,.487,.79],[.291,.692,.81]]){
   const x=u*X,z=v*Z;
   shadow(x,z,.58*k,shade[3]);block(x,z,.39*k);
   b.cyl(x,.12*k,z,.34*k,.29*k,.22*k,0x246577,8);
   b.cyl(x,.55*k,z,.225*k,.265*k,.64*k,0xffd669,8);
   for(let j=0;j<4;j++){
    const a=j*PI/2+.68;
    b.cyl(x+.25*k*cos(a),.55*k,z+.25*k*sin(a),.035*k,.032*k,.68*k,0x31606a,5)
   }
   b.cyl(x,.97*k,z,.39*k,.073*k,.33*k,0xd03e50,8);
   b.cyl(x,1.06*k,z,.32*k,.052*k,.25*k,0xfff5e8,8);
   b.ell(x,1.21*k,z,.092*k,.092*k,.092*k,0xe9a943,0,0,0,6)
  }
  if(m.festive){
   const x=.453*X-1.53,z=.217*Z+.99;
   m.parcel={x,z,approach:[x-.46,z+1.19]};
   block(x,z,.91);shadow(x,z,1.19,shade[3]);
   const parcel=add(scene,p=>gift(p,0,0,1.29,0xe63557),x,.06,z);
   parcel.rotation.y=-.26;
   for(let i=0;i<6;i++){
    const a=i*2.39,star=add(scene,p=>{
     p.ell(0,0,0,.053,.217,.06,0xffbc2b,0,0,0,5);
     p.ell(0,0,0,.17,.05,.06,0xffe34e,0,0,0,5)
    },x+1.06*cos(a),1.26+.54*sin(i*16),z+.53*sin(a));
    motion.push(t=>{star.scale.setScalar(.14+.96*(.5+.5*sin(4.4*t+a)));star.position.y=1.24+.78*sin(t*1.65+a)})
   }
   motion.push(t=>{
    const pop=m.parcel.arrival==null?0:sin(PI*clamp((t-m.parcel.arrival)/.54,0,1));
    parcel.position.y=.08+.09*(1+sin(3*t))+.57*pop;
    parcel.rotation.y=-.26+.081*sin(2*t)+.4*pop;
    parcel.scale.setScalar(1+.14*pop)
   })
  }
  fence(b,.319*X,.765*Z,6,.431,0xfffafe);
  for(let j=0;j<35;j++){
   const x=(.148+rand()*.721)*X,z=(.076+rand()*.772)*Z;
   if(!fits(x,z,X,Z,.068)||Math.hypot(x-.443*X,z-.443*Z)<1.873||Math.abs(x-.443*X*z/(.443*Z))<1.02)continue;
   const k=.089+rand()*.141;b.ell(x,.044,z,k*.981,k*.741,k,0xfffeff,0,0,0,7)
  }
 }
 function sea(m,b){
  const {X,Z,scene,rand,motion}=m;
  for(const [x,z,n] of [[-1.044,-.176,3],[.807,.879,4],[.926,-.811,2],[-.885,.819,4],[1.077,.497,2],[-.297,-1.031,3]]){
   for(let i=0;i<n;i++){
    const r=rand()*.449+.22,u=x*X+i*.521,v=z*Z+rand()*.619;
    b.disc(u,-1.036,v,r*1.41,r*1.2,0xdeffff,11);
    b.ell(u,-.955,v,r,r*.969,r*1.129,i%2?0x8b8791:0x9c9ca8,0,0,0,7)
   }
  }
  for(const [i,[x,z,k]] of [[-.943,.074,.997],[.932,-.093,.889],[-1.059,-.613,1.111],[.279,.984,.791],[1.059,.722,1.043]].entries()){
   const ship=add(scene,b=>boat(b,0,0,0,k,i%2?0xff5c73:0xffb528));
   motion.push(t=>{
    const a=t*.323+i;
    ship.position.set(x*X+.546*cos(a),-1.022+.077*sin(2*t+i),z*Z+.329*sin(a));
    ship.rotation.set(.068*sin(a*4),.194*cos(a),.077*sin(i+t*1.77))
   })
  }
 }
 // One dynamic mesh for the falling petals, turning leaves, snowflakes and glints.
 function atmosphere(m){
  const {scene,X,Z,rand,motion}=m,particles=[];
  const mesh=add(scene,b=>{
   for(let i=0;i<92;i++){
    const season=i%4,u=rand(),k=season===3?.055+.052*u:.068+.066*u;
    const x=(.125+.732*rand())*X*(season%2?1:-1),z=(.084+rand()*.71)*Z*(season>=2?1:-1);
    const color=[i%8?0xffd2de:0xff79a0,0xffffef,i%8===2?0xf85120:0xff9132,0xffffff][season];
    const p={x,z,k,season,rate:.141+rand()*.124,phase:rand(),start:b.v.length};
    // Flat diamonds are rotated as they fall. Two pointed star shapes make water glitter.
    const star=season===1||season===3;
    for(let j=0;j<(star?8:6);j++){
     const a=tau*j/(star?8:6),r=star&&j%2?.318:1;
     b.vertex(k*cos(a)*r,0,k*sin(a)*r*(star?1.348:.553),color);
     if(j>=2){const n=p.start/3;b.i.push(n,n+j-1,n+j)}
    }
    p.end=b.v.length;particles.push(p)
   }
  });
  mesh.frustumCulled=false;
  const pos=mesh.geometry.attributes.position,src=pos.array.slice();
  pos.setUsage(T.DynamicDrawUsage);
  motion.push(t=>{
   for(const p of particles){
    const {season,x,z,start,end}=p,flash=season===1,u=(p.phase+t*p.rate*(flash?2.05:1))%1;
    const a=flash?0:tau*(u+p.phase),c=cos(a),s=sin(a);
    const k=flash?Math.max(0,sin(PI*u*1.46))**3:Math.min(1,u*7,(1-u)*7);
    for(let i=start;i<end;i+=3){
     const dx=k*(c*src[i]-s*src[i+2]),dz=k*(s*src[i]+c*src[i+2]);
     pos.array[i]=x+dx+(flash?0:.536*s+.61*u);
     pos.array[i+1]=.153+(flash?.114:4.38*(1-u)+.26*dx);
     pos.array[i+2]=z+dz+(flash?0:.375*c)
    }
   }
   pos.needsUpdate=true
  });
  // Resolve ground contacts from the same gait used to pose the four legs.
  let previous=null,slot=0;
  const prints=Array.from({length:20},()=>{
   const mesh=add(scene,b=>paw(b,0,0,0,1,0xffffff));
   mesh.visible=false;mesh.material.transparent=true;mesh.material.depthWrite=false;
   return {mesh,born:-10,life:1}
  });
  m.paws=(x,z,d,t,cycle)=>{
   if(previous&&cycle>previous.cycle){
    const scale=m.player.root.scale.x;
    for(const foot of m.player.feet){
     const phase=Math.floor(cycle+foot.offset)-foot.offset;
     if(phase<=previous.cycle)continue;
     const u=(phase-previous.cycle)/(cycle-previous.cycle);
     const yaw=previous.d+(d-previous.d)*u;
     const a=previous.x+(x-previous.x)*u+scale*(foot.x*cos(yaw)+foot.z*sin(yaw));
     const b=previous.z+(z-previous.z)*u+scale*(foot.z*cos(yaw)-foot.x*sin(yaw));
     if(!fits(a,b,m.X,Z,.016)||Math.abs(a-river(b,Z))<waterWidth(b,Z)+.15&&a*a/8+b*b/5.33>1)continue;
     // At a trot the back foot often lands in the impression of the front one.
     // Keep one clean silhouette and compact the ground a little further.
     const mark=prints.find(p=>p.side===foot.side&&t-p.born<.42&&
      Math.hypot(p.mesh.position.x-a,p.mesh.position.z-b)<.135*scale);
     if(mark){mark.born=t;mark.pressure=.69;continue}
     const pad=prints[slot++%prints.length],obj=pad.mesh;
     pad.side=foot.side;pad.pressure=foot.front?.57:.51;
     const ix=(a>0?1:0)+(b>0?2:0);
     const path=Math.abs(b-track(a,m.X))<.83||a*a/9+b*b/6.5<1;
     const rgb=path?0x9e6335:[0x777337,0xad6624,0x995f32,0x6894b5][ix],col=new T.Color(rgb);
     const attr=obj.geometry.attributes.color;
     for(let j=0;j<attr.count;j++)attr.setXYZ(j,col.r,col.g,col.b);
     attr.needsUpdate=true;
     pad.born=t;pad.life=path?1.5:[1.45,2.18,1.68,2.52][ix];
     const plaza=a*a/9+b*b/6.5<1||m.sites.some(([x,z])=>Math.hypot(x-a,z-b)<1.83);
     obj.position.set(a,plaza?.092:.045,b);
     obj.rotation.y=yaw+foot.side*.079;
     obj.scale.set(scale*(foot.front?.815:.68),1,scale*(foot.front?.77:.716))
    }
   }
   previous={x,z,d,cycle};
   prints.forEach(({mesh,born,life,pressure})=>{
    const u=(t-born)/life;
    mesh.visible=u<1;
    if(mesh.visible)mesh.material.opacity=pressure*(1-u*u)
   })
  }
 }
 function clear(m,start,goal){
  const u=goal[0]-start[0],v=goal[1]-start[1],n=Math.ceil(Math.hypot(u,v)/.034);
  for(let j=1;j<n;j++)if(!m.can(start[0]+u*j/n,start[1]+v*j/n))return false;
  return true
 }
 // Search from the dog's exact position. The grid covers the whole enlarged island,
 // including both bridges, and keeps the closest reachable point for taps in the sea.
 function route(m,start,goal){
  const {can,X,Z}=m,[tx,tz]=goal,valid=can(tx,tz);
  if(valid&&clear(m,start,goal))return [goal];
  const stride=.427,cols=2*Math.ceil(1.1*X/stride)+5,rows=2*Math.ceil(1.1*Z/stride)+5;
  const seen=new Uint8Array(cols*rows),nodes=[start],from=[-1],origin=(cols*rows-1)/2+Math.round(start[0]/stride)+cols*Math.round(start[1]/stride);
  const moves=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  let best=0,dist=Infinity;seen[origin]=1;
  for(let i=0;i<nodes.length;i++){
   const [x,z]=nodes[i],d=(x-tx)**2+(z-tz)**2;
   if(d<dist){dist=d;best=i}
   if(d<.088)break;
   for(const [u,v] of moves){
    const nx=x+stride*u,nz=z+stride*v;
    const k=origin+Math.round((nx-start[0])/stride)+cols*Math.round((nz-start[1])/stride);
    if(k<0||k>=seen.length||seen[k])continue;
    if(!can(nx,nz)){seen[k]=1;continue}
    // Each cell costs one visit. Sample the short links at bends in the bank.
    if(!can((x+nx)/2,(z+nz)/2,.22)&&!clear(m,nodes[i],[nx,nz]))continue;
    seen[k]=1;nodes.push([nx,nz]);from.push(i)
   }
  }
  const path=[];
  for(let i=best;i>0;i=from[i])path.unshift(nodes[i]);
  if(valid&&dist<.37&&clear(m,nodes[best],goal))path.push(goal);
  const out=[];let p=start;
  while(path.length){
   let j=path.length-1;
   while(j>0&&!clear(m,p,path[j]))j--;
   out.push(p=path[j]);path.splice(0,j+1)
  }
  return out
 }
 // Two little koi turn in the current between the bridges and plaza.
 function koi(m){
  for(const side of [-1,1]){
   const fish=add(m.scene,b=>{
    b.ell(0,0,0,.142,.048,.345,0xfff3ce,0,0,0,8);
    b.ell(.023,.035,.147,.10,.025,.119,0xff702e,0,0,0,7);
    b.ell(-.038,.033,-.094,.088,.021,.101,0xff903d,0,0,0,6);
    for(const i of [-1,1]){
     b.face([[0,0,-.271],[.152*i,0,-.506],[0,0,-.43]],0xff9a58);
     b.face([[.083*i,0,.125],[.224*i,0,-.041],[.102*i,0,-.054]],0xffe6b8)
    }
   });
   m.motion.push(t=>{
    const a=t*.91+side,d=.204*m.Z-1.602;
    const z=side*(3.12+d*(1+cos(a)));
    fish.position.set(river(z,m.Z)+.422*sin(a),.081,z);
    fish.rotation.y=Math.atan2(.422*cos(a),-side*d*sin(a))+.144*sin(t*7)
   })
  }
 }
 function build(w,h,festive=false){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(),rand=rnd(1245);
  const dims=islandSize(w,h),{X,Z,H,ratio,portrait}=dims;
  cam.left=-H*ratio/2;cam.right=-cam.left;cam.top=H/2;cam.bottom=-H/2;cam.near=.1;cam.far=160;
  cam.position.set(0,41,31);cam.lookAt(0,0,0);
  const sites=[[-.443*X,-.315*Z],[.443*X,-.315*Z],[-.443*X,.443*Z],[.443*X,.443*Z]];
  const obstacles=[],block=(x,z,r)=>obstacles.push([x,z,r*r]);
  const m={scene,cam,X,Z,sites,block,rand,festive,motion:[],...dims};
  add(scene,b=>{terrain(m,b);brook(m,b);square(m,b);sea(m,b)});
  add(scene,b=>decorate(m,b));koi(m);atmosphere(m);
  const player=shiba(scene);m.player=player;
  player.root.scale.setScalar(1.52+.293*portrait);player.root.position.set(0,.108,spawn*Z);
  m.can=(x,z,pad=0)=>{
   if(!fits(x,z,X,Z,.055+pad/X))return false;
   if(Math.abs(x-river(z,Z))<waterWidth(z,Z)+.21+pad&&x*x/8+z*z/5.33>1-pad&&crossing(z,Z,pad)<0)return false;
   for(let i=0;i<obstacles.length;i++){
    const o=obstacles[i];
    if((x-o[0])**2+(z-o[1])**2<o[2]+2*pad)return false
   }
   return true
  };
  m.animate=t=>m.motion.forEach(fn=>fn(t));
  const start=-Z*(.027+.063*portrait);
  let cx=0,cz=start,span=H;
  m.view=(x,z,mode,dt=1)=>{
   const follow=mode==="follow",all=mode==="all";
   const blend=dt>=1?1:1-Math.exp(-dt*4.85);
   const target=all?dims.far:follow?dims.close:H;
   cx+=((follow?x*.827:0)-cx)*blend;
   cz+=((follow?z*.782-.079*target:start)-cz)*blend;
   span+=(target-span)*blend;
   cam.position.set(cx,41,31+cz);cam.zoom=H/span;
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
  };
  m.view(0,0,"start");m.animate(0);
  return m
 }
 return {build,fits,spawn,altitude,route,windmill,sails,pine,cabin,gift,snowman}
})();

function island(){
 // A stage exit sets a one-shot gate. Menus instead resume the last walk.
 const returnTo=returnGate,spot=returnTo<0?islandSpot:null;
 returnGate=-1;
 const life=swapPage(-2),festive=all()&&!trial;
 const atlas='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg>';
 const focus='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>';
 app.innerHTML=`<section class="archipelago">
 <div class="mapName"><span>Shiba Quest</span><h1>柴柴尋寶</h1></div>
 <div class="water"><canvas id="island" aria-label="四季小島，點擊地面、拖曳或使用方向鍵操控柴犬"></canvas>
 ${seasons.map((s,i)=>`<button class="spot ${s.id}" data-spot="${i}" aria-label="前往${s.name}">${icon(i)}<b>${s.cn}・${s.name.replace("柴柴","")}</b>${got(i)?"<em>✓</em>":""}</button>`).join("")}
 </div>
 <div id="joy" hidden><span></span></div>
 <div class="mapFoot"><button id="album">${icon(0)} ${all()?"一束四季":"花材 "+seasons.filter((_,i)=>got(i)).length+" / 4"}</button>
 <div id="walkHint">點選關卡，或帶柴犬四處走走</div><button id="goNear" hidden></button>
 ${festive&&!progress.foundGift?'<button id="treePath">✦ 前往聖誕樹</button>':""}
 <button id="mapView" aria-label="切換全島視角">${atlas} 全島</button></div>
 </section>`;
 const canvas=$("#island"),surf=ShibaWorld.surface(canvas,908000),labels=[...document.querySelectorAll(".spot")];
 const frame=$(".archipelago"),view=$("#mapView"),keys=new Set(),pos=new THREE.Vector3();
 let width=0,height=0,state,ax=spot?.ax??0,az=spot?.az??Island.spawn,dest=null,auto=-1,elapsed=0,phase=0,raf,last=0,dir=spot?.dir??0,drag=null,near=-1,settled=0;
 let mode="start",readyAt=0;
 const halfWidths=[],treePath=$("#treePath");
 if(treePath){
  $("#walkHint").hidden=true;
  treePath.onclick=walkToTree
 }
 function walkToTree(){
  if(!state?.parcel)return;
  cancel();auto=-2;dest=pathTo(...state.parcel.approach);
  if(!reduced)setView("follow")
 }
 function discover(){
  cancel();dest=null;auto=-1;
  if(treePath)treePath.hidden=true;
  $("#walkHint").hidden=near>=0;
  chord([523,659,784,1047,1319,1568],.13);
  showBox(`${celebration()}<div class="presentArt" aria-hidden="true">
   <svg viewBox="0 0 220 165" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="110" cy="148" rx="87" ry="10" fill="#10213e"/>
    <path fill="#fff3cf" d="M40 30q0 13 10 13-10 0-10 14 0-14-10-14 10 0 10-13M177 67q0 10 9 10-9 0-9 11 0-11-9-11 9 0 9-10M172 10q-5 17 13 18a13 13 0 1 1-13-18"/>
    <path fill="#bd3753" stroke="#ffe2a1" stroke-width="2.6" d="M62 83h96v60q0 5-5 5H67q-5 0-5-5z"/>
    <path fill="#ee5d63" stroke="#ffdda0" stroke-width="2.6" d="M56 62h108v26H56z"/>
    <path fill="#ffcf77" d="M100 63h20v85h-20z"/>
    <path stroke="#ffdc82" stroke-width="8" d="M109 59C65 5 45 65 109 59C160 1 172 68 109 59Z"/>
    <path stroke="#ffe7a3" stroke-width="4" d="M106 59Q94 92 78 100M113 59q10 29 29 34"/>
    <path stroke="#ffc66f" stroke-width="3" d="M56 71h108M107 25V10M75 28l-7-9M144 25l9-8"/>
   </svg></div>
   <h2 id="modal-title">發現禮物！！</h2>
   <button type="button" class="cta" id="keepGift" data-close>收下禮物</button>`,"present",false);
  $("#keepGift").onclick=()=>{progress.foundGift=true;save()}
 }
 function projectLabels(){
  const {cam,sites,player}=state;
  const px=pos.copy(player.root.position).project(cam).x,py=pos.y;
  const pxUnit=height*cam.zoom/state.H;
  labels.forEach((b,i)=>{
   const [x,z]=sites[i];pos.set(x,.066,z+1.185).project(cam);
   const u=(pos.x+1)*.5*width,v=(1-pos.y)*.5*height,half=halfWidths[i];
   const dx=Math.abs(pos.x-px)*width*.5,dy=(py-pos.y)*height*.5;
   const outside=u<half-16||u>width-half+16||v<45||v>height-93;
   const underDog=dx<half+.57*pxUnit&&dy>-(1.59*pxUnit+40)&&dy<.82*pxUnit;
   const skip=(mode==="follow"&&outside)||underDog;
   b.classList.toggle("away",skip);
   b.tabIndex=skip?-1:0;
   const limit=Math.min(half+10,width/4);
   b.style.left=Math.max(limit,Math.min(width-limit,u))+"px";
   b.style.top=v+"px"
  })
 }
 function size(){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height||r.width===width&&r.height===height)return;
  width=r.width;height=r.height;
  const first=!state;
  if(state)state.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  surf.resize(width,height);state=Island.build(width,height,festive);
  if(returnTo>=0&&first){
   const [sx,sz]=state.sites[returnTo];ax=sx/state.X;az=sz/state.Z
  }
  if(!state.can(ax*state.X,az*state.Z)){ax=0;az=Island.spawn}
  const x=ax*state.X,z=az*state.Z;
  state.player.root.position.set(x,Island.altitude(x,z,state.Z),z);
  state.view(x,z,mode);labels.forEach((b,i)=>halfWidths[i]=b.offsetWidth/2);
  projectLabels();
  dest=auto===-2&&state.parcel?pathTo(...state.parcel.approach):auto>=0?pathTo(...state.sites[auto]):null
 }
 function pathTo(tx,tz){return Island.route(state,[ax*state.X,az*state.Z],[tx,tz])}
 function walk(i){
  if(!state)return;
  auto=i;settled=0;dest=pathTo(...state.sites[i]);tone(680,.14)
 }
 function enter(i){if(i>=0){chord([587,784,988]);play(i)}}
 function setView(next){
  mode=next;
  const full=mode==="all";
  frame.classList.toggle("following",mode==="follow");
  view.setAttribute("aria-label",full?"切換跟隨柴犬視角":"切換全島視角");
  view.innerHTML=full?focus+" 跟隨":atlas+" 全島";
  readyAt=elapsed+1.38
 }
 if(reduced)setView("all");else if(returnTo>=0)setView("follow");else if(spot)setView(spot.mode);
 view.onclick=()=>{setView(mode==="all"?"follow":"all");tone(784,.109)};
 labels.forEach((b,i)=>b.onclick=()=>walk(i));
 $("#goNear").onclick=()=>enter(near);
 $("#album").onclick=()=>all()?final():home();
 function update(time){
  if(!life.active)return;
  raf=requestAnimationFrame(update);
  if(!state||popup.open||document.hidden){last=time;return}
  const moving=keys.size||drag||dest?.length||auto>=0||elapsed<readyAt;
  if(!surf.gpu){
   if(time-last<(moving?35:116))return;
   surf.resize(width,height,moving?383000:908000)
  }
  const dt=last?Math.min(.106,(time-last)/1000):0;last=time;elapsed+=dt;
  const {X,Z,player,can,parcel}=state,down=(a,b)=>keys.has(a)||keys.has(b)?1:0;
  let u=down("ArrowRight","KeyD")-down("ArrowLeft","KeyA"),v=down("ArrowDown","KeyS")-down("ArrowUp","KeyW");
  let x=ax*X,z=az*Z,step=dt*7.3;
  if(drag?.active){u=drag.u;v=drag.v}
  if(auto===-2&&parcel)step=dt*ShibaWorld.clamp(Math.hypot(x-parcel.x,z-parcel.z)*1.19,2.7,7.3);
  if(parcel?.arrival!=null){
   // Pause on the approach so even the short walk from the ski gate is visible.
   cancel();auto=-1;dest=null;u=v=0;
   const a=Math.atan2(parcel.x-x,parcel.z-z)-dir;
   dir+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*12)
  }
  if(u||v){auto=-1;dest=null}
  const guided=!!dest?.length;
  if(guided){
   const d=dest[0];u=d[0]-x;v=d[1]-z;
   const left=Math.hypot(u,v);
   if(left<=step){dest.shift();step=left}
  }
  const mag=Math.hypot(u,v),startX=x,startZ=z;
  if(mag>.0001){
   if(mode==="start"&&!reduced)setView("follow");
   const n=Math.ceil(step/.139);
   for(let i=0;i<n;i++){
    const xx=x+step*u/(mag*n),zz=z+step*v/(mag*n);
    if(guided||can(xx,zz)){x=xx;z=zz}else if(can(xx,z))x=xx;else if(can(x,zz))z=zz
   }
   const a=Math.atan2(u,v)-dir;dir+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*14);
   ax=x/X;az=z/Z;readyAt=elapsed+1.34
  }
  const walked=Math.hypot(x-startX,z-startZ);
  phase+=walked/(player.root.scale.x*player.strideLength);
  player.root.position.set(x,Island.altitude(x,z,Z),z);player.root.rotation.y=dir;
  player.walk(phase,walked>.0001,elapsed);
  state.view(x,z,mode,reduced?1:dt);
  if(!reduced){state.animate(elapsed);state.paws(x,z,dir,elapsed,phase)}
  const seeking=treePath&&!progress.foundGift;
  const nearest=state.sites.findIndex(([sx,sz])=>Math.hypot(x-sx,z-sz)<1.604);
  if(nearest!==near){
   near=nearest;
   labels.forEach((b,i)=>b.classList.toggle("near",i===near));
   $("#goNear").hidden=near<0;$("#walkHint").hidden=near>=0||!!seeking;
   if(near>=0)$("#goNear").textContent=(got(near)?"重玩":"進入")+seasons[near].name.replace("柴柴","")
  }
  projectLabels();
  surf.render(state.scene,state.cam);
  // Only a physical approach can trigger the surprise. Returning from a
  // game, opening a menu, resizing or tapping the tree cannot trigger it.
  if(seeking){
   if(walked>.0001&&Math.hypot(x-parcel.x,z-parcel.z)<1.65){
    cancel();auto=-1;dest=null;parcel.arrival=elapsed;readyAt=elapsed+1;
    if(!reduced)setView("follow")
   }
   if(parcel.arrival!=null){
    if(reduced||elapsed-parcel.arrival>=.56){parcel.arrival=null;discover()}
    return
   }
  }
  if(!dest?.length&&auto>=0){
   if(near!==auto)auto=-1;
   else{settled+=dt;if(settled>.2)enter(auto)}
  }
 }
 function listen(target,name,fn){target.addEventListener(name,fn,{signal:life.signal})}
 const joy=$("#joy");
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  auto=-1;dest=null;
  drag={x:e.clientX,y:e.clientY,active:false};canvas.setPointerCapture(e.pointerId)
 };
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,D=Math.hypot(dx,dy);
  if(D<9){drag.u=drag.v=0;return}
  drag.active=true;drag.u=dx/D;drag.v=dy/D;joy.hidden=false;joy.style.left=drag.x+"px";joy.style.top=drag.y+"px";joy.firstElementChild.style.transform=`translate(${drag.u*28}px,${drag.v*28}px)`
 };
 function cancel(){keys.clear();drag=null;joy.hidden=true}
 canvas.onpointercancel=cancel;
 canvas.onpointerup=e=>{
  if(drag&&!drag.active&&state){
   const rect=canvas.getBoundingClientRect(),xx=2*(e.clientX-rect.left)/width-1,yy=1-2*(e.clientY-rect.top)/height;
   const ray=new THREE.Raycaster();ray.setFromCamera({x:xx,y:yy},state.cam);
   const p=new THREE.Vector3();ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p);
   if(state.parcel&&!progress.foundGift){
    const {x,z}=state.parcel;
    if(Math.hypot(p.x-x,p.z-z+.56)<1.4||Math.hypot(p.x-.453*state.X,p.z-.217*state.Z)<1.49){
     walkToTree();return
    }
   }
   dest=pathTo(p.x,p.z);auto=state.sites.findIndex(([x,z])=>Math.hypot(p.x-x,p.z-z)<1.535);settled=0
  }
  cancel()
 };
 listen(window,"keydown",e=>{
  if(popup.open)return;
  if(e.code==="KeyM"&&!e.repeat&&!e.ctrlKey&&!e.metaKey)view.click();
  if(e.code.startsWith("Arrow")||/^Key[ASWD]$/.test(e.code)){e.preventDefault();keys.add(e.code)}
  if((e.code==="Space"||e.code==="Enter")&&near>=0&&e.target.tagName!=="BUTTON"){e.preventDefault();enter(near)}
 });
 listen(window,"keyup",e=>keys.delete(e.code));listen(window,"blur",cancel);
 const obs=new ResizeObserver(size);obs.observe(canvas);size();raf=requestAnimationFrame(update);
 life.cleanup=()=>{
  cancelAnimationFrame(raf);obs.disconnect();
  if(state){islandSpot={ax,az,dir,mode};surf.dispose(state.scene)}
 }
}
