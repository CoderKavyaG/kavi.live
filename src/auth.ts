import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const ALLOWED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "codecraftkavya@gmail.com"
).toLowerCase();

export function isAuthConfigured(): boolean {
  return Boolean(
    (process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET) &&
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  pages: {
    signIn: "/admin",
    error: "/admin",
  },
  callbacks: {
    async signIn({ user, profile }) {
      const email = user?.email?.toLowerCase();
      const verified =
        profile && "email_verified" in profile
          ? profile.email_verified === true
          : false;
      // Strictly whitelist ONLY verified ALLOWED_ADMIN_EMAIL
      if (!verified || email !== ALLOWED_ADMIN_EMAIL) {
        return false;
      }
      return true;
    },
    async session({ session }) {
      if (session?.user?.email?.toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
        return { ...session, user: undefined };
      }
      return session;
    },
  },
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "dev-local-auth-secret-not-for-prod"
      : undefined),
});

export async function isAuthorizedAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.email?.toLowerCase() === ALLOWED_ADMIN_EMAIL;
}
