
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Plus,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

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

type DeliveryMethod = "HOME_DELIVERY" | "LOCAL_PICKUP";

interface PlacedOrder {
  orderNumber: string;
  paymentStatus: string;
}

const emptyAddress = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function CheckoutPage() {
  const { cart, isLoaded, cartTotal, clearCart } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("HOME_DELIVERY");

  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(emptyAddress);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] =
    useState<PlacedOrder | null>(null);

  const formatPrice = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  // Load saved addresses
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

      const savedAddresses: Address[] = data.addresses ?? [];

      setAddresses(savedAddresses);

      const defaultAddress = savedAddresses.find(
        (address) => address.isDefault
      );

      if (defaultAddress) {
        setSelectedAddress(defaultAddress.id);
      } else if (savedAddresses.length > 0) {
        setSelectedAddress(savedAddresses[0].id);
      }
    } catch {
      setError("Unable to load your saved addresses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  // Add a new delivery address
  async function handleAddAddress(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setSavingAddress(true);
    setError("");

    try {
      const response = await fetch("/api/account/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newAddress,
          isDefault: addresses.length === 0,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to save address.");
      }

      // Refresh addresses and select the newly created address.
      const savedAddress: Address = data.address;

      await loadAddresses();

      if (savedAddress?.id) {
        setSelectedAddress(savedAddress.id);
      }

      setShowNewAddress(false);
      setNewAddress(emptyAddress);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save address."
      );
    } finally {
      setSavingAddress(false);
    }
  }

  // Place order
  async function handlePlaceOrder() {
    setError("");

    if (deliveryMethod === "HOME_DELIVERY" && !selectedAddress) {
      setError("Please select a delivery address.");
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setPlacingOrder(true);

    try {
      const response = await fetch("/api/checkout/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          deliveryMethod,

          ...(deliveryMethod === "HOME_DELIVERY"
            ? { addressId: selectedAddress }
            : {}),

          notes,

          items: cart.map((item) => ({
            productSlug: item.product.slug,
            quantity: item.quantity,
            customisation: item.customisation,
          })),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to place your order."
        );
      }

      setPlacedOrder({
        orderNumber: data.order.orderNumber,
        paymentStatus: data.order.paymentStatus,
      });

      clearCart();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while placing your order."
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  // Loading screen
  if (!isLoaded || loading) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center bg-[#FDFBF8]">
        <Loader2
          className="animate-spin text-[#A68B70]"
          size={28}
        />
      </main>
    );
  }

  // Order confirmation screen
  if (placedOrder) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center bg-[#FDFBF8] px-5">
        <div className="max-w-lg w-full text-center bg-white border border-[#E8D9C8] p-8 sm:p-12">
          <div className="w-16 h-16 rounded-full bg-[#F5EFE6] flex items-center justify-center mx-auto mb-6">
            <ShoppingBag
              size={28}
              className="text-[#A68B70]"
            />
          </div>

          <p className="eyebrow mb-3">
            THANK YOU FOR CHOOSING NAQSH
          </p>

          <h1 className="serif text-3xl sm:text-4xl text-[#514438]">
            Your order is placed!
          </h1>

          <p className="text-sm text-[#806D5C] mt-4 leading-7">
            Your order has been received. Our team will contact
            you regarding payment and further details.
          </p>

          <div className="bg-[#F5EFE6] p-5 mt-7">
            <p className="text-[10px] tracking-widest text-[#806D5C]">
              ORDER NUMBER
            </p>

            <p className="text-lg font-semibold text-[#514438] mt-2">
              {placedOrder.orderNumber}
            </p>

            <p className="text-xs text-[#806D5C] mt-3">
              Payment status: {placedOrder.paymentStatus}
            </p>
          </div>

          <Link
            href="/account/orders"
            className="primary-button inline-flex justify-center mt-7"
          >
            VIEW MY ORDERS
          </Link>

          <Link
            href="/shop"
            className="block text-xs tracking-widest text-[#806D5C] mt-5"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </main>
    );
  }

  // Empty cart screen
  if (cart.length === 0) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FDFBF8] px-5 text-center">
        <ShoppingBag
          size={38}
          className="text-[#A68B70] mb-5"
        />

        <h1 className="serif text-3xl text-[#514438]">
          Your cart is empty
        </h1>

        <p className="text-sm text-[#806D5C] mt-3">
          Add something special before proceeding to checkout.
        </p>

        <Link href="/shop" className="primary-button mt-7">
          EXPLORE COLLECTIONS
        </Link>
      </main>
    );
  }

  const inputClass =
    "w-full border border-[#E8D9C8] px-4 py-3 text-sm text-[#514438] outline-none focus:border-[#A68B70] rounded-sm";

  return (
    <main className="min-h-screen bg-[#FDFBF8]">
      {/* Page heading */}
      <section className="bg-[#F5EFE6] py-12 sm:py-16">
        <div className="container-main text-center">
          <p className="eyebrow mb-3">THE FINAL DETAILS</p>

          <h1 className="serif text-4xl sm:text-5xl text-[#514438]">
            Checkout
          </h1>

          <p className="text-sm text-[#806D5C] mt-4">
            Just a few more details before your Naqsh order is placed.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-main">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-xs tracking-widest text-[#806D5C] mb-9"
          >
            <ArrowLeft size={15} />
            BACK TO BAG
          </Link>

          {error && (
            <p
              role="alert"
              className="text-sm text-red-600 mb-6"
            >
              {error}
            </p>
          )}

          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">

              {/* Delivery method */}
              <section>
                <p className="eyebrow mb-3">STEP 01</p>

                <h2 className="serif text-2xl text-[#514438] mb-5">
                  Delivery Method
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setDeliveryMethod("HOME_DELIVERY")
                    }
                    className={`border p-5 text-left transition ${
                      deliveryMethod === "HOME_DELIVERY"
                        ? "border-[#A68B70] bg-[#F5EFE6]"
                        : "border-[#E8D9C8] bg-white"
                    }`}
                  >
                    <MapPin
                      className="text-[#A68B70] mb-3"
                      size={20}
                    />

                    <p className="text-sm font-medium text-[#514438]">
                      Home Delivery
                    </p>

                    <p className="text-xs text-[#806D5C] mt-2">
                      Delivered to your address, subject to serviceability.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setDeliveryMethod("LOCAL_PICKUP")
                    }
                    className={`border p-5 text-left transition ${
                      deliveryMethod === "LOCAL_PICKUP"
                        ? "border-[#A68B70] bg-[#F5EFE6]"
                        : "border-[#E8D9C8] bg-white"
                    }`}
                  >
                    <ShoppingBag
                      className="text-[#A68B70] mb-3"
                      size={20}
                    />

                    <p className="text-sm font-medium text-[#514438]">
                      Local Pickup
                    </p>

                    <p className="text-xs text-[#806D5C] mt-2">
                      Arrange collection with our team.
                    </p>
                  </button>
                </div>
              </section>

              {/* Address selection */}
              {deliveryMethod === "HOME_DELIVERY" && (
                <section>
                  <div className="flex justify-between items-center gap-4 mb-5">
                    <div>
                      <p className="eyebrow mb-3">STEP 02</p>

                      <h2 className="serif text-2xl text-[#514438]">
                        Delivery Address
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShowNewAddress(!showNewAddress)
                      }
                      className="flex items-center gap-1 text-xs text-[#A68B70]"
                    >
                      <Plus size={15} />
                      ADD NEW
                    </button>
                  </div>

                  {addresses.length === 0 && !showNewAddress && (
                    <p className="bg-white border border-[#E8D9C8] p-6 text-sm text-[#806D5C]">
                      You haven't saved any delivery addresses yet.
                      Please add one to continue.
                    </p>
                  )}

                  <div className="space-y-3">
                    {addresses.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() =>
                          setSelectedAddress(item.id)
                        }
                        className={`w-full text-left p-5 border transition ${
                          selectedAddress === item.id
                            ? "border-[#A68B70] bg-[#F5EFE6]"
                            : "border-[#E8D9C8] bg-white"
                        }`}
                      >
                        <div className="flex justify-between gap-3">
                          <p className="text-sm font-medium text-[#514438]">
                            {item.fullName}
                          </p>

                          {item.isDefault && (
                            <span className="text-[9px] tracking-widest text-[#A68B70]">
                              DEFAULT
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#806D5C] leading-6 mt-2">
                          {item.addressLine1}
                          {item.addressLine2 &&
                            `, ${item.addressLine2}`}
                          <br />
                          {item.city}, {item.state} -{" "}
                          {item.postalCode}
                          <br />
                          {item.country}
                        </p>

                        <p className="text-xs text-[#806D5C] mt-2">
                          {item.phone}
                        </p>
                      </button>
                    ))}
                  </div>

                  {/* Add new address form */}
                  {showNewAddress && (
                    <form
                      onSubmit={handleAddAddress}
                      className="bg-white border border-[#E8D9C8] p-6 mt-5 space-y-4"
                    >
                      <h3 className="serif text-xl text-[#514438]">
                        Add Delivery Address
                      </h3>

                      <div className="grid sm:grid-cols-2 gap-4">
                        {[
                          { name: "fullName", label: "Full Name" },
                          { name: "phone", label: "Mobile Number" },
                          {
                            name: "addressLine1",
                            label: "Address Line 1",
                          },
                          {
                            name: "addressLine2",
                            label: "Address Line 2 (Optional)",
                          },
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
                              className={inputClass}
                              required={
                                field.name !== "addressLine2"
                              }
                              value={
                                newAddress[
                                  field.name as keyof typeof newAddress
                                ]
                              }
                              onChange={(event) =>
                                setNewAddress((previous) => ({
                                  ...previous,
                                  [field.name]: event.target.value,
                                }))
                              }
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={savingAddress}
                          className="bg-[#514438] text-white px-6 py-3 text-xs tracking-widest disabled:opacity-50"
                        >
                          {savingAddress
                            ? "SAVING..."
                            : "SAVE ADDRESS"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setShowNewAddress(false)
                          }
                          className="border border-[#E8D9C8] px-6 py-3 text-xs"
                        >
                          CANCEL
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Order notes */}
              <section>
                <p className="eyebrow mb-3">STEP 03</p>

                <h2 className="serif text-2xl text-[#514438] mb-5">
                  Additional Notes
                </h2>

                <textarea
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                  rows={4}
                  maxLength={1000}
                  placeholder="Any special delivery instructions or requests?"
                  className={inputClass + " resize-y"}
                />

                <p className="text-[10px] text-[#A68B70] mt-2">
                  {notes.length}/1000 characters
                </p>
              </section>
            </div>

            {/* Order summary */}
            <aside>
              <div className="bg-[#F5EFE6] p-6 sm:p-8 lg:sticky lg:top-28">
                <p className="eyebrow mb-3">
                  YOUR SELECTIONS
                </p>

                <h2 className="serif text-2xl text-[#514438] mb-6">
                  Order Summary
                </h2>

                <div className="space-y-5">
                  {cart.map((item) => (
                    <div
                      key={`${item.product.slug}-${JSON.stringify(
                        item.customisation
                      )}`}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="text-[#514438]">
                          {item.product.name}
                        </p>

                        <p className="text-xs text-[#806D5C] mt-1">
                          Quantity: {item.quantity}
                        </p>

                        {Object.entries(item.customisation)
                          .filter(([, value]) => value.trim() !== "")
                          .map(([name, value]) => (
                            <p
                              key={name}
                              className="text-[10px] text-[#806D5C] mt-1"
                            >
                              {name}: {value}
                            </p>
                          ))}
                      </div>

                      <p className="font-medium text-[#514438] whitespace-nowrap">
                      {formatPrice(
  (typeof item.product.price === "number"
    ? item.product.price
    : Number(item.product.price.replace(/[₹,\s]/g, ""))) *
    item.quantity
)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#E8D9C8] mt-6 pt-5 space-y-4">
                  <div className="flex justify-between text-sm text-[#806D5C]">
                    <span>Subtotal</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-[#806D5C]">
                    <span>Shipping</span>
                    <span>To be confirmed</span>
                  </div>

                  <div className="flex justify-between items-center pt-3">
                    <span className="serif text-xl text-[#514438]">
                      Estimated Total
                    </span>

                    <span className="font-semibold text-[#514438]">
                      {formatPrice(cartTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    placingOrder ||
                    (deliveryMethod === "HOME_DELIVERY" &&
                      !selectedAddress)
                  }
                  onClick={handlePlaceOrder}
                  className="primary-button w-full justify-center mt-8 disabled:opacity-50"
                >
                  {placingOrder ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                      PLACING ORDER...
                    </>
                  ) : (
                    <>
                      PLACE ORDER
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>

                <p className="text-center text-[10px] text-[#887665] mt-5 leading-5">
                  Payment instructions will be provided after order placement.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
