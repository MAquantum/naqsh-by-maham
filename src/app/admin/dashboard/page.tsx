
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ShoppingBag,
    Package,
    Users,
    TrendingUp,
    LogOut,
    LayoutDashboard,
    FolderOpen,
  } from "lucide-react";

interface Admin {
  id: string;
  name: string;
  email: string;
}

type Statistics = {
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    totalRevenue: number;
    pendingPayments: number;
    pendingOrders: number;
  };


const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function AdminDashboard() {
  const router = useRouter();

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [statistics, setStatistics] =
    useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const sessionResponse = await fetch(
          "/api/admin/auth/me",
          { cache: "no-store" }
        );

        if (!sessionResponse.ok) {
          router.replace("/admin/login");
          return;
        }

        const sessionData = await sessionResponse.json();
        setAdmin(sessionData.admin);

        const statsResponse = await fetch(
          "/api/admin/dashboard",
          { cache: "no-store" }
        );

        const statsData = await statsResponse.json();

        if (!statsResponse.ok) {
          throw new Error(
            statsData.message || "Unable to load statistics."
          );
        }

        setStatistics(statsData.statistics);
      } catch (error) {
        console.error("Dashboard loading error:", error);
        setStatsError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const dashboardCards = [
    {
      title: "Total Orders",
      value: statistics?.totalOrders.toLocaleString("en-IN") ?? "—",
      description: "All customer orders",
      icon: ShoppingBag,
    },
    {
      title: "Products",
      value: statistics?.totalProducts.toLocaleString("en-IN") ?? "—",
      description: "Products in your catalogue",
      icon: Package,
    },
    {
      title: "Customers",
      value: statistics?.totalCustomers.toLocaleString("en-IN") ?? "—",
      description: "Registered customers",
      icon: Users,
    },
    {
      title: "Revenue",
      value:
        statistics !== null
          ? formatCurrency(statistics.totalRevenue)
          : "—",
      description: "Verified payments only",
      icon: TrendingUp,
    },
  ];

  if (loading || !admin) {
    return (
      <main className="min-h-screen bg-[#F5EFE6] flex items-center justify-center">
        <p className="text-sm text-[#A68B70]">
          Loading admin dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5EFE6]">
      <header className="bg-white border-b border-[#E8D9C8]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#A68B70]">
              Naqsh by Maham
            </p>

            <h1 className="serif text-2xl text-[#514438] mt-1">
              Admin Dashboard
            </h1>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 text-sm text-[#514438] hover:text-[#A68B70] disabled:opacity-50"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <p className="text-sm text-[#A68B70]">
            Welcome back,
          </p>

          <h2 className="serif text-3xl text-[#514438] mt-1">
            {admin.name}
          </h2>

          <p className="text-sm text-[#8B7A68] mt-2">
            Manage your store, orders and customers from here.
          </p>
        </div>

        {statsError && (
          <p className="mb-5 text-sm text-red-600 bg-red-50 p-4 rounded-lg">
            {statsError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {dashboardCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white border border-[#E8D9C8] rounded-xl p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#8B7A68]">
                    {card.title}
                  </p>

                  <Icon className="w-5 h-5 text-[#A68B70]" />
                </div>

                <h3 className="text-3xl text-[#514438] mt-5 font-medium">
                  {card.value}
                </h3>

                <p className="text-xs text-[#A68B70] mt-2">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>


       
<div className="mt-10">
  <div className="mb-6">
    <p className="text-xs tracking-[0.25em] text-[#A68B70] uppercase">
      Manage your business
    </p>
    <h3 className="serif text-2xl text-[#514438] mt-2">
      Store Management
    </h3>
    <p className="text-sm text-[#8B7A68] mt-2">
      Everything you need to operate Naqsh by Maham, in one place.
    </p>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
    <Link
      href="/admin/orders"
      className="group bg-white border border-[#E8D9C8] rounded-xl p-6 hover:border-[#A68B70] transition"
    >
      <ShoppingBag className="w-7 h-7 text-[#A68B70]" />
      <h4 className="serif text-xl text-[#514438] mt-5">
        Manage Orders
      </h4>
      <p className="text-sm text-[#8B7A68] mt-2 leading-6">
        View customer orders, check customisation details and manage order processing.
      </p>
      <p className="text-xs text-[#A68B70] mt-5 group-hover:translate-x-1 transition">
        OPEN ORDERS →
      </p>
    </Link>

    <Link
      href="/admin/payments"
      className="group bg-white border border-[#E8D9C8] rounded-xl p-6 hover:border-[#A68B70] transition"
    >
      <TrendingUp className="w-7 h-7 text-[#A68B70]" />
      <h4 className="serif text-xl text-[#514438] mt-5">
        Payments & Verification
      </h4>
      <p className="text-sm text-[#8B7A68] mt-2 leading-6">
        Review submitted payments, verify cash or manual payments and track payment status.
      </p>
      <p className="text-xs text-[#A68B70] mt-5 group-hover:translate-x-1 transition">
        OPEN PAYMENTS →
      </p>
    </Link>

    <Link
      href="/admin/products"
      className="group bg-white border border-[#E8D9C8] rounded-xl p-6 hover:border-[#A68B70] transition"
    >
      <Package className="w-7 h-7 text-[#A68B70]" />
      <h4 className="serif text-xl text-[#514438] mt-5">
        Products & Inventory
      </h4>
      <p className="text-sm text-[#8B7A68] mt-2 leading-6">
        Add products, update prices, manage availability and configure customisation fields.
      </p>
      <p className="text-xs text-[#A68B70] mt-5 group-hover:translate-x-1 transition">
        MANAGE PRODUCTS →
      </p>
    </Link>

<Link
  href="/admin/categories"
  className="group bg-white border border-[#E8D9C8] rounded-xl p-6 hover:border-[#A68B70] transition"
>
  <FolderOpen className="w-7 h-7 text-[#A68B70]" />

  <h4 className="serif text-xl text-[#514438] mt-5">
    Categories & Collections
  </h4>

  <p className="text-sm text-[#8B7A68] mt-2 leading-6">
    Create collections, update category details, manage images and control their visibility in your shop.
  </p>

  <p className="text-xs text-[#A68B70] mt-5 group-hover:translate-x-1 transition">
    MANAGE CATEGORIES →
  </p>
</Link>

  </div>
</div>


        
        <div className="mt-8 text-center text-xs text-[#A68B70]">
          Naqsh by Maham · Little details. Lasting impressions.
        </div>
      </div>
    </main>
  );
}
