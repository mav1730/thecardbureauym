const DB_NAME = "tcb-photos";
const STORE = "photos";

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("could not open photo store"));
  });
}

function done(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("photo store failed"));
    tx.onabort = () => reject(tx.error ?? new Error("photo store aborted"));
  });
}

export async function idbPut(key: string, blob: Blob) {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, key);
    await done(tx);
  } finally {
    db.close();
  }
}

export async function idbGet(key: string) {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(key);
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error("could not read photo"));
    });
    await done(tx);
    return blob;
  } finally {
    db.close();
  }
}

export async function idbDel(key: string) {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(key);
    await done(tx);
  } finally {
    db.close();
  }
}
