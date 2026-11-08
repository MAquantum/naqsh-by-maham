
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Package,
  MapPin,
  UserRound,
  Heart,
  LogOut,
  ChevronRight,
} from "lucide-react";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export default function AccountPage() {
  const router = useRouter();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAccount() {
      try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();
        setCustomer(data.customer);
      } catch {
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    loadAccount();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F5EFE6] flex items-center justify-center">
        <p className="serif text-xl text-[#514438]">
          Loading your account...
        </p>
      </main>
    );
  }

  if (!customer) return null;

  const menuItems = [
    {
      title: "My Orders",
      description: "View and track your purchases",
      icon: Package,
      href: "/account/orders",
    },
    {
      title: "Saved Addresses",
      description: "Manage your delivery addresses",
      icon: MapPin,
      href: "/account/addresses",
    },
    {
      title: "My Profile",
      description: "Manage your personal information",
      icon: UserRound,
      href: "/account/profile",
    },
    {
      title: "Wishlist",
      description: "Your saved favourite products",
      icon: Heart,
      href: "/wishlist",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5EFE6] py-12 px-4">
      <div className="max-w-4xl mx-auto">

        <div className="text-center mb-10">
          <Link href="/">
            <h1 className="serif text-4xl text-[#514438]">Naqsh</h1>
            <p className="text-[10px] tracking-[0.4em] text-[#A68B70] mt-2">
              BY MAHAM
            </p>
          </Link>

          <h2 className="serif text-3xl text-[#514438] mt-10">
            My Account
          </h2>

          <p className="text-sm text-[#8B8178] mt-2">
            Welcome back, {customer.name}.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 shadow-sm mb-6">
          <p className="text-xs tracking-widest text-[#B99A65] mb-4">
            ACCOUNT DETAILS
          </p>

          <h3 className="serif text-2xl text-[#514438]">
            {customer.name}
          </h3>

          <p className="text-sm text-[#8B8178] mt-2">
            {customer.email}
          </p>

          <p className="text-sm text-[#8B8178] mt-1">
            {customer.phone}
          </p>
        </div>

        <div className="bg-white shadow-sm divide-y divide-[#F0E8DF]">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex items-center gap-4 p-5 hover:bg-[#FCFAF7] transition"
              >
                <div className="w-11 h-11 bg-[#F5EFE6] flex items-center justify-center">
                  <Icon size={20} className="text-[#A68B70]" />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm text-[#514438] font-medium">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#A0968C] mt-1">
                    {item.description}
                  </p>
                </div>

                <ChevronRight size={18} className="text-[#A68B70]" />
              </Link>
            );
          })}
        </div>

        <button
          onClick={handleLogout}
          className="mt-6 flex items-center justify-center gap-2 w-full border border-[#A68B70] text-[#514438] py-4 text-xs tracking-widest hover:bg-white transition"
        >
          <LogOut size={16} />
          SIGN OUT
        </button>

      </div>
    </main>
  );
}
