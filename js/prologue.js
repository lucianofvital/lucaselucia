import { placePhoto, photoBounds, photoTransform } from './shared-photo.js';

export function mountPrologue({ prepare, enter }) {
  const dialog = document.querySelector('#envelope');
  const button = dialog.querySelector('#open-envelope');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let timeline;
  let surface;
  let opening = false;
  let deadline;

  function show() {
    if (dialog.open || !dialog.showModal) return;
    button.disabled = false;
    dialog.showModal();
    if (window.gsap && !preference.matches) {
      gsap.fromTo('.intro-inner', { y: 16, opacity: .55 }, {
        y: 0, opacity: 1, duration: .72, ease: 'power3.out', clearProps: 'transform,opacity'
      });
    }
  }

  function finish() {
    clearTimeout(deadline);
    opening = false;
    timeline?.kill();
    timeline = null;
    if (surface) { gsap.killTweensOf(surface); surface.remove(); }
    surface = null;
    dialog.classList.remove('is-opening','is-travelling');
    dialog.close();
    if (window.gsap) {
      gsap.set(dialog.querySelectorAll('.intro-inner,.intro-title,.intro-photo,.intro-action,.envelope,.seal,.flap,.letter,.pocket,.envelope-back'),
        { clearProps: 'transform,opacity,zIndex' });
      gsap.set('.hero-line > span,.hero-frame,.hero-date,.hero-copy .actions,.hero-couple', {
        clearProps: 'transform,opacity,visibility'
      });
    }
    enter();
  }

  function open() {
    if (opening) return;
    opening = true;
    button.disabled = true;
    const hero = prepare();
    if (!window.gsap || preference.matches || !dialog.open) { finish(); return; }

    const letterPhoto = dialog.querySelector('.letter-photo img');
    const heroPhoto = document.querySelector('.hero-photo img');
    dialog.classList.add('is-opening');
    // GSAP can stretch the timeline while the browser is dropping frames.
    deadline = setTimeout(finish, 2850);
    timeline = gsap.timeline({ onComplete: finish })
      .to('.envelope', { scale: 1.03, duration: .28, ease: 'back.out(1.6)' }, 0)
      .to('.seal', { x: 24, y: 42, rotation: 26, opacity: 0, duration: .32, ease: 'power2.in' }, 0)
      .to('.flap', { rotationX: 175, duration: .53, ease: 'power2.inOut' }, .26)
      .set('.flap', { zIndex: 0 }, .52)
      .to('.letter', { yPercent: -66, scale: 1.13, duration: .76, ease: 'power3.inOut' }, .52)
      .to('.intro-title,.intro-action', { opacity: 0, y: -14, duration: .35 }, .55)
      .to('.pocket,.envelope-back', { y: 180, opacity: 0, duration: .6, ease: 'power2.in' }, .68);

    if (!hero) {
      timeline.to('.intro-inner,.intro-photo', { opacity: 0, duration: .36 }, 1.1);
      return;
    }

    timeline
      .add(() => {
        const start = letterPhoto.getBoundingClientRect();
        const target = photoBounds(heroPhoto, 'cover', document.querySelector('.hero'));
        surface = placePhoto(dialog, letterPhoto, target);
        dialog.classList.add('is-travelling');
        gsap.fromTo(surface, photoTransform(target, start), {
          ...photoTransform(target, target), duration: .65, ease: 'power3.inOut'
        });
      }, 1.29)
      .to('.intro-inner,.intro-photo', { opacity: 0, duration: .24 }, 1.37)
      .set('.hero-line > span', { yPercent: 118 }, 1.77)
      .set('.hero-date,.hero-copy .actions,.hero-frame,.hero-couple', { opacity: 0 }, 1.77)
      .to('.hero-line > span', { yPercent: 0, duration: .58, stagger: .09, ease: 'power4.out' }, 1.92)
      .to('.hero-frame,.hero-couple', { opacity: 1, duration: .46 }, 1.98)
      .to('.hero-date,.hero-copy .actions', { opacity: 1, duration: .39, stagger: .08 }, 2.13)
      .to({}, { duration: .63, onUpdate() {
        if (surface) surface.style.opacity = String(1 - this.progress());
      } }, 1.95);
  }

  button.addEventListener('click', open);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!opening) prepare();
    finish();
  });
  preference.addEventListener('change', event => {
    if (opening && event.matches) finish();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) show(); });
  show();
  if (!dialog.open) { prepare(); enter(); }
}
