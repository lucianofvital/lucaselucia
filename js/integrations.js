const pick = selector => document.querySelector(selector);

function decoratedUrl(base, params) {
  const url = new URL(base);
  for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
  return url.href;
}
const calendarTimestamp = time => new Date(time).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');

export function connectEventLinks(event) {
  const destination = event.address ? [event.venue,event.address].join(', ') : event.city;
  const map = pick('#event-map');
  const note = pick('#location-note');
  const routes = pick('#routes');
  const hasAddress = Boolean(event.address);
  note.textContent = hasAddress ? event.address : 'Mapa da cidade. O endereço da cerimônia ainda não foi informado.';
  if (hasAddress) pick('#faq-address').textContent = destination;
  map.title = hasAddress ? 'Localização de ' + event.venue : 'Mapa de ' + event.city;
  const query = event.coordinates ? event.coordinates.lat + ',' + event.coordinates.lng : destination;
  const mapUrl = event.mapEmbed || decoratedUrl('https://maps.google.com/maps',{q:query,z:hasAddress ? '17' : '12',output:'embed'});
  const details = map.closest('details');
  const loadMap = () => { if (!map.src) map.src = mapUrl; };
  if (details) details.addEventListener('toggle', () => { if (details.open) loadMap(); });
  else loadMap();
  const directions = hasAddress ? {api:'1',destination} : {api:'1',query:destination};
  const links = [
    ['Google Maps',decoratedUrl(hasAddress ? 'https://www.google.com/maps/dir/' : 'https://www.google.com/maps/search/',directions)],
    ['Waze',decoratedUrl('https://www.waze.com/ul',{q:destination,...(event.coordinates ? {ll:query} : {}),navigate:hasAddress ? 'yes' : 'no'})]
  ];
  for (const [label,href] of links) {
    const anchor = document.createElement('a');
    anchor.className = 'under'; anchor.textContent = label; anchor.href = href;
    anchor.target = '_blank'; anchor.rel = 'noopener';
    routes.append(anchor);
  }
  const start = calendarTimestamp(event.start);
  const end = calendarTimestamp(event.end);
  const calendar = decoratedUrl('https://calendar.google.com/calendar/render',{
    action:'TEMPLATE',
    text:(event.demo ? '[Demonstração] ' : '') + 'Casamento de ' + event.couple,
    dates:start + '/' + end,
    ctz:event.timezone,
    location:destination,
    details:(event.demo ? 'Horário demonstrativo do convite.\n' : '') + event.url
  });
  document.querySelectorAll('[data-calendar]').forEach(anchor => {anchor.href = calendar;});
}

export function setupInstall() {
  const controls = [...document.querySelectorAll('[data-install]')];
  const dialog = pick('#install-dialog');
  const help = pick('#install-help');
  let prompt = null;
  const display = matchMedia('(display-mode: standalone)');
  const alreadyInstalled = () => display.matches || navigator.standalone === true;
  function updateControls() {
    for (const button of controls) button.hidden = alreadyInstalled();
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
  });
  window.addEventListener('appinstalled', () => {prompt = null; updateControls();});
  display.addEventListener('change', updateControls);
  updateControls();
  for (const button of controls) button.onclick = async () => {
    if (prompt) {
      const available = prompt;
      prompt = null;
      try { await available.prompt(); return; }
      catch { /* Show manual installation when the browser declines the prompt. */ }
    }
    const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const embedded = /Instagram|FBAN|FBAV|WhatsApp/i.test(navigator.userAgent);
    help.textContent = embedded
      ? 'Abra o link no Safari, Chrome ou Edge pelo menu deste aplicativo para instalar o convite.'
      : appleMobile
      ? 'No Safari, toque em Compartilhar → Adicionar à Tela de Início. Se aparecer, ative Abrir como App da Web e toque em Adicionar.'
      : 'No Chrome ou Edge, abra o menu do navegador e procure Instalar app ou Adicionar à tela inicial.';
    dialog.showModal();
  };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('Instalação offline indisponível.',error);
    });
  }
}
