
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

import type { Product } from "@/data/homepage";

interface WishlistItem {
  id: string;
  productSlug: string;
  product: Product;
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const { addToCart } = useCart();

  async function loadWishlist() {
    try {
      const response = await fetch("/api/account/wishlist");

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load wishlist.");
      }

      setItems(data.wishlist);
    } catch {
      setMessage("Unable to load your wishlist. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWishlist();
  }, []);

  async function removeItem(productSlug: string) {
    setRemoving(productSlug);
    setMessage("");

    try {
      const response = await fetch("/api/account/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove product.");
      }

      setItems((previous) =>
        previous.filter((item) => item.productSlug !== productSlug)
      );

      setMessage("Product removed from your wishlist.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to remove product."
      );
    } finally {
      setRemoving(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center bg-[#F5EFE6]">
        <Loader2 className="animate-spin text-[#A68B70]" size={28} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5EFE6] py-14 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <Heart size={28} className="mx-auto text-[#A68B70] mb-4" />

          <p className="text-[10px] tracking-[0.3em] text-[#B99A65] mb-3">
            YOUR COLLECTION
          </p>

          <h1 className="serif text-4xl md:text-5xl text-[#514438]">
            My Wishlist
          </h1>

          <p className="text-sm text-[#8B8178] mt-4">
            The little things you loved and saved for later.
          </p>
        </div>

        {message && (
          <p role="status" className="text-sm text-center text-[#8B715A] mb-6">
            {message}
          </p>
        )}

        {items.length === 0 ? (
          <div className="bg-white py-16 px-6 text-center">
            <Heart size={40} className="mx-auto text-[#D7C4B0] mb-5" />

            <h2 className="serif text-2xl text-[#514438]">
              Your wishlist is empty
            </h2>

            <p className="text-sm text-[#8B8178] mt-3 mb-7">
              Save your favourite pieces and find them here whenever you return.
            </p>

            <Link href="/shop" className="primary-button inline-block">
              EXPLORE COLLECTION
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#8B8178] mb-6">
              {items.length} saved {items.length === 1 ? "item" : "items"}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {items.map(({ product, productSlug }) => (
                <div key={productSlug} className="bg-white group">
                  <Link
                    href={`/product/${productSlug}`}
                    className="block overflow-hidden"
                  >
                    <div className="aspect-square bg-[#E8D9C8] overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </Link>

                  <div className="p-3 md:p-4">
                    <p className="text-[9px] tracking-widest text-[#A68B70]">
                      {product.category}
                    </p>

                    <Link href={`/product/${productSlug}`}>
                      <h3 className="serif text-base md:text-lg text-[#514438] mt-2">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-sm text-[#514438] mt-2 font-medium">
                      {product.price}
                    </p>

                    <div className="flex flex-col gap-2 mt-4">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() =>
                          addToCart(product, 1, {})
                        }
                        className="w-full bg-[#514438] text-white py-2.5 text-[10px] tracking-widest disabled:opacity-50"
                      >
                        <ShoppingBag size={13} className="inline mr-2" />
                        {product.inStock ? "ADD TO BAG" : "OUT OF STOCK"}
                      </button>

                      <button
                        type="button"
                        disabled={removing === productSlug}
                        onClick={() => removeItem(productSlug)}
                        className="w-full border border-[#E8D9C8] text-[#8B8178] py-2.5 text-[10px] tracking-widest hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={13} className="inline mr-2" />
                        {removing === productSlug ? "REMOVING..." : "REMOVE"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
