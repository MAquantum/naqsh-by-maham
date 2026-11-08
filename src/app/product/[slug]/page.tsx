
"use client";

import { useParams } from "next/navigation";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Suspense, useEffect, useState } from "react";
import type { Product } from "@/data/homepage";

function ProductPageContent() {
  const params = useParams();
  const slug = params.slug as string;
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
const [loading, setLoading] = useState(true);

const [quantity, setQuantity] = useState(1);
const [customisation, setCustomisation] = useState<
  Record<string, string | string[]>
>({});
const [message, setMessage] = useState("");

useEffect(() => {
  let cancelled = false;

  async function fetchProduct() {
    setLoading(true);

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(slug)}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        if (!cancelled) setProduct(null);
        return;
      }

      if (!cancelled) setProduct(data.product);
    } catch {
      if (!cancelled) setProduct(null);
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  fetchProduct();

  return () => {
    cancelled = true;
  };
}, [slug]);
if (loading) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FDFBF8]">
      <p className="text-sm tracking-widest text-[#806D5C]">
        LOADING PRODUCT...
      </p>
    </main>
  );
}

  if (!product) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF8] px-6">
        <h1 className="serif text-3xl text-[#514438]">
          Product not found
        </h1>
        <p className="text-sm text-[#806D5C] mt-3">
          This product may no longer be available.
        </p>
        <Link href="/shop" className="primary-button mt-8">
          EXPLORE SHOP <ArrowRight size={15} />
        </Link>
      </main>
    );
  }

  const updateCustomisation = (
    name: string,
    value: string | string[]
  ) => {
    setCustomisation((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddToCart = () => {
    const requiredFields = product.customisation.filter(
      (field) => field.required
    );
  
    const missingField = requiredFields.find((field) => {
      const value = customisation[field.name];
    
      if (Array.isArray(value)) {
        return value.length === 0;
      }
    
      return !value?.trim();
    });
  
    if (missingField) {
      setMessage(`Please complete: ${missingField.name}`);
      return;
    }
  
    const cartCustomisation: Record<string, string> = {};

Object.entries(customisation).forEach(([key, value]) => {
  cartCustomisation[key] = Array.isArray(value)
    ? JSON.stringify(value)
    : value;
});

addToCart(product, quantity, cartCustomisation);
  
    setMessage(`${product.name} added to your cart successfully!`);
  };

  return (
    <main className="min-h-screen bg-[#FDFBF8]">

      {/* Breadcrumb */}
      <div className="container-main pt-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs tracking-widest text-[#806D5C] hover:text-[#A68B70]"
        >
          <ArrowLeft size={15} />
          BACK TO SHOP
        </Link>
      </div>

      {/* Product details */}
      <section className="section-padding">
        <div className="container-main grid md:grid-cols-2 gap-10 lg:gap-16">

          {/* Product image */}
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden bg-[#E8D9C8]">
              <div
                className="w-full h-full bg-cover bg-center"
                style={{
                  backgroundImage: `url('${product.image}')`,
                }}
              />
            </div>

            <span className="absolute top-4 left-4 bg-white/90 px-4 py-2 text-[10px] tracking-widest">
              {product.label}
            </span>
          </div>

          {/* Product information */}
          <div className="flex flex-col">

            <p className="eyebrow mb-3">
              {product.category}
            </p>

            <h1 className="serif text-3xl sm:text-5xl text-[#514438] leading-tight">
              {product.name}
            </h1>

            <p className="text-xl font-semibold text-[#514438] mt-5">
              {product.price}
            </p>

            <div className="w-16 h-px bg-[#B99A65] my-7" />

            <p className="text-sm leading-8 text-[#806D5C]">
              {product.description}
            </p>

            {/* Product features */}
            <div className="mt-7">
              <h2 className="serif text-xl text-[#514438] mb-4">
                Product Highlights
              </h2>

              <ul className="space-y-3">
                {product.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm text-[#806D5C]"
                  >
                    <span className="text-[#B99A65]">✦</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Availability */}
            <div className="mt-7">
              <p className={`text-xs tracking-widest ${
                product.inStock ? "text-green-700" : "text-red-600"
              }`}>
                {product.inStock ? "● AVAILABLE" : "● OUT OF STOCK"}
              </p>
            </div>

            {/* Customisation */}
            
{/* Customisation */}
{product.customisation && product.customisation.length > 0 && (
  <div className="mt-8 border-t border-[#E8D9C8] pt-7">
    <h2 className="serif text-2xl text-[#514438] mb-2">
      Make it yours
    </h2>

    <p className="text-xs text-[#887665] mb-6">
      Personalise this creation with your preferences.
    </p>

    <div className="space-y-5">
      {product.customisation.map((field) => (
        <div key={field.id || field.name}>
          <label className="block text-xs tracking-wider text-[#514438] mb-2">
            {field.name}
            {field.required && (
              <span className="text-red-500"> *</span>
            )}
          </label>

          {field.type === "textarea" ? (
            <textarea
              value={
                typeof customisation[field.name] === "string"
                  ? customisation[field.name] as string
                  : ""
              }
              onChange={(e) =>
                updateCustomisation(field.name, e.target.value)
              }
              placeholder={field.placeholder || ""}
              required={field.required}
              rows={3}
              className="w-full border border-[#E8D9C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A68B70]"
            />
          ) : field.type === "select" ? (
            <select
              value={
                typeof customisation[field.name] === "string"
                  ? customisation[field.name] as string
                  : ""
              }
              onChange={(e) =>
                updateCustomisation(field.name, e.target.value)
              }
              required={field.required}
              className="w-full border border-[#E8D9C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A68B70]"
            >
              <option value="">Select an option</option>
              {(field.options || []).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : field.type === "radio" ? (
            <div className="space-y-3">
              {(field.options || []).map((option) => (
                <label key={option} className="flex items-center gap-3 text-sm text-[#806D5C]">
                  <input
                    type="radio"
                    name={field.name}
                    value={option}
                    checked={customisation[field.name] === option}
                    onChange={(e) =>
                      updateCustomisation(field.name, e.target.value)
                    }
                    className="accent-[#A68B70]"
                  />
                  {option}
                </label>
              ))}
            </div>
          ) : field.type === "checkbox" ? (
            <div className="space-y-3">
              {(field.options || []).map((option) => {
                const selected = Array.isArray(customisation[field.name])
                  ? customisation[field.name] as string[]
                  : [];

                return (
                  <label key={option} className="flex items-center gap-3 text-sm text-[#806D5C]">
                    <input
                      type="checkbox"
                      checked={selected.includes(option)}
                      onChange={(e) => {
                        const updated = e.target.checked
                          ? [...selected, option]
                          : selected.filter((item) => item !== option);

                        updateCustomisation(field.name, updated);
                      }}
                      className="accent-[#A68B70]"
                    />
                    {option}
                  </label>
                );
              })}
            </div>
          ) : field.type === "date" ? (
            <input
              type="date"
              value={
                typeof customisation[field.name] === "string"
                  ? customisation[field.name] as string
                  : ""
              }
              onChange={(e) =>
                updateCustomisation(field.name, e.target.value)
              }
              required={field.required}
              className="w-full border border-[#E8D9C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A68B70]"
            />
          ) : field.type === "file" ? (
            <div className="border border-dashed border-[#D8C7B5] rounded-lg p-4">
              <input
                type="file"
                accept={field.accept || "image/*"}
                disabled
                className="w-full text-sm"
              />
              <p className="text-xs text-[#887665] mt-2">
                File uploads will be available soon. Please contact us to share your reference.
              </p>
            </div>
          ) : (
            <input
              type="text"
              value={
                typeof customisation[field.name] === "string"
                  ? customisation[field.name] as string
                  : ""
              }
              onChange={(e) =>
                updateCustomisation(field.name, e.target.value)
              }
              placeholder={field.placeholder || ""}
              required={field.required}
              className="w-full border border-[#E8D9C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#A68B70]"
            />
          )}

          {field.helpText && (
            <p className="text-xs text-[#887665] mt-2">
              {field.helpText}
            </p>
          )}
        </div>
      ))}
    </div>
  </div>
)}


            {/* Quantity */}
            <div className="mt-8">
              <label className="block text-xs tracking-widest mb-3">
                QUANTITY
              </label>

              <div className="flex items-center border border-[#E8D9C8] w-fit">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3"
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>

                <span className="px-5 text-sm">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3"
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
  type="button"
  onClick={handleAddToCart}
  disabled={!product.inStock}
  className="primary-button flex-1 justify-center disabled:opacity-50"
>
  <ShoppingBag size={16} />
  ADD TO CART
</button>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="outline-button flex-1 justify-center disabled:opacity-50"
              >
                ORDER NOW
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm text-[#806D5C] bg-[#F5EFE6] p-4">
                {message}
              </p>
            )}

            <p className="text-[10px] text-[#887665] mt-6 leading-6">
              Each creation is prepared with care. Our team will
              confirm order details and payment arrangements.
            </p>

          </div>
        </div>
      </section>
    </main>
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#FDFBF8]">
          <p className="text-sm tracking-widest text-[#806D5C]">
            LOADING PRODUCT...
          </p>
        </main>
      }
    >
      <ProductPageContent />
    </Suspense>
  );
}