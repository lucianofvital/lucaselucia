import { event,demoInvites } from './config.js?v=5';
import { demo, node, loadError } from './demo.js';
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
limitGuests();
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
  one('.hero-copy .eyebrow').textContent = 'Nosso álbum de casamento';
  one('.hero .button').href = '#coletivo';
  one('.hero .button').textContent = 'Ver o álbum coletivo';
  one('#presentes').hidden = true;
  document.querySelectorAll('a[href="#presentes"], a[href="#confirmar"]').forEach(link => { if (link.closest('.dock')) link.hidden=true; else {link.href = '#coletivo'; link.textContent = 'Álbum coletivo';} });
}


