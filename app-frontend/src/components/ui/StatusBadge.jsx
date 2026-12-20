import { STATUS_LABEL } from "@/utils/constants.js";

// Palet dibatasi pada warna brand agar status tidak mencolok:
// - perlu tindakan : krem + cokelat
// - sedang berjalan: oranye lembut
// - selesai        : abu netral
// - batal/ditolak  : garis tipis, teks pudar
const TONE = {
  attention: "bg-abata-cream text-abata-brown",
  active: "bg-abata-orange/10 text-[#A8501A]",
  done: "bg-stone-100 text-stone-600",
  muted: "bg-white text-stone-400 ring-1 ring-inset ring-stone-200",
};

const STATUS_TONE = {
  menunggu_pembayaran: "attention",
  belum_dibayar: "attention",
  menunggu_verifikasi: "attention",
  dibayar: "active",
  diproses: "active",
  siap_kirim: "active",
  selesai: "done",
  dibatalkan: "muted",
  ditolak: "muted",
  kedaluwarsa: "muted",
};

export default function StatusBadge({ status }) {
  const tone = TONE[STATUS_TONE[status]] ?? TONE.done;
  return (
    <span
      className={`inline-flex min-w-22 items-center justify-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tone}`}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
