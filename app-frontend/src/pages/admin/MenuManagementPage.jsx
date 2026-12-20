import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import MenuTable from "@/components/admin-menu/MenuTable.jsx";
import MenuForm from "@/components/admin-menu/MenuForm.jsx";
import Spinner from "@/components/ui/Spinner.jsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog.jsx";
import {
  getAdminMenus,
  createMenu,
  updateMenu,
  deleteMenu,
} from "@/services/menuAdminApi";

const CREAM = "#FFF1E5";
const ORANGE = "#F47B20";

export default function MenuManagementPage() {
  const navigate = useNavigate();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [view, setView] = useState("list"); 
  const [editing, setEditing] = useState(null); 
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadMenus = useCallback(async () => {
    try {
      setMenus(await getAdminMenus());
      setError("");
    } catch (err) {
      setError(err.message || "Gagal memuat menu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenus();
  }, [loadMenus]);

  const categories = useMemo(
    () => [...new Set(menus.map((m) => m.category).filter(Boolean))],
    [menus]
  );

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 3000);
  };

  const openForm = (menu = null) => {
    setEditing(menu);
    setSaveError("");
    setView("form");
  };

  const closeForm = () => {
    setView("list");
    setEditing(null);
    setSaveError("");
  };

  const handleBack = () => {
    if (view === "form") closeForm();
    else navigate("/admin/orders");
  };

  const handleSave = async (values) => {
    try {
      setSaving(true);
      setSaveError("");
      if (editing) {
        await updateMenu(editing.id, values);
        showNotice("Menu berhasil diperbarui.");
      } else {
        await createMenu(values);
        showNotice("Menu berhasil ditambahkan.");
      }
      await loadMenus();
      closeForm();
    } catch (err) {
      setSaveError(err.message || "Gagal menyimpan menu.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setDeleteError("");
      const { deactivated } = await deleteMenu(toDelete.id);
      setToDelete(null);
      await loadMenus();
      showNotice(
        deactivated
          ? "Menu sudah pernah dipesan, jadi dinonaktifkan (tidak dihapus)."
          : "Menu berhasil dihapus."
      );
    } catch (err) {
      setDeleteError(err.message || "Gagal menghapus menu.");
    } finally {
      setDeleting(false);
    }
  };

  const headerTitle =
    view === "form" ? (editing ? "Ubah Menu" : "Tambah Menu") : "Kelola Menu";

  return (
    <div style={{ minHeight: "100%", backgroundColor: CREAM }}>
      <header className="sticky top-0 z-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
        {/* Header rata kiri */}
        <div className="flex items-center gap-3 px-5 py-4">
          <button
            type="button"
            onClick={handleBack}
            aria-label={view === "form" ? "Kembali ke daftar menu" : "Kembali ke daftar pesanan"}
            className="rounded p-1 hover:bg-gray-100"
          >
            <ArrowLeft size={28} strokeWidth={1.8} />
          </button>
          <h1 className="text-lg font-semibold">{headerTitle}</h1>
        </div>
      </header>

      <div className="px-5 pb-10 pt-5">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : error ? (
          <p className="py-16 text-center text-sm text-red-600">{error}</p>
        ) : view === "form" ? (
          <MenuForm
            key={editing?.id ?? "baru"}
            initial={editing}
            categories={categories}
            saving={saving}
            error={saveError}
            onSubmit={handleSave}
            onCancel={closeForm}
          />
        ) : (
          <div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => openForm()}
                className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
                style={{ backgroundColor: ORANGE }}
              >
                <Plus size={20} strokeWidth={2.5} />
                Tambah Menu
              </button>
            </div>

            {notice && (
              <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
                {notice}
              </p>
            )}

            <div className="mt-6">
              <MenuTable menus={menus} onEdit={openForm} onDelete={setToDelete} />
            </div>
          </div>
        )}
      </div>

      {/* Konfirmasi hapus (Radix Dialog) */}
      <Dialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setToDelete(null);
            setDeleteError("");
          }
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogTitle className="text-base font-semibold">Hapus menu?</DialogTitle>
          <DialogDescription className="mt-2 text-sm text-gray-600">
            &quot;{toDelete?.name}&quot; akan dihapus dari daftar menu. Kalau menu ini pernah dipesan,
            menu hanya dinonaktifkan supaya riwayat pesanan tetap utuh.
          </DialogDescription>
          {deleteError && <p className="mt-2 text-sm text-red-600">{deleteError}</p>}
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setToDelete(null);
                setDeleteError("");
              }}
              disabled={deleting}
              className="flex-1 rounded-full border border-gray-400 py-2 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 rounded-full bg-red-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {deleting ? "Menghapus..." : "Ya, hapus"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}