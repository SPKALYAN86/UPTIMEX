import { cookies, headers } from "next/headers";
import { verifyToken, TokenPayload } from "./jwt";
import { prisma } from "../db/prisma";

export const SESSION_COOKIE_NAME = "uptimex_session";

/**
 * Retrieves the current session user from cookies or Authorization header.
 */
export async function getCurrentUser(): Promise<TokenPayload | null> {
  // 1. Try Bearer token from header
  const reqHeaders = headers();
  const authHeader = reqHeaders.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const verified = await verifyToken(token);
    if (verified) return verified;
  }

  // 2. Try cookie
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
  if (sessionCookie && sessionCookie.value) {
    const verified = await verifyToken(sessionCookie.value);
    if (verified) return verified;
  }

  return null;
}

/**
 * Enforces authentication. Throws error or returns user.
 */
export async function requireAuth(): Promise<TokenPayload> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

/**
 * Asserts that the authenticated user owns the given website.
 */
export async function verifyWebsiteOwnership(websiteId: string, userId: string) {
  const website = await prisma.website.findUnique({
    where: { id: websiteId },
    include: { configuration: true, sslCertificate: true },
  });

  if (!website || website.userId !== userId) {
    return null;
  }

  return website;
}
