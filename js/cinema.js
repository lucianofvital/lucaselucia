import { placePhoto, photoTransform } from './shared-photo.js';

const motionQuery = '(prefers-reduced-motion: no-preference)';
const find = selector => document.querySelector(selector);

function mountSound() {
  const toggle = find('#sound');
  const dock = toggle.closest('.sound');
  const hero = find('.hero');
  new IntersectionObserver(([entry]) => {
    dock.classList.toggle('is-away', !entry.isIntersecting);
  }, { rootMargin: '-70px 0px 0px', threshold: 0 }).observe(hero);
  const label = find('#sound-label');
  const audio = find('#score');
  let playing = false;
  let fade;
  function reflect() {
    toggle.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? 'Pausar trilha' : 'Ouvir trilha';
  }
  function volume(value, complete) {
    fade?.kill();
    if (window.gsap && matchMedia(motionQuery).matches) {
      fade = gsap.to(audio, { volume: value, duration: .63, onComplete: complete });
    } else {
      audio.volume = value;
      complete?.();
    }
  }
  toggle.addEventListener('click', async () => {
    playing = !playing;
    reflect();
    if (!playing) {
      volume(0, () => audio.pause());
      return;
    }
    fade?.kill();
    if (audio.paused) audio.volume = 0;
    try {
      await audio.play();
      if (playing) volume(.42);
      find('#sound-status').textContent = '';
    } catch (error) {
      if (!playing && error.name === 'AbortError') return;
      playing = false;
      reflect();
      find('#sound-status').textContent = 'Não foi possível tocar a trilha.';
    }
  });
  audio.addEventListener('pause', () => {
    playing = false;
    reflect();
  });
}

function matchScene(from, to, scrollTrigger) {
  const state = { progress: 0 };
  let surface;
  let frame;
  const ease = gsap.parseEase('power2.inOut');
  function remove() {
    surface?.remove();
    surface = null;
  }

  gsap.to(state, {
    progress: 1, ease: 'none', scrollTrigger: { ...scrollTrigger, onLeave: remove, onLeaveBack: remove },
    onUpdate() {
      const progress = state.progress;
      if (progress === 0 || progress === 1 || !from.complete || !to.complete || !from.naturalWidth || !to.naturalWidth) {
        remove();
        return;
      }
      const start = from.getBoundingClientRect();
      const end = to.getBoundingClientRect();
      if (!surface) {
        frame = end;
        surface = placePhoto(document.body, from, frame);
        surface.classList.add('scene-match');
      }
      const step = ease(progress);
      const rect = Object.fromEntries(['left', 'top', 'width', 'height'].map(key =>
        [key, start[key] + (end[key] - start[key]) * step]));
      const opacity = Math.min(1, progress * 6, (1 - progress) * 5);
      gsap.set(surface, { ...photoTransform(frame, rect), opacity });
    }
  });
  return remove;
}

