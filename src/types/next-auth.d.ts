
import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: {
      id: string;
      username: string;
      roles: string[];
      isInstructor: boolean;
      isAdmin: boolean;
      emailVerified: boolean;
      status: string;
    } & DefaultSession["user"];
  }

  interface User {
    accessToken: string;
    tokenType: string;
    username: string;
    roles: string[];
    isInstructor: boolean;
    isAdmin: boolean;
    emailVerified: boolean;
    status: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    tokenType?: string;
    username?: string;
    roles?: string[];
    isInstructor?: boolean;
    isAdmin?: boolean;
    emailVerified?: boolean;
    status?: string;
  }
}
