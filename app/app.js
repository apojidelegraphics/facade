// Facade app. Everything runs in the browser; profiles and photos are kept in IndexedDB.
{
const VIEW=window.FacadeDesk?.float?'float':/^#v=([a-z0-9]{20,40})$/.exec(location.hash)?.[1]||null;if(VIEW)document.documentElement.classList.add('view');
// the desktop app loads this same file. DESK saves to real files, EXT adds its extra pages. Both are empty on the website
const DESK=window.FacadeDesk||null;let EXT=null;
const $=i=>document.getElementById(i), W=1179, SH=2556;
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>'&#'+m.charCodeAt()+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* tiled wallpapers, like old profile backgrounds */
const PAPER=(()=>{const W1='fill="#fff"',st=(x,y,R,o,t)=>{let d='';for(let i=0;i<10;i++){const a=i*Math.PI/5+t,q=i%2?R*.46:R;d+=(i?'L':'M')+(x+q*Math.sin(a)).toFixed(1)+' '+(y-q*Math.cos(a)).toFixed(1)}return`<path d="${d}z" ${W1} opacity="${o}" stroke="#fff" stroke-width="${R*.22}" stroke-linejoin="round"/><path d="${d}z" fill="none" stroke="#000" stroke-width="2" opacity=".12" transform="translate(${x} ${y}) scale(.6) translate(${-x} ${-y})"/>`};
const tw=(x,y,r,o=.6)=>`<path d="M${x} ${y-r}L${x+r*.2} ${y-r*.2} ${x+r} ${y} ${x+r*.2} ${y+r*.2} ${x} ${y+r} ${x-r*.2} ${y+r*.2} ${x-r} ${y} ${x-r*.2} ${y-r*.2}z" ${W1} opacity="${o}"/>`;
const he=(x,y,k,o,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" opacity="${o}"><path d="M0 10C-24-6-13-22 0-11C13-22 24-6 0 10z" ${W1}/><path d="M-10-8q2-5 6-4" fill="none" stroke="#000" stroke-width="1.500" opacity=".25"/></g>`;
const sq=[];for(let y=0;y<6;y++)for(let x=0;x<6;x++)if((x+y)%2)sq.push(`<path d="M${x*25} ${y*25}h25v25h-25z" fill="#000" opacity=".2"/>`);
const blob=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-15-4C-12-17 9-18 14-7C10-10-3-11-7-3zM15 1C17 13 5 18-4 14C5 13 9 8 8 1zM-10 12C-18 9-18 2-15 0C-14 5-11 7-7 8z" fill="#000" opacity=".42"/><circle r="6" ${W1} opacity=".13"/></g>`;
const bub=(x,y,q)=>`<circle cx="${x}" cy="${y}" r="${q}" ${W1} opacity=".14"/><circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#fff" opacity=".35" stroke-width="2"/><path d="M${x-q*.55} ${y-q*.3}a${q*.65} ${q*.65} 0 0 1 ${q*.5}-${q*.35}" fill="none" stroke="#fff" stroke-width="${q*.16}" stroke-linecap="round" opacity=".7"/>`;
const ch=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" ${W1} opacity=".22"/><circle r="22" fill="none" stroke="#fff" stroke-width="2" opacity=".16"/></g>`;
return{stars:st(38,40,25,.2,.2)+st(112,112,30,.13,-.25)+st(116,30,12,.3,.4)+st(34,118,14,.26,-.1)+tw(76,76,11)+tw(142,68,6)+tw(72,140,7),
hearts:he(40,44,1.9,.24,-14)+he(112,112,2.300,.15,12)+he(114,34,.9,.34,20)+he(36,118,1.100,.28,-24)+tw(76,78,9)+tw(140,72,5),
checker:sq.join(''),leopard:blob(30,28,0)+blob(88,20,70)+blob(130,62,150)+blob(62,74,200)+blob(22,112,100)+blob(98,118,20)+blob(136,132,260),
bubbles:bub(42,46,28)+bub(110,106,34)+bub(116,34,14)+bub(34,116,16)+bub(74,82,7)+bub(74,18,9),
plaid:'<path d="M20 0h34v150h-34zM96 0h34v150h-34z" fill="#000" opacity=".17"/><path d="M0 20h150v34h-150zM0 96h150v34h-150z" fill="#000" opacity=".17"/><path d="M36 0h3v150h-3zM112 0h3v150h-3zM0 36h150v3h-150zM0 112h150v3h-150z" fill="#fff" opacity=".4"/>',
space:Array.from({length:44},(_,i)=>`<circle cx="${(i*67+13)%150}" cy="${(i*41+i*i*7)%150}" r="${.6+i%4*.45}" ${W1} opacity="${.35+i%5*.13}"/>`).join('')+tw(46,52,13,.8)+tw(118,108,9,.8)+ch(112,34),plain:''}})();
let pk='';const paper=()=>{const k=PAPER[P().paper]!=null?P().paper:'stars';if(k!=pk)$('arch').innerHTML=PAPER[pk=k]};
const APPS={ig:'Instagram',tt:'TikTok',sc:'Snapchat',dc:'Discord',x:'X',yt:'YouTube',fb:'Facebook'};
const HLA=['ig','tt','fb'],WORDY=a=>a=='x'||a=='fb';
const toast=m=>{$('toast').textContent=m;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2600)};

/* ---------- images ---------- */
const imgs=new Map(), urls=new Map();let idb=null;
const openDB=()=>DESK?Promise.resolve(DESK.db):new Promise(r=>{try{const q=indexedDB.open('facade',1);q.onupgradeneeded=()=>{q.result.createObjectStore('img');q.result.createObjectStore('kv')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const tx=(s,m,f)=>DESK?Promise.resolve(f(DESK.store(s))):new Promise((r,j)=>{if(!idb)return r(null);try{const t=idb.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)}catch(e){j(e)}});
const url=id=>{if(!id)return'';return urls.get(id)||''};
const pic=id=>imgs.get(id)||null;
const loadUrl=(id,u)=>new Promise(r=>{const i=new Image();i.onload=()=>{imgs.set(id,i);urls.set(id,u);r(true)};i.onerror=()=>r(false);i.src=u});
async function addFile(f,o=f){
 const u=URL.createObjectURL(f),i=new Image();
 try{try{await new Promise((r,j)=>{i.onload=r;i.onerror=j;i.src=u})}catch(e){const t=f===o&&await DESK?.convert(f);if(t)return addFile(t,o);throw e}
  const s=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*s|0);c.height=Math.max(1,i.naturalHeight*s|0);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
  const id='u'+uid(),d=c.toDataURL('image/jpeg',.88);await loadUrl(id,d);tx('img','readwrite',o=>o.put(d,id)).catch(()=>toast('This browser is out of space, so that photo won’t be remembered.'));DESK?.original(id,o);return id
 }catch{return null}finally{URL.revokeObjectURL(u)}}
const slot=(id,x=50,y=50,z=1)=>({id,x,y,z});

/* ---------- profiles ---------- */
const HUE='#2743c9';
const SOLO=['name','user','bio','avatar','hl','theme','view','time'],APPK=['ig','tt','sc','dc','x','yt','fb'];
const solo=p=>({on:true,...structuredClone(Object.fromEntries(SOLO.map(k=>[k,(p||{name:'',user:'',bio:'',avatar:null,hl:[],theme:'dark',view:'me',time:'11:00'})[k]])))});
const blank=n=>({v:2,stories:{ig:[],tt:[],fb:[]},id:uid(),label:'Profile '+n,color:HUE,theme:'dark',view:'me',time:'11:00',name:'',user:'',bio:'',avatar:null,photos:[],hl:[],own:Object.fromEntries(APPK.map(a=>[a,solo()])),
 ig:{posts:'',followers:'0',following:'0',lock:false,ring:'auto',note:'',noteSub:'',music:'',musicSub:''},
 tt:{following:'0',followers:'0',likes:'0',pron:'',note:'',ring:'auto',banner:null},
 sc:{followers:'0',loc:'',chip:'',banner:null,color:'#1e1f24'},
 dc:{pron:'',status:'',dot:'online',tag:'',badges:'',orbs:'',since:'',custom:false,nameColor:'#ffffff',nameColor2:'#ffffff',nameFx:'glow',btn:'#5562ea',ban:'#5b6070',deco:'',fx:'none',banner:null,color:'#2b2d34',color2:'#16171b'},
 x:{following:'0',followers:'0',joined:'',loc:'',banner:null,posts:[]},
 yt:{followers:'0',pron:'',link:'',banner:null},
 fb:{followers:'0',work:'',school:'',lives:'',from:'',rel:'',ring:'auto',banner:null},posts:{ig:[],tt:[],sc:[],yt:[],fb:[]},auto:true,paper:'stars'});
const mk=(img,o={})=>({pid:uid(),img,text:'',likes:'',com:'',rep:'',views:'',date:'',snd:'',pin:false,hide:false,...o});
const base=a=>a=='x'?'x.posts':'posts.'+a, list=a=>get(base(a)), plist=(p,a)=>{const L=(a=='x'?p.x.posts:p.posts[a]).filter(o=>!o.hide),X=EXT?.planned(p,a,sec);if(!X?.length)return L;const i=L.findIndex(o=>!o.pin);L.splice(i<0?L.length:i,0,...X);return L};
/* profiles saved by the first version: drop its placeholder art and untouched presets */
const OLD=['velvet.fang','marigold.saint','nightfern.cam','wisteria.void'];
function clean(j){const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;for(const p of j.sets){p.photos??=[];p.hl??=[];p.own??={};p._old=!p.posts}const bad=q=>q&&typeof q=='object'&&String(q.id).startsWith('s-');
 for(const p of j.sets){p.photos=p.photos.filter(q=>!bad(q));if(bad(p.avatar))p.avatar=null;for(const h of p.hl)if(bad(h.img))h.img=null;for(const k of['tt','sc','dc','x'])if(bad(p[k].banner))p[k].banner=null;for(const o of p.x.posts)if(bad(o.img))o.img=null;for(const o of Object.values(p.own))if(bad(o.avatar))o.avatar=null}
 for(const p of j.sets){const d=blank(1);if(p.dc?.custom&&!p.dc.btn){p.dc.btn=mix(hex(p.dc.color,'#2b2d34'),'#ffffff',.28);p.dc.ban=p.dc.nameColor}for(const k of APPK)p[k]={...d[k],...p[k]};p.auto??=true;p.paper??='stars';
  if(!p.posts){p.posts={};for(const a of['ig','tt','sc'])p.posts[a]=p.photos.map(q=>mk(slot(q.id,q.x,q.y,q.z),{text:a=='sc'?q.cap||'':'',views:q.views||'',pin:!!q.pin}))}for(const a of['yt','fb'])p.posts[a]??=[];p.x.posts=p.x.posts.map(o=>mk(o.img||null,o))}
 for(const p of j.sets){p.color=hex(p.color,HUE);p.sc.color=hex(p.sc.color,'#1e1f24');p.dc.color=hex(p.dc.color,'#2b2d34');p.dc.color2=hex(p.dc.color2,'#16171b');p.dc.nameColor=hex(p.dc.nameColor,'#ffffff')}
 j.sets=j.sets.filter(p=>!p._old||!OLD.includes(p.user)||JSON.stringify(p).includes('"id":"u'));if(!j.sets.length)j.sets=[blank(1)];for(const p of j.sets)delete p._old;
 // before 1.2 apps shared these, so give each app its own copy of what it was showing
 for(const p of j.sets){p.theme??='dark';p.view??='me';p.time??='11:00';for(const a of APPK){const o=p.own[a]||={};if(p.v!==2){const was=o.on?o:{};p.own[a]={...solo(p),...Object.fromEntries(['name','user','bio','avatar'].filter(k=>k in was).map(k=>[k,was[k]]))}}else{for(const k of SOLO)if(o[k]===undefined)o[k]=structuredClone(k in p?p[k]:null);if(!Array.isArray(o.hl))o.hl=[];o.on=o.on!==false}p.v=2}if(!p.stories&&p.own.dc.theme=='light')p.own.dc.theme='ash';const sid=/^\w{1,40}$/;p.stories=Object.assign({ig:[],tt:[],fb:[]},p.stories);for(const a of HLA)p.stories[a]=p.stories[a].filter(s=>s&&sid.test(s.sid));for(const o of[p,...Object.values(p.own)])for(const h of o.hl)h.s=(Array.isArray(h.s)?h.s:[]).filter(q=>sid.test(q));for(const k of['plan','snips','clips'])if(p[k])p[k]=Array.isArray(p[k])?p[k].filter(o=>o&&sid.test(o.id)):[];for(const k of['btn','ban','nameColor2'])p.dc[k]=hex(p.dc[k],k=='btn'?'#5562ea':k=='ban'?'#5b6070':'#ffffff')}
 return j}
let VIEWA=[],sv=null,ssel=null,pg=0,tryit=false,aim=null,live=null,sound=false;
let S={sets:[blank(1)],cur:0,app:'ig'}, sec='home', psel=null, op=null, hits=[], fut=[], sel=-1, hist=[], last=0, lastField='name', timer=0;
const P=()=>S.sets[S.cur];
const get=(p,o=P())=>p.split('.').reduce((a,k)=>a?.[k],o);
const put=(p,v)=>{const k=p.split('.'),e=k.pop();let o=P();for(const q of k)o=o[q]??={};o[e]=v};
function commit(force){const n=Date.now();if(force||n-last>900){fut=[];hist.push(JSON.stringify(S));if(hist.length>30)hist.shift();}last=n}
let onSave=null;function save(){if(VIEW)return;onSave?.();clearTimeout(timer);timer=setTimeout(()=>tx('kv','readwrite',o=>o.put(JSON.stringify(S),'state')).catch(()=>{}),250)}
const src=(p,a)=>p.own[a]?.on?p.own[a]:p, mine=()=>src(P(),S.app);
const V=(p,a)=>k=>src(p,a)[k]||(k=='name'?'Your name':k=='user'?'username':'');

/* ---------- canvas helpers ---------- */
let c,FF='';const SYS='-apple-system,"SF Pro Text",system-ui,Roboto,"Segoe UI","Noto Sans","DejaVu Sans","FreeSerif","Apple Color Emoji","Noto Color Emoji",sans-serif';
let TRK=0,igT=null;
const face=a=>{FF=a=='sc'?'"Avenir Next",'+SYS:SYS;TRK=0;if(a=='ig'){if(igT==null){c.font='400 100px '+SYS;if('letterSpacing'in c)c.letterSpacing='0px';igT=Math.max(-.02,Math.min(.03,(400-c.measureText('followers').width)/900))}TRK=igT}};
const seg=window.Intl?.Segmenter?new Intl.Segmenter():null, chars=s=>seg?[...seg.segment(s)].map(q=>q.segment):[...s];
const font=(s,w)=>{c.font=`${w} ${s}px ${FF}`;if('letterSpacing'in c)c.letterSpacing=TRK*s+'px'}, mw=(t,s,w=400)=>(font(s,w),c.measureText(t).width);
function fit(t,s,w,max){t=String(t??'');if(mw(t,s,w)<=max)return t;const a=chars(t);while(a.length&&mw(a.join('')+'…',s,w)>max)a.pop();return a.join('')+'…'}
function T(t,x,y,s,w,col,al='left',max=0){t=String(t??'');if(max)t=fit(t,s,w,max);font(s,w);c.fillStyle=col;c.textAlign=al;c.fillText(t,x,y);return c.measureText(t).width}
function wrap(t,s,w,max){const out=[];for(const ln of String(t??'').split('\n')){let cur='';for(let wd of ln.split(' ')){const tr=cur?cur+' '+wd:wd;if(mw(tr,s,w)<=max){cur=tr;continue}if(cur)out.push(cur);cur='';for(const ch of chars(wd)){if(mw(cur+ch,s,w)>max){out.push(cur);cur=''}cur+=ch}}out.push(cur)}return out}
function para(t,x,y,s,lh,max,col,w=400){if(!t)return y;for(const l of wrap(t,s,w,max)){T(l,x,y,s,w,col);y+=lh}return y}
function RR(x,y,w,h,r,fill,st,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
function O(x,y,r,fill,st,lw=4){c.beginPath();c.arc(x,y,r,0,7);if(fill){c.fillStyle=fill;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
// only draw what's on screen, and use small copies in grids: keeps typing fast with hundreds of photos
let CY0=-1e9,CY1=1e9,y0=0;const within=(a,b,f)=>{const o=[CY0,CY1];CY0=a;CY1=b;try{return f()}finally{[CY0,CY1]=o}};
const minis=new Map();function mini(i,id){const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height,k=600/Math.min(iw,ih);if(k>=.85)return i;let m=minis.get(id);if(!m){m=document.createElement('canvas');m.width=iw*k|0;m.height=ih*k|0;const g=m.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,m.width,m.height);minis.set(id,m)}return m}
function IMG(s,x,y,w,h,r=0,ph='#555'){if(y+h<CY0||y>CY1)return;c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();let i=s&&pic(s.id);if(live&&!live.none&&s?.v===live.v&&live.el.readyState>1&&w>500)i=live.el;else if(i&&w<=400&&(s.z||1)<=1.300)i=mini(i,s.id);if(!i){c.fillStyle=s?'#23304f':ph;c.fillRect(x,y,w,h);if(s&&w>200){IC('image',x+w/2,y+h/2-26,Math.min(90,w*.22),'#c3cee0',1.500);T('On your other',x+w/2,y+h/2+52,32,500,'#c3cee0','center',w-20);T('device',x+w/2,y+h/2+92,32,500,'#c3cee0','center',w-20)}}else{const iw=i.videoWidth||i.naturalWidth||i.width,ih=i.videoHeight||i.naturalHeight||i.height,k=Math.max(w/iw,h/ih)*(s.z||1);c.drawImage(i,x+(w-iw*k)*(s.x??50)/100,y+(h-ih*k)*(s.y??50)/100,iw*k,ih*k)}c.restore()}
const AV=(s,x,y,r)=>{IMG(s,x-r,y-r,2*r,2*r,r,'#6d6d74');if(!s||!pic(s.id))IC('person',x,y,r*1.2,'#ddd')};
const fade=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,y0,W,y1-y0)};
const I={plus:'M12 4v16M4 12h16',lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',down:'M5 9l7 7 7-7',right:'M9 5l7 7-7 7',back:'M15 4l-8 8 8 8',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5L5 19',
repost:'M4 12V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 12v3a3 3 0 0 1-3 3H6M9 21l-3-3 3-3',tag:'M5 6h4l3-3 3 3h4v15H5zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M7.5 20.5c.8-5 8.2-5 9 0',
home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',play:'M4 5h16v14H4zM10 9l5 3-5 3z',tri:'M7 4l13 8-13 8z',send:'M3 5h18l-8 16-3-9zM10 12L21 5',search:'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M15.5 15.5L21 21',
useradd:'M14 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M7.5 20c0-7 13-7 13 0zM5 7v6M2 10h6',share:'M13 5l8 7-8 7v-4c-6 0-8 2-10 5 0-7 4-11 10-11z',pencil:'M4 20l1-5L16 4l4 4L9 19z',
gear:'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14',
heart:'M12 20C2 13 3 5 8 5c2 0 3.300 1 4 2.500C12.700 6 14 5 16 5c5 0 6 8-4 15z',save:'M6 3h12v18l-6-5-6 5z',chat:'M12 4c11 0 11 14 0 14-1 0-2 0-3-.4L5 21v-5C1 12 4 4 12 4z',bell:'M5 17h14c-3-3 0-12-7-12S8 14 5 17zM10 20h4',up:'M12 15V3M7 8l5-5 5 5M4 14v7h16v-7',
stack:'M8 8h12v12H8zM16 8V4H4v12h4',like:'M7 11v9H4v-9zM7 11l4-8c2 0 3 1 2.500 4L13 9h6c2 0 2 2 1.500 4l-1.500 5c-.5 1.500-1 2-3 2H7',bag:'M5 8h14l1 12H4zM9 8c0-5 6-5 6 0',brief:'M4 8h16v11H4zM9 8V5h6v3',cap:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',globe:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',chart:'M4 4h16v16H4zM8.500 16v-4M12 16V8.500M15.500 16v-2.500',list:'M3 6h18M3 12h18M3 18h9M17 15l5 3-5 3z',people:'M12 9a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600M6.500 21c0-6 11-6 11 0M7.600 10.500A2.600 2.600 0 1 1 9 6M16.400 10.500A2.600 2.600 0 1 0 15 6M1.500 17c0-2.500 1.500-4 4-4M22.500 17c0-2.500-1.500-4-4-4',cal:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',board:'M4 4h4v16H4zM10 4h4v11h-4zM16 4h4v7h-4z',quote:'M5 6h14v10h-8l-4 4v-4H5z',camera:'M3 8h4l2-3h6l2 3h4v11H3zM12 9.500a3.800 3.800 0 1 1 0 7.600 3.800 3.800 0 0 1 0-7.600',dots:'M5 12h.01M12 12h.01M19 12h.01',image:'M4 4h16v16H4zM4 16l5-5 8 8M15 7.500a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3',cols:'M5 5v5M12 5v5M19 5v5M5 14v5M12 14v5M19 14v5',person:'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4 21c0-9 16-9 16 0z',
cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',note:'M5 4h14v16H5zM8 9h8M8 13h5',drop:'M12 3c8 9 7 18 0 18S4 12 12 3zM9 15c.5 1.500 1.500 2 3 2',star:'M12 3l2.500 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z',shop:'M4 10l1-6h14l1 6zM5 10v10h14V10M10 20v-6h4v6',pin:'M9 3h6l-1 7 4 4H6l4-4zM12 14v7',place:'M12 21C5 13 5 3 12 3s7 10 0 18zM12 8a2 2 0 1 1 0 4 2 2 0 0 1 0-4',music:'M9 18V5l10-2v13M6.500 15.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5M16.500 13.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5',smile:'M4 4h16v10l-6 6H4zM14 20v-6h6M9 9v1M15 9v1'};
function IC(n,x,y,s,col,lw=2,fill){c.save();c.translate(x-s/2,y-s/2);c.scale(s/24,s/24);const p=new Path2D(I[n]);c.lineWidth=n=='dots'?4:lw;c.lineCap=c.lineJoin='round';c.strokeStyle=col;if(fill||n=='person'){c.fillStyle=col;c.fill(p)}c.stroke(p);c.restore()}
function emptyArt(x,y){c.save();c.translate(x,y);c.lineJoin='round';const card=(dx,dy,a,bg,f)=>{c.save();c.translate(dx,dy);c.rotate(a);RR(-92,-112,184,224,16,'#f5f7f9','#0c1014',5);RR(-76,-96,152,150,8,bg,'#0c1014',4);f();c.restore()};
 card(-86,12,-.2,'#ff8f3f',()=>{O(26,-50,24,'#ffe08a','#0c1014',4);c.beginPath();c.moveTo(-76,30);c.lineTo(-30,-24);c.lineTo(8,18);c.lineTo(34,-8);c.lineTo(76,34);c.lineTo(76,54);c.lineTo(-76,54);c.closePath();c.fillStyle='#8c3b1e';c.fill();c.strokeStyle='#0c1014';c.lineWidth=4;c.stroke()});
 card(86,-4,.17,'#4a5df9',()=>{c.save();c.translate(0,-20);c.scale(5.200,5.200);c.translate(-12,-12);const h=new Path2D(I.heart);c.fillStyle='#ff6fa3';c.fill(h);c.strokeStyle='#0c1014';c.lineWidth=.8;c.stroke(h);c.restore()});c.restore()}
function gridIc(x,y,col){c.fillStyle=col;for(let i=0;i<9;i++){c.beginPath();c.roundRect(x-27+i%3*20,y-32+(i/3|0)*23,14,18,3);c.fill()}}
const hit=(x,y,w,h,k)=>hits.push([x,y,w,h,k]);
/* trying it out: likes, follows and tabs you can press. None of it is saved */
const U={like:new Set,save:new Set,fol:new Set,tab:{}},isT=()=>tryit||!!VIEW,tap=(x,y,w,h,k)=>{if(isT())hits.push([x,y,w,h,'u:'+k])};
const lk=o=>isT()&&U.like.has(o.pid),sd=o=>isT()&&U.save.has(o.pid),fo=(p,a)=>isT()&&U.fol.has(p.id+a),tb_=a=>isT()?U.tab[a]||0:0;
const inc=(n,on)=>{if(!on)return n;const t=String(n??'').trim();return!t?'1':/^[\d,]+$/.test(t)?(+t.replace(/,/g,'')+1).toLocaleString('en-US'):n};
const none_=(t,y,col)=>{T(t,590,y+230,52,600,col,'center',1000);return y+900};
const shots=(L,y)=>{L.forEach((m,i)=>IMG(m,i%3*394,y+(i/3|0)*394,391,391,0,'#3c4148'));return y+Math.ceil(L.length/3)*394+280};
const under=(x,w,y,col)=>{c.fillStyle=col;c.fillRect(x,y,w,6)};

/* ---------- the profiles, in 1179px screenshot units ---------- */
const D={
ig(p){const z=src(p,'ig');const ps=plist(p,'ig'),v=V(p,'ig'),q=p.ig,me=z.view=='me',dk=z.theme=='dark',bg=dk?'#0c1014':'#fff',ink=dk?'#f7f9fa':'#0c1014',sub=dk?'#a5adb5':'#6a727a',btn=dk?'#2a2e34':'#eef0f2',ring=dk?'#59626d':'#c9ced4';
 c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IC(me?'plus':'back',114,253,68,ink);IC(me?'menu':'dots',1065,253,68,ink);if(!me)IC('bell',903,253,68,ink);
 const u=fit(v('user'),56,700,620),uw=mw(u,56,700),ux=590-uw/2;if(q.lock&&me)IC('lock',ux-36,251,54,ink);T(u,ux,272,56,700,ink);if(me)IC('down',ux+uw+38,254,36,ink,3);
 RING(ringOf(p,'ig'),177,540,144,10,ring);AV(v('avatar'),177,540,129);hit(28,480,300,220,'f:ig.note');hit(28,470,300,225,'slot:'+(p.own.ig?.on?'own.ig.':'')+'avatar');hit(52,351,282,119,'f:ig.note');hit(360,400,780,66,'f:name');hit(360,185,460,140,'f:user');if(me){O(273,637,45,bg);O(273,637,33,ink);IC('plus',273,637,40,bg,3.500)}
 if(q.note||q.noteSub){const b=dk?'#2e3238':'#eceff1';O(108,468,22,b);O(119,503,9,b);RR(52,351,282,119,48,b,dk?'#484d54':'#d8dcdf',2);const mu=q.noteSub;T(q.note,mu?205:193,mu?402:422,33,600,ink,'center',mu?190:240);if(mu){c.fillStyle=ink;[14,24,18].forEach((h,i)=>c.fillRect(80+i*9,391-h/2,5,h));T(mu,193,441,32,400,sub,'center',230)}}
 T(v('name'),372,452,46,600,ink,'left',760);
 [[q.posts||ps.length,'posts',372],[inc(q.followers,fo(p,'ig')),'followers',587],[q.following,'following',877]].forEach(([n,l,x])=>{hit(x-10,490,220,125,'f:ig.'+l);T(n,x,541,52,600,ink,'left',200);T(l,x,600,48,400,ink)});
 let y=para(v('bio'),48,750,48,60,1083,ink);hit(30,700,1120,Math.max(40,y-745),'f:bio');if(!v('bio'))y=720;
 if(q.music||q.musicSub){const a=fit(q.music,42,600,500),aw=mw(a,42,600),b=fit(q.musicSub,42,400,320),bw=mw(b,42),w=100+aw+(b?bw+14:0);RR(48,y-6,w,70,35,null,dk?'#2a2f36':'#d8dcdf');IC('tri',90,y+29,34,ink,2.500);T(a,120,y+44,42,600,ink);if(b)T(b,134+aw,y+44,42,400,ink);y+=100}else y-=6;
 const bt=(x,w,t,f=btn,k=ink)=>{RR(x,y,w,96,24,f);T(t,x+w/2,y+65,48,600,k,'center')};
 if(me){bt(48,478,'Edit profile');bt(542,478,'Share profile');RR(1035,y,96,96,24,btn);IC('useradd',1083,y+48,52,ink)}else{fo(p,'ig')?bt(48,533,'Following'):bt(48,533,'Follow','#4a5df9','#fff');bt(598,533,'Message');tap(48,y,533,96,'fol')}
 y+=150;let hx=153;if(me){O(hx,y+96,92,null,dk?'#25292d':'#dfe3e6',7);IC('plus',hx,y+96,80,ink,1.800);T('New',hx,y+237,36,400,ink,'center');hit(hx-100,y,215,250,'newhl');hx+=246}
 for(const h of z.hl){hit(hx-100,y,215,250,'hl:'+z.hl.indexOf(h));O(hx,y+96,91,null,ring,10);AV(cover(p,h),hx,y+96,76);T(h.label,hx,y+237,36,400,ink,'center',225);hx+=246}
 if(me||z.hl.length)y+=330;const tk=tb_('ig');gridIc(197,y+30,tk?sub:ink);IC('repost',590,y+30,74,tk==1?ink:sub);IC('tag',983,y+30,74,tk==2?ink:sub);under(100+tk*393,192,y+90,ink);for(let i=0;i<3;i++)tap(i*393,y-30,393,130,'tab:'+i);y+=100;if(tk)return none_(tk==1?'No reposts yet':'No tagged photos yet',y,ink);
 if(!ps.length){hit(0,y+60,W,520,'newpost');if(me){emptyArt(590,y+230);T('Create your first post',590,y+470,60,700,ink,'center');T('Give this space some love.',590,y+540,46,400,sub,'center');RR(420,y+590,340,100,26,'#4a5df9');T('Create',590,y+657,48,600,'#fff','center')}else{O(590,y+230,105,null,ink,6);IC('camera',590,y+230,112,ink,1.500);T('No posts yet',590,y+430,60,700,ink,'center')}return y+800}
 ps.forEach((o,i)=>{const s=o;const x=i%3*394,yy=y+(i/3|0)*525;IMG(o.img,x,yy,391,522,0,'#3c4148');hit(x,yy,391,522,'post:'+o.pid);if(s.pin)IC('pin',x+345,yy+46,48,'#fff',2,1);badge(o,x+345,yy+46)});return y+Math.ceil(ps.length/3)*525+280},
tt(p){const z=src(p,'tt');const ps=plist(p,'tt'),v=V(p,'tt'),q=p.tt,me=z.view=='me',dk=z.theme=='dark',bg=dk?'#000':'#fff',ink=dk?'#f6f6f6':'#161823',sub=dk?'#8f8f8f':'#75767d',ln=dk?'#2e2e2e':'#dcdcde';
 c.fillStyle=bg;c.fillRect(0,0,W,30000);const has=q.banner&&pic(q.banner.id);if(has){IMG(q.banner,0,0,W,400);fade(120,401,bg+(bg.length==4?'0':'00'),bg)}
 const top=(n,x)=>{if(has)O(x,243,46,'#0006');IC(n,x,243,60,has?'#fff':ink)};top(me?'pencil':'back',87);if(me)top('useradd',972);top(me?'menu':'share',1097);
 const nw=T(v('name'),50,418,72,700,ink,'left',700);if(me)IC('down',50+nw+42,398,34,ink,3.500);T('@'+v('user'),50,485,42,500,sub,'left',740);
 hit(843,470,300,190,'slot:'+(p.own.tt?.on?'own.tt.':'')+'avatar');hit(840,310,320,160,'f:tt.note');hit(0,0,W,180,'slot:tt.banner');hit(40,340,760,90,'f:name');hit(40,440,760,60,'f:user');AV(v('avatar'),987,513,144);{const k=ringOf(p,'tt');k=='new'?O(987,513,150,null,'#2bd0df',8):k=='close'?O(987,513,150,null,'#3ecf62',8):k=='none'?0:O(987,513,144,null,ln,3)}if(me){O(1095,621,44,bg);O(1095,621,36,'#4fb9e3');IC('plus',1095,621,46,'#fff',3.500)}
 if(q.note){const L=wrap(q.note,38,400,240).slice(0,2),w=Math.max(...L.map(l=>mw(l,38)))+52,h=L.length*50+40,b=dk?'#3a3a3a':'#ededef',x=Math.min(987-w/2,1160-w);O(945,327+141-4,18,b);O(957,493,8,b);RR(x,468-h,w,h,40,b);L.forEach((l,i)=>T(l,x+w/2,468-h+54+i*50,38,400,dk?'#ddd':'#333','center'))}
 let x=50;for(const[n,l]of[[q.following,'Following'],[inc(q.followers,fo(p,'tt')),'Followers'],[q.likes,'Likes']]){hit(x-10,540,240,115,'f:tt.'+l.toLowerCase());T(n,x,590,52,700,ink);T(l,x,641,42,400,sub);x+=Math.max(mw(n,52,700),mw(l,42))+74}
 let y=752;if(q.pron){T(q.pron,50,y,40,400,sub,'left',700);y+=56}const yb=y;y=para(v('bio'),50,y,42,54,1040,ink);hit(30,yb-45,1100,Math.max(50,y-yb),'f:bio');y+=20;
 if(me){RR(48,y-20,250,92,46,null,ln);IC('star',98,y+26,44,'#ee5a7c',2,1);T('Studio',134,y+41,42,600,ink)}else{{const f=fo(p,'tt');RR(48,y-20,640,100,18,f?dk?'#2a2a2a':'#efeff0':'#ea435a');T(f?'Following':'Follow',368,y+45,44,600,f?ink:'#fff','center');tap(48,y-20,640,100,'fol')}RR(706,y-20,425,100,18,dk?'#2a2a2a':'#efeff0');T('Message',918,y+45,44,600,ink,'center')}
 y+=108;let hx=141;const sq=(X,col)=>RR(X-88,y,176,176,64,null,col,6);
 if(me){sq(hx,dk?'#333':'#dadadd');IC('plus',hx,y+88,58,ink,2.500);T('New',hx,y+222,38,400,ink,'center');hit(hx-100,y,215,235,'newhl');hx+=234}
 for(const h of z.hl){hit(hx-100,y,215,235,'hl:'+z.hl.indexOf(h));sq(hx,dk?'#555':'#c4c4c8');IMG(cover(p,h),hx-72,y+16,144,144,52);T(h.label,hx,y+222,38,400,ink,'center',215);hx+=234}
 if(me||z.hl.length)y+=290;['cols','smile','lock','repost','save','heart'].forEach((n,i)=>{if(me||n!='lock'){IC(n,[122,320,499,680,860,1041][i],y+50,66,i==tb_('tt')?ink:sub);tap([122,320,499,680,860,1041][i]-85,y,170,110,'tab:'+i)}});const tk=tb_('tt');if(me)IC('down',172,y+52,26,ink,4);under([122,320,499,680,860,1041][tk]-56,tk?112:144,y+104,ink);c.fillStyle=ln;c.fillRect(0,y+110,W,2);y+=112;if(tk)return none_(['','No featured videos yet','Private videos stay private','No reposts yet','No saved videos yet','No liked videos yet'][tk],y,ink);
 if(!ps.length){hit(0,y+60,W,480,'newpost');IC(me?'image':'play',590,y+210,150,sub,1.300);T(me?'Share your daily routine':'No videos yet',590,y+370,54,600,ink,'center');if(me){RR(451,y+420,277,96,48,'#ea435a');T('Upload',590,y+484,46,600,'#fff','center')}return y+960}
 ps.forEach((o,i)=>{const s=o;const X=i%3*394,Y=y+(i/3|0)*525;IMG(o.img,X,Y,391,522,0,'#3c4148');hit(X,Y,391,522,'post:'+o.pid);if(media(o).length>1)badge(o,X+345,Y+42);if(s.pin){RR(X+14,Y+14,136,48,8,'#ea435a');T('Pinned',X+82,Y+48,34,600,'#fff','center')}if(s.views){c.save();c.beginPath();c.rect(X,Y,391,522);c.clip();const g=c.createLinearGradient(0,Y+400,0,Y+522);g.addColorStop(0,'#0000');g.addColorStop(1,'#0009');c.fillStyle=g;c.fillRect(X,Y+400,391,122);c.restore();IC('tri',X+34,Y+487,30,'#fff',2.500);T(s.views,X+60,Y+500,38,600,'#fff')}});return y+Math.ceil(ps.length/3)*525+270},
sc(p){const z=src(p,'sc');const ps=plist(p,'sc'),v=V(p,'sc'),q=p.sc,me=z.view=='me',bg=q.color||'#432610';c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IMG(q.banner,0,0,W,925,0,'#6a6a72');fade(0,200,'#0005','#0000');fade(560,925,'#0000','#000a');
 const cb=(n,x)=>{O(x,254,60,'#0005','#fff5',2);IC(n,x,254,62,'#fff')};cb('back',105);RR(507,195,328,127,63,'#0005','#fff5',2);IC('share',594,258,68,'#fff');T('Share',652,277,52,600,'#fff');if(me){cb('pencil',924);cb('gear',1074)}else cb('dots',1074);
 hit(0,0,W,925,'slot:sc.banner');hit(48,420,258,258,'slot:'+(p.own.sc?.on?'own.sc.':'')+'avatar');hit(30,720,1100,85,'f:name');hit(30,815,1100,65,'f:user');AV(v('avatar'),177,549,129);if(me){O(264,636,41,'#fffc3d');IC('plus',264,636,54,'#000',3)}
 T(v('name'),48,784,66,700,'#fff','left',1080);T(v('user')+(q.followers?' · '+q.followers+' Followers':''),48,862,44,500,'#ffffffcc','left',1080);
 let y=973;if(me){RR(48,y,1083,132,66,'#ffffff26');RR(596,y+11,523,110,55,'#0007');T('My Account',322,y+82,45,600,'#ffffff80','center');T('Public Profile',857,y+82,45,600,'#fff','center');y+=182}else{{const f=fo(p,'sc');RR(48,y,533,116,58,f?'#ffffff26':'#fffc3d');T(f?'Added':'Add',314,y+76,48,700,f?'#fff':'#000','center');tap(48,y,533,116,'fol')}RR(598,y,533,116,58,'#ffffff26');T('Chat',864,y+76,48,700,'#fff','center');y+=166}
 for(const[t,n]of[[q.loc,'place'],[q.chip,'star']])if(t){const s=fit(t,43,400,940),w=mw(s,43)+92;RR(46,y,w,78,39,'#0003','#ffffff2a');IC(n,82,y+39,40,'#ffffffb0',2);T(s,112,y+54,43,400,'#ffffffb8');y+=106}
 if(v('bio')){{const yb=y;y=para(v('bio'),48,y+56,44,57,1083,'#fff')+20;hit(30,yb,1120,y-yb,'f:bio')}}else y+=20;
 c.fillStyle='#0009';c.fillRect(0,y,W,123);[['Stories',142],['Spotlight',431],['Reposts',732],[me?'Insights':'Lenses',1016]].forEach(([t,x],i)=>{T(t,x,y+76,50,600,i==tb_('sc')?'#fff':'#ffffff80','center');tap(x-145,y,290,123,'tab:'+i)});under([13,300,602,886][tb_('sc')],261,y+118,'#fff');y+=124;if(tb_('sc'))return none_(['','No Spotlights yet','No reposts yet',me?'No insights yet':'No Lenses yet'][tb_('sc')],y,'#ffffffb0');
 if(!ps.length){hit(0,y,W,500,'newpost');T('No stories yet',590,y+220,50,600,'#ffffffb0','center');return y+800}
 ps.forEach((o,i)=>{const s=o;const X=i%3*395,Y=y+(i/3|0)*677;IMG(o.img,X,Y,389,671,0,'#3c4148');hit(X,Y,389,671,'post:'+o.pid);c.save();c.beginPath();c.rect(X,Y,389,671);c.clip();const g=c.createLinearGradient(0,Y+430,0,Y+671);g.addColorStop(0,'#0000');g.addColorStop(1,'#000b');c.fillStyle=g;c.fillRect(X,Y+430,389,241);if(s.text){const L=wrap(s.text,46,700,350).slice(-2);L.forEach((l,j)=>T(l,X+19,Y+636-(L.length-1-j)*60,46,700,'#fff'))}c.restore();if(s.pin)IC('pin',X+46,Y+46,54,'#fff',2,1)});return y+Math.ceil(ps.length/3)*677+(me?250:80)},
dc(p){const z=src(p,'dc');const v=V(p,'dc'),q=p.dc,me=z.view=='me',[a,b,nc0]=dcCol(p),nc=readable(nc0,a),lt=lum(mix(a,b,.35))>.36,ink=lt?'#17181c':'#ffffff',al=h=>ink+h,cd=lt?'#0000000f':'#ffffff1c';c.fillStyle='#000';c.fillRect(0,0,W,30000);
 c.save();c.beginPath();c.roundRect(0,178,W,30000,[90,90,0,0]);c.clip();const g=c.createLinearGradient(0,589,0,2500);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,178,W,30000);
 IMG(q.banner,0,178,W,411,0,q.custom?q.ban:'#5b6070');RR(48,225,96,96,28,'#0009');IC('close',96,273,56,'#fff');
 O(168,588,138,a);hit(0,178,W,411,'slot:dc.banner');hit(318,565,813,220,'f:dc.status');hit(48,468,240,240,'slot:'+(p.own.dc?.on?'own.dc.':'')+'avatar');AV(v('avatar'),168,588,120);if(q.deco){const E=chars(q.deco.replace(/\s/g,'')).slice(0,12),n=Math.max(E.length,6);for(let i=0;i<n;i++){const t=-2.4+i/n*6.283;if(t>.35&&t<1.35)continue;c.save();c.translate(168+Math.cos(t)*126,588+Math.sin(t)*126);c.rotate(t+1.57);T(E[i%E.length],0,16,48,400,ink,'center');c.restore()}}const dc={online:'#3ba55c',idle:'#f0b232',dnd:'#ee4145',offline:'#8a8d94'}[q.dot]||'#3ba55c';O(264,685,34,a);O(264,685,24,dc);if(q.dot=='dnd')RR(249,680,30,10,5,a);if(q.dot=='idle')O(254,675,17,a);if(q.dot=='offline')O(264,685,11,a);
 let bot=700;if(q.status){const bb=lt?'#ffffff':Math.abs(lum(a)-lum('#2b2d34'))<.008?'#3e414b':'#2b2d34';const L=wrap(q.status,50,400,733).slice(0,4),h=L.length*74+62;O(336,535,18,bb);O(387,572,34,bb);RR(318,565,813,h,52,bb,lt?'#0002':'#fff1',2);L.forEach((l,i)=>T(l,358,644+i*74,50,400,lt?'#17181c':'#f4f4f6'));bot=Math.max(bot,565+h+20)}
 let y=bot+136;const nw=nameGlow(v('name'),48,y,nc,q.custom?q.nameFx:'none',readable(q.nameColor2||nc0,a));hit(30,y-65,1000,85,'f:name');hit(30,y+45,1000,70,'f:user');if(me)IC('down',48+nw+44,y-20,36,al('90'),2.500);y+=98;
 const uw=T(v('user')+(q.pron?' • '+q.pron:''),48,y,50,400,ink,'left',1080);if(q.tag){const t=fit(q.tag,40,600,400),w=mw(t,40,600)+48;let X=48+uw+26;if(X+w>1131){X=48;y+=92}RR(X,y-56,w,76,20,cd);T(t,X+w/2,y-4,40,600,ink,'center')}
 y+=48;if(q.badges){const t=fit(q.badges,48,400,1000),w=mw(t,48)+56;RR(48,y,w,86,22,cd);T(t,76,y+60,48,400,ink);y+=110}
 y+=30;const bc=q.custom?q.btn:'#5562ea',bi=lum(bc)>.45?'#17181c':'#fff';RR(48,y,1083,120,24,bc);const lbl=me?'Edit Profile':'Message',lw=mw(lbl,46,700);IC(me?'pencil':'chat',590-lw/2-22,y+60,48,bi,2,me);T(lbl,590+14,y+77,46,700,bi,'center');y+=120;
 y+=118;const tb=me?['Main','Board','Activity','Wishlist']:['Main','Board','Activity','Mutuals'];tb.forEach((t,i)=>{T(t,[174,413,682,971][i],y,46,600,i==tb_('dc')?ink:al('b0'),'center');tap([174,413,682,971][i]-120,y-60,240,115,'tab:'+i)});under([97,335,604,893][tb_('dc')],156,y+50,ink);c.fillStyle=al('22');c.fillRect(48,y+56,1083,2);y+=106;
 if(tb_('dc')){T(['','Nothing on the board yet','No activity right now',me?'Your wishlist is empty':'No mutual friends yet'][tb_('dc')],590,y+200,48,600,ink,'center',1000);c.restore();return y+800}
 if(me&&q.orbs){RR(48,y,1083,162,36,cd);O(126,y+81,25,null,al('cc'),7);O(126,y+81,8,al('cc'));T(q.orbs+' Orbs',178,y+97,47,400,ink,'left',800);IC('right',1054,y+81,44,al('b0'),2.500);y+=210}
 if(v('bio')){T('Bio',48,y+46,44,600,ink);{const yb=y;y=para(v('bio'),48,y+124,48,66,1083,ink)+10;hit(30,yb,1120,y-yb,'f:bio')}}
 if(q.since){T('Member since',48,y+46,44,600,ink);T(q.since,48,y+116,46,400,al('cc'));y+=150}
 if(q.fx&&q.fx!='none')dcFx(q.fx,y+330,lt);c.restore();return y+330},
x(p){const z=src(p,'x');const v=V(p,'x'),q=p.x,me=z.view=='me',dk=z.theme=='dark',bg=dk?'#000':'#fff',ink=dk?'#e8eaec':'#0f1419',sub=dk?'#72767a':'#536471',ln=dk?'#26292c':'#dfe5e8';c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IMG(q.banner,0,0,W,472,0,'#3b4a55');fade(0,190,'#0006','#0000');for(const[n,x]of[['back',114],['search',1065]]){O(x,243,66,'#0005','#fff4',2);IC(n,x,243,66,'#fff')}
 O(147,556,132,bg);hit(0,0,W,472,'slot:x.banner');hit(27,436,240,240,'slot:'+(p.own.x?.on?'own.x.':'')+'avatar');hit(20,720,1130,80,'f:name');hit(20,805,1130,60,'f:user');AV(v('avatar'),147,556,120);if(!me){const f=fo(p,'x');RR(880,512,271,112,56,f?null:ink,f?ln:0,3);T(f?'Following':'Follow',1015,585,f?44:48,700,f?ink:bg,'center');tap(880,512,271,112,'fol')}else{O(1091,568,58,null,ln);IC('pencil',1091,568,52,ink)}
 T(v('name'),28,783,64,700,ink,'left',1120);T('@'+v('user'),28,853,48,400,sub,'left',1120);let y=para(v('bio'),28,958,48,65,1120,ink);hit(20,890,1130,Math.max(60,y-950),'f:bio');if(!v('bio'))y=930;
 let x=28;for(const[n,t]of[['place',q.loc],['cal',q.joined&&'Joined '+q.joined]])if(t){const s=fit(t,44,400,560),w=mw(s,44);if(x+w+60>1151){x=28;y+=66}IC(n,x+22,y+4,46,sub);T(s,x+58,y+20,44,400,sub);x+=w+100}
 y+=x>28?100:20;let a=T(q.following,28,y,44,700,ink);a+=T(' Following',28+a,y,44,400,sub);let b=28+a+36;b+=T(inc(q.followers,fo(p,'x')),b,y,44,700,ink);T(' Followers',b,y,44,400,sub);y+=60;
 if(me){for(const[X,t]of[[28,'Share Profile'],[602,'Edit Profile']]){RR(X,y,549,118,59,null,ln);T(t,X+274,y+76,48,700,ink,'center')}y+=150}
 const tk=tb_('x');IC('note',108,y+58,64,tk?sub:ink);T('Posts',162,y+75,48,700,tk?sub:ink);tap(20,y,370,124,'tab:0');['chat','repost','image','heart'].forEach((n,i)=>{IC(n,[511,702,892,1086][i],y+58,64,tk==i+1?ink:sub);tap([511,702,892,1086][i]-90,y,180,124,'tab:'+(i+1))});under(tk?[511,702,892,1086][tk-1]-60:35,tk?120:345,y+118,ink);c.fillStyle=ln;c.fillRect(0,y+124,W,2);y+=126;
 const xp=plist(p,'x').filter(o=>!tk||(tk==3?!!o.img:tk==4&&lk(o)));if(tk&&!xp.length)return none_(['','No replies yet','No reposts yet','No photos yet','No likes yet'][tk],y,ink);for(const o of xp){const y1=y;if(o.pin){IC('pin',150,y+38,34,sub,2,1);T('Pinned',194,y+48,36,600,sub);y+=44}AV(v('avatar'),98,y+120,71);const n=fit(v('name'),46,700,500),w=T(n,194,y+88,46,700,ink),r=fit('@'+v('user'),46,400,Math.max(120,1100-194-w-14-mw(' · '+o.date,46)));T(r+(o.date?' · '+o.date:''),208+w,y+88,46,400,sub);
  let Y=para(o.text,194,y+154,48,62,950,ink);if(o.img&&pic(o.img.id)){quad(media(o),194,Y-30,957,640);Y+=650}Y+=14;const lu=[];['chat','repost','heart','save','up'].forEach((k,i)=>{const on=k=='heart'?lk(o):k=='save'&&sd(o),X=[221,448,675,1013,1124][i];IC(k,X,Y,50,on?k=='heart'?'#f91880':'#1d9bf0':sub,2,on);if(k=='heart'||k=='save')lu.push([X-50,Y-45,k=='heart'?200:100,90,(k=='heart'?'like:':'save:')+o.pid])});[[o.com,256],[o.rep,485],[inc(o.likes,lk(o)),712]].forEach(([n,X])=>{if(n)T(n,X,Y+15,42,400,sub,'left',170)});y=Y+62;hit(0,y1,W,y-y1,'post:'+o.pid);for(const q of lu)tap(...q);c.fillStyle=ln;c.fillRect(0,y,W,2)}
 if(!xp.length){hit(0,y,W,420,'newpost');T('No posts yet',590,y+200,54,700,ink,'center')}return y+320},
yt(p){const z=src(p,'yt'),v=V(p,'yt'),q=p.yt,me=z.view=='me',dk=z.theme=='dark',bg=dk?'#0f0f0f':'#fff',ink=dk?'#f1f1f1':'#0f0f0f',sub=dk?'#aaaaaa':'#606060',btn=dk?'#303030':'#f0f0f0',ps=plist(p,'yt'),vs=ps.filter(o=>!o.pl),pl=ps.filter(o=>o.pl),nd=(t,x,y,s,al,m)=>{const k=FF;FF='"Barlow Condensed",'+SYS;const w=T(t,x,y,s,700,ink,al||'left',m||0);FF=k;return w};c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IC('back',70,243,76,ink,3);IC('search',965,243,76,ink,1.800);for(const y of[225,243,261])O(1095,y,6.500,ink);IMG(q.banner,48,309,1083,299,24,dk?'#272b33':'#dfe3ea');hit(0,300,W,315,'slot:yt.banner');
 AV(v('avatar'),156,752,108);hit(40,640,240,230,'slot:'+(p.own.yt?.on?'own.yt.':'')+'avatar');nd(v('name'),312,745,108,'left',820);hit(300,650,860,110,'f:name');
 let x=314+T('@'+v('user'),314,821,48,600,ink,'left',430);hit(300,765,x-300,75,'f:user');if(q.pron){x+=28;x+=T(q.pron,x,821,48,400,ink,'left',250)}x+=28;IC('people',x+16,806,36,ink,2.200);T(inc(q.followers||0,fo(p,'yt')),x+40,821,48,400,ink,'left',200);hit(x-10,765,260,75,'f:yt.followers');
 let y=938;if(v('bio')){const L=wrap(v('bio'),43,400,900),a=T(L[0],48,y,43,400,sub);T(' …more',48+a,y,43,600,ink);hit(20,y-50,1140,70,'f:bio');y+=42}else y=896;if(q.link){y+=24;IC('link',68,y-15,40,ink);T(q.link,102,y,43,600,ink,'left',1000);y+=42}
 const bt=(x,y,w,t,ic,f=btn,k=ink)=>{RR(x,y,w,120,60,f,dk&&f==btn?'#ffffff12':0,2);const l=mw(t,47,600);if(ic)IC(ic,x+w/2-l/2-10,y+60,64,k,2);T(t,x+w/2+(ic?36:0),y+75,47,600,k,'center')};
 if(me){bt(48,y,531,'Analytics','chart');bt(603,y,529,'Edit channel','pencil');bt(48,y+144,1083,'Community','people');y+=264}else{fo(p,'yt')?bt(48,y,1083,'Subscribed','bell'):bt(48,y,1083,'Subscribe','',ink,bg);tap(48,y,1083,120,'fol');y+=120}
 const tb=['Home',vs.length&&'Videos',(pl.length||!vs.length)&&'Playlists','Posts'].filter(Boolean);x=38;const tk=Math.min(tb_('yt'),tb.length-1),tn=tb[tk];tb.forEach((t,i)=>{const w=T(t,x,y+132,52,i==tk?500:400,i==tk?ink:sub);if(i==tk)RR(x-2,y+177,w+4,7,3,ink);tap(x-20,y+50,w+50,135,'tab:'+i);x+=w+75});c.fillStyle=dk?'#3f3f3f':'#dcdcdc';c.fillRect(0,y+183,W,3);y+=186;
 const head=t=>{const w=nd(t,50,y+96,80);IC('right',50+w+42,y+72,54,ink,2)};
 if(tn=='Posts'||tn=='Playlists'&&!pl.length)return none_(tn=='Posts'?'No posts yet':'No playlists yet',y,ink);
 if(vs.length&&tn!='Playlists'){head('Videos');y+=150;for(const o of vs){IMG(o.img,48,y,480,270,24,dk?'#272b33':'#dfe3ea');if(o.len){const w=mw(o.len,32,600)+24;RR(512-w,y+208,w,48,10,'#000c');T(o.len,512-w/2,y+243,32,600,'#fff','center')}let Y=y+46;for(const l of wrap(o.text||'Untitled video',45,500,520).slice(0,3)){T(l,560,Y,45,500,ink);Y+=57}T([o.views&&o.views+' views',o.date].filter(Boolean).join(' • '),560,Y+4,38,400,sub,'left',530);if(o.pin)IC('pin',578,Y+48,36,sub,2,1);IC('dots',1125,y+30,42,ink);hit(0,y-10,W,290,'post:'+o.pid);y+=306}}
 if(pl.length&&tn!='Videos'){head('Playlists');y+=168;for(const o of pl){IMG(o.img,48,y,1083,609,24,dk?'#272b33':'#dfe3ea');const t=/^\d+$/.test(o.pl)?o.pl+(o.pl=='1'?' video':' videos'):o.pl,w=mw(t,42,600);RR(1113-w-98,y+531,w+98,60,30,'#262a24e6');IC('list',1113-w-56,y+562,46,'#fff',2);T(t,1095,y+576,42,600,'#fff','right');T(o.text||'Untitled playlist',50,y+686,53,400,ink,'left',980);IC('dots',1125,y+660,42,ink);hit(0,y,W,720,'post:'+o.pid);y+=790}}
 if(!ps.length){hit(0,y,W,420,'newpost');nd(me?'Add your first video':'No videos yet',590,y+200,72,'center');if(me)T('Tap here to add one',590,y+270,44,400,sub,'center')}return y+380},
fb(p){const z=src(p,'fb'),v=V(p,'fb'),q=p.fb,me=z.view=='me',dk=z.theme=='dark',bg=dk?'#242526':'#fff',ink=dk?'#e4e6eb':'#080809',sub=dk?'#b0b3b8':'#65686c',btn=dk?'#3a3b3c':'#e2e5e9',gap=dk?'#18191a':'#d0d4da',blue='#0866ff',ps=plist(p,'fb');c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IC('back',80,243,66,ink);const un_=fit(v('name'),50,700,640);T(un_,590,261,50,700,ink,'center');if(me)IC('pencil',985,243,58,ink);IC('search',1095,243,62,ink);
 IMG(q.banner,0,330,W,664,0,dk?'#3a3f49':'#c9d0da');hit(0,320,W,680,'slot:fb.banner');if(me){O(1100,925,46,btn);IC('camera',1100,925,48,ink)}
 O(232,985,206,bg);RING(ringOf(p,'fb')=='seen'?'none':ringOf(p,'fb'),232,985,200,10,sub);AV(v('avatar'),232,985,186);hit(30,790,405,400,'slot:'+(p.own.fb?.on?'own.fb.':'')+'avatar');if(me){O(370,1115,50,bg);O(370,1115,42,btn);IC('camera',370,1115,44,ink)}
 let y=1280;T(v('name'),40,y,72,700,ink,'left',1090);hit(20,y-70,1140,90,'f:name');y+=66;let x=40;x+=T(q.followers||0,x,y,44,700,ink);x+=T(' friends  •  ',x,y,44,400,sub);x+=T(ps.length,x,y,44,700,ink);T(' posts',x,y,44,400,sub);hit(20,y-45,1100,60,'f:fb.followers');
 if(v('bio')){const Y=y;y=para(v('bio'),40,y+76,46,60,1100,ink)-60;hit(20,Y+25,1140,y-Y+10,'f:bio')}y+=48;
 const bt=(x,w,t,ic,f,k)=>{RR(x,y,w,108,24,f);const l=mw(t,44,600);if(ic)IC(ic,x+w/2-l/2-26,y+54,46,k);T(t,x+w/2+(ic?14:0),y+70,44,600,k,'center')};if(me){bt(36,470,'Add to story','plus',blue,'#fff');bt(526,480,'Edit profile','pencil',btn,ink)}else{const f_=fo(p,'fb');bt(36,470,f_?'Request sent':'Add friend','useradd',f_?btn:blue,f_?ink:'#fff');tap(36,y,470,108,'fol');bt(526,480,'Message','chat',btn,ink)}RR(1026,y,117,108,24,btn);IC('dots',1084,y+54,50,ink);y+=148;
 c.fillStyle=gap;c.fillRect(0,y,W,14);y+=14;x=36;const tk=tb_('fb');['Posts','Photos','Reels'].forEach((t,i)=>{const w=mw(t,44,600)+64;if(i==tk)RR(x,y+24,w,88,44,dk?'#263951':'#e5f0ff');T(t,x+w/2,y+83,44,600,i==tk?dk?'#75b6ff':blue:sub,'center');tap(x,y+10,w,115,'tab:'+i);x+=w+10});y+=160;if(tk){const L=ps.flatMap(o=>media(o)).filter(m=>tk==1?!m.v:m.v);return L.length?shots(L,y):none_(tk==1?'No photos yet':'No reels yet',y,ink)}
 const dt=[['brief',q.work&&'Works at ',q.work],['cap',q.school&&'Went to ',q.school],['home',q.lives&&'Lives in ',q.lives],['place',q.from&&'From ',q.from],['heart',q.rel&&' ',q.rel]].filter(d=>d[2]);if(dt.length){T('Details',40,y+36,52,700,ink);y+=110;for(const[i,a,b]of dt){IC(i,66,y-15,50,sub);const w=T(a.trim()?a:'',116,y,44,400,ink);T(b,116+w,y,44,a.trim()?600:400,ink,'left',1000-w);y+=78}y+=4}
 if(z.hl.length||me){hits.push([0,y,W,430,'sec:hl']);let hx=36;if(me){RR(hx,y,226,360,26,btn);IC('plus',hx+113,y+150,74,ink);T('New',hx+113,y+240,38,600,ink,'center');hit(hx,y,226,360,'newhl');hx+=246}z.hl.forEach((h,i)=>{if(hx>W)return;IMG(cover(p,h),hx,y,226,360,26,dk?'#3a3f49':'#c9d0da');T(h.label||'Highlight',hx+113,y+408,36,500,ink,'center',220);hit(hx,y,226,420,'hl:'+i);hx+=246});y+=450}
 c.fillStyle=gap;c.fillRect(0,y,W,14);y+=14;if(me){T('Posts',40,y+76,52,700,ink);AV(v('avatar'),92,y+168,52);T('What’s on your mind?',170,y+183,44,400,sub);IC('image',1095,y+168,60,'#45bd62');hit(0,y+100,W,140,'newpost');y+=250;c.fillStyle=gap;c.fillRect(0,y,W,14);y+=14}
 for(const o of ps){const y1=y;if(o.pin){IC('pin',66,y+46,38,sub,2,1);T('Pinned post',104,y+60,40,600,sub);y+=60}y=fbPost(p,o,y,z,0);hit(0,y1,W,y-y1,'post:'+o.pid);tap(...fbL);c.fillStyle=gap;c.fillRect(0,y,W,14);y+=14}
 if(!ps.length){hit(0,y,W,360,'newpost');T('No posts yet',590,y+190,54,700,ink,'center');y+=300}return y+300}};
/* a Facebook post: the same drawing in the feed and opened */
function fbPost(p,o,y,z,open){const v=V(p,'fb'),dk=z.theme=='dark',ink=dk?'#e4e6eb':'#080809',sub=dk?'#b0b3b8':'#65686c',ln=dk?'#3e4042':'#dfe2e6';AV(v('avatar'),92,y+88,54);T(v('name'),168,y+78,46,700,ink,'left',800);const w=T(o.date||'now',168,y+128,38,400,sub,'left',500);T('·',168+w+12,y+128,38,700,sub);IC('globe',168+w+52,y+115,34,sub);IC('dots',1100,y+82,52,sub);y+=212;
 if(o.text){const big=!o.img&&chars(o.text).length<86;y=big?para(o.text,40,y+18,64,80,1100,ink)+4:para(o.text,40,y,46,62,1100,ink)}else if(o.img)y-=30;
 const M=media(o);if(M.length){y-=14;if(open){const k=Math.min(pg,M.length-1);IMG(M[k],0,y,W,1179,0,dk?'#3a3f49':'#c9d0da');pages(0,y,W,1179,M.length);if(M.length>1){RR(1010,y+34,130,70,35,'#000a');T(k+1+'/'+M.length,1075,y+82,38,600,'#fff','center')}}else quad(M,0,y,W,1179,0);y+=1179}
 if(o.likes||o.com||o.rep){if(o.likes){O(62,y+54,24,'#0866ff');IC('like',62,y+53,30,'#fff',2,1);O(104,y+54,24,'#f33e58');IC('heart',104,y+55,28,'#fff',2,1);T(inc(o.likes,lk(o)),142,y+69,42,400,sub,'left',300)}const t=[o.com&&o.com+' comments',o.rep&&o.rep+' shares'].filter(Boolean).join('  •  ');T(t,1139,y+69,42,400,sub,'right',700);y+=104;c.fillStyle=ln;c.fillRect(40,y,1100,2)}
 [['like','Like',196],['chat','Comment',590],['share','Share',984]].forEach(([i,l,x])=>{const t=mw(l,42,600),on=i=='like'&&lk(o);IC(i,x-t/2-20,y+60,50,on?'#0866ff':sub,2,on);T(l,x+22,y+75,42,600,on?'#0866ff':sub,'center')});fbL=[0,y+5,393,110,'like:'+o.pid];return y+120}
let fbL=null;
/* ---------- one post, opened ---------- */
const PD={
ig(p,o){const z=src(p,'ig');const v=V(p,'ig'),dk=z.theme=='dark',bg=dk?'#0c1014':'#fff',ink=dk?'#f7f9fa':'#0c1014',sub=dk?'#a5adb5':'#6a727a';c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IC('back',84,253,66,ink);hit(0,170,220,160,'back');T('Posts',590,248,48,700,ink,'center');T(v('user'),590,298,36,400,sub,'center',600);let y=345;
 AV(v('avatar'),90,y+52,44);T(v('user'),156,y+67,43,600,ink,'left',800);IC('dots',1095,y+52,54,ink);y+=112;const M=media(o),n_=M.length,k_=Math.min(pg,Math.max(0,n_-1));IMG(M[k_],0,y,W,1474,0,'#4a4f57');hit(0,y,W,1474,'post:'+o.pid);pages(0,y,W,1474,n_);if(n_>1){RR(1010,y+34,130,70,35,'#000a');T(k_+1+'/'+n_,1075,y+82,38,600,'#fff','center');const m=Math.min(n_,9);for(let i=0;i<m;i++)O(590+(i-(m-1)/2)*26,y+1510,i==Math.min(k_,m-1)?9:7,i==Math.min(k_,m-1)?'#4a5df9':sub);y+=24}y+=1540;
 let x=48;for(let[n,t]of[['heart',o.likes],['chat',o.com],['repost',''],['send','']]){const L_=n=='heart'&&lk(o);IC(n,x+32,y,70,L_?'#ff3040':ink,2,L_);if(n=='heart'){tap(x-10,y-55,170,110,'like');t=inc(t,L_)}x+=82;if(t)x+=T(t,x,y+15,42,600,ink)+30;else x+=18}IC('save',1096,y,70,ink,2,sd(o));tap(1040,y-55,120,110,'save');y+=100;
 const n=v('user'),nw=T(n,48,y,43,700,ink,'left',600);const sp=Math.ceil((nw+12)/mw('\u00a0',43));if(o.text)y=para('\u00a0'.repeat(sp)+' '+o.text,48,y,43,57,1083,ink);else y+=57;if(o.date)T(o.date,48,y+6,36,400,sub);return y+330},
tt(p,o){const z=src(p,'tt');const v=V(p,'tt');c.fillStyle='#000';c.fillRect(0,0,W,30000);const M=media(o),n_=M.length,k_=Math.min(pg,Math.max(0,n_-1));IMG(M[k_],0,0,W,2330,0,'#3a3a3e');fade(0,360,'#0007','#0000');fade(1700,2330,'#0000','#000b');hit(0,0,W,2330,'post:'+o.pid);pages(0,360,W*.88,1700,n_);if(n_>1)segs(n_,k_,1,2322);c.save();c.shadowColor='#000b';c.shadowBlur=16;
 IC('back',87,243,70,'#fff',2.500);hit(0,150,220,190,'back');IC('search',1095,243,66,'#fff',2.300);AV(v('avatar'),1085,1300,66);O(1085,1300,66,null,'#fff',5);
 [['heart',o.likes],['chat',o.com],['save',o.rep],['share','']].forEach(([n,t],i)=>{const y=1465+i*182,on=n=='heart'?lk(o):n=='save'&&sd(o);IC(n,1085,y,92,on?n=='heart'?'#ff3b5c':'#ffc93c':'#fff',2,n!='share');if(n=='heart'||n=='save')tap(1000,y-60,179,165,n=='heart'?'like':'save');T(inc(t,on)||(n=='share'?'Share':'0'),1085,y+88,36,600,'#fff','center',180)});
 const L=wrap(o.text,43,400,880).slice(0,4);if(!o.text)L.length=0;let y=2235-L.length*56;T(v('name')+(o.date?' · '+o.date:''),48,y,46,700,'#fff','left',880);y+=60;for(const l of L){T(l,48,y,43,400,'#fff');y+=56}IC('music',68,2285,42,'#fff');T(o.snd||'original sound',100,2300,40,400,'#fff','left',800);c.restore();
 RR(36,2368,900,96,48,'#2a2a2c');T('Add comment…',78,2431,42,400,'#a0a0a4');IC('heart',1005,2416,60,'#fff');IC('up',1105,2416,60,'#fff');return SH},
sc(p,o){const z=src(p,'sc');const v=V(p,'sc');c.fillStyle='#000';c.fillRect(0,0,W,30000);const M=media(o),n_=M.length,k_=Math.min(pg,Math.max(0,n_-1));IMG(M[k_],0,150,W,2200,44,'#3a3a3e');c.save();c.beginPath();c.roundRect(0,150,W,2200,44);c.clip();fade(150,470,'#0008','#0000');c.restore();hit(0,150,W,2200,'post:'+o.pid);pages(0,340,W,2000,n_);segs(Math.max(1,n_),k_,1,172);
 AV(v('avatar'),92,256,48);T(v('name'),162,254,43,700,'#fff','left',760);T(o.date||'now',162,300,34,400,'#ffffffcc');IC('close',1098,254,62,'#fff',2.500);hit(1000,180,179,150,'back');
 if(o.text){const L=wrap(o.text,54,500,1080).slice(0,4),h=L.length*72+44;c.fillStyle='#0009';c.fillRect(0,1480,W,h);L.forEach((l,i)=>T(l,590,1480+80+i*72-6,54,500,'#fff','center'))}
 RR(36,2382,920,104,52,null,'#666');T('Send a chat',84,2449,44,400,'#c8c8cc');IC('share',1060,2434,72,'#fff');return SH},
x(p,o){const z=src(p,'x');const v=V(p,'x'),dk=z.theme=='dark',bg=dk?'#000':'#fff',ink=dk?'#e8eaec':'#0f1419',sub=dk?'#72767a':'#536471',ln=dk?'#26292c':'#dfe5e8';c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IC('back',84,253,64,ink);hit(0,170,220,160,'back');T('Post',590,270,50,700,ink,'center');let y=350;AV(v('avatar'),100,y+62,62);T(v('name'),188,y+52,48,700,ink,'left',850);T('@'+v('user'),188,y+108,44,400,sub,'left',850);IC('dots',1100,y+50,50,sub);y+=210;const y0=y;y=para(o.text,38,y,56,74,1103,ink);if(o.img&&pic(o.img.id)){quad(media(o),38,y-34,1103,1103);y+=1130}hit(0,y0-60,W,y-y0+60,'post:'+o.pid);
 y+=20;let m=[o.date,o.views&&o.views+' Views'].filter(Boolean).join(' · ');if(m){T(m,38,y,44,400,sub);y+=50}c.fillStyle=ln;c.fillRect(38,y,1103,2);y+=72;let x=38;for(const[n,l]of[[o.rep,'Reposts'],[inc(o.likes,lk(o)),'Likes']])if(n){x+=T(n,x,y,44,700,ink);x+=T(' '+l,x,y,44,400,sub)+36}if(x>38){y+=38;c.fillStyle=ln;c.fillRect(38,y,1103,2);y+=62}
 ['chat','repost','heart','save','up'].forEach((n,i)=>{const on=n=='heart'?lk(o):n=='save'&&sd(o),X=[90,340,590,840,1090][i];IC(n,X,y,60,on?n=='heart'?'#f91880':'#1d9bf0':sub,2,on);if(n=='heart'||n=='save')tap(X-70,y-50,140,100,n=='heart'?'like':'save')});if(o.com)T(o.com,132,y+15,42,400,sub);y+=60;c.fillStyle=ln;c.fillRect(0,y,W,2);AV(v('avatar'),98,y+90,56);T('Post your reply',180,y+105,46,400,sub);return y+520},
yt(p,o){const z=src(p,'yt'),v=V(p,'yt'),dk=z.theme=='dark',bg=dk?'#0f0f0f':'#fff',ink=dk?'#f1f1f1':'#0f0f0f',sub=dk?'#aaaaaa':'#606060',btn=dk?'#272727':'#f2f2f2',me=z.view=='me';c.fillStyle=bg;c.fillRect(0,0,W,30000);
 IMG(o.img,0,150,W,663,0,'#2a2f3a');fade(150,290,'#0008','#0000');IC('down',74,215,56,'#fff',2.500);hit(0,300,W,513,'post:'+o.pid);hit(0,150,260,150,'back');if(o.len)T('0:00 / '+o.len,36,782,34,600,'#fff');c.fillStyle='#ffffff55';c.fillRect(0,806,W,7);c.fillStyle='#ff0033';c.fillRect(0,806,W*.18,7);
 let y=para(o.text||'Untitled video',36,896,58,74,1107,ink,700);T([o.views&&o.views+' views',o.date,'…more'].filter(Boolean).join('  '),36,y-6,40,400,sub,'left',1100);y+=40;AV(v('avatar'),88,y+58,52);const w=T(v('name'),164,y+74,46,600,ink,'left',430);T(p.yt.followers||0,184+w,y+74,40,400,sub,'left',160);{const f=me||fo(p,'yt');RR(me?756:826,y+10,me?387:317,98,49,f?btn:ink);T(me?'Edit video':f?'Subscribed':'Subscribe',me?950:985,y+74,42,600,f?ink:bg,'center');if(!me)tap(826,y+10,317,98,'fol')}y+=152;
 let x=36;for(const[i,t]of[['like',inc(o.likes,lk(o))||'Like'],['share','Share'],['save',sd(o)?'Saved':'Save'],['up','Download']]){const w=mw(t,40,600)+128,on=i=='like'?lk(o):i=='save'&&sd(o);RR(x,y,w,90,45,btn);IC(i,x+52,y+45,46,ink,2,on);if(i=='like'||i=='save')tap(x,y,w,90,i);T(t,x+88,y+60,40,600,ink);x+=w+20}y+=130;
 RR(36,y,1107,190,30,btn);T('Comments',72,y+66,42,700,ink);if(o.com)T(o.com,72+mw('Comments',42,700)+20,y+66,40,400,sub);AV(null,100,y+132,30);T('Add a comment…',148,y+146,40,400,sub);y+=240;
 for(const n of plist(p,'yt'))if(n!==o){IMG(n.img,0,y,W,663,0,'#2a2f3a');if(n.len){const w=mw(n.len,36,600)+28;RR(1149-w,y+585,w,54,10,'#000c');T(n.len,1149-w/2,y+624,36,600,'#fff','center')}AV(v('avatar'),88,y+740,48);T(n.text||'Untitled video',160,y+734,46,600,ink,'left',900);T([v('name'),n.views&&n.views+' views',n.date].filter(Boolean).join(' • '),160,y+788,38,400,sub,'left',900);hit(0,y,W,820,'post:'+n.pid);y+=870}return y+300},
fb(p,o){const z=src(p,'fb'),v=V(p,'fb'),dk=z.theme=='dark',bg=dk?'#242526':'#fff',ink=dk?'#e4e6eb':'#080809',sub=dk?'#b0b3b8':'#65686c';c.fillStyle=bg;c.fillRect(0,0,W,30000);IC('back',80,243,66,ink);hit(0,170,220,150,'back');T(v('name'),590,261,48,700,ink,'center',700);const y0_=320;hit(0,y0_,W,1500,'post:'+o.pid);let y=fbPost(p,o,y0_,z,1);tap(...fbL);c.fillStyle=dk?'#3e4042':'#dfe2e6';c.fillRect(0,y,W,2);AV(null,92,y+90,48);RR(164,y+42,975,96,48,dk?'#3a3b3c':'#f0f2f5');T('Write a comment…',206,y+105,42,400,sub);return y+520}};
const cur=(p,a)=>op&&p===P()&&a===S.app?(list(a)||[]).find(o=>o.pid==op):null;
const scene=(p,a)=>{face(a);if(sv&&p===P()&&a===S.app)return SD(p,a);const o=cur(p,a);return o?PD[a](p,o):D[a](p)};
const lum=h=>{const[r,g,b]=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const readable=(h,bg)=>{const L=lum(bg),ok=q=>{const l=lum(q);return(Math.max(l,L)+.05)/(Math.min(l,L)+.05)>=4.5};let q=h;for(let t=.08;!ok(q)&&t<=1;t+=.08)q=mix(h,L>.36?'#000000':'#ffffff',Math.min(1,t));return q};
// custom colors get a light-to-color fade and a soft glow
function nameGlow(t,x,y,col,fx,col2){if(fx=='none')return T(t,x,y,66,800,col,'left',900);const w=Math.max(200,mw(t,66,800));let g=col;if(fx!='solid'){g=c.createLinearGradient(x,y-56,fx=='fade'?x+w:x,y+10);g.addColorStop(0,fx=='fade'?col:mix(col,'#ffffff',.4));g.addColorStop(1,fx=='fade'?col2:col)}c.save();if(fx!='fade'&&fx!='solid'){c.shadowColor=fx=='neon'?col2:col;c.shadowBlur=fx=='neon'?26:9}const r=T(t,x,y,66,800,g,'left',900);if(fx=='neon')T(t,x,y,66,800,g,'left',900);c.restore();return r}
const DCT={light:'#ffffff',ash:'#35373e',dark:'#1a1b20',onyx:'#070709'};
const DCP={Midnight:['#141a3c','#0b0d1c','#9db4ff','#d9c9ff','#3f51b5'],Bubblegum:['#ffd9ea','#fff1f7','#d6337c','#8a3ffc','#f06ba8'],Ember:['#3a1210','#160706','#ff8a5c','#ffd166','#c2410c'],Moss:['#16301f','#0a150e','#9be38a','#e6f5a8','#2f7d4a'],Lilac:['#e6dcff','#f7f3ff','#6d3fd1','#c2408f','#8b6be0'],Paper:['#fbf6ea','#f1e8d4','#7a4b1d','#b3541e','#8c6239']};
const DCF={none:'None',snow:'Snow',stars:'Stars',hearts:'Hearts',petals:'Petals'};
function dcFx(k,h,lt){let s=7;const R=()=>(s=s*16807%2147483647)/2147483647,P2=new Path2D(I[k=='stars'?'star':'heart']);for(let i=0;i<54;i++){const x=R()*W,y=190+R()*Math.min(h,2600),z=10+R()*22,o=.25+R()*.6;c.save();c.globalAlpha=o;c.translate(x,y);if(k=='snow')O(0,0,z*.5,lt?'#8fb4e8':'#fff');else if(k=='petals'){c.rotate(R()*6.3);c.beginPath();c.ellipse(0,0,z,z*.5,0,0,7);c.fillStyle='#ff9ec4';c.fill()}else{c.scale(z/12,z/12);c.translate(-12,-12);c.fillStyle=k=='hearts'?'#ff6f9f':lt?'#e0a100':'#ffe08a';c.fill(P2)}c.restore()}}
function dcCol(p){const q=p.dc,t=DCT[src(p,'dc').theme]||DCT.dark;return q.custom?[q.color,q.color2,q.nameColor]:[t,t,t=='#ffffff'?'#17181c':'#ffffff']}
function mix(a,b,t){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((q,i)=>Math.round(q+(B[i]-q)*t).toString(16).padStart(2,'0')).join('')}
/* status bar, mockup tag, navigation */
function overlay(ctx,p,app,H,scrolled){c=ctx;const z=src(p,app);const po=cur(p,app),full=(sv&&p===P()&&app===S.app)||(po&&(app=='tt'||app=='sc'));if(full)scrolled=false;const dk=z.theme=='dark',me=z.view=='me',light=!dk&&!full&&(app=='ig'||(app=='tt'&&(scrolled||!p.tt.banner))||(app=='x'&&(scrolled||po))||app=='yt'||app=='fb'),ink=light?'#0c1014':'#fff';
 if(app=='ig'||scrolled){c.fillStyle=app=='ig'?(dk?'#0c1014':'#fff'):app=='sc'?p.sc.color:app=='dc'?'#000':dk?(app=='yt'?(po?'#000':'#0f0f0f'):app=='fb'?'#242526':'#000'):'#fff';c.fillRect(0,0,W,150)}
 face('');T(z.time,184,107,50,600,ink,'center',220);RR(415,56,350,66,33,light?'#0c1014':'#000c',light?0:'#fff3',2);T('Facade mockup',590,101,38,600,'#fff','center');
 c.fillStyle=ink;[20,28,38,48].forEach((h,i)=>{c.globalAlpha=i<3?1:.35;c.beginPath();c.roundRect(845+i*16,106-h*.8,11,h*.8,3);c.fill()});c.globalAlpha=1;
 c.strokeStyle=ink;c.lineWidth=8;c.lineCap='round';for(const r of[14,27,40]){c.beginPath();c.arc(950,106,r-4,-2.300,-.84);c.stroke()}RR(998,70,75,38,12,ink);face(app);if(full)return;
 c.save();c.translate(0,H-SH);const v=V(p,app),nav=dk?'#15191eee':'#f8f9faee',i2=dk?'#fff':'#0c1014';
 if(app=='ig'){RR(66,2310,1047,180,90,nav,dk?'#444':'#d5d8da',2);RR(871,2325,227,150,75,dk?'#ffffff2c':'#00000014');['home','play','send','search'].forEach((n,i)=>IC(n,[194,390,589,786][i],2400,74,i2));AV(v('avatar'),984,2400,40);O(984,2400,40,null,i2,4)}
 if(app=='tt'){c.fillStyle=dk?'#000':'#fff';c.fillRect(0,2300,W,256);c.fillStyle=dk?'#222':'#e4e4e6';c.fillRect(0,2300,W,2);[['home','Home',118],['useradd','Friends',354],['chat','Inbox',825],['person','Profile',1061]].forEach(([n,l,x])=>{IC(n,x,2361,68,i2);T(l,x,2432,32,500,i2,'center')});RR(527,2338,125,84,26,i2);IC('plus',590,2380,54,dk?'#000':'#fff',3)}
 if(app=='sc'&&me){RR(374,2289,432,152,76,'#98d0ae');RR(492,2332,56,68,14,null,'#000',6);IC('plus',520,2366,36,'#000',4);T('Post',644,2385,56,700,'#000','center')}
 if(app=='dc'){const da=dcCol(p)[0],dl=lum(da)>.36,di=dl?'#17181c':'#fff';RR(115,2268,950,216,54,mix(da,dl?'#000000':'#ffffff',dl?.07:.14));(me?[['star','Quests'],['shop','Shop'],['music','Sounds'],['gear','Settings']]:[['chat','Message'],['bell','Voice'],['play','Video'],['dots','More']]).forEach(([n,l],i)=>{const x=[280,487,692,899][i];IC(n,x,2343,68,di);T(l,x,2432,38,600,di,'center')})}
 if(app=='x'){RR(60,2310,1058,184,92,nav,dk?'#333':'#d5d8da',2);['home','search','star','bell','chat'].forEach((n,i)=>IC(n,[187,388,590,790,991][i],2402,70,i2,2,!i))}
 if(app=='yt'&&!po){RR(48,2298,1083,156,78,dk?'#000':'#fff',dk?'#ffffff26':'#0000001c',3);RR(872,2310,245,132,66,dk?'#303030':'#ececec');IC('home',184,2376,78,i2);IC('play',455,2376,72,i2);O(724,2376,30,null,i2,5);IC('plus',724,2376,42,i2,3);AV(v('avatar'),994,2376,33);O(994,2376,34,null,i2,4)}
 if(app=='fb'){const L=[['home','Home'],['play','Reels'],['useradd','Friends'],['shop','Marketplace'],['bell','Alerts'],['','Profile']],w=W/6;c.fillStyle=dk?'#242526':'#fff';c.fillRect(0,2320,W,236);c.fillStyle=dk?'#3a3a3a':'#dfe2e6';c.fillRect(0,2320,W,2);L.forEach(([n,l],i)=>{const x=w*(i+.5),k=i==5?'#0866ff':i2;if(n)IC(n,x,2376,62,k);else{AV(v('avatar'),x,2376,32);O(x,2376,35,null,k,4)}T(l,x,2448,30,i==5?600:500,k,'center',w-6)})}
 c.restore()}
const scratch=document.createElement('canvas').getContext('2d');
const measure=(p,a)=>{c=scratch;return within(1e9,1e9,()=>Math.max(SH,Math.ceil(scene(p,a))))};
const BUF=Math.round(SH*2.2), scrolled=()=>$('view').scrollTop*W/($('view').clientWidth||1);
function body(cv,p,a){const h=measure(p,a),H=Math.min(h,BUF);y0=Math.round(Math.max(0,Math.min(h-H,scrolled()-(H-SH)/2)));if(cv.width!=W)cv.width=W;if(cv.height!=H)cv.height=H;
 $('tall').style.aspectRatio=W+'/'+h;cv.style.top=y0/h*100+'%';cv.style.height=H/h*100+'%';cv.dataset.h=h;
 c=cv.getContext('2d');c.setTransform(1,0,0,1,0,-y0);hits=[];within(y0,y0+H,()=>scene(p,a));return h}
function shot(p,a,full,top=0,k=1){const o=document.createElement('canvas'),h=measure(p,a),H=full?h:SH,s=Math.min(k,13500/H);top=full?0:Math.min(top,h-SH);o.width=Math.round(W*s);o.height=Math.round(H*s);const g=o.getContext('2d');g.scale(s,s);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.translate(0,-top);c=g;const kh=hits;within(top,top+H,()=>scene(p,a));hits=kh;g.restore();overlay(g,p,a,H,top>40);return o}
let raf=0;const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{body($('cv'),P(),S.app);top_();paper();media_();const v=V(P(),S.app);$('cv').setAttribute('aria-label',`${APPS[S.app]} profile preview for ${v('user')}: ${v('bio')}`);wall()})};
const top_=()=>{const g=$('over').getContext('2d');g.clearRect(0,0,W,SH);const y=$('view').scrollTop*W/$('view').clientWidth;overlay(g,P(),S.app,SH,y>40);if(aim){g.strokeStyle='#ff9a2e';g.lineWidth=14;g.fillStyle='#ff9a2e40';g.beginPath();g.roundRect(aim[0]+7,aim[1]-y+7,aim[2]-14,aim[3]-14,30);g.fill();g.stroke()}};
$('view').addEventListener('scroll',()=>{top_();const v=scrolled(),h=+$('cv').dataset.h||SH,H=$('cv').height;if((v<y0+60&&y0>0)||(v+SH>y0+H-60&&y0+H<h))draw()});
function wall(){const h=P().color,l=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).reduce((a,q,i)=>a+q*[.299,.587,.114][i],0);const r=document.documentElement.style;r.setProperty('--wall',h);r.setProperty('--on',l>150?'#111':'#fff');r.setProperty('--deep',mix(h,'#000000',l>150?.6:.38));r.setProperty('--tint',mix(h,'#ffffff',.87));r.setProperty('--line',mix(h,'#b4b8c6',.8));skin()}

/* steel skin: one base color makes the whole palette */
const steel=()=>S.skin!='y2k';
function skin(){const R=document.documentElement;R.classList.toggle('steel',steel());const b=P().tint?mix(P().color,'#8a8f9c',.22):'#51628a',st=R.style;
 for(const[k,v]of Object.entries({dk:mix(b,'#05070d',.66),deep:mix(b,'#05070d',.45),md:b,lt:mix(b,'#ffffff',.3),face:mix(b,'#ffffff',.25),pale:mix(b,'#ffffff',.8),line:mix(b,'#ffffff',.55)}))st.setProperty('--s-'+k,v);
 $('tint').style.background=P().tint?b:'none'}
/* ---------- form ---------- */
const id=p=>'f-'+p.replace(/\W/g,'-');
const F=(l,p,o={})=>`<label class="f" for="${id(p)}">${l}${o.area?`<textarea id="${id(p)}" data-b="${p}" placeholder="${esc(o.ph||'')}">${esc(get(p))}</textarea>`:o.opts?`<select id="${id(p)}" data-b="${p}">${o.opts.map(([v,t])=>`<option value="${v}"${get(p)==v?' selected':''}>${t}</option>`).join('')}</select>`:`<input id="${id(p)}" data-b="${p}" type="${o.type||'text'}" value="${esc(get(p))}" placeholder="${esc(o.ph||'')}"${o.type?'':' autocomplete="off" autocapitalize="off"'}>`}</label>`;
const TB=(t,rows)=>`<div class="tbl"><h3 class="sub">${t}</h3>${rows.map(r=>F(...r)).join('')}</div>`;
const CK=(l,p)=>`<label class="ck"><input type="checkbox" id="${id(p)}" data-b="${p}"${get(p)?' checked':''}>${l}</label>`;
const th=s=>s&&!url(s.id)?'<span class="none">On your other device</span>':s?`<img alt="" draggable="false" src="${esc(url(s.id))}" style="object-position:${+s.x}% ${+s.y}%">`:'';
const SL=(l,p)=>{const s=get(p);return`<div class="slot${/banner|posts|stories/.test(p)?' wide':''}" data-slot="${p}"><div class="th">${th(s)}${vb(s)}</div><div><h3>${l}</h3><div class="row"><label class="up alt">Upload<input type="file" accept="image/*${/posts|stories/.test(p)?',video/*':''}" id="${id(p)}" data-up="${p}" aria-label="Upload ${l}"></label>${P().photos.length?`<button data-pick="${p}">My photos</button>`:''}${s?`<button data-clear="${p}">Remove</button>`:''}</div></div>${s&&url(s.id)?`<details${cropOpen==p?' open':''}><summary data-cropsum="${p}">Crop</summary>${CR(p)}</details>`:''}</div>`};
const FN={plain:'Plain',script:'Script',gothic:'Gothic',type:'Typewriter',bold:'Bold',slant:'Slanted',caps:'Small caps'};
const BASE={script:[0x1D4D0,0x1D4EA],gothic:[0x1D56C,0x1D586],type:[0x1D670,0x1D68A],bold:[0x1D5D4,0x1D5EE],slant:[0x1D608,0x1D622]},SC='ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
const un=t=>[...t].map(q=>{const o=q.codePointAt(0);if(o>=0x1D400&&o<=0x1D7FF)return q.normalize('NFKD');const i=[...SC].indexOf(q);return i>=0?String.fromCharCode(97+i):q}).join('');
const fancy=(t,k)=>{t=un(t);if(k=='plain')return t;return[...t].map(q=>{const o=q.charCodeAt(0);if(k=='caps')return/[a-z]/.test(q)?[...SC][o-97]:q;if(/[A-Z]/.test(q))return String.fromCodePoint(BASE[k][0]+o-65);if(/[a-z]/.test(q))return String.fromCodePoint(BASE[k][1]+o-97);return q}).join('')};
const WORDS={Red:['velvet carmine poppy garnet cherry scarlet','fang thorn crown vow venom ribbon'],Orange:['marigold saffron ember clementine tigerlily copper','saint halo oracle chapel flare relic'],Yellow:['honey citrine daffodil lemon canary sunbeam','static saint glow comet daze hour'],Green:['moss fern clover jade ivy willow','ghost cam hollow moth wisp signal'],Blue:['indigo cobalt tidal bluebell azure frost','static drift echo haze signal tide'],Purple:['wisteria lilac violet iris plum amethyst','void requiem halo dusk moth orbit'],Pink:['petal rosette peony blush camellia sakura','wisp angel static bloom ghost ribbon'],Black:['onyx raven obsidian soot noir midnight','lace grave hush veil moth echo']};
let ideas=[],vibe='Red',strip=null;
function mkIdeas(){const[a,b]=WORDS[vibe].map(s=>s.split(' ')),r=q=>q[Math.random()*q.length|0],o=new Set();while(o.size<6)o.add(r(a)+r(['.','_','','.'])+r(b)+r(['','','.png','.exe']));ideas=[...o]}
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const POSTS={ig:['post','posts'],tt:['video','videos'],sc:['story','stories'],x:['post','posts'],yt:['video','videos'],fb:['post','posts']};
const NUM={ig:[['Likes','likes'],['Comments','com'],['Date','date',{ph:'2 days ago'}]],tt:[['Views','views'],['Likes','likes'],['Comments','com'],['Saves','rep'],['Sound','snd',{ph:'original sound'}],['Date','date',{ph:'2d ago'}]],sc:[['Date','date',{ph:'2h ago'}]],x:[['Date','date',{ph:'2h'}],['Replies','com'],['Reposts','rep'],['Likes','likes'],['Views','views']],yt:[['Views','views'],['Date','date',{ph:'3 days ago'}],['Length','len',{ph:'4:12'}],['Playlist size','pl',{ph:'30, only for playlists'}],['Likes','likes'],['Comments','com']],fb:[['Date','date',{ph:'2h'}],['Reactions','likes'],['Comments','com'],['Shares','rep']]};
let many=null,cropOpen=null;
const ownB=()=>P().own[S.app]?.on?`own.${S.app}.`:'';
const sharers=()=>APPK.filter(a=>!P().own[a].on);
function todo(){const p=P(),a=S.app,v=k=>get(ownB()+k);return[['Add photos',p.photos.length,'sec:home'],['Profile picture',v('avatar'),'slot:'+ownB()+'avatar'],['Name',v('name'),'f:name'],['Username',v('user'),'f:user'],['Bio',v('bio'),'f:bio'],...(a!='ig'?[['Banner',p[a].banner,`slot:${a}.banner`]]:[]),...(HLA.includes(a)?[['Highlights',src(p,a).hl.length,'sec:hl']]:[])]}
function meter(){const t=todo(),d=t.filter(x=>x[1]).length,n=Math.round(d/t.length*100);return`<div class="meter"><b>Your ${APPS[S.app]} is ${n}% complete</b><div class="mb"><i style="width:${n}%"></i></div>${d<t.length?`<div class="todo">${t.filter(x=>!x[1]).map(x=>`<button class="lk" data-go="${x[2]}">${x[0]}</button>`).join('')}</div>`:'<p class="hint">All done. Save a picture or compare it with your others.</p>'}</div>`}
function railBox(){const t=todo(),d=t.filter(x=>x[1]).length,n=Math.round(d/t.length*100),f=t.find(x=>!x[1]);return`<div class="rm"><b>${APPS[S.app]} ${n}%</b><div class="mb"><i style="width:${n}%"></i></div>${f?`<button class="lk" data-go="${f[2]}">Next: ${f[0]}</button>`:'<span>All done</span>'}</div>`}
function form(){
 const p=P(),a=S.app,z=mine(),N=APPS[a],isHl=HLA.includes(a);if(sel>=p.photos.length)sel=-1;
 if(sec=='hl'&&!isHl||sec=='posts'&&!POSTS[a])sec='profile';
 const ae=document.activeElement,ak=ae?.closest?.('#form,#nav,#apps,#quick')&&ae.tagName=='BUTTON'&&[...ae.attributes].find(q=>q.name.startsWith('data-'));
 for(const k of['undo','undo2'])$(k).disabled=!hist.length;for(const k of['redo','redo2'])$(k).disabled=!fut.length;
 $('sets').innerHTML=S.sets.map((s,i)=>`<option value="${i}"${i==S.cur?' selected':''}>${esc(s.label||'Untitled')}</option>`).join('')+'<option value="new">+ New profile</option>';
 $('apps').innerHTML=Object.entries(APPS).map(([k,n])=>`<button data-app="${k}" class="${k==a?'on':''}" aria-pressed="${k==a}">${n}</button>`).join('');
 $('nav').innerHTML=[['home','Home','home'],['profile','Profile','person'],...(isHl?[['hl','Stories','star']]:[]),...(POSTS[a]?[['posts',a=='sc'?'Stories':a=='tt'||a=='yt'?'Videos':'Posts','image']]:[]),['style','Style','drop'],...(EXT?EXT.nav:[])].map(([k,n,i])=>`<button data-sec="${k}" class="${k==sec?'on':''}" aria-pressed="${k==sec}">${svg(i)}<span>${n}</span></button>`).join('')+railBox();
 $('quick').innerHTML=`<button data-act="save">Save</button><button data-act="tryit" class="${tryit?'on':''}" aria-pressed="${tryit}">${tryit?'Edit':'Try it'}</button>${showing()?.v?`<button data-act="sound">${sound?'Mute':'Sound'}</button>`:''}<button data-act="cmp">Compare</button>${a=='sc'?'':`<button data-act="theme">${z.theme!='light'?'Light':'Dark'}</button>`}<button data-act="view">${z.view=='me'?'As visitor':'As you'}</button>`;
 const b=ownB(),fxr=fxRow();
 const cell=(s,i,g,on,x='')=>`<button class="pic${on?' sel':''}" data-i="${i}" data-grid="${g}" aria-label="${g=='lib'?'Photo':'Post'} ${i+1}${x?', '+x:''}" aria-pressed="${!!on}">${th(s)||'<span class="none">No photo</span>'}${vb(s)}${x?`<b>${x}</b>`:''}</button>`;
 const R={
 home:()=>`<section><h2 class="bar">Home</h2><div class="mq"><span>★ tap anything on the phone to edit it ★ drag a photo onto the phone to use it ★ one profile, seven apps ★ put up a good front ★</span></div>${meter()}
 <h3 class="sub">My photos and videos (${p.photos.length})</h3>
 ${p.photos.length?`<div class="pics"><label class="up add">${svg('plus')}<span>Add</span><input type="file" id="f-photos" accept="image/*,video/*" multiple data-up="photos" aria-label="Add photos"></label>${p.photos.map((s,i)=>cell(s,i,'lib',i==sel)).join('')}</div>`:`<label class="up drop">${svg('image')}<strong>Add your photos</strong><span>Or videos. Pick as many as you want</span><input type="file" id="f-photos" accept="image/*,video/*" multiple data-up="photos" aria-label="Add photos"></label>`}
 ${POSTS[a]&&a!='x'?CK(`Turn new photos into ${N} ${POSTS[a][1]}`,'auto'):''}
 ${sel>=0?`<div class="box"><h3>Use this photo as</h3><div class="row"><button data-act="toav">Profile picture</button>${a!='ig'?'<button data-act="toban">Banner</button>':''}${isHl?'<button data-act="tostory">Story</button><button data-act="tohl">Highlight</button>':''}${POSTS[a]?`<button data-act="topost">New ${POSTS[a][0]}</button>`:''}<button data-act="delph">Delete photo</button></div></div>`:p.photos.length?`<div class="row"><button data-act="autofill">Fill empty spots for me</button><button data-act="clearph">Clear photos</button></div><p class="hint">Drag a photo onto the phone to use it there: your picture, the banner, a highlight or the grid.</p>`:''}</section>`,
 profile:()=>`<section><h2 class="bar">Profile</h2>${SL('Profile picture',b+'avatar')}${a!='ig'?SL('Banner',a+'.banner'):''}
 ${TB('About',[['Name',b+'name',{ph:'Your name'}],['Username',b+'user',{ph:'username'}]])}${F('Bio',b+'bio',{area:1,ph:'Say something, or don’t'})}${fxr}
 ${{ig:()=>TB('Numbers',[['Posts','ig.posts',{ph:'Counts for you'}],['Followers','ig.followers'],['Following','ig.following']])+TB('Note and music',[['Note or song','ig.note'],['Artist','ig.noteSub'],['Profile song','ig.music'],['Song artist','ig.musicSub']])+CK('Private account','ig.lock'),
  tt:()=>TB('Numbers',[['Following','tt.following'],['Followers','tt.followers'],['Likes','tt.likes']])+TB('Extras',[['Pronouns','tt.pron'],['Thought bubble','tt.note']]),
  sc:()=>TB('Details',[['Followers','sc.followers'],['Location chip','sc.loc'],['Second chip','sc.chip'],['Background','sc.color',{type:'color'}]]),
  dc:()=>TB('Status',[['Custom status','dc.status'],['Presence','dc.dot',{opts:[['online','Online'],['idle','Idle'],['dnd','Do not disturb'],['offline','Invisible']]}],['Pronouns','dc.pron']])+TB('Details',[['Server tag','dc.tag'],['Badges (emoji)','dc.badges'],['Orbs','dc.orbs'],['Member since','dc.since']])+TB('Extras',[['Emoji around picture','dc.deco',{ph:'🍁🌰'}],['Profile effect','dc.fx',{opts:Object.entries(DCF)}]])+`<h3 class="sub">Colors</h3><div class="row dcps">${Object.entries(DCP).map(([n,c])=>`<button data-dcp="${n}"><i style="background:linear-gradient(${c[0]},${c[1]});color:${c[2]}">Aa</i>${n}</button>`).join('')}</div>`+CK('Custom profile colors','dc.custom')+(p.dc.custom?`<div class="tbl">${[['Top','dc.color'],['Bottom','dc.color2'],['Button','dc.btn'],['Banner','dc.ban'],['Name','dc.nameColor'],['Name 2','dc.nameColor2']].map(([l,k])=>F(l,k,{type:'color'})).join('')}${F('Name effect','dc.nameFx',{opts:[['solid','Solid'],['fade','Fade to name 2'],['glow','Soft glow'],['neon','Neon, name 2 glow']]})}</div><p class="hint">Text turns dark or light by itself so it stays readable.</p>`:''),
  yt:()=>TB('Channel',[['Subscribers','yt.followers'],['Pronouns','yt.pron'],['Link','yt.link',{ph:'yoursite.com'}]]),
  fb:()=>TB('Details',[['Friends','fb.followers'],['Works at','fb.work'],['Went to','fb.school'],['Lives in','fb.lives'],['From','fb.from'],['Relationship','fb.rel',{ph:'It’s complicated'}]]),
  x:()=>TB('Details',[['Following','x.following'],['Followers','x.followers'],['Location','x.loc'],['Joined','x.joined',{ph:'December 2026'}]])}[a]()}
 <h3 class="sub">Sharing</h3><label class="ck"><input type="checkbox" id="f-share"${p.own[a].on?'':' checked'}>Share this with my other apps</label><p class="hint">${p.own[a].on?`Off, so ${N} keeps its own picture, name, bio${isHl?', highlights':''} and look.${sharers().length?` Turn it on to match ${names(sharers())}.`:''}`:sharers().length>1?`Matches ${names(sharers().filter(k=>k!=a))}. Change one and they all change.`:'Nothing else is sharing yet. Turn this on for another app and it will match this one.'}</p>${p.own[a].on?`<div class="row"><select class="btn" id="f-copyfrom" aria-label="Copy a profile from another app"><option value="">Copy from…</option>${APPK.filter(k=>k!=a).map(k=>`<option value="${k}">${APPS[k]}</option>`).join('')}</select><span class="hint">Copies it once. They stay separate.</span></div>`:''}
 <details ${ideas.length?'open':''}><summary>Username ideas</summary><div class="row" style="margin-top:8px"><label class="f">Color<select id="vibe">${Object.keys(WORDS).map(w=>`<option${w==vibe?' selected':''}>${w}</option>`).join('')}</select></label><button data-act="ideas" style="align-self:end">Suggest names</button></div><div class="row" style="margin-top:10px">${ideas.map(w=>`<button data-idea="${w}">${w}</button>`).join('')}</div></details></section>`,
 hl:storiesTab,
 posts:()=>{const L=list(a),[one,mn]=POSTS[a],i=L.findIndex(o=>o.pid==psel),o=L[i],q=`${base(a)}.${i}`,live=L.filter(o=>!o.hide).length,bg=o=>[o.pin&&'Pinned',o.hide&&'Archived'].filter(Boolean).join(', ');
  return`<section><h2 class="bar">${N} ${mn}</h2><div class="row"><button class="go" data-act="newpost">New ${one}</button><label class="up alt">Upload photos<input type="file" id="f-postpics" accept="image/*,video/*" multiple data-up="posts" aria-label="Upload photos as ${mn}"></label>${L.length?`<button data-act="many" aria-pressed="${!!many}">${many?'Done':'Select several'}</button>`:''}</div>
  <p class="hint">${L.length?`${live} showing${L.length>live?`, ${L.length-live} archived`:''}. ${many?'Tap the ones you want.':'Tap one to edit it. Hold and drag to reorder.'}`:`No ${mn} yet. Make one here, or upload photos to make several at once.`}</p>
  ${many?`<div class="box"><h3>${many.size} selected</h3><div class="row"><button data-bulk="all">Select all</button><button data-bulk="pin"${many.size?'':' disabled'}>Pin</button><button data-bulk="hide"${many.size?'':' disabled'}>Archive or restore</button>${copyTo(a,!many.size)}<button data-bulk="del"${many.size?'':' disabled'}>Delete</button></div></div>`:''}
  ${L.length?WORDY(a)?`<div class="rows">${L.map((o,j)=>`<button class="pic prow${(many?many.has(o.pid):j==i)?' sel':''}" data-i="${j}" data-grid="post" aria-pressed="${!!(many?many.has(o.pid):j==i)}">${o.img?`<span class="mini">${th(o.img)}</span>`:''}<span class="tx">${esc(o.text||'Empty post')}<small>${esc([o.date,o.likes&&o.likes+' likes',bg(o)].filter(Boolean).join(' · '))}</small></span></button>`).join('')}</div>`:`<div class="pics">${L.map((o,j)=>cell(o.img,j,'post',many?many.has(o.pid):j==i,bg(o))).join('')}</div>`:''}
  ${o&&!many?`<div class="box" id="ped"><div class="row" style="justify-content:space-between"><h3>Edit ${one} ${i+1}</h3><button data-act="${op==o.pid?'closepost':'openpost'}">${op==o.pid?'Back to profile':'See it open'}</button></div>
   ${mediaEd(o,q,a)}${F(a=='sc'||a=='yt'?'Title':WORDY(a)?'Text':'Caption',q+'.text',{area:1})}${fxr}${TB('Numbers',NUM[a].map(([l,k,x])=>[l,`${q}.${k}`,x]))}
   <div class="row">${a=='sc'?'':'<button data-act="nums">Make up numbers</button>'}<button data-act="ppin">${o.pin?'Unpin':'Pin to top'}</button><button data-act="phide">${o.hide?'Restore':'Archive'}</button></div>
   <div class="row"><button data-act="pearlier"${i?'':' disabled'}>Move earlier</button><button data-act="plater"${i<L.length-1?'':' disabled'}>Move later</button><button data-act="pdup">Duplicate</button>${copyTo(a)}<button data-act="pdel">Delete</button></div></div>`:''}</section>`},
 style:()=>`<section><h2 class="bar">Style</h2><h3 class="sub">Skin</h3><div class="row"><button data-skin="steel" class="${steel()?'on':''}" aria-pressed="${steel()}">Steel</button><button data-skin="y2k" class="${steel()?'':'on'}" aria-pressed="${!steel()}">Y2K</button><button data-audio>AUDIO: OFF</button></div>${steel()?CK('Tint the steel with my color','tint'):''}<h3 class="sub wp">Wallpaper</h3><div class="papers">${Object.keys(PAPER).map(k=>`<button data-paper="${k}" class="${(p.paper||'stars')==k?'sel':''}" aria-pressed="${(p.paper||'stars')==k}"><svg viewBox="0 0 150 150" aria-hidden="true">${PAPER[k]}</svg><span>${k}</span></button>`).join('')}</div>
 ${TB('This profile',[['Label','label'],['Facade color','color',{type:'color'}],['Screen theme',b+'theme',{opts:a=='dc'?[['light','Light'],['ash','Ash'],['dark','Dark'],['onyx','Onyx']]:[['dark','Dark'],['light','Light']]}],['Seen by',b+'view',{opts:[['me','You'],['them','A visitor']]}],['Clock',b+'time']])}
 <label class="ck wp"><input type="checkbox" id="f-glit" ${S.noGlit?'':'checked'}>Sparkles</label>
 <div class="row"><button data-act="match">Match colors to photos</button><button data-act="new">New profile</button><button data-act="dup">Duplicate</button><button data-act="delset"${S.sets.length<2?' disabled':''}>Delete profile</button></div>
 <h3 class="sub">Nexus account</h3><div class="row"><button data-acct><span>Sign in</span></button></div><h3 class="sub">Share</h3><p class="hint">Make a view-only link a friend can open and tap through.</p><div class="row"><button data-act="link">Share a link</button></div><h3 class="sub">Backup</h3><p class="hint">A backup file holds your profiles and photos, but not videos. Use it to move them without an account.</p><div class="row"><button data-act="backup">Save backup</button><label class="up alt">Open backup<input type="file" id="f-restore" accept=".json,application/json" aria-label="Open backup"></label></div></section>`};
 if(VIEW){$('nav').innerHTML=$('quick').innerHTML='';$('apps').querySelectorAll('button').forEach(b=>b.hidden=!VIEWA.includes(b.dataset.app)||VIEWA.length<2);return}
 $('form').innerHTML=(R[sec]||EXT.pages[sec])();cropAll();const br=$('form').querySelector('.bar');if(br)br.dataset.l=br.textContent.trim()[0];$('stx').textContent=window.facadeStatus?.()||(DESK?'SAVED ON THIS COMPUTER':idb?'SAVED ON THIS DEVICE':'NOT SAVED: PRIVATE BROWSING');window.facadeAudio?.();EXT?.after?.(sec);
 if(ak){const t=document.querySelector(`[${ak.name}="${CSS.escape(ak.value)}"]`);t?.focus({preventScroll:true})}}
const names=l=>l.map(k=>APPS[k]).join(', ').replace(/, ([^,]*)$/,' and $1');
const copyTo=(a,off)=>`<select class="btn" data-copy aria-label="Copy to another app"${off?' disabled':''}><option value="">Copy to…</option>${Object.keys(POSTS).filter(k=>k!=a).map(k=>`<option value="${k}">${APPS[k]}</option>`).join('')}</select>`;
const fxName=p=>{const k=p.split('.');return{name:'Name',bio:'Bio',label:'Highlight label',status:'Custom status',note:'Note',text:/^stories/.test(p)?'Story text':S.app=='sc'||S.app=='yt'?'Title':WORDY(S.app)?'Post text':'Caption'}[k.at(-1)]||'Name'};
const okFx=p=>/(^|\.)(name|bio|status|note|text)$|(^|\.)hl\.\d+\.label$/.test(p);
const all=()=>{for(const a in POSTS){const L=list(a);for(const o of L)if(o.more){o.more=o.more.filter(Boolean);if(!o.img)o.img=o.more.shift()||null}L.sort((x,y)=>!!y.pin-!!x.pin)}form();draw();save()};
const edit=f=>{commit(true);f();all()};
const curPost=()=>list(S.app).find(o=>o.pid==psel);
function setField(e){const p=e.dataset.b;if(!p)return;commit();let v=e.type=='checkbox'?e.checked:e.type=='range'?+e.value:e.value;
 put(p,v);if(p=='tint'||p=='dc.custom'||/(^|\.)(theme|view)$|^stories.*live$/.test(p))return all();draw();save();if(p=='label')$('sets').options[S.cur].textContent=v||'Untitled';for(const k of['undo','undo2'])$(k).disabled=false;$('redo').disabled=$('redo2').disabled=true}
$('form').addEventListener('input',e=>{const t=e.target;if(t.id=='vibe'){vibe=t.value;mkIdeas();form();return}if(t.id=='f-glit'){S.noGlit=!t.checked;glit();save();return}setField(t)});
$('form').addEventListener('focusin',e=>{const p=e.target.dataset?.b;if(p&&okFx(p)){lastField=p;if($('fxl'))$('fxl').textContent='Fancy text changes: '+fxName(p)}});
// what you see never changes when you flip the switch, except to match apps that already share
function share(on){const a=S.app,first=!sharers().length;edit(()=>{const p=P();if(on){if(first)for(const k of SOLO)p[k]=structuredClone(p.own[a][k]);p.own[a].on=false}else p.own[a]=solo(p)});toast(!on?`${APPS[a]} is separate again.`:first?'On. Turn it on for another app to match them.':`${APPS[a]} now matches ${names(sharers().filter(k=>k!=a))}.`)}
$('form').addEventListener('change',async e=>{const t=e.target;
 if(t.id=='f-share')return share(t.checked);
 if(t.id=='f-copyfrom'){const k=t.value;if(!k)return;edit(()=>{P().own[S.app]=solo(src(P(),k))});toast(`Copied from ${APPS[k]}`);return}
 if(t.dataset.copy!=null&&t.value){const to=t.value,src=many?list(S.app).filter(o=>many.has(o.pid)):[curPost()];edit(()=>{list(to).push(...src.map(o=>{const n={...structuredClone(o),pid:uid(),pin:false};if(n.more)n.more=n.more.slice(0,LIMIT[to]-1);return n}));many=null});toast(`Copied to ${APPS[to]}`);return}
 if(t.id=='f-restore')return restore(t.files[0]);
 const p=t.dataset?.up;if(!p)return;const fs=[...t.files];if(fs.length)intake(fs,p)});
/* drag to reorder: mouse drags right away, touch after a short hold */
let dg=null,noClick=false;const endDrag=()=>{if(!dg)return;clearTimeout(dg.tm);dg.gh?.remove();dg.t.classList.remove('lift');document.querySelector('.over')?.classList.remove('over');setAim(null);dg=null};
const startDrag=()=>{if(!dg||many)return;dg.on=true;const r=dg.t.getBoundingClientRect(),g=dg.gh=dg.t.cloneNode(true);g.className+=' ghost';g.style.cssText=`width:${r.width}px;height:${r.height}px;left:${r.left}px;top:${r.top}px`;dg.ox=dg.x-r.left;dg.oy=dg.y-r.top;document.body.append(g);dg.t.classList.add('lift');navigator.vibrate?.(8)};
document.addEventListener('pointerdown',e=>{const t=e.target.closest('#form .pic[data-i],#tray .pic[data-i]');noClick=false;if(!t||e.button)return;dg={t,x:e.clientX,y:e.clientY,i:+t.dataset.i,g:t.dataset.grid,touch:e.pointerType!='mouse'};if(dg.touch)dg.tm=setTimeout(startDrag,300)});
addEventListener('pointermove',e=>{if(!dg)return;if(!dg.on){if(Math.hypot(e.clientX-dg.x,e.clientY-dg.y)>8)dg.touch?endDrag():startDrag();if(!dg?.on)return}
 dg.gh.style.left=e.clientX-dg.ox+'px';dg.gh.style.top=e.clientY-dg.oy+'px';const tg=target(e.clientX,e.clientY);dg.drop=tg&&!(dg.g=='story'&&/^(new)?post/.test(tg.k))?tg.k:null;setAim(dg.drop?tg:null);dg.gh.dataset.tip=dg.drop?dg.g=='post'&&/^post:/.test(dg.drop)?'Move here':TIP(dg.drop):'';const o=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pic[data-i]');document.querySelector('.over')?.classList.remove('over');dg.to=null;if(o&&o!=dg.t){o.classList.add('over');dg.to=+o.dataset.i}
 const E=$('edit'),b=E.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||dg.drop&&e.clientY<b.top)return;if(e.clientY>b.bottom-50)E.scrollTop+=9;else if(e.clientY<b.top+50)E.scrollTop-=9});
