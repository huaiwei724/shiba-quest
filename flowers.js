"use strict";
const Florals=(()=>{
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const g=(inside,x=0,y=0,a=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${inside}</g>`;
const path=(d,c,s="none",w=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const use=(id,x,y,a,k)=>g(`<use href="#${id}"/>`,x,y,a,k);
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
const tint=(a,f)=>mix(a,f>0?"#fffbea":"#69222e",Math.abs(f));
const sets=[
 ["春","洋牡丹",["#ee7591","#f3a550","#d23754"],["櫻花粉","蜜桃橙","莓果紅"]],
 ["夏","繡球花",["#8bacdf","#b29ad6","#e997b0"],["天青藍","霧藤紫","淡粉"]],
 ["秋","大理花",["#f38a45","#bf3250","#efae9d"],["杏橙","酒紅","粉杏"]],
 ["冬","雪松",["#387565","#527d8d","#7b9259"],["森林綠","霜藍綠","橄欖綠"]],
 ["緞帶","",["#bd304e","#c38835","#2d6e60"],["莓果紅","香檳金","冬青綠"]]
];
function petals(base,pointed){
 let s=dot(0,0,71,tint(base,-.44));
 const layers=pointed?8:9;
 for(let j=0;j<layers;j++){
  const count=pointed?19-j:10-Math.floor(j/2);
  const k=1-.107*j,angle=j*39.36;
  s+=many(count,i=>{
   const pet=tint(base,.29-.058*j+.118*Math.sin(i*7+j*33));
   const deep=tint(pet,-.29),light=tint(pet,.56);
   const d=pointed?"M0-28Q-25-55-12-71Q-4-84 1-94Q8-78 13-69Q21-50 0-28Z":"M-6-36C-26-43-49-73-28-84Q-21-88-12-86Q-7-93 6-89C34-95 47-69 27-50Q7-29-6-36Z";
   const h=pointed?"M-1-35Q-23-49 1-85Q-4-68 7-58Z":"M-35-70Q-33-49-4-41Q19-41 35-69Q22-34-14-39Z";
   const gl=pointed?"M1-92Q-6-76-11-67Q-22-40-6-36Q-22-48 1-92Z":"M-32-80Q-22-89-12-85Q-6-92 6-88C20-93 33-85 35-79C18-89 0-87-5-83Q-23-85-32-80Z";
   return g(path(d,pet,tint(pet,.26),1.3)+path(h,deep)+path(gl,light)+path(pointed?"M0-72Q-4-63 3-48":"M-17-78Q-18-69-13-59","none",tint(pet,.37),1.4),0,0,angle+360*i/count+Math.sin(i*9+31*j)*3,k*(1+.051*Math.sin(i*13+j)))
  })
 }
 s+=dot(0,0,9,tint(base,-.44));
 s+=many(18,i=>g(dot(0,-6-i%3*2,1.8,"#ffd374"),0,0,i*20));
 return s
}
function hydrangea(base){
 let s=dot(0,0,80,tint(base,-.19));
 for(let i=0;i<38;i++){
  const r=77*Math.sqrt((37-i)/37),a=i*2.39996;
  const f=tint(base,.19+.21*Math.sin(i*13.17));
  s+=g(many(4,j=>g(
   path("M0 0Q-23-6-11-17Q-6-25 0-24Q8-26 12-16Q17-5 0 0Z",tint(f,.074*j-.09),tint(f,.49),1.25)+
   path("M0 0L-6-17L0-6L2-20L3-6L9-13Z",tint(f,-.17)),0,0,j*90))+dot(0,0,4,"#ffefaa")+dot(1,-1,1.9,"#ffd578"),r*Math.sin(a),r*Math.cos(a),i*73,.91+.21*Math.sin(i*12))
 }
 return s
}
function cedar(base){
 const twig=path("M0 9Q-4-32 1-76","none",tint(base,-.4),3)+many(11,i=>[-1,1].map(j=>{
  const w=j*(13+3*Math.sin(i));
  return g(path(`M0 3Q${w} -2 ${w} -24Q${j*4} -19 0 0Z`,tint(base,.23*Math.cos(i*44+j)-.06)),0,-5.64*i,2*i)
 }).join(""));
 let s=path("M-1 117Q-10 28 0-63","none","#7b6341",6);
 for(let i=0;i<6;i++){
  for(const k of [-1,1])s+=g(twig,0,86-i*22,k*(56-i*5),1.02-i*.06)
 }
 return s+g(twig,0,-27,3,.89)
}

 function flower(i,c=sets[i][2][0]){
  if(i===3)return cedar(c);
  if(i===1)return hydrangea(c);
  return petals(c,i===2)
 }
 const reward=i=>svg(240,240,g(flower(i),120,120,i===3?16:-8));
 return {g,many,path,dot,use,mix,tint,sets,flower,reward}
})();
function final(){
 if(!all())return island();
 const life=swapPage(4),{clamp,PI}=ShibaWorld;
 const {catalog,wheel,leaves,colors,greenNames,ribbons,paper,starter,makeStem,LIMIT}=Botany;
 let model=Botany.restore(progress.bouquet),index=model.primary<0?model.stems.length-1:model.primary;
 let rot=0,el=.24,zoom=1,mode=0,tab=0,filter=-1,drag=null,frame=0,touched=false,slider=null;
 let showStart=!progress.bouquet;
 const past=[],future=[],stage=Botany.stage(),selected=()=>model.stems[index];
 const swatchNames=["玫瑰紅","煙燻粉","香檳金","孔雀綠","藍灰","紫羅蘭","杏仁白","酒紅"];
 const specialRibbon=["#207ec8","#c5d7ee"];
 const paperNames=["櫻花粉","燕麥","象牙白","鼠尾草","灰紫","玫瑰棕","杏黃","墨綠"];
 const sliders=[
  ["x","左右",-2.65,2.65],["y","高度",1,5],["z","前後",-2.4,2.4],
  ["size","大小",.47,1.6],["tilt","傾斜",0,93],["pan","朝向",-180,180]
 ];
 const iconPath={
  undo:"M8 4L3 9L8 14M3 9H14a6 6 0 010 12H9",
  redo:"M16 4L21 9L16 14M21 9H10a6 6 0 000 12H15",
  copy:"M8 8h12v13H8zM15 4V3H3v13h1",
  bin:"M3 6H21M9 3H15M6 7L7 21H17L18 7M10 10V17M14 10V17",
  rotate:"M3 8C6 2 21 4 21 12C21 17 14 20 8 18M3 4V9H8M6 13a2 2 0 100 4a2 2 0 100-4",
  mark:"M12 1V6M12 18V23M1 12H6M18 12H23M4 12a8 8 0 1016 0a8 8 0 10-16 0M12 12h.1",
  home:"M2 11L12 3L22 11M5 10V21H10V15H14V21H19V10",
  tune:"M3 6H7M11 6H21M3 17H13M17 17H21M7 6a2 2 0 104 0a2 2 0 10-4 0M13 17a2 2 0 104 0a2 2 0 10-4 0",
  petal:"M12 13C2 22 0 7 7 7C7 0 17 0 17 7C24 7 22 22 12 13ZM12 13V22M12 21Q12 16 19 17Q17 22 12 21Z",
  gift:"M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8C9-3 0 6 12 8C15-3 24 6 12 8Z"
 };
 const penIcon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPath[id]}"/></svg>`;
 const tool=(id,title,ic=id)=>`<button id="${id}" aria-label="${title}" title="${title}">${penIcon(ic)}</button>`;
 const thumb=id=>`<span aria-hidden="true" class="specimen" style="background-position:${id%6*20}% ${Math.floor(id/6)*100/3}%"></span>`;
 const tabButton=(name,id,ic)=>`<button data-tab="${id}">${penIcon(ic)}${name}</button>`;
 const colorRow=(id,label)=>`<div class="inkRow"><strong>${label}</strong><div class="chips" id="${id}"></div></div>`;
 app.innerHTML=`<section class="bouquetPage">
  <div class="studioBar">
   <button id="backFlowers" data-go="-2" aria-label="回小島">${penIcon("home")}<span>回小島</span></button>
   <h1>一束四季<small lang="en">Shiba Flower Studio</small></h1>
   <div class="studioActions">${tool("undo","復原")}${tool("redo","重做")}<button id="tie">綁緞帶</button></div>
  </div>
  <div class="florist">
   <div class="desk">
    <div class="floralWindow">
     <div class="tableLight"></div>
     <div id="baseShadow"></div>
     <canvas id="art" tabindex="0" role="img" aria-label="立體花束。拖花材移動，拖空白處旋轉。方向鍵移動選取的花材。"></canvas>
     <div id="locator" hidden aria-hidden="true"></div>
     <button id="letter" aria-label="抽出聖誕卡" hidden>
      <svg viewBox="0 0 112 82" aria-hidden="true">
       <rect x="2" y="2" width="108" height="78" rx="6" fill="#fff5d8" stroke="#d6a671" stroke-width="2"/>
       <path d="M3 77L56 34L109 77M4 4L56 49L108 4Z" stroke="#dcb282" fill="#fff8e4" stroke-width="2"/>
       <circle cx="56" cy="49" r="15" fill="#c43553" stroke="#9e2a3e" stroke-width="2"/>
       <path d="M56 57Q43 48 49 43Q53 40 56 45Q60 40 63 43Q69 48 56 57Z" fill="#ffdab1"/>
      </svg>
     </button>
     <button id="studioHelp" aria-label="插花玩法">?</button>
     <div id="zoomKeys"><button id="larger" aria-label="放大">＋</button><button id="smaller" aria-label="縮小">−</button></div>
    </div>
    <div class="viewBar">
     <button id="front">正面</button><button id="topView">俯視</button><button id="pinShortcut">花莖插點</button>
     <button id="orbit">${penIcon("rotate")}旋轉</button><button id="putStem">${penIcon("mark")}定位</button>
    </div>
    <p class="deskHint" id="deskHint" aria-live="polite"></p>
   </div>
   <div class="studioPanel">
    <section id="work">
     <div id="tabs">${tabButton("花材",0,"petal")}${tabButton("調整",1,"tune")}${tabButton("包裝",2,"gift")}</div>
     <div id="startBouquet"><button data-set="4">用四季花材開始</button><button id="presets">套用花型</button></div>
     <div class="stemSection">
      <div class="stemRow">
       <label class="currentStem"><span id="stemThumb"></span><select id="stemList" aria-label="選取花材"></select></label>
       <button id="feature">設為主花</button>${tool("copy","複製這枝花")}${tool("bin","移除這枝花")}
      </div>
      <div id="inks" class="chips" aria-label="本枝花色"></div>
     </div>
     <div class="studioScroller">
      <div id="specimens">
       <div class="flowerFilters">${["全部","主花","配花","葉材"].map((n,i)=>`<button data-group="${i-1}">${n}</button>`).join("")}<span id="stemCount"></span></div>
       <div class="flowerGrid">${[...catalog.slice(0,4),catalog[20],...catalog.slice(4,20)].filter(s=>s.id===20||s.id<18||unlocked(s.id===18?0:3)).map(s=>`<button data-add="${s.id}" aria-label="加入${s.name}">${thumb(s.id)}<span>${s.id===20?"雪之戀":s.name}</span>${s.id<4?`<i>${"春夏秋冬"[s.id]}</i>`:""}</button>`).join("")}</div>
      </div>
      <div id="tuning" hidden>
       ${sliders.map(([key,name,a,b],i)=>`<label><span>${name}</span><input type="range" data-field="${key}" min="${a}" max="${b}" step="${i>3?1:.01}"><output></output></label>`).join("")}
       <button id="straighten">調回自然角度</button>
       <div class="pinSection">
        <div><h3>花莖插點</h3><p>俯看花器，拖曳粉紅點移動枝底。花頭會留在原處。</p>
         <button id="autoPin">自動排列</button>
        </div>
        <button id="pinMap" aria-label="花莖插點，方向鍵可調整，按下回到中心"><span>後</span><span>前</span><span id="baseDots"></span><i id="pinTip"></i></button>
       </div>
      </div>
      <div id="styling" hidden>
       <h3>花器</h3>
       <div class="vessels">${["包裝紙","高腳花器","手綁花束"].map((x,i)=>`<button data-vessel="${i}">${x}</button>`).join("")}</div>
       ${colorRow("papers","包裝色")}${colorRow("ribbons","緞帶色")}
       <h3>挑戰限定 <small>點選查看取得方式</small></h3>
       <div id="bonusItems">${challenges.map((q,i)=>`<button class="${unlocked(i)?"earned":"locked"}" data-bonus="${i}">${["✿","❧","♥","✿","❧","★"][i]} ${q[2]}</button>`).join("")}</div>
       <h3 id="sampleTitle">花型範例</h3>
       <div class="arrangements">${["雪之戀","一束四季","三角玫瑰","聖誕花束"].map((n,i)=>`<button data-set="${[5,0,1,2][i]}"><span style="background-position:${i*100/3}% 50%"></span>${n}</button>`).join("")}</div>
       <button id="fourSeasons" data-set="4">用四季花材開始</button>
       <button id="clearStems" data-set="3">從空花器開始</button>
      </div>
     </div>
    </section>
    <section id="completed" hidden>
     ${greeting}
     <h2>花束完成了！</h2>
     <div class="stamps">${rep(4,i=>stamp(i))}</div>
     <button class="cta" id="open">${noteIcon}抽出聖誕卡</button>
     <div><button id="edit">再調整一下</button><button id="save">保存花束圖</button></div>
    </section>
   </div>
  </div>
 </section>`;
 const page=$(".bouquetPage"),cv=$("#art"),surface=ShibaWorld.surface(cv,830000);
 const nodes=q=>[...page.querySelectorAll(q)],listen={signal:life.signal};
 const historyButtons=()=>{
  $("#undo").disabled=!past.length;$("#redo").disabled=!future.length
 };
 function remember(){progress.bouquet=model;save();historyButtons()}
 const snapshot=()=>JSON.stringify({model,index});
 function record(before=snapshot()){
  if(before!==past.at(-1))past.push(before);
  if(past.length>48)past.shift();
  future.length=0;historyButtons()
 }
 function change(action,refit=false){
  showStart=false;record();action();touched=true;
  if(refit)stage.fit(model);
  sync();remember()
 }
 function travel(from,to){
  if(model.bound||!from.length)return;
  to.push(snapshot());
  ({model,index}=JSON.parse(from.pop()));
  stage.fit(model);touched=true;
  if(!selected())tab=0;
  sync();remember()
 }
 function paint(){
  frame=0;
  if(!life.active)return;
  const {width:w,height:h}=cv.getBoundingClientRect();
  if(!(w&&h))return;
  stage.sync(model);stage.view(w,h,rot,el,zoom);
  surface.resize(w,h,drag&&!surface.gpu?340000:830000);surface.render(stage.scene,stage.cam);
  const s=selected(),ring=$("#locator"),base=$("#baseShadow");
  const y=stage.project({id:0,x:0,y:-1.31,z:0,size:0}).y;
  const scale=h/(2*stage.cam.top);
  base.style.cssText=`top:${y}px;width:${3.61*scale}px;height:${(.43+1.6*Math.sin(el))*scale}px;opacity:${1-.64*Math.sin(el)}`;
  ring.hidden=!s||model.bound||!touched||tab===2||mode===1;
  if(!ring.hidden){
   const p=stage.project(s),d=Math.max(35,2.33*p.r*(index===model.primary?1.18:1));
   ring.style.cssText=`left:${p.x}px;top:${p.y}px;width:${d}px;height:${d}px`
  }
  const tie=stage.project({id:0,x:.52,y:model.vessel===1?-.33:.01,z:1,size:0});
  $("#letter").style.cssText=`left:${tie.x}px;top:${tie.y}px;width:${clamp(scale*1.25,58,119)}px`;
  $("#letter").hidden=!model.bound||Math.cos(rot)<.3||el>1.1;
  $("#larger").disabled=zoom>=1.7;$("#smaller").disabled=zoom<=.7
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
 function viewMode(n=0){
  mode=n;$("#putStem").setAttribute("aria-pressed",mode===2);
  $("#orbit").setAttribute("aria-pressed",mode===1);
  cv.style.cursor=mode===2?"crosshair":mode===1||model.bound?"grab":"move";
  $("#deskHint").textContent=model.bound?"拖曳轉動花束，點信封抽卡":mode===2?"點選畫面，把這枝花移到想要的位置":mode===1?"左右轉動，上下改變視角":!model.stems.length?"從花材選一枝，開始插花":"拖曳花材移動，拖曳空白處旋轉";
  redraw()
 }
 function swatches(id,key,palette,names){
  const row=$("#"+id),value=key==="color"?selected()?.color:model[key];
  row.innerHTML=palette.map((hex,i)=>`<button aria-label="${names[i]}" title="${names[i]}" data-ink="${key}" data-color="${i}" aria-pressed="${hex===value}" style="--pigment:${hex}"></button>`).join("")+
   `<label class="pickInk" title="自訂顏色"><input type="color" value="${value||palette[0]}" data-custom="${key}" aria-label="自訂${key==="color"?"花材":key==="ribbon"?"緞帶":"花器"}顏色"></label>`
 }
 const pinMap=$("#pinMap");
 function displayPin(){
  if(tab!==1||!selected())return;
  const pos=Botany.anchor(selected(),model.vessel);
  $("#pinTip").style.cssText=`left:${50+42*pos.x}%;top:${50+42*pos.z}%`;
  $("#autoPin").disabled=!selected().pin;
  $("#autoPin").textContent=selected().pin?"恢復自動":"自動排列中"
 }
 function showPins(){
  if(tab!==1||!selected())return;
  $("#baseDots").innerHTML=model.stems.map((s,i)=>{
   if(i===index)return "";
   const pos=Botany.anchor(s,model.vessel);
   return `<i style="left:${50+42*pos.x}%;top:${50+42*pos.z}%"></i>`
  }).join("")
 }
 let pinDrag=null;
 function placeBase(e){
  if(e.pointerId!==pinDrag||!selected())return;
  const {left,top,width,height}=pinMap.getBoundingClientRect();
  selected().pin=Botany.pin(((e.clientX-left)/width-.5)/.42,((e.clientY-top)/height-.5)/.42);
  displayPin();redraw()
 }
 pinMap.onpointerdown=e=>{
  if(e.isPrimary===false||e.button!==0||pinDrag!==null||!selected())return;
  record();pinDrag=e.pointerId;pinMap.setPointerCapture?.(pinDrag);placeBase(e)
 };
 pinMap.onpointermove=placeBase;
 pinMap.onpointerup=pinMap.onpointercancel=pinMap.onlostpointercapture=e=>{
  if(e.pointerId===pinDrag){pinDrag=null;remember()}
 };
 pinMap.onkeydown=e=>{
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir)return;
  e.preventDefault();
  const p=Botany.anchor(selected(),model.vessel);
  change(()=>selected().pin=Botany.pin(p.x+dir[0]*.09,p.z+dir[1]*.09))
 };
 pinMap.onclick=e=>{if(e.detail===0&&selected())change(()=>selected().pin={x:0,z:0})};
 $("#autoPin").onclick=()=>change(()=>delete selected().pin);
 function tune(){
  displayPin();
  const s=selected();if(!s)return;
  nodes("#tuning input").forEach((input,i)=>{
   const v=s[input.dataset.field];
   const val=i>3?Math.round(v*180/PI):v.toFixed(2);
   input.value=val;input.nextElementSibling.textContent=i>3?val+"°":i===3?Math.round(v*100)+"%":val
  })
 }
 function filters(){
  nodes("[data-group]").forEach(b=>b.setAttribute("aria-pressed",filter===+b.dataset.group));
  nodes("[data-add]").forEach(b=>{
   b.hidden=filter!==-1&&catalog[+b.dataset.add].group!==filter;
   b.disabled=model.stems.length>=LIMIT
  })
 }
 function sync(){
  const s=selected(),n=model.stems.length,leaf=catalog[s?.id]?.group===2;
  page.classList.toggle("bound",model.bound);
  $("#startBouquet").hidden=!showStart||tab!==0;
  $("#pinShortcut").hidden=model.bound;$("#pinShortcut").disabled=!s;
  nodes("[data-bonus]").forEach(b=>{
   const id=+b.dataset.bonus;
   if(id%3!==0)b.setAttribute("aria-pressed",id%3===1?model.ribbon===specialRibbon[id>2?1:0]:model.tag===(id===2?"heart":"star"))
  });
  $("#work").hidden=model.bound;$("#completed").hidden=!model.bound;
  $(".studioActions").hidden=model.bound;$("#putStem").hidden=model.bound;
  $("#tie").disabled=!n;$("#putStem").disabled=!s;$("#copy").disabled=n>=LIMIT;
  $(".stemSection").hidden=!s||tab===2;
  $("#stemList").innerHTML=model.stems.map((o,i)=>`<option value="${i}">${i+1} · ${catalog[o.id].name}${model.primary===i?" ✿":""}</option>`).join("");
  $("#stemList").value=index;$("#stemThumb").innerHTML=s?thumb(s.id):"";
  $("#feature").textContent=model.primary===index?"主花 ✓":"設為主花";
  $("#feature").setAttribute("aria-pressed",model.primary===index);
  $("#stemCount").textContent=n+" / "+LIMIT+" 枝";
  if(s)swatches("inks","color",leaf?leaves:wheel,leaf?greenNames:colors);
  swatches("ribbons","ribbon",ribbons,swatchNames);swatches("papers","paper",paper,paperNames);
  $("#papers").parentElement.hidden=model.vessel===2;
  $("#papers").previousElementSibling.textContent=model.vessel===1?"花器色":"包裝色";
  nodes("[data-vessel]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.vessel===model.vessel));
  nodes("[data-tab]").forEach(b=>{
   b.setAttribute("aria-pressed",+b.dataset.tab===tab);b.disabled=b.dataset.tab==="1"&&!s
  });
  ["specimens","tuning","styling"].forEach((name,i)=>$("#"+name).hidden=i!==tab);
  filters();historyButtons();showPins();tune();viewMode()
 }
 function setTab(next){
  tab=next;if(next===1)touched=true;
  sync();$(".studioScroller").scrollTop=0
 }
 function choose(i){
  if(!model.stems[i])return;
  index=i;touched=true;
  if(tab===2)setTab(1);else sync()
 }
 function add(id,source){
  if(model.stems.length>=LIMIT){toast("花束已經有 40 枝了");return}
  const seed=Math.max(0,...model.stems.map(s=>s.seed))+1;
  // Try candidate points on the near hemisphere. Prefer an open spot with
  // little overlap in this particular projection, even from overhead.
  let place=[0,3,.34],best=-Infinity;
  if(model.stems.length){
   const proj=model.stems.map(s=>stage.project(s));
   for(let j=0;j<74;j++){
    const a=(j*2.4+seed*.72)%6.28;
    const r=.53+(j%7)*.26,x=r*Math.cos(a),y=2.91+.73*r*Math.sin(a);
    const z=1.64-.19*r*r+.08*Math.sin(j*8);
    const xyz=el>1.14?[x,3.86-.32*r,Math.sin(a)*r]:[x*Math.cos(rot)+z*Math.sin(rot),y,z*Math.cos(rot)-x*Math.sin(rot)];
    const p=stage.project(makeStem(id,...xyz,seed));
    const gap=Math.min(...proj.map(o=>Math.hypot(p.x-o.x,p.y-o.y)/(o.r+p.r)));
    const score=Math.min(1.31,gap)-.098*r;
    if(score>best){best=score;place=xyz}
   }
  }
  change(()=>{
   const s=makeStem(id,...place,seed,source?.color,source?.size,source?.tilt,source?.pan);
   if(!source)s.pan=Math.atan2(s.x,s.z+.64);
   index=model.stems.push(s)-1;
   if(index===0)model.primary=0
  },true);
  chord([659,988],.067)
 }
 function remove(){
  if(!selected())return;
  change(()=>{
   model.stems.splice(index,1);
   if(model.primary===index)model.primary=-1;else if(model.primary>index)model.primary--;
   index=Math.min(index,model.stems.length-1);if(index<0)tab=0
  },true)
 }
 function view(a,b,z=1){
  rot=a;el=b;zoom=z;viewMode()
 }
 function scale(dz){zoom=clamp(Math.round((zoom+dz)*100)/100,.7,1.7);redraw()}
 function reveal(target){
  const panel=$(".studioScroller");
  const y=$(target).getBoundingClientRect().top-panel.getBoundingClientRect().top;
  panel.scrollTop+=y-5
 }
 $("#pinShortcut").onclick=()=>{setTab(1);reveal(".pinSection")};
 $("#presets").onclick=()=>{setTab(2);reveal("#sampleTitle")};
 $("#front").onclick=()=>view(0,.21);$("#topView").onclick=()=>view(0,1.545);
 $("#larger").onclick=()=>scale(.15);$("#smaller").onclick=()=>scale(-.15);
 $("#orbit").onclick=()=>viewMode(mode===1?0:1);
 $("#putStem").onclick=()=>{touched=true;viewMode(mode===2?0:2)};
 $("#undo").onclick=()=>travel(past,future);$("#redo").onclick=()=>travel(future,past);
 $("#stemList").onchange=e=>choose(+e.target.value);
 $("#bin").onclick=remove;$("#copy").onclick=()=>add(selected().id,selected());
 $("#feature").onclick=()=>change(()=>model.primary=model.primary===index?-1:index,true);
 $("#straighten").onclick=()=>change(()=>{
  const s=selected(),a=makeStem(s.id,s.x,s.y,s.z,s.seed);
  s.tilt=a.tilt;s.pan=a.pan;s.size=1
 },true);
 function ink(key,hex){
  const target=key==="color"?selected():model;
  if(target&&target[key]!==hex)change(()=>target[key]=hex)
 }
 page.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||b.disabled||model.bound)return;
  const d=b.dataset;
  if(d.tab!=null)setTab(+d.tab);
  if(d.group!=null){filter=+d.group;filters();$(".studioScroller").scrollTop=0}
  if(d.add!=null)add(+d.add);
  if(d.bonus!=null){
   const id=+d.bonus,[zone,task,label]=challenges[id];
   if(!unlocked(id)){toast(zone+"・"+task);return}
   if(id%3===0){
    if(model.stems.length<LIMIT){add(id===0?18:19);setTab(0);toast("已加入"+label)}
    else toast("花束已經有 40 枝了")
   }else if(id%3===1)ink("ribbon",specialRibbon[id>2?1:0]);
   else{
    const tag=id===2?"heart":"star";
    change(()=>model.tag=model.tag===tag?"":tag)
   }
  }
  if(d.vessel!=null)change(()=>model.vessel=+d.vessel);
  if(d.ink){
   const palette=d.ink==="ribbon"?ribbons:d.ink==="paper"?paper:catalog[selected().id].group===2?leaves:wheel;
   ink(d.ink,palette[+d.color])
  }
  if(d.set!=null){
   change(()=>{
    const type=+d.set,vessel=model.vessel;model=starter(type);
    if(type===3)model.vessel=vessel;
    if(type>=3){tab=0;filter=-1}
    index=model.primary;view(0,.24)
   },true);
   touched=false;$(".studioScroller").scrollTop=0;toast("已更換花型，按復原可回到上一束")
  }
 },listen);
 page.addEventListener("input",e=>{
  const {field,custom}=e.target.dataset;
  if(!field&&!custom)return;
  if(slider!==e.target){record();slider=e.target}
  const s=selected(),v=e.target.value;
  if(custom){
   const target=custom==="color"?s:model;target[custom]=v;
   e.target.closest(".chips").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",false))
  }else{
   s[field]=field==="tilt"||field==="pan"?+v*PI/180:+v;tune()
  }
  touched=true;redraw();remember()
 },listen);
 page.addEventListener("change",e=>{
  if(slider===e.target){slider=null;stage.fit(model);redraw()}
 },listen);
 function position(e){
  const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height}
 }
 function move(s,dx,dy){Object.assign(selected(),stage.movePoint(s,dx,dy));tune();redraw()}
 cv.onpointerdown=e=>{
  if(drag||e.button!==0||e.isPrimary===false)return;
  const p=position(e);
  // Flush an edit made earlier in this frame before ray-casting.
  stage.sync(model);stage.view(p.w,p.h,rot,el,zoom);
  if(mode===2&&selected()&&!model.bound){
   const q=stage.project(selected());record();move(selected(),p.x-q.x,p.y-q.y);
   touched=true;viewMode();remember();return
  }
  const hit=mode||model.bound?-1:stage.pick(p.x,p.y);
  if(hit>=0)choose(hit);
  drag={id:e.pointerId,p,rot,el,flower:hit>=0?{...selected()}:null,started:false};
  cv.setPointerCapture?.(e.pointerId)
 };
 cv.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const p=position(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;
  if(!drag.started){
   if(Math.hypot(dx,dy)<3)return;
   drag.started=true;if(drag.flower)record()
  }
  if(drag.flower)move(drag.flower,dx,dy);
  else{
   rot=drag.rot-5.57*dx/p.w;el=clamp(drag.el+3*dy/p.h,-.19,1.555);
   cv.style.cursor="grabbing";redraw()
  }
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.flower&&drag.started)remember();
  drag=null;viewMode(mode)
 };
 cv.addEventListener("wheel",e=>{e.preventDefault();scale(e.deltaY>0?-.1:.1)},{passive:false,signal:life.signal});
 document.addEventListener("keydown",e=>{
  if(popup.open||model.bound||drag||e.target.matches?.("input,select"))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){
   e.preventDefault();(e.shiftKey?$("#redo"):$("#undo")).click();return
  }
  if(e.key==="Escape"){viewMode();return}
  if(e.target!==cv)return;
  if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();remove();return}
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!delta)return;
  e.preventDefault();
  if(mode===1||!selected()){
   rot+=delta[0]*.16;el=clamp(el-.12*delta[1],-.19,1.555);redraw()
  }else{
   const step=e.shiftKey?16:4;change(()=>move(selected(),step*delta[0],step*delta[1]))
  }
 },listen);
 $("#studioHelp").onclick=()=>showBox(`<h2 id="modal-title">一束四季</h2>
 <div class="desc"><p>點一種花材加入花束，拖曳花朵就能移動。也可以選「定位」，再點想插的位置。</p>
 <p>拖曳空白處轉動花束。用正面調高低，用俯視排前後。花朵擋住視線時，按「旋轉」就能在任何位置轉動。</p>
 <p>點花名清單找出被遮住的枝條。選色後，到「調整」改變花朵大小、傾斜和朝向。也能在俯視小圖指定花莖的插點。</p>
 <p>「包裝」裡可以選「雪之戀」搭配玫瑰和繡球花，或從四季帶回的四枝花材開始。完成海灘賽和滑雪的分區挑戰，就能拿到限定花材、緞帶和吊牌。綁好緞帶後，點信封抽出聖誕卡。作品會留在這台裝置。</p></div><button class="cta" data-close>知道了</button>`,"help");
 function bind(bound){
  model.bound=bound;tab=0;touched=false;
  stage.fit(model);view(0,.235);sync();remember()
 }
 $("#tie").onclick=()=>{
  if(!model.stems.length)return;
  bind(true);chord([587,784,988,1175]);
  if(!reduced)$("#letter").animate?.([{opacity:0,transform:"translate(-70%,0) rotate(-23deg) scale(.45)"},{opacity:1,transform:"translate(-50%,-59%) rotate(8deg) scale(1.09)"},{transform:"translate(-50%,-50%) rotate(9deg)"}],{duration:590})
 };
 $("#edit").onclick=()=>bind(false);
 function photo(card=false){
  const out=document.createElement("canvas"),w=out.width=card?1035:1350,h=out.height=card?1150:1500;
  try{
   stage.sync(model);stage.view(w,h,rot,el,.93);
   surface.resize(w,h,w*h);surface.render(stage.scene,stage.cam);
   renderStill(out.getContext("2d"),stage,cv,w,h);
   return out
  }finally{redraw()}
 }
 function download(out,name){
  const a=document.createElement("a");a.download=name+".png";
  a.href=out.toDataURL("image/png");document.body.append(a);a.click();a.remove()
 }
 $("#open").onclick=$("#letter").onclick=()=>{
  if(!model.bound||!life.active||popup.open)return;
  chord([523,659,784,1047],.19);
  const images=nodes("#completed .printed img");
  showBox(`${celebration()}<h2 id="modal-title" class="visuallyHidden">聖誕快樂</h2>
   <canvas id="myCard" width="1200" height="1800" aria-label="我的花束與四季郵票聖誕卡" role="img"></canvas>
   <div class="cardTools"><button class="cta" id="saveCard" disabled>保存聖誕卡</button>
   <div class="back"><button class="textbutton" data-close>回到花束</button><button class="textbutton" data-go="-2">回小島</button></div></div>`,"card",false);
  const card=$("#myCard"),button=$("#saveCard");
  function compose(){
   if(!life.active||!popup.open||$("#myCard")!==card)return;
   try{
    renderGreeting(card,photo(true),images);
    button.disabled=false;
    button.onclick=()=>{
     try{download(card,"柴柴尋寶・聖誕快樂")}
     catch{button.textContent="請截圖保存"}
    }
   }catch{
    card.hidden=true;button.hidden=true;
    $("#modal-title").classList.remove("visuallyHidden");
    $("#modal-title").insertAdjacentHTML("afterend",`<div class="stamps">${rep(4,i=>stamp(i))}</div>`)
   }
  }
  const waitFor=images.filter(im=>!im.complete&&im.decode).map(im=>im.decode());
  if(document.fonts?.status==="loading")waitFor.push(document.fonts.ready);
  if(waitFor.length)Promise.allSettled(waitFor).then(compose);else compose()
 };
 $("#save").onclick=()=>{
  try{download(photo(),"一束四季")}
  catch{toast("這台裝置暫時無法存圖，可以先截圖保存。")}
 };
 const ro=new ResizeObserver(redraw);ro.observe(cv);
 window.addEventListener("resize",redraw,listen);
 life.cleanup=()=>{cancelAnimationFrame(frame);ro.disconnect();surface.dispose(stage.scene)};
 stage.fit(model);sync();remember()
}

