/**
 * lib/auth-utils.ts
 *
 * Utility functions for authentication handling with Convex + Better Auth
 */

/**
 * Determines if an error is due to authentication issues
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes("unauthenticated") ||
      message.includes("unauthorized") ||
      message.includes("not authenticated")
    );
  }
  return false;
}

/**
 * Determines if an error is due to authorization (permissions) issues
 */
export function isAuthorizationError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return message.includes("forbidden") || message.includes("access required");
  }
  return false;
}

/**
 * Extracts a user-friendly error message from an error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unexpected error occurred. Please try again.";
}
