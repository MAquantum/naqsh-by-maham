
"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const {
    cart,
    isLoaded,
    updateQuantity,
    removeFromCart,
    cartTotal,
  } = useCart();

  const formatPrice = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  if (!isLoaded) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FDFBF8]">
        <p className="text-sm text-[#806D5C]">
          Loading your cart...
        </p>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-[#FDFBF8] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <ShoppingBag
            size={42}
            strokeWidth={1}
            className="mx-auto text-[#A68B70]"
          />

          <p className="eyebrow mt-6">
            YOUR SHOPPING BAG
          </p>

          <h1 className="serif text-3xl sm:text-4xl text-[#514438] mt-3">
            Your cart is waiting.
          </h1>

          <p className="text-sm text-[#806D5C] mt-4 leading-7">
            It looks like you haven't added anything yet.
            Explore our collections and find something special.
          </p>

          <Link href="/shop" className="primary-button inline-flex mt-8">
            EXPLORE COLLECTIONS
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFBF8]">

      {/* Page heading */}
      <section className="bg-[#F5EFE6] py-12 sm:py-16">
        <div className="container-main text-center">
          <p className="eyebrow mb-3">
            ALMOST YOURS
          </p>

          <h1 className="serif text-4xl sm:text-5xl text-[#514438]">
            Your Shopping Bag
          </h1>

          <p className="text-sm text-[#806D5C] mt-4">
            Review your beautiful selections before checkout.
          </p>
        </div>
      </section>

      {/* Cart content */}
      <section className="section-padding">
        <div className="container-main grid lg:grid-cols-3 gap-10">

          {/* Cart items */}
          <div className="lg:col-span-2">

            <div className="flex justify-between items-center border-b border-[#E8D9C8] pb-4 mb-6">
              <h2 className="serif text-2xl text-[#514438]">
                Your Items
              </h2>

              <p className="text-xs text-[#806D5C]">
                {cart.reduce((total, item) => total + item.quantity, 0)} items
              </p>
            </div>

            <div className="space-y-7">
              {cart.map((item) => (
                <article
                  key={`${item.product.slug}-${JSON.stringify(item.customisation)}`}
                  className="flex gap-4 sm:gap-6 border-b border-[#E8D9C8] pb-7"
                >

                  {/* Product image */}
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="w-28 sm:w-36 shrink-0 aspect-[4/5] overflow-hidden bg-[#E8D9C8]"
                  >
                    <div
                      className="w-full h-full bg-cover bg-center"
                      style={{
                        backgroundImage: `url('${item.product.image}')`,
                      }}
                    />
                  </Link>

                  {/* Product information */}
                  <div className="flex-1 min-w-0">

                    <p className="text-[9px] tracking-widest text-[#A68B70]">
                      {item.product.category}
                    </p>

                    <Link href={`/product/${item.product.slug}`}>
                      <h3 className="serif text-base sm:text-xl text-[#514438] mt-2">
                        {item.product.name}
                      </h3>
                    </Link>

                    <p className="text-sm font-semibold text-[#514438] mt-2">
                      {item.product.price}
                    </p>

                    {/* Customisation details */}
                    {Object.entries(item.customisation).some(
                      ([, value]) => value.trim() !== ""
                    ) && (
                      <div className="mt-3 text-xs text-[#806D5C] space-y-1">
                        {Object.entries(item.customisation)
                          .filter(([, value]) => value.trim() !== "")
                          .map(([name, value]) => (
                            <p key={name}>
                              <span className="font-medium">{name}:</span>{" "}
                              {value}
                            </p>
                          ))}
                      </div>
                    )}

                    {/* Quantity and remove */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mt-5">

                      <div className="flex items-center border border-[#E8D9C8]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.slug,
                              item.quantity - 1,
                              item.customisation
                            )
                          }
                          disabled={item.quantity <= 1}
                          className="p-2 disabled:opacity-30"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>

                        <span className="px-3 text-xs">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.slug,
                              item.quantity + 1,
                              item.customisation
                            )
                          }
                          className="p-2"
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            item.product.slug,
                            item.customisation
                          )
                        }
                        className="flex items-center gap-2 text-[10px] tracking-wider text-[#A16D61] hover:text-red-700"
                      >
                        <Trash2 size={14} />
                        REMOVE
                      </button>
                    </div>

                    <p className="text-right text-xs font-semibold text-[#514438] mt-4">
                      Item total:{" "}
                      {formatPrice(
  (typeof item.product.price === "number"
    ? item.product.price
    : Number(item.product.price.replace(/[₹,\s]/g, ""))) *
  item.quantity
)}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs tracking-widest text-[#806D5C] mt-8 hover:text-[#A68B70]"
            >
              <ArrowLeft size={15} />
              CONTINUE SHOPPING
            </Link>
          </div>

          {/* Order summary */}
          <aside className="lg:col-span-1">
            <div className="bg-[#F5EFE6] p-6 sm:p-8 sticky top-28">

              <p className="eyebrow mb-3">
                YOUR ORDER
              </p>

              <h2 className="serif text-2xl text-[#514438] mb-7">
                Order Summary
              </h2>

              <div className="flex justify-between text-sm text-[#806D5C] py-4 border-b border-[#E8D9C8]">
                <span>Subtotal</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>

              <div className="flex justify-between text-sm text-[#806D5C] py-4 border-b border-[#E8D9C8]">
                <span>Shipping</span>
                <span>Calculated later</span>
              </div>

              <div className="flex justify-between items-center mt-6">
                <span className="serif text-xl text-[#514438]">
                  Estimated Total
                </span>

                <span className="text-lg font-semibold text-[#514438]">
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <p className="text-[10px] leading-5 text-[#887665] mt-3">
                Shipping charges will be confirmed based on your delivery location.
              </p>

              <Link
                href="/checkout"
                className="primary-button w-full justify-center mt-8"
              >
                PROCEED TO CHECKOUT
                <ArrowRight size={15} />
              </Link>

              <p className="text-center text-[9px] tracking-wider text-[#887665] mt-5">
                MADE WITH LOVE · NAQSH BY MAHAM
              </p>
            </div>
          </aside>

        </div>
      </section>
    </main>
  );
}
