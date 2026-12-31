// Draft photos are kept in IndexedDB: localStorage (used by redux-persist) is limited to about 5MB.
const DB_NAME = "fashion-drafts";
const STORE_NAME = "images";
const THUMBNAIL_SIZE = 160;

const openDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const run = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> => {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode);
      const request = action(transaction.objectStore(STORE_NAME));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
};

export const saveDraftImages = (draftId: string, images: File[]) =>
  run("readwrite", (store) => store.put(images, draftId));

export const getDraftImages = async (draftId: string): Promise<File[]> =>
  (await run<File[] | undefined>("readonly", (store) => store.get(draftId))) ?? [];

export const deleteDraftImages = (draftId: string) =>
  run("readwrite", (store) => store.delete(draftId));

/** Small square data URL of a photo, or null when the browser cannot read it */
export const createThumbnail = async (file: File): Promise<string | null> => {
  try {
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = THUMBNAIL_SIZE;
    canvas.height = THUMBNAIL_SIZE;
    const context = canvas.getContext("2d");
    if (!context) return null;

    // JPEG has no transparency, so transparent photos get a white background
    context.fillStyle = "#fff";
    context.fillRect(0, 0, THUMBNAIL_SIZE, THUMBNAIL_SIZE);
    context.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      THUMBNAIL_SIZE,
      THUMBNAIL_SIZE
    );
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.75);
  } catch {
    return null;
  }
};
