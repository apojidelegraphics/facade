// tiny click sounds, made in code. Off until someone turns them on.
(function(){const K='facade-audio';let on=false,ac;try{on=localStorage.getItem(K)==='1'}catch{}
const blip=(f,d,v)=>{if(!on)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const paint=()=>document.querySelectorAll('[data-audio]').forEach(b=>{b.textContent='AUDIO: '+(on?'ON':'OFF');b.setAttribute('aria-pressed',on)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-audio]');if(b){on=!on;try{localStorage.setItem(K,on?'1':'0')}catch{}paint();blip(1400,.12,.05);return}if(e.target.closest('button,a,summary,label.up'))blip(920,.05,.035)});
paint();window.facadeAudio=paint})();
