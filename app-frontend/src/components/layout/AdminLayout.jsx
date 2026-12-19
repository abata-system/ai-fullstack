import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ClipboardCheck,
  LogOut,
  ShoppingBasket,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BROWN = "#6B3416";
const ORANGE = "#F47B20";
const FONT = '"Poppins", system-ui, sans-serif';

const SIDEBAR_WIDTH = "280px"; 

const NAV = [
  { to: "/admin/orders", label: "Pesanan", icon: ShoppingBasket, end: true },
  { to: "/admin/analitik", label: "Analitik pesanan", icon: BarChart3 },
  { to: "/admin/orders/offline", label: "Input pesanan offline", icon: ClipboardCheck },
  { to: "/admin/menu", label: "Kelola menu", icon: UtensilsCrossed },
];

const baseItemStyle = {
  display: "flex",
  alignItems: "center",
  gap: "14px", 
  width: "100%",
  height: "60px", 
  padding: "0 24px", 
  boxSizing: "border-box",
  border: "none",
  borderRadius: 0,
  margin: 0,
  textAlign: "left",
  textDecoration: "none",
  cursor: "pointer",
  color: "#FFFFFF",
  fontFamily: FONT,
  fontSize: "15px", 
  fontWeight: 500,
  lineHeight: 1.2,
};

const itemStyle = (active) => ({
  ...baseItemStyle,
  backgroundColor: active ? ORANGE : "transparent",
});

const iconBoxStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "24px",
  height: "24px",
  flexShrink: 0,
};

const modalButtonStyle = {
  flex: 1,
  height: "44px",
  border: "none",
  borderRadius: "8px",
  backgroundColor: ORANGE,
  color: "#FFFFFF",
  fontFamily: FONT,
  fontSize: "18px",
  fontWeight: 600,
  cursor: "pointer",
};

function Brand() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div style={{ padding: "40px 16px 24px", textAlign: "center" }}>
      {logoError ? (
        <div
          style={{
            width: "100px", 
            height: "100px",
            margin: "0 auto",
            borderRadius: "9999px",
            backgroundColor: ORANGE,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            fontWeight: 700,
          }}
        >
          äbata
        </div>
      ) : (
        <img
          src="/images/logo/logo-abata.png"
          alt="Abata Saudi Fried Chicken"
          style={{
            width: "100px", 
            height: "100px",
            margin: "0 auto",
            borderRadius: "9999px",
            objectFit: "cover",
            display: "block",
          }}
          onError={() => setLogoError(true)}
        />
      )}
      <p
        style={{
          margin: "14px 0 0",
          fontFamily: FONT,
          fontSize: "13px", 
          fontWeight: 600,
          color: ORANGE,
        }}
      >
        Surabaya
      </p>
      <p
        style={{
          margin: "2px 0 0",
          fontFamily: FONT,
          fontSize: "11px", 
          lineHeight: 1.4,
          color: ORANGE,
        }}
      >
        Jl. Medokan Asri Bar. IV, Kec. Rungkut
      </p>
    </div>
  );
}

function LogoutConfirmModal({ onConfirm, onCancel }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-title"
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "340px",
          boxSizing: "border-box",
          padding: "28px 24px",
          borderRadius: "20px",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
          fontFamily: FONT,
        }}
      >
        <h2
          id="logout-title"
          style={{
            margin: 0,
            textAlign: "center",
            fontSize: "20px",
            fontWeight: 600,
            color: "#000000",
          }}
        >
          Anda yakin ingin keluar?
        </h2>

        <div style={{ display: "flex", gap: "16px", marginTop: "24px" }}>
          <button type="button" onClick={onConfirm} style={modalButtonStyle}>
            Ya
          </button>
          <button type="button" onClick={onCancel} style={modalButtonStyle}>
            Tidak
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100%",
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
        fontFamily: FONT,
      }}
    >
      <aside
        style={{
          width: SIDEBAR_WIDTH, 
          flexShrink: 0,
          height: "100vh",
          backgroundColor: BROWN,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        <Brand />

        <nav style={{ display: "flex", flexDirection: "column", marginTop: "8px" }}>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              style={({ isActive }) => itemStyle(isActive)}
            >
              <span style={iconBoxStyle}>
                <Icon size={24} strokeWidth={1.8} /> 
              </span>
              <span>{label}</span>
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            style={itemStyle(showLogoutConfirm)}
          >
            <span style={iconBoxStyle}>
              <LogOut size={24} strokeWidth={1.8} /> 
            </span>
            <span>Keluar</span>
          </button>
        </nav>
      </aside>

      <main
        style={{
          flex: 1,
          minWidth: 0,
          height: "100vh",
          overflowY: "auto",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Outlet />
      </main>

      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={handleConfirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
    </div>
  );
}