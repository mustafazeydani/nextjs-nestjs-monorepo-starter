import type { CacheKey } from "@/constants/cache.constants";

export type CacheParam = { key: keyof typeof CacheKey; args?: string[] };
