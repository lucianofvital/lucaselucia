import { moments } from './config.js';
import { demo, node, button, loadError } from './demo.js';
const one = selector => document.querySelector(selector);
const form = one('#photo-form');
const momentSelect = form.elements.namedItem('moment');
moments.forEach(moment => momentSelect.add(new Option(moment,moment)));
const status = form.querySelector('[role=status]');
const progress = form.querySelector('progress');
const galleryStatus = one('#album-status');
const view = one('#album-view');
const filters = one('#moments');
const sample = {id:'sample',name:'Ensaio conceitual · exemplo',caption:'De mãos dadas.',moment:'Cerimônia',src:'assets/promessas.webp',state:'approved',liked:false};
let selected = 'Todas';
let sampleLiked = false;
let renderedUrls = [];
view.querySelector('button').onclick = () => view.close();
async function normalize(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8*1024*1024) throw Error('Use JPEG, PNG ou WebP com até 8 MB por foto.');
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1,1400/Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(image.width*scale)); canvas.height = Math.max(1,Math.round(image.height*scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    return await new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(Error('Falha ao preparar a foto.')),'image/webp',.83));
  } finally {image.close();}
}
form.onsubmit = async e => {
  e.preventDefault();
  const values = new FormData(form);
  const files = [...values.getAll('photos'),...values.getAll('camera')].filter(file=>file.size);
  if (!files.length || files.length>5 || !values.get('name').trim()) {
    status.textContent='Informe seu nome e escolha de uma a cinco fotos.';
    return;
  }
  const submit = form.querySelector('.button');
  submit.disabled=true; progress.hidden=false; progress.max=files.length; progress.value=0;
  const batch = [];
  try {
    status.textContent='Preparando imagens para salvar neste navegador…';
    for (const file of files) {
      const blob = await normalize(file);
      batch.push({id:crypto.randomUUID(),blob,name:values.get('name').trim(),caption:values.get('caption').trim(),moment:values.get('moment'),state:'pending',liked:false});
      progress.value=batch.length;
    }
    await demo.putMany('photos', batch);
    form.reset();
    status.textContent = batch.length + (batch.length===1 ? ' foto salva' : ' fotos salvas') + ' para moderação neste navegador.';
  } catch(error) {
    status.textContent = (error.name==='QuotaExceededError' ? 'O navegador atingiu o limite de espaço.' : error.message || 'A imagem não pôde ser processada.');
  } finally {submit.disabled=false;progress.hidden=true;}
};
async function render() {
  try {
    const photos = [sample,...await demo.list('photos')].filter(photo => photo.state==='approved' && (selected==='Todas'||selected===photo.moment));
    for (const old of renderedUrls) URL.revokeObjectURL(old);
    renderedUrls=[];
    for (const filter of filters.children) filter.setAttribute('aria-pressed',String(filter.textContent===selected));
    const cards = photos.map(photo => {
      const src = photo.src || URL.createObjectURL(photo.blob);
      if (!photo.src) renderedUrls.push(src);
      const article = node('article',null,'gift album-card');
      const img = node('img'); img.src=src; img.loading='lazy'; img.alt=photo.caption||'Fotografia enviada ao álbum';
      const enlarge = button('',() => {
        view.querySelector('img').src=src; view.querySelector('img').alt=img.alt;
        view.querySelector('figcaption').textContent=photo.caption || photo.moment; view.showModal();
      },'image-button');
      enlarge.setAttribute('aria-label','Ampliar ' + img.alt); enlarge.append(img);
      const like = button((photo.src ? sampleLiked : photo.liked) ? '♥ Curtido' : '♡ Curtir',async() => {
        try {
          if (photo.src) sampleLiked=!sampleLiked;
          else await demo.put('photos',{...photo,liked:!photo.liked});
          await render();
        } catch {loadError(galleryStatus);}
      });
      article.append(enlarge,node('p',photo.moment,'eyebrow'),node('h3',photo.caption||'Um instante da festa'),node('p',photo.name),like);
      if (photo.src) article.append(button('Compartilhar álbum',async() => {
        try {await navigator.clipboard.writeText(new URL('album.html',location.href).href);galleryStatus.textContent='Link do álbum copiado.';}
        catch {galleryStatus.textContent=new URL('album.html',location.href).href;}
      }));
      else article.append(button('Solicitar remoção',async() => {
        try {await demo.put('photos',{...photo,removal:true});galleryStatus.textContent='Solicitação registrada no painel deste navegador.';}
        catch {loadError(galleryStatus);}
      }));
      return article;
    });
    one('#collective-grid').replaceChildren(...cards);
    galleryStatus.textContent = cards.length ? '' : 'Ainda não há fotos aprovadas neste momento.';
  } catch {loadError(galleryStatus);}
}
filters.append(...['Todas',...moments].map(moment=>button(moment,()=>{selected=moment;render();})));
render();

document.addEventListener('invitation:view',e=>{if(e.detail==='coletivo')render();});
window.addEventListener('focus',()=>{if(location.hash==='#coletivo')render();});
