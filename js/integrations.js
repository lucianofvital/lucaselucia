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
  function updateMap(){
    const offline=!navigator.onLine;
    pick('.offline-map').hidden=!offline;
    map.hidden=offline;
    if(!offline && (!map.src || document.body.dataset.route==='dia'))map.src=mapUrl;
  }
  document.addEventListener('invitation:view',e=>{if(e.detail==='dia' && !map.src)updateMap();});
  for(const key of ['online','offline'])window.addEventListener(key,()=>{if(map.src || document.body.dataset.route==='dia') updateMap();});
  pick('#copy-address').onclick=async()=>{
    try{await navigator.clipboard.writeText(destination);pick('#copy-state').textContent='Endereço copiado.';}
    catch {const range=document.createRange(); range.selectNodeContents(note);getSelection().removeAllRanges();getSelection().addRange(range);pick('#copy-state').textContent='Endereço selecionado para copiar.';}
  };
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
  const action = pick('#install-now');
  const standalone=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)');
  const inApp=()=>standalone.matches || navigator.standalone===true || document.referrer.startsWith('android-app://');
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1);
  const embedded=/Instagram|FBAN|FBAV|WhatsApp/i.test(navigator.userAgent);
  const snoozeKey='lucas-lucia:install-after';
  let available=null, installed=false, shown=false;
  const ready=()=>!inApp() && !installed;
  function update(){
    for(const control of controls)control.hidden=!ready();
    if(!ready()) dialog.close();
  }
  function invite(){
    if(!ready() || dialog.open || document.querySelector('dialog[open]')) return;
    shown=true;
    pick('#whisper').hidden=true;
    help.textContent='Guarde o convite na tela inicial para abrir os postais e consultar o horário mesmo sem internet.';
    action.textContent=available?'Instalar convite':'Como instalar';
    action.hidden=false;
    pick('#install-dialog .later').textContent='Agora não';
    dialog.showModal();
  }
  function suggest(){
    let later=0;
    try{later=Number(localStorage.getItem(snoozeKey));}catch{}
    if(shown || !ready() || document.hidden || Date.now()<later)return;
    invite();
  }
  dialog.addEventListener('close',()=>{
    try{localStorage.setItem(snoozeKey,String(Date.now()+7*86400000));}catch{}
  });
  for(const el of controls)el.onclick=invite;
  action.onclick=async()=>{
    if(available){
      const handle=available;
      available=null;
      try{
        await handle.prompt();
        await handle.userChoice;
        dialog.close();
        return;
      }catch{/* O botão do navegador pode ficar indisponível. */}
    }
    help.textContent=embedded?'Abra este endereço no navegador do celular pelo menu deste aplicativo. Depois, escolha a opção de adicionar à tela de início.':
      apple?'No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Ative Abrir como App da Web, se disponível, e toque em Adicionar.':
      'No menu do navegador, procure “Instalar aplicativo” ou “Adicionar à tela inicial”. Se não aparecer, abra o convite no Chrome ou Edge, ou salve como favorito.';
    action.hidden=true;
    pick('#install-dialog .later').textContent='Entendi';
  };
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();available=e;
    if(dialog.open&&!action.hidden)action.textContent='Instalar convite';
  });
  window.addEventListener('appinstalled',()=>{installed=true;available=null;update();});
  standalone.addEventListener('change',update);
  update();
  // Ofereça a instalação apenas após explorar o convite, sem interromper a capa.
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!document.body.classList.contains('inside') && entries.some(e=>e.isIntersecting && e.intersectionRatio>=.55)) suggest();
    },{threshold:.55});
    observer.observe(pick('#contagem'));
  }
  let timer;
  document.addEventListener('invitation:view',e=>{
    clearTimeout(timer);
    if(e.detail==='dia')timer=setTimeout(suggest,6500);
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
