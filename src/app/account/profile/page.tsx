
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export default function ProfilePage() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/account/profile");
        const data = await response.json();

        if (!response.ok) {
          window.location.href = "/login";
          return;
        }

        setCustomer(data.customer);
        setForm({
          name: data.customer.name,
          email: data.customer.email,
          phone: data.customer.phone,
        });
      } catch {
        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to update profile.");
        return;
      }

      setCustomer(data.customer);
      setForm({
        name: data.customer.name,
        email: data.customer.email,
        phone: data.customer.phone,
      });
      setMessage("Your profile has been updated successfully.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#A68B70]" size={28} />
      </main>
    );
  }

  if (!customer) return null;

  return (
    <main className="bg-[#F5EFE6] min-h-screen py-12 md:py-20">
      <div className="max-w-2xl mx-auto px-5 md:px-8">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm text-[#514438] hover:text-[#A68B70] mb-10"
        >
          <ArrowLeft size={16} />
          Back to My Account
        </Link>

        <p className="text-xs tracking-[0.25em] uppercase text-[#A68B70] mb-3">
          Account Settings
        </p>

        <h1 className="serif text-4xl md:text-5xl text-[#514438] mb-3">
          My Profile
        </h1>

        <p className="text-[#7C6D60] mb-10">
          Keep your personal information up to date.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 md:p-10 space-y-6"
        >
          <div>
            <label className="block text-sm text-[#514438] mb-2">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              className="w-full border border-[#E8D9C8] px-4 py-3 outline-none focus:border-[#A68B70]"
            />
          </div>

          <div>
            <label className="block text-sm text-[#514438] mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              maxLength={254}
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              className="w-full border border-[#E8D9C8] px-4 py-3 outline-none focus:border-[#A68B70]"
            />
          </div>

          <div>
            <label className="block text-sm text-[#514438] mb-2">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              pattern="[+]?[0-9]{10,15}"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
              className="w-full border border-[#E8D9C8] px-4 py-3 outline-none focus:border-[#A68B70]"
            />
            <p className="text-xs text-[#A68B70] mt-2">
              Include your country code if required.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="primary-button w-full flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
