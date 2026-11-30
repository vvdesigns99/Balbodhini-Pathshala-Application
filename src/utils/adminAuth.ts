// In-memory Admin Bearer token holder (never stored in localStorage or sessionStorage)
let adminBearerToken: string | null = null;

export function getAdminToken(): string | null {
  return adminBearerToken;
}

export function setAdminToken(token: string | null): void {
  adminBearerToken = token;
}

export function getAdminAuthHeaders(): Record<string, string> {
  if (!adminBearerToken) return {};
  return {
    Authorization: `Bearer ${adminBearerToken}`,
  };
}
