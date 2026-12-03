
(function(){
  const $ = s => document.querySelector(s);
  const song = $('#song');

  /* ---------- floating hearts canvas ---------- */
  const cv = $('#hearts'), cx = cv.getContext('2d');
  let W, H, hearts = [];
  function size(){ W = cv.width = innerWidth; H = cv.height = innerHeight; }
  addEventListener('resize', size); size();
  const emojis = ['💗','💖','💕','🌸','✨','💞'];
  function spawn(burst){
    hearts.push({
      x: burst ? burst.x : Math.random()*W,
      y: burst ? burst.y : H+30,
      s: 14+Math.random()*26,
      vy: burst ? -(2+Math.random()*5) : -(.4+Math.random()*1.1),
      vx: burst ? (Math.random()-.5)*7 : (Math.random()-.5)*.5,
      a: 1, e: emojis[Math.floor(Math.random()*emojis.length)], w: Math.random()*6
    });
  }
  function loop(){
    cx.clearRect(0,0,W,H);
    if(Math.random()<.12) spawn();
    hearts = hearts.filter(h => h.y > -40 && h.a > 0);
    hearts.forEach(h=>{
      h.w += .03; h.x += h.vx + Math.sin(h.w)*.6; h.y += h.vy;
      if(h.vy < -1.5) h.a -= .008;
      cx.globalAlpha = Math.max(h.a,0)*.85; cx.font = h.s+'px serif'; cx.fillText(h.e,h.x,h.y);
    });
    requestAnimationFrame(loop);
  }
  loop();
  function burst(n, x, y){ for(let i=0;i<n;i++) spawn({x:x ?? W/2, y:y ?? H/2}); }

  /* ---------- sparkle trail on pointer ---------- */
  addEventListener('pointermove', e => { if(Math.random()<.25) hearts.push({x:e.clientX,y:e.clientY,s:10+Math.random()*10,vy:-.8,vx:(Math.random()-.5),a:.9,e:'✨',w:0}); });

  /* ---------- intro: tap = music starts ---------- */
  function startMusic(){ song.volume = 0; const p = song.play(); if(p) p.catch(()=>{}); let v=0; const f=setInterval(()=>{ v=Math.min(v+.04,.9); song.volume=v; if(v>=.9) clearInterval(f); },120); }
  // try autoplay immediately (some browsers allow it); the button tap is the guaranteed fallback
  const tryAuto = song.play(); if(tryAuto) tryAuto.then(()=>{ song.volume=.9; }).catch(()=>{});

  $('#openBtn').addEventListener('click', () => {
    startMusic();
    burst(40);
    const intro = $('#intro'); intro.classList.add('leave');
    setTimeout(()=>{ intro.remove(); $('#main').classList.remove('hidden'); typeHero(); observe(); }, 900);
  });

  const mute = $('#muteBtn');
  mute.addEventListener('click', ()=>{
    if(song.paused){ song.play(); mute.classList.remove('off'); } else { song.pause(); mute.classList.add('off'); }
  });

  /* ---------- typed hero ---------- */
  function typeHero(){
    const t = $('#typed'), txt = 'सैमी, तुम मेरे लिए बहुत ख़ास हो 💗';
    t.classList.add('caret'); let i = 0;
    const iv = setInterval(()=>{ t.firstChild ? t.firstChild.nodeValue = txt.slice(0,++i) : t.textContent = txt.slice(0,++i); if(i>=txt.length){ clearInterval(iv); t.classList.remove('caret'); burst(18, W/2, H/2);} }, 85);
  }

  /* ---------- reveal on scroll ---------- */
  function observe(){
    const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); if(e.target.classList.contains('photo')) burst(6, e.target.getBoundingClientRect().left+40, innerHeight*.6);} }), {threshold:.3});
    document.querySelectorAll('.photo,.words').forEach(el=>io.observe(el));
  }

  /* ---------- 3D tilt on photo glass cards ---------- */
  document.querySelectorAll('[data-tilt]').forEach(c=>{
    c.addEventListener('pointermove', e=>{
      if(!c.classList.contains('in')) return;
      const r = c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      c.style.transition='transform .1s'; c.style.transform=`perspective(800px) rotateY(${x*14}deg) rotateX(${-y*14}deg) scale(1.02)`;
    });
    c.addEventListener('pointerleave', ()=>{ c.style.transition='transform .6s'; c.style.transform=''; });
  });

  /* ---------- cute question chain ---------- */
  const Q = [
    { q:'पहला सवाल: क्या तुम्हें पता है कि तुम बहुत प्यारी हो? 🥰', a:['हाँ पता है 😌','नहीं तो 🙈'], r:['हाँ, ये तो मुझे भी पता है 😄','अब पता चल गया न? 💗'] },
    { q:'क्या मेरे साथ घूमने चलोगी, चाय पर या आइसक्रीम पर? ☕🍦', a:['चाय ☕','आइसक्रीम 🍦'], r:['वाह, चाय पर तो बातें ख़त्म ही नहीं होंगी 😍','परफ़ेक्ट! आइसक्रीम मेरी तरफ़ से 🍨'] },
    { q:'अगर मैं कभी उदास हो जाऊँ, तो क्या तुम मुझे हँसाओगी? 🥺', a:['हाँ, ज़रूर 🤗','सोचूँगी 😜'], r:['तुम्हारे होते उदासी टिकेगी ही कहाँ 💞','ठीक है, मैं तब तक इंतज़ार करूँगा 😂'] },
    { q:'क्या हम दोनों साथ में बहुत सारी यादें बना सकते हैं? 📸', a:['हाँ, बिल्कुल 💫','और क्या! 🥳'], r:['मेरी गैलरी तुम्हारी फ़ोटो से भर जाएगी 😄','यही तो मैं भी चाहता हूँ ✨'] },
    { q:'आख़िरी सवाल से पहले: क्या तुम तैयार हो? 💓', a:['तैयार हूँ 💗','थोड़ा डर लग रहा है 😳'], r:['तो चलो, दिल थाम लो... 💖','डरो मत, बस नीचे एक बात पूछनी है 🫶'] }
  ];
  let qi = 0;
  const qcard=$('#qcard'), qtext=$('#qtext'), qbtns=$('#qbtns'), qreply=$('#qreply'), qcount=$('#qcount');
  function showQ(){
    const d = Q[qi]; qcard.classList.remove('swap'); void qcard.offsetWidth; qcard.classList.add('swap');
    qcount.textContent = `सवाल ${qi+1} / ${Q.length}`; qtext.textContent = d.q; qreply.textContent = ''; qbtns.innerHTML = '';
    d.a.forEach((label,idx)=>{
      const b = document.createElement('button'); b.className='btn'; b.textContent=label;
      b.onclick = ()=>{
        qbtns.querySelectorAll('button').forEach(x=>x.disabled=true);
        qreply.textContent = d.r[idx]; const r=b.getBoundingClientRect(); burst(14, r.left+r.width/2, r.top);
        setTimeout(()=>{ qi++; if(qi<Q.length) showQ(); else { $('#final').scrollIntoView({behavior:'smooth'}); } }, 1900);
      };
      qbtns.appendChild(b);
    });
  }
  showQ();

  /* ---------- the big question ---------- */
  const yes=$('#yes'), no=$('#no'), hint=$('#hint');
  const noLines = ['एक बार फिर सोच लो 🥺','प्लीज़ सैमी... 🥹','दिल टूट जाएगा मेरा 💔','ये बटन तो वैसे भी ख़राब है 😜','हाँ वाला दबा दो न 💗'];
  let nc = 0, scale = 1;
  function dodge(e){
    e && e.preventDefault();
    hint.textContent = noLines[nc % noLines.length]; nc++;
    scale = Math.min(scale + .22, 2.2); yes.style.transform = `scale(${scale})`;
    const box = $('.yn').getBoundingClientRect();
    const x = (Math.random()-.5)*Math.min(box.width-80, 260), y = (Math.random()-.5)*120;
    no.style.transform = `translate(${x}px,${y}px) scale(${Math.max(.6,1-nc*.07)})`;
  }
  no.addEventListener('pointerenter', dodge);
  no.addEventListener('click', dodge);

  yes.addEventListener('click', ()=>{
    $('#celebrate').classList.remove('hidden');
    for(let i=0;i<8;i++) setTimeout(()=>burst(40, Math.random()*W, H*.7), i*250);
    setInterval(()=>burst(14, Math.random()*W, H), 700);
    song.volume = 1;
  });
})();
