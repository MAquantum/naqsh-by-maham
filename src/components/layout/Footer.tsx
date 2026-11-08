
import { Camera, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#514438] text-white pt-16 pb-8">
      <div className="container-main">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">

          <div>
            <h2 className="serif text-4xl italic">Naqsh</h2>

            <p className="text-[9px] tracking-[4px] text-[#B99A65] mt-2">
              BY MAHAM
            </p>

            <p className="text-xs text-[#E8D9C8] leading-6 mt-5">
              Thoughtfully crafted gifts, made to make
              every moment memorable.
            </p>
          </div>

          <div>
            <h3 className="text-xs tracking-widest text-[#B99A65] mb-5">
              QUICK LINKS
            </h3>

            <div className="flex flex-col gap-3 text-xs text-[#E8D9C8]">
              <a href="#home">Home</a>
              <a href="#shop">Shop</a>
              <a href="#collections">Collections</a>
              <a href="#about">Our Story</a>
            </div>
          </div>

          <div>
            <h3 className="text-xs tracking-widest text-[#B99A65] mb-5">
              CUSTOMER CARE
            </h3>

            <div className="flex flex-col gap-3 text-xs text-[#E8D9C8]">
              <a href="tel:+918368576105">Contact Us</a>
              
              <a href="mailto:mahamf1555@gmail.com">Mail Us</a>
              
            </div>
          </div>

          <div>
            <h3 className="text-xs tracking-widest text-[#B99A65] mb-5">
              STAY CONNECTED
            </h3>

            <p className="text-xs text-[#E8D9C8] leading-6">
              Follow us for new creations and little
              glimpses of the Naqsh journey.
            </p>

            <div className="flex gap-4 mt-5">
              <a href="https://www.instagram.com/artistic_ash7" aria-label="Instagram">
                <Camera size={19} />
              </a>

              
            </div>
          </div>

        </div>

        <div className="border-t border-white/20 mt-14 pt-7 text-center">
          <p className="serif italic text-lg text-[#E8D9C8]">
            Little details. Lasting impressions.
          </p>
          <p className="text-[12px] text-[#B99A65] mt-5 tracking-widest">
          Made and Managed by Mohammad Amaan. </p>

          <p className="text-[11px] text-[#B99A65] mt-5 tracking-widest">
          © 2026 NAQSH BY MAHAM. ALL RIGHTS RESERVED.          </p>
          
          <Link
  href="/admin/login"
  className="inline-block mt-5 text-[9px] tracking-[2px] text-white/40 hover:text-[#B99A65] transition"
>
  ADMIN LOGIN
</Link>
        </div>
      </div>
    </footer>
  );
}
