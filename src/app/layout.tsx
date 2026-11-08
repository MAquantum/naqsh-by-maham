import type { Metadata } from "next";
import "./globals.css";

import Providers from "@/components/layout/Providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Naqsh by Maham | Gifts Made with Meaning",
  description:
    "Discover beautifully handcrafted customised gifts, calligraphy, resin art and Quran gift sets at Naqsh by Maham.",
  applicationName: "Naqsh by Maham",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}