import { placePhoto, photoBounds, photoTransform } from './shared-photo.js';

const photos = [
  ['original-1','Um dia comum, um abraço bom.','Fotografia original'],
  ['olinda','Pelas ruas de Olinda.','Ensaio conceitual'],
  ['original-2','Um instante de calmaria.','Fotografia original'],
  ['mar','O nosso lugar.','Ensaio conceitual'],
  ['risadas','Entre risadas.','Ensaio conceitual'],
  ['original-3','Quase um beijo.','Fotografia original'],
  ['promessas','Pequenas promessas.','Ensaio conceitual'],
  ['original-4','Pertinho, como sempre.','Fotografia original'],
  ['ensaio','Um dia que a gente imagina.','Ensaio conceitual']
];

export function mountGallery() {
  const gallery = document.querySelector('#gallery-grid');
  const lightbox = document.querySelector('#lightbox');
  const image = lightbox.querySelector('figure img');
  const caption = lightbox.querySelector('figcaption');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let current = 0;
  let touchStart;
  let opener;
  let surface;
  let animation;
  let request = 0;

  function clearTransition() {
    request += 1;
    animation?.kill();
    surface?.remove();
    surface = null;
    image.style.removeProperty('visibility');
  }

  function view(index) {
    clearTransition();
    current = (index + photos.length) % photos.length;
    const [file, text, type] = photos[current];
    image.src = 'assets/' + file + '.webp';
    image.alt = text;
    caption.textContent = text + ' · ' + type;
  }

  async function open(index, button, thumbnail) {
    opener = button;
    const bounds = thumbnail.parentElement.getBoundingClientRect();
    view(index);
    lightbox.showModal();
    if (!window.gsap || !motion.matches) return;
    const id = request;
    try { await image.decode(); }
    catch { return; }
    if (id !== request || !lightbox.open || !image.naturalWidth) return;
    const target = photoBounds(image, 'contain');
    surface = placePhoto(lightbox, image, target);
    image.style.visibility = 'hidden';
    animation = gsap.fromTo(surface, photoTransform(target, bounds), {
      ...photoTransform(target, target), duration: .46, ease: 'power3.out', onComplete: clearTransition
    });
  }

  photos.forEach(([file, text, type], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const print = document.createElement('span');
    print.className = 'gallery-print';
    const thumbnail = new Image();
    thumbnail.src = 'assets/' + file + '.webp';
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = text + ' · ' + type;
    print.append(thumbnail);
    button.append(print, label);
    button.onclick = () => open(index, button, thumbnail);
    gallery.append(button);
  });

  lightbox.querySelector('[data-close]').onclick = () => lightbox.close();
  lightbox.querySelector('[data-prev]').onclick = () => view(current - 1);
  lightbox.querySelector('[data-next]').onclick = () => view(current + 1);
  lightbox.addEventListener('close', () => {
    clearTransition();
    opener?.focus({ preventScroll: true });
  });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') view(current - 1);
    if (event.key === 'ArrowRight') view(current + 1);
  });
  image.addEventListener('touchstart', event => { touchStart = event.changedTouches[0]; }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const x = touchStart.clientX - touch.clientX;
    const y = touchStart.clientY - touch.clientY;
    if (Math.abs(x) > 38 && Math.abs(x) > Math.abs(y)) view(current + Math.sign(x));
    touchStart = null;
  }, { passive: true });
}
