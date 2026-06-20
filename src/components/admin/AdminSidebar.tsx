import { useState } from "react";
import { config } from "@/config";

interface Props {
  currentPath: string;
}

export default function AdminSidebar({ currentPath }: Props) {
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/admin/orders", label: "Órdenes", icon: "📋" },
    { href: "/admin/products", label: "Productos", icon: "📦" },
    { href: "/admin/categories", label: "Categorías", icon: "🏷️" },
    { href: "/admin/hero", label: "Portada", icon: "🎨" },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    window.location.href = "/admin";
  }

  const isActive = (href: string) =>
    currentPath === href || currentPath.startsWith(href + "/");

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-admin-accent text-lg font-bold text-white">
            {config.storeName.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Panel Admin</p>
            <p className="text-xs text-gray-400">{config.storeName}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive(link.href)
                ? "bg-admin-accent text-white"
                : "text-gray-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span>{link.icon}</span>
            {link.label}
          </a>
        ))}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
        >
          <span>🛍️</span>
          Ver Catálogo
        </a>
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-red-500/20 hover:text-red-300"
        >
          <span>🚪</span>
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl bg-admin-sidebar text-white shadow-lg lg:hidden"
        aria-label="Menú"
      >
        {open ? "✕" : "☰"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 h-full w-64 bg-admin-sidebar transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}
      </aside>
    </>
  );
}
