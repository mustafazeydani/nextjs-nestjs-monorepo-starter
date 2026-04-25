export { CACHE_TTL_MS } from "@repo/constants";

export enum CacheKey {
  AccessToken = "auth:token:%s:access", // %s: hash
  ResetPasswordMailLastSentAt = "auth:reset-password-mail:%s:last-sent-at", // %s: userId
}
