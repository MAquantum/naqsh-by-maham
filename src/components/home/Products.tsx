
"use client";

import { useEffect, useState } from "react";
import { Heart, ArrowRight } from "lucide-react";
import Link from "next/link";
import { products } from "@/data/homepage";
import SectionHeading from "./SectionHeading";

export default function Products() {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    async function loadWishlist() {
      try {
        const response = await fetch("/api/account/wishlist");

        if (!response.ok) return;

        const data = await response.json();

        setWishlist(
          data.wishlist.map(
            (item: { productSlug: string }) => item.productSlug
          )
        );
      } catch {
        console.error("Unable to load wishlist.");
      }
    }

    loadWishlist();
  }, []);

  async function toggleWishlist(productSlug: string) {
    if (saving) return;

    const isSaved = wishlist.includes(productSlug);
    setSaving(productSlug);

    try {
      const response = await fetch("/api/account/wishlist", {
        method: isSaved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug }),
      });

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to update wishlist.");
        return;
      }

      setWishlist((previous) =>
        isSaved
          ? previous.filter((slug) => slug !== productSlug)
          : [...previous, productSlug]
      );
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <section id="shop" className="section-padding bg-[#F5EFE6]">
      <div className="container-main">
        <SectionHeading
          eyebrow="THE NAQSH EDIT"
          title="Made to be cherished"
          subtitle="Discover pieces crafted with thought, patience and love."
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6">
          {products.map((product) => {
            const isSaved = wishlist.includes(product.slug);

            return (
              <article key={product.name} className="group">
                <div className="relative overflow-hidden bg-[#E8D9C8] aspect-[4/5]">
                  <div
                    className="absolute inset-0 bg-cover bg-center image-hover"
                    style={{
                      backgroundImage: `url('${product.image}')`,
                    }}
                  />

                  <span className="absolute top-2 left-2 bg-white/90 px-2 py-1 text-[8px] tracking-wider">
                    {product.label}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.slug)}
                    disabled={saving === product.slug}
                    className="absolute top-2 right-2 bg-white/90 rounded-full p-2 disabled:opacity-50"
                    aria-label={
                      isSaved
                        ? `Remove ${product.name} from wishlist`
                        : `Add ${product.name} to wishlist`
                    }
                    aria-pressed={isSaved}
                  >
                    <Heart
                      size={15}
                      className={
                        isSaved
                          ? "fill-red-500 text-red-500"
                          : "text-[#514438]"
                      }
                    />
                  </button>
                </div>

                <p className="text-[8px] sm:text-[9px] tracking-[1.5px] text-[#A68B70] mt-4">
                  {product.category}
                </p>

                <h3 className="serif text-sm sm:text-base mt-1 leading-snug">
                  {product.name}
                </h3>

                <p className="text-sm font-semibold mt-2">
                  {product.price}
                </p>

                <Link
                  href={`/product/${product.slug}`}
                  className="mt-3 w-full border border-[#A68B70] py-2 text-[9px] tracking-widest hover:bg-[#514438] hover:text-white transition flex items-center justify-center"
                >
                  VIEW PRODUCT
                </Link>
              </article>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <a href="/shop" className="outline-button">
            EXPLORE ALL COLLECTIONS <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
