const db = new Promise((resolve, reject) => {
  const request = indexedDB.open('lucas-lucia-demo', 1);
  request.onupgradeneeded = () => {
    for (const name of ['rsvp', 'notes', 'photos']) request.result.createObjectStore(name,{keyPath:'id'});
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
async function run(name, method, value) {
  const connection = await db;
  return new Promise((resolve,reject) => {
    const tx = connection.transaction(name, method === 'getAll' ? 'readonly' : 'readwrite');
    const request = tx.objectStore(name)[method](...(value === undefined ? [] : [value]));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = tx.onabort = () => reject(tx.error ?? new Error('Falha no armazenamento local.'));
  });
}
export const demo = {
  list: name => run(name,'getAll'),
  put: (name,value) => run(name,'put',value),
  remove: (name,id) => run(name,'delete',id),
  async putMany(name, records) {
    const connection = await db;
    return new Promise((resolve, reject) => {
      const tx = connection.transaction(name, 'readwrite');
      const store = tx.objectStore(name);
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error ?? new Error('Falha ao salvar o lote.'));
      for (const record of records) store.put(record);
    });
  }
};
export function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}
export function button(text, onClick, className ='text-button') {
  const control = node('button',text,className);
  control.type = 'button';
  control.onclick = onClick;
  return control;
}
export function loadError(status) { status.textContent = 'Não foi possível acessar os dados locais. Confira as permissões ou o espaço disponível no navegador.'; }
