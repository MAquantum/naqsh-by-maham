
"use client";
import CustomisationBuilder from "@/components/admin/CustomisationBuilder";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Search,
  RefreshCw,
  Package,
  Pencil,
  Archive,
  RotateCcw,
  X,
} from "lucide-react";

interface CustomisationField {
    id?: string;
    name: string;
    type:
      | "text"
      | "textarea"
      | "select"
      | "radio"
      | "checkbox"
      | "date"
      | "file";
    required: boolean;
    placeholder?: string;
    helpText?: string;
    options?: string[];
    accept?: string;
  }

  interface Category {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  }

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
categoryId: string | null;
  image: string;
  label: string;
  inStock: boolean;
  features: string[];
  customisation: CustomisationField[] | null;
  isActive: boolean;
  sortOrder: number;
}

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  price: "",
  categoryId: "",
  category: "",
  image: "",
  label: "NEW",
  inStock: true,
  features: "",
  customisation: "[]",
  isActive: true,
  sortOrder: 0,
};

export default function AdminProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(data.products);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

const loadCategories = useCallback(async () => {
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
  
      setCategories(
        data.categories.filter(
          (category: Category) => category.isActive
        )
      );
    } catch (err) {
      console.error("Unable to load categories:", err);
      setError(
        err instanceof Error ? err.message : "Unable to load categories."
      );
    }
  }, [router]);
  

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, [loadProducts, loadCategories]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    return (
      matchesSearch &&
      (showArchived ? !product.isActive : product.isActive)
    );
  });

  function openAddForm() {
    setEditingProduct(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);

    setForm({
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: String(product.price),
        categoryId: product.categoryId ?? "",
        category: product.category,
      image: product.image,
      label: product.label,
      inStock: product.inStock,
      features: product.features.join("\n"),
      customisation: JSON.stringify(product.customisation || [], null, 2),
      isActive: product.isActive,
      sortOrder: product.sortOrder,
    });

    setFormOpen(true);
  }

  function updateField(
    field: keyof typeof emptyForm,
    value: string | boolean | number
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      

      
let customisation: CustomisationField[];

try {
  const parsed: unknown = JSON.parse(form.customisation || "[]");

  const validTypes = [
    "text",
    "textarea",
    "select",
    "radio",
    "checkbox",
    "date",
    "file",
  ];

  if (!Array.isArray(parsed)) {
    throw new Error("Customisation fields must be an array.");
  }

  const isValid = parsed.every((field: unknown) => {
    if (
      typeof field !== "object" ||
      field === null ||
      Array.isArray(field)
    ) {
      return false;
    }

    const item = field as Record<string, unknown>;

    if (
      typeof item.name !== "string" ||
      !item.name.trim() ||
      typeof item.type !== "string" ||
      !validTypes.includes(item.type) ||
      typeof item.required !== "boolean"
    ) {
      return false;
    }

    if (
      item.id !== undefined &&
      typeof item.id !== "string"
    ) {
      return false;
    }

    if (
      item.placeholder !== undefined &&
      typeof item.placeholder !== "string"
    ) {
      return false;
    }

    if (
      item.helpText !== undefined &&
      typeof item.helpText !== "string"
    ) {
      return false;
    }

    if (
      item.accept !== undefined &&
      typeof item.accept !== "string"
    ) {
      return false;
    }

    if (["select", "radio", "checkbox"].includes(item.type)) {
      return (
        Array.isArray(item.options) &&
        item.options.length > 0 &&
        item.options.every(
          (option) =>
            typeof option === "string" && option.trim().length > 0
        )
      );
    }

    return (
      item.options === undefined ||
      (Array.isArray(item.options) &&
        item.options.every((option) => typeof option === "string"))
    );
  });

  if (!isValid) {
    throw new Error(
      "Please check your customisation fields. Names, types and options must be valid."
    );
  }

  customisation = parsed as CustomisationField[];
} catch (error) {
  throw new Error(
    error instanceof Error
      ? error.message
      : "Invalid customisation fields."
  );
}


      const payload = {
        ...form,
        price: Number(form.price),
        features: form.features
          .split("\n")
          .map((feature) => feature.trim())
          .filter(Boolean),
        customisation,
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";

      const response = await fetch(url, {
        method: editingProduct ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product.");
      }

      setFormOpen(false);
      setEditingProduct(null);
      setForm(emptyForm);
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(product: Product) {
    if (
      !window.confirm(`Archive "${product.name}"?`)
    ) {
      return;
    }

    await updateProductStatus(product.id, {
      isActive: false,
    });
  }

  async function handleRestore(product: Product) {
    await updateProductStatus(product.id, {
      isActive: true,
    });
  }

  async function updateProductStatus(
    id: string,
    payload: { isActive: boolean }
  ) {
    setError("");

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update product.");
      }

      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update product."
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
              Product Management
            </h1>
          </div>

          <button
            onClick={loadProducts}
            disabled={loading}
            className="flex items-center gap-2 text-sm border border-[#E8D9C8] rounded-lg px-4 py-2 text-[#514438]"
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
              placeholder="Search products or categories..."
              className="w-full bg-white border border-[#E8D9C8] rounded-lg py-3 pl-11 pr-4 text-sm outline-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowArchived(!showArchived)}
              className="border border-[#E8D9C8] rounded-lg px-4 py-3 text-sm text-[#514438] bg-white"
            >
              {showArchived ? "Active Products" : "Archived Products"}
            </button>

            {!showArchived && (
              <button
                onClick={openAddForm}
                className="bg-[#514438] text-white rounded-lg px-5 py-3 text-sm flex items-center gap-2"
              >
                <Plus size={17} />
                Add Product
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
          {filteredProducts.length} products found
        </p>

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center text-[#A68B70]">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Package
              size={35}
              className="mx-auto text-[#A68B70] mb-4"
            />
            <p className="text-[#514438] font-medium">
              No products found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-[#E8D9C8] rounded-xl overflow-hidden"
              >
                <div className="aspect-[4/3] bg-[#F5EFE6]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-[#514438]">
                        {product.name}
                      </h3>

                      <p className="text-xs text-[#A68B70] mt-1">
                        {product.category}
                      </p>
                    </div>

                    <span className="text-xs bg-[#F5EFE6] text-[#8B7A68] px-2 py-1 rounded">
                      {product.label}
                    </span>
                  </div>

                  <p className="text-lg font-semibold text-[#514438] mt-4">
                    {new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: "INR",
                      maximumFractionDigits: 0,
                    }).format(product.price)}
                  </p>

                  <p className="text-xs text-[#8B7A68] mt-2">
                    {product.inStock ? "In stock" : "Out of stock"}
                  </p>

                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => openEditForm(product)}
                      className="flex-1 border border-[#E8D9C8] rounded-lg py-2 text-sm text-[#514438] flex justify-center items-center gap-2"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    {product.isActive ? (
                      <button
                        onClick={() => handleArchive(product)}
                        className="flex-1 border border-red-100 text-red-600 rounded-lg py-2 text-sm flex justify-center items-center gap-2"
                      >
                        <Archive size={14} />
                        Archive
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRestore(product)}
                        className="flex-1 border border-green-100 text-green-700 rounded-lg py-2 text-sm flex justify-center items-center gap-2"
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
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E8D9C8] px-6 py-5 flex items-center justify-between">
              <h2 className="serif text-2xl text-[#514438]">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>

              <button
                onClick={() => setFormOpen(false)}
                className="text-[#8B7A68]"
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[
                ["name", "Product Name", "text"],
                ["slug", "Product Slug", "text"],
                
                ["price", "Price (₹)", "number"],
                ["image", "Product Image URL", "url"],
                ["label", "Product Label", "text"],
              ].map(([field, label, type]) => (
                <div key={field}>
                  <label className="block text-sm text-[#514438] mb-2">
                    {label}
                  </label>

                  <input
                    type={type}
                    required
                    min={type === "number" ? "0.01" : undefined}
                    step={type === "number" ? "0.01" : undefined}
                    value={String(form[field as keyof typeof form])}
                    onChange={(e) =>
                      updateField(
                        field as keyof typeof form,
                        type === "number"
                          ? e.target.value
                          : e.target.value
                      )
                    }
                    className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70]"
                  />
                </div>
             
))}
<div>
  <label className="block text-sm text-[#514438] mb-2">
    Product Category *
  </label>

  <select
    required
    value={form.categoryId}
    onChange={(e) => {
      const selectedCategory = categories.find(
        (category) => category.id === e.target.value
      );

      setForm((previous) => ({
        ...previous,
        categoryId: e.target.value,
        category: selectedCategory?.name ?? "",
      }));
    }}
    className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none focus:border-[#A68B70] bg-white"
  >
    <option value="">Select a category</option>

    {categories.map((category) => (
      <option key={category.id} value={category.id}>
        {category.name}
      </option>
    ))}
  </select>

  {categories.length === 0 && (
    <p className="text-xs text-red-600 mt-2">
      No active categories available. Create a category first.
    </p>
  )}
</div>

<div>
  <label className="block text-sm text-[#514438] mb-2">
    Description

                </label>

                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Features (one per line)
                </label>

                <textarea
                  rows={3}
                  value={form.features}
                  onChange={(e) => updateField("features", e.target.value)}
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Customisation Fields (JSON)
                </label>

                <CustomisationBuilder
  value={form.customisation}
  onChange={(value) => updateField("customisation", value)}
/>

                <p className="text-xs text-[#8B7A68] mt-2">
                  Use the format: [{"{"}"name":"Preferred Colour","type":"text","required":true,"placeholder":"Enter colour"{"}"}]
                </p>
              </div>

              <label className="flex items-center gap-3 text-sm text-[#514438]">
                <input
                  type="checkbox"
                  checked={form.inStock}
                  onChange={(e) => updateField("inStock", e.target.checked)}
                />
                Product is in stock
              </label>

              <label className="flex items-center gap-3 text-sm text-[#514438]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => updateField("isActive", e.target.checked)}
                />
                Product is active
              </label>

              <div>
                <label className="block text-sm text-[#514438] mb-2">
                  Display Order
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.sortOrder}
                  onChange={(e) =>
                    updateField("sortOrder", Number(e.target.value))
                  }
                  className="w-full border border-[#E8D9C8] rounded-lg p-3 text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#514438] hover:bg-[#3E342B] text-white rounded-lg py-3 text-sm disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingProduct
                    ? "Save Changes"
                    : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
