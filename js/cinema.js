const $ = selector => document.querySelector(selector);
const motionQuery = '(prefers-reduced-motion: no-preference)';

export function playCover() {
  if (!matchMedia(motionQuery).matches || !window.gsap || location.hash && location.hash !== '#inicio') return;
  gsap.timeline({defaults:{ease:'power3.out'}})
    .from('.hero-photo img', {scale:1.13,duration:2.1,clearProps:'transform'},0)
    .from('.hero-frame',{scale:.94,opacity:0,duration:1.5},.05)
    .from('.hero-line > span',{yPercent:105,duration:1.02,stagger:.13,clearProps:'transform'},.08)
    .from('.hero-copy > .eyebrow',{x:-22,opacity:0,duration:.64,clearProps:'transform,opacity'},.1)
    .from('.hero-date,.hero-copy .actions',{y:14,opacity:0,duration:.62,stagger:.08,clearProps:'transform,opacity'},.35);
}

function mountSound() {
  const toggle = $('#sound');
  const label = $('#sound-label');
  const audio = $('#score');
  audio.volume = .42;
  toggle.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    try {
      await audio.play();
      $('#sound-status').textContent = '';
    } catch {
      $('#sound-status').textContent = 'Não foi possível tocar a trilha.';
    }
  });
  function reflect() {
    toggle.setAttribute('aria-pressed', String(!audio.paused));
    label.textContent = audio.paused ? 'Ouvir trilha' : 'Pausar trilha';
  }
  audio.addEventListener('play', reflect);
  audio.addEventListener('pause', reflect);
}

export function mountCinema({ rail, list, progress, envelope, timelineIndex, changeDirection }) {
  mountSound();
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (!envelope.open) playCover();
  const media = gsap.matchMedia();
  media.add(motionQuery, () => {
    gsap.fromTo('.page-progress',{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:true}});
    for (const [target, trigger, travel, scale] of [
      ['.hero-photo','.hero',10,1.01],
      ['.interlude > img','.interlude',13,1.24],
      ['.farewell > img','.farewell',-10,1.21]
    ]) {
      gsap.fromTo(target,{yPercent:-travel/2,scale},{yPercent:travel/2,scale,ease:'none',scrollTrigger:{trigger,start:'top bottom',end:'bottom top',scrub:true}});
    }
    gsap.fromTo('.collage figure:first-child',{clipPath:'inset(28% 10% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:'.collage',start:'top 96%',end:'top 46%',scrub:true}});
    gsap.fromTo('.collage figure:nth-child(2)',{y:65,rotation:13},{y:-20,rotation:4,ease:'none',scrollTrigger:{trigger:'.collage',start:'top bottom',end:'bottom 35%',scrub:true}});
    gsap.fromTo('.interlude figcaption',{y:34},{y:-34,ease:'none',scrollTrigger:{trigger:'.interlude',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.from('.event-side > img',{clipPath:'inset(14% 0 14% 0)',delay:.08,duration:1.02,scrollTrigger:{trigger:'.event-side',start:'top 86%'}});
    gsap.utils.toArray('.gallery-grid button img').forEach((image,index) => {
      gsap.from(image,{clipPath:index%2 ? 'inset(0% 0% 16% 9%)':'inset(15% 9% 0% 0%)',duration:.95,ease:'power2.out',scrollTrigger:{trigger:image,start:'top 92%'}});
    });
  });
  media.add('(min-width: 980px) and (min-height: 710px) and ' + motionQuery, () => {
    const chapter = $('.timeline');
    const distance = () => Math.max(0, rail.scrollWidth-rail.clientWidth);
    const offset = item => item.offsetLeft-list.firstElementChild.offsetLeft;
    rail.classList.add('rail-scrub');
    let active = 0;
    const shot = { position: 0 };
    const tween = gsap.to(shot, {
      position:1,ease:'none',
      onUpdate() {
        rail.scrollLeft = shot.position * distance();
        const next = Math.max(0,timelineIndex());
        if (next !== active) {
          list.children[active].classList.remove('is-current');
          list.children[next].classList.add('is-current');
          active = next;
        }
        progress.value = next + 1;
      },
      scrollTrigger: {
        trigger:chapter,start:'top 68px',end:()=>'+='+Math.max(1,distance()),
        pin:true,scrub:.24,invalidateOnRefresh:true
      }
    });
    list.firstElementChild.classList.add('is-current');
    function navigate(direction) {
      const next = Math.max(0, Math.min(list.children.length-1,active+direction));
      const trigger = tween.scrollTrigger;
      const position = Math.min(distance(),Math.max(0,offset(list.children[next])+2));
      trigger.scroll(trigger.start + (trigger.end-trigger.start)*position/Math.max(distance(),1));
    }
    function keyboard(e) {
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      navigate(e.key==='ArrowRight' ? 1 : -1);
    }
    changeDirection(navigate);
    rail.addEventListener('keydown',keyboard);
    return () => {
      rail.classList.remove('rail-scrub');
      list.children[active].classList.remove('is-current');
      rail.removeEventListener('keydown',keyboard);
      changeDirection(null);
    };
  });
}
