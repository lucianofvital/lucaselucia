import {remote} from './community.js?v=5';
import {gifts} from './config.js?v=5';
import {node,button} from './demo.js';
const q = selector=>document.querySelector(selector);
const list=q('#gifts'), filters=q('#gift-filters'), dialog=q('#gift-dialog');
const key='ll:saved-gifts';
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const price=v=>v==null?'Valor livre':money.format(v);
const favs = new Set();
try{for(const item of JSON.parse(localStorage.getItem(key)||'[]'))favs.add(item);}catch{}
// Pequenas ilustrações de cada presente em traço de papelaria.
const paths=[
 'M10 27h41v8a20 20 0 0 1-41 0zM51 30h5c10 0 4 13-7 12M7 56h50M21 20C28 13 15 11 22 4m10 16c7-7-6-9 1-16m10 16c7-7-6-9 1-16',
 'M18 39h28l-4 20H22ZM32 39Q33 24 23 16M32 35Q32 22 45 14M30 30C12 33 8 19 8 8c15 0 24 9 22 22ZM34 25C34 8 45 4 56 4c0 13-5 24-22 21Z',
 'M21 13v41M14 12v11a7 7 0 0 0 14 0V12M43 54V12Q32 24 35 39h8M8 30a24 24 0 1 0 48 0A24 24 0 0 0 8 30Z',
 'M5 42h54M8 49q6 5 12 0t12 0t12 0t12 0M18 57q6 4 12 0t12 0M16 42a16 16 0 1 1 32 0M32 6v13M7 16l10 10m40-10L47 26M10 34l-6-2m50 2 6-2',
 'M6 32 32 8l26 24M12 27v29h40V27M32 46 23 37c-5-6 4-13 9-5 5-8 14-1 9 5Z',
 'M14 18h36a6 6 0 0 1 6 6v23a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6ZM23 18v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5M19 19v33m26-33v33M16 53v5m32-5v5'
];
const art=i=>'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+paths[i%paths.length]+'"/></svg>';
let category='Todos', onlySaved=false, picked;
const categories=['Todos',...new Set(gifts.map(g=>g[1]))];
function toggle(i){
  if(favs.has(i))favs.delete(i);else favs.add(i);
  try{localStorage.setItem(key,JSON.stringify([...favs]));}catch{}
  draw();
}
function detail(i){
  picked=i;
  const [title,,value,description]=gifts[i];
  q('#gift-art').innerHTML=art(i);
  q('#gift-title').textContent=title;
  q('#gift-description').textContent=description;
  q('#gift-value').textContent=price(value);
  q('#save-gift').textContent=favs.has(i)?'Remover dos salvos':'Salvar nos favoritos';
  dialog.showModal();
  showPix();
}
q('#save-gift').onclick=()=>{toggle(picked);dialog.close();(list.querySelector('[data-item="'+picked+'"]')||q('#saved')).focus({preventScroll:true});};
q('#saved').onclick=()=>{onlySaved=!onlySaved;category='Todos';draw();};
function draw(){
  q('#saved').setAttribute('aria-pressed',String(onlySaved));
  q('#saved span').textContent='Salvos'+(favs.size?' · '+favs.size:'');
  for(const item of filters.children)item.setAttribute('aria-pressed',String(category===item.textContent));
  const rows=[];
  gifts.forEach(([title,type,value],i)=>{
    if((onlySaved&&!favs.has(i))||(category!=='Todos'&&category!==type))return;
    const row=node('article',null,'present');
    const open=button('',()=>detail(i),'open-gift');
    open.dataset.item=String(i);
    const tile=node('span',null,'gift-art');
    tile.innerHTML=art(i);
    const info=node('span');
    info.append(node('small',type),node('strong',title),node('b',price(value)));
    open.append(tile,info);
    const heart=button('',()=>{
      toggle(i);
      (q('#gifts [data-fav="'+i+'"]')||q('#saved')).focus({preventScroll:true});
    },'heart');
    heart.dataset.fav=String(i);
    heart.setAttribute('aria-label','Favorito · '+title);
    heart.setAttribute('aria-pressed',String(favs.has(i)));
    heart.innerHTML='<svg class="icon" aria-hidden="true"><use href="#i-heart"/></svg>';
    row.append(open,heart);
    rows.push(row);
  });
  list.replaceChildren(...rows);
  if(!rows.length)list.append(node('p','Nenhum presente salvo aqui. Toque no coração de um presente para guardar a ideia.','hint'),button('Ver todos',()=>{onlySaved=false;category='Todos';draw();},'text-button'));
}
filters.append(...categories.map(type=>button(type,()=>{category=type;draw();})));
draw();

// Uma consulta nova por abertura. A chave não faz parte do pacote offline.
let lookup;
const pixBox=q('#pix-details'),info=q('#pix-info'),field=q('#pix-key');
function resetPix(){
  lookup?.abort();
  pixBox.hidden=true;
  field.value='';
  q('#pix-owner').textContent='';
  info.textContent='';
}
dialog.addEventListener('close',resetPix);
async function showPix(){
  resetPix();
  const request=new AbortController();
  lookup=request;
  const timer=setTimeout(()=>request.abort(),8500);
  info.textContent='Consultando formas de presentear…';
  try{
    const result=await fetch(remote.url+'/rest/v1/convite_pix?select=chave,recebedor&ativo=is.true&limit=1',{
      headers:{apikey:remote.publishableKey},cache:'no-store',credentials:'omit',signal:request.signal
    });
    if(!result.ok)throw Error();
    const [pix]=await result.json();
    if(!dialog.open||request!==lookup)return;
    if(!pix?.chave || !pix.recebedor){info.textContent='Os noivos ainda não disponibilizaram uma chave Pix.';return;}
    q('#pix-owner').textContent=pix.recebedor;
    field.value=pix.chave;
    info.textContent='';
    pixBox.hidden=false;
  }catch{
    if(dialog.open && request===lookup)info.textContent='Pix indisponível agora. Confira a conexão e abra o presente novamente.';
  }finally{clearTimeout(timer);}
}
q('#copy-pix').onclick=async()=>{
  if(!field.value)return;
  try{
    await navigator.clipboard.writeText(field.value);
    info.textContent='Chave copiada. O pagamento é feito no app do seu banco.';
  }catch{
    field.focus();field.select();field.setSelectionRange(0,field.value.length);
    info.textContent='Selecione e copie a chave acima.';
  }
};
document.addEventListener('visibilitychange',()=>{
  if(dialog.open && !document.hidden)showPix();
});
