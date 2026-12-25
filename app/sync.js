// Nexus sign-in and profile sync. Facade works fully without it.
// Profiles sync to facade_profiles (owner-only). Photos stay on the device unless the person turns that off.
(function(){
const A=window.FacadeApp,lib=window.supabase,DESK=window.FacadeDesk||null,HERE=DESK?'app':'browser';if(!A||!lib)return;
// links and emails always point at the website, also from the desktop app
const SITE=DESK?'https://apojidelegraphics.github.io/facade/app/':location.origin+location.pathname;
const URL_='https://yzbnxpkuhlxsuwzbjifx.supabase.co',KEY='sb_publishable_LY-EZORCvEQqW6AeQC5a8w_Z7wmeyjn';// publishable: safe in a web page, row-level security protects the data
// same storage key as Nexus on the web, which shares this address, so one sign-in covers both
const sb=lib.createClient(URL_,KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'nexus-try-auth',...(DESK?{storage:DESK.auth}:{})}});
const $=i=>document.getElementById(i),esc=A.esc,BK='facade-photos',SH='facade-shared';
/* someone opened a view-only link: show it and touch nothing else in this browser */
if(A.VIEW){const v=lib.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'facade-view'}}),b=$('vbar');
 A.ready.then(()=>v.rpc('facade_link_get',{p_id:A.VIEW})).then(async({data,error})=>{if(error)throw error;if(!data){b.firstElementChild.textContent='This link has ended or was turned off.';return}
  const im={};for(const k of new Set((JSON.stringify(data.data).match(/"id":"u[a-z0-9]+"/g)||[]).map(x=>x.slice(6,-1))))im[k]=`${URL_}/storage/v1/object/public/${SH}/${A.VIEW}/${k}.jpg`;
  await A.view(data.data,data.apps.filter(a=>A.APPS[a]),im);b.firstElementChild.textContent='A mockup, not a real profile. Tap around to look.'}).catch(()=>{b.firstElementChild.textContent='Couldn’t open this link. Check your connection and reload.'});return}
