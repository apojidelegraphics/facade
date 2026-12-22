// original artwork: a building front seen from below, cut into glassy shards
function art(cv,w,h,seed,o={}){const dp=Math.min(2,window.devicePixelRatio||1);cv.width=w*dp;cv.height=h*dp;const g=cv.getContext('2d');g.scale(dp,dp);let s=seed;const R=()=>(s=s*16807%2147483647)/2147483647;
 let q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#101a33');q.addColorStop(.45,'#5a7099');q.addColorStop(1,'#1a2542');g.fillStyle=q;g.fillRect(0,0,w,h);
 const vx=w*(o.vx??.44),vy=h*(o.vy??-.5);
 q=g.createRadialGradient(vx,h*.1,0,vx,h*.1,w*.5);q.addColorStop(0,'#eef4ffd8');q.addColorStop(.35,'#a9bddc80');q.addColorStop(1,'#a9bddc00');g.fillStyle=q;g.fillRect(0,0,w,h);
 // columns converging upward
 const n=o.n||11;for(let i=0;i<n;i++){const a=-w*.35+i*w*1.7/(n-1),b=a+w*.085,mid=(a+b)/2,L=(x,t)=>vx+(x-vx)*t,Y=t=>vy+(h*1.15-vy)*t,t0=.28,t1=1;
  const f=(x0,x1,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(L(x0,t0),Y(t0));g.lineTo(L(x1,t0),Y(t0));g.lineTo(L(x1,t1),Y(t1));g.lineTo(L(x0,t1),Y(t1));g.fill()};
  q=g.createLinearGradient(L(a,1),0,L(b,1),0);const lit=mid<vx;q.addColorStop(0,lit?'#1a274a':'#dbe6f7');q.addColorStop(.5,'#6f86b0');q.addColorStop(1,lit?'#dbe6f7':'#15203d');f(a,b,q);
  for(let k=1;k<6;k++){const x=a+(b-a)*k/6;f(x,x+w*.004,'#0f183055')}
  for(let k=0;k<9;k++){const t=.45+k*.065;g.strokeStyle='#0f183033';g.lineWidth=1.500;g.beginPath();g.moveTo(L(b,t),Y(t));g.lineTo(L(b+w*.085,t),Y(t));g.stroke();if(R()>.45){g.fillStyle=`rgba(225,236,252,${.08+R()*.3})`;g.beginPath();g.moveTo(L(b+w*.012,t),Y(t));g.lineTo(L(b+w*.07,t),Y(t));g.lineTo(L(b+w*.07,t+.05),Y(t+.05));g.lineTo(L(b+w*.012,t+.05),Y(t+.05));g.fill()}}}
 // arcs and light trails
 g.globalCompositeOperation='screen';for(let i=0;i<26;i++){g.strokeStyle=`rgba(190,212,245,${.05+R()*.2})`;g.lineWidth=.6+R()*3;g.beginPath();g.moveTo(-20,h*(.75+R()*.35));g.bezierCurveTo(w*.3,h*(.95-R()*.2),w*.55,h*(.8-R()*.3),w+20,h*(-.05+R()*.45));g.stroke()}
 g.globalCompositeOperation='source-over';
 // shards
 for(const[a,c]of[[[[.0,.0],[.3,0],[.06,1],[0,1]],'#16213fb0'],[[[.3,0],[.36,0],[.11,1],[.06,1]],'#dfe8f630'],[[[1,.22],[1,1],[.7,1]],'#1b274ab8'],[[[1,.12],[1,.22],[.7,1],[.66,1]],'#e9f0fa40']]){g.fillStyle=c;g.beginPath();a.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*w,y*h));g.fill()}
 // blueprint marks
 g.strokeStyle='#ffffff30';g.lineWidth=1;const cx=w*(o.cx??.77),cy=h*.42;for(const r of[.2,.29,.31,.44]){g.beginPath();g.arc(cx,cy,h*r,0,7);g.stroke()}g.setLineDash([2,7]);g.beginPath();g.arc(cx,cy,h*.37,0,7);g.stroke();g.setLineDash([]);
 g.beginPath();g.moveTo(cx-h*.6,cy);g.lineTo(cx+h*.6,cy);g.moveTo(cx,0);g.lineTo(cx,h);g.stroke();
 g.fillStyle='#ffffff10';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1)}

// draws every <canvas data-art='{"s":seed}'> and redraws when its size changes
(function(){const draw=c=>{const r=c.getBoundingClientRect(),k=Math.round(r.width)+'x'+Math.round(r.height);if(r.width<4||r.height<4||c._k===k)return;c._k=k;const o=JSON.parse(c.dataset.art);if(r.width<600)o.n=Math.min(o.n||11,8);art(c,r.width,r.height,o.s,o)};
let t;const ro=new ResizeObserver(l=>{clearTimeout(t);t=setTimeout(()=>document.querySelectorAll('canvas[data-art]').forEach(draw),60)});
document.querySelectorAll('canvas[data-art]').forEach(c=>{draw(c);ro.observe(c)})})();
