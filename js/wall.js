import {node, demo} from './demo.js';
import {remote, examples} from './community.js?v=4';
const q=s=>document.querySelector(s);
const connected=Boolean(remote.url && remote.publishableKey.startsWith('sb_publishable_'));
const exampleNotes=examples.map(([name,message],i)=>({name,message,id:'demo'+i,example:true}));
const api=remote.url.replace(/\/$/,'')+'/rest/v1/convite_recados';
async function request(post){
  const res=await fetch(api+(post?'':'?select=id,name,message&approved=is.true&order=created_at.desc&limit=60'),{
    method:post?'POST':'GET', cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000),
    headers:{apikey:remote.publishableKey,...(post?{'Content-Type':'application/json',Prefer:'return=minimal'}:{})},
    body:post?JSON.stringify(post):undefined
  });
  if(!res.ok)throw Error('Mural indisponível');
  if(!post)return res.json();
}
export function mountWall(){
  const feed=q('#approved-notes'),form=q('#guestbook'),compose=q('#compose');
  const state=q('#wall-state'),toggle=q('#balloons');
  const notice=q('#whisper'),status=form.querySelector('[role=status]');
  const setting='ll:bubbles';
  let initialized=false, notes=[], index=0, hideTimer, nextTimer, last='', fetching=false, muted=false;
  try {toggle.checked=localStorage.getItem(setting)!=='off';} catch {}
  function hide(){
    clearTimeout(hideTimer);
    notice.hidden=true;
  }
  function showNext(){
    if(!toggle.checked||muted||innerHeight<450||!notes.length||document.hidden||document.querySelector('dialog[open]')||
      document.activeElement.matches('input,select,textarea')||!['inicio','contagem','presentes','album','coletivo','dia'].includes(document.body.dataset.route)) return;
    if(!document.body.classList.contains('inside') && scrollY>80 &&
       q('#contagem').getBoundingClientRect().top>innerHeight*.6)return;
    const note=notes[index++%notes.length];
    if(last===note.id)return;
    last=note.id;
    notice.querySelector('strong').textContent=note.name+(note.example?' · Exemplo':' · Mural');
    notice.querySelector('.preview').textContent=note.message;
    notice.hidden=false;
    clearTimeout(hideTimer);
    hideTimer=setTimeout(hide,7200);
  }
  function schedule(ms=32000){
    clearTimeout(nextTimer);
    if(toggle.checked&&!muted&&!document.hidden)nextTimer=setTimeout(()=>{showNext();schedule();},ms);
  }
  toggle.onchange=()=>{
    hide();muted=false;last='';
    try{localStorage.setItem(setting,toggle.checked?'on':'off');}catch{}
    schedule(6500);
  };
  notice.querySelector('button').onclick=()=>{muted=true;hide();};
  notice.onpointerenter=notice.onfocusin=()=>clearTimeout(hideTimer);
  notice.onpointerleave=notice.onfocusout=()=>{if(!notice.hidden)hideTimer=setTimeout(hide,3000);};
  document.addEventListener('invitation:view',e=>{
    hide();
    if(e.detail==='recados')refresh();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)hide();
    else{refresh();schedule(15000);}
  });
  window.addEventListener('scroll',()=>{if(!notice.hidden)hide();},{capture:true,passive:true});
  window.addEventListener('focus',()=>refresh());
  window.addEventListener('online',()=>refresh());
  async function refresh(){
    if(fetching||document.hidden)return;
    fetching=true;
    try{
      const rows=connected ? await request() : (await demo.list('notes'))
        .filter(n=>!n.private && n.state==='approved').sort((a,b)=>(b.created||0)-(a.created||0));
      const approved=rows.filter(n=>typeof n.name==='string' && typeof n.message==='string');
      const next=connected && approved.length ? approved : [...approved,...exampleNotes];
      state.textContent=connected?(approved.length?'Recados públicos aprovados pelos noivos.':'Seja o primeiro a deixar um carinho. Os recados abaixo são exemplos.'):'Demonstração neste navegador. Recados de exemplo estão identificados.';
      if(initialized && JSON.stringify(next)===JSON.stringify(notes))return;
      if(initialized && approved.length && !notes.some(n=>n.id===approved[0].id)){index=0;schedule(1400);}
      hide();initialized=true;notes=next;
      feed.replaceChildren(...notes.map(n=>{
        const article=node('article',null,'wish');
        const avatar=node('span',Array.from(n.name)[0]?.toUpperCase()||'♡','avatar');
        avatar.setAttribute('aria-hidden','true');
        const name=node('strong',n.name);
        if(n.example)name.append(node('small','Exemplo'));
        const content=node('div');
        content.append(name,node('p',n.message));
        article.append(avatar,content);
        return article;
      }));
    }catch{
      hide();notes=[];feed.replaceChildren();
      state.textContent='Não foi possível carregar os recados. Tente novamente com conexão.';
    }finally{fetching=false;}
  }
  const explain=()=>{
    q('#note-mode').textContent=form.elements.private.checked?
      'Este recado fica no painel demo deste navegador e não aparece nos balões. Use dados fictícios.':
      connected?'Depois da aprovação, seu nome e recado ficarão visíveis a qualquer pessoa com acesso ao convite. Evite dados pessoais.':
      'Demonstração local. Só os recados aprovados no painel deste navegador entram no mural e nos balões.';
  };
  form.elements.private.onchange=explain;
  q('#write').onclick=()=>{
    if(!form.querySelector('button').disabled)status.textContent='';
    explain();
    compose.showModal();
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const {name,message,private:priv}=form.elements;
    const text={name:name.value.trim(),message:message.value.trim()};
    if(!text.name||!text.message){status.textContent='Escreva seu nome e uma mensagem.';return;}
    const isPrivate=priv.checked;
    for(const input of form.elements)input.disabled=true;
    status.textContent='Salvando…';
    try{
      if(connected&&!isPrivate)await request(text);
      else await demo.put('notes',{...text,id:crypto.randomUUID(),private:isPrivate,state:'pending',created:Date.now()});
      form.reset(); explain();
      status.textContent=isPrivate?'Guardado apenas no painel deste navegador.':connected?'Recebido para aprovação. Obrigado pelo carinho!':'Salvo para aprovação no painel demo deste navegador.';
      if(!connected&&!isPrivate){
        const admin=node('a','Abrir painel demo','under');admin.href='admin.html#notes';status.append(document.createElement('br'),admin);
      }
    }catch{status.textContent='Não foi possível salvar. Sua mensagem continua aqui para tentar novamente.';}
    finally{for(const input of form.elements)input.disabled=false;}
  };
  refresh();schedule(14000);
  setInterval(refresh,connected?30000:15000);
}
