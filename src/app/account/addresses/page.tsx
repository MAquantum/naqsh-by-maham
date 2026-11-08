
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Plus,
  ArrowLeft,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const initialForm = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

type AddressForm = typeof initialForm;

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<AddressForm>(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function loadAddresses() {
    try {
      const response = await fetch("/api/account/addresses");

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load addresses.");
      }

      setAddresses(data.addresses);
    } catch {
      setError(true);
      setMessage("Unable to load your addresses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function openAddForm() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
    setMessage("");
  }

  function openEditForm(address: Address) {
    setForm({
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });

    setEditingId(address.id);
    setShowForm(true);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        editingId
          ? `/api/account/addresses/${editingId}`
          : "/api/account/addresses",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save address.");
      }

      closeForm();
      setMessage(
        editingId
          ? "Address updated successfully!"
          : "Address saved successfully!"
      );

      await loadAddresses();
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error ? err.message : "Unable to save address."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(addressId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        `/api/account/addresses/${addressId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete address.");
      }

      setMessage("Address deleted successfully.");
      await loadAddresses();
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error ? err.message : "Unable to delete address."
      );
    }
  }

  async function handleSetDefault(addressId: string) {
    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        `/api/account/addresses/${addressId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isDefault: true }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update default address.");
      }

      setMessage("Default address updated successfully.");
      await loadAddresses();
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error ? err.message : "Unable to update address."
      );
    }
  }

  const inputClass =
    "w-full border border-[#E8D9C8] px-4 py-3 text-sm text-[#514438] outline-none focus:border-[#A68B70] rounded-sm";

  return (
    <main className="min-h-screen bg-[#F5EFE6] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm text-[#8B8178] mb-8"
        >
          <ArrowLeft size={16} />
          Back to My Account
        </Link>

        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <p className="text-[10px] tracking-[0.3em] text-[#B99A65] mb-3">
              DELIVERY DETAILS
            </p>
            <h1 className="serif text-4xl text-[#514438]">
              Saved Addresses
            </h1>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="flex items-center gap-2 bg-[#514438] text-white px-5 py-3 text-xs tracking-widest"
          >
            <Plus size={16} />
            ADD ADDRESS
          </button>
        </div>

        {message && (
          <p
            role={error ? "alert" : "status"}
            className={`text-sm mb-5 ${
              error ? "text-red-600" : "text-green-700"
            }`}
          >
            {message}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 sm:p-8 shadow-sm mb-8 space-y-5"
          >
            <div className="flex justify-between items-center">
              <h2 className="serif text-2xl text-[#514438]">
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close address form"
                className="text-[#8B8178]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { name: "fullName", label: "Full Name" },
                { name: "phone", label: "Mobile Number" },
                { name: "addressLine1", label: "Address Line 1" },
                { name: "addressLine2", label: "Address Line 2 (Optional)" },
                { name: "city", label: "City" },
                { name: "state", label: "State" },
                { name: "postalCode", label: "PIN Code" },
                { name: "country", label: "Country" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-xs text-[#514438] mb-2">
                    {field.label}
                  </label>

                  <input
                    name={field.name}
                    value={form[field.name as keyof AddressForm] as string}
                    onChange={handleChange}
                    required={!field.name.includes("Line2")}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-sm text-[#514438]">
              <input
                type="checkbox"
                name="isDefault"
                checked={form.isDefault}
                onChange={handleChange}
              />
              Set as default address
            </label>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#514438] text-white px-7 py-3 text-xs tracking-widest disabled:opacity-50"
              >
                {saving
                  ? "SAVING..."
                  : editingId
                    ? "UPDATE ADDRESS"
                    : "SAVE ADDRESS"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="border border-[#A68B70] text-[#514438] px-7 py-3 text-xs"
              >
                CANCEL
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="text-center py-16 text-[#8B8178]">
            Loading addresses...
          </p>
        ) : addresses.length === 0 ? (
          <div className="bg-white p-12 text-center">
            <MapPin size={36} className="mx-auto text-[#A68B70] mb-5" />
            <h2 className="serif text-2xl text-[#514438]">
              No saved addresses
            </h2>
            <p className="text-sm text-[#8B8178] mt-3">
              Add an address to make your next order easier.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {addresses.map((address) => (
              <div key={address.id} className="bg-white p-6 shadow-sm">
                <div className="flex justify-between items-start gap-3">
                  <MapPin size={20} className="text-[#A68B70]" />

                  {address.isDefault && (
                    <span className="text-[10px] tracking-widest bg-[#F5EFE6] text-[#8B715A] px-3 py-1">
                      DEFAULT
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-medium text-[#514438] mt-5">
                  {address.fullName}
                </h3>

                <p className="text-xs text-[#8B8178] mt-2 leading-6">
                  {address.addressLine1}
                  {address.addressLine2 && `, ${address.addressLine2}`}
                  <br />
                  {address.city}, {address.state}
                  <br />
                  {address.postalCode}, {address.country}
                </p>

                <p className="text-xs text-[#8B8178] mt-3">
                  {address.phone}
                </p>

                <div className="flex flex-wrap gap-4 mt-5 pt-4 border-t border-[#F0E8DF]">
                  <button
                    type="button"
                    onClick={() => openEditForm(address)}
                    className="inline-flex items-center gap-2 text-xs text-[#514438] hover:text-[#A68B70]"
                  >
                    <Pencil size={14} />
                    EDIT
                  </button>

                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(address.id)}
                      className="text-xs text-[#8B715A] hover:text-[#514438]"
                    >
                      SET AS DEFAULT
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(address.id)}
                    className="inline-flex items-center gap-2 text-xs text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={14} />
                    DELETE
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
