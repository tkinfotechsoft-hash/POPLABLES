"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageCircle, Plus, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/AdminToast";
import { adminRequest } from "@/lib/api";
import type { PaginatedResponse, Product, WhatsAppEnquiry } from "@/lib/types";
import { buildCustomerWhatsAppStatusUrl, formatPrice } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "pending_whatsapp", label: "Pending WhatsApp" },
  { value: "confirmed", label: "Confirmed" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "fake", label: "Fake (Auto Delete)" },
];

const ONGOING_STATUSES = new Set(["pending_whatsapp", "confirmed", "packed", "shipped"]);
const COMPLETED_STATUSES = new Set(["delivered", "cancelled"]);

function AdminEnquiriesContent() {
  const toast = useAdminToast();
  const searchParams = useSearchParams();
  const view = searchParams.get("view") || "";
  const [enquiries, setEnquiries] = useState<WhatsAppEnquiry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add Order Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [orderStatus, setOrderStatus] = useState("confirmed");
  const [orderItems, setOrderItems] = useState<
    Array<{ product_id: string; size: string; colour: string; quantity: number }>
  >([]);

  const loadEnquiries = () => {
    setLoading(true);
    adminRequest<PaginatedResponse<WhatsAppEnquiry>>("/enquiries/")
      .then((res) => setEnquiries(res.results))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEnquiries();
    adminRequest<PaginatedResponse<Product>>("/products/?is_published=true&page_size=100")
      .then((res) => {
        setProducts(res.results);
        if (res.results.length > 0) {
          const p = res.results[0];
          setOrderItems([
            {
              product_id: p.id,
              size: p.available_sizes?.[0] || "M",
              colour: p.available_colours?.[0]?.colour || "Black",
              quantity: 1,
            },
          ]);
        }
      })
      .catch(() => {});
  }, []);

  const handleStatusChange = async (id: string, nextStatus: string) => {
    setError("");
    try {
      const res = await adminRequest<{ deleted?: boolean; status?: string } & WhatsAppEnquiry>(
        `/enquiries/${id}/`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (res?.deleted || nextStatus === "fake") {
        setEnquiries((prev) => prev.filter((item) => item.id !== id));
        toast.info("Marked as fake and deleted automatically.");
      } else {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: res.status || nextStatus } : item))
        );
        const label = STATUS_OPTIONS.find((s) => s.value === nextStatus)?.label || nextStatus;
        toast.success(`Status updated to ${label}.`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update status";
      setError(msg);
      toast.error(msg);
    }
  };

  const resetOrderForm = () => {
    setFullName("");
    setMobileNumber("");
    setAlternatePhone("");
    setAddress("");
    setCity("");
    setState("");
    setPinCode("");
    setDeliveryInstructions("");
    setOrderStatus("confirmed");
    if (products.length > 0) {
      const p = products[0];
      setOrderItems([
        {
          product_id: p.id,
          size: p.available_sizes?.[0] || "M",
          colour: p.available_colours?.[0]?.colour || "Black",
          quantity: 1,
        },
      ]);
    } else {
      setOrderItems([]);
    }
  };

  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error("Customer full name must be at least 2 characters.");
      return;
    }
    const digits = mobileNumber.replace(/[^\d]/g, "");
    const normalizedMobile = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      toast.error("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pinCode.trim())) {
      toast.error("Enter a valid 6-digit Indian PIN code.");
      return;
    }
    if (orderItems.length === 0) {
      toast.error("Please add at least one product.");
      return;
    }
    setSavingOrder(true);
    setError("");
    try {
      const created = await adminRequest<WhatsAppEnquiry>("/enquiries/", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          mobile_number: mobileNumber,
          alternate_phone: alternatePhone,
          address,
          city,
          state,
          pin_code: pinCode,
          delivery_instructions: deliveryInstructions,
          status: orderStatus,
          items: orderItems,
        }),
      });
      setEnquiries((prev) => [created, ...prev]);
      setShowAddModal(false);
      resetOrderForm();
      toast.success(`Order ${created.order_reference} added.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to add order";
      setError(msg);
      toast.error(msg);
    } finally {
      setSavingOrder(false);
    }
  };

  const addItemRow = () => {
    if (products.length === 0) return;
    const p = products[0];
    setOrderItems((prev) => [
      ...prev,
      {
        product_id: p.id,
        size: p.available_sizes?.[0] || "M",
        colour: p.available_colours?.[0]?.colour || "Black",
        quantity: 1,
      },
    ]);
  };

  const filteredEnquiries = useMemo(() => {
    if (view === "ongoing") {
      return enquiries.filter((e) => ONGOING_STATUSES.has(e.status));
    }
    if (view === "completed") {
      return enquiries.filter((e) => COMPLETED_STATUSES.has(e.status));
    }
    return enquiries;
  }, [enquiries, view]);

  const pageTitle =
    view === "ongoing"
      ? "Ongoing Orders"
      : view === "completed"
        ? "Completed Orders"
        : "WhatsApp Enquiries & Orders";

  const handleSendWhatsAppStatus = (eq: WhatsAppEnquiry) => {
    const url = buildCustomerWhatsAppStatusUrl({
      mobileNumber: eq.mobile_number,
      customerName: eq.full_name,
      orderReference: eq.order_reference,
      status: eq.status,
      total: eq.total,
      currency: eq.currency,
      city: eq.city,
      pinCode: eq.pin_code,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <AdminShell
      title={pageTitle}
      actions={
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-[#FE0032] text-white px-4 py-2 text-xs uppercase tracking-[0.18em] hover:bg-[#FE0032]/90 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Order
        </button>
      }
    >
      <div className="space-y-6">
        <div className="bg-white border border-[#030B18]/10 p-4 text-xs text-[#313E60]">
          Manage WhatsApp checkout enquiries and manual orders across every stage. Selecting{" "}
          <strong className="text-[#FE0032]">Fake (Auto Delete)</strong> immediately deletes that enquiry from the database.
        </div>

        {error && (
          <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#313E60]">
            Loading enquiries...
          </p>
        ) : filteredEnquiries.length === 0 ? (
          <div className="bg-white border border-[#030B18]/10 p-8 text-center text-sm text-[#313E60]">
            No {view === "ongoing" ? "ongoing orders" : view === "completed" ? "completed orders" : "WhatsApp enquiries or orders"} yet.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEnquiries.map((eq) => (
              <div
                key={eq.id}
                className="bg-white border border-[#030B18]/10 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5EAE4] pb-3">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-[#030B18]">{eq.order_reference}</p>
                    <p className="text-[11px] text-[#313E60]">
                      {new Date(eq.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-[10px] uppercase tracking-[0.18em] text-[#313E60]">
                      Status
                    </label>
                    <select
                      value={eq.status}
                      onChange={(e) => handleStatusChange(eq.id, e.target.value)}
                      className="border border-[#030B18]/20 bg-[#F5EAE4] px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#030B18] focus:outline-none focus:border-[#030B18]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleSendWhatsAppStatus(eq)}
                      title="Send status update on WhatsApp"
                      className="inline-flex items-center gap-1.5 bg-[#030B18] text-[#F5EAE4] px-3 py-1.5 text-[11px] uppercase tracking-wider hover:bg-[#FE0032] hover:text-white transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Send Status</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="font-medium text-[#030B18]">{eq.full_name}</p>
                    <p className="text-[#313E60]">
                      {eq.mobile_number}
                      {eq.alternate_phone ? ` / ${eq.alternate_phone}` : ""}
                    </p>
                    <p className="text-[#313E60]">
                      {eq.address}, {eq.city}, {eq.state} - {eq.pin_code}
                    </p>
                    {eq.delivery_instructions && (
                      <p className="text-[#313E60]/80">Note: {eq.delivery_instructions}</p>
                    )}
                  </div>

                  <div className="space-y-1.5 text-[#030B18]">
                    {eq.items.map((item, idx) => (
                      <div key={item.id || idx} className="flex justify-between">
                        <span>
                          {item.product_name} ({item.size}, {item.colour}) × {item.quantity}
                        </span>
                        <span className="font-medium">
                          {formatPrice(item.line_total, eq.currency)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between font-semibold pt-2 border-t border-[#F5EAE4]">
                      <span>Total</span>
                      <span>{formatPrice(eq.total, eq.currency)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Order Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px] animate-fade"
            onClick={() => !savingOrder && setShowAddModal(false)}
          />
          <form
            onSubmit={handleAddOrder}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#030B18]/15 p-6 sm:p-8 space-y-5 shadow-2xl animate-modal"
          >
            <div className="flex items-center justify-between border-b border-[#F5EAE4] pb-3">
              <h2 className="font-serif text-2xl font-normal text-[#030B18]">Add Manual Order</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[#313E60] hover:text-[#030B18]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  Customer Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter customer full name"
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  Alternate Phone
                </label>
                <input
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value)}
                  placeholder="Optional"
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">City *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">State *</label>
                <input
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  PIN Code *
                </label>
                <input
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
                  placeholder="6-digit PIN code"
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  Initial Status
                </label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm bg-white text-[#030B18]"
                >
                  {STATUS_OPTIONS.filter((o) => o.value !== "fake").map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                  Delivery Notes
                </label>
                <input
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
                />
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-3 border-t border-[#F5EAE4] pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#030B18]">
                  Order Items
                </span>
                <button
                  type="button"
                  onClick={addItemRow}
                  className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider border border-[#030B18]/25 px-2.5 py-1 hover:border-[#030B18] text-[#030B18]"
                >
                  <Plus className="w-3 h-3" /> Add Item
                </button>
              </div>

              {orderItems.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={item.product_id}
                    onChange={(e) => {
                      const p = products.find((x) => x.id === e.target.value);
                      setOrderItems((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? {
                                ...row,
                                product_id: e.target.value,
                                size: p?.available_sizes?.[0] || row.size,
                                colour: p?.available_colours?.[0]?.colour || row.colour,
                              }
                            : row
                        )
                      );
                    }}
                    className="col-span-5 border border-[#030B18]/20 px-2 py-1.5 text-xs bg-white text-[#030B18]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.effective_price})
                      </option>
                    ))}
                  </select>
                  <input
                    value={item.size}
                    onChange={(e) =>
                      setOrderItems((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, size: e.target.value } : r))
                      )
                    }
                    placeholder="Size"
                    className="col-span-2 border border-[#030B18]/20 px-2 py-1.5 text-xs text-[#030B18]"
                  />
                  <input
                    value={item.colour}
                    onChange={(e) =>
                      setOrderItems((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, colour: e.target.value } : r))
                      )
                    }
                    placeholder="Colour"
                    className="col-span-2 border border-[#030B18]/20 px-2 py-1.5 text-xs text-[#030B18]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={item.quantity}
                    onChange={(e) =>
                      setOrderItems((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, quantity: Math.max(1, Number(e.target.value)) } : r
                        )
                      )
                    }
                    className="col-span-2 border border-[#030B18]/20 px-2 py-1.5 text-xs text-[#030B18]"
                  />
                  <button
                    type="button"
                    onClick={() => setOrderItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1 text-[#FE0032] flex justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="border border-[#030B18]/25 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#030B18]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingOrder}
                className="bg-[#FE0032] text-white px-6 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-[#FE0032]/90 disabled:opacity-50"
              >
                {savingOrder ? "Saving..." : "Save Order"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminEnquiriesPage() {
  return (
    <Suspense fallback={null}>
      <AdminEnquiriesContent />
    </Suspense>
  );
}
