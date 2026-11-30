/**
 * Each credential's model list for the dashboard, from
 * GET /credentials/models?name=<auth file>.
 *
 * One module-level cache serves every provider card, so a list is fetched once
 * per credential and refetched only after MODELS_STALE_MS or a reconnect.
 * Components subscribe through useSyncExternalStore, so a fetch that finishes
 * after its card re-rendered still shows up.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { apiClient, authFilesApi } from '@/services/api';

export interface CredentialModel {
  id: string;
  displayName: string | null;
}

/** undefined: not fetched yet; null: the fetch failed. */
export type CredentialModels = CredentialModel[] | null | undefined;

const MODELS_STALE_MS = 10 * 60 * 1000;
const CONCURRENCY = 3;

interface Entry {
  at: number;
  models: CredentialModel[] | null;
}

const cache = new Map<string, Entry>();
const inflight = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
let cacheRevision = -1;

const notify = () => {
  version += 1;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getVersion = () => version;

async function fetchOne(name: string, revision: number) {
  inflight.add(name);
  let models: CredentialModel[] | null;
  try {
    const raw = await authFilesApi.getModelsForAuthFile(name);
    models = raw
      .filter((model) => typeof model?.id === 'string' && model.id.trim())
      .map((model) => ({
        id: model.id.trim(),
        displayName:
          model.display_name && model.display_name.trim() !== model.id.trim()
            ? model.display_name.trim()
            : null,
      }));
  } catch {
    models = null;
  } finally {
    inflight.delete(name);
  }
  // A reconnect while this was in flight cleared the cache; drop the answer.
  if (revision !== cacheRevision) return;
  cache.set(name, { at: Date.now(), models });
  notify();
}

async function load(names: string[]) {
  const revision = apiClient.getConnectionRevision();
  if (revision !== cacheRevision) {
    cache.clear();
    cacheRevision = revision;
    notify();
  }
  const now = Date.now();
  const todo = names.filter((name) => {
    if (inflight.has(name)) return false;
    const entry = cache.get(name);
    return !entry || now - entry.at > MODELS_STALE_MS;
  });
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const name = todo[next++];
      await fetchOne(name, revision);
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker));
}

/** Loads the lists for `names` while enabled; read them with the returned getter. */
export function useCredentialModels(names: readonly string[], enabled: boolean) {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  const key = names.join('\n');

  useEffect(() => {
    if (!enabled || !key) return;
    void load(key.split('\n'));
  }, [enabled, key]);

  return (name: string): CredentialModels => {
    if (cacheRevision !== apiClient.getConnectionRevision()) return undefined;
    const entry = cache.get(name);
    return entry ? entry.models : undefined;
  };
}
