import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Save, Truck, Tag, Plus, Trash2, X, ImagePlus, ClipboardList, LogOut, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { MobileShell } from "@/components/MobileShell";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/admin";
import { useCatalog } from "@/lib/catalog";
import { CATEGORIES, PRODUCTS, type Category, type Product } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Pasar Segar" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user, loading } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const [tab, setTab] = useState<"produk" | "ongkir" | "pesanan">("produk");
  const load = useCatalog((s) => s.load);

  useEffect(() => { load(); }, [load]);

  if (loading || checking) {
    return <MobileShell hideNav><div className="flex justify-center pt-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div></MobileShell>;
  }
  if (!user) return <Navigate to="/auth" />;
  if (!isAdmin) {
    return (
      <MobileShell hideNav>
        <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
          <div className="flex items-center gap-2 px-4 py-3">
            <Link to="/akun" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
            <h1 className="flex-1 text-center font-semibold text-base">Admin</h1>
            <div className="w-7" />
          </div>
        </header>
        <div className="p-8 text-center text-sm text-muted-foreground">
          Akses ditolak. Hanya admin.
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell hideNav>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/akun" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="flex-1 text-center font-semibold text-base">Admin Panel</h1>
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm("Keluar dari admin?")) return;
              const { error } = await supabase.from("user_roles").delete().eq("user_id", user.id).eq("role", "admin");
              if (error) { toast.error(error.message); return; }
              window.location.assign("/akun");
            }}
            className="flex items-center gap-1 rounded-full bg-secondary/10 px-3 py-1.5 text-xs font-bold text-secondary"
          >
            <LogOut className="h-3.5 w-3.5" />Keluar
          </button>
        </div>
        <Link to="/admin-chat" className="mx-4 mb-2 flex items-center justify-center gap-1.5 rounded-xl bg-primary-soft py-2 text-sm font-semibold text-primary">
          <MessageCircle className="h-4 w-4" />Balas chat customer
        </Link>
        <div className="flex gap-2 px-4 pb-3">
          <button onClick={() => setTab("produk")} className={`relative flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "produk" ? "text-primary-foreground" : "bg-white border border-border text-foreground"}`}>
            {tab === "produk" && (
              <motion.span
                layoutId="admin-tab-pill"
                className="absolute inset-0 rounded-xl bg-primary"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <Tag className="relative z-10 h-4 w-4" />
            <span className="relative z-10">Harga</span>
          </button>
          <button onClick={() => setTab("ongkir")} className={`relative flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "ongkir" ? "text-primary-foreground" : "bg-white border border-border text-foreground"}`}>
            {tab === "ongkir" && (
              <motion.span
                layoutId="admin-tab-pill"
                className="absolute inset-0 rounded-xl bg-primary"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <Truck className="relative z-10 h-4 w-4" />
            <span className="relative z-10">Ongkir</span>
          </button>
          <button onClick={() => setTab("pesanan")} className={`relative flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "pesanan" ? "text-primary-foreground" : "bg-white border border-border text-foreground"}`}>
            {tab === "pesanan" && (
              <motion.span
                layoutId="admin-tab-pill"
                className="absolute inset-0 rounded-xl bg-primary"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <ClipboardList className="relative z-10 h-4 w-4" />
            <span className="relative z-10">Pesanan</span>
          </button>
        </div>
      </header>

      <div key={tab} className="rise">
        {tab === "produk" ? <ProdukAdmin /> : tab === "ongkir" ? <OngkirAdmin /> : <PesananAdmin />}
      </div>
    </MobileShell>
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function ProdukAdmin() {
  const overrides = useCatalog((s) => s.overrides);
  const customProducts = useCatalog((s) => s.customProducts);
  const setOverride = useCatalog((s) => s.setOverride);
  const addProduct = useCatalog((s) => s.addProduct);
  const removeProduct = useCatalog((s) => s.removeProduct);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // State form tambah produk
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("sayuran");
  const [weight, setWeight] = useState("1 kg");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("20");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const resetForm = () => {
    setName("");
    setCategory("sayuran");
    setWeight("1 kg");
    setPrice("");
    setStock("20");
    setDescription("");
    setImageUrl("");
    setImagePreview("");
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran gambar maksimal 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
        setImageUrl("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!trimmedName) {
      toast.error("Nama produk wajib diisi");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Harga harus lebih dari 0");
      return;
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      toast.error("Stok tidak valid");
      return;
    }

    const fallbackImage = CATEGORIES.find((c) => c.id === category)?.image ?? CATEGORIES[0].image;
    const baseSlug = slugify(trimmedName) || "produk";
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const newProduct: Product = {
      id: `custom-${uniqueSuffix}`,
      slug: `${baseSlug}-${uniqueSuffix}`,
      name: trimmedName,
      weight: weight.trim() || "1 pcs",
      price: numericPrice,
      rating: 5.0,
      reviews: 0,
      category,
      image: imagePreview || imageUrl.trim() || fallbackImage,
      stock: numericStock,
      description: description.trim() || `${trimmedName} segar pilihan langsung dari Pasar Segar.`,
    };

    addProduct(newProduct);
    resetForm();
    setShowForm(false);
    toast.success("Produk berhasil ditambahkan");
  };

  const handleSave = async (id: string, nextPrice: number, nextStock: number) => {
    setSavingId(id);
    if (!id.startsWith("custom-")) {
      const { error } = await supabase.from("product_overrides").upsert({
        product_id: id, price: nextPrice, stock: nextStock,
      }, { onConflict: "product_id" });
      if (error) {
        setSavingId(null);
        toast.error(error.message);
        return;
      }
    }
    setSavingId(null);
    setOverride(id, { price: nextPrice, stock: nextStock });
    toast.success("Tersimpan");
  };

  const handleDeleteCustom = (id: string, productName: string) => {
    removeProduct(id);
    toast.success(`"${productName}" dihapus`);
  };

  const allProducts = [...customProducts, ...PRODUCTS];

  return (
    <div className="px-4 py-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Edit harga & stok, atau tambah produk baru.</p>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-transform active:scale-95"
        >
          {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showForm ? "Tutup" : "Tambah"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showForm && (
          <motion.form
            key="add-product-form"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onSubmit={handleAddProduct}
            className="rounded-2xl border border-border bg-white p-4 space-y-3"
          >
            <p className="text-sm font-semibold text-foreground">Produk Baru</p>

            <label className="block text-[11px] font-medium text-muted-foreground">
              Nama Produk
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Bawang Bombay"
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-[11px] font-medium text-muted-foreground">
                Kategori
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="mt-1 w-full rounded-lg border border-border bg-white px-2.5 py-2 text-sm text-foreground outline-none focus:border-primary"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-[11px] font-medium text-muted-foreground">
                Satuan / Berat
                <input
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="1 kg / 500 gr"
                  className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-[11px] font-medium text-muted-foreground">
                Harga (Rp)
                <input
                  required
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="15000"
                  className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
              <label className="block text-[11px] font-medium text-muted-foreground">
                Stok
                <input
                  required
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="20"
                  className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-medium text-muted-foreground">Foto Produk (opsional)</span>
              <div className="flex items-center gap-2.5">
                {(imagePreview || imageUrl) && (
                  <img
                    src={imagePreview || imageUrl}
                    alt="Preview"
                    className="h-12 w-12 shrink-0 rounded-lg border border-border object-cover bg-muted"
                  />
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground transition-colors active:bg-muted">
                  <ImagePlus className="h-4 w-4 text-muted-foreground" />
                  Pilih Foto
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                <input
                  value={imageUrl}
                  onChange={(e) => { setImageUrl(e.target.value); if (e.target.value) setImagePreview(""); }}
                  placeholder="atau tempel URL foto"
                  className="min-w-0 flex-1 rounded-lg border border-border px-2.5 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
              <p className="text-[10px] text-muted-foreground">Jika dikosongkan, memakai foto default kategori.</p>
            </div>

            <label className="block text-[11px] font-medium text-muted-foreground">
              Deskripsi (opsional)
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat produk..."
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => { resetForm(); setShowForm(false); }}
                className="flex-1 rounded-xl border border-border py-2.5 text-xs font-semibold text-foreground transition-colors active:bg-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-semibold text-primary-foreground transition-transform active:scale-[0.98]"
              >
                Simpan Produk
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {allProducts.map((p) => (
        <ProdukRow
          key={p.id}
          product={p}
          ov={overrides[p.id]}
          onSave={handleSave}
          saving={savingId === p.id}
          onDelete={p.id.startsWith("custom-") ? () => handleDeleteCustom(p.id, p.name) : undefined}
        />
      ))}
    </div>
  );
}

function ProdukRow({ product, ov, onSave, saving, onDelete }: {
  product: Product;
  ov?: { price: number | null; stock: number | null };
  onSave: (id: string, price: number, stock: number) => void;
  saving: boolean;
  onDelete?: () => void;
}) {
  const [price, setPrice] = useState(String(ov?.price ?? product.price));
  const [stock, setStock] = useState(String(ov?.stock ?? product.stock));

  useEffect(() => {
    setPrice(String(ov?.price ?? product.price));
    setStock(String(ov?.stock ?? product.stock));
  }, [ov, product]);

  const currentPrice = ov?.price ?? product.price;
  const changed = Number(price) !== currentPrice || Number(stock) !== (ov?.stock ?? product.stock);

  return (
    <div className="bg-white rounded-2xl border border-border p-3 flex gap-3">
      <img src={product.image} alt={product.name} className="w-16 h-16 rounded-xl object-cover bg-muted shrink-0" loading="lazy" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-sm line-clamp-1">{product.name}</p>
            <p className="text-[11px] text-muted-foreground">
              {product.weight} · Default: {rupiah(product.price)} · stok {product.stock}
            </p>
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Hapus ${product.name}`}
              className="p-1 text-secondary active:scale-90 transition-transform"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="text-[10px] text-muted-foreground">
            Harga (Rp)
            <input type="number" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-0.5 w-full text-sm font-semibold border border-border rounded-lg px-2 py-1.5" />
          </label>
          <label className="text-[10px] text-muted-foreground">
            Stok
            <input type="number" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} className="mt-0.5 w-full text-sm font-semibold border border-border rounded-lg px-2 py-1.5" />
          </label>
        </div>
        <button
          disabled={!changed || saving}
          onClick={() => onSave(product.id, Number(price), Number(stock))}
          className="mt-2 w-full bg-primary text-primary-foreground text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Menyimpan..." : changed ? "Simpan" : "Tersimpan"}
        </button>
      </div>
    </div>
  );
}

function OngkirAdmin() {
  const shipping = useCatalog((s) => s.shipping);
  const setShippingState = useCatalog((s) => s.setShipping);
  const [rows, setRows] = useState(shipping);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => { setRows(shipping); }, [shipping]);

  const update = (i: number, patch: Partial<typeof rows[number]>) => {
    setRows((r) => r.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  };

  const save = async (i: number) => {
    const row = rows[i];
    setSavingKey(row.key);
    const { error } = await supabase.from("shipping_options").update({
      label: row.label, description: row.description, price: row.price,
    }).eq("key", row.key);
    setSavingKey(null);
    if (error) { toast.error(error.message); return; }
    setShippingState(rows);
    toast.success("Ongkir tersimpan");
  };

  return (
    <div className="px-4 py-4 space-y-3">
      <p className="text-xs text-muted-foreground">Atur tarif dan keterangan setiap metode pengiriman.</p>
      {rows.map((r, i) => (
        <div key={r.key} className="bg-white rounded-2xl border border-border p-3 space-y-2">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{r.key}</p>
          <label className="block text-[10px] text-muted-foreground">
            Nama Metode
            <input value={r.label} onChange={(e) => update(i, { label: e.target.value })} className="mt-0.5 w-full text-sm font-semibold border border-border rounded-lg px-2 py-1.5" />
          </label>
          <label className="block text-[10px] text-muted-foreground">
            Deskripsi
            <input value={r.description} onChange={(e) => update(i, { description: e.target.value })} className="mt-0.5 w-full text-sm border border-border rounded-lg px-2 py-1.5" />
          </label>
          <label className="block text-[10px] text-muted-foreground">
            Tarif (Rp)
            <input type="number" inputMode="numeric" value={r.price} onChange={(e) => update(i, { price: Number(e.target.value) })} className="mt-0.5 w-full text-sm font-semibold border border-border rounded-lg px-2 py-1.5" />
          </label>
          <button
            onClick={() => save(i)}
            disabled={savingKey === r.key}
            className="w-full bg-primary text-primary-foreground text-sm font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {savingKey === r.key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan
          </button>
        </div>
      ))}
    </div>
  );
}

const TAHAP = ["Diterima", "Dikemas", "Diantar", "Sampai"];

// foto dikecilkan supaya muat di penyimpanan browser
async function kecilkanFoto(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const skala = Math.min(1, 640 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * skala);
  c.height = Math.round(img.height * skala);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}

function PesananAdmin() {
  const [orders, setOrders] = useState<any[] | null>(null);
  const [hapusId, setHapusId] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("orders").select("*").eq("status", "paid").order("created_at", { ascending: false });
      setOrders(await Promise.all((data ?? []).map(async (o: any) => {
        const { data: items } = await supabase.from("order_items").select("*").eq("order_id", o.id);
        const { data: profil } = await supabase.from("profiles").select("full_name").eq("id", o.user_id).maybeSingle();
        return { ...o, items: items ?? [], pemesan: profil?.full_name || o.email || String(o.user_id).replace("local-", "") };
      })));
    })();
  }, []);

  // tahap null = otomatis mengikuti jam pesan
  const ubah = async (id: string, tahap: number | null) => {
    const { error } = await supabase.from("orders").update({ tahap }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    setOrders((list) => list?.map((o) => (o.id === id ? { ...o, tahap } : o)) ?? null);
    toast.success("Status tersimpan");
  };

  const simpanFoto = async (id: string, file?: File | null) => {
    try {
      const proof_photo = file ? await kecilkanFoto(file) : null;
      const { error } = await supabase.from("orders").update({ proof_photo }).eq("id", id);
      if (error) throw error;
      setOrders((list) => list?.map((o) => (o.id === id ? { ...o, proof_photo } : o)) ?? null);
      toast.success(file ? "Foto tersimpan" : "Foto dihapus");
    } catch {
      toast.error("Foto gagal disimpan (file tidak didukung atau penyimpanan penuh)");
    }
  };

  const hapus = async (id: string) => {
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    await supabase.from("order_items").delete().eq("order_id", id);
    setOrders((list) => list?.filter((o) => o.id !== id) ?? null);
    toast.success("Pesanan dihapus");
  };

  const tandaiUang = async (id: string, cash_received: boolean) => {
    const { error } = await supabase.from("orders").update({ cash_received }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    setOrders((list) => list?.map((o) => (o.id === id ? { ...o, cash_received } : o)) ?? null);
    toast.success(cash_received ? "Uang COD diterima" : "Tanda dibatalkan");
  };

  if (!orders) return <div className="flex justify-center pt-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="px-4 py-4 space-y-3">
      <p className="text-xs text-muted-foreground">{orders.length ? "Atur status tiap pesanan." : "Belum ada pesanan."}</p>
      {orders.map((o) => (
        <div key={o.id} className="bg-white rounded-2xl border border-border p-3 space-y-2">
          <p className="font-semibold text-sm">{o.items.map((i: any) => `${i.qty}× ${i.product_name}`).join(", ")}</p>
          <p className="text-[11px] text-muted-foreground">{o.order_no} · {new Date(o.created_at).toLocaleString("id-ID")} · {rupiah(Number(o.total))}</p>
          <div className="rounded-xl bg-muted/60 p-3 text-xs space-y-0.5">
            <p className="font-semibold text-sm">Pemesan: {o.pemesan}</p>
            <p className="font-semibold">Penerima: {o.recipient_name} · {o.recipient_phone}</p>
            {o.email && <p className="text-muted-foreground">{o.email}</p>}
            <p>{o.address}</p>
            {o.landmark && <p>Patokan: {o.landmark}</p>}
            <iframe title={`Peta ${o.order_no}`} src={`https://www.google.com/maps?q=${encodeURIComponent(o.location ? `${o.location.lat},${o.location.lng}` : o.address ?? "")}&z=16&output=embed`}
              loading="lazy" referrerPolicy="no-referrer" className="!mt-2 h-44 w-full rounded-xl border border-border" />
          </div>
          {o.payment_method === "cod" ? (
            <div className={`flex items-center justify-between gap-2 rounded-xl p-2.5 text-xs font-bold ${o.cash_received ? "bg-primary-soft text-primary" : "bg-accent/15"}`}>
              <span>{o.cash_received ? `COD – lunas ${rupiah(Number(o.total))}` : `COD – tagih ${rupiah(Number(o.total))}`}</span>
              <button type="button" onClick={() => tandaiUang(o.id, !o.cash_received)} className="rounded-lg border border-border bg-white px-3 py-1.5 text-foreground">
                {o.cash_received ? "Batalkan tanda" : "Uang diterima"}
              </button>
            </div>
          ) : (
            <p className="text-xs font-bold uppercase text-primary">{o.payment_method} – lunas</p>
          )}
          <div className="grid grid-cols-4 gap-1.5">
            {TAHAP.map((label, i) => (
              <button key={label} type="button" aria-pressed={o.tahap === i} onClick={() => ubah(o.id, i)}
                className={`rounded-lg border py-2 text-[11px] font-semibold ${o.tahap === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white"}`}>
                {label}
              </button>
            ))}
          </div>
          {(o.tahap === 3 || o.proof_photo) && (
            <div className="space-y-1.5">
              {o.proof_photo && <img src={o.proof_photo} alt="Bukti pengiriman" className="max-h-48 w-full rounded-xl object-cover" />}
              <div className="flex gap-3 text-[11px] font-semibold">
                <label className="cursor-pointer text-primary">
                  {o.proof_photo ? "Ganti foto" : "Tambah foto bukti (opsional)"}
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) simpanFoto(o.id, f); }} />
                </label>
                {o.proof_photo && <button type="button" onClick={() => simpanFoto(o.id, null)} className="text-secondary">Hapus foto</button>}
              </div>
            </div>
          )}
          {hapusId === o.id ? (
            <div className="flex items-center gap-2 border-t border-border pt-2 text-xs">
              <span className="flex-1 font-semibold">Hapus permanen?</span>
              <button type="button" onClick={() => setHapusId("")} className="rounded-lg border border-border px-3 py-2 font-semibold">Tidak</button>
              <button type="button" onClick={() => hapus(o.id)} className="rounded-lg bg-secondary px-3 py-2 font-bold text-white">Ya, hapus</button>
            </div>
          ) : (
            <button type="button" onClick={() => setHapusId(o.id)} className="flex w-full items-center justify-center gap-1 rounded-lg border border-secondary py-2 text-xs font-bold text-secondary">
              <Trash2 className="h-3.5 w-3.5" />Hapus pesanan
            </button>
          )}
          {o.tahap != null && (
            <button type="button" onClick={() => ubah(o.id, null)} className="text-[11px] font-semibold text-primary">Kembali ke otomatis</button>
          )}
        </div>
      ))}
    </div>
  );
}