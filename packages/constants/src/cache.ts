const minutes = (value: number) => value * 60;
const toMilliseconds = (valueInSeconds: number) => valueInSeconds * 1000;

const NEXT_DEFAULT_CACHE_EXPIRE_SECONDS = minutes(30);
const REDIS_PUBLIC_SHELL_TTL_SECONDS = minutes(45);

export const NEXT_CACHE_LIFE = {
  default: {
    stale: minutes(5),
    revalidate: minutes(5),
    expire: NEXT_DEFAULT_CACHE_EXPIRE_SECONDS,
  },
} as const;

/**
 * Redis public caches are intentionally longer-lived than the default Next.js
 * cache so the web layer can rehydrate from backend cache after its own cache
 * expires. Public mutations still invalidate these keys explicitly.
 */
export const CACHE_TTL_MS = {
  PUBLIC_SHELL: toMilliseconds(REDIS_PUBLIC_SHELL_TTL_SECONDS),
  AUTH_MAIL_RATE_LIMIT: toMilliseconds(30),
} as const;
