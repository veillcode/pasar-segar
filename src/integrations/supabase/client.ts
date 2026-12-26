// Pengganti Supabase untuk mode tanpa backend (data hanya di browser ini).
// BUKAN untuk produksi: password tidak diperiksa dan siapa pun bisa jadi admin.
import type { Session } from "@supabase/supabase-js";
import { generateOrderId } from "@/lib/format";

type Row = Record<string, any>;
type Result = { data: any; error: Error | null };

const read = (key: string, fallback: any) => {
  try {
    return JSON.parse(localStorage.getItem("mock:" + key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => localStorage.setItem("mock:" + key, JSON.stringify(value));

class Query implements PromiseLike<Result> {
  private filters: [string, unknown][] = [];
  private action: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  private payload: any;
  private max = Infinity;
  private one = false;
  private newestFirst = false;

  constructor(private table: string) {}

  select(_columns?: string) { return this; }
  insert(rows: Row | Row[]) { this.action = "insert"; this.payload = rows; return this; }
  update(values: Row) { this.action = "update"; this.payload = values; return this; }
  upsert(row: Row, _options?: unknown) { this.action = "upsert"; this.payload = row; return this; }
  delete() { this.action = "delete"; return this; }
  eq(column: string, value: unknown) { this.filters.push([column, value]); return this; }
  order(_column: string, options?: { ascending?: boolean }) { this.newestFirst = options?.ascending === false; return this; }
  limit(n: number) { this.max = n; return this; }
  single() { this.one = true; return this; }
  maybeSingle() { this.one = true; return this; }

  private run(): Result {
    let rows: Row[] = read(this.table, []);
    const match = (r: Row) => this.filters.every(([c, v]) => r[c] === v);
    let out: Row[] = [];

    if (this.action === "insert") {
      out = ([] as Row[]).concat(this.payload).map((r) => ({
        id: crypto.randomUUID?.() ?? String(Date.now() + Math.random()),
        created_at: new Date().toISOString(),
        ...(this.table === "orders" ? { order_no: generateOrderId() } : {}),
        ...r,
      }));
      write(this.table, [...rows, ...out]);
    } else if (this.action === "update") {
      write(this.table, rows.map((r) => (match(r) ? { ...r, ...this.payload } : r)));
    } else if (this.action === "delete") {
      if (this.filters.length) write(this.table, rows.filter((r) => !match(r))); // tanpa filter tidak menghapus apa pun
    } else if (this.action === "upsert") {
      rows = rows.filter((r) => r.product_id !== this.payload.product_id);
      write(this.table, [...rows, this.payload]);
    } else {
      out = rows.filter(match);
      if (this.newestFirst) out.reverse();
      out = out.slice(0, this.max);
    }
    return { data: this.one ? out[0] ?? null : out, error: null };
  }

  then<A = Result, B = never>(
    ok?: ((value: Result) => A | PromiseLike<A>) | null,
    fail?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve().then(() => this.run()).then(ok, fail);
  }
}

type Listener = (event: string, session: Session | null) => void;
const listeners = new Set<Listener>();
const getSession = (): Session | null => read("session", null);

function login(email: string): Result {
  const session = { user: { id: "local-" + email.toLowerCase(), email } } as Session;
  write("session", session);
  listeners.forEach((l) => l("SIGNED_IN", session));
  return { data: { session }, error: null };
}

export const supabase = {
  from: (table: string) => new Query(table),
  async rpc(name: string): Promise<Result> {
    const user = getSession()?.user;
    if (name !== "claim_first_admin" || !user) return { data: false, error: null };
    if (read("user_roles", []).length) return { data: false, error: null };
    write("user_roles", [{ user_id: user.id, role: "admin" }]);
    return { data: true, error: null };
  },
  auth: {
    async getSession() { return { data: { session: getSession() }, error: null }; },
    onAuthStateChange(listener: Listener) {
      listeners.add(listener);
      return { data: { subscription: { unsubscribe: () => { listeners.delete(listener); } } } };
    },
    async signUp({ email, options }: { email: string; password: string; options?: { data?: Row; emailRedirectTo?: string } }) {
      const result = login(email);
      await new Query("profiles").insert({ id: result.data.session.user.id, full_name: options?.data?.full_name ?? null });
      return result;
    },
    async signInWithPassword({ email }: { email: string; password: string }) { return login(email); },
    async signOut() {
      localStorage.removeItem("mock:session");
      listeners.forEach((l) => l("SIGNED_OUT", null));
      return { error: null };
    },
  },
};