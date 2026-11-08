
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError(false);

    if (form.password !== form.confirmPassword) {
      setError(true);
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(true);
        setMessage(data.message || "Registration failed.");
        return;
      }

      setMessage("Account created successfully!");

      router.push("/account");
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
            WELCOME TO NAQSH
          </p>
          <h2 className="serif text-3xl text-[#514438]">
            Create your account
          </h2>
          <p className="text-sm text-[#8B8178] mt-3">
            Join us and discover gifts made with meaning.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {[
            { name: "name", label: "Full Name", type: "text" },
            { name: "email", label: "Email Address", type: "email" },
            { name: "phone", label: "Mobile Number", type: "tel" },
            { name: "password", label: "Password", type: "password" },
            { name: "confirmPassword", label: "Confirm Password", type: "password" },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-xs text-[#514438] mb-2">
                {field.label}
              </label>
              <input
                name={field.name}
                type={field.type}
                value={form[field.name as keyof typeof form]}
                onChange={handleChange}
                required
                autoComplete={
                  field.name === "confirmPassword"
                    ? "new-password"
                    : field.name === "password"
                    ? "new-password"
                    : field.name
                }
                className={inputClass}
                placeholder={`Enter your ${field.label.toLowerCase()}`}
              />
            </div>
          ))}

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
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>

        </form>

        <p className="text-center text-sm text-[#8B8178] mt-7">
          Already have an account?{" "}
          <Link href="/login" className="text-[#A68B70] underline">
            Sign in
          </Link>
        </p>

        <p className="text-center text-[10px] text-[#B99A65] mt-8 italic">
          Little details. Lasting impressions.
        </p>

      </div>
    </main>
  );
}
