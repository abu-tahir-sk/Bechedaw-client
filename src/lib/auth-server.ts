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

export const auth = betterAuth({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET ?? "bechedaw-local-dev-secret-9f2a7c1e4b8d",
  database: mongodbAdapter(getMongoClient().db()),
  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  ],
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
