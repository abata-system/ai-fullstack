import { useLayoutEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  HelpCircle,
  Home,
  Menu,
  MessageCircle,
  ShoppingBasket,
  UserRound,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  SheetContent,
} from '../ui/Dialog';
import HelpGuideDialog from '../ui/HelpGuideDialog';

const CustomerLayout = () => {
  const { totalQty } = useCart();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useLayoutEffect(() => {
    if (pathname !== '/') return;

    const target = Number(sessionStorage.getItem('menuScroll')) || 0;
    const save = () => sessionStorage.setItem('menuScroll', window.scrollY);
    let tries = 0;
    let timer;

    const restore = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      if (maxScroll >= target || tries >= 40) {
        window.scrollTo({ top: target, behavior: 'instant' });
        window.addEventListener('scroll', save);
        return;
      }

      tries += 1;
      timer = setTimeout(restore, 50);
    };

    restore();

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', save);
    };
  }, [pathname]);

  const navClass = ({ isActive }) =>
    `relative p-2 ${isActive ? 'text-[#F36F21]' : 'text-[#3D251C]/60'}`;

  return (
    <div className="min-h-screen bg-[#FFF0DF]">
      {/* HEADER */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#FFF0DF] px-4 py-3 shadow-sm">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/images/logo/logo-abata.png"
            alt="Abata"
            className="h-9 w-9 object-contain"
          />
          <span className="text-sm font-bold text-[#F36F21]">Surabaya</span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Panduan pemesanan"
            onClick={() => setHelpOpen(true)}
            className="p-2 text-[#3D251C]"
          >
            <HelpCircle size={23} />
          </button>
          <button
            type="button"
            aria-label="Buka menu"
            onClick={() => setMenuOpen(true)}
            className="p-2 text-[#3D251C]"
          >
            <Menu size={26} />
          </button>
        </div>
      </header>

      {/* ISI HALAMAN */}
      <div className="pb-20">
        <Outlet />
      </div>

      {/* DRAWER MENU (Radix Dialog) */}
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="bg-[#FFF0DF] p-0">
          <div className="flex items-center justify-between border-b border-orange-200/70 px-5 py-4">
            <DialogTitle className="text-sm font-bold text-abata-ink">Menu</DialogTitle>
            <DialogDescription className="sr-only">
              Akses panduan pemesanan dan halaman login admin.
            </DialogDescription>
            <DialogClose aria-label="Tutup menu" className="p-1 text-abata-ink">
              <X size={20} />
            </DialogClose>
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setHelpOpen(true);
            }}
            className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-orange-100/60"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-abata-orange text-white">
              <HelpCircle size={18} />
            </span>
            <span className="text-base font-medium text-[#111111]">Cara memesan</span>
          </button>

          <Link
            to="/admin/login"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 px-5 py-4 hover:bg-orange-100/60"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7A3B1D] text-white">
              <UserRound size={20} />
            </span>
            <span className="text-base font-medium text-[#111111]">Login admin</span>
          </Link>
        </SheetContent>
      </Dialog>

      {/* PANDUAN PEMESANAN */}
      <HelpGuideDialog open={helpOpen} onOpenChange={setHelpOpen} role="customer" />

      {/* BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t bg-white py-2">
        <NavLink to="/" end aria-label="Home" className={navClass}>
          <Home size={26} />
        </NavLink>

        <NavLink to="/cart" aria-label="Keranjang" className={navClass}>
          <ShoppingBasket size={26} />
          {totalQty > 0 && (
            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F36F21] px-1 text-[10px] font-bold text-white">
              {totalQty}
            </span>
          )}
        </NavLink>

        <NavLink to="/track" aria-label="Pesanan" className={navClass}>
          <ClipboardList size={26} />
        </NavLink>

        <NavLink to="/chat" aria-label="Tanya AI" className={navClass}>
          <MessageCircle size={26} />
        </NavLink>
      </nav>
    </div>
  );
};

export default CustomerLayout;
