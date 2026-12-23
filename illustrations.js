 const svg=(w,h,body)=>`<svg class="art" viewBox="0 0 ${w} ${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
 const g=(x,y,s,body,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const heart='<path d="M0 11C-28-5-9-20 0-9 9-20 28-5 0 11" fill="#cc3936"/>';
 const glint='<path d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10" fill="#ffe59a"/>';
 const star='<path d="M0-21L6-7 21-6 10 4 13 19 0 12-13 19-10 4-21-6-6-7Z" fill="#ffcf56" stroke="#fff0a5" stroke-width="2" stroke-linejoin="round"/>';
 const letter=`<rect x="-33" y="-21" width="66" height="43" rx="3" fill="#fff5d9" stroke="#975137" stroke-width="1.7"/><path d="M-32 21L0-4 32 21" fill="#f9deb2" stroke="#dbb180" stroke-width="1.5"/><path d="M-32-20L-3 3Q0 6 3 3L32-20" fill="#fffaf0" stroke="#d1a877" stroke-width="1.7"/>${g(0,3,.65,heart)}`;
 const icons=[
  `${rep(5,i=>g(32,32,1,'<path d="M0 2C-14-5-16-24-5-27L0-22 5-27C16-24 14-5 0 2" fill="#f58ba2" stroke="#d7596d" stroke-width="1.4"/><path d="M-4-17L0-8 4-17" fill="#ffb6bd"/>',72*i))}${dot(32,32,8,"#ffd367")}${dot(30,30,3,"#fff3ac")}`,
  '<circle cx="32" cy="32" r="25" fill="#92bc36" stroke="#688e32" stroke-width="2"/><circle cx="30" cy="28" r="21" fill="#c8da54"/><path d="M8 25Q34 32 23 55M42 10Q31 34 55 39" fill="none" stroke="#fffada" stroke-width="4"/><ellipse cx="25" cy="17" rx="7" ry="3" fill="#f1f598" transform="rotate(-22 25 17)"/>',
  '<path d="M31 53L7 54 12 46 2 32 17 34 19 22 25 29 31 6 39 25 46 18 46 34 61 29 52 46 55 50 36 52" fill="#de5d32" stroke="#b64d27" stroke-linejoin="round" stroke-width="2"/><path d="M33 61L32 21M32 47L17 38M33 46L48 36" fill="none" stroke="#883f29" stroke-width="2.5" stroke-linecap="round"/>',
  g(32,32,1.27,star),
  g(32,32,.88,letter,-8),
  '<path d="M11 24Q33 10 55 24Q53 50 32 58Q11 49 11 24" fill="#e45941" stroke="#b13937" stroke-width="2"/><path d="M32 19Q26 8 14 9L20 17 5 20 25 25 32 32 38 25 58 18 43 16 49 7Q36 9 32 19" fill="#61985d" stroke="#407256" stroke-width="2"/>'+rep(6,i=>dot(19+i%3*11+Math.floor(i/3)*4,32+Math.floor(i/3)*10,1.7,"#ffd992")),
  '<path d="M12 51Q2 8 56 9Q56 61 12 51" fill="#83b979" stroke="#3d8766" stroke-width="2"/><path d="M6 57L46 19M22 41L24 26M29 35L43 34" fill="none" stroke="#28654e" stroke-width="3" stroke-linecap="round"/>',
  '<path d="M44 30Q65 24 56 41Q53 46 44 44" fill="none" stroke="#af5f40" stroke-width="5"/><path d="M9 22H49V41Q47 55 30 55Q11 55 9 41Z" fill="#d98253" stroke="#944529" stroke-width="2"/><ellipse cx="29" cy="22" rx="20" ry="6" fill="#734436" stroke="#f8c59b" stroke-width="3"/><path d="M23 13Q18 10 23 4M33 13Q28 10 33 4" fill="none" stroke="#b1856c" stroke-width="3" stroke-linecap="round"/>'+g(29,41,.5,heart),
  '<rect x="6" y="17" width="52" height="38" rx="6" fill="#486765"/><path d="M18 20L23 10H41L46 20" fill="#486765"/><path d="M6 28H58V48H6Z" fill="#d39b64"/><circle cx="32" cy="36" r="15" fill="#fff4d3"/><circle cx="32" cy="36" r="11" fill="#253e44"/><circle cx="29" cy="32" r="4" fill="#99b1ac"/><circle cx="50" cy="23" r="2.5" fill="#ffe6ab"/>'
 ];
 const icon=i=>svg(64,64,icons[i]);
