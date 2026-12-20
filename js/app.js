import './gifts.js?v=4';
import { mountNavigation } from './navigation.js?v=4';
import { mountWall } from './wall.js?v=4';
import './participar.js?v=4';
import './album.js?v=4';
import { connectEventLinks, setupInstall } from './integrations.js?v=4';
import { mountStory } from './story.js?v=4';
import { mountCinema } from './cinema.js?v=4';
import { mountGallery } from './gallery.js';
import { event } from './config.js?v=4';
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
one('.hero-date time').textContent=shortDate.join(' · ');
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
const updateStory=mountStory(event.timeline);
mountGallery();
for(const el of all('[data-dismiss]'))el.onclick=()=>el.closest('dialog').close();
const hero=one('.hero');
const movement=matchMedia('(prefers-reduced-motion: no-preference)');
const frames=one('.frames');
let queued=false;
function render(){
  queued=false;
  frames.style.transform=movement.matches ? 'translateY('+Math.min(scrollY,hero.offsetHeight)*.17+'px)' : '';
  document.body.classList.toggle('scrolled',scrollY>105);
  document.body.style.setProperty('--read',scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  updateStory();
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render);}}
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
window.addEventListener('pageshow',queue);
movement.addEventListener('change',queue);
mountCinema();
mountWall();
mountNavigation(event);
render();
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

