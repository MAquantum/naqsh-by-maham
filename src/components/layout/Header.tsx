
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  UserRound,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [customer, setCustomer] = useState<{
    name: string;
  } | null>(null);

  const { cartCount } = useCart();

  const navLinks = [
    { name: "HOME", href: "/" },
    { name: "SHOP", href: "/#shop" },
    { name: "OUR STORY", href: "/#about" },
    { name: "CONTACT", href: "/#contact" },
  ];

  useEffect(() => {
    async function loadWishlistCount() {
      try {
        const response = await fetch("/api/account/wishlist");

        if (!response.ok) return;

        const data = await response.json();

        setWishlistCount(data.wishlist.length);
      } catch {
        console.error("Unable to load wishlist count.");
      }
    }

    loadWishlistCount();
    async function loadCustomer() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });
    
        if (!response.ok) {
          setCustomer(null);
          return;
        }
    
        const data = await response.json();
        setCustomer(data.customer);
      } catch {
        setCustomer(null);
      }
    }
    loadCustomer();
  }, []);

  return (
    <>
      <div className="bg-[#514438] text-white text-center py-2 px-3 text-[9px] sm:text-[10px] tracking-[1.5px]">
        HANDCRAFTED WITH LOVE · MADE JUST FOR YOU
      </div>

      <header className="sticky top-0 z-50 bg-[#FDFBF8]/95 backdrop-blur-md border-b border-[#E8D9C8]">
        <div className="container-main h-[76px] flex items-center justify-between">
          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <Link href="/" className="text-center md:text-left">
            <div className="serif text-[30px] sm:text-[34px] leading-none tracking-[-1px] text-[#514438]">
              Naqsh
            </div>
            <div className="text-[8px] tracking-[4px] text-[#A68B70] mt-1">
              BY MAHAM
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[10px] tracking-[1.3px] hover:text-[#A68B70] transition"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button aria-label="Search products">
              <Search size={19} strokeWidth={1.5} />
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist with ${wishlistCount} saved products`}
              className="relative"
            >
              <Heart size={19} strokeWidth={1.5} />

              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#A68B70] text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative"
            >
              <ShoppingBag size={19} strokeWidth={1.5} />

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#A68B70] text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
  href={customer ? "/account" : "/login"}
  aria-label={customer ? "My Account" : "Customer Login"}
  title={customer ? "My Account" : "Customer Login"}
  className="flex items-center gap-2 hover:text-[#A68B70] transition"
>
  <UserRound size={19} strokeWidth={1.5} />

  <span className="hidden lg:inline text-[10px] tracking-wider">
    {customer ? "MY ACCOUNT" : "LOGIN"}
  </span>
</Link>
          </div>
        </div>
        

      

        {menuOpen && (
          <nav className="md:hidden bg-[#F5EFE6] border-t border-[#E8D9C8] px-6 py-5 flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-xs tracking-[2px]"
              >
                {link.name}
              </Link>
            ))}
          </nav>
        )}
      </header>
      {customer && (
          <div className="border-t border-[#E8D9C8] px-6 py-2 text-center bg-[#F5EFE6]">
            <p className="text-xs text-[#514438]">
              Hii {customer.name.split(" ")[0]}! Welcome to Naqsh.
            </p>
          </div>
        )}
    </>
  );
}