let user=null,guest=false,me={},st='off',lastOk=0,busy=false,again=false,timer=0,missed=new Set(),swept=false,mode='in',M=null;
const fresh=u=>({user:u||null,on:true,keep:true,rev:{},up:[]});
const saveM=()=>A.kvPut('sync',JSON.stringify(M)).catch(()=>{});
const device=(()=>{const u=navigator.userAgent;return/iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows PC':'another device'})();
/* the same profile always gives the same fingerprint, whatever order its fields are in */
const canon=v=>Array.isArray(v)?'['+v.map(x=>canon(x??null)).join()+']':v&&typeof v=='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join()+'}':JSON.stringify(v??null);
const hash=p=>{const{m,...r}=p,s=canon(r);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return(a>>>0).toString(36)+(b>>>0).toString(36)+s.length.toString(36)};
const seen=new Map(),mark=t=>{for(const p of A.state().sets){const h=hash(p);if(seen.get(p.id)!==h){if(t)p.m=Date.now();seen.set(p.id,h)}}};
const plain=p=>JSON.parse(JSON.stringify(p).replace(/\\u0000/g,'').replace(/\\ud[89a-f][0-9a-f]{2}/gi,''));
const isBlank=p=>[p,...Object.values(p.own)].every(o=>!o.name&&!o.user&&!o.bio&&!o.avatar&&!o.hl?.length)&&!p.photos.length&&!Object.values(p.posts).some(l=>l.length)&&!p.x.posts.length&&!p.plan?.length&&!p.snips?.length&&!p.clips?.length&&!p.links?.list?.length&&!Object.values(p.stories||{}).some(l=>l.length);
const active=()=>user&&M&&M.on&&M.user===user.id;

/* ---------- sync ---------- */
function soon(ms=2500){if(!active())return;clearTimeout(timer);timer=setTimeout(sync,ms)}
async function sync(){
 if(!active())return;if(busy){again=true;return}busy=true;again=false;set('busy');
 try{
  const{data:rows,error}=await sb.from('facade_profiles').select('profile_id,rev,deleted,updated_at');if(error)throw error;
  if(!rows.length&&Object.values(M.rev).some(k=>k.h)){M.on=false;M.rev={};M.up=[];saveM();set('off');A.toast('Your account’s Facade data was cleared, so syncing is off. Your profiles are still here.');return}
  const need=rows.filter(r=>!r.deleted&&M.rev[r.profile_id]?.r!==r.rev).map(r=>r.profile_id),full=new Map();
  for(let i=0;i<need.length;i+=10){const q=await sb.from('facade_profiles').select('profile_id,data,rev,device,updated_at').in('profile_id',need.slice(i,i+10));if(q.error)throw q.error;for(const r of q.data)full.set(r.profile_id,r)}
  if(!active())return;mark(true);
  const push=[],first=!Object.keys(M.rev).length;let changed=false,copies=0;
  A.change(sets=>{
   const ids=new Set(rows.map(r=>r.profile_id));
   for(const r of rows){const pid=r.profile_id,k=M.rev[pid],i=sets.findIndex(s=>s.id===pid),l=sets[i],dirty=l&&(!k||hash(l)!==k.h);
    if(k&&k.r===r.rev){if(!l){if(!r.deleted)push.push({id:pid,del:true,base:r.rev})}else if(dirty||r.deleted)push.push({id:pid,base:r.rev});continue}
    if(r.deleted){if(l&&dirty)push.push({id:pid,base:r.rev});else{if(l){sets.splice(i,1);changed=true}M.rev[pid]={r:r.rev,h:''}}continue}
    const f=full.get(pid);if(!f){again=true;continue}
    let rp;try{rp=A.clean({sets:[f.data]}).sets[0]}catch{continue}rp.id=pid;const now={r:f.rev,h:hash(rp)};
    if(!l){sets.push(rp);changed=true;M.rev[pid]=now}
    else if(now.h===hash(l))M.rev[pid]=now;
    else if(!dirty){if(A.typing(pid)){again=true;continue}sets[i]=rp;changed=true;M.rev[pid]=now}
    else{// both changed: the newest keeps its place, the other becomes a copy
     const theirs=Date.parse(f.updated_at)>(l.m||0),c=structuredClone(theirs?l:rp);c.id=A.uid();c.label=(c.label||'Profile')+' (copy from '+(theirs?device:f.device||'another device')+')';
     M.rev[pid]=now;if(theirs)sets[i]=rp;else push.push({id:pid,base:f.rev});sets.splice(i+1,0,c);push.push({id:c.id,base:0});changed=true;copies++}}
   // only the very first sync tidies away the empty starter profile; a new blank one is on purpose
   if(first&&sets.length>1)for(let i=sets.length;i--;)if(sets.length>1&&!ids.has(sets[i].id)&&isBlank(sets[i])){sets.splice(i,1);changed=true}
   for(const l of sets)if(!ids.has(l.id)&&!push.some(x=>x.id===l.id)&&!isBlank(l))push.push({id:l.id,base:0});
   return changed});
  mark(false);saveM();if(copies)A.toast('This profile changed in two places, so both versions were kept.');
  for(const x of push){const p=A.state().sets.find(s=>s.id===x.id);if(!x.del&&!p)continue;const h=x.del?'':hash(p);
   const{data:q,error:e}=await sb.rpc('facade_push',{p_id:x.id,p_data:x.del?{}:plain(p),p_base:x.base,p_deleted:!!x.del,p_device:device});if(e)throw e;
   if(q.ok){M.rev[x.id]={r:q.rev,h};saveM()}else if(q.error==='too_many')A.toast('Your account holds 60 Facade profiles. Delete one to sync more.');else again=true}
  await photos();lastOk=Date.now();set('ok')
 }catch(e){set(navigator.onLine===false||/fetch|network|load failed/i.test(e?.message||'')?'offline':'error');if(/jwt|401/i.test(e?.message||''))sb.auth.refreshSession().catch(()=>{})}
 finally{busy=false;if(again)soon(1500)}}

/* ---------- photos ---------- */
const refs=()=>new Set((JSON.stringify(A.state().sets).match(/"id":"u[a-z0-9]+"/g)||[]).map(s=>s.slice(6,-1)));
const small=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1080/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k|0;c.height=i.height*k|0;c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?r(b):j(),'image/jpeg',.82)};i.onerror=j;i.src=u});
async function photos(){const uid=user.id,R=refs();
 for(const k of R)if(!A.has(k)&&!missed.has(k)){const{data}=await sb.storage.from(BK).download(`${uid}/${k}.jpg`);if(data){const u=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(data)});await A.putImg(k,u);if(!M.up.includes(k))M.up.push(k)}else missed.add(k)}
 if(M.keep)return saveM();
 for(const k of R)if(A.has(k)&&!M.up.includes(k)){const{error}=await sb.storage.from(BK).upload(`${uid}/${k}.jpg`,await small(A.url(k)),{contentType:'image/jpeg'});if(!error||/exist|duplicate/i.test(error.message)){M.up.push(k);saveM()}else if(/policy|security/i.test(error.message)){A.toast('Your account holds 200 photos. The rest stay on this device.');break}else throw error}
 if(!swept){swept=true;const{data}=await sb.storage.from(BK).list(uid,{limit:1000});const old=(data||[]).filter(f=>!R.has(f.name.replace('.jpg',''))&&Date.now()-Date.parse(f.created_at)>864e5).map(f=>`${uid}/${f.name}`);if(old.length)await sb.storage.from(BK).remove(old)}}
