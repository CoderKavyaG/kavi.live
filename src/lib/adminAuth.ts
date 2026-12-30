import { NextResponse } from "next/server";

export const ALLOWED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "codecraftkavya@gmail.com"
).toLowerCase();

export function isLocalBypassActive(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.DISABLE_LOCAL_ADMIN_BYPASS !== "true"
  );
}

export function isOAuthConfigured(): boolean {
  return Boolean(
    (process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET) &&
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET
  );
}

export interface AdminSessionStatus {
  authenticated: boolean;
  email: string | null;
  devBypass: boolean;
  authConfigured: boolean;
}

export async function getAdminSessionStatus(): Promise<AdminSessionStatus> {
  const authConfigured = isOAuthConfigured();
  const devBypass = isLocalBypassActive();

  if (authConfigured) {
    try {
      const mod = await import("@/auth").catch(() => null);
      if (
        mod &&
        typeof (mod as { auth?: () => Promise<{ user?: { email?: string } } | null> }).auth ===
          "function"
      ) {
        const session = await (
          mod as { auth: () => Promise<{ user?: { email?: string } } | null> }
        ).auth();
        const email = session?.user?.email?.toLowerCase() || null;
        if (email && email === ALLOWED_ADMIN_EMAIL) {
          return { authenticated: true, email, devBypass: false, authConfigured };
        }
        if (email) {
          return { authenticated: false, email, devBypass: false, authConfigured };
        }
      }
    } catch {
      // Fall through
    }
  }

  if (devBypass) {
    return {
      authenticated: true,
      email: ALLOWED_ADMIN_EMAIL,
      devBypass: true,
      authConfigured,
    };
  }

  return {
    authenticated: false,
    email: null,
    devBypass: false,
    authConfigured,
  };
}

/**
 * Strict fail-closed server-side admin guard.
 * - Local dev (`NODE_ENV !== "production"` and `DISABLE_LOCAL_ADMIN_BYPASS !== "true"`): allowed.
 * - Production (`NODE_ENV === "production"`): ALWAYS fails closed (403) unless Auth.js Google OAuth
 *   env vars are configured AND a verified session email matches ALLOWED_ADMIN_EMAIL.
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (isLocalBypassActive()) {
    return null;
  }

  if (!isOAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin API is fail-closed in production. Configure AUTH_SECRET, GOOGLE_CLIENT_ID, and GOOGLE_CLIENT_SECRET for Google Sign-In.",
      },
      { status: 403 }
    );
  }

  try {
    const mod = await import("@/auth").catch(() => null);
    if (
      !mod ||
      typeof (mod as { auth?: () => Promise<{ user?: { email?: string } } | null> }).auth !==
        "function"
    ) {
      return NextResponse.json({ error: "Auth handler not configured." }, { status: 403 });
    }
    const session = await (
      mod as { auth: () => Promise<{ user?: { email?: string } } | null> }
    ).auth();
    if (!session?.user?.email || session.user.email.toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
      return NextResponse.json(
        { error: "Forbidden — admin Google account required." },
        { status: 403 }
      );
    }
    return null;
  } catch {
    return NextResponse.json({ error: "Unauthorized admin request." }, { status: 403 });
  }
}
