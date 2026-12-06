import { event } from './config.js';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stored = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key) { try { sessionStorage.setItem(key, '1'); } catch {} }
};
for (const group of ['date','city','venue','attire','deadline']) {
  all('[data-' + group + ']').forEach(node => {
    node.textContent = event[group === 'date' ? 'dateText' : group];
  });
}
const date = new Date(event.start);
const eventDate = new Intl.DateTimeFormat('pt-BR', { dateStyle:'full', timeStyle:'short', timeZone:event.timezone }).format(date);
one('#event-date').textContent = eventDate[0].toUpperCase() + eventDate.slice(1);
if (event.address) {
  one('#location-note').textContent = event.address;
  const routes = one('#routes');
  const query = encodeURIComponent(event.address);
  for (const [label, href] of [['Google Maps','https://www.google.com/maps/dir/?api=1&destination=' + query],['Waze','https://waze.com/ul?q=' + query + '&navigate=yes']]) {
    const link = document.createElement('a');
    link.className = 'under'; link.textContent = label; link.href = href;
    routes.append(link);
  }
  routes.hidden = false;
}
one('#schedule').replaceChildren(...event.schedule.map(([hour,label]) => {
  const li = document.createElement('li');
  const time = document.createElement('time');
  time.textContent = hour; time.dateTime = hour.replace('h',':');
  li.append(time, label);
  return li;
}));
const list = one('#timeline');
const rail = one('.rail');
const timelineProgress = one('#timeline-progress');
for (const [year,title,description,photo] of event.timeline) {
  const li = document.createElement('li');
  const img = document.createElement('img');
  img.src = 'assets/' + photo + '.webp'; img.alt = ''; img.loading = 'lazy';
  const label = document.createElement('span'); label.textContent = year; label.className = 'eyebrow';
  const h3 = document.createElement('h3'); h3.textContent = title;
  const text = document.createElement('p'); text.textContent = description;
  li.append(img,label,h3,text); list.append(li);
}
function timelineIndex() {
  const max = rail.scrollWidth - rail.clientWidth;
  if (max > 0 && rail.scrollLeft >= max - 3) return list.children.length - 1;
  return [...list.children].findLastIndex(item => item.offsetLeft - list.firstElementChild.offsetLeft <= rail.scrollLeft + 5);
}
function moveTimeline(direction) {
  const item = list.children[Math.max(0, Math.min(list.children.length - 1, timelineIndex() + direction))];
  rail.scrollTo({left:item.offsetLeft - list.firstElementChild.offsetLeft, behavior: reduced ? 'instant' : 'smooth'});
}
rail.addEventListener('scroll', () => {timelineProgress.value = timelineIndex()+1;}, {passive:true});
one('#time-prev').onclick = () => moveTimeline(-1);
one('#time-next').onclick = () => moveTimeline(1);

const envelope = one('#envelope');
if (!location.hash && !stored.get('ll-envelope') && !event.postWedding) envelope.showModal();
let envelopeTimer;
function closeEnvelope() {
  clearTimeout(envelopeTimer);
  stored.set('ll-envelope');
  if (envelope.open) envelope.close();
  one('#inicio').focus({preventScroll:true});
  if (!reduced && window.gsap) gsap.from('.hero-photo', {scale:1.06,duration:1.35,ease:'power2.out'});
}
one('#open-envelope').onclick = () => {
  if (reduced) { closeEnvelope(); return; }
  one('#open-envelope').disabled = true;
  envelope.classList.add('opening');
  envelopeTimer = setTimeout(closeEnvelope, 1300);
};
one('#skip-envelope').onclick = closeEnvelope;
envelope.addEventListener('cancel', e => { e.preventDefault(); closeEnvelope(); });
const menu = one('#menu-toggle');
const nav = one('#nav');
function toggleMenu(open) { menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open',open); }
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') === 'false');
nav.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) {toggleMenu(false);menu.focus();}
});