export function mountCinema() {
  mountSound();
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add(motionQuery, () => {
    const passing = (trigger, start = 'top bottom', end = 'bottom top') => ({ trigger, start, end, scrub: true });

    gsap.to('.page-progress', { scaleX: 1, ease: 'none', scrollTrigger: passing(document.body, 0, 'max') });
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: passing('.hero', 'top top+=68', 'bottom top') })
      .to('.hero-photo img', { scale: 1.1, yPercent: -1.8 }, 0)
      .to('.hero-couple img', { scale: 1.06 }, 0)
      .to('.hero-copy h1', { xPercent: -4, y: -30, scale: 1.035 }, 0)
      .to('.hero-haze', { xPercent: 6, yPercent: 6 }, 0)
      .to('.hero-frame', { scale: .99 }, 0);

    gsap.fromTo('.memory-landscape', { scale: 1.1, yPercent: -3 }, {
      scale: 1.18, yPercent: 3, ease: 'none', scrollTrigger: passing('.memory')
    });
    gsap.fromTo('.memory-detail', { yPercent: 28, rotation: 7 }, {
      yPercent: -24, rotation: -4, ease: 'none', scrollTrigger: passing('.memory')
    });
    gsap.fromTo('.memory-backing', { xPercent: 14, yPercent: 18 }, {
      xPercent: 0, yPercent: -6, ease: 'none', scrollTrigger: passing('.memory', 'top 87%', 'center 55%')
    });

    for (const [index, spread] of gsap.utils.toArray('.album-spread').entries()) {
      const print = spread.querySelector('.album-print');
      gsap.fromTo(print, { xPercent: index % 2 ? 9 : -8, y: 40, rotation: index % 2 ? 5 : -6 }, {
        xPercent: 0, y: 0, rotation: 0, ease: 'power2.out',
        scrollTrigger: passing(spread, 'top 93%', 'center 60%')
      });
      const backing = spread.querySelector('.album-backing');
      if (backing) gsap.fromTo(backing, { y: 65 }, { y: -22, ease: 'none', scrollTrigger: passing(spread) });
    }
    gsap.fromTo('.album-spread:last-child img', { clipPath: 'inset(8% 14% 1% 14%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: passing('.album-spread:last-child', 'top 87%', 'bottom 50%')
    });
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: passing('.ceremony-reveal', 'top 94%', 'center 53%') })
      .fromTo('.curtain-left', { xPercent: 102 }, { xPercent: 0, duration: .77 }, 0)
      .fromTo('.curtain-right', { xPercent: -102 }, { xPercent: 0, duration: .77 }, 0)
      .from('.ceremony-photo', { scale: 1.13, duration: .9 }, 0)
      .from('#date-feature span[aria-hidden]', { yPercent: 27, opacity: 0, stagger: .075, duration: .34 }, .24)
      .from('.ceremony-date .eyebrow', { opacity: 0, y: 10, duration: .28 }, .21);

    gsap.from('.schedule-line', { scaleY: 0, ease: 'none', scrollTrigger: passing('#schedule', 'top 87%', 'bottom 62%') });
    for (const [index, item] of gsap.utils.toArray('#schedule li:not(.schedule-line)').entries()) {
      gsap.from(item, { x: -10 - index * 2, duration: .65, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 92%', once: true } });
    }
    for (const [index, image] of gsap.utils.toArray('.gallery-print').entries()) {
      gsap.from(image, {
        clipPath: index % 3 === 0 ? 'inset(0% 13% 9% 0%)' : 'inset(11% 0% 0% 8%)',
        duration: .8, ease: 'power3.out', scrollTrigger: { trigger: image, start: 'top 92%', once: true }
      });
    }
    gsap.fromTo('.farewell > img', { scale: 1.14, yPercent: -5 }, {
      scale: 1.065, yPercent: 2, ease: 'none', scrollTrigger: passing('.farewell')
    });
    gsap.from('.farewell h2,.farewell .sign,.farewell-credit', {
      y: 21, opacity: .55, duration: .8, stagger: .15, ease: 'power3.out',
      scrollTrigger: { trigger: '.farewell h2', start: 'top 88%', once: true }
    });
    const removeMatch = matchScene(find('.album-spread:last-child .album-print img'), find('.ceremony-photo'),
      passing('.ceremony-reveal', 'top 82%', 'top 34%'));
    return removeMatch;
  });
  media.add('(min-height: 580px) and ' + motionQuery, () =>
    matchScene(find('.story-panel:last-of-type .story-print img'), find('.memory-print img'),
      { trigger: '.memory', start: 'top 77%', end: 'top 33%', scrub: true }));
  media.add('(max-width: 979px) and ' + motionQuery, () => {
    gsap.timeline({ scrollTrigger: {
      trigger: '.memory', start: 'top 87%', end: 'center 52%', scrub: true
    } })
      .from('.memory-heading > *', { x: 18, stagger: .14, ease: 'none' }, 0)
      .from('.memory-print', { y: 37, scale: .89, ease: 'none' }, .08)
      .to('.memory-print img', { scale: 1.02, ease: 'none' }, .6);
  });
  media.add('(min-width: 980px) and (min-height: 720px) and ' + motionQuery, () => {
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.memory', start: 'top 68px', end: '+=64%', pin: true, scrub: true }
    })
      .from('.memory-print', { xPercent: 17, y: 65, rotation: -10, duration: .29 }, 0)
      .from('.memory-heading span', { xPercent: -12, clipPath: 'inset(0% 37% 0% 0%)', duration: .26 }, .15)
      .from('.memory-heading i', { xPercent: 12, clipPath: 'inset(0% 0% 0% 32%)', duration: .22 }, .27)
      .to('.memory-print', { scale: 1.15, xPercent: -4, rotation: 4, duration: .2 }, .8);
  });
}
