import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
};

export function formatPrice(value: string | number, currency = "INR"): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "";
  const symbol = CURRENCY_SYMBOLS[currency.toUpperCase()] ?? `${currency} `;
  return `${symbol}${num.toLocaleString("en-IN", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function normalizeWhatsAppNumber(raw?: string): string {
  const cleaned = (raw || "918072474131").replace(/[^\d]/g, "");
  return cleaned || "918072474131";
}

export interface WhatsAppOrderParams {
  whatsappNumber: string;
  productName: string;
  sku: string;
  price: string;
  size: string;
  colour: string;
  quantity: number;
  productUrl: string;
}

export function buildWhatsAppProductOrderUrl(params: WhatsAppOrderParams): string {
  const number = normalizeWhatsAppNumber(params.whatsappNumber);
  const message = `Hello POPLABELS!

I am interested in ordering:

Product: ${params.productName}
SKU: ${params.sku}
Price: ${params.price}
Size: ${params.size}
Colour: ${params.colour}
Quantity: ${params.quantity}

Product link: ${params.productUrl}

Please confirm availability and delivery details.

Thank you!`;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppContactUrl(whatsappNumber: string, customMessage?: string): string {
  const number = normalizeWhatsAppNumber(whatsappNumber);
  const text =
    customMessage ||
    "Hello POPLABELS! I would like assistance with your collection.";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export interface WhatsAppCartCheckoutParams {
  brandName: string;
  whatsappNumber: string;
  orderReference: string;
  customerName: string;
  mobileNumber: string;
  alternatePhone?: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  deliveryInstructions?: string;
  currency: string;
  subtotal: string;
  total: string;
  siteUrl: string;
  items: Array<{
    product_name: string;
    sku: string;
    slug: string;
    size: string;
    colour: string;
    quantity: number;
    unit_price: string;
    line_total: string;
  }>;
}

export function buildWhatsAppCartCheckoutUrl(params: WhatsAppCartCheckoutParams): string {
  const number = normalizeWhatsAppNumber(params.whatsappNumber);
  const baseUrl = params.siteUrl.replace(/\/$/, "");

  const itemLines = params.items
    .map((item, idx) => {
      const unitFmt = formatPrice(item.unit_price, params.currency);
      const lineFmt = formatPrice(item.line_total, params.currency);
      const productLink = `${baseUrl}/products/${item.slug}`;
      return [
        `${idx + 1}. ${item.product_name}`,
        `   SKU: ${item.sku}`,
        `   Size: ${item.size} | Colour: ${item.colour}`,
        `   Qty: ${item.quantity} x ${unitFmt} = ${lineFmt}`,
        `   Link: ${productLink}`,
      ].join("\n");
    })
    .join("\n\n");

  const phoneLine = params.alternatePhone
    ? `${params.mobileNumber} (Alt: ${params.alternatePhone})`
    : params.mobileNumber;

  const addressBlock = [
    params.address,
    `${params.city}, ${params.state} - ${params.pinCode}`,
    params.deliveryInstructions ? `Note: ${params.deliveryInstructions}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const message = `Hello ${params.brandName || "POPLABELS"}!

I would like to place an order enquiry:

Order Ref: ${params.orderReference}
Customer: ${params.customerName}
Phone: ${phoneLine}

Delivery Address:
${addressBlock}

Items:
${itemLines}

Subtotal: ${formatPrice(params.subtotal, params.currency)}
Total: ${formatPrice(params.total, params.currency)}

Please confirm availability and delivery details.

Thank you!`;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
