import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/lib/CartContext";
import AuthProvider from "@/components/AuthProvider";
import { AdminAuthProvider } from "@/lib/AdminAuthContext";

export const metadata = {
  title: "Blaqo Techstore",
  description: "Your one-stop tech shop in Nigeria",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen flex flex-col">
        <AuthProvider>
          <AdminAuthProvider>
            <CartProvider>
              <Navbar />
              <main className="max-w-6xl mx-auto px-6 py-10 w-full flex-1">
                {children}
              </main>
              <Footer />
            </CartProvider>
          </AdminAuthProvider>
        </AuthProvider>
      </body>
    </html>
  );
}