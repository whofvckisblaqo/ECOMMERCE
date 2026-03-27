import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div>
            <h2 className="text-xl font-extrabold text-indigo-600 mb-3">
              Blaqo Techstore 🛒
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              The best tech accessories delivered to your door anywhere in Nigeria.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-bold text-gray-800 mb-4">Shop</h3>
            <ul className="flex flex-col gap-2">
              {["Products", "Cart", "Checkout"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${item.toLowerCase()}`}
                    className="text-gray-400 text-sm hover:text-indigo-600 transition-colors duration-200"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-bold text-gray-800 mb-4">Account</h3>
            <ul className="flex flex-col gap-2">
              {[
                { label: "Login", href: "/login" },
                { label: "Sign Up", href: "/signup" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-gray-400 text-sm hover:text-indigo-600 transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-gray-800 mb-4">Contact</h3>
            <ul className="flex flex-col gap-2 text-gray-400 text-sm">
              <li>📍 Enugu, Nigeria</li>
              <li>📧 hello@blaqo.com</li>
              <li>📞 +234 801 234 5678</li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} Blaqo Techstore. All rights reserved.
          </p>
         
        </div>

      </div>
    </footer>
  );
}