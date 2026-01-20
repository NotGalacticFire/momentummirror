import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "./db";
import { AppError } from "./errors";
import { sanitizeString } from "./validation";

const credentialsSchema = z.object({
  email: z.preprocess(
    (value) => (typeof value === "string" ? sanitizeString(value).toLowerCase() : value),
    z.string().email()
  ),
  name: z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }
    const cleaned = sanitizeString(value);
    return cleaned.length > 0 ? cleaned : undefined;
  }, z.string().min(1).max(80).optional())
});

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt"
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        name: { label: "Name", type: "text" }
      },
      async authorize(credentials) {
        const { email, name } = credentialsSchema.parse(credentials ?? {});
        const existing = await prisma.user.findUnique({ where: { email } });

        if (existing) {
          if (name && existing.name !== name) {
            await prisma.user.update({ where: { email }, data: { name } });
          }
          return existing;
        }

        const created = await prisma.user.create({
          data: {
            email,
            name: name ?? null
          }
        });

        return created;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId as string;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET
};

export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new AppError("UNAUTHENTICATED", "Unauthorized", 401);
  }
  return session.user;
}
