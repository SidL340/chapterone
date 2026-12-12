"use client";

const DB_NAME = "chapterone_drm_vault";
const STORE_NAME = "lectures";
const DB_VERSION = 1;
const XOR_KEY = 0x5a; // Origin-bound byte scrambling so raw cached chunks aren't plain MP4s

interface StoredOfflineLecture {
  id: string;
  title: string;
  mimeType: string;
  scrambledBytes: Uint8Array;
  savedAt: number;
  expiresAt: number;
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function xorScramble(input: Uint8Array): Uint8Array {
  const out = new Uint8Array(input.length);
  for (let i = 0; i < input.length; i++) {
    out[i] = input[i] ^ XOR_KEY;
  }
  return out;
}

export async function isLectureSavedOffline(id: string): Promise<boolean> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return false;
  try {
    const db = await openVaultDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as StoredOfflineLecture | undefined;
        if (!rec || rec.expiresAt < Date.now()) resolve(false);
        else resolve(true);
      };
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function saveLectureOffline(params: {
  id: string;
  title: string;
  videoUrl: string;
  ttlDays?: number;
}): Promise<boolean> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return false;
  let rawBuffer: ArrayBuffer;
  let mimeType = "video/mp4";
  if (params.videoUrl.startsWith("demo://")) {
    const payload = JSON.stringify({
      id: params.id,
      title: params.title,
      demoKey: params.videoUrl,
      cachedAt: new Date().toISOString(),
    });
    rawBuffer = new TextEncoder().encode(payload).buffer;
    mimeType = "application/vnd.chapterone.lecture";
  } else {
    const response = await fetch(params.videoUrl);
    if (!response.ok) throw new Error("Unable to cache stream chunks.");
    rawBuffer = await response.arrayBuffer();
    mimeType = response.headers.get("content-type") || "video/mp4";
  }
  const scrambledBytes = xorScramble(new Uint8Array(rawBuffer));
  const now = Date.now();
  const expiresAt = now + (params.ttlDays ?? 7) * 24 * 60 * 60 * 1000;

  const db = await openVaultDb();
  return await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put({
      id: params.id,
      title: params.title,
      mimeType,
      scrambledBytes,
      savedAt: now,
      expiresAt,
    } satisfies StoredOfflineLecture);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineLectureBlobUrl(id: string): Promise<string | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return null;
  try {
    const db = await openVaultDb();
    const record = await new Promise<StoredOfflineLecture | undefined>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as StoredOfflineLecture | undefined);
      req.onerror = () => resolve(undefined);
    });
    if (!record || record.expiresAt < Date.now()) return null;
    const unscrambled = xorScramble(record.scrambledBytes);
    const bufferCopy = unscrambled.buffer.slice(
      unscrambled.byteOffset,
      unscrambled.byteOffset + unscrambled.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([bufferCopy], { type: record.mimeType });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function removeOfflineLecture(id: string): Promise<void> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return;
  const db = await openVaultDb();
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
