export type Gender = "men" | "unisex";

export interface Category {
  id: string;
  name: string;
  slug: string;
  gender: Gender;
  description: string;
  image_url: string;
  image_public_id: string;
  display_order: number;
  is_active: boolean;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id?: string;
  image_url: string;
  public_id: string;
  alt_text: string;
  is_primary: boolean;
  display_order: number;
}

export interface ProductVariant {
  id?: string;
  size: string;
  colour: string;
  colour_hex: string;
  is_available: boolean;
}

export interface ProductColour {
  colour: string;
  colour_hex: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  gender: Gender;
  category: string;
  category_name: string;
  category_slug: string;
  subcategory: string;
  description?: string;
  fabric_care?: string;
  regular_price: string;
  offer_price: string | null;
  effective_price: string;
  discount_percentage: number;
  in_stock: boolean;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  is_published: boolean;
  primary_image: ProductImage | null;
  images: ProductImage[];
  available_colours: ProductColour[];
  available_sizes: string[];
  variants?: ProductVariant[];
  category_detail?: Category;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: string;
  heading: string;
  subtitle: string;
  cta_text: string;
  destination_url: string;
  desktop_image_url: string;
  desktop_public_id: string;
  mobile_image_url: string;
  mobile_public_id: string;
  desktop_video_url?: string;
  desktop_video_public_id?: string;
  mobile_video_url?: string;
  mobile_video_public_id?: string;
  carousel_images?: Array<{ image_url: string; public_id?: string }>;
  carousel_mode?: "auto" | "manual";
  display_order: number;
  is_visible: boolean;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  badge_text: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  products: string[];
  product_details?: Product[];
}

export interface StoreSettings {
  id: string;
  brand_name: string;
  logo_url: string;
  logo_public_id: string;
  whatsapp_number: string;
  contact_email: string;
  instagram_url: string;
  facebook_url: string;
  store_description: string;
  currency: string;
  announcement_text: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface DashboardStats {
  total_products: number;
  published_products: number;
  draft_products: number;
  mens_products: number;
  total_categories: number;
  discounted_products: number;
  database_storage?: {
    used_bytes: number;
    used_mb: number;
    formatted: string;
    limit_mb: number;
    percent_used?: number;
    engine: string;
    measured_at?: string;
  };
  recently_added: Product[];
}

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  slug: string;
  imageUrl: string;
  size: string;
  colour: string;
  quantity: number;
  regularPrice: string;
  offerPrice: string | null;
  effectivePrice: string;
  inStock: boolean;
}

export interface CheckoutCustomerInput {
  full_name: string;
  mobile_number: string;
  alternate_phone?: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  delivery_instructions?: string;
}

export interface CheckoutPreparedItem {
  id?: string;
  product_id: string;
  product_name: string;
  sku: string;
  slug: string;
  image_url: string;
  size: string;
  colour: string;
  quantity: number;
  regular_price: string;
  offer_price: string | null;
  unit_price: string;
  line_total: string;
  in_stock: boolean;
}

export interface CheckoutPrepareResponse {
  order_reference: string;
  status: string;
  brand_name: string;
  whatsapp_number: string;
  currency: string;
  subtotal: string;
  total: string;
  items: CheckoutPreparedItem[];
}

export interface WhatsAppEnquiry {
  id: string;
  order_reference: string;
  full_name: string;
  mobile_number: string;
  alternate_phone: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  delivery_instructions: string;
  subtotal: string;
  total: string;
  currency: string;
  status: string;
  items: CheckoutPreparedItem[];
  created_at: string;
}
