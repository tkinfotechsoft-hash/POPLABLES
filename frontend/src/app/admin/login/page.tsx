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
    <div className="min-h-screen bg-[#F5F3EF] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-[#171717]/10 p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <p className="font-serif text-3xl tracking-[0.26em] uppercase">POPLABELS</p>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5] flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Admin Studio Access
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
              {isSupabaseAuthEnabled ? "Admin Email" : "Username or Email"}
            </label>
            <input
              required
              type={isSupabaseAuthEnabled ? "email" : "text"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dtharunkrishna65@gmail.com"
              className="w-full border border-[#171717]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-[#171717]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#171717] text-white py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/85 disabled:opacity-50 transition"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs uppercase tracking-[0.18em] text-[#B8B1A5] hover:text-[#171717]">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
