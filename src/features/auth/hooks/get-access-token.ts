import "server-only";

import { getServerSession } from "next-auth";
import type { NextAuthOptions, Session } from "next-auth";

import { authOptions } from "@/lib/auth";

type SessionWithAccessToken = Session & { accessToken?: unknown };

// This callback only runs through this server-only helper. The normal NextAuth
// route still uses authOptions and never includes the backend token in its response.
const accessTokenAuthOptions: NextAuthOptions = {
  ...authOptions,
  callbacks: {
    ...authOptions.callbacks,
    async session(params) {
      const session = authOptions.callbacks?.session
        ? await authOptions.callbacks.session(params)
        : params.session;

      return {
        ...session,
        accessToken:
          typeof params.token.accessToken === "string"
            ? params.token.accessToken
            : undefined,
      } as Session;
    },
  },
};

/** Reads the backend access token from the encrypted NextAuth JWT on the server. */
export async function getAccessToken(): Promise<string | null> {
  if (!process.env.NEXTAUTH_SECRET) {
    throw new Error("NEXTAUTH_SECRET must be set to read the NextAuth token.");
  }

  const session = (await getServerSession(
    accessTokenAuthOptions,
  )) as SessionWithAccessToken | null;

  return typeof session?.accessToken === "string" && session.accessToken.length > 0
    ? session.accessToken
    : null;
}
