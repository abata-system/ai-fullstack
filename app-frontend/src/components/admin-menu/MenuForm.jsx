import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { validateMenu } from "@/schemas/menuSchema.js";
import { formatRupiah } from "@/utils/format.js";

const ORANGE = "#F47B20";
const MAX_FILE_MB = 5;

const inputClass =
  "w-full rounded-xl border border-gray-700 bg-white px-4 py-3 text-sm outline-none placeholder:text-gray-500 focus:border-orange-500";

// Baca file gambar lalu kecilkan (maks 600px) supaya ringan disimpan
const bacaGambar = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File gambar tidak valid."));
      img.onload = () => {
        const skala = Math.min(1, 600 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * skala);
        canvas.height = Math.round(img.height * skala);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export default function MenuForm({
  initial = null,
  categories = [],
  saving = false,
  error = "",
  onSubmit,
  onCancel,
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [available, setAvailable] = useState(initial ? initial.isAvailable !== false : true);
  const [errors, setErrors] = useState({});

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "File harus berupa gambar." }));
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: `Ukuran foto maksimal ${MAX_FILE_MB} MB.` }));
      return;
    }

    try {
      setImage(await bacaGambar(file));
      setErrors((prev) => ({ ...prev, image: "" }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: err.message }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const e = validateMenu({ name, price, category });
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    onSubmit({
      name: name.trim(),
      price: Number(price),
      category: category.trim(),
      image,
      isAvailable: available,
    });
  };

  const labelClass = "mb-2 block text-base font-semibold";

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Foto */}
      <span className={labelClass}>Foto menu</span>
      <div className="relative w-60">
        <label className="flex aspect-4/3 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-400 bg-white">
          {image ? (
            <img src={image} alt="Foto menu" className="h-full w-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm text-gray-500">
              <ImagePlus size={32} />
              Pilih foto
            </span>
          )}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        {image && (
          <button
            type="button"
            onClick={() => setImage("")}
            aria-label="Hapus foto"
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow"
          >
            <X size={18} />
          </button>
        )}
      </div>
      {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image}</p>}

      {/* Nama */}
      <label htmlFor="menu-name" className={`${labelClass} mt-6`}>
        Nama menu
      </label>
      <input
        id="menu-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Contoh: Dada"
        className={inputClass}
      />
      {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}

      {/* Harga */}
      <label htmlFor="menu-price" className={`${labelClass} mt-6`}>
        Harga
      </label>
      <input
        id="menu-price"
        type="text"
        inputMode="numeric"
        value={price}
        onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
        placeholder="Contoh: 23000"
        className={inputClass}
      />
      {Number(price) > 0 && (
        <p className="mt-1 text-xs text-gray-600">{formatRupiah(Number(price)).replace(/\s/g, "")}</p>
      )}
      {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}

      {/* Kategori */}
      <label htmlFor="menu-category" className={`${labelClass} mt-6`}>
        Kategori
      </label>
      <input
        id="menu-category"
        type="text"
        list="menu-category-list"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        placeholder="Contoh: Paket Nasi Kebuli"
        className={inputClass}
      />
      <datalist id="menu-category-list">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}

      {/* Ketersediaan */}
      <div className="mt-6 flex items-center justify-between">
        <div>
          <span className="text-base font-semibold">Menu tersedia</span>
          <p className="text-xs text-gray-600">
            {available ? "Tampil dan bisa dipesan" : "Ditandai habis di katalog"}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={available}
          aria-label="Menu tersedia"
          onClick={() => setAvailable((v) => !v)}
          className={`relative h-7 w-12 rounded-full transition-colors ${
            available ? "bg-green-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
              available ? "left-5.5" : "left-0.5"
            }`}
          />
        </button>
      </div>

      {error && <p className="mt-6 text-center text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="mt-8 w-full rounded-xl py-3.5 text-base font-semibold text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] disabled:opacity-60"
        style={{ backgroundColor: ORANGE }}
      >
        {saving ? "Menyimpan..." : "Simpan"}
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="mt-3 w-full rounded-xl border border-gray-400 bg-white py-3.5 text-base font-semibold text-gray-800 disabled:opacity-60"
      >
        Batal
      </button>
    </form>
  );
}