// Guardado local en el navegador (IndexedDB): borradores e imágenes
(function () {
  const DB = 'generador-comite', VER = 1;
  let dbp;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB, VER);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('images'); d.createObjectStore('drafts'); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode); const st = t.objectStore(store); let out;
      Promise.resolve(fn(st)).then((v) => { out = v; });
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  }
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  window.Store = {
    putImage: (id, blob) => tx('images', 'readwrite', (s) => { s.put(blob, id); }),
    getImage: async (id) => { const d = await db(); return req(d.transaction('images').objectStore('images').get(id)); },
    delImage: (id) => tx('images', 'readwrite', (s) => { s.delete(id); }),
    putDraft: (id, data) => tx('drafts', 'readwrite', (s) => { s.put(data, id); }),
    getDraft: async (id) => { const d = await db(); return req(d.transaction('drafts').objectStore('drafts').get(id)); },
    delDraft: (id) => tx('drafts', 'readwrite', (s) => { s.delete(id); }),
    listDrafts: async () => {
      const d = await db(); const st = d.transaction('drafts').objectStore('drafts');
      const [keys, vals] = await Promise.all([req(st.getAllKeys()), req(st.getAll())]);
      return keys.map((k, i) => ({ id: k, name: vals[i]?.name || 'Sin nombre', updated: vals[i]?.updated || 0 }))
        .sort((a, b) => b.updated - a.updated);
    },
  };
})();
