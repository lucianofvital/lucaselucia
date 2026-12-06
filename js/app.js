import { connectEventLinks, setupInstall } from './integrations.js?v=2';
import { mountStory } from './story.js?v=2';
import { mountCinema } from './cinema.js?v=2';
import { mountPrologue } from './prologue.js?v=2.1';
import { mountGallery } from './gallery.js';
import { mountMemories } from './memories.js';
import { event } from './config.js';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
for (const group of ['date','city','venue','attire','deadline']) {
  all('[data-' + group + ']').forEach(node => {
    node.textContent = event[group === 'date' ? 'dateText' : group];
  });
}
const date = new Date(event.start);
const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: event.timezone
}).format(date).split('/');
const dateFeature = one('#date-feature');
dateFeature.dateTime = event.start;
dateFeature.setAttribute('aria-label', event.dateText);
dateFeature.replaceChildren(...shortDate.map((part, index) => {
  const span = document.createElement('span');
  span.setAttribute('aria-hidden', 'true');
  span.textContent = part + (index < shortDate.length - 1 ? '.' : '');
  return span;
}));
one('.hero-date time').dateTime = event.start;
const eventDate = new Intl.DateTimeFormat('pt-BR', { dateStyle:'full', timeStyle:'short', timeZone:event.timezone }).format(date);
one('#event-date').textContent = eventDate[0].toUpperCase() + eventDate.slice(1);
connectEventLinks(event);
setupInstall();
one('#schedule').replaceChildren(...event.schedule.map(([hour,label]) => {
  const li = document.createElement('li');
  const time = document.createElement('time');
  time.textContent = hour; time.dateTime = hour.replace('h',':');
  li.append(time, label);
  return li;
}));
const scheduleLine = document.createElement('li');
scheduleLine.className = 'schedule-line';
scheduleLine.setAttribute('aria-hidden', 'true');
one('#schedule').prepend(scheduleLine);
mountMemories(event.timeline);
mountGallery();

function decodeHash(hash) {
  try { return decodeURIComponent(hash.slice(1)); }
  catch { return hash.slice(1); }
}
let motionMounted = false;
mountPrologue({
  prepare() {
    const anchor = decodeHash(location.hash);
    const hero = !anchor || anchor === 'inicio';
    if (hero) window.scrollTo({ top: 0, behavior: 'instant' });
    return hero;
  },
  enter() {
    if (!motionMounted) {
      motionMounted = true;
      // Pin spacers must be established before resolving links to later sections.
      mountStory();
      mountCinema();
      if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      }
    }
    const target = document.getElementById(decodeHash(location.hash));
    const pin = target?.id === 'historia' ? window.ScrollTrigger?.getById('story-sequence') : null;
    if (pin) window.scrollTo({ top: Math.ceil(pin.start), behavior: 'instant' });
    else if (target?.id === 'inicio' || !target) window.scrollTo({ top: 0, behavior: 'instant' });
    else target.scrollIntoView({ behavior: 'instant' });

    const focus = target || one('#inicio');
    if (!focus.hasAttribute('tabindex')) focus.tabIndex = -1;
    focus.focus({ preventScroll: true });
  }
});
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
one('#share').onclick = async () => {
  const status = one('#share-status');
  try {
    if (navigator.share) await navigator.share({title:event.couple,url:event.url});
    else {await navigator.clipboard.writeText(event.url);status.textContent='Link copiado.';}
  } catch (error) { if (error.name !== 'AbortError') status.textContent = event.url; }
};
