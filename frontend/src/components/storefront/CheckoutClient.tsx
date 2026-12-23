"use client";

import { useEffect, useState } from "react";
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
import { buildWhatsAppCartCheckoutUrl, formatPrice, optimizeCloudinaryUrl } from "@/lib/utils";
import { StorefrontImage } from "./StorefrontImage";
import { AnimatedButton } from "../motion/AnimatedButton";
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

  const validateSingleField = (field: string, value: string): string => {
    switch (field) {
      case "full_name":
        return value.trim().length < 2 ? "Full name must be at least 2 characters." : "";
      case "mobile_number":
        return validateIndianMobile(value) || "";
      case "alternate_phone":
        return value.trim() ? validateIndianMobile(value) || "" : "";
      case "address":
        return value.trim().length < 6 ? "Please enter a complete delivery address." : "";
      case "city":
        return value.trim().length < 2 ? "City is required." : "";
      case "state":
        return !value.trim() ? "Please select a state." : "";
      case "pin_code":
        return validatePinCode(value) || "";
      default:
        return "";
    }
  };

  const handleFieldBlur = (field: string, value: string) => {
    const err = validateSingleField(field, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
  };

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
          : process.env.NEXT_PUBLIC_SITE_URL || "https://poplabelz.vercel.app";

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
      <div className="py-24 text-center text-xs uppercase tracking-[0.22em] text-[#313E60]">
        Loading Checkout...
      </div>
    );
  }

  if (prepared) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-8 py-16 md:py-24">
        <div className="bg-white border border-[#030B18]/15 p-8 sm:p-12 space-y-6 text-center">
          <MessageCircle className="w-10 h-10 mx-auto text-[#FE0032]" />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#313E60]">
              Enquiry Reference: {prepared.order_reference}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#030B18]">
              Review &amp; Send on WhatsApp
            </h1>
            <p className="text-sm text-[#313E60] leading-relaxed max-w-lg mx-auto">
              Your order is <strong className="text-[#030B18]">not confirmed yet</strong>. It is submitted only after you send the pre-filled message in WhatsApp and our POPLABELZ team confirms product availability and delivery details.
            </p>
          </div>

          <div className="bg-[#F5EAE4] border border-[#030B18]/10 p-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#313E60] uppercase tracking-wider">Items</span>
              <span className="text-[#030B18]">{prepared.items.reduce((a, i) => a + i.quantity, 0)}</span>
            </div>
            <div className="flex justify-between font-semibold text-sm pt-1 border-t border-[#030B18]/10 text-[#030B18]">
              <span>Authoritative Total</span>
              <span>{formatPrice(prepared.total, prepared.currency)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FE0032] text-white py-4 text-xs uppercase tracking-[0.22em] hover:bg-[#FE0032]/90 transition"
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
                className="w-full inline-flex items-center justify-center gap-2 border border-[#030B18] text-[#030B18] py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#030B18] hover:text-white transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                I&apos;ve Sent the Message — Clear Bag
              </button>
            ) : (
              <p className="text-xs text-[#313E60] py-2 font-medium">
                Shopping bag cleared. Thank you for choosing POPLABELZ.
              </p>
            )}

            <button
              type="button"
              onClick={() => setPrepared(null)}
              className="text-xs uppercase tracking-[0.18em] text-[#313E60] hover:text-[#FE0032] pt-2"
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
        <h1 className="font-serif text-3xl text-[#030B18]">Your Bag is Empty</h1>
        <p className="text-sm text-[#313E60]">
          Add items to your shopping bag before proceeding to checkout.
        </p>
        <Link
          href="/men"
          className="inline-block bg-[#FE0032] text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 md:py-16">
      <div className="mb-8 flex items-center justify-between border-b border-[#030B18]/15 pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#313E60]">
            WhatsApp Concierge Checkout
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-normal mt-1 text-[#030B18]">
            Delivery &amp; Order Details
          </h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#313E60] hover:text-[#FE0032] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Bag
        </Link>
      </div>

      {submitError && (
        <div className="mb-6 bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs">
          {submitError}
        </div>
      )}

      {hasOutOfStock && (
        <div className="mb-6 bg-[#313E60]/10 border border-[#313E60]/30 text-[#030B18] px-4 py-3 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#FE0032]" />
          <span>
            One or more items in your bag are out of stock.{" "}
            <Link href="/cart" className="underline font-medium text-[#FE0032]">
              Update your bag
            </Link>{" "}
            before placing the order.
          </span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Customer & Delivery Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#030B18]/15 p-6 sm:p-8 space-y-5">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
              Contact &amp; Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={(e) => handleFieldBlur("full_name", e.target.value)}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(fieldErrors.full_name)}
                  className={`w-full border px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none ${
                    fieldErrors.full_name ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                />
                {fieldErrors.full_name && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.full_name}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  onBlur={(e) => handleFieldBlur("mobile_number", e.target.value)}
                  placeholder="10-digit mobile number"
                  aria-invalid={Boolean(fieldErrors.mobile_number)}
                  className={`w-full border px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none ${
                    fieldErrors.mobile_number ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                />
                {fieldErrors.mobile_number && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.mobile_number}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Alternate Phone (Optional)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value)}
                  onBlur={(e) => handleFieldBlur("alternate_phone", e.target.value)}
                  placeholder="Optional 10-digit number"
                  aria-invalid={Boolean(fieldErrors.alternate_phone)}
                  className={`w-full border px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none ${
                    fieldErrors.alternate_phone ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                />
                {fieldErrors.alternate_phone && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.alternate_phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Complete Delivery Address *
                </label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={(e) => handleFieldBlur("address", e.target.value)}
                  placeholder="House/Flat No., Building, Street, Landmark"
                  aria-invalid={Boolean(fieldErrors.address)}
                  className={`w-full border px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none ${
                    fieldErrors.address ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                />
                {fieldErrors.address && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  City *
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onBlur={(e) => handleFieldBlur("city", e.target.value)}
                  placeholder="Enter city"
                  aria-invalid={Boolean(fieldErrors.city)}
                  className={`w-full border px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none ${
                    fieldErrors.city ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                />
                {fieldErrors.city && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  State *
                </label>
                <select
                  required
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    handleFieldBlur("state", e.target.value);
                  }}
                  aria-invalid={Boolean(fieldErrors.state)}
                  className={`w-full border px-3.5 py-2.5 text-sm bg-white text-[#030B18] focus:outline-none ${
                    fieldErrors.state ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {fieldErrors.state && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.state}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  PIN Code *
                </label>
                <input
                  required
                  inputMode="numeric"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
                  onBlur={(e) => handleFieldBlur("pin_code", e.target.value)}
                  placeholder="6-digit PIN code"
                  maxLength={6}
                  aria-invalid={Boolean(fieldErrors.pin_code)}
                  className={`w-full border px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none ${
                    fieldErrors.pin_code ? "border-[#FE0032]" : "border-[#030B18]/25 focus:border-[#030B18]"
                  }`}
                />
                {fieldErrors.pin_code && (
                  <p className="text-xs text-[#FE0032] mt-1">{fieldErrors.pin_code}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Additional Delivery Instructions (Optional)
                </label>
                <input
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Preferred delivery window, gate instructions, etc."
                  className="w-full border border-[#030B18]/25 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#030B18]/15 p-6 sm:p-8 space-y-6 sticky top-28">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18] border-b border-[#030B18]/10 pb-3">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colour}`}
                  className="flex gap-3 items-center"
                >
                  <div className="relative w-14 h-18 bg-[#F5EAE4] shrink-0 overflow-hidden">
                    {item.imageUrl && (
                      <StorefrontImage
                        src={optimizeCloudinaryUrl(item.imageUrl, 160)}
                        alt={item.name}
                        fill
                        sizes="60px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate text-[#030B18]">{item.name}</p>
                    <p className="text-[11px] text-[#313E60]">
                      {item.size} • {item.colour} • Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-[#030B18]">
                    {formatPrice(
                      (parseFloat(item.effectivePrice) || 0) * item.quantity,
                      settings.currency
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#030B18]/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#313E60]">Subtotal</span>
                <span className="text-[#030B18]">{formatPrice(subtotal, settings.currency)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#030B18]/10 text-[#030B18]">
                <span>Total</span>
                <span>{formatPrice(subtotal, settings.currency)}</span>
              </div>
            </div>

            <AnimatedButton
              type="submit"
              variant="primary"
              disabled={submitting || hasOutOfStock}
              className="w-full py-4 px-6"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{submitting ? "Preparing Order..." : "Place Order on WhatsApp"}</span>
            </AnimatedButton>

            <p className="text-[11px] text-[#313E60] leading-relaxed flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#030B18]" />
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
