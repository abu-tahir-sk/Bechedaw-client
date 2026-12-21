import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";

/**
 * BetterAuth handler with an extra server-side validation layer:
 *  - password policy (min 6 chars, one uppercase + one lowercase letter)
 *  - required name / valid email
 *  - role sanitisation: visitors may register as buyer or seller, never admin.
 */

const err = (message: string, code = "VALIDATION_ERROR") =>
  NextResponse.json({ code, message, status: 400 }, { status: 400 });

async function guard(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isSignUp = req.method === "POST" && path.endsWith("/sign-up/email");

  if (isSignUp) {
    let body: Record<string, any> | null = null;
    try {
      body = await req.clone().json();
    } catch {
      return err("Invalid sign-up payload");
    }
    if (!body) return err("Invalid sign-up payload");

    const errors: string[] = [];
    if (!body.name || String(body.name).trim().length < 2) {
      errors.push("Please enter your full name.");
    }
    if (!body.email || !/^\S+@\S+\.\S+$/.test(String(body.email))) {
      errors.push("Please enter a valid email address.");
    }
    const password = String(body.password ?? "");
    if (password.length < 6) {
      errors.push("Password must be at least 6 characters long.");
    } else {
      if (!/[A-Z]/.test(password)) errors.push("Password must contain an uppercase letter.");
      if (!/[a-z]/.test(password)) errors.push("Password must contain a lowercase letter.");
    }
    if (errors.length) return err(errors.join(" "));

    // Whitelist the fields a visitor is allowed to set at registration.
    const safe: Record<string, any> = {
      name: String(body.name).trim(),
      email: String(body.email).trim().toLowerCase(),
      password,
      role: body.role === "seller" ? "seller" : "user",
    };
    if (body.image) safe.image = String(body.image);
    if (body.phone) safe.phone = String(body.phone);
    if (body.address) safe.address = String(body.address);

    const headers = new Headers(req.headers);
    headers.delete("content-length");
    // Rebuild a plain Request from the URL instead of wrapping NextRequest:
    // `new Request(nextRequest, ...)` throws "Cannot read private member #state".
    try {
      return await auth.handler(
        new Request(req.nextUrl.toString(), {
          method: "POST",
          headers,
          body: JSON.stringify(safe),
        })
      );
    } catch (e) {
      console.error("BetterAuth sign-up error:", e);
      return NextResponse.json(
        { code: "AUTH_ERROR", message: (e as Error).message || "Authentication service error" },
        { status: 500 }
      );
    }
  }

  try {
    return await auth.handler(req);
  } catch (e) {
    console.error("BetterAuth handler error:", e);
    return NextResponse.json(
      { code: "AUTH_ERROR", message: (e as Error).message || "Authentication service error" },
      { status: 500 }
    );
  }
}

export const GET = guard;
export const POST = guard;
export const PATCH = guard;
export const PUT = guard;
export const DELETE = guard;
