/** Server-side BetterAuth instance (MongoDB adapter + JWT plugin). */
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bechedaw";

/** Lazily created shared MongoClient (server only). */
const globalForMongo = globalThis as unknown as { _mongo?: MongoClient };

export function getMongoClient(): MongoClient {
  if (!globalForMongo._mongo) {
    globalForMongo._mongo = new MongoClient(MONGODB_URI, { maxPoolSize: 10 });
  }
  return globalForMongo._mongo;
}

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

/** In local development the app is often opened as 127.0.0.1, a LAN IP or a tunnel IP. */
const isLocalApp = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(APP_URL);

function isLocalOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname;
    // localhost, *.local, or a bare machine hostname (no dots)
    if (host === "localhost" || host.endsWith(".local") || !host.includes(".")) return true;
    // Any IPv4 literal: loopback, LAN (10/8, 172.16/12, 192.168/16),
    // link-local (169.254/16) and Tailscale/CGNAT (100.64/10).
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  } catch {
    return false;
  }
}

export const auth = betterAuth({
  baseURL: APP_URL,
  secret: process.env.BETTER_AUTH_SECRET ?? "bechedaw-local-dev-secret-9f2a7c1e4b8d",
  database: mongodbAdapter(getMongoClient().db()),
  trustedOrigins: (request) => {
    const origins = [APP_URL, API_URL];
    const origin = request?.headers.get("origin");
    if (isLocalApp && origin && isLocalOrigin(origin)) origins.push(origin);
    return origins;
  },
  user: {
    // Keeps the collection name aligned with the Bechedaw data design (`users`).
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        // Accepted at sign-up ("I want to sell") but strictly sanitized in
        // app/api/auth/[...all]/route.ts - an admin role can never be self-assigned.
        input: true,
      },
      sellerStatus: {
        type: "string",
        required: false,
        input: false, // always set to "pending" by the database hook
      },
      phone: { type: "string", required: false, defaultValue: "", input: true },
      address: { type: "string", required: false, defaultValue: "", input: true },
      businessName: { type: "string", required: false, defaultValue: "", input: false },
      businessDescription: { type: "string", required: false, defaultValue: "", input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Every account that is not explicitly an admin starts as a buyer;
          // seller accounts always start with a pending seller status.
          const payload = user as unknown as { role?: string; sellerStatus?: string };
          if (payload.role === "seller") {
            payload.sellerStatus = "pending";
          } else {
            payload.role = "user";
          }
          return { data: user };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as any).role ?? "user",
          sellerStatus: (user as any).sellerStatus ?? null,
          image: (user as any).image ?? "",
          isBanned: (user as any).isBanned ?? false,
        }),
        expirationTime: "7d",
        issuer: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        audience: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      },
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;
