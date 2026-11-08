
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Search,
  RefreshCw,
  FolderOpen,
  Pencil,
  Archive,
  RotateCcw,
  X,
  Package,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  sortOrder: number;
  _count: {
    products: number;
  };
}

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  isActive: true,
  sortOrder: 0,
};

type CategoryForm = typeof emptyForm;

export default function AdminCategoriesPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/categories", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load categories.");
      }

      setCategories(data.categories);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      category.slug.toLowerCase().includes(search.toLowerCase());

    return (
      matchesSearch &&
      (showArchived ? !category.isActive : category.isActive)
    );
  });

  function updateField(
    field: keyof CategoryForm,
    value: string | number | boolean
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openAddForm() {
    setEditingCategory(null);
    setForm({
      ...emptyForm,
      sortOrder: categories.length,
    });
    setError("");
    setFormOpen(true);
  }

  function openEditForm(category: Category) {
    setEditingCategory(category);

    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      isActive: category.isActive,
      sortOrder: category.sortOrder,
    });

    setError("");
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder),
      };

      const url = editingCategory
        ? `/api/admin/categories/${editingCategory.id}`
        : "/api/admin/categories";

      const response = await fetch(url, {
        method: editingCategory ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save category.");
      }

      setFormOpen(false);
      setEditingCategory(null);
      setForm(emptyForm);

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(category: Category) {
    if (!window.confirm(`Archive "${category.name}"?`)) {
      return;
    }

    await updateCategoryStatus(category.id, "DELETE");
  }

  async function handleRestore(category: Category) {
    await updateCategoryStatus(category.id, "PATCH");
  }

  async function updateCategoryStatus(
    id: string,
    method: "PATCH" | "DELETE"
  ) {
    setError("");

    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method,
        ...(method === "PATCH"
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ isActive: true }),
            }
          : {}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update category.");
      }

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update category."
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#F5EFE6]">
      <header className="bg-white border-b border-[#E8D9C8]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2 text-sm text-[#A68B70] mb-2"
            >
              <ArrowLeft size={15} />
              Back to Dashboard
            </Link>

            <h1 className="serif text-2xl text-[#514438]">
              Category Management
            </h1>
          </div>

          <button
            onClick={loadCategories}
            disabled={loading}
            className="flex items-center gap-2 text-sm border border-[#E8D9C8] rounded-lg px-4 py-2 text-[#514438] hover:bg-[#F5EFE6] transition"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row gap-4 justify-between mb-7">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A68B70]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full bg-white border border-[#E8D9C8] rounded-lg py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A68B70]"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowArchived(!showArchived)}
              className="border border-[#E8D9C8] rounded-lg px-4 py-3 text-sm text-[#514438] bg-white hover:bg-[#F5EFE6] transition"
            >
              {showArchived ? "Active Categories" : "Archived Categories"}
            </button>

            {!showArchived && (
              <button
                onClick={openAddForm}
                className="bg-[#514438] text-white rounded-lg px-5 py-3 text-sm flex items-center gap-2 hover:bg-[#6B5948] transition"
              >
                <Plus size={17} />
                Add Category
              </button>
            )}
          </div>
        </div>

        {error && (
          <p className="mb-5 text-sm text-red-600 bg-red-50 p-4 rounded-lg">
            {error}
          </p>
        )}

        <p className="text-sm text-[#8B7A68] mb-5">
          {filteredCategories.length} categories found
        </p>

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center text-[#A68B70]">
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <FolderOpen
              size={35}
              className="mx-auto text-[#A68B70] mb-4"
            />
            <p className="text-[#514438] font-medium">
              No categories found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="bg-white border border-[#E8D9C8] rounded-xl overflow-hidden"
              >
                <div className="aspect-[4/3] bg-[#F5EFE6]">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-[#514438]">
                        {category.name}
                      </h3>

                      <p className="text-xs text-[#A68B70] mt-1">
                        /{category.slug}
                      </p>
                    </div>

                    <span className="text-xs bg-[#F5EFE6] text-[#8B7A68] px-2 py-1 rounded">
                      {category.isActive ? "ACTIVE" : "ARCHIVED"}
                    </span>
                  </div>

                  <p className="text-sm text-[#8B7A68] mt-3 line-clamp-2">
                    {category.description}
                  </p>

                  <div className="flex items-center justify-between mt-4 text-xs text-[#8B7A68]">
                    <span className="flex items-center gap-2">
                      <Package size={14} />
                      {category._count.products} products
                    </span>

                    <span>Order: {category.sortOrder}</span>
                  </div>

                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => openEditForm(category)}
                      className="flex-1 border border-[#E8D9C8] rounded-lg py-2 text-sm text-[#514438] flex justify-center items-center gap-2 hover:bg-[#F5EFE6] transition"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    {category.isActive ? (
                      <button
                        onClick={() => handleArchive(category)}
                        className="flex-1 border border-red-100 text-red-600 rounded-lg py-2 text-sm flex justify-center items-center gap-2 hover:bg-red-50 transition"
                      >
                        <Archive size={14} />
                        Archive
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRestore(category)}
                        className="flex-1 border border-green-100 text-green-700 rounded-lg py-2 text-sm flex justify-center items-center gap-2 hover:bg-green-50 transition"
                      >
                        <RotateCcw size={14} />
                        Restore
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#E8D9C8]">
              <h2 className="serif text-xl text-[#514438]">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h2>

              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="text-[#8B7A68] hover:text-[#514438]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Category Name *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Resin Art & Sets"
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70]"
                />
              </div>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  URL Slug *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={180}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={form.slug}
                  onChange={(e) => updateField("slug", e.target.value)}
                  placeholder="e.g. resin-art"
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70]"
                />
                <p className="text-xs text-[#8B7A68] mt-1">
                  Use lowercase letters, numbers and hyphens only.
                </p>
              </div>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Description *
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  placeholder="Describe this collection..."
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70]"
                />
              </div>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Category Image URL *
                </label>
                <input
                  required
                  type="url"
                  value={form.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70]"
                />

                {form.image && (
                  <div className="mt-3 aspect-video max-w-xs overflow-hidden rounded-lg bg-[#F5EFE6]">
                    <img
                      src={form.image}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) =>
                    updateField("sortOrder", Number(e.target.value))
                  }
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70]"
                />
                <p className="text-xs text-[#8B7A68] mt-1">
                  Lower numbers appear first in the shop.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="category-active"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    updateField("isActive", e.target.checked)
                  }
                  className="accent-[#514438] w-4 h-4"
                />
                <label
                  htmlFor="category-active"
                  className="text-sm text-[#514438]"
                >
                  Category is active
                </label>
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 border border-[#E8D9C8] rounded-lg py-3 text-sm text-[#514438]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#514438] text-white rounded-lg py-3 text-sm disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
