"use client";

import { useFormStatus } from "react-dom";
import { loginAction } from "@/app/actions/auth";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [state, formAction] = useActionState(loginAction, null);

  useEffect(() => {
    if (state?.ok) router.push("/"); // redirect after success
  }, [state?.ok, router]);

  return (
    <main className="mx-auto max-w-md p-6 space-y-6">
      <h1 className="text-2xl font-bold">Sign in</h1>

      {state?.ok === false && (
        <div className="rounded border border-red-300 bg-red-50 text-red-700 px-3 py-2 text-sm">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3 border p-4 rounded">
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full border px-3 py-2 rounded"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full border px-3 py-2 rounded"
        />
        <SubmitButton />
      </form>
      <p className="text-sm">
        Don’t have an account?{" "}
        <a className="text-blue-600 underline" href="/register">
          Register
        </a>
      </p>
    </main>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-60"
    >
      {pending ? "Signing in..." : "Login"}
    </button>
  );
}
``;
