
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  ShoppingBag,
  RefreshCw,
  Package,
} from "lucide-react";

interface OrderItem {
  id: string;
  productName: string;
  productSlug: string;
  unitPrice: number;
  quantity: number;
  customisation: Record<string, unknown> | null;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface Payment {
  id: string;
  amount: number;
  method: string;
  status: string;
  transactionId: string | null;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  deliveryMethod: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  shippingName: string | null;
  shippingPhone: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  notes: string | null;
createdAt: string;
cancelledAt: string | null;
cancelledBy: string | null;
cancellationReason: string | null;
refundRequired: boolean;
  customer: Customer;
  items: OrderItem[];
  payments: Payment[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    PROCESSING: "bg-purple-100 text-purple-800",
    SHIPPED: "bg-indigo-100 text-indigo-800",
    DELIVERED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    VERIFIED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    SUBMITTED: "bg-blue-100 text-blue-800",
    REFUNDED: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
  
    try {
      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
      });
  
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }
  
      setOrders(data.orders);
  
      // Keep the expanded order details synchronized.
      setSelectedOrder((previous) =>
        previous
          ? data.orders.find(
              (order: Order) => order.id === previous.id
            ) ?? null
          : null
      );
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [router]);

async function handleCancelOrder(order: Order) {
    const refundWarning =
      order.paymentStatus === "VERIFIED"
        ? "\n\nPayment is already verified. A refund will be required."
        : "";
  
    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?${refundWarning}`
    );
  
    if (!confirmed) return;
  
    setCancellingId(order.id);
  
    try {
      const response = await fetch(
        `/api/admin/orders/${order.id}/cancel`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason: "Cancelled by admin",
          }),
        }
      );
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel order.");
      }
  
      const updatedOrder = {
        ...order,
        status: "CANCELLED",
        cancelledAt: new Date().toISOString(),
        cancelledBy: "ADMIN",
        cancellationReason: "Cancelled by admin",
        refundRequired: data.refundRequired,
      };
  
      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id ? updatedOrder : item
        )
      );
  
      setSelectedOrder((previous) =>
        previous?.id === order.id ? updatedOrder : previous
      );
  
      window.alert(
        data.refundRequired
          ? "Order cancelled. A refund is required."
          : "Order cancelled successfully."
      );
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setCancellingId(null);
    }
  }
  

  useEffect(() => {
    // Initial load
    loadOrders();
  
    // Automatically refresh every 15 seconds.
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadOrders(true);
      }
    }, 15000);
  
    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase();
  
      return (
        order.orderNumber.toLowerCase().includes(searchText) ||
        order.customer.name.toLowerCase().includes(searchText) ||
        order.customer.email.toLowerCase().includes(searchText)
      );
    });
  }, [orders, search]);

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
              Order Management
            </h1>
          </div>

          <button
  onClick={() => loadOrders()}
  disabled={loading}
  className="flex items-center gap-2 text-sm border border-[#E8D9C8] rounded-lg px-4 py-2 text-[#514438] hover:bg-[#F5EFE6] disabled:opacity-50"
>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row gap-4 mb-7">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A68B70]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order number, customer or email..."
              className="w-full bg-white border border-[#E8D9C8] rounded-lg py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A68B70]"
            />
          </div>

          
        </div>

        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-[#8B7A68]">
            {filteredOrders.length} orders found
          </p>

          <ShoppingBag size={20} className="text-[#A68B70]" />
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center text-sm text-[#A68B70]">
            Loading orders...
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
  onClick={() => loadOrders()}
  className="mt-4 text-sm underline text-[#514438]"
>
              Try again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Package
              size={35}
              className="mx-auto text-[#A68B70] mb-4"
            />
            <p className="text-[#514438] font-medium">
              No orders found
            </p>
            <p className="text-sm text-[#A68B70] mt-2">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-[#E8D9C8] rounded-xl p-5 sm:p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h3 className="font-semibold text-[#514438]">
                        {order.orderNumber}
                      </h3>
                      <StatusBadge status={order.status} />
                    </div>

                    <p className="text-sm text-[#514438]">
                      {order.customer.name}
                    </p>

                    <p className="text-xs text-[#8B7A68] mt-1">
                      {order.customer.email} · {order.customer.phone}
                    </p>

                    <p className="text-xs text-[#A68B70] mt-2">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="lg:text-right">
                    <p className="text-xl font-semibold text-[#514438]">
                      {formatCurrency(order.total)}
                    </p>

                    <p className="text-xs text-[#8B7A68] mt-1">
                      {order.items.length} product line(s)
                    </p>

                    <div className="mt-2">
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setSelectedOrder(
                        selectedOrder?.id === order.id ? null : order
                      )
                    }
                    className="outline-button text-sm px-4 py-2"
                  >
                    {selectedOrder?.id === order.id
                      ? "Hide Details"
                      : "View Details"}
                  </button>
                </div>

                {selectedOrder?.id === order.id && (
                  <div className="border-t border-[#E8D9C8] mt-5 pt-5 space-y-5">
                    <div>
                      <h4 className="text-sm font-semibold text-[#514438] mb-3">
                        Ordered Products
                      </h4>

                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between gap-4 py-2 text-sm"
                        >
                          <div>
                            <p className="text-[#514438]">
                              {item.productName} × {item.quantity}
                            </p>

                            {item.customisation &&
                              Object.entries(item.customisation).map(
                                ([key, value]) => (
                                  <p
                                    key={key}
                                    className="text-xs text-[#8B7A68] mt-1"
                                  >
                                    {key}:{" "}
                                    {typeof value === "string"
                                      ? value
                                      : JSON.stringify(value)}
                                  </p>
                                )
                              )}
                          </div>

                          <p className="text-[#514438] whitespace-nowrap">
                            {formatCurrency(
                              item.unitPrice * item.quantity
                            )}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-semibold text-[#514438] mb-2">
                          Delivery Information
                        </h4>

                        <p className="text-sm text-[#8B7A68]">
                          {order.deliveryMethod.replaceAll("_", " ")}
                        </p>

                        {order.shippingName && (
                          <p className="text-sm text-[#8B7A68] mt-1">
                            {order.shippingName}
                          </p>
                        )}

                        {order.shippingPhone && (
                          <p className="text-sm text-[#8B7A68] mt-1">
                            {order.shippingPhone}
                          </p>
                        )}

                        {order.addressLine1 && (
                          <p className="text-sm text-[#8B7A68] mt-1">
                            {[
                              order.addressLine1,
                              order.addressLine2,
                              order.city,
                              order.state,
                              order.postalCode,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-[#514438] mb-2">
                          Payment Information
                        </h4>

                        {order.payments.map((payment) => (
                          <div key={payment.id} className="mb-2">
                            <p className="text-sm text-[#8B7A68]">
                              {payment.method} · {formatCurrency(payment.amount)}
                            </p>
                            <StatusBadge status={payment.status} />
                          </div>
                        ))}

                        <p className="text-sm text-[#514438] mt-3">
                          Subtotal: {formatCurrency(order.subtotal)}
                        </p>

                        <p className="text-sm text-[#514438]">
                          Delivery: {formatCurrency(order.deliveryFee)}
                        </p>

                        <p className="font-semibold text-[#514438] mt-1">
                          Total: {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>

                    {order.notes && (
                      <div>
                        <h4 className="text-sm font-semibold text-[#514438] mb-1">
                          Customer Notes
                        </h4>
                        <p className="text-sm text-[#8B7A68]">
                          {order.notes}
                        </p>
                      </div>
                    )}

{/* Cancellation Information */}
{order.status === "CANCELLED" && (
  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
    <h4 className="font-semibold text-red-800 text-sm">
      Order Cancelled
    </h4>
    <p className="text-sm text-red-700 mt-2">
      Cancelled by: {order.cancelledBy || "Unknown"}
    </p>
    {order.cancelledAt && (
      <p className="text-sm text-red-700 mt-1">
        Date: {new Date(order.cancelledAt).toLocaleString("en-IN")}
      </p>
    )}
    {order.cancellationReason && (
      <p className="text-sm text-red-700 mt-1">
        Reason: {order.cancellationReason}
      </p>
    )}
    {order.refundRequired && (
      <p className="text-sm font-semibold text-red-800 mt-2">
        Refund required — payment has not been automatically refunded.
      </p>
    )}
  </div>
)}

{/* Admin Cancellation Action */}
{order.status !== "CANCELLED" &&
  order.status !== "DELIVERED" && (
    <div className="border-t border-[#E8D9C8] pt-4">
      <button
        onClick={() => handleCancelOrder(order)}
        disabled={cancellingId === order.id}
        className="bg-red-600 hover:bg-red-700 text-white text-sm px-5 py-2.5 rounded-lg disabled:opacity-50"
      >
        {cancellingId === order.id
          ? "Cancelling..."
          : "Cancel Order"}
      </button>
    </div>
  )}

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
