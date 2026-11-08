
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ArrowLeft, ShoppingBag } from "lucide-react";

interface OrderItem {
  id: string;
  productName: string;
  productSlug: string;
  unitPrice: string;
  quantity: number;
  customisation: Record<string, string> | null;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  createdAt: string;
  items: OrderItem[];
  cancelledAt?: string | null;
cancelledBy?: string | null;
cancellationReason?: string | null;
refundRequired?: boolean;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let isFetching = false;
  
    async function loadOrders(silent = false) {
      if (isFetching) return;
  
      isFetching = true;
  
      try {
        const response = await fetch("/api/account/orders", {
          cache: "no-store",
        });
  
        const data = await response.json();
  
        if (response.status === 401) {
          window.location.href = "/login";
          return;
        }
  
        if (!response.ok) {
          throw new Error(data.message || "Unable to load orders.");
        }
  
        if (isMounted) {
          setOrders(data.orders);
        }
      } catch {
        if (isMounted && !silent) {
          setError("Unable to load your orders. Please try again.");
        }
      } finally {
        isFetching = false;
  
        if (isMounted && !silent) {
          setLoading(false);
        }
      }
    }
  
    // Initial load
    void loadOrders();
  
    // Refresh order and payment status every 15 seconds.
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadOrders(true);
      }
    }, 15000);
  
    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

async function handleCancelOrder(order: Order) {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?`
    );
  
    if (!confirmed) return;
  
    setCancellingId(order.id);
  
    try {
      const response = await fetch(
        `/api/account/orders/${order.id}/cancel`,
        {
          method: "POST",
        }
      );
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel order.");
      }
  
      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id
            ? { ...item, status: "CANCELLED" }
            : item
        )
      );
  
      window.alert("Your order has been cancelled successfully.");
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to cancel your order."
      );
    } finally {
      setCancellingId(null);
    }
  }
  

  function statusClass(status: string) {
    switch (status) {
      case "DELIVERED":
      case "VERIFIED":
        return "bg-green-50 text-green-700";
      case "CANCELLED":
      case "REJECTED":
        return "bg-red-50 text-red-600";
      default:
        return "bg-[#F5EFE6] text-[#8B715A]";
    }
  }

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

        <div className="mb-10">
          <p className="text-[10px] tracking-[0.3em] text-[#B99A65] mb-3">
            YOUR NAQSH JOURNEY
          </p>
          <h1 className="serif text-4xl text-[#514438]">
            My Orders
          </h1>
          <p className="text-sm text-[#8B8178] mt-3">
            All your purchases, together in one place.
          </p>
        </div>

        {loading ? (
          <p className="text-center py-20 text-[#8B8178]">
            Loading your orders...
          </p>
        ) : error ? (
          <div className="bg-white p-8 text-center">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-12 text-center">
            <ShoppingBag
              size={38}
              className="mx-auto text-[#A68B70] mb-5"
            />
            <h2 className="serif text-2xl text-[#514438]">
              No orders yet
            </h2>
            <p className="text-sm text-[#8B8178] mt-3">
              Your beautiful Naqsh journey starts here.
            </p>
            <Link
              href="/shop"
              className="inline-block mt-7 bg-[#514438] text-white px-8 py-3 text-xs tracking-widest"
            >
              EXPLORE COLLECTIONS
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div key={order.id} className="bg-white p-6 shadow-sm">

                <div className="flex flex-wrap justify-between gap-4 border-b border-[#F0E8DF] pb-5">
                  <div>
                    <p className="text-xs text-[#A68B70] tracking-widest">
                      ORDER ID
                    </p>
                    <h3 className="text-sm font-medium text-[#514438] mt-2">
                      {order.orderNumber}
                    </h3>
                    <p className="text-xs text-[#A0968C] mt-2">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-col items-start sm:items-end gap-2">
                    <span className={`px-3 py-1 text-[10px] tracking-wider ${statusClass(order.status)}`}>
                      {order.status.replaceAll("_", " ")}
                    </span>
                    <span className={`px-3 py-1 text-[10px] tracking-wider ${statusClass(order.paymentStatus)}`}>
                      PAYMENT: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="py-5 space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id}>
                      <div className="flex justify-between gap-4">
                        <div>
                          <p className="text-sm text-[#514438]">
                            {item.productName}
                          </p>
                          <p className="text-xs text-[#A0968C] mt-1">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="text-sm text-[#514438]">
                          ₹{(
                            Number(item.unitPrice) * item.quantity
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>

                      {item.customisation &&
                        Object.entries(item.customisation).map(([key, value]) => (
                          <p key={key} className="text-xs text-[#8B8178] mt-2">
                            {key}: {value}
                          </p>
                        ))}
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#F0E8DF] pt-5 flex justify-between items-center">
                  <span className="text-sm text-[#8B8178]">
                    Order Total
                  </span>
                  <span className="serif text-xl text-[#514438]">
                    ₹{Number(order.total).toLocaleString("en-IN")}
                  </span>
                </div>

{/* Cancellation Information */}
{order.status === "CANCELLED" && (
  <div className="mt-5 bg-red-50 border border-red-200 rounded-lg p-4">
    <p className="text-sm font-semibold text-red-800">
      This order has been cancelled.
    </p>
    {order.cancelledAt && (
      <p className="text-xs text-red-700 mt-2">
        Cancelled on:{" "}
        {new Date(order.cancelledAt).toLocaleString("en-IN")}
      </p>
    )}
    {order.cancelledBy && (
      <p className="text-xs text-red-700 mt-1">
        Cancelled by: {order.cancelledBy}
      </p>
    )}
    {order.cancellationReason && (
      <p className="text-xs text-red-700 mt-1">
        Reason: {order.cancellationReason}
      </p>
    )}
    {order.refundRequired && (
      <p className="text-sm font-semibold text-red-800 mt-2">
        A refund is required. Please contact us for assistance.
      </p>
    )}
  </div>
)}

{/* Customer Cancellation Button */}
{order.status !== "CANCELLED" &&
  order.status !== "DELIVERED" &&
  ["PENDING", "SUBMITTED"].includes(order.paymentStatus) && (
    <div className="mt-5 pt-4 border-t border-[#F0E8DF]">
      <button
        onClick={() => handleCancelOrder(order)}
        disabled={cancellingId === order.id}
        className="text-sm text-red-600 border border-red-200 px-5 py-2.5 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
      >
        {cancellingId === order.id
          ? "Cancelling..."
          : "Cancel Order"}
      </button>
    </div>
  )}


              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
