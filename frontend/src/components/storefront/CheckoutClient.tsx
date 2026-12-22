"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { prepareCheckout } from "@/lib/api";
import type { CheckoutPrepareResponse, StoreSettings } from "@/lib/types";
import { buildWhatsAppCartCheckoutUrl, formatPrice } from "@/lib/utils";
import { useCart } from "./CartProvider";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal", "Chandigarh", "Puducherry", "Jammu & Kashmir",
];

function validateIndianMobile(raw: string): string | null {
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
  }
  return null;
}

function validatePinCode(raw: string): string | null {
  const cleaned = raw.replace(/\s+/g, "");
  if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
    return "Enter a valid 6-digit Indian PIN code.";
  }
  return null;
}

export function CheckoutClient({ settings }: { settings: StoreSettings }) {
  const { items, hydrated, subtotal, hasOutOfStock, clearCart, syncWithBackend } = useCart();

  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [prepared, setPrepared] = useState<CheckoutPrepareResponse | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  const [bagCleared, setBagCleared] = useState(false);

  useEffect(() => {
    if (hydrated && items.length > 0) {
      syncWithBackend();
    }
  }, [hydrated]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) errors.full_name = "Full name is required.";
    const mobErr = validateIndianMobile(mobileNumber);
    if (mobErr) errors.mobile_number = mobErr;
    if (alternatePhone.trim()) {
      const altErr = validateIndianMobile(alternatePhone);
      if (altErr) errors.alternate_phone = altErr;
    }
    if (address.trim().length < 6) errors.address = "Complete delivery address is required.";
    if (city.trim().length < 2) errors.city = "City is required.";
    if (!state.trim()) errors.state = "State is required.";
    const pinErr = validatePinCode(pinCode);
    if (pinErr) errors.pin_code = pinErr;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (hasOutOfStock) {
      setSubmitError("Some items in your bag are out of stock. Please update your bag first.");
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await prepareCheckout(
        {
          full_name: fullName.trim(),
          mobile_number: mobileNumber.trim(),
          alternate_phone: alternatePhone.trim() || undefined,
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pin_code: pinCode.trim(),
          delivery_instructions: deliveryInstructions.trim() || undefined,
        },
        items.map((i) => ({
          product_id: i.productId,
          size: i.size,
          colour: i.colour,
          quantity: i.quantity,
        }))
      );

      const siteUrl =
        typeof window !== "undefined"
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || "https://poplabels.vercel.app";

      const url = buildWhatsAppCartCheckoutUrl({
        brandName: res.brand_name,
        whatsappNumber: res.whatsapp_number,
        orderReference: res.order_reference,
        customerName: fullName.trim(),
        mobileNumber: mobileNumber.trim(),
        alternatePhone: alternatePhone.trim() || undefined,
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
        deliveryInstructions: deliveryInstructions.trim() || undefined,
        currency: res.currency,
        subtotal: res.subtotal,
        total: res.total,
        siteUrl,
        items: res.items,
      });

      setPrepared(res);
      setWhatsAppUrl(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Unable to prepare WhatsApp order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="py-24 text-center text-xs uppercase tracking-[0.22em] text-[#B8B1A5]">
        Loading Checkout...
      </div>
    );
  }

  if (prepared) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-8 py-16 md:py-24">
        <div className="bg-[#F5F3EF] border border-[#171717]/15 p-8 sm:p-12 space-y-6 text-center">
          <MessageCircle className="w-10 h-10 mx-auto text-[#171717]" />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#171717]/60">
              Enquiry Reference: {prepared.order_reference}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal">
              Review &amp; Send on WhatsApp
            </h1>
            <p className="text-sm text-[#171717]/80 leading-relaxed max-w-lg mx-auto">
              Your order is <strong>not confirmed yet</strong>. It is submitted only after you send the pre-filled message in WhatsApp and our POPLABELS team confirms product availability and delivery details.
            </p>
          </div>

          <div className="bg-white border border-[#171717]/10 p-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#171717]/60 uppercase tracking-wider">Items</span>
              <span>{prepared.items.reduce((a, i) => a + i.quantity, 0)}</span>
            </div>
            <div className="flex justify-between font-medium text-sm pt-1 border-t border-[#F5F3EF]">
              <span>Authoritative Total</span>
              <span>{formatPrice(prepared.total, prepared.currency)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#171717] text-white py-4 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/85 transition"
            >
              <ExternalLink className="w-4 h-4" />
              Open WhatsApp Message
            </a>

            {!bagCleared ? (
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setBagCleared(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 border border-[#171717] py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-white transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                I&apos;ve Sent the Message — Clear Bag
              </button>
            ) : (
              <p className="text-xs text-emerald-700 py-2">
                Shopping bag cleared. Thank you for choosing POPLABELS.
              </p>
            )}

            <button
              type="button"
              onClick={() => setPrepared(null)}
              className="text-xs uppercase tracking-[0.18em] text-[#171717]/65 hover:text-[#171717] pt-2"
            >
              ← Return to Edit Details / Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-24 px-4 text-center space-y-4">
        <h1 className="font-serif text-3xl">Your Bag is Empty</h1>
        <p className="text-sm text-[#171717]/65">
          Add items to your shopping bag before proceeding to checkout.
        </p>
        <Link
          href="/women"
          className="inline-block bg-[#171717] text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 md:py-16">
      <div className="mb-8 flex items-center justify-between border-b border-[#171717]/10 pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B8B1A5]">
            WhatsApp Concierge Checkout
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-normal mt-1">
            Delivery &amp; Order Details
          </h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#171717]/70 hover:text-[#171717]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Bag
        </Link>
      </div>

      {submitError && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-xs">
          {submitError}
        </div>
      )}

      {hasOutOfStock && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            One or more items in your bag are out of stock.{" "}
            <Link href="/cart" className="underline font-medium">
              Update your bag
            </Link>{" "}
            before placing the order.
          </span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Customer & Delivery Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="border border-[#171717]/10 p-6 sm:p-8 space-y-5">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium">
              Contact &amp; Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  Full Name *
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
                {fieldErrors.full_name && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.full_name}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="9876543210"
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
                {fieldErrors.mobile_number && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.mobile_number}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  Alternate Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value)}
                  placeholder="Optional"
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
                {fieldErrors.alternate_phone && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.alternate_phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  Complete Delivery Address *
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Building, Street, Landmark"
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
                {fieldErrors.address && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  City *
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
                {fieldErrors.city && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  State *
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#171717]"
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {fieldErrors.state && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.state}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  PIN Code *
                </label>
                <input
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="400001"
                  maxLength={6}
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
                {fieldErrors.pin_code && (
                  <p className="text-xs text-rose-600 mt-1">{fieldErrors.pin_code}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
                  Additional Delivery Instructions (Optional)
                </label>
                <input
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Preferred delivery window, gate instructions, etc."
                  className="w-full border border-[#171717]/25 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#F5F3EF] p-6 sm:p-8 space-y-6 sticky top-28">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium border-b border-[#171717]/10 pb-3">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colour}`}
                  className="flex gap-3 items-center"
                >
                  <div className="relative w-14 h-18 bg-white shrink-0 overflow-hidden">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="60px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{item.name}</p>
                    <p className="text-[11px] text-[#171717]/65">
                      {item.size} • {item.colour} • Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-medium">
                    {formatPrice(
                      (parseFloat(item.effectivePrice) || 0) * item.quantity,
                      settings.currency
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#171717]/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#171717]/70">Subtotal</span>
                <span>{formatPrice(subtotal, settings.currency)}</span>
              </div>
              <div className="flex justify-between font-medium text-base pt-2 border-t border-[#171717]/10">
                <span>Total</span>
                <span>{formatPrice(subtotal, settings.currency)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || hasOutOfStock}
              className="w-full flex items-center justify-center gap-2.5 bg-[#171717] text-white py-4 px-6 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/85 disabled:opacity-45 disabled:cursor-not-allowed transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{submitting ? "Preparing Order..." : "Place Order on WhatsApp"}</span>
            </button>

            <p className="text-[11px] text-[#171717]/65 leading-relaxed flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Clicking above opens WhatsApp with your complete order summary. Your order is confirmed only after you send the message and our team confirms availability.
              </span>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
