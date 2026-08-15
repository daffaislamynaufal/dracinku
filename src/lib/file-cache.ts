import crypto from 'crypto';

interface CacheData<T> {
  data: T;
  expiry: number;
}

const memoryCache = new Map<string, CacheData<any>>();

export async function getFileCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = 3 * 60 * 1000
): Promise<T> {
  const isServer = typeof window === 'undefined';

  if (isServer) {
    try {
      const fs = await import('fs');
      const path = await import('path');
      const CACHE_DIR = path.join(process.cwd(), '.cache');

      if (!fs.existsSync(CACHE_DIR)) {
        try {
          fs.mkdirSync(CACHE_DIR, { recursive: true });
        } catch {}
      }

      const hashKey = crypto.createHash('md5').update(key).digest('hex');
      const filePath = path.join(CACHE_DIR, `${hashKey}.json`);

      if (fs.existsSync(filePath)) {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const cached: CacheData<T> = JSON.parse(fileContent);
        if (Date.now() < cached.expiry) {
          return cached.data;
        }
      }

      const freshData = await fetcher();
      const cachePayload: CacheData<T> = {
        data: freshData,
        expiry: Date.now() + ttlMs,
      };
      fs.writeFileSync(filePath, JSON.stringify(cachePayload), 'utf-8');
      return freshData;
    } catch (err) {
      console.warn(`File cache fallback for key ${key}:`, err);
    }
  }

  // Memory cache fallback for client / non-fs environments
  const memCached = memoryCache.get(key);
  if (memCached && Date.now() < memCached.expiry) {
    return memCached.data;
  }

  const data = await fetcher();
  memoryCache.set(key, { data, expiry: Date.now() + ttlMs });
  return data;
}
