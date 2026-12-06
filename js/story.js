export function mountStory() {
  if (!window.gsap || !window.ScrollTrigger) return;
  const stage = document.querySelector('.story-sequence');
  const viewport = stage.querySelector('.story-window');
  const track = stage.querySelector('.story-track');
  const cards = [...track.querySelectorAll('.story-panel')];
  const thread = stage.querySelector('.story-thread path');
  const nav = stage.querySelector('.story-nav');
  const controls = [...nav.querySelectorAll('button')];
  const progress = nav.querySelector('progress');
  const media = gsap.matchMedia();

  gsap.registerPlugin(ScrollTrigger);
  media.add('(min-height: 580px) and (prefers-reduced-motion: no-preference)', () => {
    stage.classList.add('story-pinned');
    nav.hidden = false;
    viewport.tabIndex = 0;
    let active = 0;
    const measure = () => stage.style.setProperty('--story-width', viewport.clientWidth + 'px');
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const offset = index => Math.min(distance(), cards[index].offsetLeft);
    const lineLength = thread.getTotalLength();
    measure();

    function update(value) {
      const position = value * distance();
      active = cards.reduce((nearest, _, index) =>
        Math.abs(position - offset(index)) < Math.abs(position - offset(nearest)) ? index : nearest, 0);
      progress.value = 1 + value * (cards.length - 1);
      controls[0].disabled = active === 0;
      controls[1].disabled = active === cards.length - 1;
      thread.style.strokeDashoffset = String(lineLength * (.84 - .84 * value));
    }

    gsap.set(thread, { strokeDasharray: lineLength, strokeDashoffset: lineLength });
    const motion = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        id: 'story-sequence', trigger: stage, pin: true, scrub: true,
        start: () => 'top top+=' + document.querySelector('.top').offsetHeight,
        end: () => '+=' + Math.max(1, distance() * 1.06),
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onUpdate: trigger => update(trigger.progress),
        onRefresh: trigger => update(trigger.progress)
      }
    });
    for (const [index, card] of cards.entries()) {
      const passing = {
        trigger: card, containerAnimation: motion, start: 'left right', end: 'right left', scrub: true
      };
      gsap.fromTo(card.querySelector('.story-print img'), { xPercent: -4 }, {
        xPercent: 4, ease: 'none', scrollTrigger: passing
      });
      if (index > 0) {
        gsap.fromTo(card.querySelector('.story-print'), { clipPath: 'inset(6% 13% 6% 0%)', scale: .94 }, {
          clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none',
          scrollTrigger: { ...passing, end: 'left left' }
        });
        gsap.fromTo(card.querySelector('.story-text'), { x: 26 }, {
          x: 0, ease: 'none', scrollTrigger: { ...passing, end: 'left left' }
        });
      }
    }
    gsap.fromTo('.story-inset', { x: 65, y: 14, rotation: 11 }, {
      x: 0, y: 0, rotation: 0, ease: 'none',
      scrollTrigger: { trigger: cards[1], containerAnimation: motion, start: 'left right', end: 'left left', scrub: true }
    });

    function go(index, behavior) {
      const target = Math.max(0, Math.min(cards.length - 1,index));
      const pin = motion.scrollTrigger;
      const y = pin.start + (pin.end - pin.start) * target / (cards.length - 1);
      viewport.focus({ preventScroll: true });
      window.scrollTo({ top: Math.ceil(y), behavior });
    }
    controls.forEach(button => {
      button.onclick = () => go(active + Number(button.dataset.storyStep), 'smooth');
    });
    function keyboard(event) {
      const index = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1 }[event.key];
      if (index === undefined) return;
      event.preventDefault();
      go(index, 'instant');
    }
    viewport.addEventListener('keydown', keyboard);
    update(0);
    return () => {
      stage.classList.remove('story-pinned');
      stage.style.removeProperty('--story-width');
      nav.hidden = true;
      viewport.removeAttribute('tabindex');
      viewport.removeEventListener('keydown', keyboard);
    };
  });
}