async function dropPhotos(){const{data,error}=await sb.storage.from(BK).list(user.id,{limit:1000});if(error)throw error;if(data.length){const q=await sb.storage.from(BK).remove(data.map(f=>`${user.id}/${f.name}`));if(q.error)throw q.error}M.up=[];saveM()}

/* ---------- view-only links ---------- */
const linkUrl=k=>SITE+'#v='+k;
async function dropLink(k){const{data,error}=await sb.storage.from(SH).list(k,{limit:200});if(error)throw error;if(data.length){const q=await sb.storage.from(SH).remove(data.map(f=>`${k}/${f.name}`));if(q.error)throw q.error}const q=await sb.from('facade_links').delete().eq('id',k);if(q.error)throw q.error}
async function links(){const{data,error}=await sb.from('facade_links').select('id,profile_id,title,apps,expires_at').order('created_at',{ascending:false});if(error)throw error;const now=Date.now(),old=data.filter(l=>Date.parse(l.expires_at)<now);for(const l of old)await dropLink(l.id).catch(()=>{});return data.filter(l=>!old.includes(l))}
// only what a visitor could see goes into a link: chosen apps, no library, no archived posts, no unsaved stories, no clips
function forLink(p,apps){const o=A.blank(1),q=JSON.parse(JSON.stringify(p)),used=new Set();o.color=q.color;
 for(const a of apps){const z=A.src(q,a);o.own[a]={on:true,name:z.name,user:z.user,bio:z.bio,avatar:z.avatar,hl:['ig','tt','fb'].includes(a)?z.hl:[],theme:z.theme,view:'them',time:z.time};o[a]=q[a];for(const h of o.own[a].hl)for(const s of h.s||[])used.add(s);if(o.posts[a])o.posts[a]=q.posts[a].filter(x=>!x.hide);if(a=='x')o.x.posts=q.x.posts.filter(x=>!x.hide)}
 for(const a of['ig','tt','fb'])o.stories[a]=q.stories[a].filter(s=>used.has(s.sid)||s.live&&apps.includes(a)).map(s=>({...s,live:s.live&&apps.includes(a)}));
 return plain(JSON.parse(JSON.stringify(o,(k,v)=>k=='v'&&/^v/.test(v)||k=='d'?undefined:v)))}
