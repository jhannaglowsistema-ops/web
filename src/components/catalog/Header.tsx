import { useState } from "react";
import { useStore } from "@nanostores/react";
import { cartCount } from "@/stores/cart";
import { config } from "@/config";
import CartDrawer from "./CartDrawer";

export default function Header() {
  const count = useStore(cartCount);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <a href="/" className="flex items-center gap-2">
            <span className="text-lg font-semibold tracking-tight text-gray-900">
              {config.storeName}
            </span>
          </a>

          <nav className="hidden items-center gap-8 sm:flex">
            <a href="/" className="text-sm text-gray-500 transition-colors hover:text-gray-900">
              Inicio
            </a>
            <a href="/catalogo" className="text-sm text-gray-500 transition-colors hover:text-gray-900">
              Catálogo
            </a>
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 sm:hidden"
              aria-label="Menú"
            >
              {menuOpen ? (
                <span className="text-base">✕</span>
              ) : (
                <span className="text-base">☰</span>
              )}
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100"
              aria-label="Carrito"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-gray-100 px-4 py-2 sm:hidden">
            <nav className="flex flex-col gap-1">
              <a
                href="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-gray-500 transition-colors hover:bg-gray-50"
              >
                Inicio
              </a>
              <a
                href="/catalogo"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-gray-500 transition-colors hover:bg-gray-50"
              >
                Catálogo
              </a>
            </nav>
          </div>
        )}
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
