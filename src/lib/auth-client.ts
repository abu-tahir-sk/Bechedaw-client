import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

/**
 * BetterAuth browser client.
 * The session cookie lives on this Next.js origin, while API calls to the
 * Express server use a JWT obtained through the `token()` endpoint.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || undefined,
  plugins: [jwtClient()],
});

export type { Session } from "better-auth";
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role?: "admin" | "user" | "seller";
  sellerStatus?: "pending" | "approved" | "rejected" | null;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  createdAt?: string;
};
