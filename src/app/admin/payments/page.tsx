
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Wallet,
  RefreshCw,
  Search,
} from "lucide-react";

interface Payment {
  id: string;
  amount: number;
  method: string;
  status: string;
  transactionId: string | null;
  proofUrl: string | null;
  createdAt: string;
  order: {
    id: string;
    orderNumber: string;
    total: number;
    customer: {
      id: string;
      name: string;
      email: string;
      phone: string;
    };
  };
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    SUBMITTED: "bg-blue-100 text-blue-800",
    VERIFIED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    REFUNDED: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function AdminPaymentsPage() {
  const router = useRouter();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const loadPayments = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
  
    try {
      const response = await fetch("/api/admin/payments", {
        cache: "no-store",
      });
  
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Unable to load payments.");
      }
  
      setPayments(data.payments);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [router]);
  async function handleVerifyPayment(payment: Payment) {
    const confirmed = window.confirm(
      `Confirm that ₹${payment.amount} has been received for order ${payment.order.orderNumber}?`
    );
  
    if (!confirmed) return;
  
    setVerifyingId(payment.id);
    setError("");
  
    try {
      const response = await fetch(
        `/api/admin/payments/${payment.id}/verify`,
        {
          method: "POST",
        }
      );
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Payment verification failed.");
      }
  
      await loadPayments();
  
      alert("Payment verified successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify payment."
      );
    } finally {
      setVerifyingId(null);
    }
  }

  useEffect(() => {
    // Initial load
    loadPayments();
  
    // Refresh payment information every 15 seconds.
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadPayments(true);
      }
    }, 15000);
  
    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadPayments]);

  const filteredPayments = useMemo(() => {
    const searchText = search.toLowerCase();

    return payments.filter((payment) => {
      return (
        payment.order.orderNumber.toLowerCase().includes(searchText) ||
        payment.order.customer.name.toLowerCase().includes(searchText) ||
        payment.order.customer.email.toLowerCase().includes(searchText) ||
        (payment.transactionId || "").toLowerCase().includes(searchText)
      );
    });
  }, [payments, search]);

  const verifiedTotal = payments
    .filter((payment) => payment.status === "VERIFIED")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const pendingCount = payments.filter(
    (payment) => payment.status === "PENDING"
  ).length;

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
              Payment Management
            </h1>
          </div>

          <button
            onClick={() => loadPayments()}
            disabled={loading}
            className="flex items-center gap-2 text-sm border border-[#E8D9C8] rounded-lg px-4 py-2 text-[#514438] hover:bg-[#F5EFE6] disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white border border-[#E8D9C8] rounded-xl p-6">
            <p className="text-sm text-[#8B7A68]">
              Total Payments
            </p>
            <h2 className="text-3xl text-[#514438] mt-3">
              {payments.length}
            </h2>
          </div>

          <div className="bg-white border border-[#E8D9C8] rounded-xl p-6">
            <p className="text-sm text-[#8B7A68]">
              Pending Payments
            </p>
            <h2 className="text-3xl text-[#514438] mt-3">
              {pendingCount}
            </h2>
          </div>

          <div className="bg-white border border-[#E8D9C8] rounded-xl p-6">
            <p className="text-sm text-[#8B7A68]">
              Verified Amount
            </p>
            <h2 className="text-2xl text-[#514438] mt-3">
              {formatCurrency(verifiedTotal)}
            </h2>
          </div>
        </div>

        <div className="relative mb-7">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A68B70]"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, customer or transaction ID..."
            className="w-full bg-white border border-[#E8D9C8] rounded-lg py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A68B70]"
          />
        </div>

        <div className="flex justify-between items-center mb-5">
          <p className="text-sm text-[#8B7A68]">
            {filteredPayments.length} payments found
          </p>
          <Wallet size={20} className="text-[#A68B70]" />
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center text-sm text-[#A68B70]">
            Loading payments...
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => loadPayments()}
              className="mt-4 text-sm underline text-[#514438]"
            >
              Try again
            </button>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Wallet
              size={35}
              className="mx-auto text-[#A68B70] mb-4"
            />
            <p className="text-[#514438] font-medium">
              No payments found
            </p>
            <p className="text-sm text-[#A68B70] mt-2">
              Payments associated with customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <div
                key={payment.id}
                className="bg-white border border-[#E8D9C8] rounded-xl p-5 sm:p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div>
                    <p className="font-semibold text-[#514438]">
                      {payment.order.orderNumber}
                    </p>

                    <p className="text-sm text-[#514438] mt-2">
                      {payment.order.customer.name}
                    </p>

                    <p className="text-xs text-[#8B7A68] mt-1">
                      {payment.order.customer.email}
                    </p>

                    <p className="text-xs text-[#8B7A68] mt-1">
                      {payment.order.customer.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#8B7A68]">
                      Payment Method
                    </p>
                    <p className="text-sm text-[#514438] mt-1">
                      {payment.method}
                    </p>

                    <p className="text-xs text-[#8B7A68] mt-2">
                      {new Date(payment.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xl font-semibold text-[#514438]">
                      {formatCurrency(payment.amount)}
                    </p>

                    <p className="text-xs text-[#8B7A68] mt-1">
                      Order total: {formatCurrency(payment.order.total)}
                    </p>

                    <div className="mt-2">
  <StatusBadge status={payment.status} />
</div>

{payment.method === "MANUAL" &&
  ["PENDING", "SUBMITTED"].includes(payment.status) && (
    <button
      onClick={() => handleVerifyPayment(payment)}
      disabled={verifyingId === payment.id}
      className="mt-3 bg-[#514438] hover:bg-[#3E342B] text-white text-xs px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
    >
      {verifyingId === payment.id
        ? "Verifying..."
        : "Verify Payment"}
    </button>
  )}
                  </div>
                </div>

                {(payment.transactionId || payment.proofUrl) && (
                  <div className="border-t border-[#E8D9C8] mt-5 pt-4 space-y-2">
                    {payment.transactionId && (
                      <p className="text-sm text-[#8B7A68]">
                        Transaction ID: {payment.transactionId}
                      </p>
                    )}

                    {payment.proofUrl && (
                      <a
                        href={payment.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[#A68B70] underline"
                      >
                        View payment proof
                      </a>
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
