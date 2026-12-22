"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminRequest } from "@/lib/api";
import type { PaginatedResponse, WhatsAppEnquiry } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<WhatsAppEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminRequest<PaginatedResponse<WhatsAppEnquiry>>("/enquiries/")
      .then((res) => setEnquiries(res.results))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="WhatsApp Enquiries">
      <div className="space-y-6">
        <div className="bg-white border border-[#171717]/10 p-4 text-xs text-[#171717]/75">
          These records capture checkout attempts initiated toward WhatsApp. They are{" "}
          <strong>pending enquiries</strong>, not confirmed orders—availability and final confirmation happen in your WhatsApp chat with the customer.
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-xs">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#171717]/60">
            Loading enquiries...
          </p>
        ) : enquiries.length === 0 ? (
          <div className="bg-white border border-[#171717]/10 p-8 text-center text-sm text-[#171717]/60">
            No WhatsApp checkout enquiries recorded yet.
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((eq) => (
              <div
                key={eq.id}
                className="bg-white border border-[#171717]/10 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5F3EF] pb-3">
                  <div>
                    <p className="text-xs font-medium tracking-wider">{eq.order_reference}</p>
                    <p className="text-[11px] text-[#B8B1A5]">
                      {new Date(eq.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className="bg-[#F5F3EF] text-[#171717] px-2.5 py-1 text-[10px] uppercase tracking-wider">
                    Pending WhatsApp Confirmation
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="font-medium">{eq.full_name}</p>
                    <p className="text-[#171717]/75">
                      {eq.mobile_number}
                      {eq.alternate_phone ? ` / ${eq.alternate_phone}` : ""}
                    </p>
                    <p className="text-[#171717]/75">
                      {eq.address}, {eq.city}, {eq.state} - {eq.pin_code}
                    </p>
                    {eq.delivery_instructions && (
                      <p className="text-[#B8B1A5]">Note: {eq.delivery_instructions}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {eq.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.product_name} ({item.size}, {item.colour}) × {item.quantity}
                        </span>
                        <span className="font-medium">
                          {formatPrice(item.line_total, eq.currency)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between font-medium pt-2 border-t border-[#F5F3EF]">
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
    </AdminShell>
  );
}
