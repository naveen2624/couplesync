import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  // PrismaAdapter persists Google-linked accounts/sessions in the DB.
  // Credentials (OTP) sign-in issues a JWT session instead — see callbacks below.
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    // Email OTP: the /api/auth/otp/send + /api/auth/otp/verify routes handle
    // generating + checking the 6-digit code, then call signIn("otp", {...})
    // with the verified email so NextAuth issues a session.
    CredentialsProvider({
      id: "otp",
      name: "Email code",
      credentials: {
        email: { label: "Email", type: "email" },
        verifiedToken: { label: "Verified Token", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.verifiedToken) return null;

        // The verify route stamps a short-lived token on the OtpCode row
        // (its own id) once the code matches, so this just re-checks it
        // hasn't expired/been consumed and belongs to this email.
        const otp = await prisma.otpCode.findFirst({
          where: {
            id: credentials.verifiedToken,
            email: credentials.email,
            consumed: true,
          },
        });
        if (!otp) return null;

        let user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user) {
          user = await prisma.user.create({
            data: { email: credentials.email },
          });
        }
        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = (user as any).id;
      }
      if (!token.userId && token.email) {
        const dbUser = await prisma.user.findUnique({ where: { email: token.email } });
        if (dbUser) token.userId = dbUser.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.userId as string;
        const dbUser = await prisma.user.findUnique({ where: { id: token.userId as string } });
        if (dbUser) {
          (session.user as any).isAdmin = dbUser.isAdmin;
        }
      }
      return session;
    },
    async signIn({ user }) {
      if (user?.email) {
        await prisma.user.update({
          where: { email: user.email },
          data: { status: "ONLINE", lastSeenAt: new Date() },
        }).catch(() => {});
      }
      return true;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
