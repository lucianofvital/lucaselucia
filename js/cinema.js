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
  const letter=document.querySelector('#convite');
  const mail=letter.querySelector('.mail');
  let opening;
  const stop=()=>{ opening?.kill(); opening=null; };
  for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide']){
    window.addEventListener(type,stop,{passive:true});
  }
  document.addEventListener('invitation:view',e=>{ if(e.detail!=='convite')stop(); });
  const start=()=>letter.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(mail).top);
  const distance=()=>letter.offsetHeight-mail.offsetHeight;
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    letter.classList.add('unfold');
    const fold=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:letter,start,end:()=>start()+distance(),scrub:.16,invalidateOnRefresh:true
    }});
    fold.fromTo('.sheet',{scale:.84,y:16,rotation:-2},{scale:1,y:0,rotation:0,duration:1},0)
      .to('.fold .seal',{scale:1.13,rotation:-12,duration:.12},.04)
      .to('.fold .seal',{scale:.55,rotation:9,opacity:0,duration:.15},.16)
      .to('.fold.left',{rotationY:-108,duration:.77,ease:'sine.inOut'},.20)
      .to('.fold.right',{rotationY:108,duration:.73,ease:'sine.inOut'},.27)
      .from('.paper > *',{opacity:0,y:12,stagger:.042,duration:.23,ease:'power2.out'},.55);
    mail.classList.add('folding');
    if(scrollY < 50 && !location.hash){
      gsap.from('.hero-copy > .sun,.hero-copy .eyebrow,.hero-copy h1 span,.hero-date,#open-envelope',{
        opacity:0,y:20,stagger:.085,duration:.85,clearProps:'transform,opacity',ease:'power3.out'
      });
    }
    for (const img of document.querySelectorAll('.tide img,.portrait img')){
      gsap.fromTo(img,{scale:1.16,yPercent:-6},{yPercent:6,ease:'none',
        scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
    }
    return ()=>{stop();letter.classList.remove('unfold');mail.classList.remove('folding');};
  });
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  return function openLetter(){
    stop();
    const cursor={y:scrollY};
    const move=()=>scrollTo({top:cursor.y,behavior:'instant'});
    opening=gsap.timeline({onUpdate:move,onComplete:()=>{
      opening=null;
      letter.tabIndex=-1;
      letter.focus({preventScroll:true});
    }});
    opening.to(cursor,{y:start,duration:1.4,ease:'power2.inOut'})
      .to(cursor,{y:()=>start()+distance(),duration:3.8,ease:'none'},'+=.16');
  };

}
