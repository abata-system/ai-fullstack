import { Pencil, Trash2 } from "lucide-react";
import { formatRupiah } from "@/utils/format.js";

const rupiah = (value) => formatRupiah(value).replace(/\s/g, "");

export default function MenuTable({ menus, onEdit, onDelete }) {
  if (menus.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Belum ada menu. Tekan "Tambah Menu" untuk menambahkan.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {menus.map((menu) => {
        const nonaktif = menu.isAvailable === false;

        return (
          <li
            key={menu.id}
            className="flex items-center gap-3 rounded-xl bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
          >
            {menu.image ? (
              <img
                src={menu.image}
                alt={menu.name}
                className={`h-16 w-24 shrink-0 rounded-lg object-cover ${
                  nonaktif ? "opacity-50" : ""
                }`}
              />
            ) : (
              <div className="h-16 w-24 shrink-0 rounded-lg bg-gray-100" />
            )}

            <div className={`min-w-0 flex-1 ${nonaktif ? "opacity-50" : ""}`}>
              <p className="truncate text-sm font-semibold">{menu.name}</p>
              <p className="mt-0.5 text-sm font-bold text-orange-500">{rupiah(menu.price)}</p>
              {nonaktif && (
                <p className="mt-0.5 text-[11px] font-semibold text-gray-600">Nonaktif</p>
              )}
            </div>

            <div className="flex shrink-0 overflow-hidden rounded-xl border border-gray-300">
              <button
                type="button"
                onClick={() => onEdit(menu)}
                aria-label={`Ubah ${menu.name}`}
                className="flex h-11 w-11 items-center justify-center hover:bg-gray-50"
              >
                <Pencil size={20} className="text-gray-600" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(menu)}
                aria-label={`Hapus ${menu.name}`}
                className="flex h-11 w-11 items-center justify-center border-l border-gray-300 hover:bg-gray-50"
              >
                <Trash2 size={20} className="text-orange-500" />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}