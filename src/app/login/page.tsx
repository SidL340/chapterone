"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, KeyRound, ShieldAlert } from "lucide-react";

function AdminLoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "/admin";
  const nextPath = rawNext.startsWith("/admin") ? rawNext : "/admin";
  const reason = searchParams.get("reason");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    reason === "staff_required"
      ? "Administrator permissions are required to access this console."
      : null
  );
  const [loading, setLoading] = useState(false);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full rounded-2xl border-2 border-classroom-mintBorder bg-white p-6 sm:p-8 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 mx-auto rounded-xl bg-classroom-mint border-2 border-classroom-mintBorder flex items-center justify-center text-classroom-forest">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-classroom-forestDark">
          Admin Console Sign In
        </h1>
        <p className="text-xs text-classroom-sageInk">
          Authorized Chapter One Satdobato administrator access only.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleAdminSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block text-classroom-forestDark font-semibold mb-1">
            Admin Email or Phone
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            placeholder="admin@chapterone.edu.np"
            className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/60 focus:outline-none focus:border-classroom-forest"
          />
        </div>
        <div>
          <label className="block text-classroom-forestDark font-semibold mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter password"
            className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/60 focus:outline-none focus:border-classroom-forest"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
        >
          <KeyRound className="w-4 h-4" />
          <span>{loading ? "Signing In..." : "Sign In to Admin CMS"}</span>
        </button>
      </form>

      <div className="pt-4 border-t border-classroom-mintBorder text-center">
        <Link href="/" className="text-xs text-classroom-sageInk font-semibold hover:text-classroom-forest">
          ← Return to Chapter One Website
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-xs text-classroom-sageInk">Loading console...</div>}>
        <AdminLoginFormContent />
      </Suspense>
    </div>
  );
}
