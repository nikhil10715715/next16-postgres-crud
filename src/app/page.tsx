import {
  createItem,
  deleteItem,
  toggleItem,
  updateItem,
} from "./actions/items";
import { prisma } from "./lib/prisma";
import { getSessionUser } from "./lib/session";
import { logoutAction } from "./actions/auth";

export default async function Home() {
  const user = await getSessionUser();
  // If middleware is active, this is always truthy on this page.
  // But double-check for safety:
  if (!user) {
    return (
      <main className="mx-auto max-w-2xl p-6 space-y-8">
        <h1 className="text-2xl font-bold">Not authenticated</h1>
        <a className="text-blue-600 underline" href="/login">
          Go to login
        </a>
      </main>
    );
  }

  const items = await prisma.item.findMany({
    where: { userId: user.sub },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Next.js + Postgres CRUD</h1>
        <form action={logoutAction}>
          <button className="text-sm text-gray-600 underline">Logout</button>
        </form>
      </div>
      <p className="text-sm text-gray-600">
        Signed in as <span className="font-medium">{user.email}</span>
      </p>

      {/* Create */}
      <form action={createItem} className="space-y-2 border p-3 rounded">
        <input
          name="title"
          placeholder="Title"
          className="w-full border px-3 py-2 rounded"
          required
        />
        <textarea
          name="description"
          placeholder="Description (optional)"
          className="w-full border px-3 py-2 rounded"
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Add
        </button>
      </form>

      {/* List */}
      <ul className="space-y-3">
        {items.map((it) => (
          <li key={it.id} className="border p-3 rounded flex items-start gap-3">
            <form action={toggleItem}>
              <input type="hidden" name="id" value={it.id} />
              <button
                className={`size-5 rounded border ${it.done ? "bg-green-500" : "bg-white"}`}
                title="Toggle done"
              />
            </form>

            <div className="flex-1">
              <div className="font-medium">
                {it.title}{" "}
                {it.done && <span className="text-green-600">(done)</span>}
              </div>
              {it.description && (
                <div className="text-sm text-gray-500">{it.description}</div>
              )}
            </div>

            {/* Update (inline minimal) */}
            <details className="ml-auto">
              <summary className="cursor-pointer text-sm text-blue-600">
                Edit
              </summary>
              <form action={updateItem} className="mt-2 flex flex-col gap-2">
                <input type="hidden" name="id" value={it.id} />
                <input
                  name="title"
                  defaultValue={it.title}
                  className="border px-2 py-1 rounded"
                />
                <input
                  name="description"
                  defaultValue={it.description ?? ""}
                  className="border px-2 py-1 rounded"
                />
                <button className="text-sm bg-amber-600 text-white px-2 py-1 rounded">
                  Save
                </button>
              </form>
            </details>

            <form action={deleteItem}>
              <input type="hidden" name="id" value={it.id} />
              <button className="text-red-600 hover:underline ml-2">
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
``;
