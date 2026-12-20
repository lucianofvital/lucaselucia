// A narrativa continua montada por baixo das telas. As abas preservam rolagem e áudio.
export function mountNavigation(event,openLetter) {
  const home = document.querySelector('#home');
  const screens = [...document.querySelectorAll('.screen')];
  const tabs = [...document.querySelectorAll('.dock a')];
  const pages = new Map(screens.map(s => [s.id,s]));
  for (const part of document.querySelectorAll('[data-part]')) pages.set(part.dataset.part,part.closest('.screen'));
  const positions = new Map();
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  let current, active;
  history.scrollRestoration='manual';
  const key='ll:reading-v4';
  let resume = null;
  if (performance.getEntriesByType('navigation')[0]?.type==='reload') {
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if (saved?.url===location.href) resume=saved;
    } catch {}
  }
  window.addEventListener('pagehide',()=>{
    try {sessionStorage.setItem(key,JSON.stringify({url:location.href,y:scrollY,part:active?.scrollTop || 0}));} catch {}
  });
  const order = screen=>tabs.findIndex(a=>a.dataset.page===(screen?.id||'inicio'));
  function show(id,initial=false,back=false) {
    if (event.postWedding && (id==='confirmar'||id==='presentes')) id='coletivo';
    const screen=pages.get(id);
    const old=active;
    const oldId=current;
    if(old) positions.set(oldId,old.scrollTop);
    if(!initial) document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    current=id;
    active=screen;
    const body=document.body;
    body.classList.toggle('inside',!!screen);
    body.dataset.route=id;
    home.inert=!!screen;
    screens.forEach(s=>s.hidden=s!==screen);
    for(const tab of tabs){
      if(tab.dataset.page===(screen?.id||'inicio'))tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
    if(screen){
      screen.querySelectorAll('[data-part]').forEach(p=>p.hidden=p.dataset.part!==id);
      screen.querySelectorAll('.subnav a').forEach(a=>{
        if(a.hash==='#'+id)a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      });
      screen.scrollTop=resume?.part ?? (oldId===id?0:positions.get(id)||0);
      if(motion.matches && !initial && oldId!==id){
        const panel=screen===old ? screen.querySelector('[data-part]:not([hidden])') : screen.firstElementChild;
        const dir=order(screen)<order(old)||back?-1:1;
        panel?.animate([{opacity:.45,transform:'translateX('+dir*25+'px)'},{opacity:1,transform:'none'}],
          {duration:350,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
      if (!initial && !document.activeElement.closest('.dock,.subnav')) screen.focus({preventScroll:true});
    } else {
      const target=home.querySelector('#'+CSS.escape(id)) || home;
      if (!resume && (!old || (!back && id!=='inicio'))) {
        if(id==='convite' && !initial && !back && motion.matches && openLetter)openLetter();
        else target.scrollIntoView({behavior:initial||back||!motion.matches?'instant':'smooth'});
      }
      if (old && !initial) home.focus({preventScroll:true});
    }
    document.title=(screen?.getAttribute('aria-label') || 'Convite de casamento')+' · '+event.couple;
    document.dispatchEvent(new CustomEvent('invitation:view',{detail:id}));
  }
  home.tabIndex=-1;
  const route=()=>location.hash.slice(1)||'inicio';
  const known = id=>pages.has(id)||['inicio','historia','convite','contagem'].includes(id);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if (!a || e.button!==0 || e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented) return;
    const id=a.hash.slice(1);
    if(!known(id))return;
    e.preventDefault();
    if(location.hash!==a.hash) history.pushState(null,'',a.hash);
    show(id);
  });
  window.addEventListener('popstate',()=>show(route(),false,true));
  window.addEventListener('hashchange',()=>{if(route()!==current)show(route());});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && active && !document.querySelector('dialog[open]')) tabs[0].click();
  });
  show(known(route())?route():'inicio',true);
  if(resume)scrollTo({top:resume.y,behavior:'instant'});
  resume=null;
}