const digits = all('#count b');
function tick() {
  const now = Date.now(), delta = date.getTime() - now;
  one('#count').hidden = delta <= 0 || event.postWedding;
  const message = one('#count-message');
  if (event.postWedding || now >= Date.parse(event.end)) message.textContent = 'Foi lindo ter vocês com a gente.';
  else if (delta <= 0) message.textContent = 'O nosso grande dia chegou!';
  else {
    const seconds = Math.ceil(delta / 1000);
    [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60].forEach((n,i) => digits[i].textContent = String(n).padStart(2,'0'));
  }
}
tick(); setInterval(tick, 1000);
export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const icsDate = time => new Date(time).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
const escapeIcs = value => String(value).replace(/\\/g,'\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g,'\\n');
all('[data-calendar]').forEach(button => button.onclick = () => {
  const entries = [['UID','lucas-lucia-2027@lucianofvital.com.br'],['DTSTAMP',icsDate(Date.now())],['DTSTART',icsDate(event.start)],['DTEND',icsDate(event.end)],['SUMMARY', escapeIcs((event.demo ? '[Evento fictício] ' : '') + event.couple)],['LOCATION',escapeIcs([event.venue,event.address,event.city].filter(Boolean).join(', '))]];
  const file = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Luciano F Vital//Convite//PT','BEGIN:VEVENT',...entries.map(entry => entry.join(':')),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  download(new Blob([file],{type:'text/calendar;charset=utf-8'}),'lucas-e-lucia.ics');
});
one('#share').onclick = async () => {
  const status = one('#share-status');
  try {
    if (navigator.share) await navigator.share({title:event.couple,url:event.url});
    else {await navigator.clipboard.writeText(event.url);status.textContent='Link copiado.';}
  } catch (error) { if (error.name !== 'AbortError') status.textContent = event.url; }
};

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
const gallery = one('#gallery-grid');
const lightbox = one('#lightbox');
const lightImage = lightbox.querySelector('img');
let current = 0, touchX = 0;
function viewPhoto(index) {
  current = (index + photos.length) % photos.length;
  const [file,caption,type] = photos[current];
  lightImage.src = 'assets/' + file + '.webp';
  lightImage.alt = caption;
  lightbox.querySelector('figcaption').textContent = caption + ' · ' + type;
}
photos.forEach(([file,caption,type], index) => {
  const button = document.createElement('button');
  const img = document.createElement('img');
  img.src = 'assets/' + file + '.webp'; img.alt = ''; img.loading = 'lazy';
  const label = document.createElement('span');
  label.textContent = caption + ' · ' + type;
  button.append(img,label);
  button.onclick = () => {viewPhoto(index);lightbox.showModal();};
  gallery.append(button);
});
lightbox.querySelector('[data-close]').onclick = () => lightbox.close();
lightbox.querySelector('[data-prev]').onclick = () => viewPhoto(current-1);
lightbox.querySelector('[data-next]').onclick = () => viewPhoto(current+1);
lightbox.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') viewPhoto(current-1);
  if (e.key === 'ArrowRight') viewPhoto(current+1);
});
lightImage.addEventListener('touchstart', e => {touchX=e.changedTouches[0].clientX;},{passive:true});
lightImage.addEventListener('touchend', e => {
  const offset = touchX - e.changedTouches[0].clientX;
  if (Math.abs(offset)>38) viewPhoto(current + Math.sign(offset));
},{passive:true});
if (!reduced && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.fromTo('.collage figure:first-child img',{clipPath:'inset(12% 0 12% 0)'},{clipPath:'inset(0% 0 0% 0)',scrollTrigger:{trigger:'.collage',start:'top 96%',end:'top 36%',scrub:true}});
  gsap.fromTo('.collage figure:nth-child(2)',{y:34,rotation:2},{y:-20,rotation:7,scrollTrigger:{trigger:'.collage',start:'top 96%',end:'bottom 44%',scrub:true}});
  gsap.fromTo('.farewell>img',{scale:1.13},{scale:1,scrollTrigger:{trigger:'.farewell',start:'top bottom',end:'bottom bottom',scrub:true}});
}
