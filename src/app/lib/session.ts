import { cookies } from "next/headers";
import { verifyJWT, type JWTPayload } from "./auth";

export async function getTokenFromCookies(): Promise<string | null> {
  const jar = await cookies(); // ⬅️ await here
  return jar.get("token")?.value ?? null;
}

export async function getSessionUser(): Promise<JWTPayload | null> {
  const token = await getTokenFromCookies(); // ⬅️ this is async now
  if (!token) return null;
  try {
    return await verifyJWT<JWTPayload>(token);
  } catch {
    return null;
  }
}
