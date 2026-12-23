"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { adminLogin, adminSupabaseLogin } from "@/lib/api";
import { isSupabaseAuthEnabled, supabase } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSupabaseAuthEnabled && supabase) {
        const { data, error: sbError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (sbError || !data.session?.access_token) {
          throw new Error(sbError?.message || "Invalid email or password.");
        }
        await adminSupabaseLogin(data.session.access_token);
      } else {
        await adminLogin(email.trim(), password);
      }
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030B18] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#F5EAE4] border border-white/15 p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <p className="font-serif text-3xl tracking-[0.26em] uppercase text-[#030B18]">POPLABELS</p>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#313E60] flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#FE0032]" />
            Admin Studio Access
          </p>
        </div>

        {error && (
          <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-3.5 py-2.5 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
              {isSupabaseAuthEnabled ? "Admin Email" : "Username or Email"}
            </label>
            <input
              required
              type={isSupabaseAuthEnabled ? "email" : "text"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dtharunkrishna65@gmail.com"
              className="w-full bg-white border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FE0032] text-white py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#FE0032]/90 disabled:opacity-50 transition"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs uppercase tracking-[0.18em] text-[#313E60] hover:text-[#FE0032]">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
