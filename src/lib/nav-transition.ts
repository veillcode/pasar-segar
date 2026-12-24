// Melacak arah perpindahan antar halaman agar transisi terasa natural dan dua arah.
const TAB_ORDER = ["/", "/kategori", "/keranjang", "/wishlist", "/akun"];

const FLOW_DEPTH: Record<string, number> = {
  "/keranjang": 1,
  "/checkout": 2,
  "/pembayaran/qris": 3,
  "/status": 4,
  "/akun": 1,
  "/auth": 2,
  "/admin": 2,
};

export type NavDirection = "forward" | "back" | "push" | "pop" | "fade" | "none";

let prevPath: string | null = null;
let cachedKey: string | null = null;
let cachedDir: NavDirection = "none";

function getTabIndex(pathname: string): number {
  if (pathname === "/") return 0;
  for (let i = 1; i < TAB_ORDER.length; i++) {
    if (pathname.startsWith(TAB_ORDER[i])) return i;
  }
  return -1;
}

export function isTabRoute(pathname: string): boolean {
  return getTabIndex(pathname) !== -1;
}

export function getNavDirection(pathname: string): NavDirection {
  const key = `${prevPath ?? ""}->${pathname}`;
  if (key === cachedKey) return cachedDir;

  const from = prevPath;
  prevPath = pathname;
  cachedKey = key;

  if (!from || from === pathname) {
    cachedDir = "none";
    return cachedDir;
  }

  // Jangan mengganggu shared-element transition pada halaman detail produk
  if (pathname.startsWith("/produk/") || from.startsWith("/produk/")) {
    cachedDir = "none";
    return cachedDir;
  }

  const fromTab = getTabIndex(from);
  const toTab = getTabIndex(pathname);

  if (fromTab !== -1 && toTab !== -1) {
    cachedDir = toTab > fromTab ? "forward" : "back";
  } else {
    const fromDepth = FLOW_DEPTH[from];
    const toDepth = FLOW_DEPTH[pathname];
    if (fromDepth !== undefined && toDepth !== undefined && fromDepth !== toDepth) {
      cachedDir = toDepth > fromDepth ? "push" : "pop";
    } else if (fromTab !== -1 && toTab === -1) {
      cachedDir = "push";
    } else if (fromTab === -1 && toTab !== -1) {
      cachedDir = "pop";
    } else {
      cachedDir = "fade";
    }
  }

  return cachedDir;
}
