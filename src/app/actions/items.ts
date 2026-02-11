"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../lib/prisma";
import { getSessionUser } from "../lib/session";

function requireUserId() {
  return getSessionUser().then((u) => {
    if (!u) throw new Error("Unauthorized");
    return u.sub;
  });
}

export async function createItem(formData: FormData) {
  const userId = await requireUserId();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;

  if (!title) return;
  await prisma.item.create({ data: { title, description, userId } });
  revalidatePath("/");
}

export async function toggleItem(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));

  // flip "done" with a read-modify-write scoped to user
  const item = await prisma.item.findUnique({ where: { id } });
  if (!item || item.userId !== userId) return;

  await prisma.item.update({
    where: { id },
    data: { done: !item.done },
  });

  revalidatePath("/");
}

export async function deleteItem(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));

  // enforce ownership in a single query
  await prisma.item.deleteMany({ where: { id, userId } });
  revalidatePath("/");
}

export async function updateItem(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;

  await prisma.item.updateMany({
    where: { id, userId },
    data: { title, description },
  });

  revalidatePath("/");
}
