export function mountMemories(memories) {
  const album = document.querySelector('#timeline');
  const progress = document.querySelector('#timeline-progress');
  const previous = document.querySelector('#time-prev');
  const next = document.querySelector('#time-next');
  let current = 0;

  function photo(file) {
    const image = new Image();
    image.src = 'assets/' + file + '.webp';
    image.alt = '';
    image.loading = 'lazy';
    return image;
  }

  const spreads = memories.map(([year, title, description, file], index) => {
    const spread = document.createElement('li');
    spread.className = 'album-spread';
    const print = document.createElement('figure');
    print.className = 'album-print';
    print.append(photo(file));

    const caption = document.createElement('div');
    caption.className = 'album-caption';
    const label = document.createElement('p');
    label.className = 'eyebrow memory-year';
    label.textContent = year;
    const heading = document.createElement('h3');
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = description;
    caption.append(label, heading, text);
    spread.append(print, caption);

    if (index > 0 && index < memories.length - 1) {
      const backing = document.createElement('figure');
      backing.className = 'album-backing';
      backing.setAttribute('aria-hidden', 'true');
      backing.append(photo(memories[index - 1][3]));
      spread.prepend(backing);
    }
    return spread;
  });
  album.append(...spreads);
  progress.max = spreads.length;

  function select(index) {
    current = index;
    progress.value = index + 1;
    previous.disabled = index === 0;
    next.disabled = index === spreads.length - 1;
  }
  function go(index) {
    const target = Math.max(0, Math.min(spreads.length - 1, index));
    select(target);
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    spreads[target].scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
    album.focus({ preventScroll: true });
  }

  previous.onclick = () => go(current - 1);
  next.onclick = () => go(current + 1);
  album.addEventListener('keydown', event => {
    const index = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: spreads.length - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    go(index);
  });
  const observer = new IntersectionObserver(entries => {
    const visible = entries.find(entry => entry.isIntersecting);
    if (visible) select(spreads.indexOf(visible.target));
  }, { rootMargin: '-45% 0px -42% 0px' });
  spreads.forEach(spread => observer.observe(spread));
  select(0);
}