addEventListener('pointerup',()=>{if(!dg)return;const{on,to,i,g,drop:dk}=dg;endDrag();if(!on)return;noClick=true;setTimeout(()=>noClick=false,60);if(dk){const o=g=='lib'?P().photos[i]:g=='story'?P().stories[S.app][i]:list(S.app)[i],m=g=='lib'?o:o?.img;if(g=='story'&&/^hl:|^newhl/.test(dk))return edit(()=>{const L=mine().hl;let h=L[+dk.slice(3)];if(dk=='newhl')L.push(h={label:'new',img:null,s:[]});if(!h.s.includes(o.sid))h.s.push(o.sid)});if(m)drop(dk,[m],g=='post'&&/^post:/.test(dk)?i:null);return}if(to!=null)edit(()=>{const L=g=='lib'?P().photos:g=='story'?P().stories[S.app]:list(S.app);L.splice(to,0,L.splice(i,1)[0]);if(g=='lib')sel=-1})});
addEventListener('pointercancel',endDrag);document.addEventListener('touchmove',e=>{if(dg?.on)e.preventDefault()},{passive:false});$('form').addEventListener('contextmenu',e=>{if(e.target.closest('.pic'))e.preventDefault()});
function tint(){let r=0,g=0,b=0,n=0;const k=document.createElement('canvas');k.width=k.height=24;const q=k.getContext('2d',{willReadFrequently:true});for(const s of P().photos){const i=pic(s.id);if(!i)continue;q.drawImage(i,0,0,24,24);const d=q.getImageData(0,0,24,24).data;for(let j=0;j<d.length;j+=4){const M=Math.max(d[j],d[j+1],d[j+2]),m=Math.min(d[j],d[j+1],d[j+2]),w=(M-m)**2/255+.01;r+=d[j]*w;g+=d[j+1]*w;b+=d[j+2]*w;n+=w}}if(!n)return null;return'#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('')}
const fmt=n=>n>=1e6?(n/1e6).toFixed(1).replace('.0','')+'M':n>=1e4?(n/1e3).toFixed(1).replace('.0','')+'K':Math.round(n).toLocaleString('en-US');
function nums(o){const a=S.app,f=String(P()[a].followers||''),m=parseFloat(f.replace(/,/g,''))*(/k/i.test(f)?1e3:/m/i.test(f)?1e6:1)||150,r=(x,y)=>x+Math.random()*(y-x),v=m*r(.8,6)+20,l=a=='ig'?m*r(.12,.5)+3:v*r(.05,.18);o.views=fmt(v);o.likes=fmt(l);o.com=fmt(l*r(.02,.12));o.rep=fmt(l*r(.05,.2))}
const move=(L,i,d)=>{[L[i],L[i+d]]=[L[i+d],L[i]]};const psi=()=>list(S.app).findIndex(o=>o.pid==psel);
const useSel=still=>cp(P().photos[sel],still);
const ACT={save:()=>savePic(),cmp:()=>compare(),
 theme:()=>edit(()=>{const z=mine();z.theme=z.theme=='light'?'dark':'light'}),view:()=>edit(()=>{const z=mine();z.view=z.view=='me'?'them':'me'}),
 new:()=>edit(()=>{S.sets.push(blank(S.sets.length+1));S.cur=S.sets.length-1;fresh();sec='home'}),
 dup:()=>{edit(()=>{const n=structuredClone(P());n.id=uid();n.label+=' copy';delete n.plan;S.sets.splice(S.cur+1,0,n);S.cur++;fresh()});toast('Copied. You’re editing the copy.')},
 delset:()=>{edit(()=>{S.sets.splice(S.cur,1);S.cur=Math.max(0,S.cur-1);fresh()});toast('Profile deleted. Undo brings it back.')},
 delph:()=>edit(()=>{P().photos.splice(sel,1);sel=-1}),clearph:()=>{edit(()=>{P().photos=[];sel=-1});toast('Photos cleared. Posts keep their pictures.')},
 toav:()=>{edit(()=>put(ownB()+'avatar',useSel(true)));toast('Profile picture set')},toban:()=>{edit(()=>{P()[S.app].banner=useSel(true)});toast('Banner set')},tohl:()=>{edit(()=>{const s=mkS(useSel(),{live:false});P().stories[S.app].push(s);mine().hl.push({label:'new',img:useSel(true),s:[s.sid]})});toast('Highlight added')},
 topost:()=>{edit(()=>{const o=mk(useSel());list(S.app).unshift(o);psel=o.pid;sec='posts'});},
 autofill:()=>{edit(()=>{const p=P(),n=p.photos.length;let i=0;const nx=()=>{return cp(p.photos[i++%n],true)};const z=mine(),a=S.app;if(!z.avatar)z.avatar=nx();if(a!='ig'&&!p[a].banner)p[a].banner=nx();if(HLA.includes(a)){if(!z.hl.length)for(let j=0;j<Math.min(3,n);j++)z.hl.push({label:'new',img:nx(),s:[]});for(const h of z.hl)h.img??=nx()}if(p.posts[a]&&!p.posts[a].length)p.posts[a]=p.photos.map(s=>mk(cp(s)))});toast('Filled in. Undo if you don’t like it.')},
 'hl+':()=>edit(()=>{const n=mine().hl.length,s=P().photos[n%(P().photos.length||1)];mine().hl.push({label:'new',img:s?slot(s.id):null,s:[]})}),'hl-':()=>edit(()=>mine().hl.pop()),
 newpost:()=>{edit(()=>{const o=mk(null);if(WORDY(S.app))o.date='now';list(S.app).unshift(o);psel=o.pid;many=null});show($('ped'));spot('post:'+psel)},
 many:()=>{many=many?null:new Set();form()},
 openpost:()=>{op=psel;sv=null;pg=0;$('view').scrollTop=0;form();draw()},closepost:()=>closeOpen(),
 nums:()=>edit(()=>nums(curPost())),ppin:()=>edit(()=>{const o=curPost();o.pin=!o.pin}),phide:()=>edit(()=>{const o=curPost();o.hide=!o.hide}),
 pearlier:()=>edit(()=>move(list(S.app),psi(),-1)),plater:()=>edit(()=>move(list(S.app),psi(),1)),
 pdup:()=>edit(()=>{const i=psi(),o={...structuredClone(curPost()),pid:uid()};list(S.app).splice(i+1,0,o);psel=o.pid}),
 pdel:()=>{edit(()=>{list(S.app).splice(psi(),1);psel=op=null});toast('Deleted. Undo brings it back.')},
 ideas:()=>{mkIdeas();form()},
 match:()=>{const t=tint();if(!t)return toast('Add a photo first.');edit(()=>{const p=P();p.color=mix(t,'#000000',.2);if(S.app=='sc')p.sc.color=mix(t,'#000000',.6);if(S.app=='dc'){p.dc.color=mix(t,'#000000',.6);p.dc.color2=mix(t,'#000000',.8);p.dc.nameColor=mix(t,'#ffffff',.5)}})},
 backup:async()=>{const im={};for(const k of new Set((JSON.stringify(S).match(/"id":"u[^"]+"/g)||[]).map(q=>q.slice(6,-1))))if(url(k))im[k]=url(k);putFile('facade-backup.json',new Blob([JSON.stringify({facade:1,state:S,img:im})],{type:'application/json'}),'Backup saved')}};
async function restore(f){if(!f)return;try{const j=JSON.parse(await f.text());if(!j.facade||!j.state?.sets?.length)throw 0;for(const[k,u]of Object.entries(j.img||{}))if(/^u\w+$/.test(k)&&/^data:image\/(jpeg|png|webp);base64,/.test(u)&&await loadUrl(k,u))await tx('img','readwrite',o=>o.put(u,k)).catch(()=>{});
 const c=clean(j.state);edit(()=>{for(const s of c.sets){s.id=uid();for(const a in POSTS)for(const o of a=='x'?s.x.posts:s.posts[a])o.pid=uid();S.sets.push(s)}S.cur=S.sets.length-c.sets.length;fresh()});toast(`${c.sets.length} profile${c.sets.length>1?'s':''} added from your backup`)}catch{toast('That isn’t a Facade backup file.')}}
const fresh=()=>{sel=-1;psel=op=many=sv=ssel=null;pg=0;ideas=[];lastField='name';$('view').scrollTop=0};
const spot=k=>setTimeout(()=>{const h=hits.find(q=>q[4]==k||(k=='hl'&&/hl/.test(q[4])));if(h&&!op)$('view').scrollTop=Math.max(0,h[1]*$('view').clientWidth/W-(innerWidth<720?48:140))},90);
const show=el=>{if(!el)return;el.scrollIntoView({block:'start',behavior:'auto'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')};
/* tap the phone, land on the right field */
function jump(k){const i=k.indexOf(':'),t=i<0?k:k.slice(0,i),v=k.slice(i+1);
 if(t=='post'&&v.startsWith('pl-'))return EXT.open(v.slice(3));if(t=='pg'){const n=media(cur(P(),S.app)).length;pg=cl(pg+ +v,0,n-1);form();return draw()}if(t=='sv')return svGo(+v);if(t=='back')return closeOpen();
 if(t=='u'){const[w,x]=v.split(':'),q=x||op,f=(s,k)=>s.has(k)?s.delete(k):s.add(k);if(w=='like'||w=='save')f(U[w],q);else if(w=='fol')f(U.fol,P().id+S.app);else U.tab[S.app]=+x;return draw()}
 if(tryit||VIEW){if(op||sv)return;if(t=='slot'&&/avatar/.test(v)&&liveS(P(),S.app).length)return watch('live');if(t=='hl')return hlS(P(),mine().hl[+v]).length?watch(+v):0;if(t=='post'){op=v;pg=0;$('view').scrollTop=0;form();draw()}return}
 many=null;lastField=t=='hl'?ownB()+`hl.${v}.label`:'name';
 if(t=='newhl'){sec='hl';document.body.classList.add('open');return ACT['hl+']()}
 if(t=='newpost'){sec='posts';document.body.classList.add('open');return ACT.newpost()}
 if(t=='sec')sec=v;else if(t=='post'){sec='posts';psel=v}else if(t=='hl')sec='hl';else sec='profile';
 document.body.classList.add('open');form();
 if(t=='post')return show($('ped'));if(t=='sec'){$('edit').scrollTop=0;return}
 const el=$(id(t=='hl'?ownB()+`hl.${v}.label`:t=='f'&&/^(name|user|bio)$/.test(v)?ownB()+v:v));if(!el)return;show(el.closest('.box,.slot,.f')||el);if(t!='slot')el.focus({preventScroll:true})}
$('view').addEventListener('click',e=>{const r=$('cv').getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k+y0;if(isT()&&!op&&!sv&&S.app!='dc'){const u=(e.clientY-$('phone').getBoundingClientRect().top)*k;if(u>2300&&!(S.app=='sc'&&(x<370||x>810)))return $('view').scrollTo({top:0,behavior:'smooth'})}for(let i=hits.length;i--;){const[a,b,w,h,c]=hits[i];if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return jump(c)}});
/* while trying it out: double-click likes, and scrolling or arrows go to the next post */
$('view').addEventListener('dblclick',()=>{if(isT()&&op&&media(cur(P(),S.app)||{more:[]}).length<2){U.like.add(op);draw()}});
const nextP=d=>{const L=plist(P(),S.app),i=L.findIndex(o=>o.pid==op)+d;if(op&&L[i]){op=L[i].pid;pg=0;$('view').scrollTop=0;draw()}};let nx_=0;
$('view').addEventListener('wheel',e=>{if(!isT()||!op||S.app!='tt'&&S.app!='sc')return;e.preventDefault();if(e.timeStamp-nx_<450||Math.abs(e.deltaY)<12)return;nx_=e.timeStamp;nextP(e.deltaY>0?1:-1)},{passive:false});
addEventListener('keydown',e=>{if(!isT()||$('dlg').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key=='Escape'&&(op||sv))closeOpen();else if(op&&(e.key=='ArrowDown'||e.key=='ArrowUp')&&(S.app=='tt'||S.app=='sc')){e.preventDefault();nextP(e.key=='ArrowDown'?1:-1)}else if((op||sv)&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){e.preventDefault();jump((sv?'sv:':'pg:')+(e.key=='ArrowRight'?1:-1))}});
document.addEventListener('click',e=>{{const u=e.target.closest('summary[data-cropsum]');if(u)cropOpen=u.parentElement.open?null:u.dataset.cropsum}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.act)ACT[d.act]();else if(d.go)jump(d.go);
 else if(d.sec){const o=document.body.classList;if(sec==d.sec&&o.contains('open'))o.remove('open');else{o.add('open');if(sec!=d.sec){sec=d.sec;many=null;lastField=sec=='hl'?ownB()+'hl.0.label':'name';$('edit').scrollTop=0}if(innerWidth<720)sec=='hl'?spot('hl'):sec=='profile'&&($('view').scrollTop=0)}form();if(EXT)draw()}
 else if(d.app){S.app=d.app;psel=op=many=sv=ssel=null;pg=0;lastField='name';$('view').scrollTop=0;all()}
 else if(d.i!=null&&d.grid){if(noClick)return;const i=+d.i;if(d.grid=='lib'){sel=sel==i&&sec=='home'?-1:i;sec='home';form();return}if(d.grid=='story'){const s=P().stories[S.app][i];ssel=ssel==s.sid?null:s.sid;lastField=`stories.${S.app}.${i}.text`;form();if(ssel)$('sed').scrollIntoView({block:'nearest'});return}const o=list(S.app)[i];if(many){many.has(o.pid)?many.delete(o.pid):many.add(o.pid);form();return}psel=psel==o.pid?null:o.pid;pg=0;if(op){op=psel;draw()}lastField=`${base(S.app)}.${i}.text`;form();if(psel){$('ped').scrollIntoView({block:'nearest'});spot('post:'+psel)}}
 else if(d.bulk){const L=list(S.app),h=L.filter(o=>many.has(o.pid));if(d.bulk=='all'){many=new Set(many.size==L.length?[]:L.map(o=>o.pid));return form()}
  if(d.bulk=='del'){edit(()=>{const k=many;put(base(S.app),L.filter(o=>!k.has(o.pid)));many=null;psel=op=null});toast(`${h.length} deleted. Undo brings them back.`)}else edit(()=>{const k=d.bulk,on=!h.every(o=>o[k]);h.forEach(o=>o[k]=on)})}
 else if(d.skin){S.skin=d.skin;all()}
 else if(d.paper)edit(()=>{P().paper=d.paper});
 else if(d.fx){let p=lastField;if(!okFx(p)||get(p)==null||sec=='profile'&&/posts|hl/.test(p))p='name';if(sec=='posts'&&curPost())p=`${base(S.app)}.${psi()}.text`;if(/^(name|bio)$/.test(p))p=ownB()+p;edit(()=>put(p,fancy(get(p),d.fx)))}
 else if(d.idea)edit(()=>put(ownB()+'user',d.idea));
 else if(d.hd!=null)edit(()=>mine().hl.splice(+d.hd,1));
 else if(d.hu!=null)edit(()=>move(mine().hl,+d.hu,-1));
 else if(d.clear)edit(()=>put(d.clear,null));
 else if(d.pick){open_('Pick a photo',`<div class="pics">${P().photos.map((s,i)=>`<button class="pic" data-use="${i}" aria-label="Photo ${i+1}">${th(s)}</button>`).join('')}</div>`);$('dlgBody').onclick=v=>{const u=v.target.closest('[data-use]');if(!u)return;const s=P().photos[+u.dataset.use];$('dlg').close();edit(()=>put(d.pick,cp(s,!/posts|stories/.test(d.pick))))}}});
$('sets').onchange=e=>{if(e.target.value=='new')return ACT.new();S.cur=+e.target.value;fresh();all()};
const swap=(from,to)=>{if(!from.length)return;to.push(JSON.stringify(S));const a=S.app;S=JSON.parse(from.pop());S.app=a;sel=-1;many=sv=null;last=0;all()};
const undo=()=>swap(hist,fut);$('undo').onclick=$('undo2').onclick=undo;$('redo').onclick=$('redo2').onclick=()=>swap(fut,hist);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='z'&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();e.shiftKey?swap(fut,hist):undo()}});
const open_=(t,h)=>{$('dlgT').textContent=t;$('dlgBody').onclick=null;$('dlgBody').innerHTML=h;if(!$('dlg').open)$('dlg').showModal()};
$('dlgX').onclick=()=>$('dlg').close();
/* sparkles */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
$('glit').innerHTML=[[6,18],[91,12],[4,47],[95,38],[9,72],[92,66],[5,90],[94,88]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--s:${14+i%3*8}px;animation-delay:${-i*.7}s"></i>`).join('');
const glit=()=>{$('glit').hidden=!!S.noGlit};let lt=0;
$('stage').addEventListener('pointermove',e=>{if(steel()||e.pointerType!='mouse'||S.noGlit||calm.matches||e.timeStamp-lt<55)return;lt=e.timeStamp;const s=document.createElement('i'),r=$('stage').getBoundingClientRect();s.className='tr';s.style.cssText=`left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;--s:${8+Math.random()*10}px`;$('trail').append(s);setTimeout(()=>s.remove(),600)});
/* ---------- photos and videos ---------- */
// a slot is {id,x,y,z}: a picture and how it's cropped. A video also has v (the clip) and its first frame is the picture.
const vids=new Map();
const cp=(s,still)=>{const o=slot(s.id,s.x,s.y,s.z);if(s.v&&!still){o.v=s.v;o.d=s.d}return o};
const isVid=f=>/^video\//.test(f.type)||/\.(mov|mp4|m4v|webm)$/i.test(f.name);
const media=o=>[o.img,...(o.more||[])].filter(Boolean);
const LIMIT={ig:20,tt:35,sc:20,x:4,yt:1,fb:20};
async function addMedia(f){if(!isVid(f)){const k=await addFile(f);return k&&slot(k)}
 const u=URL.createObjectURL(f),e=document.createElement('video');e.muted=true;e.playsInline=true;e.preload='auto';const wait=n=>new Promise((r,j)=>{const t=setTimeout(j,15000);e.addEventListener(n,()=>{clearTimeout(t);r()},{once:true});e.onerror=j});
 try{const l=wait('loadeddata');e.src=u;e.load();await l;if(DESK?e.duration>900||f.size>4e9:e.duration>90||f.size>150e6){toast(DESK?'Videos can be up to 15 minutes and 4 GB.':'Videos can be up to 90 seconds and 150 MB.');return null}
  const s=wait('seeked');e.currentTime=Math.min(.15,e.duration/2||0);await s;
  const k=Math.min(1,1400/Math.max(e.videoWidth,e.videoHeight)),q=document.createElement('canvas');q.width=e.videoWidth*k|0;q.height=e.videoHeight*k|0;q.getContext('2d').drawImage(e,0,0,q.width,q.height);
  const id='u'+uid(),d=q.toDataURL('image/jpeg',.88),v='v'+uid();await loadUrl(id,d);vids.set(v,u);tx('img','readwrite',o=>{o.put(d,id);return DESK?DESK.video(v,f):o.put(new Blob([f],{type:f.type||'video/mp4'}),v)}).catch(()=>toast('This browser is out of space, so that video won’t be remembered.'));
  return{...slot(id),v,d:Math.round(e.duration)}
 }catch{URL.revokeObjectURL(u);return null}}
const vidUrl=async v=>{if(vids.has(v))return vids.get(v);if(DESK)return DESK.videoUrl(v);const b=await tx('img','readonly',o=>o.get(v)).catch(()=>null);if(!(b instanceof Blob))return null;const u=URL.createObjectURL(b);vids.set(v,u);return u};
/* whatever is open on the phone: a post (op, page pg) or a story (sv) */
let looping=false,lastF=0;
const showing=()=>{if(sv){return svList()[sv.i]?.img}const o=cur(P(),S.app);if(!o)return null;const m=media(o);return m[Math.min(pg,m.length-1)]};
async function media_(){const w=showing(),v=w?.v||null;if(live&&live.v!==v){live.el.pause();live.el.removeAttribute('src');live=null}
 if(v&&!live){const e=document.createElement('video');live={v,el:e};e.muted=!sound;e.loop=!sv;e.playsInline=true;const u=await vidUrl(v);if(live?.el!==e)return;if(!u){live={v,el:e,none:true};return}e.src=u;e.play().catch(()=>{});run()}else if(sv?.play)run()}
function run(){if(looping)return;looping=true;const f=t=>{if(!(live&&!live.none)&&!sv?.play){looping=false;return}if(t-lastF>30){lastF=t;if(sv?.play){const l=svList(),s=l[sv.i],e=live&&!live.none?live.el:null,d=(s?.img?.v&&s.img.d||5)*1e3;sv.p=Math.min(1,(performance.now()-sv.t)/d);if(sv.p>=1)svGo(1)}body($('cv'),P(),S.app);top_()}requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---------- stories ---------- */
const mkS=(img,o={})=>({sid:uid(),img,text:'',ty:'mid',ts:'m',look:'box',stk:'',date:'now',live:true,...o});
const story=(p,sid)=>{for(const a of HLA){const s=p.stories[a].find(s=>s.sid==sid);if(s)return s}};
const liveS=(p,a)=>(p.stories[a]||[]).filter(s=>s.live);
const hlS=(p,h)=>(h.s||[]).map(i=>story(p,i)).filter(Boolean);
const cover=(p,h)=>h.img||hlS(p,h)[0]?.img||null;
const svList=()=>!sv?[]:sv.from=='live'?liveS(P(),S.app):hlS(P(),mine().hl[sv.from]||{});
function watch(from,play=!calm.matches){sv={from,i:0,p:0,t:performance.now(),play};if(!svList().length){sv=null;toast('No stories in there yet.');return}op=null;$('view').scrollTop=0;form();draw()}
function svGo(n){const L=svList(),i=sv.i+n;if(i<0)sv.i=0;else if(i>=L.length)sv=null;else sv.i=i;if(sv){sv.t=performance.now();sv.p=0}else form();draw()}
const closeOpen=()=>{op=sv=null;pg=0;$('view').scrollTop=0;form();draw()};
const RINGS={auto:'Automatic',new:'New story',close:'Close friends',seen:'Already seen',none:'None'};
const ringOf=(p,a)=>{const r=p[a].ring||'auto';return r!='auto'?r:liveS(p,a).length?'new':'seen'};
function RING(k,x,y,r,w,grey){if(k=='none')return;let col=grey;if(k=='close')col='#3ecf62';if(k=='new'){col=c.createLinearGradient(x-r,y+r,x+r,y-r);col.addColorStop(0,'#ffb13d');col.addColorStop(.5,'#f0386b');col.addColorStop(1,'#a13be0')}O(x,y,r,null,col,w)}
const segs=(n,i,p,y)=>{const g=8,w=(1119-g*(n-1))/n;for(let j=0;j<n;j++){RR(30+j*(w+g),y,w,7,4,'#ffffff66');if(j<=i){const f=j<i?1:p;if(f>0)RR(30+j*(w+g),y,Math.max(7,w*f),7,4,'#fff')}}};
const pages=(x,y,w,h,n)=>{if(n>1){hit(x,y,w*.35,h,'pg:-1');hit(x+w*.65,y,w*.35,h,'pg:1')}};
/* a story, full screen */
function SD(p,a){const v=V(p,a),L=svList(),s=L[sv.i],h=sv.from=='live'?null:mine().hl[sv.from];c.fillStyle='#000';c.fillRect(0,0,W,30000);if(!s)return SH;
 IMG(s.img,0,150,W,2200,44,'#3a3a3e');c.save();c.beginPath();c.roundRect(0,150,W,2200,44);c.clip();fade(150,520,'#000a','#0000');c.restore();
 hit(0,340,W*.35,2000,'sv:-1');hit(W*.35,340,W*.65,2000,'sv:1');segs(L.length,sv.i,sv.play?sv.p||0:1,176);
 if(h)AV(cover(p,h),92,256,48);else AV(v('avatar'),92,256,48);const nm=h?h.label||v('user'):v('user'),nw=T(nm,162,s.snd?250:270,43,700,'#fff','left',560);T(s.date,180+nw,s.snd?250:270,43,400,'#ffffffc0','left',220);if(s.snd){IC('music',176,284,34,'#fff');T(s.snd,204,296,34,400,'#fff','left',640)}
 IC('dots',990,256,54,'#fff');IC('close',1098,256,62,'#fff',2.500);hit(1020,190,159,140,'back');
 if(s.text){const z=s.ts=='s'?46:s.ts=='l'?88:64,lh=z*1.32,K=wrap(s.text,z,700,960).slice(0,8),bh=K.length*lh,y0_=s.ty=='top'?430:s.ty=='low'?2230-bh:1250-bh/2;K.forEach((l,i)=>{const y=y0_+i*lh+z,w=mw(l,z,700);if(!l)return;if(s.look=='box')RR(590-w/2-26,y-z*1.02,w+52,lh+2,16,'#fff');c.save();if(s.look=='glow'){c.shadowColor='#ff5fa8';c.shadowBlur=34}else if(s.look=='plain'){c.shadowColor='#000c';c.shadowBlur=18}T(l,590,y,z,700,s.look=='box'?'#111':'#fff','center');if(s.look=='glow')T(l,590,y,z,700,'#fff','center');c.restore()})}
 if(s.stk){const t=fit(s.stk,46,700,760),w=mw(t,46,700)+72,y=s.ty=='low'?1500:1900;RR(590-w/2,y,w,96,24,'#fffffff2');T(t,590,y+64,46,700,'#c2185b','center')}
 RR(36,2382,900,108,54,null,'#ffffff99');T('Send message',86,2451,44,400,'#fff');IC('heart',1005,2436,66,'#fff');IC('send',1105,2436,66,'#fff');return SH}
/* up to four photos in one X post */
function quad(M,x,y,w,h,r=40){const n=M.length,g=8,W2=(w-g)/2,H2=(h-g)/2;if(n<2)return IMG(M[0],x,y,w,h,r);c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();if(n==2){IMG(M[0],x,y,W2,h);IMG(M[1],x+W2+g,y,W2,h)}else if(n==3){IMG(M[0],x,y,W2,h);IMG(M[1],x+W2+g,y,W2,H2);IMG(M[2],x+W2+g,y+H2+g,W2,H2)}else M.slice(0,4).forEach((m,i)=>IMG(m,x+i%2*(W2+g),y+(i/2|0)*(H2+g),W2,H2));if(n>4){c.fillStyle='#0008';c.fillRect(x+W2+g,y+H2+g,W2,H2);T('+'+(n-4),x+W2+g+W2/2,y+H2+g+H2/2+34,96,600,'#fff','center')}c.restore()}
const badge=(o,x,y)=>{const m=media(o);if(o.pin)return;if(m.length>1)IC('stack',x,y,46,'#fff',2);else if(m[0]?.v)IC('tri',x,y,38,'#fff',2.500,1)};

/* ---------- crop by dragging ---------- */
const AR=p=>/avatar|hl\./.test(p)?1:/tt\.banner/.test(p)?1179/400:/sc\.banner/.test(p)?1179/925:/dc\.banner/.test(p)?1179/411:/x\.banner/.test(p)?1179/472:/yt\.banner/.test(p)?1083/299:/fb\.banner/.test(p)?1179/664:/posts\.yt/.test(p)?16/9:/posts\.fb/.test(p)?1:/^stories/.test(p)?1179/2200:/x\.posts/.test(p)?957/640:/posts\.sc/.test(p)?389/671:391/522;
const CR=p=>{const s=get(p);return s&&url(s.id)?`<div class="crop${AR(p)==1&&!/hl\./.test(p)?' rnd':''}" data-crop="${p}" style="aspect-ratio:${AR(p)};--ar:${AR(p)}" tabindex="0" role="group" aria-label="Crop. Drag to move, pinch or scroll to zoom, or use the arrow, plus and minus keys."><img alt="" draggable="false" src="${esc(url(s.id))}"></div><div class="row"><button data-cz="-1" aria-label="Zoom out">−</button><button data-cz="1" aria-label="Zoom in">+</button><button data-cz="0">Reset</button><span class="hint">Drag to move. Pinch or scroll to zoom.</span></div>`:''};
function layCrop(e){const s=get(e.dataset.crop),i=e.firstElementChild,w=e.clientWidth,h=e.clientHeight;if(!s||!w)return;if(!i.naturalWidth){i.onload=()=>layCrop(e);return}const k=Math.max(w/i.naturalWidth,h/i.naturalHeight)*(s.z||1),W1=i.naturalWidth*k,H1=i.naturalHeight*k;i.style.cssText=`width:${W1}px;height:${H1}px;left:${(w-W1)*s.x/100}px;top:${(h-H1)*s.y/100}px`;e._f=[w-W1,h-H1]}
const cropAll=()=>document.querySelectorAll('.crop').forEach(layCrop);
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function cropBy(e,dx,dy,z){const s=get(e.dataset.crop);if(!s)return;if(z)s.z=+cl((s.z||1)*z,1,5).toFixed(3);const[fx,fy]=e._f||[0,0];if(dx&&fx<-.5)s.x=+cl(s.x+dx/fx*100,0,100).toFixed(2);if(dy&&fy<-.5)s.y=+cl(s.y+dy/fy*100,0,100).toFixed(2);layCrop(e);const t=e.closest('.slot')?.querySelector('.th img');if(t)t.style.objectPosition=`${s.x}% ${s.y}%`;draw()}
{const F_=$('form'),pts=new Map();let on=null,dist=0;
F_.addEventListener('pointerdown',e=>{const t=e.target.closest('.crop');if(!t)return;e.preventDefault();t.focus({preventScroll:true});if(!pts.size)commit(true);on=t;pts.set(e.pointerId,[e.clientX,e.clientY]);try{t.setPointerCapture(e.pointerId)}catch{}dist=0});
F_.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o||!on)return;const n=[e.clientX,e.clientY];pts.set(e.pointerId,n);if(pts.size>1){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(dist)cropBy(on,(n[0]-o[0])/2,(n[1]-o[1])/2,d/dist);dist=d}else cropBy(on,n[0]-o[0],n[1]-o[1])});
const up=e=>{if(!pts.delete(e.pointerId))return;dist=0;if(!pts.size){on=null;save();btns()}};F_.addEventListener('pointerup',up);F_.addEventListener('pointercancel',up);
let wt=0;F_.addEventListener('wheel',e=>{const t=e.target.closest('.crop');if(!t)return;e.preventDefault();if(!wt)commit(true);clearTimeout(wt);wt=setTimeout(()=>{wt=0;save();btns()},300);cropBy(t,0,0,Math.exp(-e.deltaY*(e.ctrlKey?.012:.0022)))},{passive:false});
F_.addEventListener('keydown',e=>{const t=e.target.closest?.('.crop');if(!t)return;const m={ArrowLeft:[14,0],ArrowRight:[-14,0],ArrowUp:[0,14],ArrowDown:[0,-14],'+':[0,0,1.1],'=':[0,0,1.1],'-':[0,0,1/1.1]}[e.key];if(!m)return;e.preventDefault();commit();cropBy(t,...m);save();btns()});
F_.addEventListener('toggle',cropAll,true);addEventListener('resize',cropAll)}
const btns=()=>{for(const k of['undo','undo2'])$(k).disabled=!hist.length;for(const k of['redo','redo2'])$(k).disabled=!fut.length};

/* ---------- drop photos onto the phone ---------- */
const at=(x,y)=>{const r=$('cv').getBoundingClientRect(),k=W/r.width;return[(x-r.left)*k,(y-r.top)*k+y0]};
const TIP=k=>k.startsWith('slot:')?(/banner/.test(k)?'Banner':/avatar/.test(k)?'Profile picture':'This spot'):k.startsWith('hl:')?'Add to highlight':k=='newhl'?'New highlight':'New '+(POSTS[S.app]?.[0]||'post');
function target(x,y){const e=document.elementFromPoint(x,y);if(!e)return null;const s=e.closest('.slot[data-slot]');if(s)return{k:'slot:'+s.dataset.slot,el:s};if(!e.closest('#phone')||op||sv)return null;const[X,Y]=at(x,y);for(let i=hits.length;i--;){const[a,b,w,h,k]=hits[i];if(X>=a&&X<=a+w&&Y>=b&&Y<=b+h&&/^(slot:|hl:|newhl|post:|newpost)/.test(k)&&(POSTS[S.app]||!/post/.test(k)))return{k,r:[a,b,w,h]}}return null}
function setAim(t){document.querySelector('.slot.over')?.classList.remove('over');t?.el?.classList.add('over');const n=t?.r||null;if(String(n)!=String(aim)){aim=n;top_()}}
function drop(k,ms,from){if(!ms.length)return;const i=k.indexOf(':'),v=k.slice(i+1);let m='';edit(()=>{const p=P(),a=S.app;
 if(k.startsWith('slot:')){put(v,cp(ms[0],!/posts|stories/.test(v)));m=TIP(k)+' set';return}
 if(k=='newhl'||k.startsWith('hl:')){const n=ms.map(s=>mkS(cp(s),{live:false}));p.stories[a].push(...n);const L=mine().hl;let h=L[+v];if(k=='newhl')L.push(h={label:'new',img:cp(ms[0],true),s:[]});h.s=[...(h.s||[]),...n.map(s=>s.sid)];m=k=='newhl'?'New highlight made':`Added to ${h.label||'the highlight'}`;return}
 const L=list(a);if(from!=null){const o=L.splice(from,1)[0],j=L.findIndex(q=>q.pid==v);L.splice(j<0?0:j+(j>=from?1:0),0,o);m='Moved';return}
 const j=Math.max(0,L.findIndex(q=>q.pid==v));L.splice(j,0,...ms.map(s=>mk(cp(s),WORDY(a)?{date:'now'}:{})));m=ms.length>1?`${ms.length} added`:`New ${POSTS[a][0]} added`});toast(m)}
{const over=e=>{if(!e.dataTransfer?.types.includes('Files'))return;e.preventDefault();setAim(target(e.clientX,e.clientY))};
for(const z of[$('stage'),$('edit')]){z.addEventListener('dragover',over);z.addEventListener('dragleave',e=>{if(!z.contains(e.relatedTarget))setAim(null)});z.addEventListener('drop',async e=>{const fs=[...e.dataTransfer?.files||[]];if(!fs.length)return;e.preventDefault();const t=target(e.clientX,e.clientY);setAim(null);if(!t&&z==$('edit')&&sec=='posts'&&POSTS[S.app])return intake(fs,'posts');if(!t&&z==$('edit')&&sec=='hl')return intake(fs,'stories');if(!t)return intake(fs,'photos');toast('Adding…');const ms=[];for(const f of fs){const m=await addMedia(f);if(m)ms.push(m)}if(!ms.length)return toast('That file couldn’t be opened.');drop(t.k,ms)})}}
/* every way of adding files ends up here */
async function intake(fs,p){const who=P().id,app=S.app;toast(fs.length>1?`Adding ${fs.length} files…`:'Adding…');const ms=[];for(const f of fs){const m=await addMedia(f);if(m)ms.push(m)}const i=S.sets.findIndex(s=>s.id==who);if(!ms.length||i<0){toast('That file couldn’t be opened.');return}
 const back=S.cur;S.cur=i;commit(true);const L=P().photos,first=!L.length;let over=0;
 if(p=='photos'){L.push(...ms.map(m=>cp(m)));if(P().auto&&POSTS[app]&&app!='x')list(app).push(...ms.map(m=>mk(cp(m))))}
 else if(p=='posts')list(app).push(...ms.map(m=>mk(cp(m))));
 else if(p=='stories'){const n=ms.map(m=>mkS(cp(m)));P().stories[app].push(...n);ssel=n[0].sid}
 else if(p.startsWith('more:')){const o=get(p.slice(5)),room=LIMIT[app]-media(o).length;over=Math.max(0,ms.length-room);const add=ms.slice(0,Math.max(0,room)).map(m=>cp(m));if(!o.img&&add.length)o.img=add.shift();o.more=[...(o.more||[]),...add]}
 else put(p,cp(ms[0],!/posts|stories/.test(p)));
 if(p!='photos'&&!/avatar|banner/.test(p))for(const m of ms)if(!L.some(q=>q.id==m.id))L.push(cp(m));
 if(first&&P().color==HUE&&L.length){const c=tint();if(c)P().color=mix(c,'#000000',.2)}S.cur=back;all();toast(over?`${APPS[app]} posts hold ${LIMIT[app]}, so ${over} didn’t fit.`:ms.length<fs.length?`${fs.length-ms.length} couldn’t be opened. The rest are in.`:ms.length>1?`${ms.length} added`:'Added')}

/* ---------- the Stories tab ---------- */
const vb=s=>s?.v?'<i class="vd" aria-label="Video">▶</i>':'';
function storiesTab(){const p=P(),a=S.app,z=mine(),b=ownB(),N=APPS[a],L=p.stories[a],i=L.findIndex(s=>s.sid==ssel),s=L[i],q=`stories.${a}.${i}`,on=liveS(p,a).length,inH=s=>z.hl.some(h=>h.s?.includes(s.sid));
 return`<section><h2 class="bar">${N} stories</h2><div class="row"><label class="up go">Add stories<input type="file" id="f-stories" accept="image/*,video/*" multiple data-up="stories" aria-label="Add stories"></label>${p.photos.length?'<button data-act="spick">From my photos</button>':''}${on?`<button data-watch="live">Watch ${on} live</button>`:''}</div>
 <p class="hint">${L.length?`${on} showing now, ${L.length-on} saved. Tap one to edit it.`:'Stories show when someone taps your picture. Save them to highlights to keep them on your profile.'}</p>
 ${L.length?`<div class="pics tall">${L.map((s,j)=>`<button class="pic${j==i?' sel':''}" data-i="${j}" data-grid="story" aria-label="Story ${j+1}${s.live?', showing now':''}${inH(s)?', in a highlight':''}" aria-pressed="${j==i}">${th(s.img)}${vb(s.img)}<b>${s.live?'Live':inH(s)?'Saved':'Off'}</b></button>`).join('')}</div>`:''}
 ${s?`<div class="box" id="sed"><div class="row" style="justify-content:space-between"><h3>Edit story ${i+1}</h3><button data-watch="one">See it</button></div>${SL('Photo or video',q+'.img')}${F('Text on it',q+'.text',{area:1})}${fxRow()}
  <div class="tbl">${F('Text style',q+'.look',{opts:[['box','White box'],['plain','Plain'],['glow','Neon']]})}${F('Text size',q+'.ts',{opts:[['s','Small'],['m','Medium'],['l','Large']]})}${F('Text spot',q+'.ty',{opts:[['top','Top'],['mid','Middle'],['low','Bottom']]})}${F('Sticker',q+'.stk',{ph:'@friend or a place'})}${F('Song',q+'.snd')}${F('Posted',q+'.date',{ph:'2h'})}</div>
  ${CK('Showing now',q+'.live')}
  <h3>Save to highlights</h3><div class="row">${z.hl.map((h,j)=>{const y=h.s?.includes(s.sid);return`<button data-inhl="${j}" class="${y?'on':''}" aria-pressed="${!!y}">${esc(h.label||'Highlight '+(j+1))}</button>`}).join('')}<button data-inhl="new">+ New</button></div>
  <div class="row"><button data-smove="-1"${i?'':' disabled'}>Move earlier</button><button data-smove="1"${i<L.length-1?'':' disabled'}>Move later</button><button data-act="sdel">Delete</button></div></div>`:''}
 <div class="tbl"><h3 class="sub">Ring</h3>${F('Around your picture',a+'.ring',{opts:Object.entries(RINGS)})}</div>
 <h3 class="sub">Highlights</h3><div class="row" style="justify-content:space-between"><h3>How many?</h3><div class="row step"><button data-act="hl-" aria-label="Fewer highlights"${z.hl.length?'':' disabled'}>−</button><b aria-live="polite">${z.hl.length}</b><button data-act="hl+" aria-label="More highlights">+</button></div></div>
 ${z.hl.length&&!s?fxRow():''}${z.hl.map((h,j)=>{const T_=hlS(p,h);return`<div class="box"><div class="row" style="justify-content:space-between"><h3>${T_.length} ${T_.length==1?'story':'stories'}</h3>${T_.length?`<button data-watch="${j}">Watch</button>`:''}</div>${T_.length?`<div class="pics tall sm">${T_.map(s=>`<button class="pic" data-hs="${j}:${s.sid}" aria-label="Take this story out of the highlight">${th(s.img)}<b>✕</b></button>`).join('')}</div>`:''}${SL('Cover',`${b}hl.${j}.img`)}${!h.img&&T_.length?'<p class="hint">Using its first story.</p>':''}${F('Label',`${b}hl.${j}.label`)}<div class="row"><button data-hu="${j}"${j?'':' disabled'}>Move earlier</button><button data-hd="${j}">Remove</button></div></div>`}).join('')}</section>`}
const fxRow=()=>`<div class="fx"><p class="hint" id="fxl">Fancy text changes: ${fxName(lastField)}</p><div class="scroll">${Object.entries(FN).map(([k,n])=>`<button data-fx="${k}">${esc(fancy(n,k))}</button>`).join('')}</div></div>`;
// all photos and videos in one post
function mediaEd(o,q,a){const M=media(o),lim=LIMIT[a];return`${SL(M.length>1?'Cover':'Photo or video',q+'.img')}${(o.more||[]).map((m,i)=>SL(`${m.v?'Video':'Photo'} ${i+2}`,`${q}.more.${i}`)+`<div class="row"><button data-mv="${i}">Make it the cover</button></div>`).join('')}${M.length<lim?`<h3>Add more to this ${POSTS[a][0]} (${M.length} of ${lim})</h3><div class="row"><label class="up alt">Upload<input type="file" id="f-more" accept="image/*,video/*" multiple data-up="more:${q}" aria-label="Upload more photos or videos"></label>${P().photos.length?'<button data-act="pmore">From my photos</button>':''}</div>`:''}`}
// choose several from My photos, in the order you tap them
function pickMany(title,max,add){const pick=[];open_(title,`<p class="hint">Tap them in the order you want.${max<99?` Room for ${max} more.`:''}</p><div class="pics">${P().photos.map((s,i)=>`<button class="pic" data-use="${i}" aria-pressed="false" aria-label="${s.v?'Video':'Photo'} ${i+1}">${th(s)}${vb(s)}</button>`).join('')}</div><div class="row"><button class="go" id="spGo" disabled>Add</button></div>`);
 $('dlgBody').onclick=e=>{const u=e.target.closest('[data-use]');if(u){const i=+u.dataset.use,at=pick.indexOf(i);if(at>=0)pick.splice(at,1);else if(pick.length>=max)return toast(`That’s all that fits.`);else pick.push(i);
   for(const b of $('dlgBody').querySelectorAll('[data-use]')){const n=pick.indexOf(+b.dataset.use);b.classList.toggle('sel',n>=0);b.setAttribute('aria-pressed',n>=0);b.querySelector('b')?.remove();if(n>=0)b.insertAdjacentHTML('beforeend',`<b>${n+1}</b>`)}
   $('spGo').disabled=!pick.length;$('spGo').textContent=pick.length?`Add ${pick.length}`:'Add'}
  if(e.target.id=='spGo'&&pick.length){const m=pick.map(i=>cp(P().photos[i]));$('dlg').close();edit(()=>add(m));toast(m.length>1||pick.length>1?`${pick.length} added`:'Added')}}}
Object.assign(ACT,{
 tryit:()=>{tryit=!tryit;for(const k of['like','save','fol'])U[k].clear();U.tab={};if(!tryit)return closeOpen();form();toast('Tap posts, tabs, Follow and the heart. Edit takes you back.')},
 sound:()=>{sound=!sound;if(live&&!live.none){live.el.muted=!sound;live.el.play().catch(()=>{})}form()},
 link:()=>document.dispatchEvent(new Event('facade-link')),
 tostory:()=>{edit(()=>{const s=mkS(useSel());P().stories[S.app].push(s);ssel=s.sid;sec='hl'})},
 spick:()=>pickMany('Pick photos for your story',99,m=>{const n=m.map(q=>mkS(q));P().stories[S.app].push(...n);ssel=n[0].sid}),
 pmore:()=>{const o=curPost(),n=POSTS[S.app][0];pickMany(`Add to this ${n}`,LIMIT[S.app]-media(o).length,m=>{const t=curPost();if(!t.img)t.img=m.shift();t.more=[...(t.more||[]),...m]})},
 sdel:()=>{edit(()=>{const p=P();p.stories[S.app]=p.stories[S.app].filter(s=>s.sid!=ssel);for(const o of[p,...Object.values(p.own)])for(const h of o.hl)h.s=(h.s||[]).filter(i=>i!=ssel);ssel=null;sv=null});toast('Deleted. Undo brings it back.')}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.watch){if(d.watch=='one'){const s=P().stories[S.app].find(q=>q.sid==ssel),L=liveS(P(),S.app),i=L.indexOf(s);if(i>=0){watch('live',false);sv.i=i}else{const h=mine().hl.findIndex(h=>h.s?.includes(ssel));if(h<0)return toast('Turn on “Showing now” or save it to a highlight first.');watch(h,false);sv.i=hlS(P(),mine().hl[h]).indexOf(s)}draw()}else watch(d.watch=='live'?'live':+d.watch)}
 else if(d.cz){const t=b.closest('.slot').querySelector('.crop');commit(true);if(d.cz=='0'){Object.assign(get(t.dataset.crop),{x:50,y:50,z:1});cropBy(t,0,0)}else cropBy(t,0,0,d.cz=='1'?1.18:1/1.18);save();btns()}
 else if(d.inhl)edit(()=>{const L=mine().hl;if(d.inhl=='new'){L.push({label:'new',img:null,s:[ssel]});return}const h=L[+d.inhl];h.s=h.s?.includes(ssel)?h.s.filter(i=>i!=ssel):[...(h.s||[]),ssel]});
 else if(d.smove)edit(()=>{const L=P().stories[S.app];move(L,L.findIndex(s=>s.sid==ssel),+d.smove)});
 else if(d.hs){const[j,s]=d.hs.split(':');edit(()=>{const h=mine().hl[+j];h.s=h.s.filter(i=>i!=s)})}
 else if(d.mv)edit(()=>{const o=curPost(),i=+d.mv,m=o.more[i];o.more[i]=o.img;o.img=m;pg=0});
 else if(d.dcp){const[n,f]=[d.dcp,DCP[d.dcp]];edit(()=>Object.assign(P().dc,{custom:true,color:f[0],color2:f[1],nameColor:f[2],nameColor2:f[3],btn:f[4]}));toast(n+' colors on')}});

/* export */
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
const putFile=async(n,b,ok)=>{try{if(DESK){if(await DESK.save(n,b))toast(ok)}else if(dl){await dl.save({filename:n,data:b});toast(ok)}else if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()}else toast('Saving files isn’t available here.')}catch{toast('Not saved.')}};
const savePic=()=>{let full=false;const go=()=>{const o=shot(P(),S.app,full,$('view').scrollTop*W/$('view').clientWidth);$('out').src=o.toDataURL('image/png');$('xs').className=full?'':'on';$('xf').className=full?'on':'';
  {const f=new File([''],'a.png',{type:'image/png'}),sh=$('xsh');sh.hidden=!(navigator.canShare&&navigator.canShare({files:[f]}));sh.onclick=()=>o.toBlob(b=>navigator.share({files:[new File([b],'facade-'+S.app+'.png',{type:'image/png'})]}).catch(()=>{}),'image/png')}
  $('xd').onclick=()=>o.toBlob(async b=>{const n=`facade-${S.app}-${un(V(P(),S.app)('user')).replace(/[^\w-]+/g,'-')||'profile'}.png`;if(DESK)return putFile(n,b,'Picture saved');try{if(dl){await dl.save({filename:n,data:b});toast('Picture saved')}else if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()}else toast('Press and hold the picture to save it.')}catch{toast('Not saved. You can press and hold the picture instead.')}},'image/png')};
 open_('Save picture',`<div class="row"><button id="xs">One screen</button><button id="xf">Whole profile</button><button id="xd" class="go">Save file</button><button id="xsh" hidden>Share</button>${DESK?'<button id="xc">Copy</button><button data-act="every">Save every app</button>':''}<button data-act="link">Share a link</button></div>${DESK?'':'<p class="hint">On a phone, press and hold the picture to save it to your photos.</p>'}<img id="out" alt="Your finished mockup">`);
 if(DESK)$('xc').onclick=async()=>{await DESK.copyPic(shot(P(),S.app,full,$('view').scrollTop*W/$('view').clientWidth));toast('Picture copied')};$('xs').onclick=()=>{full=false;go()};$('xf').onclick=()=>{full=true;go()};go()};
const compare=()=>{const go=m=>{const ko=op,ks=sv;op=sv=null;const L=m?Object.keys(APPS).map(a=>[P(),a,APPS[a]]):S.sets.map(s=>[s,S.app,s.label]);$('ca').className=m?'':'on';$('cb').className=m?'on':'';$('cl').innerHTML=L.map(([p,a,n],i)=>`<figure data-cmp="${m?a:i}"><img alt="${esc(n)} preview" src="${shot(p,a,false,0,.42).toDataURL('image/jpeg',.85)}"><figcaption>${esc(n)}</figcaption><button>Open</button></figure>`).join('');op=ko;sv=ks;$('cl').onclick=e=>{const f=e.target.closest('[data-cmp]');if(!f)return;$('dlg').close();fresh();if(m)S.app=f.dataset.cmp;else S.cur=+f.dataset.cmp;all()}};
 open_('Compare',`<div class="row"><button id="ca">All profiles</button><button id="cb">All apps</button></div><div class="cmp" id="cl"></div>`);$('ca').onclick=()=>go(0);$('cb').onclick=()=>go(1);go(0)};
/* start */
let isReady;const ready=new Promise(r=>isReady=r);
form();draw();glit();try{const n=(+localStorage.getItem('facade-hits')||0)+1;localStorage.setItem('facade-hits',n);$('led').textContent=String(n).padStart(6,'0')}catch{$('cnt').hidden=true}
new ResizeObserver(()=>top_()).observe($('phone'));
(async()=>{idb=await openDB();try{navigator.storage?.persist?.()}catch{}try{const s=VIEW?null:await tx('kv','readonly',o=>o.get('state'));if(s&&!hist.length){const j=JSON.parse(s);if(j.sets?.length){S=clean(j);S.cur=Math.min(S.cur,S.sets.length-1);
  const keep=new Set((s.match(/"id":"u[^"]+"|"v":"v[^"]+"/g)||[]).map(q=>q.slice(q[1]=='i'?6:5,-1)));const ks=await tx('img','readonly',o=>o.getAllKeys())||[];
  for(const k of ks){if(keep.has(k)){if(k[0]=='v')continue;const u=await tx('img','readonly',o=>o.get(k));await loadUrl(k,u)}else tx('img','readwrite',o=>o.delete(k)).catch(()=>{})}
  form();draw();glit()}}}catch{}isReady()})();
document.fonts?.ready.then(draw);
const flush=()=>{clearTimeout(timer);return tx('kv','readwrite',o=>o.put(JSON.stringify(S),'state'))};
window.FacadeApp={ready,kit:{P,edit,save,form,draw,all,get,put,th,vb,cp,slot,mk,mkS,svg,F,CK,TB,fxRow,addMedia,intake,pickMany,back:()=>{if(op||sv)closeOpen()},hits:()=>hits,y0:()=>y0,op:()=>op,move,list,media,url,mine,LIMIT,POSTS,HLA,WORDY,APPK,APPS,shot,V,un,esc,uid,toast,open:open_,undo,redo:()=>swap(fut,hist),commit,flush,ACT,
  sec:v=>v===undefined?sec:(sec=v),field:v=>lastField=v,goto:i=>{S.cur=i;fresh()},ext:e=>{EXT=e;form();draw()}},VIEW,cp,media,cover,src,APPS,liveS,hlS,
 view:(set,apps,im,o={})=>Promise.all(Object.entries(im).filter(([k])=>!imgs.has(k)).map(([k,u])=>new Promise(r=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{imgs.set(k,i);urls.set(k,u);r()};i.onerror=r;i.src=u}))).then(()=>{VIEWA=apps;S=clean({sets:[set],cur:0,app:o.app||apps[0],skin:o.skin});S.cur=0;tryit=true;if(op&&!cur(P(),S.app))op=null;form();draw()}),
 esc,uid,toast,blank,clean,url,has:k=>!!url(k),state:()=>S,refresh:()=>form(),open:open_,close:()=>$('dlg').close(),
 kvGet:k=>tx('kv','readonly',o=>o.get(k)),kvPut:(k,v)=>tx('kv','readwrite',o=>o.put(v,k)),onSave:f=>onSave=f,
 typing:id=>P().id===id&&/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')&&!!document.activeElement.closest('#form'),
 putImg:async(k,u)=>{if(!/^data:image\/jpeg;base64,/.test(u)||!await loadUrl(k,u))return;await tx('img','readwrite',o=>o.put(u,k)).catch(()=>{});form();draw()},
 // let sync change the saved profiles without losing your place
 change:f=>{const id=P().id;const ch=f(S.sets);if(!S.sets.length)S.sets.push(blank(1));const i=S.sets.findIndex(s=>s.id===id);S.cur=i<0?0:i;if(ch){hist=[];fut=[];sel=-1;psel=op=many=sv=ssel=null;const k=onSave;onSave=null;all();onSave=k}}};
}
