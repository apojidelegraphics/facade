{
const $=i=>document.getElementById(i);document.documentElement.classList.add('js');
// short intro, once per visit; click, press Skip or any key to pass it
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let seen=true;try{seen=sessionStorage.getItem('facade-intro');sessionStorage.setItem('facade-intro','1')}catch{}
if(!seen&&!calm&&!location.hash){const n=$('intro');n.hidden=false;const end=()=>{n.style.opacity=0;setTimeout(()=>n.hidden=true,300);removeEventListener('keydown',end)};n.onclick=end;addEventListener('keydown',end);setTimeout(end,1500)}
$('menu').onclick=()=>{const o=$('nav').classList.toggle('show');$('menu').setAttribute('aria-expanded',o)};
$('nav').onclick=e=>{if(e.target.closest('a')){$('nav').classList.remove('show');$('menu').setAttribute('aria-expanded',false)}};
const A=[['instagram','Instagram','The full profile, with a note, a song and a grid you can plan ahead.',['Highlights with your own covers','Captions, likes and pinned posts','Dark or light']],
['tiktok','TikTok','Your page, or a single video open full screen.',['Banner and thought bubble','View counts on every video','Highlights and pinned videos']],
['snapchat','Snapchat','A public profile with a banner across the top.',['Titled stories','Location and custom chips','Any background color']],
['discord','Discord','Your profile card, plain or in your own colors.',['Banner and custom status','Badges, server tag and orbs','Optional profile colors']],
['x','X','Profile and timeline together.',['Banner, location and join date','Text and photo posts','Replies, reposts, likes and views']]];
const pick=i=>{const[k,n,d,l]=A[i];$('tabs').innerHTML=A.map((a,j)=>`<button data-i="${j}" aria-pressed="${i===j}">${a[1]}</button>`).join('');$('shot').src=`assets/screens/${k}.webp`;$('shot').alt=n+' profile preview';$('an').textContent=n;$('ad').textContent=d;$('al').innerHTML=l.map(x=>`<li>${x}</li>`).join('')};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;pick(i);$('tabs').children[i].focus()};pick(0);
}
