import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/layout/Navbar";
import FAQChat from "@/components/ui/FAQChat";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "BookBazaar – Premium Online Book Store",
  description: "Discover, buy and enjoy books with BookBazaar",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#0f0f13] text-[#e8e8f0] min-h-screen antialiased">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</main>
            <FAQChat />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
