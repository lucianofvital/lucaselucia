import { demo, node, button, loadError } from './demo.js';
import { demoInvites } from './config.js';
const one = selector => document.querySelector(selector);
const status = one('#admin-status');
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
    if (item.private && state==='approved') continue;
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
  try {
    const [rsvp,photos,notes]=await Promise.all(['rsvp','photos','notes'].map(demo.list));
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
render();
