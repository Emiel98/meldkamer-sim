/** Eigen geluiden van de speler, alleen op dit toestel. */
export type Geluidsoort = 'bel' | 'porto' | 'alarm';
export const GELUIDSOORT: Record<Geluidsoort, string> = { bel: 'Telefoon', porto: 'Portofoon', alarm: 'Alarmeren' };
const open = (): Promise<IDBDatabase> =>
  new Promise((goed, fout) => {
    const r = indexedDB.open('meldkamer', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('geluid');
    r.onsuccess = () => goed(r.result);
    r.onerror = () => fout(r.error);
  });
async function met<T>(soort: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  try {
    const db = await open();
    return await new Promise<T>((goed, fout) => {
      const r = f(db.transaction('geluid', soort).objectStore('geluid'));
      r.onsuccess = () => goed(r.result);
      r.onerror = () => fout(r.error);
    });
  } catch {
    return undefined;
  }
}
export const haalGeluid = (k: Geluidsoort): Promise<ArrayBuffer | undefined> =>
  met('readonly', (s) => s.get(k) as IDBRequest<ArrayBuffer>);
export const zetGeluid = (k: Geluidsoort, b: ArrayBuffer | null): Promise<unknown> =>
  met('readwrite', (s) => (b ? s.put(b, k) : s.delete(k)) as IDBRequest);
