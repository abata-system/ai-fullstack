import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ClipboardCheck,
  HelpCircle,
  LogOut,
  Menu,
  MessageSquareText,
  ShoppingBasket,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  SheetContent,
} from "@/components/ui/Dialog.jsx";
import HelpGuideDialog from "@/components/ui/HelpGuideDialog.jsx";

const BROWN = "#6B3416";
const ORANGE = "#F47B20";
const FONT = '"Poppins", system-ui, sans-serif';

const NAV = [
  { to: "/admin/orders", label: "Pesanan", icon: ShoppingBasket, end: true },
  { to: "/admin/analitik", label: "Analitik pesanan", icon: BarChart3 },
  { to: "/admin/ai", label: "Antrean AI", icon: MessageSquareText },
  { to: "/admin/orders/offline", label: "Input pesanan offline", icon: ClipboardCheck },
  { to: "/admin/menu", label: "Kelola menu", icon: UtensilsCrossed },
];

function Brand() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="px-4 pb-6 pt-8 text-center">
      {logoError ? (
        <div
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full font-bold text-white"
          style={{ backgroundColor: ORANGE, fontFamily: FONT }}
        >
          äbata
        </div>
      ) : (
        <img
          src="/images/logo/logo-abata.png"
          alt="Abata Saudi Fried Chicken"
          className="mx-auto block h-24 w-24 rounded-full object-cover"
          onError={() => setLogoError(true)}
        />
      )}
      <p className="mt-3 text-[13px] font-semibold" style={{ color: ORANGE }}>
        Surabaya
      </p>
      <p className="mt-0.5 text-[11px] leading-snug" style={{ color: ORANGE }}>
        Jl. Medokan Asri Bar. IV, Kec. Rungkut
      </p>
    </div>
  );
}

function SidebarContent({ onNavigate, onOpenHelp, onRequestLogout, logoutActive }) {
  return (
    <div
      className="flex h-full flex-col overflow-y-auto text-white"
      style={{ backgroundColor: BROWN, fontFamily: FONT }}
    >
      <Brand />

      <nav className="mt-2 flex flex-1 flex-col">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex h-14 w-full items-center gap-3.5 px-6 text-[15px] font-medium transition-colors ${
                isActive ? "bg-abata-orange text-white" : "text-white hover:bg-white/10"
              }`
            }
          >
            <Icon size={22} strokeWidth={1.8} className="shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onOpenHelp();
          }}
          className="flex h-14 w-full cursor-pointer items-center gap-3.5 px-6 text-left text-[15px] font-medium text-white hover:bg-white/10"
        >
          <HelpCircle size={22} strokeWidth={1.8} className="shrink-0" />
          <span>Panduan admin</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onRequestLogout();
          }}
          className={`flex h-14 w-full cursor-pointer items-center gap-3.5 px-6 text-left text-[15px] font-medium text-white transition-colors ${
            logoutActive ? "bg-abata-orange" : "hover:bg-white/10"
          }`}
        >
          <LogOut size={22} strokeWidth={1.8} className="shrink-0" />
          <span>Keluar</span>
        </button>
      </nav>
    </div>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div
      className="flex h-dvh w-full flex-col overflow-hidden bg-white md:flex-row"
      style={{ fontFamily: FONT }}
    >
      {/* Topbar khusus ponsel */}
      <div
        className="flex items-center justify-between px-4 py-3 text-white md:hidden"
        style={{ backgroundColor: BROWN }}
      >
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Buka menu admin"
          className="rounded-lg p-1.5 hover:bg-white/10"
        >
          <Menu size={24} />
        </button>
        <span className="text-sm font-semibold">Admin Abata</span>
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          aria-label="Buka panduan admin"
          className="rounded-lg p-1.5 hover:bg-white/10"
        >
          <HelpCircle size={22} />
        </button>
      </div>

      {/* Sidebar desktop */}
      <aside className="hidden h-full w-[260px] shrink-0 md:block lg:w-[280px]">
        <SidebarContent
          onOpenHelp={() => setShowHelp(true)}
          onRequestLogout={() => setShowLogoutConfirm(true)}
          logoutActive={showLogoutConfirm}
        />
      </aside>

      {/* Drawer sidebar ponsel (Radix Dialog) */}
      <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="p-0" style={{ backgroundColor: BROWN }}>
          <DialogTitle className="sr-only">Menu Navigasi Admin</DialogTitle>
          <DialogDescription className="sr-only">
            Pilih halaman pengelolaan pesanan, analitik, antrean AI, atau menu.
          </DialogDescription>
          <DialogClose
            aria-label="Tutup menu admin"
            className="absolute right-3 top-3 rounded-lg p-1.5 text-white hover:bg-white/10"
          >
            <X size={20} />
          </DialogClose>
          <SidebarContent
            onNavigate={() => setMobileMenuOpen(false)}
            onOpenHelp={() => setShowHelp(true)}
            onRequestLogout={() => setShowLogoutConfirm(true)}
            logoutActive={showLogoutConfirm}
          />
        </SheetContent>
      </Dialog>

      <main className="min-w-0 flex-1 overflow-y-auto bg-white">
        <Outlet />
      </main>

      {/* Panduan admin */}
      <HelpGuideDialog open={showHelp} onOpenChange={setShowHelp} role="admin" />

      {/* Konfirmasi logout (Radix Dialog) */}
      <Dialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <DialogContent className="max-w-[340px] p-6 text-center">
          <DialogTitle className="text-lg font-semibold text-abata-ink">
            Anda yakin ingin keluar?
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-stone-500">
            Sesi login admin akan diakhiri pada perangkat ini.
          </DialogDescription>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleConfirmLogout}
              className="flex-1 rounded-lg bg-abata-orange py-2.5 text-sm font-semibold text-white hover:bg-abata-orange-dark"
            >
              Ya
            </button>
            <DialogClose className="flex-1 rounded-lg border border-stone-300 bg-white py-2.5 text-sm font-semibold text-abata-ink hover:bg-stone-50">
              Tidak
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
