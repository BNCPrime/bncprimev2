
document.addEventListener('DOMContentLoaded', function(){
  const joinBtn = document.getElementById('joinBtn');
  const transition = document.getElementById('transition');
  const landing1 = document.getElementById('landing1');
  const landing2 = document.getElementById('landing2');
  const exploreBtn = document.getElementById('exploreBtn');
  const soundToggle = document.getElementById('soundToggle');
  const contractBadge = document.getElementById('contractBadge');
  const contractDetails = document.getElementById('contractDetails');
  const contractAddress = document.getElementById('contractAddress');
  const contractExplorer = document.getElementById('contractExplorer');

  const startup = new Audio('audio/startup.wav');
  const ambient = new Audio('audio/backgroundLoop.wav');
  ambient.loop = true;
  ambient.volume = 0.45;

  let ambientPlaying = false;
  let soundOn = true;

  function fadeIn(audio, target=0.45, duration=1000){
    audio.volume = 0.0;
    const step = 50;
    const increments = Math.max(1, Math.floor(duration/step));
    let i=0;
    audio.play().catch(()=>{});
    const iv = setInterval(()=>{ i++; audio.volume = Math.min(target, (i/increments)*target); if(i>=increments) clearInterval(iv); }, step);
    return iv;
  }
  function fadeOut(audio, duration=800){
    const step = 50;
    const increments = Math.max(1, Math.floor(duration/step));
    let i=0; const startVol = audio.volume;
    const iv = setInterval(()=>{ i++; audio.volume = Math.max(0, startVol*(1 - (i/increments))); if(i>=increments){ audio.pause(); audio.currentTime=0; clearInterval(iv);} }, step);
    return iv;
  }

  soundToggle.addEventListener('click', ()=>{ soundOn = !soundOn; soundToggle.textContent = soundOn ? '🔊' : '🔈'; if(!soundOn && ambientPlaying){ fadeOut(ambient); ambientPlaying=false; } });

  joinBtn.addEventListener('click', ()=>{
    transition.classList.remove('hidden');
    if(soundOn){
      startup.currentTime = 0;
      startup.volume = 0.9;
      startup.play().catch(()=>{});
      startup.onended = ()=>{ ambientPlaying = true; fadeIn(ambient, 0.45, 1000); };
    }
    setTimeout(()=>{
      landing1.classList.add('hidden');
      transition.classList.add('hidden');
      landing2.classList.remove('hidden');
      window.scrollTo({top:0,behavior:'smooth'});
    }, 900);
  });

  document.getElementById('exploreBtn').addEventListener('click', ()=>{ document.getElementById('about').scrollIntoView({behavior:'smooth'}); });

  function setLang(lang){
    document.querySelectorAll('[data-en]').forEach(el=>{ const en = el.getAttribute('data-en'); const cn = el.getAttribute('data-cn'); if(lang==='cn' && cn) el.textContent = cn; else if(en) el.textContent = en; });
    document.querySelectorAll('.lang').forEach(b=> b.classList.toggle('active', b.dataset.lang===lang));
    localStorage.setItem('bnc_lang', lang);
  }
  document.querySelectorAll('.lang-switch').forEach(wrapper=>{ wrapper.querySelectorAll('.lang').forEach(b=>{ b.addEventListener('click', ()=> setLang(b.dataset.lang)); }); });
  const saved = localStorage.getItem('bnc_lang') || 'en'; setLang(saved);

  async function loadContract(){
    try{ const r = await fetch('/contract.json',{cache:'no-store'}); if(!r.ok) throw new Error('no contract file'); const data = await r.json();
      if(data.deployed && data.address){ contractBadge.classList.remove('coming'); contractBadge.classList.add('live'); contractBadge.textContent = 'Contract: LIVE'; contractDetails.classList.remove('hidden'); contractAddress.textContent = data.address; contractExplorer.href = (data.explorer || 'https://bscscan.com/token/') + data.address; } else { contractBadge.classList.add('coming'); contractBadge.textContent = 'Smart contract coming soon — deployed by the community.'; } }catch(e){ console.log('contract.json not found: showing coming soon'); }
  }
  loadContract();
});
