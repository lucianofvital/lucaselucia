import { connectEventLinks, setupInstall } from './integrations.js?v=3';
import { mountStory } from './story.js?v=3';
import { mountCinema } from './cinema.js?v=3';
import { mountGallery } from './gallery.js';
import { event } from './config.js?v=3';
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
const menu=one('#menu-toggle');
const nav=one('#nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('is-open'));
document.addEventListener('click',e=>{
  if (!e.target.closest('#menu-toggle')) toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('is-open')){toggleMenu(false);menu.focus();}
});
document.addEventListener('focusin', e=>{
  if(!e.target.closest('.top')) toggleMenu(false);
});
matchMedia('(min-width:941px)').addEventListener('change',()=>toggleMenu(false));
const hero=one('.hero');
const anchors=all('#nav a').map(a=>[a,document.getElementById(a.hash.slice(1))]);
const movement=matchMedia('(prefers-reduced-motion: no-preference)');
const frames=one('.frames');
let queued=false;
function render(){
  queued=false;
  frames.style.transform=movement.matches ? 'translateY('+Math.min(scrollY,hero.offsetHeight)*.17+'px)' : '';
  document.body.classList.toggle('scrolled',scrollY>Math.min(105,hero.offsetHeight*.2));
  document.body.style.setProperty('--read',scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  let current=null;
  for (const [a,section] of anchors) {
    if (!section || section.hidden) continue;
    const rect=section.getBoundingClientRect();
    if(rect.top<=innerHeight*.4 && rect.bottom>=innerHeight*.4)current=a;
  }
  for(const [a] of anchors) {
    if (a===current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  updateStory();
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render);}}
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
window.addEventListener('pageshow',queue);
movement.addEventListener('change',queue);
render();
mountCinema();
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

// O trilho dos postais altera a altura da página durante a montagem.
// Na recarga, reconstrua o ponto de leitura após resolvê-la, inclusive com âncora.
const readingKey='lucas-lucia:reading';
window.addEventListener('pagehide',()=>{
  try {sessionStorage.setItem(readingKey,JSON.stringify({y:scrollY,path:location.href}));}
  catch { /* O navegador pode bloquear armazenamento. */ }
});
if (performance.getEntriesByType('navigation')[0]?.type==='reload') {
  let saved;
  try {saved=JSON.parse(sessionStorage.getItem(readingKey));} catch {}
  if (saved?.path===location.href && Number.isFinite(saved.y)) {
    history.scrollRestoration='manual';
    window.addEventListener('pageshow',async e=>{
      if(e.persisted) return;
      await document.fonts.ready;
      requestAnimationFrame(()=>{
        scrollTo({top:saved.y,behavior:'instant'});
        history.scrollRestoration='auto';
      });
    },{once:true});
  }
}