// Compose a clean print from the same camera, without editing markers or UI.
function renderStill(c,stage,cv,w,h){
 const bg=c.createRadialGradient(w*.43,h*.33,0,w*.46,h*.46,w*.78);
 bg.addColorStop(0,"#fffdf4");bg.addColorStop(.62,"#fff2e7");bg.addColorStop(1,"#efc5c1");
 c.fillStyle=bg;c.fillRect(0,0,w,h);
 c.save();
 const base=stage.project({id:0,x:0,y:-1.3,z:0,size:0});
 c.translate(w*.5,base.y);c.scale(1,.24);
 const shadow=c.createRadialGradient(0,0,0,0,0,w*.27);
 shadow.addColorStop(0,"#7b3c3f63");shadow.addColorStop(.5,"#ac625a2e");shadow.addColorStop(1,"#9f544e00");
 c.fillStyle=shadow;c.fillRect(-w*.28,-w*.28,w*.56,w*.56);
 c.restore();c.drawImage(cv,0,0,w,h);
 c.strokeStyle="#ca965968";c.lineWidth=w*.0013;c.strokeRect(.04*w,.04*w,.92*w,h-.08*w)
}

function renderGreeting(canvas,bouquet,images){
 const c=canvas.getContext("2d");
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 function frame(x,y,w,h,wid,col){c.strokeStyle=col;c.lineWidth=wid;c.strokeRect(x,y,w,h)}
 function title(t,y,font,col,x=600){
  c.font=font;c.fillStyle=col;c.textAlign="center";c.textBaseline="middle";c.fillText(t,x,y)
 }
 const wine="#94233c",pine="#245e50",paper="#fff8e8",gold="#cc984d";
 box(0,0,1200,1800,wine);box(24,24,1152,1752,paper);frame(43,43,1114,1714,3,gold);
 for(const side of [-1,1]){
  c.save();c.translate(600+side*477,138);c.scale(side,1);
  for(let k=0;k<5;k++){
   c.save();c.rotate(-.9+k*.63);c.fillStyle=k%2?pine:"#528369";c.beginPath();
   c.moveTo(0,0);c.quadraticCurveTo(33,-23,67,0);c.quadraticCurveTo(35,24,0,0);c.fill();c.restore()
  }
  for(const [x,y] of [[-9,4],[10,9],[3,-10]]){dot(x,y,11,wine);dot(x-3,y-4,3,"#f59c81")}
  c.restore()
 }
 title("Merry Christmas",135,"99px Pen, cursive",wine);
 box(82,223,1036,1150,"#f2ddc5");c.drawImage(bouquet,82,223,1036,1150);
 frame(81,222,1038,1152,2,gold);
 box(273,1306,654,100,paper);frame(273,1306,654,100,3,gold);
 title("聖誕快樂",1358,"bold 63px Kai, serif",wine,611);
 images.forEach((img,i)=>{
  c.save();c.translate(230+i*247,1577);c.rotate([-.078,.047,-.048,.078][i]);
  box(-102,-123,204,246,"#dec6a6");box(-102,-128,204,246,"#fffdf6");
  for(let j=-88;j<100;j+=16)for(const y of [-128,118])dot(j,y,4,paper);
  for(let j=-115;j<116;j+=16)for(const x of [-102,102])dot(x,j,4,paper);
  box(-90,-115,180,221,seasons[i].tint);
  if(img.naturalWidth)c.drawImage(img,0,0,img.naturalWidth,img.naturalWidth, -90,-115,180,180);
  else title(seasons[i].label,-27,"36px Pen, cursive",wine,0);
  frame(-90,-115,180,221,2,"#ad8c6e");title(seasons[i].cn,85,"bold 34px Kai, serif","#652f2b",0);
  c.restore()
 })
}
