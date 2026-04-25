import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

/**
 * Marks a route as public, allowing unauthenticated access.
 * When applied to a controller method, the AuthGuard will skip authentication checks.
 */
export const Public = () => AllowAnonymous();
