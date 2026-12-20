import { demo, node, button, loadError } from './demo.js';
import { demoInvites } from './config.js';
const one = selector => document.querySelector(selector);
const status = one("#admin-status");
let urls=[];
let responses=[];
function moderation(store,item) {
  const card=node('article',null,'gift');
  card.append(node('h3',item.name),node('p',item.caption || item.message || ''),node('p',item.state+(item.private?' · recado privado':'')+(item.removal?' · remoção solicitada':''),'eyebrow'));
  if (item.blob) {
    const img=node('img');img.src=URL.createObjectURL(item.blob);img.alt=item.caption||'Foto enviada';urls.push(img.src);card.append(img);
  }
  const controls=node('div',null,'actions');
  for (const [label,state] of [['Aprovar','approved'],['Ocultar','hidden'],['Excluir','delete']]) {
    if (store==='notes' && state!=='delete') continue;
    controls.append(button(label, async() => {
      if (state==='delete' && !confirm('Excluir este registro demonstrativo?')) return;
      try {
        if (state==='delete') await demo.remove(store,item.id);
        else await demo.put(store,{...item,state});
        await render();
      } catch {loadError(status);}
    }));
  }
  card.append(controls);
  return card;
}
async function render() {
  if(!accessToken)return;
  try {
    const [rsvp,photos,notes]=await Promise.all(['rsvp','photos','notes'].map(demo.list));
    if(!accessToken)return;
    responses=rsvp;
    urls.forEach(url=>URL.revokeObjectURL(url));urls=[];
    const yes=rsvp.filter(item=>item.presence==='yes');
    const count=Object.keys(demoInvites).length;
    one('#metrics').textContent=count+' convites · '+yes.length+' presentes · '+(rsvp.length-yes.length)+' ausentes · '+(count-rsvp.length)+' pendentes · '+yes.reduce((sum,item)=>sum+item.guests,0)+' acompanhantes.';
    one('#confirmations').replaceChildren(...rsvp.map(item => {
      const card=node('article',null,'gift');
      card.append(node('h3',item.name),node('p',item.id+' · '+(item.presence==='yes'?'Presente':'Ausente')+' · '+item.guests+' acompanhante(s)'));
      if(item.diet) card.append(node('p','Restrições: '+item.diet));
      if(item.message) card.append(node('p','Mensagem: '+item.message));
      return card;
    }));
    one('#photos').replaceChildren(...photos.map(item=>moderation('photos',item)));
    one('#notes').replaceChildren(...notes.map(item=>moderation('notes',item)));
    one('#photo-count').textContent=photos.length+' foto(s) recebida(s) · '+photos.filter(item=>item.state==='pending').length+' pendente(s).';
    one('#note-count').textContent=notes.length+' recado(s) recebido(s).';
  } catch {loadError(status);}
}
function cell(value) {
  let text=String(value??'');
  if (/^\s*[=+\-@]|^[\t\r\n]/.test(text)) text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
one('#csv').onclick = () => {
  const lines=[['Convite','Nome','Presença','Acompanhantes','Restrições','Mensagem'],...responses.map(item=>[item.id,item.name,item.presence==='yes'?'Sim':'Não',item.guests,item.diet,item.message])];
  const file=new Blob(['\ufeff'+lines.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=node('a');link.download='confirmacoes-demo.csv';link.href=url;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
};

import {remote} from './community.js?v=5';
const login=one('#login'), dashboard=one('#dashboard'), pix=one('#pix-form');
let accessToken='', expiry, published=false, offset=0, generation=0;
const size=30;
async function call(path,{method='GET',body,token=accessToken}={}){
  const response=await fetch(remote.url+path,{
    method,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000),
    headers:{apikey:remote.publishableKey,...(token?{Authorization:'Bearer '+token}:{}),
      ...(body?{'Content-Type':'application/json'}:{}),
      ...(method==='PATCH'?{Prefer:'return=representation'}:{})},
    body:body?JSON.stringify(body):undefined
  });
  if(!response.ok){
    if(response.status===401 && token && token===accessToken)lock('Sua sessão terminou. Entre novamente.');
    throw Error('Não foi possível concluir a operação.');
  }
  if(token && token!==accessToken)throw Error('Sessão alterada.');
  return response.status===204?null:response.json();
}
function lock(message=''){
  generation++;
  clearTimeout(expiry);
  accessToken='';
  dashboard.hidden=one('#logout').hidden=true;
  one('#access').hidden=false;
  one('#login-status').textContent=message;
  for(const sel of ['#inbox','#confirmations','#photos','#notes','#identity','#metrics','#note-count','#photo-count','#admin-status','#pix-form [role=status]','#password-form [role=status]'])one(sel).replaceChildren();
  urls.forEach(url=>URL.revokeObjectURL(url));urls=[];responses=[];
  for(const form of document.forms)form.reset();
}
function signOut(message){
  if(accessToken)fetch(remote.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:remote.publishableKey,Authorization:'Bearer '+accessToken},keepalive:true}).catch(()=>{});
  lock(message);
}
one('#logout').onclick=()=>signOut();
window.addEventListener('pagehide',()=>lock());
const passwordLogin=(email,password)=>call('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password},token:''});
function startSession(data){
  accessToken=data.access_token;
  clearTimeout(expiry);
  expiry=setTimeout(()=>lock('A sessão terminou. Entre novamente.'),Math.max(1,Math.min(3600,data.expires_in||3600)-30)*1000);
}
login.onsubmit=async e=>{
  e.preventDefault();
  const submit=login.querySelector('button'), msg=one('#login-status');
  submit.disabled=true;msg.textContent='Verificando acesso…';
  try{
    const data=await passwordLogin(login.elements.email.value.trim(),login.elements.password.value);
    startSession(data);
    const rows=await call('/rest/v1/convite_noivos?select=user_id&limit=1');
    if(!rows.length || rows[0].user_id!==data.user.id){
      signOut('Esta conta ainda não tem acesso a este convite.');return;
    }
    one('#identity').textContent=data.user.email;
    one('#access').hidden=true;
    dashboard.hidden=one('#logout').hidden=false;
    msg.textContent='';
    published=false;
    selectTab('mural');
  }catch{lock('Não foi possível entrar. Verifique seu e-mail, senha e conexão.');}
  finally{login.elements.password.value='';submit.disabled=false;}
};
const tabs=[...dashboard.querySelectorAll('[data-tab]')];
function selectTab(name){
  generation++;
  for(const tab of tabs){
    const current=tab.dataset.tab===name;
    one('#'+tab.dataset.tab).hidden=!current;
    if(current)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
  }
  status.textContent='';
  if(name==='mural')loadWall();
  if(name==='pix')loadPix();
  if(['mural','guests','pictures'].includes(name))render();
  one('#reload').hidden=['account','pix'].includes(name);
}
tabs.forEach(t=>t.onclick=()=>selectTab(t.dataset.tab));
one('#reload').onclick=()=>selectTab(one('[data-tab][aria-current]').dataset.tab);
function noteCard(item){
  const card=node('article');
  const date=new Date(item.created_at).toLocaleString('pt-BR',{timeZone:'America/Recife',dateStyle:'short',timeStyle:'short'});
  const change=button(item.approved?'Retirar do mural':'Aprovar e publicar',async()=>{
    change.disabled=true;
    try{
      const rows=await call('/rest/v1/convite_recados?id=eq.'+encodeURIComponent(item.id)+'&select=id',
        {method:'PATCH',body:{approved:!item.approved}});
      if(!rows.length)throw Error();
      await loadWall();
    }catch{status.textContent='Não foi possível alterar o recado. Atualize e tente novamente.';}
    finally{change.disabled=false;}
  });
  card.append(node('h3',item.name),node('small',date),node('p',item.message),change);
  return card;
}
async function loadWall(more=false){
  const request=++generation;
  const list=one('#inbox');
  if(!more){offset=0;list.replaceChildren();}
  one('#pending').setAttribute('aria-pressed',String(!published));
  one('#published').setAttribute('aria-pressed',String(published));
  one('#more').hidden=true;
  status.textContent='Lendo recados…';
  try{
    const rows=await call('/rest/v1/convite_recados?select=id,name,message,approved,created_at&approved=is.'+published+'&order=created_at.desc&limit='+(size+1)+'&offset='+offset);
    if(request!==generation)return;
    list.append(...rows.slice(0,size).map(noteCard));
    offset+=Math.min(size,rows.length);
    if(!offset)list.append(node('p',published?'Nenhum recado publicado.':'Tudo em dia. Nenhum recado aguardando aprovação.'));
    status.textContent='';
    one('#more').hidden=rows.length<=size;
  }catch{if(request===generation)status.textContent='Não foi possível ler o mural. Tente atualizar.';}
}
one('#pending').onclick=()=>{published=false;loadWall();};
one('#published').onclick=()=>{published=true;loadWall();};
one('#more').onclick=()=>loadWall(true);
const pixStatus=pix.querySelector('[role=status]');
async function loadPix(){
  const request=++generation;
  pix.reset(); pixStatus.textContent='Consultando chave…';
  pix.querySelector('button').disabled=true;
  try{
    const [row]=await call('/rest/v1/convite_pix?select=chave,recebedor,ativo&id=eq.1');
    if(request!==generation)return;
    pix.elements.chave.value=row.chave;pix.elements.recebedor.value=row.recebedor;
    pix.elements.ativo.checked=row.ativo;
    pixStatus.textContent=row.ativo?'Chave publicada.':'Pix desativado.';
    pix.querySelector('button').disabled=false;
  }catch{pixStatus.textContent='Não foi possível consultar o Pix. Abra a aba novamente.';}
}
pix.onsubmit=async e=>{
  e.preventDefault();
  const chave=pix.elements.chave.value.trim(),recebedor=pix.elements.recebedor.value.trim(),ativo=pix.elements.ativo.checked;
  if(ativo&&(recebedor.length<2 || chave.length<5 || /\s/.test(chave))){
    pixStatus.textContent='Confira o nome e informe a chave sem espaços.';return;
  }
  if(ativo&&!confirm('Publicar para todos os visitantes? Confira no banco antes de continuar.\n'+recebedor+'\n'+chave))return;
  pix.querySelector('button').disabled=true;
  try{
    const rows=await call('/rest/v1/convite_pix?id=eq.1&select=id',{method:'PATCH',body:{chave,recebedor,ativo}});
    if(rows.length!==1)throw Error();
    pixStatus.textContent=ativo?'Chave publicada nos presentes.':'Alterações salvas. Pix desativado.';
  }catch{pixStatus.textContent='Não foi possível confirmar. Consulte a aba novamente.';}
  finally{pix.querySelector('button').disabled=false;}
};
one('#password-form').onsubmit=async e=>{
  e.preventDefault();
  const f=e.currentTarget, fields=f.elements, result=f.querySelector('[role=status]');
  const password=fields.fresh.value;
  if(password!==fields.repeat.value||password===fields.old.value||password.trim().length<14){
    result.textContent='Escolha uma senha nova com pelo menos 14 caracteres e repita a mesma senha.';return;
  }
  f.querySelector('button').disabled=true;
  try{
    const data=await passwordLogin(one('#identity').textContent,fields.old.value);
    if(!accessToken)return;
    startSession(data);
    await call('/auth/v1/user',{method:'PUT',body:{password,current_password:fields.old.value}});
    signOut('Senha alterada. Entre com a nova senha.');
  }catch{result.textContent='Não foi possível alterar a senha. Confira a senha atual e tente novamente.';}
  finally{f.reset();f.querySelector('button').disabled=false;}
};
