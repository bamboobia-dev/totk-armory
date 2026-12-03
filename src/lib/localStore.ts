/**
 * Things the player picks from their own device (map picture, shrine icon, save progress).
 * They stay in this browser only: pictures in IndexedDB, small data in localStorage.
 */
const DB = 'totk-armory-map'
const STORE = 'files'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    } catch (e) {
      reject(e)
    }
  })
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export const getBlob = (key: string) => run<Blob | undefined>('readonly', (s) => s.get(key)).catch(() => undefined)
export const putBlob = (key: string, blob: Blob) => run('readwrite', (s) => s.put(blob, key)).catch(() => undefined)
export const deleteBlob = (key: string) => run('readwrite', (s) => s.delete(key)).catch(() => undefined)

export function readJson<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or unavailable */
  }
}
