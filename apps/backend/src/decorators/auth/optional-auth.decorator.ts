import { OptionalAuth as BetterAuthOptionalAuth } from "@thallesp/nestjs-better-auth";

/**
 * Marks a route as having optional authentication.
 * When applied to a controller method, the AuthGuard will allow the request to proceed
 * even if no session is present.
 */
export const OptionalAuth = () => BetterAuthOptionalAuth();
