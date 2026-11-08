
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F5EFE6] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.35em] uppercase text-[#A68B70] mb-3">
            Naqsh by Maham
          </p>

          <h1 className="serif text-4xl text-[#514438]">
            Admin Portal
          </h1>

          <p className="text-sm text-[#8B7A68] mt-3">
            Sign in to manage your store.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E8D9C8] p-8">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-full bg-[#F5EFE6] flex items-center justify-center">
              <LockKeyhole className="w-5 h-5 text-[#A68B70]" />
            </div>

            <div>
              <h2 className="font-medium text-[#514438]">
                Administrator Login
              </h2>
              <p className="text-xs text-[#9B8A78] mt-1">
                Restricted access
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm text-[#514438] mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A68B70]" />

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Admin email"
                  className="w-full border border-[#E8D9C8] rounded-lg py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A68B70] bg-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm text-[#514438] mb-2"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A68B70]" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full border border-[#E8D9C8] rounded-lg py-3 pl-11 pr-12 text-sm outline-none focus:border-[#A68B70] bg-white"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A68B70]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#514438] hover:bg-[#3E342B] text-white rounded-lg py-3 text-sm tracking-wide transition-colors disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-[#A68B70] mt-7">
          Naqsh by Maham · Little details. Lasting impressions.
        </p>
      </div>
    </main>
  );
}
