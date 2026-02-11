import { registerAction } from "@/app/actions/auth";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md p-6 space-y-6">
      <h1 className="text-2xl font-bold">Create account</h1>
      <form action={registerAction} className="space-y-3 border p-4 rounded">
        <input name="name" placeholder="Name (optional)" className="w-full border px-3 py-2 rounded" />
        <input name="email" type="email" placeholder="Email" required className="w-full border px-3 py-2 rounded" />
        <input name="password" type="password" placeholder="Password" required className="w-full border px-3 py-2 rounded" />
        <button className="bg-green-600 text-white px-4 py-2 rounded">Register</button>
      </form>
      <p className="text-sm">
        Already have an account? <a className="text-blue-600 underline" href="/login">Login</a>
      </p>
    </main>
  );
}