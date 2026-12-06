import { event,demoInvites,gifts } from './config.js';
import { demo, node, button, loadError } from './demo.js';
const one = selector => document.querySelector(selector);
const rsvp = one('#rsvp');
const field = name => rsvp.elements.namedItem(name);
const code = field('code');
const guests = field('guests');
const presence = field('presence');
const rsvpStatus = rsvp.querySelector('[data-status]');
const stamp = rsvp.querySelector('.rsvp-seal');
rsvp.addEventListener('input', () => { stamp.hidden = true; });
const inviteCode = () => code.value.trim().toUpperCase();
function limitGuests() {
  guests.max = presence.value === 'no' ? 0 : (demoInvites[inviteCode()] ?? 0);
  if (presence.value === 'no' || Number(guests.value) > Number(guests.max)) guests.value = '0';
  guests.disabled = presence.value === 'no';
}
code.oninput = () => { code.setCustomValidity(''); limitGuests(); };
presence.onchange = limitGuests;
code.onchange = async () => {
  const current = inviteCode();
  try {
    const old = (await demo.list('rsvp')).find(item => item.id === current);
    if (!old || current !== inviteCode()) return;
    for (const name of ['name','presence','diet','message','guests']) field(name).value = old[name];
    limitGuests();
    rsvpStatus.textContent = 'Resposta local recuperada. Você pode atualizá-la.';
  } catch {loadError(rsvpStatus);}
};
rsvp.onsubmit = async e => {
  e.preventDefault();
  const id = inviteCode();
  if (!Object.hasOwn(demoInvites,id)) {
    code.setCustomValidity('Código demonstrativo inválido. Experimente DEMO-L2.');
    code.reportValidity();
    return;
  }
  const data = Object.fromEntries(new FormData(rsvp));
  data.guests = data.presence === 'yes' ? Number(data.guests) : 0;
  if (!data.name.trim()) {rsvpStatus.textContent = 'Informe seu nome.';return;}
  if (!Number.isInteger(data.guests) || data.guests < 0 || data.guests > demoInvites[id]) {
    rsvpStatus.textContent = 'Confira o limite de acompanhantes deste convite.';
    return;
  }
  const submit = rsvp.querySelector('.button');
  submit.disabled = true;
  stamp.hidden = true;
  rsvpStatus.textContent = 'Salvando resposta local…';
  try {
    await demo.put('rsvp',{...data,id});
    stamp.hidden = false;
    rsvpStatus.textContent = (data.presence === 'yes' ? 'Que alegria saber que você vai estar com a gente! Estamos contando os dias para te encontrar.' : 'Vamos sentir sua falta, mas agradecemos de coração pelo carinho e por fazer parte da nossa história.') + ' Resposta salva apenas neste navegador.';
  } catch {loadError(rsvpStatus);}
  finally { submit.disabled = false; }
};
if (event.postWedding || Date.now() > Date.parse(event.deadlineEnd)) {
  rsvp.hidden = true;
  rsvp.before(node('p','O período de confirmação foi encerrado.','note'));
}
if (event.postWedding) {
  document.body.classList.add('memorial');
  one('.hero h1').textContent = 'Foi lindo ter vocês com a gente.';
  one('.hero-copy > p:not(.eyebrow)').textContent = 'O dia passou depressa. Agora, esse espaço guarda um pedacinho de cada abraço, palavra e lembrança.';
  one('.hero .button').href = 'album.html';
  one('.hero .button').textContent = 'Ver o álbum coletivo';
  one('#presentes').hidden = true;
  document.querySelectorAll('a[href="#presentes"], a[href="#confirmar"]').forEach(link => { link.href = 'album.html'; link.textContent = 'Álbum coletivo'; });
}
if (event.address) one('#faq-address').textContent = event.address;

const money = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const giftDialog = one('#gift-dialog');
const giftList = one('#gifts');
const filters = one('#gift-filters');
const categories = ['Todos',...new Set(gifts.map(gift => gift[1]))];
function renderGifts(category) {
  for (const control of filters.children) control.setAttribute('aria-pressed', String(control.textContent===category));
  giftList.classList.toggle('is-filtered', filters.hasAttribute('data-interacted'));
  giftList.replaceChildren(...gifts.filter(gift => category==='Todos' || gift[1]===category).map(([name,type,value,description,photo]) => {
    const article = node('article',null,'gift');
    const image = node('img');
    image.src = 'assets/' + photo + '.webp'; image.loading = 'lazy'; image.alt = '';
    const price = value === null ? 'Valor livre' : money.format(value);
    const frame = node('div',null,'gift-photo');
    frame.append(image);
    article.append(frame,node('p',type,'eyebrow'),node('h3',name),node('p',price),button('Quero presentear',() => {
      one('#gift-title').textContent=name;
      one('#gift-description').textContent=description;
      one('#gift-value').textContent=price + ' · seleção demonstrativa.';
      giftDialog.showModal();
    }));
    return article;
  }));
}
filters.append(...categories.map(category => button(category,() => {
  filters.setAttribute('data-interacted', '');
  renderGifts(category);
})));
renderGifts('Todos');

const book = one('#guestbook');
const bookStatus = book.querySelector('[data-status]');
async function renderNotes() {
  const highlights = [{name:'Amigos do casal · exemplo fictício',message:'Que a vida de vocês tenha sempre tempo para dançar na cozinha.'}];
  try {
    highlights.push(...(await demo.list('notes')).filter(item => item.state==='approved' && !item.private));
  } catch {loadError(bookStatus);}
  one('#approved-notes').replaceChildren(...highlights.map(note => {
    const article = node('article',null,'note-card');
    article.append(node('blockquote',note.message),node('p',note.name,'eyebrow'));
    return article;
  }));
}
book.onsubmit = async e => {
  e.preventDefault();
  const data = new FormData(book);
  const name = data.get('name').trim(), message = data.get('message').trim(), privateNote = data.has('private');
  if (!name || !message) {bookStatus.textContent='Preencha seu nome e a mensagem.';return;}
  const submit = book.querySelector('.button'); submit.disabled = true;
  try {
    await demo.put('notes',{id:crypto.randomUUID(),name,message,private:privateNote,state:'pending'});
    book.reset();
    bookStatus.textContent = privateNote ? 'Recado privado salvo neste navegador.' : 'Recado salvo para moderação neste navegador.';
  } catch {loadError(bookStatus);}
  finally { submit.disabled = false; }
};
renderNotes();
