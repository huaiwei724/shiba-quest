"use strict";
const $=(s,parent=document)=>parent.querySelector(s);
const app=$("#app"), popup=$("#popup"), music=$("#music"), reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const seasons=[
 {id:"spring",cn:"春",name:"櫻花糖果店",label:"Spring",crop:67,tint:"#ffdadf",hint:"四連變箭頭，方形變螺旋槳。點一下就能發動！",detail:"愛心棋盤有 8 欄、12 列，第一步才開始計時。3 分半內完成 5、16、30 單可各得一星。第 5 單會自動收下洋牡丹，隨時能領花回島或繼續拚星。收集指定顏色，或引爆訂單中的特殊糖。最後 30 秒分數加倍！</p><p>滑動或點兩顆相鄰的糖果交換。同色四顆排成橫線或直線會變成箭頭，柴犬會沿箭頭方向清掉整排。四顆同色排成 2×2 方形會變成螺旋槳，起飛和降落時都會清除中心及上、下、左、右四格。</p><p>箭頭和螺旋槳都沒有顏色，點一下就能發動，也能被其他道具引爆。T、L 形做愛心炸彈，五連做彩球。愛心炸彈也能直接點。</p><p>把彩球滑向愛心炸彈，隨機四分之一的糖果（18 顆）會變成愛心炸彈。也可以先點彩球再點炸彈。彩球加普通糖清同色，加箭頭會將數量最多的一色變成箭頭連鎖發動，雙彩球清全盤。",play:spring},
 {id:"summer",cn:"夏",name:"柴柴海灘賽",label:"Summer",crop:72,tint:"#cfefea",hint:"穿過椰林海灘、螢光森林和夏祭碼頭，跑完兩圈。",detail:"左右拖曳可以自由轉向，放手後會沿著目前的位置跑。往上滑跳過螃蟹，被夾到再跳一次就能甩開。撿滿三顆愛心可衝刺並補一顆球，撞螃蟹會中斷累積。丟網球誘惑對手，經過球或跑完一圈都能補給。電腦用左右鍵或 A、D 轉向，上鍵或 W 跳躍，空白鍵丟球，P 暫停。跑完兩圈即可取得繡球花。",play:race},
 {id:"autumn",cn:"秋",name:"楓葉高爾夫",label:"Autumn",crop:49,tint:"#ffdda7",hint:"往上滑揮桿，帶柴犬打完三洞。",detail:"在球場上按住往上滑，放開就揮桿。滑得越長，球打得越遠。往左上或右上滑可調整方向，滑回起點就能取消。點桿名可為這一桿換桿，下一桿會再依距離和地面自動選桿。−、＋可向左、右微調半度，再往上滑揮桿。</p><p>白點是飛行路線，黃圈是第一落點，藍線是滾動路徑，粉紅圈是停球點。左側小圖放大落地後的路線，箭頭表示側坡往哪邊傾斜。進沙坑會減速，落水或出界加罰一桿，回到原位重打。完成三洞就能取得大理花。電腦也能用方向鍵調整角度與力道，空白鍵揮桿，P 暫停。",play:golf},
 {id:"winter",cn:"冬",name:"柴柴單板滑雪",label:"Winter",crop:56,tint:"#cbe5fc",hint:"踏上單板，滑過粉紅跳台收集空中禮物。",detail:`柴犬會自己往山下滑。左右拖曳自由轉向，放手後就沿著選好的位置滑。跟著粉紅禮物繞過松樹、雪人和石頭。遇到紅白橫桿就往上滑跳過。對準粉紅跳台會自動起飛，沿著弧線接三份金色禮物，也可以穿過另一側的藍圈，拿到能擋一次碰撞的護盾。撞到障礙會短暫減速並中斷連收。連收 8 / 16 份後分數變 2 / 3 倍。粉色禮物 100 分，空中金禮物 300 分。滑到終點就能取得雪松，收集 ${Ski.silver} 份禮物有兩星，${Ski.gold} 份有三星。也能點下方箭頭，或用電腦方向鍵控制，按 P 暫停。`,play:ski}
];
// Review links have their own storage. The ordinary gift URL still starts
// on the island and only unlocks the workshop after collecting four stamps.
const previewMode=new URLSearchParams(location.search).get("preview");
const trial=previewMode==="studio"||previewMode==="album";
const dataKey=trial?"shiba-floral-demo-v3":"shiba-post-v1";
let progress={stamps:0,prizes:0,sound:true},current=-1,returnGate=-1,islandSpot=null,flow=null,toastTimer;
try{const saved=JSON.parse(localStorage.getItem(dataKey));if(saved){
 progress.stamps=saved.stamps&15;progress.foundGift=progress.stamps===15&&saved.foundGift===true;progress.prizes=saved.prizes&63;if(saved.bouquet&&progress.stamps===15)progress.bouquet=saved.bouquet;progress.sound=saved.sound!==false;
 for(const key of ["best0","fastest","beachBest","snowPoints","golfBest","best3","skiBest"])if(Number.isFinite(saved[key])&&saved[key]>0)progress[key]=saved[key]
}}catch{}
function save(){try{localStorage.setItem(dataKey,JSON.stringify(progress))}catch{}}
const got=i=>!!(progress.stamps&(1<<i)), all=()=>progress.stamps===15, next=()=>seasons.findIndex((_,i)=>!got(i));
const challenges=[
 ["椰林海灘","收集 5 顆愛心","八重櫻"],
 ["螢光森林","丟球引開對手","海藍緞帶"],
 ["夏祭碼頭","跳過一隻螃蟹","愛心吊牌"],
 [Ski.names[0],"連收 8 份禮物","聖誕紅"],
 [Ski.names[1],"一次飛躍收 3 份金禮物","霜銀緞帶"],
 [Ski.names[2],"跳過 2 道橫桿","星星吊牌"]
];
const unlocked=id=>!!(progress.prizes&(1<<id));
function awardPrize(id){
 if(unlocked(id))return false;
 progress.prizes|=1<<id;save();chord([784,988,1175,1568],.08);return true
}
const missionText=(id,counter="")=>unlocked(id)?"✓ "+challenges[id][2]:"挑戰・"+challenges[id][1]+counter;
function toast(text){const t=$("#toast");clearTimeout(toastTimer);t.textContent=text;t.classList.toggle("on",!!text);toastTimer=setTimeout(()=>t.classList.remove("on"),2400)}
function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
function group(){let cancelled=false;const handles=new Set(),abort=new AbortController();return{
 wait(fn,time){const n=setTimeout(()=>{handles.delete(n);if(!cancelled)fn()},time);handles.add(n);return n},
 get active(){return !cancelled},get signal(){return abort.signal},cleanup:null,
 close(){if(cancelled)return;cancelled=true;handles.forEach(clearTimeout);abort.abort();this.cleanup?.()}
}}
const shownRotationTips=new Set();
function suggestLandscape(n,life){
 const cue=$("#rotateTip");
 cue.hidden=true;
 if(![-2,1,2,3].includes(n)||shownRotationTips.has(n))return;
 if(!matchMedia("(orientation: portrait) and (pointer: coarse)").matches)return;
 shownRotationTips.add(n);
 cue.hidden=false;
 const dismiss=()=>{cue.hidden=true};
 life.wait(dismiss,2900);
 document.addEventListener("pointerdown",dismiss,{once:true,signal:life.signal});
 window.addEventListener("resize",()=>{if(innerWidth>innerHeight)dismiss()},{signal:life.signal})
}
function swapPage(n){
 flow?.close();flow=group();current=n;
 if(popup.open)popup.close();
 toast("");window.scrollTo(0,0);
 document.body.dataset.scene=seasons[n]?.id||(n===-1?"home":n===-2?"island":"letter");
 weather(n);suggestLandscape(n,flow);return flow
}
const sprig=svg(68,25,`<g fill="currentColor" stroke="currentColor" stroke-linecap="round"><path d="M4 11Q40 3 66 18" stroke-width="1.6" fill="none"/><path d="M28 7Q18-2 12 4Q17 9 28 7M39 9Q22 10 21 18Q32 18 39 9M52 12Q46 3 36 3Q40 9 52 12M58 15Q45 12 41 19Q51 22 58 15"/>${dot(5,13,3,"#d74c6c")}</g>`);
const greeting=`<div class="holiday">${sprig}<span lang="en">Merry Christmas</span>${sprig}</div>`;
const noteIcon=svg(30,24,`<g stroke="#ffe9d7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><rect x="1" y="3" width="28" height="19" rx="2"/><path d="M2 5L15 14 28 5"/></g>${g(15,14,.35,heart.replace("#cc3936","#fff4d6"))}`);
const flowerName=i=>Florals.sets[i][1];
function stamp(i,choice=false){
 const o=seasons[i],tag=choice?"button":"span";
 return `<${tag} class="${choice?"stampButton":"stampWrap"}" style="--turn:${[-9,4,-4,8][i]}deg;--tint:${o.tint}" ${choice?`data-go="${i}" aria-label="${o.cn}天，${o.name}，${flowerName(i)}，${got(i)?"已收集":"未收集"}"`:""}>
 <span class="markPaper"><span class="printed"><img src="assets/${o.id}.webp" alt=""><b>${o.cn}</b></span></span>${choice&&got(i)?'<span class="done">✓</span>':""}</${tag}>`
}
function weather(n){
 const w=$("#weather");w.innerHTML="";
 if(reduced||n!==-1)return;
 w.innerHTML=rep(n>=0&&n!==4?14:32,i=>{const pet=i%5===0||n===0,r=pet?8+i%6:i%4+2;
 return `<i class="${pet?"petal":""}" style="width:${r}px;height:${r*(pet?1.7:1)}px;left:${(i*29.3)%100}%;--d:${8+i%11}s;--dt:-${i*1.7}s"></i>`})
}
function home(){
 swapPage(-1);
 app.innerHTML=`<section class="home">
 <div class="coverArt" role="img" aria-label="下雪的聖誕郵局前，紅圍巾柴柴捧著一封蓋了櫻花印章的信"></div>
 <div class="homePanel">${greeting}
 <h1>柴柴<em>尋寶${svg(170,16,'<path d="M3 12Q75-1 166 6Q88 4 61 14" stroke="#e9878b" stroke-width="2.5" fill="#ec9698" stroke-linecap="round"/>')}</em><span class="titleFlower">${icon(0)}</span></h1>
 <p class="lead">${all()?"四季花材收集完成！":progress.stamps?"還差 "+seasons.filter((_,i)=>!got(i)).length+" 種花材就能搭配花束。":"集齊四種花材，綁好花束，抽出聖誕卡。"}</p>
 <button class="cta" data-go="${all()?4:-2}">${noteIcon}${all()?"搭配花束":"前往四季島"}</button>
 <nav class="stamps" aria-label="花材圖鑑，任選一站">${rep(4,i=>`<div class="albumItem">${stamp(i,true)}<small>${flowerName(i)}</small>${got(i)?`<button type="button" class="albumPlay" data-memory="${i}" aria-label="重播${Memories.titles[i]}">▶ 回憶</button>`:""}</div>`)}</nav>
 </div></section>`;
}
function play(i){
 returnGate=i;
 const o=seasons[i],l=swapPage(i);
 l.done=false;
 o.play(app,l)
}
function showBox(content,kind,canClose=true){
 if(popup.open)popup.close();
 popup.dataset.kind=kind;
 popup.innerHTML=`<div class="modal">${canClose?'<button class="close" aria-label="關閉" data-close>×</button>':""}${content}</div>`;
 popup.showModal()
}
function skyBursts(){
 return rep(3,i=>`<div class="sparkBurst" aria-hidden="true" style="--delay:${i*.61}s;left:${[14,84,55][i]}%;top:${[24,16,41][i]}%;color:${["#ffbb44","#ff678a","#81ecd9"][i]}">${svg(100,100,rep(15,j=>g(50,50,1,`<path d="M0-44V-34M0-27V-25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3.3"/>`,24*j)))}</div>`)
}
function celebration(){
 return `<div class="celebration" aria-hidden="true">${skyBursts()}${rep(24,i=>`<i style="left:${(i*49.3)%96}%;--lag:${i*.045}s;--spin:${i%2?1:-1};color:${["#d33062","#ff9aa1","#dd762e","#ffbc51"][i%4]}">${i%2?"✿":"♥"}</i>`)}</div>`
}
function askAssist(){
 showBox(`<h2 id="modal-title">略過本關</h2><p>略過本關，直接領取${flowerName(current)}？</p><button class="cta" id="skip">領取花材</button><div class="back"><button class="textbutton" data-close>繼續挑戰</button></div>`,"skip");
 $("#skip").onclick=()=>{popup.close();win(true)}
}
function playMemory(i,after){
 flow?.close();
 const life=flow=group(),duration=Memories.lengths[i],notes=Memories.cues(i);
 life.done=true;
 showBox(`<div class="moviePane">
  <canvas id="moment" width="800" height="800" role="img" aria-label="${Memories.descriptions[i]}"></canvas>
  <div class="movieTrack" aria-hidden="true"><div></div></div>
 </div>
 <div class="movieTools">
  <button id="moviePause" aria-label="暫停動畫" type="button"><span></span></button>
  <h2 id="modal-title">${Memories.titles[i]}</h2>
  <button id="memorySkip" type="button">略過 ›</button>
 </div>`,"cinema",false);
 const canvas=$("#moment"),track=$(".movieTrack div"),btn=$("#moviePause"),ctx=canvas.getContext("2d");
 let frame,prev=null,t=0,cue=0,paused=false;
 life.cleanup=()=>cancelAnimationFrame(frame);
 function finish(){
  if(!life.active)return;
  life.close();after()
 }
 $("#memorySkip").onclick=finish;
 btn.onclick=()=>{
  paused=!paused;prev=null;
  btn.classList.toggle("stilled",paused);
  btn.setAttribute("aria-label",paused?"播放動畫":"暫停動畫");
  if(paused)cancelAnimationFrame(frame);else frame=requestAnimationFrame(tick)
 };
 if(!ctx||!window.Path2D){finish();return}
 const size=Math.max(520,Math.min(1080,Math.ceil((canvas.clientWidth||600)*(window.devicePixelRatio||1))));
 canvas.width=canvas.height=size;
 const draw=Memories.studio(ctx,new URLSearchParams(location.search).get("hanabi"));
 function tick(now){
  if(!life.active||paused)return;
  if(document.hidden){prev=null;frame=requestAnimationFrame(tick);return}
  if(prev!==null&&now-prev<29){frame=requestAnimationFrame(tick);return}
  if(prev!==null)t+=Math.min((now-prev)/1000,.1);
  prev=now;
  if(t>=duration){finish();return}
  try{draw(i,t,size)}catch(err){console.error(err);finish();return}
  while(cue<notes.length&&notes[cue][0]<=t){
   const [,hz,len,vol]=notes[cue++];tone(hz,len,0,vol)
  }
  track.style.transform=`scaleX(${t/duration})`;
  frame=requestAnimationFrame(tick)
 }
 document.addEventListener("visibilitychange",()=>{prev=null},{signal:life.signal});
 frame=requestAnimationFrame(tick)
}
function win(helped=false,extra="",was=got(current)){
 if(current<0||current>=4||flow.done)return;
 const i=current;
 const prizes=(i===1?[0,1,2]:i===3?[3,4,5]:[]).filter(unlocked).map(id=>challenges[id][2]);
 flow.done=true;flow.close();progress.stamps|=1<<i;save();chord([659,784,988,1319]);
 const count=seasons.filter((_,i)=>got(i)).length;
 function score(){
  showBox(`${celebration()}<div class="prize">${stamp(i)}${Florals.reward(i)}</div>
  <h2 id="modal-title">${all()&&!was?"四季集齊！":helped?"花材入手！":"過關！"}</h2>
  ${extra?`<h3>${extra}</h3>`:""}<p class="earned">♥　${seasons[i].cn}・${flowerName(i)}　${count} / 4</p>
  ${prizes.length?`<p class="unlocked">花藝桌解鎖　${prizes.join("・")}</p>`:""}
  <button class="filmReplay" id="replayMemory" type="button"><span aria-hidden="true">▶</span> ${helped||reduced?"觀看動畫":"重播動畫"}・${Memories.titles[i]}</button>
  <button class="cta" data-go="${all()&&progress.foundGift?4:-2}">${all()&&progress.foundGift?"搭配花束":"回小島"}</button>
  <div class="back">${all()?progress.foundGift?'<button class="textbutton" data-go="-2">回小島</button>':'<button class="textbutton" data-go="4">搭配花束</button>':""}<button class="textbutton" data-go="-1">花材圖鑑</button><button class="textbutton" data-go="${i}">再玩一次</button></div>`,"win",false);
  $("#replayMemory").onclick=()=>playMemory(i,score)
 }
 if(helped||reduced)score();else playMemory(i,score)
}
function help(){
 const inGame=current>=0&&current<4,o=seasons[current];
 showBox(`<h2 id="modal-title">${inGame?o.name:"柴柴尋寶"} </h2><div class="desc">${inGame?`<p>${o.detail}</p><p>暫停後點「略過本關」就能直接領取花材。</p>`:`<p>完成每一關收集一種花材。集滿四季後，搭配花束、綁好緞帶，就能抽出聖誕卡。</p>${seasons.map((s,i)=>`<p><b>${s.cn} ‧ ${s.name}（${flowerName(i)}）</b>　${got(i)?"✓ 已收集":s.hint}</p>`).join("")}<p>在小島上點地面、拖曳或按方向鍵走動。過溪可以走木橋或中央廣場。點「全島」看四季，點「跟隨」回到柴犬身邊，電腦也可以按 M 切換。</p><p>點左上角「柴柴尋寶」打開花材圖鑑，按「回憶」重播動畫。</p><p>點關卡名稱會自動帶路。自己走到腳印旁，也能按下方按鈕進關。挑戰時可以暫停，花材與最佳成績會留在這台裝置。</p>`}</div>
 <button data-close class="cta">${inGame?"繼續玩":"知道了"}</button>${inGame?`<div class="back"><button class="textbutton" data-go="${current}">重新挑戰</button></div>`:""}`,"help")
}
document.addEventListener("click",e=>{
 const target=e.target.closest("button");
 if(!target)return;
 if(target.hasAttribute("data-memory")){
  const i=+target.dataset.memory;
  if(got(i))playMemory(i,home);
  return
 }
 if(target.hasAttribute("data-close")){popup.close();return}
 if(!target.hasAttribute("data-go"))return;
 const n=+target.dataset.go;chord([659,988],.09);if(n===-2)island();else if(n===-1)home();else if(n===4)final();else play(n)
});
$("#brand").onclick=()=>{if(current===-2)home();else island()};
$("#help").onclick=help;
popup.addEventListener("cancel",e=>{if(popup.dataset.kind==="present"){e.preventDefault();return}if(popup.dataset.kind==="cinema"){e.preventDefault();$("#memorySkip").click();return}if(["win","empty"].includes(popup.dataset.kind)){e.preventDefault();island()}});
popup.addEventListener("click",e=>{if(e.target===popup&&!["win","empty","cinema","present"].includes(popup.dataset.kind))popup.close()});
let audio=null,mix=null,beat=0,announced=false;
const audible=()=>progress.sound&&audio?.state==="running";
function tone(hz,len=.34,delay=0,gain=.043){
 if(!audio||!progress.sound||document.hidden||audio.state!=="running")return;
 const t=audio.currentTime+delay,osc=audio.createOscillator(),vol=audio.createGain();
 osc.frequency.value=hz;osc.type="sine";vol.gain.setValueAtTime(.0001,t);
 vol.gain.exponentialRampToValueAtTime(gain,t+.014);vol.gain.exponentialRampToValueAtTime(.0001,t+len);
 osc.connect(vol);vol.connect(mix);osc.start(t);osc.stop(t+len+.025)
}
function chord(notes,d=.12){notes.forEach((f,i)=>tone(f,.69,d*i))}
function audioChanged(){
 soundUI();
 if(audible()&&!announced&&!document.hidden){
  announced=true;chord([587,784],.095)
 }
}
function unlock(event){
 if(!progress.sound||document.hidden||audible())return;
 if(event?.target?.closest?.("#music,#springMusic"))return;
 try{
  if(!audio||audio.state==="closed"){
   // Mobile Safari can keep an ambient Web Audio session silent. Ask for
   // media playback only after an interaction, with the sound button on.
   if(!event)return;
   try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch{}
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   audio=new Audio();
   mix=audio.createGain();mix.gain.value=1.48;
   mix.connect(audio.destination);
   audio.onstatechange=audioChanged;
   // Start a source synchronously inside the gesture as required by WebKit.
   const start=audio.createBufferSource();
   start.buffer=audio.createBuffer(1,1,audio.sampleRate);start.connect(mix);start.start(0)
  }
  if(audio.state!=="running"){
   audio.resume().then(audioChanged).catch(soundUI)
  }else audioChanged()
 }catch{soundUI()}
}
function soundUI(){const on=audible();music.setAttribute("aria-label",on?"關閉音樂":"開啟音樂");music.setAttribute("aria-pressed",String(on));music.innerHTML=svg(24,24,`<path d="M9 17V6L20 3V15M9 10L20 7"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="16" rx="3" ry="2.5" fill="currentColor"/>${on?"":'<path d="M2 3L22 22" stroke="currentColor"/>'}`);
 document.dispatchEvent(new Event("soundchange"))
}
// A touch pointerdown alone does not count as activation in mobile Safari.
for(const event of ["pointerdown","pointerup","touchend","click","keydown"]){
 document.addEventListener(event,unlock,{capture:true,passive:true})
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)unlock()});
window.addEventListener("pageshow",()=>unlock());
window.addEventListener("focus",()=>unlock());
music.onclick=()=>{
 progress.sound=!audible();announced=false;save();
 if(progress.sound)unlock({});else audio?.suspend().catch(()=>{});
 soundUI()
};
const melody=[76,0,79,0,83,81,79,0,74,0,76,79,78,0,74,0,72,0,76,0,79,0,83,81,79,0,78,74,76,0,0,0];
const freq=n=>440*Math.pow(2,(n-69)/12);
setInterval(()=>{
 if(!audio||!progress.sound||document.hidden||popup.open)return;
 const n=melody[beat%melody.length];if(n)tone(freq(n),1.3,0,.032);
 if(beat%4===0)tone(freq([48,55,50,55,48,52,50,55][beat/4%8]),1.55,0,.032);beat++
},410);
soundUI();
if(trial){
 progress.stamps=15;progress.prizes=63;
 if(previewMode==="studio")final();else home()
}else island();
