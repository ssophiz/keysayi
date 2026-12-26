// Original vector keys. Only the card number is interpolated.
function artwork(i){
 const id='metal'+i,brass=i===1,patina=brass?'#734116':'#253d49';
 const colors=brass?['#925216','#f8ce77','#fff5c6','#cd833b','#f7d07a','#a05813']:['#566572','#c2d0d7','#f8ffff','#899da4','#ebf2ef','#4e636f'];
 const key=brass?'M-32 45A32 32 0 1 1 32 45Q32 66 14 74L14 85H9V104H17V115H7V130H14V140L4 153H-9V85H-14V74Q-32 66 -32 45ZM-9 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0':'M-12 14H12L31 31V57L15 75V83H9V150L-3 156L-15 142V133H-8V120H-18V110H-9V83H-15V75L-31 57V31ZM-9 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0';
 return `<svg viewBox="0 0 190 228" aria-hidden="true">
 <defs>
 <linearGradient id="${id}" x2="1" y2=".26">${colors.map((c,j)=>'<stop offset="'+j*20+'%" stop-color="'+c+'"/>').join('')}</linearGradient>
 <linearGradient id="en${i}" x2="1" y2="1"><stop stop-color="${brass?'#c6e9dc':'#ffe086'}"/><stop offset="1" stop-color="${brass?'#60b0a5':'#f39b40'}"/></linearGradient>
 <radialGradient id="peg${i}" cx=".33" cy=".22" r=".74"><stop stop-color="white"/><stop offset=".4" stop-color="#adb4a8"/><stop offset=".8" stop-color="#545953"/><stop offset="1" stop-color="#c3d7c9"/></radialGradient>
 </defs>
 <circle cx="95" cy="21" r="15" fill="#172623"/><circle cx="95" cy="19" r="13" fill="url(#peg${i})"/>
 <circle cx="95" cy="44" r="27" fill="none" stroke="#172723" stroke-width="6"/>
 <path d="M68 44a27 27 0 0 1 54 0" fill="none" stroke="#e5e4db" stroke-width="4"/>
 <g class="swing">
 <g transform="translate(93 33) rotate(-24 0 32)">
 <rect x="-24" y="18" width="48" height="98" rx="12" fill="#111c17" transform="translate(1 4)"/>
 <rect x="-24" y="18" width="48" height="98" rx="12" fill="url(#en${i})" stroke="#fff8c9" stroke-width="1.7"/>
 <rect x="-20" y="22" width="40" height="90" rx="9" fill="none" stroke="#263e34" opacity=".4"/>
 <circle cy="31" r="6" fill="#172e2b" stroke="white"/>
 <text transform="rotate(90)" x="76" y="7" text-anchor="middle" fill="#16342f" font-family="monospace" font-weight="bold" font-size="21">0${i+1}</text>
 </g>
 <g transform="translate(84 36) rotate(17 0 32)">
 <path d="${key}" fill-rule="evenodd" fill="${patina}" transform="translate(2 4)" stroke="${patina}" stroke-width="2"/>
 <path d="${key}" fill="url(#${id})" fill-rule="evenodd" stroke="${colors[2]}" stroke-width="1.7"/>
 <path d="M-12 76h24m-21 6H9M0 88v56M-13 49l5 6h15l6-6" stroke="${patina}" stroke-width="3.5" opacity=".65" fill="none"/>
 <path d="M2 89v55m-13-66h22" stroke="#fff" stroke-width="1.8" opacity=".75"/>
 </g>
 </g><path d="M68 44q2 15 16 23" fill="none" stroke="#fdfaf1" stroke-linecap="round" stroke-width="4"/>
 </svg>`;
}
