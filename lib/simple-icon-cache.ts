import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { normalizeSimpleIconSvg } from './simple-icons';

const CACHE_FILE = 'glimbo-simple-icons.json';
const WEB_KEY = 'glimbo-simple-icons';
const MAX_CONCURRENT = 4;

const memory = new Map<string, string>();
const failed = new Set<string>();
const inFlight = new Map<string, Promise<string | null>>();
const queue: (() => void)[] = [];
let active = 0;
let loadPromise: Promise<void> | null = null;
let saveTimer: number | null = null;

function cacheKey(slug: string, color: string): string {
  return `${slug}:${color}`;
}

async function loadCache(): Promise<void> {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        let raw: string | null = null;
        if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
          raw = localStorage.getItem(WEB_KEY);
        } else {
          const file = new File(Paths.document, CACHE_FILE);
          if (file.exists) raw = await file.text();
        }
        if (!raw) return;
        const data: unknown = JSON.parse(raw);
        if (data && typeof data === 'object') {
          for (const [key, value] of Object.entries(data)) {
            if (typeof value === 'string') memory.set(key, value);
          }
        }
      } catch {
        // Cache is best effort.
      }
    })();
  }
  await loadPromise;
}

async function saveCache(): Promise<void> {
  try {
    const data = JSON.stringify(Object.fromEntries(memory));
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(WEB_KEY, data);
      return;
    }
    const file = new File(Paths.document, CACHE_FILE);
    if (!file.exists) file.create({ intermediates: true, overwrite: true });
    await file.write(data);
  } catch {
    // Cache is best effort.
  }
}

function scheduleSave(): void {
  if (Platform.OS === 'web') {
    void saveCache();
    return;
  }
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void saveCache();
  }, 500);
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const { promise, resolve, reject } = Promise.withResolvers<T>();
  queue.push(() => {
    active += 1;
    task()
      .then(resolve, reject)
      .finally(() => {
        active -= 1;
        next();
      });
  });
  next();
  return promise;
}

function next(): void {
  while (active < MAX_CONCURRENT && queue.length > 0) {
    queue.shift()?.();
  }
}

async function fetchSimpleIcon(slug: string, color: string): Promise<string | null> {
  const key = cacheKey(slug, color);
  if (memory.has(key)) return memory.get(key) ?? null;
  if (failed.has(key)) return null;
  await loadCache();
  if (memory.has(key)) return memory.get(key) ?? null;
  if (failed.has(key)) return null;
  const pending = inFlight.get(key);
  if (pending) return pending;

  const request = enqueue(async () => {
    try {
      const response = await fetch(`https://cdn.simpleicons.org/${slug}/${color}`, {
        headers: { Accept: 'image/svg+xml' },
      });
      if (!response.ok) throw new Error('Icon unavailable');
      const raw = await response.text();
      if (!raw.includes('<svg')) throw new Error('Invalid icon');
      const xml = normalizeSimpleIconSvg(raw, color);
      memory.set(key, xml);
      scheduleSave();
      return xml;
    } catch {
      failed.add(key);
      return null;
    }
  }).finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, request);
  return request;
}

export function useSimpleIcon(slug: string | null, color: string): string | null {
  const key = slug ? cacheKey(slug, color) : null;
  const [xml, setXml] = useState<string | null>(() =>
    key ? (memory.get(key) ?? null) : null,
  );

  useEffect(() => {
    if (!slug || !key) {
      setXml(null);
      return undefined;
    }
    const cached = memory.get(key);
    if (cached) {
      setXml(cached);
      return undefined;
    }
    let activeRequest = true;
    setXml(null);
    void fetchSimpleIcon(slug, color).then((value) => {
      if (activeRequest) setXml(value);
    });
    return () => {
      activeRequest = false;
    };
  }, [slug, color, key]);

  return xml;
}
