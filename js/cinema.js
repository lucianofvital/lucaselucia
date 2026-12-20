function mountCover() {
  const frames = Array.from(document.querySelectorAll('.frame'));
  const hero = document.querySelector('.hero');
  let current = 0;
  function change(step) {
    current = (current+step+frames.length)%frames.length;
    frames.forEach((img,i)=>{
      img.classList.toggle('active',i===current);
      img.setAttribute('aria-hidden',String(i!==current));
    });
    hero.style.setProperty('--index',100*current+'%');
    document.querySelector('#current').textContent=String(current+1).padStart(2,'0');
  }
  hero.querySelector('.prev').onclick=()=>change(-1);
  hero.querySelector('.next').onclick=()=>change(1);
  frames.forEach((img,i)=>{
    function fallback() {
      if(i===current && frames.some(n=>n.naturalWidth))change(1);
    }
    img.addEventListener('error',fallback);
    if(img.complete && !img.naturalWidth) fallback();
  });
  const toggle=document.querySelector('#sound');
  const audio=document.querySelector('#score');
  const status=document.querySelector('#sound-status');
  function reflect(){
    const playing=!audio.paused;
    toggle.setAttribute('aria-pressed', String(playing));
    document.querySelector('#sound-label').textContent=playing?'Pausar trilha':'Ouvir trilha';
  }
  audio.onplay=audio.onpause=reflect;
  toggle.onclick=async()=>{
    status.textContent='';
    if(!audio.paused) {audio.pause();return;}
    try{audio.volume=.55;await audio.play();}
    catch{status.textContent='Trilha indisponível neste momento.';reflect();}
  };
}

export function mountCinema() {
  mountCover();
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true});
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const sheet=document.querySelector('.sheet');
    const mail=document.querySelector('.mail');
    const fold=gsap.timeline({scrollTrigger:{trigger:mail,start:'top 83%',end:'top 19%',scrub:.28}});
    fold.from(sheet,{y:72,scale:.83,rotation:-4,ease:'power1.out',duration:1},0)
      .to('.seal',{opacity:0,scale:.6,duration:.16},.1)
      .to('.fold.left',{rotationY:-148,duration:.69,ease:'power2.inOut'},.2)
      .to('.fold.right',{rotationY:148,duration:.69,ease:'power2.inOut'},.31);
    mail.classList.add('folding');
    if(scrollY < 50 && !location.hash){
      gsap.from('.hero-copy > .sun,.hero-copy .eyebrow,.hero-copy h1 span,.hero-date,#open-envelope',{
        opacity:0,y:20,stagger:.085,duration:.85,clearProps:'transform,opacity',ease:'power3.out'
      });
    }
    for (const img of document.querySelectorAll('.tide img,.portrait img,.farewell > img')){
      gsap.fromTo(img,{scale:1.16,yPercent:-6},{yPercent:6,ease:'none',
        scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
    }
    for(const item of document.querySelectorAll('.section h2,.event-side,#schedule li,.gallery-grid button,.farewell h2')){
      gsap.from(item,{y:32,opacity:.15,duration:.78,ease:'power2.out',clearProps:'transform,opacity',
        scrollTrigger:{trigger:item,start:'top 97%',once:true}});
    }
    return ()=>mail.classList.remove('folding');
  });
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>ScrollTrigger.refresh()));
}
