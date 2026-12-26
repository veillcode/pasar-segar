// File chat disimpan di IndexedDB (localStorage terlalu kecil untuk foto/video).
export const BATAS_MB = 20;

function buka() {
  return new Promise<IDBDatabase>((ok, gagal) => {
    const r = indexedDB.open("pasar-segar-chat", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("file");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => gagal(r.error);
  });
}

export async function simpanFile(id: string, file: Blob) {
  const db = await buka();
  await new Promise<void>((ok, gagal) => {
    const t = db.transaction("file", "readwrite");
    t.objectStore("file").put(file, id);
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => gagal(t.error);
  });
  db.close();
}

export async function ambilFile(id: string) {
  const db = await buka();
  const file = await new Promise<Blob | undefined>((ok, gagal) => {
    const r = db.transaction("file").objectStore("file").get(id);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => gagal(r.error);
  });
  db.close();
  return file;
}
