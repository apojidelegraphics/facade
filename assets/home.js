{
const $=i=>document.getElementById(i);document.documentElement.classList.add('js');
// short intro, once per visit; click, press Skip or any key to pass it
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let seen=true;try{seen=sessionStorage.getItem('facade-intro');sessionStorage.setItem('facade-intro','1')}catch{}
if($('intro')&&!seen&&!calm&&!location.hash){const n=$('intro');n.hidden=false;const end=()=>{n.style.opacity=0;setTimeout(()=>n.hidden=true,300);removeEventListener('keydown',end)};n.onclick=end;addEventListener('keydown',end);setTimeout(end,1500)}
$('menu').onclick=()=>{const o=$('nav').classList.toggle('show');$('menu').setAttribute('aria-expanded',o)};
$('nav').onclick=e=>{if(e.target.closest('a')){$('nav').classList.remove('show');$('menu').setAttribute('aria-expanded',false)}};
// already signed in to Nexus in this browser? say so
try{const u=JSON.parse(localStorage.getItem('nexus-try-auth'))?.user;if(u&&!u.is_anonymous)$('si').textContent='My account'}catch{}
}
