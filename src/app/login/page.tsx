
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(true);
        setMessage(data.message || "Login failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError(true);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full border border-[#E8D9C8] bg-white px-4 py-3 text-sm text-[#514438] outline-none focus:border-[#A68B70] rounded-sm";

  return (
    <main className="min-h-screen bg-[#F5EFE6] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white p-7 sm:p-10 shadow-sm">

        <Link href="/" className="block text-center mb-8">
          <h1 className="serif text-4xl text-[#514438]">Naqsh</h1>
          <p className="text-[10px] tracking-[0.4em] text-[#A68B70] mt-2">
            BY MAHAM
          </p>
        </Link>

        <div className="text-center mb-8">
          <p className="text-[10px] tracking-[0.3em] text-[#B99A65] mb-3">
            WELCOME BACK
          </p>
          <h2 className="serif text-3xl text-[#514438]">
            Sign in to Naqsh
          </h2>
          <p className="text-sm text-[#8B8178] mt-3">
            Your favourite gifts are waiting for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-xs text-[#514438] mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className={inputClass}
              placeholder="Enter your email address"
            />
          </div>

          <div>
            <label className="block text-xs text-[#514438] mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className={inputClass}
              placeholder="Enter your password"
            />
          </div>

          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-xs text-[#A68B70] underline"
            >
              Forgot password?
            </Link>
          </div>

          {message && (
            <p className={`text-sm ${error ? "text-red-600" : "text-green-700"}`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#514438] text-white py-4 text-xs tracking-[0.2em] hover:bg-[#6A5848] transition disabled:opacity-50"
          >
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>

        </form>

        <p className="text-center text-sm text-[#8B8178] mt-7">
          New to Naqsh?{" "}
          <Link href="/register" className="text-[#A68B70] underline">
            Create an account
          </Link>
        </p>

        <p className="text-center text-[10px] text-[#B99A65] mt-8 italic">
          Little details. Lasting impressions.
        </p>

      </div>
    </main>
  );
}
