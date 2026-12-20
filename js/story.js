// Cada imagem também guarda uma mensagem que pode sair do convite.
function mountSouvenir() {
  const modal = document.querySelector('#souvenir');
  const name = modal.querySelector('input');
  const canvas = modal.querySelector('canvas');
  const save = modal.querySelector('a');
  const status = modal.querySelector('[role=status]');
  let photo, year, dedication;
  function draw() {
    if (!photo?.naturalWidth) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff7e9';
    ctx.fillRect(0,0,1080,1350);
    const scale = Math.max(976/photo.naturalWidth, 670/photo.naturalHeight);
    const w = photo.naturalWidth*scale, h = photo.naturalHeight*scale;
    ctx.save();
    ctx.beginPath(); ctx.rect(52,52,976,670); ctx.clip();
    ctx.drawImage(photo, 52-(w-976)/2, 52-(h-670)*.32, w, h);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#702c2c';
    ctx.font = '500 36px "DM Sans",sans-serif';
    ctx.fillText(name.value.trim() ? 'Para '+name.value.trim() : 'Uma lembrança de '+year,540,810,928);
    ctx.font = '500 52px "Cormorant Garamond",serif';
    const lines = dedication.split('\n');
    lines.forEach((line,i)=>ctx.fillText(line,540,976+(i-(lines.length-1)/2)*62,936));
    ctx.font = 'italic 500 74px "Bodoni Moda",serif';
    ctx.fillText('Lucas & Lúcia',540,1180);
    ctx.font = '500 29px "DM Sans",sans-serif';
    ctx.fillText('RECIFE    ·    '+document.querySelector('.hero-date time').textContent,540,1264);
  }
  name.oninput = draw;
  save.onclick = e => {
    if (!photo?.naturalWidth) {e.preventDefault(); return;}
    try { save.href = canvas.toDataURL('image/jpeg', .94); }
    catch {e.preventDefault(); status.textContent='Não foi possível gerar o postal.';}
  };
  return async (image, entry) => {
    photo = image; year = entry[0]; dedication = entry[4];
    status.textContent = 'Preparando o postal…';
    canvas.hidden = save.hidden = true;
    modal.showModal();
    try {
      await Promise.all([photo.decode(), document.fonts.ready]);
      draw();
      canvas.hidden = save.hidden = false;
      status.textContent = '';
    } catch { status.textContent = 'Foto indisponível. Tente outro postal.'; }
  };
}

