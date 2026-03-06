/**
 * IndexedDB - Persistencia local para fotos, videos y capturas
 * Sistema LiDAR Inteligente
 */

const DB_NAME = "lidar-capture-db";
const DB_VERSION = 1;
const STORE_PHOTOS = "photos";
const STORE_VIDEOS = "videos";
const STORE_MODELS = "models";

export interface MediaItem {
  id: string;
  name: string;
  blob: Blob;
  thumbnail?: string;
  format: string;
  size: number;
  createdAt: number;
  metadata?: Record<string, unknown>;
}

export interface PhotoItem extends MediaItem {
  format: "jpg" | "jpeg" | "png";
}

export interface VideoItem extends MediaItem {
  format: "webm" | "mp4";
  duration?: number;
}

export interface ModelItem extends MediaItem {
  format: "glb" | "gltf" | "ply";
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_VIDEOS)) {
        db.createObjectStore(STORE_VIDEOS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_MODELS)) {
        db.createObjectStore(STORE_MODELS, { keyPath: "id" });
      }
    };
  });
}

export const db = {
  async savePhoto(item: Omit<PhotoItem, "id" | "createdAt">): Promise<string> {
    const id = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const entry: PhotoItem = {
      ...item,
      id,
      createdAt: Date.now(),
    };
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_PHOTOS, "readwrite");
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.put(entry);
      req.onsuccess = () => {
        database.close();
        resolve(id);
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async saveVideo(item: Omit<VideoItem, "id" | "createdAt">): Promise<string> {
    const id = `video-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const entry: VideoItem = {
      ...item,
      id,
      createdAt: Date.now(),
    };
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_VIDEOS, "readwrite");
      const store = tx.objectStore(STORE_VIDEOS);
      const req = store.put(entry);
      req.onsuccess = () => {
        database.close();
        resolve(id);
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async getPhotos(): Promise<PhotoItem[]> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_PHOTOS, "readonly");
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.getAll();
      req.onsuccess = () => {
        database.close();
        resolve((req.result as PhotoItem[]).sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async getVideos(): Promise<VideoItem[]> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_VIDEOS, "readonly");
      const store = tx.objectStore(STORE_VIDEOS);
      const req = store.getAll();
      req.onsuccess = () => {
        database.close();
        resolve((req.result as VideoItem[]).sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async getPhoto(id: string): Promise<PhotoItem | undefined> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_PHOTOS, "readonly");
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.get(id);
      req.onsuccess = () => {
        database.close();
        resolve(req.result);
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async getVideo(id: string): Promise<VideoItem | undefined> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_VIDEOS, "readonly");
      const store = tx.objectStore(STORE_VIDEOS);
      const req = store.get(id);
      req.onsuccess = () => {
        database.close();
        resolve(req.result);
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async deletePhoto(id: string): Promise<void> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_PHOTOS, "readwrite");
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.delete(id);
      req.onsuccess = () => {
        database.close();
        resolve();
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async saveModel(item: Omit<ModelItem, "id" | "createdAt">): Promise<string> {
    const id = `model-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const entry: ModelItem = {
      ...item,
      id,
      createdAt: Date.now(),
    };
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_MODELS, "readwrite");
      const store = tx.objectStore(STORE_MODELS);
      const req = store.put(entry);
      req.onsuccess = () => {
        database.close();
        resolve(id);
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async getModels(): Promise<ModelItem[]> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_MODELS, "readonly");
      const store = tx.objectStore(STORE_MODELS);
      const req = store.getAll();
      req.onsuccess = () => {
        database.close();
        resolve((req.result as ModelItem[]).sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async getModel(id: string): Promise<ModelItem | undefined> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_MODELS, "readonly");
      const store = tx.objectStore(STORE_MODELS);
      const req = store.get(id);
      req.onsuccess = () => {
        database.close();
        resolve(req.result);
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async deleteModel(id: string): Promise<void> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_MODELS, "readwrite");
      const store = tx.objectStore(STORE_MODELS);
      const req = store.delete(id);
      req.onsuccess = () => {
        database.close();
        resolve();
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },

  async deleteVideo(id: string): Promise<void> {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE_VIDEOS, "readwrite");
      const store = tx.objectStore(STORE_VIDEOS);
      const req = store.delete(id);
      req.onsuccess = () => {
        database.close();
        resolve();
      };
      req.onerror = () => {
        database.close();
        reject(req.error);
      };
    });
  },
};
