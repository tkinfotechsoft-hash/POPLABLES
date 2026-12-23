import type {
  Banner,
  Category,
  CheckoutCustomerInput,
  CheckoutPrepareResponse,
  DashboardStats,
  Offer,
  PaginatedResponse,
  Product,
  StoreSettings,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: "default",
  brand_name: "POPLABELZ",
  logo_url: "",
  logo_public_id: "",
  whatsapp_number: "918072474131",
  contact_email: "concierge@poplabelz.com",
  instagram_url: "",
  facebook_url: "",
  store_description:
    "Contemporary luxury silhouettes crafted with timeless editorial minimalism.",
  currency: "INR",
  announcement_text: "NEW SEASON ARRIVALS — ORDER DIRECTLY VIA WHATSAPP",
  updated_at: "",
};

async function publicFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}/api/v1${path}`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getPublicSettings(): Promise<StoreSettings> {
  return publicFetch<StoreSettings>("/settings/", DEFAULT_STORE_SETTINGS);
}

export interface HomeAggregatePayload {
  settings: StoreSettings;
  banners: Banner[];
  categories: Category[];
  offers: Offer[];
  new_arrivals: Product[];
  trending: Product[];
  bestsellers: Product[];
  featured: Product[];
  on_offer: Product[];
}

export async function getPublicHomeData(): Promise<HomeAggregatePayload> {
  return publicFetch<HomeAggregatePayload>("/home/", {
    settings: DEFAULT_STORE_SETTINGS,
    banners: [],
    categories: [],
    offers: [],
    new_arrivals: [],
    trending: [],
    bestsellers: [],
    featured: [],
    on_offer: [],
  });
}

export async function getPublicBanners(): Promise<Banner[]> {
  return publicFetch<Banner[]>("/banners/", []);
}

export async function getPublicCategories(gender?: string): Promise<Category[]> {
  const q = gender ? `?gender=${encodeURIComponent(gender)}` : "";
  return publicFetch<Category[]>(`/categories/${q}`, []);
}

export async function getPublicOffers(): Promise<Offer[]> {
  return publicFetch<Offer[]>("/offers/", []);
}

export async function getPublicProducts(
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<PaginatedResponse<Product>> {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") search.set(k, String(v));
  });
  const qs = search.toString();
  return publicFetch<PaginatedResponse<Product>>(
    `/products/${qs ? `?${qs}` : ""}`,
    { count: 0, next: null, previous: null, results: [] }
  );
}

export async function getPublicProductBySlug(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/products/${encodeURIComponent(slug)}/`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Product;
  } catch {
    return null;
  }
}

export async function validateCartItems(
  items: Array<{ product_id: string; size: string; colour: string; quantity: number }>
) {
  const res = await fetch(`${API_BASE}/api/v1/cart/validate/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to validate cart items");
  }
  return data as {
    currency: string;
    subtotal: string;
    total: string;
    items: Array<{
      product_id: string;
      exists: boolean;
      name?: string;
      sku?: string;
      slug?: string;
      image_url?: string;
      regular_price?: string;
      offer_price?: string | null;
      effective_price?: string;
      in_stock: boolean;
      size: string;
      colour: string;
      quantity: number;
    }>;
  };
}

export async function prepareCheckout(
  customer: CheckoutCustomerInput,
  items: Array<{ product_id: string; size: string; colour: string; quantity: number }>
): Promise<CheckoutPrepareResponse> {
  const res = await fetch(`${API_BASE}/api/v1/checkout/prepare/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...customer, items }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      data?.detail ||
      (typeof data === "object"
        ? Object.values(data).flat().join(" ")
        : "Checkout validation failed");
    throw new Error(msg || "Checkout validation failed");
  }
  return data as CheckoutPrepareResponse;
}

// ---------- Admin Client Helpers (Browser) ----------

const ACCESS_KEY = "poplabels_admin_access";
const REFRESH_KEY = "poplabels_admin_refresh";

export function getAdminTokens() {
  if (typeof window === "undefined") return { access: null, refresh: null };
  return {
    access: localStorage.getItem(ACCESS_KEY),
    refresh: localStorage.getItem(REFRESH_KEY),
  };
}

export function setAdminTokens(access: string, refresh: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearAdminTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export async function adminLogin(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/v1/admin/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.non_field_errors?.[0] || data?.detail || "Invalid login credentials");
  }
  setAdminTokens(data.access, data.refresh);
  return data;
}

export async function adminSupabaseLogin(accessToken: string) {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/v1/admin/auth/supabase/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access_token: accessToken }),
    });
  } catch {
    throw new Error(
      `Cannot reach backend API at ${API_BASE}. Make sure the Django server is running on port 8000.`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail || "Supabase admin verification failed");
  }
  setAdminTokens(data.access, data.refresh);
  return data;
}

export async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { access } = getAdminTokens();
  const headers = new Headers(init.headers);
  if (access) headers.set("Authorization", `Bearer ${access}`);
  if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(`${API_BASE}/api/v1/admin${path}`, { ...init, headers });

  if (res.status === 401) {
    const { refresh } = getAdminTokens();
    if (refresh) {
      const refRes = await fetch(`${API_BASE}/api/v1/admin/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (refRes.ok) {
        const refData = await refRes.json();
        setAdminTokens(refData.access, refData.refresh || refresh);
        headers.set("Authorization", `Bearer ${refData.access}`);
        res = await fetch(`${API_BASE}/api/v1/admin${path}`, { ...init, headers });
      } else {
        clearAdminTokens();
      }
    }
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      data?.detail ||
      (typeof data === "object" ? Object.values(data).flat().join(" ") : "Request failed");
    throw new Error(msg || `HTTP ${res.status}`);
  }
  return data as T;
}

export function uploadAdminImage(
  file: File,
  folder: "poplabels/products" | "poplabels/categories" | "poplabels/banners" | "poplabels/brand",
  onProgress?: (pct: number) => void,
  resourceType: "image" | "video" = "image"
): Promise<{ image_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const { access } = getAdminTokens();
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/api/v1/admin/media/upload/`);
    if (access) xhr.setRequestHeader("Authorization", `Bearer ${access}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          const msg = Array.isArray(data)
            ? data.join(" ")
            : data?.detail || data?.file?.[0] || "Upload failed";
          reject(new Error(msg));
        }
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    formData.append("resource_type", resourceType);
    xhr.send(formData);
  });
}

export async function getAdminDashboard(): Promise<DashboardStats> {
  return adminRequest<DashboardStats>("/dashboard/");
}