export function mountStory(entries) {
  const stage = document.querySelector('#historia');
  const track = stage.querySelector('#timeline');
  const years = stage.querySelector('.years');
  const prev = stage.querySelector('#time-prev');
  const next = stage.querySelector('#time-next');
  const download = mountSouvenir();
  const last = entries.length - 1;
  let active = -1, progress = -1;
  let pinned = false;
  let travel = 0;
  const media = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:660px)');
  const slides = entries.map((entry, i) => {
    const [year, title, text, file, note] = entry;
    const scene = document.createElement('article');
    scene.className='scene';
    scene.innerHTML = `
      <button class="postcard" type="button" aria-pressed="false">
        <span class="face front"><img loading="lazy" alt="">
          <svg class="postmark" viewBox="0 0 130 94" aria-hidden="true">
            <g stroke-width="1.1">
              <circle cx="82" cy="47" r="43"/><circle cx="82" cy="47" r="39"/>
              <path d="M1 38q11-7 23 0t24 0t19 0M1 45q11-7 23 0t24 0t19 0M1 52q11-7 23 0t24 0t19 0"/>
            </g>
            <use href="#sun" x="59" y="33" width="52" height="26"/>
            <text x="82" y="29">RECIFE</text><text x="82" y="73" class="stamp-year"></text>
          </svg><small>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8a9 9 0 1 1 0 8M4 2v6h6"/></svg>Virar postal
        </small></span>
        <span class="face back" aria-hidden="true"><svg class="sun" aria-hidden="true"><use href="#sun"/></svg>
          <span class="line"></span><small>Lucas &amp; Lúcia</small></span>
      </button>
      <div class="verse"><span class="year"></span><h3></h3><p></p>
        <button type="button" class="take under">Guardar meu postal <svg aria-hidden="true"><use href="#arrow"/></svg></button>
      </div>`;
    const q = sel=>scene.querySelector(sel);
    q('.stamp-year').textContent=year;
    q('.year').textContent=year;
    q('h3').textContent=title;
    q('p').textContent=text;
    q('.line').textContent=note;
    const image = q('img');
    image.src='assets/'+file+'.webp';
    const card = q('.postcard');
    card.setAttribute('aria-label','Virar postal de '+year+' para ler a mensagem');
    card.onclick = () => {
      const turned = card.getAttribute('aria-pressed') !== 'true';
      card.setAttribute('aria-pressed', String(turned));
      card.setAttribute('aria-label', turned ? note+' Voltar à foto' : 'Virar postal de '+year+' para ler a mensagem');
      q('.back').setAttribute('aria-hidden',String(!turned));
      q('.front').setAttribute('aria-hidden',String(turned));
      stage.querySelector('#reading').textContent = turned ? note : title;
    };
    q('.take').onclick=()=>download(image,entry);
    track.append(scene);
    const stop = document.createElement('button');
    stop.textContent = year;
    stop.onclick=()=>go(i);
    years.append(stop);
    return scene;
  });

  function select(i) {
    if (i===active) return;
    active=i;
    slides.forEach((el,k)=>{
      el.inert = i!==k;
      el.classList.toggle('active',i===k);
      years.children[k].setAttribute('aria-current',String(i===k));
    });
    prev.disabled=i===0;
    next.disabled=i===last;
    stage.querySelector('#reading').textContent=entries[i].slice(0,3).join('. ');
  }
  function start() {
    return stage.getBoundingClientRect().top+scrollY-document.querySelector('.top').offsetHeight;
  }
  function go(i){
    i=Math.max(0,Math.min(last,i));
    if (!pinned) { select(i); return; }
    scrollTo({top:start()+travel*i/last,behavior:'smooth'});
  }
  prev.onclick=()=>go(active-1);
  next.onclick=()=>go(active+1);
  stage.addEventListener('keydown',e=>{
    if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    go(active+(e.key==='ArrowRight'?1:-1));
  });
  let startTouch;
  track.addEventListener('touchstart',e=>{startTouch=e.touches[0];},{passive:true});
  track.addEventListener('touchend',e=>{
    if (!startTouch) return;
    const x=startTouch.clientX-e.changedTouches[0].clientX;
    if(Math.abs(x)>50 && Math.abs(x)>Math.abs(startTouch.clientY-e.changedTouches[0].clientY)*1.5) go(active+Math.sign(x));
    startTouch=null;
  },{passive:true});

  // Pausas de leitura entre as transições. A rolagem continua nativa nos dois eixos.
  // Acomode a imagem quando a rolagem parar entre duas cenas. Não mova a página.
  let settle, resting = null;
  function render(){
    if(!pinned) return;
    const position=Math.max(0,Math.min(last, (scrollY-start())*last/travel));
    const base=Math.floor(position);
    const t=Math.max(0,Math.min(1,(position-base-.18)/.64));
    const x=base+t*t*t*(t*(6*t-15)+10);
    if (resting !== null && Math.abs(position-resting) < .001) return;
    resting=null;
    clearTimeout(settle);
    if (x!==Math.round(x)) {
      settle=setTimeout(()=>{
        resting=position;
        track.style.transition='transform .4s ease-out';
        track.style.transform='translate3d('+(-100*active)+'%,0,0)';
        const focus = slides[active];
        for(const target of focus.querySelectorAll('.verse,.postcard')){
          target.animate([{transform:target.style.transform},{transform:'none'}],{duration:400,easing:'ease-out'});
          target.style.transform='';
        }
        progress=-1;
      },280);
    }
    if (track.style.transition) track.style.transition='transform .13s ease-out';
    if(progress===x) return;
    progress=x;
    stage.style.setProperty('--ink-travel',String(1-x/last));
    track.style.transform='translate3d('+(-100*x)+'%,0,0)';
    slides.forEach((el,i)=>{
      const offset=Math.max(-1,Math.min(1,x-i));
      el.querySelector('.verse').style.transform='translateX('+(-22*offset)+'%)';
      el.querySelector('.postcard').style.transform='rotate('+(-12*offset)+'deg)';
    });
    select(Math.round(position));
  }
  function layout(){
    clearTimeout(settle);
    resting=null;
    track.style.transition='';
    progress=-1;
    pinned=media.matches;
    travel=Math.round(innerHeight*.82)*last;
    stage.style.setProperty('--travel',travel+'px');
    stage.classList.toggle('rail-on',pinned);
    stage.classList.toggle('carousel',!pinned);
    if (!pinned) {
      track.style.transform='';
      track.querySelectorAll('.verse,.postcard').forEach(n=>n.style.transform='');
    }
    render();
  }
  stage.querySelector('.story-control').hidden=false;
  select(0);
  layout();
  media.addEventListener('change',layout);
  let width=innerWidth, height=innerHeight;
  window.addEventListener('resize',()=>{
    if(innerWidth===width && Math.abs(height-innerHeight)<120) return;
    const keep=pinned && start()<=scrollY && scrollY<=start()+travel;
    const old=active;
    width=innerWidth; height=innerHeight;
    layout();
    if(keep && pinned)scrollTo({top:start()+travel*old/last,behavior:'instant'});
  });
  return render;
}
