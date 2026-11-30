import { useMemo, useState } from "react";
import { Minus, Plus, UserRound } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge.jsx";
import { formatRupiah } from "@/utils/format.js";

const rupiah = (value) => formatRupiah(value).replace(/\s/g, "");
const MAX_QTY = 99;

const inputClass =
  "w-full rounded-xl border border-gray-700 bg-white px-4 py-3 text-sm outline-none placeholder:text-gray-500 focus:border-orange-500";

export default function OfflineOrderForm({ menus, submitting = false, error = "", onSubmit }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [qty, setQty] = useState({});
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});

  // Kelompokkan menu per kategori
  const groups = useMemo(() => {
    const map = new Map();
    menus.forEach((m) => {
      const key = m.category || "Menu";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    });
    return [...map.entries()];
  }, [menus]);

  const selected = menus
    .filter((m) => (qty[m.id] || 0) > 0)
    .map((m) => ({ ...m, qty: qty[m.id] }));

  const total = selected.reduce((sum, m) => sum + m.price * m.qty, 0);

  const ubahQty = (id, delta) =>
    setQty((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(MAX_QTY, (prev[id] || 0) + delta)),
    }));

  const validate = () => {
    const e = {};
    // Cukup salah satu: nama atau nomor telepon
    if (!name.trim() && !phone.trim()) {
      e.contact = "Isi nama atau nomor telepon.";
    }
    if (phone.trim() && !/^[0-9+\-\s]{8,20}$/.test(phone.trim())) {
      e.phone = "Nomor telepon tidak valid.";
    }
    if (selected.length === 0) e.items = "Pilih minimal satu menu.";
    return e;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    onSubmit({
      customerName: name.trim(),
      phone: phone.trim(),
      note: note.trim(),
      items: selected.map((m) => ({ menuId: m.id, qty: m.qty })),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Data pelanggan */}
      <h2 className="text-base font-semibold">Nama pelanggan</h2>
      <p className="mb-3 mt-0.5 text-xs text-gray-600">
        Isi salah satu: nama atau nomor telepon.
      </p>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nama pelanggan"
        aria-label="Nama pelanggan"
        className={inputClass}
      />

      <input
        type="tel"
        inputMode="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Nomor telepon"
        aria-label="Nomor telepon"
        className={`${inputClass} mt-3`}
      />
      {errors.contact && <p className="mt-1 text-xs text-red-600">{errors.contact}</p>}
      {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}

      {/* Kotak pelanggan: muncul setelah nama / nomor diisi */}
      {(name.trim() || phone.trim()) && (
        <div
          className="mt-4 flex items-stretch rounded-xl bg-white"
          style={{ border: "1.5px solid #111111" }}
        >
          <div
            className="flex items-center justify-center px-4 py-3"
            style={{ borderRight: "1.5px solid #111111" }}
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: "#111111", color: "#FFFFFF" }}
            >
              <UserRound size={20} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col justify-center px-4 py-3">
            <div className="truncate text-sm font-semibold">{name.trim() || "-"}</div>
            <div className="mt-0.5 text-[10px] text-gray-800">{phone.trim() || "-"}</div>
          </div>
        </div>
      )}

      {/* Menu */}
      <h2 className="mb-1 mt-7 text-base font-semibold">Menu</h2>
      {groups.length === 0 && (
        <p className="py-6 text-center text-sm text-gray-500">Belum ada menu.</p>
      )}

      {groups.map(([kategori, items]) => (
        <section key={kategori} className="mt-3">
          <h3 className="text-base font-semibold text-orange-500">{kategori}</h3>
          <div className="-mx-5 mt-2 flex snap-x scroll-pl-5 gap-3 overflow-x-auto px-5 pb-3 pt-1 md:gap-4 [&::-webkit-scrollbar]:hidden scrollbar-none">
            {items.map((menu) => {
              const jumlah = qty[menu.id] || 0;
              const habis = menu.isAvailable === false;

              return (
                <div
                  key={menu.id}
                  className={`w-35 shrink-0 snap-start rounded-xl bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.15)] sm:w-55 lg:w-70 ${
                    habis ? "opacity-50" : ""
                  }`}
                >
                  {menu.image ? (
                    <img
                      src={menu.image}
                      alt={menu.name}
                      className="aspect-4/3 w-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="aspect-4/3 w-full rounded-lg bg-gray-100" />
                  )}

                  <p className="mt-2 text-sm font-semibold leading-tight">{menu.name}</p>
                  <p className="mt-0.5 text-sm font-bold text-orange-500">
                    {rupiah(menu.price)}
                  </p>

                  <div className="mt-2">
                    {habis ? (
                      <p className="py-1 text-center text-xs font-semibold text-gray-500">
                        Habis
                      </p>
                    ) : jumlah === 0 ? (
                      <button
                        type="button"
                        onClick={() => ubahQty(menu.id, 1)}
                        className="w-full rounded-full border border-orange-500 py-1 text-xs font-semibold text-orange-500"
                      >
                        Tambah
                      </button>
                    ) : (
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => ubahQty(menu.id, -1)}
                          aria-label={`Kurangi ${menu.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-400"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="text-sm font-semibold">{jumlah}</span>
                        <button
                          type="button"
                          onClick={() => ubahQty(menu.id, 1)}
                          aria-label={`Tambah ${menu.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-white"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {/* Ringkasan pesanan */}
      <div
        className="mt-4 rounded-xl bg-white px-4 py-4"
        style={{ border: "1px solid #9CA3AF" }}
      >
        {selected.length === 0 ? (
          <p className="text-center text-[13px] text-gray-500">Belum ada menu dipilih.</p>
        ) : (
          <ul className="space-y-2.5">
            {selected.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 text-[13px]">
                <span>
                  {m.name} x{m.qty}
                </span>
                <span className="shrink-0">{rupiah(m.price * m.qty)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {errors.items && <p className="mt-1 text-xs text-red-600">{errors.items}</p>}

      {/* Catatan */}
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Catatan (opsional)"
        aria-label="Catatan"
        rows={2}
        className={`${inputClass} mt-4 resize-none`}
      />

      {/* Total */}
      <div className="mt-6 flex items-center justify-between">
        <span className="text-base font-semibold">Total</span>
        <span className="text-base font-bold">{rupiah(total)}</span>
      </div>

      {/* Status pembayaran: pesanan offline otomatis dibayar */}
      <div className="mt-4 flex items-center justify-between">
        <span className="text-base font-semibold">Status pembayaran</span>
        <StatusBadge status="dibayar" />
      </div>

      {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 w-full rounded-xl py-3.5 text-base font-semibold text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] disabled:opacity-60"
        style={{ backgroundColor: "#F47B20" }}
      >
        {submitting ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}