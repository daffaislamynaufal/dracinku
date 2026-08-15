import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const CACHE_DIR = path.join(process.cwd(), '.cache');

if (!fs.existsSync(CACHE_DIR)) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  } catch (err) {
    console.error('Failed to create cache directory:', err);
  }
}

interface CacheData<T> {
  data: T;
  expiry: number;
}

export async function getFileCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = 3 * 60 * 1000
): Promise<T> {
  const hashKey = crypto.createHash('md5').update(key).digest('hex');
  const filePath = path.join(CACHE_DIR, `${hashKey}.json`);

  try {
    if (fs.existsSync(filePath)) {
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const cached: CacheData<T> = JSON.parse(fileContent);
      if (Date.now() < cached.expiry) {
        return cached.data;
      }
    }
  } catch (err) {
    console.warn(`Cache read error for key ${key}:`, err);
  }

  const freshData = await fetcher();

  try {
    const cachePayload: CacheData<T> = {
      data: freshData,
      expiry: Date.now() + ttlMs,
    };
    fs.writeFileSync(filePath, JSON.stringify(cachePayload), 'utf-8');
  } catch (err) {
    console.warn(`Cache write error for key ${key}:`, err);
  }

  return freshData;
}
