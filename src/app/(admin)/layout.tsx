import Link from "next/link";

const navItems = [
  { href: "/dashboard", label: "Inicio", icon: "◉" },
  { href: "/dashboard/services", label: "Servicios", icon: "✂" },
  { href: "/dashboard/schedule", label: "Horario", icon: "◷" },
  { href: "/dashboard/planner", label: "Planificador", icon: "▤" },
  { href: "/dashboard/appointments", label: "Citas", icon: "▦" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-stone-50 flex">
      <aside className="w-64 bg-stone-900 text-stone-100 flex flex-col shrink-0">
        <div className="p-6 border-b border-stone-700">
          <Link href="/dashboard">
            <h1 className="text-xl font-semibold tracking-tight">✂ Tressly</h1>
            <p className="text-stone-400 text-sm mt-1">Panel de gestión</p>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-stone-300 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-700">
          <p className="text-stone-500 text-xs">Tressly v0.1</p>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto p-8">{children}</div>
      </main>
    </div>
  );
}