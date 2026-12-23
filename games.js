"use strict";
// Powers use the tens digit. Arrows (10/20), colour balls (40) and propellers (50) are neutral.
const Sweet=(()=>{
 // Every subsystem uses the same mask, including hit tests, power-ups and gravity.
 const mask=[
  "01100110","11100111",
  "11111111","11111111","11111111","11111111","11111111",
  "01111110","01111110","00111100","00111100","00011000"
 ];
 const N=mask[0].length,H=mask.length,CELLS=N*H,COLORS=4,ROW=1,COL=2,BOMB=3,BALL=4,PROP=5;
 const inside=i=>mask[Math.floor(i/N)]?.[i%N]==="1";
 const cells=Array.from({length:CELLS},(_,i)=>i).filter(inside);
 const hearts=Math.round(cells.length/4);
 const columns=Array.from({length:N},(_,u)=>cells.filter(i=>i%N===u));
 const type=v=>v==null?0:Math.floor(v/10),x=i=>i%N,y=i=>Math.floor(i/N);
 // Only plain sweets and heart bombs carry a flavour. Neutral tools have no colour match.
 const color=v=>v!=null&&(type(v)===0||type(v)===BOMB)?v%10:-1;
 const canTap=v=>type(v)>0&&type(v)!==BALL;
 const powerValue=(power,hue)=>power*10+(power===BOMB?Math.max(0,hue):0);
 const adj=(a,b)=>inside(a)&&inside(b)&&Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))===1;
 const squares=cells.filter(i=>x(i)<N-1).map(i=>[i,i+1,i+N,i+N+1]).filter(s=>s.every(inside));
 const squareAt=Array.from({length:CELLS},(_,i)=>squares.filter(s=>s.includes(i)));
 const cross=i=>[i,i-1,i+1,i-N,i+N].filter(k=>k===i?inside(k):adj(i,k));
 function swap(a,i,j){[a[i],a[j]]=[a[j],a[i]]}
 function patterns(a){
  const groups=[];
  // Absorb overlapping squares, but only crossed straight runs count as a T or L.
  function add(run,dir){
   const merged={cells:new Set(run),runs:dir?[{dir,run}]:[],joints:[],squares:dir?[]:[run]};
   for(let t=groups.length-1;t>=0;t--){
    const group=groups[t],intersection=run.find(k=>group.cells.has(k));
    if(intersection===undefined)continue;
    merged.runs.push(...group.runs);merged.squares.push(...group.squares);
    if(dir)merged.joints.push(intersection);
    merged.joints.push(...group.joints);
    group.cells.forEach(k=>merged.cells.add(k));groups.splice(t,1)
   }
   groups.push(merged)
  }
  for(let dir=ROW;dir<=COL;dir++)for(let l=0;l<(dir===ROW?H:N);l++){
   const length=dir===ROW?N:H;
   const at=q=>dir===ROW?l*N+q:q*N+l;
   for(let i=0;i<length;){
    const c=color(a[at(i)]);let j=i+1;
    while(c>=0&&j<length&&c===color(a[at(j)]))j++;
    if(j-i>=3)add(Array.from({length:j-i},(_,k)=>at(i+k)),dir);
    i=j
   }
  }
  for(const square of squares){
   const c=color(a[square[0]]);
   if(c>=0&&square.every(k=>color(a[k])===c))add(square,0)
  }
  return groups
 }

 // Seven columns by six rows, with two lobes, a notch and a tapering point.
 const outline=["0110110","1111111","1111111","0111110","0011100","0001000"];
 const bigHeart=["011101110","111111111","111111111","111111111","011111110","001111100","000111000","000010000"];
 function heartCells(pos,large=false){
  const result=[];
  (large?bigHeart:outline).forEach((row,r)=>{
   for(let k=0;k<row.length;k++){
    const xx=x(pos)+k-(large?4:3),yy=y(pos)+r-(large?3:2);
    if(row[k]==="1"&&xx>=0&&xx<N&&yy>=0&&yy<H&&inside(yy*N+xx))result.push(yy*N+xx)
   }
  });
  return result
 }
 function resolve(board,pair=null,tap=null,preview=false){
  const lines=new Map(),a=board.slice(),clear=new Set(),created=new Map(),fired=new Map(),todo=[],letters=[],converted=new Map();
  // Reserve a hit once. A struck power stays on the board until its own
  // wave, so the player can see what lit it before the next blast.
  const waves=[],pending=[],targets=new Set();
  function nextWave(){
   const w={clear:new Set(),armed:new Set(),lines:[],fired:new Map(),flights:[],landings:[]};
   waves.push(w);return w
  }
  let wave=nextWave();
  function mark(i){
   if(!inside(i)||created.has(i)||clear.has(i))return;
   clear.add(i);
   if(type(a[i])&&!fired.has(i)){wave.armed.add(i);todo.push(i)}
   else wave.clear.add(i)
  }
  function fire(i,power){
   fired.set(i,power);wave.fired.set(i,power)
  }
  function line(i,kind){
   const row=kind===ROW,index=row?y(i):x(i),key=kind+"-"+index;
   if(lines.has(key))return;
   const path=row?cells.filter(k=>y(k)===index):columns[index];
   const effect={row,path};
   lines.set(key,effect);wave.lines.push(effect);path.forEach(mark)
  }
  function majority(){
   const counts=[0,0,0,0];
   for(const i of cells){
    const c=color(a[i]);if(c>=0&&!clear.has(i)&&!created.has(i))counts[c]++
   }
   return counts.indexOf(Math.max(...counts))
  }
  function burst(c){if(c>=0)a.forEach((v,k)=>{if(color(v)===c)mark(k)})}
  function destination(from){
   // Prefer a separate landing with a full cross of intact tiles.
   let best=-1,options=[];
   for(const k of cells){
    if(k===from||created.has(k)||targets.has(k))continue;
    const distance=Math.abs(x(k)-x(from))+Math.abs(y(k)-y(from));
    const intact=cross(k).filter(t=>!clear.has(t)&&!created.has(t)).length;
    const score=(clear.has(k)?0:12)+(distance>=3?6:0)+intact;
    if(score>best){best=score;options=[]}
    if(score===best)options.push(k)
   }
   if(!options.length)options=cells.filter(k=>k!==from);
   return preview?options[0]:pick(options)
  }
  const [i,j]=pair||[],p=pair?type(a[i]):0,q=pair?type(a[j]):0;
  if(tap!==null&&canTap(a[tap])){
   mark(tap)
  }else if(pair&&p&&q&&(p===PROP||q===PROP)){
   // Both tools act from their positions after the swap.
   mark(i);mark(j)
  }else if(pair&&(p===BALL||q===BALL||p&&q)){
   if(p)fire(i,p);if(q)fire(j,q);
   mark(i);mark(j);
   if(p===BALL&&q===BALL){
    cells.forEach(mark);letters.push("雙彩球！全盤綻放")
   }else if((p===BALL&&q===BOMB)||(q===BALL&&p===BOMB)){
    const ordinary=[],special=[];
    for(const k of cells)if(k!==i&&k!==j)(type(a[k])?special:ordinary).push(k);
    if(!preview){shuffle(ordinary);shuffle(special)}
    for(const k of ordinary.concat(special).slice(0,hearts))converted.set(k,powerValue(BOMB,color(a[k])));
    letters.push("愛心炸彈 × "+hearts)
   }else if(p===BALL||q===BALL){
    const other=p===BALL?j:i,effect=type(a[other]);
    if(effect){
     // A neutral arrow has no underlying hue. Use the most plentiful colour.
     const hue=majority();
     fired.delete(other);wave.fired.delete(other);wave.clear.delete(other);wave.armed.add(other);todo.push(other);
     for(const k of cells)if(color(a[k])===hue){
      if(!type(a[k]))a[k]=powerValue((k+y(k))%2?COL:ROW);
      mark(k)
     }
    }else burst(color(a[other]));
    letters.push(effect?"彩球變身！連鎖引爆":"彩球！同色全消")
   }else if(p===BOMB&&q===BOMB){heartCells(j,true).forEach(mark);letters.push("雙愛心大爆發")}
   else{
    const r=p===BOMB||q===BOMB?1:0;
    for(let k=0;k<H;k++)if(Math.abs(k-y(j))<=r)line(k*N,ROW);
    for(let k=0;k<N;k++)if(Math.abs(k-x(j))<=r)line(k,COL);
    letters.push(r?"箭頭炸彈！三排十字":"雙箭頭！十字全消")
   }
  }else{
   const groups=patterns(a);
   for(const group of groups){
    const longest=group.runs.sort((a,b)=>b.run.length-a.run.length)[0],l=longest?.run.length||0;
    const power=l>=5?BALL:group.joints.length?BOMB:l===4?longest.dir:group.squares.length?PROP:0;
    if(!power)continue;
    const source=power===PROP?group.squares[0]:longest.run;
    const preferred=power===BOMB?group.joints[0]:power===PROP?source[3]:source[Math.floor(l/2)];
    const pos=[j,i,preferred,...source,...group.cells].find(t=>group.cells.has(t)&&!type(a[t]))??preferred;
    created.set(pos,powerValue(power,color(a[pos])));
    letters.push(["","橫向箭頭","直向箭頭","愛心炸彈","彩球","螺旋槳"][power]+" 誕生！")
   }
   for(const group of groups)group.cells.forEach(mark)
  }
  // Resolve breadth first. Sibling arrows run together, while the hearts
  // they hit and any further tools wait for the preceding sweep to finish.
  while(todo.length){
   const batch=todo.splice(0);
   if(pair&&(p===PROP||q===PROP))batch.sort((k,l)=>(type(a[l])===PROP)-(type(a[k])===PROP));
   while(batch.length){
    if(wave.clear.size||wave.fired.size||wave.landings.length||wave===waves[0]&&created.size)wave=nextWave();
    const kind=v=>v===COL?ROW:v;
    const family=kind(type(a[batch[0]]));
    for(let b=0;b<batch.length;){
     const n=batch[b],t=type(a[n]);
     if(kind(t)!==family){b++;continue}
     batch.splice(b,1);
     wave.armed.delete(n);wave.clear.add(n);fire(n,t);
     if(t===ROW||t===COL)line(n,t);
     else if(t===BOMB)heartCells(n).forEach(mark);
     else if(t===BALL)burst(majority());
     else if(t===PROP){pending.push(n);cross(n).forEach(mark)}
    }
    if(pending.length){
     const launch=wave;wave=nextWave();
     for(const from of pending){
      const to=destination(from);targets.add(to);
      launch.flights.push({from,to});wave.landings.push(to);
      cross(to).forEach(mark)
     }
     pending.length=0
    }
   }
  }
  if(!letters.length&&targets.size)letters.push("螺旋槳起飛！");
  return {clear,created,fired,converted,lines:[...lines.values()],waves,text:letters[0]||""}
 }

 function move(a){
  let best=null,score=0;
  for(const i of cells)if(canTap(a[i])){
   const r=resolve(a,null,i,true);
   const s=r.clear.size+r.fired.size*3;
   if(s>score){score=s;best=[i]}
  }
  for(const i of cells)for(const j of [i+1,i+N]){
   if(!adj(i,j)||a[i]===a[j]&&!type(a[i]))continue;
   swap(a,i,j);const {clear,created,fired,converted}=resolve(a,[i,j],null,true);swap(a,i,j);
   const s=clear.size+created.size*13+fired.size*3+converted.size*19;
   if(s>score){best=[i,j];score=s}
  }
  return best
 }
 function valid(a){
  if(a.some(v=>type(v)))return true;
  for(const i of cells)for(const j of [i+1,i+N]){
   if(!adj(i,j))continue;
   if(a[i]===40||a[j]===40||type(a[i])&&type(a[j]))return true;
   swap(a,i,j);const yes=patterns(a).length;swap(a,i,j);if(yes)return true
  }
  return false
 }
 function fresh(gifts=true){
  let a;
  do{
   a=Array(CELLS).fill(null);
   for(const i of cells){
    const options=[0,1,2,3].filter(c=>!(x(i)>1&&a[i-1]===c&&a[i-2]===c)&&!(y(i)>1&&a[i-N]===c&&a[i-2*N]===c));
    if(x(i)&&y(i))for(const c of options){
     if(a[i-1]===c&&a[i-N]===c&&a[i-N-1]===c){options.splice(options.indexOf(c),1);break}
    }
    a[i]=pick(options)
   }
  }while(!valid(a));
  if(gifts){
   const center=N*(3+Math.floor(Math.random()*3))+2+Math.floor(Math.random()*3);
   a[center]+=30;a[center+1]=40;
   a[N+1]=10;a[8*N+6]=20;a[7*N+2]=50
  }
  return a
 }
 function remix(a){
  const b=a.slice(),values=cells.map(i=>a[i]);
  for(let t=0;t<64;t++){
   shuffle(values);cells.forEach((i,k)=>b[i]=values[k]);
   if(!patterns(b).length&&valid(b))return b
  }
  const next=fresh(false);a.forEach((v,k)=>{if(type(v))next[k]=powerValue(type(v),next[k])});return next
 }
 // Pick from colours that can extend a pair, or avoid those colours as a combo tails off.
 function fillColor(a,k,mode="avoid"){
  const xx=x(k),yy=y(k),choose=[0,1,2,3],matches=[];
  for(const d of [1,N])for(let q=-2;q<=0;q++){
   const start=(d===1?xx:yy)+q;
   if(start<0||start>(d===1?N:H)-3)continue;
   const around=[k+q*d,k+(q+1)*d,k+(q+2)*d].filter(t=>t!==k);
   const h=color(a[around[0]]);
   if(h>=0&&h===color(a[around[1]])&&choose.includes(h)){
    choose.splice(choose.indexOf(h),1);matches.push(h)
   }
  }
  for(const square of squareAt[k]){
   const other=square.filter(i=>i!==k),c=color(a[other[0]]);
   if(choose.includes(c)&&other.every(i=>color(a[i])===c)){
    choose.splice(choose.indexOf(c),1);matches.push(c)
   }
  }
  if(mode==="extend")return matches.length?pick(matches):Math.floor(Math.random()*COLORS);
  return choose.length?pick(choose):Math.floor(Math.random()*COLORS)
 }
 function fall(a,result,chain=1,fever=false){
  const changed=new Map(),drops=[];
  for(const [p,v] of result.created)a[p]=v;
  if(result.converted.size){
   // Let the player choose the first heart. Refilling the two sources in place
   // keeps the new bombs from detonating before that tap.
   for(const [p,v] of result.converted)a[p]=v;
   for(const p of result.clear){a[p]=fillColor(a,p);changed.set(p,1)}
   if(patterns(a).length){
    const plain=fresh(false);for(const k of cells)a[k]=type(a[k])?powerValue(type(a[k]),plain[k]):plain[k]
   }
   return {changed,drops}
  }
  // Compact each column between the two edges of the heart. Empty its spawn
  // slots before testing neighbours so a candy never matches a stale copy.
  for(const col of columns){
   let k=col.length-1;
   for(let l=k;l>=0;l--){
    const from=col[l];if(result.clear.has(from))continue;
    const to=col[k--];a[to]=a[from];if(from!==to)changed.set(to,y(to)-y(from))
   }
   const distance=k+1;
   while(k>=0){
    const to=col[k--];a[to]=null;changed.set(to,distance);drops.push(to)
   }
  }
  // Favour one fresh match on the first two refills. Taper long cascades
  // so the player quickly regains control, even after a full board clear.
  let boost=chain<=2&&Math.random()<(fever?.62:.44);
  for(const k of drops){
   if(boost){
    a[k]=fillColor(a,k,"extend");
    if(patterns(a).length)boost=false
   }else a[k]=chain>=5||chain>=3&&Math.random()<.64?fillColor(a,k):Math.floor(Math.random()*COLORS)
  }
  // Increase the odds of a surprise on a big clear, but bound chain reactions.
  const odds=fever?.105:.073;
  let available=Math.max(0,(fever?10:7)-a.filter(v=>type(v)).length);
  for(const k of drops){
   if(!available||chain>=4)break;
   if(Math.random()<odds){
    const power=Math.random()<.4?BOMB:Math.random()<.5?ROW:COL;
    a[k]=powerValue(power,a[k]);available--
   }
  }
  return {changed,drops}
 }
 const dropTime=rows=>154+74*Math.sqrt(rows);
 return {dropTime,N,H,CELLS,ROW,COL,BOMB,BALL,PROP,inside,cells,hearts,columns,mask,type,color,canTap,cross,adj,swap,patterns,resolve,move,valid,fresh,remix,fall,heartCells}
})();
