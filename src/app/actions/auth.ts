"use server";

import { cookies } from "next/headers";
import { prisma } from "../lib/prisma";
import { signJWT } from "../lib/auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function registerAction(formData: FormData) {
  const rawEmail = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const name = String(formData.get("name") || "").trim() || null;
  const password = String(formData.get("password") || "");

  if (!rawEmail || !password) {
    throw new Error("Email and password are required.");
  }

  const exists = await prisma.user.findUnique({ where: { email: rawEmail } });
  if (exists) throw new Error("User already exists.");

  const hash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email: rawEmail, name, password: hash },
  });

  const token = await signJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
  });
  await setAuthCookie(token); // ⬅️ await setter
  revalidatePath("/");
  redirect("/");
}

async function setAuthCookie(token: string) {
  const jar = await cookies();
  jar.set("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

type ActionResult = { ok: true } | { ok: false; error: string };

export async function loginAction(
  prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { ok: false, error: "Invalid email or password." };

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return { ok: false, error: "Invalid email or password." };

  const token = await signJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
  });
  await setAuthCookie(token);
  revalidatePath("/");

  return { ok: true };
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete("token");
  revalidatePath("/");
  redirect("/login");
}