async function saveLink(id,apps,days){const p=A.state().sets[A.state().cur],data=forLink(p,apps),ids=[...new Set((JSON.stringify(data).match(/"id":"u[a-z0-9]+"/g)||[]).map(s=>s.slice(6,-1)))].filter(A.has);
 if(ids.length>80)throw Error(`A link holds 80 pictures and this has ${ids.length}. Pick fewer apps or archive some posts.`);
 const{data:q,error}=await sb.rpc('facade_link_save',{p_id:id||null,p_profile:p.id,p_title:p.label||'Profile',p_apps:apps,p_data:data,p_days:days});if(error)throw error;
 if(!q.ok)throw Error(q.error=='too_many'?'You have 10 links. Turn one off first.':q.error=='gone'?'That link is already off.':'Sign in first.');
 try{const l=await sb.storage.from(SH).list(q.id,{limit:200});if(l.error)throw l.error;const have=new Set(l.data.map(f=>f.name.slice(0,-4)));let n=0;
  const gone=[...have].filter(k=>!ids.includes(k));if(gone.length)await sb.storage.from(SH).remove(gone.map(k=>`${q.id}/${k}.jpg`));
  for(const k of ids){if(have.has(k))continue;say_(`Sending picture ${++n} of ${ids.length}…`);const u=await sb.storage.from(SH).upload(`${q.id}/${k}.jpg`,await small(A.url(k)),{contentType:'image/jpeg',cacheControl:'3600'});if(u.error)throw u.error}}
 catch(e){if(!id)await dropLink(q.id).catch(()=>{});throw e}
 return q.id}
const say_=t=>{const e=$('lkS');if(e)e.textContent=t};
async function linkBox(made){if(!user){mode='in';panel();A.toast('Sign in with Nexus to make a link.');return}
 const S=A.state(),p=S.sets[S.cur];A.open('Share a link','<div id="lkb"><p class="hint">Loading…</p></div>');let L;try{L=await links()}catch(e){$('lkb').innerHTML='<p class="err">Couldn’t reach Nexus. Check your connection.</p>';return}
 if(!$('lkb'))return;const left=e=>{const d=Math.ceil((Date.parse(e)-Date.now())/864e5);return d<2?'ends within a day':`ends in ${d} days`};
 $('lkb').innerHTML=`<p>Friends can look and tap around. They can’t change anything or see your account.</p><h3>Show these apps</h3><div>${Object.entries(A.APPS).map(([k,n])=>`<label class="ck"><input type="checkbox" name="lkA" value="${k}"${k==S.app?' checked':''}>${n}</label>`).join('')}</div>
 <label class="f">Link ends after<select id="lkD"><option value="1">1 day</option><option value="7" selected>7 days</option><option value="30">30 days</option></select></label><div class="row"><button class="go" data-lk="new">Make a link</button></div><p id="lkS" class="hint" role="status">Uploads the pictures in those apps. Anyone who has the link can see them.</p>
 ${L.map(l=>`<div class="box"><h3>${esc(l.title)}: ${l.apps.map(a=>A.APPS[a]).join(', ')}</h3><input readonly aria-label="Link" value="${esc(linkUrl(l.id))}"><p class="hint">${l.id===made?'Ready, ':'This '}${left(l.expires_at)}.</p><div class="row"><button data-lk="copy" data-k="${l.id}">Copy</button>${navigator.share?`<button data-lk="send" data-k="${l.id}">Send</button>`:''}${l.profile_id===p.id?`<button data-lk="up" data-k="${l.id}" data-apps="${l.apps.join()}">Update it</button>`:''}<button data-lk="off" data-k="${l.id}">Turn off</button></div></div>`).join('')}`}
document.addEventListener('facade-link',()=>linkBox());
document.addEventListener('click',async e=>{const b=e.target.closest('[data-lk]');if(!b)return;const k=b.dataset.k,t=b.dataset.lk;
 if(t=='copy'){const i=b.closest('.box').querySelector('input');try{await navigator.clipboard.writeText(linkUrl(k));A.toast('Link copied')}catch{i.select();A.toast('Press copy on the selected link.')}return}
 if(t=='send')return navigator.share({title:'Facade mockup',url:linkUrl(k)}).catch(()=>{});
 const D=+$('lkD').value,apps=t=='up'?b.dataset.apps.split(','):[...document.querySelectorAll('[name=lkA]:checked')].map(x=>x.value);if(t!='off'&&!apps.length)return say_('Pick at least one app.');
 b.disabled=true;try{if(t=='off'){await dropLink(k);A.toast('Link turned off');return linkBox()}const id=await saveLink(t=='up'?k:null,apps,D);A.toast(t=='up'?'Link updated':'Link ready');linkBox(id)}catch(x){say_(nice(x));b.disabled=false}});

