export function mountStory() {
  const stage = document.querySelector('.story-sequence');
  const viewport = stage.querySelector('.story-window');
  const track = stage.querySelector('.story-track');
  const cards = [...track.children];
  const controls = [...stage.querySelectorAll('[data-story-step]')];
  const progress = stage.querySelector('progress');
  let active = 0;
  let pin = null;

  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const offset = index => Math.min(distance(), cards[index].offsetLeft - cards[0].offsetLeft);
  function update(position) {
    active = cards.reduce((nearest, _, index) =>
      Math.abs(position - offset(index)) <= Math.abs(position - offset(nearest)) ? index : nearest, 0);
    progress.value = active + 1;
    controls[0].disabled = active === 0;
    controls[1].disabled = active === cards.length - 1;
  }
  function go(index) {
    const position = offset(Math.max(0, Math.min(cards.length - 1,index)));
    if (pin && distance() > 0) {
      const y = pin.start + ((pin.end - pin.start) * position / distance());
      window.scrollTo({top:Math.ceil(y),behavior:'smooth'});
    } else {
      viewport.scrollTo({left:position,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
  }
  controls.forEach(button => button.onclick = () => go(active + Number(button.dataset.storyStep)));
  viewport.addEventListener('scroll', () => { if (!pin) update(viewport.scrollLeft); },{passive:true});
  viewport.addEventListener('keydown', e => {
    const index = {ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:cards.length-1}[e.key];
    if (index === undefined) return;
    e.preventDefault();
    go(index);
  });
  update(0);
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(min-height: 650px) and (prefers-reduced-motion: no-preference)', () => {
    stage.classList.add('story-pinned');
    viewport.scrollLeft = 0;
    const tween = gsap.to(track, {
      x: () => -distance(), ease:'none',
      scrollTrigger:{
        id:'story-sequence',trigger:stage,start:()=> 'top top+=' + document.querySelector('.top').offsetHeight,
        end:()=>'+='+Math.max(1,distance()),pin:true,scrub:true,invalidateOnRefresh:true,
        onUpdate:trigger=>update(trigger.progress*distance()),
        onRefresh:trigger=>update(trigger.progress*distance())
      }
    });
    pin = tween.scrollTrigger;
    cards.forEach(card => {
      gsap.fromTo(card.querySelector('img'),{xPercent:-4},{xPercent:4,ease:'none',
        scrollTrigger:{trigger:card,containerAnimation:tween,start:'left right',end:'right left',scrub:.45}});
    });
    return () => { pin = null; stage.classList.remove('story-pinned'); update(viewport.scrollLeft); };
  });
}
