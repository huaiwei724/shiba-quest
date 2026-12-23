"use strict";
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
function spring(field,life){
 const actions=["暫停","提示","玩法","音樂"];
 field.innerHTML=`<section class="candyPlay"><div class="playSurface">
 <canvas id="sugar" aria-hidden="true"></canvas><div class="candyGrid board" role="group" aria-label="八欄十二列愛心糖果盤">${rep(Sweet.CELLS,i=>Sweet.inside(i)?`<button class="tile" data-index="${i}"></button>`:'<span aria-hidden="true"></span>')}</div>
 ${actions.map((label,i)=>`<button class="candyAction ${i===0?"freeze":""}" id="${["springPause","hintMove","springInfo","springMusic"][i]}" aria-label="${label}"></button>`).join("")}
 <button id="cashOut" hidden>✿ 領花回島</button><output class="sugarStatus"></output></div></section>`;
 const arena=$(".playSurface"),canvas=$("#sugar"),grid=$(".candyGrid"),tiles=Array.from(grid.children);
 const controls=Array.from(arena.querySelectorAll(".candyAction")),scene=document.createElement("canvas"),photo=new Image();
 const was=got(0),claim=$("#cashOut");
 const s={board:Sweet.fresh(),selected:-1,hint:null,points:0,total:0,need:5,silver:16,gold:30,timer:"3:30",targetName:"收集",target:0,amount:0,goal:22,notice:"",playing:false,sound:audible(),fever:false};
 const colors=["紅","綠","黃","藍"],names=["糖","橫向箭頭，點按清除整橫排","直向箭頭，點按清除整直排","愛心炸彈","彩球","螺旋槳，點按起飛"];
 let L,c,fx,step,frame,press,prev=0,remaining=210000,msgTime=0,silent=0,dirty=true,chain=0,queued=null,held=null;
 function repaint(){
  if(!c)return;
  c.drawImage(scene,0,0,L.w,L.h);SugarView.hud(c,L,s);SugarView.board(c,L,s,fx||held);
  dirty=false
 }
 function resize(){
  if(!life.active)return;
  const {width:w,height:h}=canvas.getBoundingClientRect();
  if(!w||!h)return;
  L=SugarView.layout(w,h);
  const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3600000/(w*h)));
  c=SugarView.fit(canvas,L,ratio);SugarView.background(SugarView.fit(scene,L,ratio),photo,L);
  Object.assign(grid.style,{left:L.left+L.gap+"px",top:L.top+L.gap+"px",width:L.cell*Sweet.N+"px",height:L.cell*Sweet.H+"px",gridTemplate:`repeat(${Sweet.H},1fr) / repeat(${Sweet.N},1fr)`});
  const size=Math.max(42,L.badge);
  L.actions.forEach(([x,y],i)=>Object.assign(controls[i].style,{left:x-size*.5+"px",top:y-size*.5+"px",width:size+"px",height:size+"px"}));
  const room=h-(L.actions[0][1]+L.badge/2);
  const [cx,cy]=L.actions[3];
  const y=L.landscape?Math.min(h-23,cy+L.badge*.5+32):room>54?h-room/2:(L.top+L.side+cy-L.badge*.5)/2;
  Object.assign(claim.style,{left:(L.landscape?cx:w/2)+"px",top:y+"px",maxWidth:(L.landscape?L.left-6:w-24)+"px"});
  repaint()
 }
 function update(){
  s.board.forEach((v,i)=>{
   if(!Sweet.inside(i)||tiles[i].dataset.item===String(v))return;
   const hue=Sweet.color(v),name=(hue>=0?colors[hue]:"")+names[Sweet.type(v)];
   tiles[i].dataset.item=v;
   tiles[i].setAttribute("aria-label",`第${Math.floor(i/Sweet.N)+1}列第${i%Sweet.N+1}格，${name}`)
  });
  grid.setAttribute("aria-busy",String(!!fx));
  controls[0].setAttribute("aria-label","暫停，剩餘 "+s.timer);
  $(".sugarStatus").textContent=`${s.timer}，${s.points} 分，完成 ${s.total} 單。${s.target===10?"發動":s.targetName}${s.target<4?colors[s.target]+"糖":s.target===30?"愛心炸彈":"橫向或直向箭頭"} ${s.amount} / ${s.goal}`;
  dirty=true
 }
 function order(){
  // Different targets per order, with two alternating special challenges.
  const n=s.total;
  s.target=n%5===2?10:n%5===4?30:((n+Math.floor(n/5))%4);
  s.targetName=s.target<4?"收集":s.target===10?"橫或直":"引爆";
  s.amount=0;s.goal=s.target<4?22+Math.min(14,n):n<10?2:3
 }
 function say(msg,time=1140){s.notice=msg;msgTime=time;dirty=true}
 function animate(effect,ms,after){
  step=after;fx={...effect,p:0,ms:reduced?Math.min(ms,95):ms};
  grid.setAttribute("aria-busy","true")
 }
 function rest(){
  if(!Sweet.valid(s.board)){s.board=Sweet.remix(s.board);say("重新洗牌！")}
  if(s.total>=s.need&&s.points>progress.best0){progress.best0=s.points;save()}
  silent=0;update();
  if(queued){
   const {i,j,values}=queued;queued=null;
   // Only execute a buffered move if it still points to exactly the same two sweets.
   if(s.board[i]===values[0]&&s.board[j]===values[1])act(i,j)
  }
 }
 function clear(result){
  chain++;
  const fever=s.fever,multiplier=Math.min(6,chain)*(fever?2:1);
  if(result.text||chain>1||result.clear.size>20)say(result.text||(chain>1?chain+" 連鎖！":"大爆發！"));
  tone(392*Math.pow(1.123,Math.min(chain,9)),.24);
  // Update the counter as each visible hit finishes. As before, an entire
  // board clear counts towards one order, even when it triggers more tools.
  function credit(w){
   if(s.target<4){for(const i of w.clear)if(Sweet.color(s.board[i])===s.target)s.amount++}
   else for(const p of w.fired.values())if(s.target===30?p===3:p===1||p===2)s.amount++;
   s.amount=Math.min(s.amount,s.goal);
   s.points+=(w.clear.size*10+w.fired.size*45+w.created.size*70+w.converted.size*25)*multiplier
  }
  function settleOrder(){
   if(s.amount<s.goal)return;
   s.total++;s.points+=fever?1000:500;order();
   if(s.total>=s.need){
    progress.stamps|=1;progress.best0=Math.max(progress.best0||0,s.points);save();
    claim.hidden=false;
    if(s.total===s.need)toast("★ 洋牡丹已收下！下一顆星 16 單")
   }
   say(s.total===s.need?"第一顆星！洋牡丹入手":"訂單完成！＋"+(fever?1000:500));
   chord([784,988,1175],.07)
  }
  const gone=new Set(),formed=new Map();
  function playWave(index){
   const wave=result.waves[index],sweep=new Map();
   const current={...wave,created:index?new Map():result.created,converted:index?new Map():result.converted};
   for(const line of wave.lines){
    const path=line.row?line.path:[...line.path].reverse();
    const dist=k=>line.row?k%Sweet.N:-Math.floor(k/Sweet.N);
    const start=dist(path[0]),length=dist(path.at(-1))-start;
    for(const k of path){
     const when=(dist(k)-start+.68)/(length+1.36);
     sweep.set(k,Math.min(sweep.get(k)??1,when))
    }
   }
   if(wave.lines.length)chord([523,784],.085);
   else if(!current.converted.size&&[...wave.fired.values()].includes(Sweet.BOMB))chord([262,196,131],.055);
   else if(wave.landings.length)tone(1047,.19);
   const ms=current.converted.size?685:wave.lines.length?770:wave.flights.length?295:
    wave.fired.size>3?700:wave.fired.size?540:wave.landings.length?293:current.created.size?315:223;
   animate({type:"clear",result:current,chain,sweep,gone,formed},ms,()=>{
    credit(current);
    if(index+1===result.waves.length){settleOrder();refill();return}
    for(const k of wave.clear)gone.add(k);
    for(const [k,v] of current.created)formed.set(k,v);
    if(!wave.flights.length){playWave(index+1);return}
    chord([523,659,880],.05);
    animate({type:"fly",flights:wave.flights,gone,formed},605,()=>playWave(index+1))
   })
  }
  function refill(){
   const {changed}=Sweet.fall(s.board,result,chain,s.fever);
   if(result.converted.size)say("點一顆愛心，連鎖引爆！",3300);
   const travel=Math.max(1,...changed.values());
   animate({type:"fall",changed,travel},Sweet.dropTime(travel)+38,()=>{
    const follow=Sweet.resolve(s.board);
    if(follow.clear.size)clear(follow);else rest()
   })
  }
  playWave(0)
 }

 function act(i,j,release=0){
  if(!life.active||popup.open||!remaining)return;
  if(fx){
   if(fx.type==="fall"&&fx.p>.57&&Sweet.adj(i,j))queued={i,j,values:[s.board[i],s.board[j]]};
   return
  }
  silent=0;s.hint=null;dirty=true;
  if(j===undefined&&Sweet.adj(s.selected,i)&&
    (!Sweet.canTap(s.board[i])||Sweet.type(s.board[s.selected])===Sweet.BALL)){j=i;i=s.selected}
  if(j!==undefined&&!Sweet.adj(i,j))return;
  const t=Sweet.type(s.board[i]);
  if(j===undefined&&!Sweet.canTap(s.board[i])){
   s.selected=s.selected===i?-1:i;
   if(t===4)say("再點相鄰糖果交換");
   return
  }
  chain=0;s.selected=-1;s.playing=true;say("");
  if(j===undefined){clear(Sweet.resolve(s.board,null,i));return}
  const pair=[i,j];Sweet.swap(s.board,i,j);
  animate({type:"swap",pair,release},Math.max(52,112*(1-release)),()=>{
   const result=Sweet.resolve(s.board,pair);
   if(result.clear.size){clear(result);return}
   Sweet.swap(s.board,i,j);tone(246,.16);animate({type:"swap",pair},110,rest)
  })
 }
 function hint(){
  if(fx||popup.open)return;
  s.selected=-1;s.hint=Sweet.move(s.board);silent=0;
  say(s.hint?.length===1?"點一下發光的道具":"交換兩顆發光的糖果",3100)
 }
 grid.onpointerdown=e=>{
  if(fx&&!(fx.type==="fall"&&fx.p>.57)||!L||e.isPrimary===false||e.button>0||press)return;
  const target=e.target.closest(".tile");if(!target)return;
  const i=+target.dataset.index;
  press={i,id:e.pointerId,x:e.clientX,y:e.clientY,buffer:!!fx,values:s.board.slice()};
  s.hint=null;silent=0;dirty=true;
  grid.setPointerCapture?.(e.pointerId)
 };
 function dragPair(e){
  const {i,x,y}=press,dx=e.clientX-x,dy=e.clientY-y,d=Math.max(Math.abs(dx),Math.abs(dy));
  if(d<Math.min(15,L.cell*.245))return null;
  const j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Sweet.N*Math.sign(dy));
  return {i,j,release:Math.min(.84,d/L.cell*.87)}
 }
 grid.onpointermove=e=>{
  if(!press||press.id!==e.pointerId||fx)return;
  const pair=dragPair(e);
  held=pair&&Sweet.adj(pair.i,pair.j)?{type:"drag",pair:[pair.i,pair.j],p:pair.release}:null;
  dirty=true
 };
 grid.onpointerup=e=>{
  if(!press||press.id!==e.pointerId)return;
  const {i,buffer,values}=press,pair=dragPair(e);
  held=null;press=null;dirty=true;
  if(buffer&&(!pair||s.board[i]!==values[i]||s.board[pair.j]!==values[pair.j]))return;
  if(!pair)act(i);else act(i,pair.j,pair.release)
 };
 grid.onpointercancel=grid.onlostpointercapture=()=>{press=held=null;dirty=true};
 grid.onclick=e=>{if(!e.detail&&e.target.matches(".tile"))act(+e.target.dataset.index)};
 function pause(){
  if(popup.open||life.done)return;
  press=held=queued=null;dirty=true;
  if(s.total>=s.need){
   progress.best0=Math.max(progress.best0||0,s.points);save();
   showBox(`<h2 id="modal-title">✿ 洋牡丹已收下</h2>
    <p>${s.timer}　${s.points.toLocaleString()} 分　完成 ${s.total} 單<br>${s.total<s.gold?"下一顆星　"+(s.total<s.silver?s.silver:s.gold)+" 單":"★★★ 三星達成！"}</p>
    <button class="cta" id="takeFlower">領花回島</button>
    <div class="back"><button class="textbutton" data-close>${s.total<s.gold?"繼續拚三星":"繼續拚高分"}</button></div>`,"pause");
   $("#takeFlower").onclick=finish;
   return
  }
  showBox(`<h2 id="modal-title">暫停</h2><p>${s.timer}　${s.points.toLocaleString()} 分　完成 ${s.total} 單</p>
   <button class="cta" data-close>繼續玩</button><div class="back"><button class="textbutton" data-go="0">重玩</button>
   <button class="textbutton" id="assist">略過本關</button><button class="textbutton" data-go="-2">回小島</button></div>`,"pause");
  $("#assist").onclick=askAssist
 }
 claim.onclick=finish;
 controls[0].onclick=pause;controls[1].onclick=hint;controls[2].onclick=help;
 controls[3].onclick=()=>music.click();
 function syncSound(){
  s.sound=audible();controls[3].setAttribute("aria-pressed",s.sound);
  controls[3].setAttribute("aria-label",s.sound?"關閉音樂":"開啟音樂");dirty=true
 }
 document.addEventListener("soundchange",syncSound,{signal:life.signal});
 syncSound();
 document.addEventListener("keydown",e=>{
  if(e.key.toLowerCase()==="p"&&!e.repeat){if(popup.open&&popup.dataset.kind==="pause")popup.close();else pause()}
 },{signal:life.signal});
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&s.playing)pause()},{signal:life.signal});
 function finish(){
  progress.best0=Math.max(progress.best0||0,s.points);save();
  const stars=s.total>=s.gold?3:s.total>=s.silver?2:s.total>=s.need?1:0;
  const recap=`${"★".repeat(stars)}${"☆".repeat(3-stars)}<br>${s.points.toLocaleString()} 分 ‧ ${s.total} 單`;
  if(stars){win(false,recap,was);return}
  showBox(`<h2 id="modal-title">時間到！</h2><p>完成 ${s.total} / ${s.need} 單</p><button class="cta" data-go="0">再玩一次</button><div class="back"><button id="lastAssist" class="textbutton">領取花材</button><button class="textbutton" data-go="-2">回小島</button></div>`,"empty",false);
  $("#lastAssist").onclick=()=>win(true)
 }
 function tick(time){
  const dt=Math.min(100,Math.max(0,time-prev));prev=time;
  if(!life.active)return;
  if(!popup.open&&!document.hidden){
   if(msgTime>0&&(msgTime-=dt)<=0)say("");
   if(s.playing){
    remaining=Math.max(0,remaining-dt);
    const sec=Math.ceil(remaining/1000),label=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
    if(label!==s.timer){s.timer=label;dirty=true}
    if(sec<=30&&!s.fever){s.fever=true;say("最後 30 秒・雙倍分數",2050);chord([880,988,1319])}
   }
   if(fx){
    const pace=1+Math.min(.12,Math.max(0,chain-2)*.03);
    fx.p=Math.min(1,fx.p+dt*pace/fx.ms);dirty=true;
    if(fx.p===1){fx=null;step()}
   }
   else if(!press&&!s.hint&&s.selected<0&&(silent+=dt)>6800)hint();
   if(dirty)repaint();
   if(remaining===0&&!fx){finish();return}
  }
  frame=requestAnimationFrame(tick)
 }
 photo.onload=resize;photo.src="assets/bakery.webp";
 const watch=new ResizeObserver(resize);watch.observe(arena);resize();update();
 life.cleanup=()=>{watch.disconnect();photo.onload=null;cancelAnimationFrame(frame)};
 frame=requestAnimationFrame(tick)
}