/* ---------- what the page shows ---------- */
const ago=()=>{const s=(Date.now()-lastOk)/1e3;return s<60?'JUST NOW':s<3600?Math.floor(s/60)+' MIN AGO':'TODAY'};
const line=()=>!user?null:!M||M.user!==user.id?'SYNC: WAITING FOR YOU':!M.on?'SYNC: OFF':st==='busy'?'SYNC: ON // SAVING':st==='offline'?'SYNC: ON // OFFLINE, WILL RETRY':st==='error'?'SYNC: ON // COULDN’T SAVE, WILL RETRY':'SYNC: ON'+(lastOk?' // SAVED '+ago():'');
window.facadeStatus=line;
function set(s){st=s;paint()}
// public link pages. Only the functions in supabase/facade-v1.7.sql and facade-v1.11.sql, nothing else can touch them
{const rpc=async(f,a)=>{const{data,error}=await sb.rpc(f,a);if(error)throw error;return data},base=DESK?'https://apojidelegraphics.github.io/facade/u/':new URL('../u/',location.href.split(/[?#]/)[0]).href;
window.FacadePages={user:()=>user?.id||null,url:n=>base+'?'+n,mine:()=>rpc('facade_page_mine'),save:(n,d)=>rpc('facade_page_save',{p_name:n,p_data:JSON.parse(JSON.stringify(d).replace(/\\u0000/g,''))}),drop:n=>rpc('facade_page_drop',{p_name:n}),desk:()=>rpc('facade_page_desk'),note:(id,d)=>rpc('facade_page_note',{p_id:id,p_do:d})}}
window.FacadeCloud={on:()=>!!active()&&!M.keep,note:()=>!user?'Sign in with Nexus to use this.':!active()?'Turn on syncing first.':M.keep?'Off. Your other devices show an empty spot for these pictures.':`${M.up.length} of 200 saved. Smaller copies, private to you. Videos stay on this computer.`,
 set:on=>{if(!user){mode='in';panel();return false}if(!active()){panel();return false}M.keep=!on;saveM();paint();if(on){A.toast('Saving your pictures to the cloud…');soon(200)}return true}};
function paint(){const n=user?(me.username||me.nickname||'Account'):'Sign in';for(const b of document.querySelectorAll('[data-acct]')){b.querySelector('span').textContent=n;b.classList.toggle('in',!!user);b.title=user?'Nexus account':'Sign in with Nexus'}
 const l=line();if(l)$('stx').textContent=l;const k=$('keepb');k.hidden=!user;k.setAttribute('aria-pressed',!!M&&!M.keep);const s=$('acS');if(s&&l)s.textContent=l}
const say=t=>{const e=$('acE');if(e){e.textContent=t;e.hidden=!t}};
const nice=e=>/invalid login/i.test(e.message)?'That email and password don’t match.':/not confirmed/i.test(e.message)?'Check your email and confirm your account first.':/registered/i.test(e.message)?'That email already has an account. Sign in instead.':/fetch|network|load failed/i.test(e.message)?'Couldn’t reach Nexus. Check your connection.':e.message;
function panel(){
 if(!user){const up=mode==='up';A.open('Nexus account',`<form id="acF" class="ac"><p>${guest?'You’re using Nexus as a guest in this browser. Signing in here ends that guest session.':'Use the same email and password as Nexus ’28. Your profiles and posts will sync between your devices.'}</p><div class="row"><button type="button" data-ac="in" class="${up?'':'on'}" aria-pressed="${!up}">Sign in</button><button type="button" data-ac="up" class="${up?'on':''}" aria-pressed="${up}">Create account</button></div>${up?'<label class="f">Name (optional)<input id="acN" autocomplete="nickname" maxlength="40"></label>':''}<label class="f">Email<input id="acM" type="email" autocomplete="email" required></label><label class="f">Password<input id="acP" type="password" autocomplete="${up?'new':'current'}-password" minlength="${up?8:1}" required></label><p id="acE" class="err" role="alert" hidden></p><div class="row"><button class="go">${up?'Create account':'Sign in'}</button>${up?'':'<button type="button" data-ac="forgot">Forgot password</button>'}</div><p class="hint">${up?'This makes a Nexus account, so the <a href="https://apojidelegraphics.github.io/Nexus-28/terms/" target="_blank" rel="noopener">Nexus terms</a> apply. ':''}Photos stay on this device unless you change that after signing in.</p></form>`);return}
 if(M&&M.user!==user.id){A.open('Whose profiles are these?',`<div class="ac"><p>This ${HERE} has profiles that were synced with a different Nexus account.</p><div class="row"><button data-ac="adopt" class="go">Add them to ${esc(me.username||'my account')}</button><button data-ac="replace">Remove them and load mine</button></div><p class="hint">Removing only clears this ${HERE}. Anything already synced is still in the other account.</p></div>`);return}
 A.open('Nexus account',`<div class="ac"><p><b>${esc(me.nickname||me.username||'Signed in')}</b>${me.username?' @'+esc(me.username):''}<br><span class="hint">${esc(user.email||'')}</span></p><p id="acS" class="stl"></p>
 <label class="ck"><input type="checkbox" id="acOn"${M?.on?' checked':''}>Sync profiles on this device</label>
 <label class="ck"><input type="checkbox" id="acK"${M?.keep?'':' checked'}>Save pictures to my Nexus cloud</label><p class="hint">${M?.keep?'Off. Pictures stay on this device, and your other devices show an empty spot.':'On. Pictures upload to a private folder only you can open, up to 200, so your other devices get them too.'}</p>
 <p id="acE" class="err" role="alert" hidden></p><div class="row"><button data-ac="now" class="go">Sync now</button><button data-ac="out">Sign out</button><button data-ac="outrm">Sign out and clear this ${HERE}</button></div>
 <p class="hint">${DESK?'':'Signing out here also signs you out of Nexus in this browser. '}Your profiles stay unless you clear them.</p>
 <details><summary>Delete my synced data</summary><div class="row" style="margin-top:8px">${M?.up.length?'<button data-ac="delph">Delete uploaded photos</button>':''}<button data-ac="wipe">Delete everything Facade saved in my account</button></div><p class="hint">The profiles in this ${HERE} stay.</p></details></div>`);paint()}
function newPass(){A.open('Pick a new password','<form id="acR" class="ac"><label class="f">New password<input id="acP" type="password" autocomplete="new-password" minlength="8" required></label><p id="acE" class="err" role="alert" hidden></p><div class="row"><button class="go">Save password</button></div></form>')}
function reset(u){M=fresh(u);A.change(s=>{s.splice(0,s.length,A.blank(1));return true});seen.clear();mark(false);saveM()}
const CONF={};const sure=(b,t)=>{const k=b.dataset.ac;if(CONF[k]&&Date.now()-CONF[k]<5e3){CONF[k]=0;return true}CONF[k]=Date.now();b.textContent=t;return false};
document.addEventListener('click',async e=>{
 if(e.target.closest('[data-acct]'))return panel();
 if(e.target.closest('#keepb')){if(M){M.keep=!M.keep;saveM();paint();A.toast(M.keep?'New photos will stay on this device.':'Photos will sync to your account.');if(!M.keep)soon(200)}return}
 const b=e.target.closest('[data-ac]');if(!b)return;const k=b.dataset.ac;
 if(k==='in'||k==='up'){mode=k;return panel()}
 try{
 if(k==='forgot'){const m=$('acM').value.trim();if(!m)return say('Type your email first.');const{error}=await sb.auth.resetPasswordForEmail(m,{redirectTo:SITE});if(error)throw error;say('Check your email for a link to pick a new password.')}
 if(k==='adopt'){const c=M;M=fresh(user.id);M.keep=c.keep;saveM();A.close();sync()}
 if(k==='replace'){reset(user.id);A.close();sync()}
 if(k==='now'){missed.clear();await sync();paint()}
 if(k==='out'||k==='outrm'){if(k==='outrm'){if(!sure(b,`Clear this ${HERE}?`))return;await sync();if(active()&&st!=='ok')return say('Couldn’t save your latest changes, so nothing was cleared. Try again when you’re online.')}const rm=k==='outrm';await sb.auth.signOut({scope:'local'});if(rm)reset(null);A.close();A.toast('Signed out')}
 if(k==='delph'){if(!sure(b,'Delete uploaded photos?'))return;M.keep=true;await dropPhotos();panel();A.toast('Uploaded photos deleted. This device still has its own.')}
 if(k==='wipe'){if(!sure(b,'Delete it all? This can’t be undone'))return;M.on=false;saveM();await dropPhotos();for(const l of await links())await dropLink(l.id);const{error}=await sb.from('facade_profiles').delete().eq('user_id',user.id);if(error)throw error;M.rev={};saveM();set('off');panel();A.toast('Deleted from your account. Syncing is off.')}
 }catch(x){say(nice(x))}});
document.addEventListener('change',e=>{if(!M)return;if(e.target.id==='acOn'){M.on=e.target.checked;saveM();paint();if(M.on)sync()}if(e.target.id==='acK'){M.keep=!e.target.checked;saveM();panel();if(!M.keep)soon(200)}});
document.addEventListener('submit',async e=>{if(e.target.id!=='acF'&&e.target.id!=='acR')return;e.preventDefault();const g=e.target.querySelector('.go');g.disabled=true;say('');
 try{if(e.target.id==='acR'){const{error}=await sb.auth.updateUser({password:$('acP').value,data:{must_change_password:false}});if(error)throw error;A.close();A.toast('New password saved');return}
  const email=$('acM').value.trim(),password=$('acP').value;
  if(mode==='up'){const nickname=$('acN').value.trim();const{data,error}=await sb.auth.signUp({email,password,options:{data:{nickname},emailRedirectTo:SITE}});if(error)throw error;if(!data.session){mode='in';panel();$('acM').value=email;say('Check your email to confirm your account, then sign in.')}}
  else{const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw error}
 }catch(x){say(nice(x))}finally{g.disabled=false}});

/* ---------- start ---------- */
let inId=null;
async function enter(s){const u=s?.user||null;guest=!!u?.is_anonymous;const nu=u&&!guest?u:null;
 if(!nu){user=null;inId=null;me={};clearTimeout(timer);paint();A.refresh();return}
 user=nu;if(inId===nu.id)return;inId=nu.id;const typed=$('acF');
 if(!M.user){M.user=nu.id;saveM()}paint();
 const{data}=await sb.from('profiles').select('nickname,username').eq('id',nu.id).maybeSingle().then(x=>x,()=>({}));me=data||{};if(!me.nickname)me.nickname=nu.user_metadata?.nickname||'';paint();
 if(nu.user_metadata?.must_change_password)newPass();else if(M.user!==nu.id)panel();else{if(typed){A.close();A.toast('Signed in. Your profiles will sync.')}sync()}}
A.ready.then(async()=>{try{M=JSON.parse(await A.kvGet('sync'))}catch{}M=Object.assign(fresh(),M||{});mark(false);A.onSave(()=>{mark(true);soon()});
 sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{const was=user?.id;Promise.resolve(enter(s)).finally(()=>{if(was!==user?.id&&A.kit.sec()==='links')A.refresh()});if(ev==='PASSWORD_RECOVERY')newPass()},0));
 if(location.hash==='#account'){history.replaceState(null,'',location.pathname);const{data}=await sb.auth.getSession();if(data.session)await enter(data.session);panel()}
 setInterval(()=>{if(!document.hidden){paint();soon(0)}},60e3);addEventListener('online',()=>soon(300));document.addEventListener('visibilitychange',()=>soon(document.hidden?0:300))});
paint();
})();
