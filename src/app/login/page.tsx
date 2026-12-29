"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Phone, KeyRound, ShieldAlert, ArrowRight, CheckCircle2 } from "lucide-react";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const reason = searchParams.get("reason");

  const [tab, setTab] = useState<"STAFF" | "OTP" | "GOOGLE">(
    nextPath.startsWith("/admin") ? "STAFF" : "OTP"
  );
  const [identifier, setIdentifier] = useState("admin@chapterone.edu.np");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("9841234567");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    reason === "staff_required"
      ? "You are signed in as a Student. Please sign in with a Staff or Super Admin account to access the Admin Hub."
      : null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reason === "staff_required") {
      setTab("STAFF");
    }
  }, [reason]);

  const handleStaffSubmit = async (e: React.FormEvent) => {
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

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send OTP");
        return;
      }
      setOtpSent(true);
      if (data.devOtpPreview) {
        setDevOtpHint(data.devOtpPreview);
        setOtpCode(data.devOtpPreview);
      }
    } catch {
      setError("Network error requesting OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Verification failed");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Google login failed");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error during Google login.");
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
          Chapter One Sign In
        </h1>
        <p className="text-xs text-classroom-sageInk">
          Authenticate via Nepal Phone OTP, Google Account, or Staff Password
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-classroom-cream border border-classroom-mintBorder text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("OTP")}
          className={`py-2 rounded-md transition-colors ${
            tab === "OTP" ? "bg-classroom-forest text-white shadow-sm" : "text-classroom-sageInk hover:text-classroom-forestDark"
          }`}
        >
          Phone OTP
        </button>
        <button
          type="button"
          onClick={() => setTab("GOOGLE")}
          className={`py-2 rounded-md transition-colors ${
            tab === "GOOGLE" ? "bg-classroom-forest text-white shadow-sm" : "text-classroom-sageInk hover:text-classroom-forestDark"
          }`}
        >
          Google
        </button>
        <button
          type="button"
          onClick={() => setTab("STAFF")}
          className={`py-2 rounded-md transition-colors ${
            tab === "STAFF" ? "bg-classroom-forest text-white shadow-sm" : "text-classroom-sageInk hover:text-classroom-forestDark"
          }`}
        >
          Password
        </button>
      </div>

      {tab === "STAFF" && (
        <form onSubmit={handleStaffSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-classroom-forestDark font-semibold mb-1">
              Email or +977 Phone
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark focus:outline-none focus:border-classroom-forest"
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
              className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark focus:outline-none focus:border-classroom-forest"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
          >
            <KeyRound className="w-4 h-4" />
            <span>{loading ? "Signing In..." : "Sign In to Console"}</span>
          </button>
        </form>
      )}

      {tab === "OTP" && !otpSent && (
        <form onSubmit={handleRequestOtp} className="space-y-4 text-xs">
          <div>
            <label className="block text-classroom-forestDark font-semibold mb-1">
              Mobile Number (Nepal +977)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 font-mono text-classroom-sageInk font-bold">+977</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full pl-14 pr-3 py-2.5 font-mono rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark focus:outline-none focus:border-classroom-forest"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
          >
            <Phone className="w-4 h-4" />
            <span>{loading ? "Sending..." : "Send 6-Digit OTP"}</span>
          </button>
        </form>
      )}

      {tab === "OTP" && otpSent && (
        <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
          {devOtpHint && (
            <div className="p-2.5 rounded-lg bg-classroom-mint border border-classroom-mintBorder text-classroom-forest font-mono font-bold text-center">
              Sandbox OTP: <strong>{devOtpHint}</strong>
            </div>
          )}
          <div>
            <label className="block text-classroom-forestDark font-semibold mb-1">
              6-Digit Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              required
              className="w-full px-3 py-2.5 text-center font-mono text-lg tracking-widest rounded-lg bg-classroom-cream border-2 border-classroom-mintBorder text-classroom-forestDark font-bold focus:outline-none focus:border-classroom-forest"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{loading ? "Verifying..." : "Verify & Continue"}</span>
          </button>
        </form>
      )}

      {tab === "GOOGLE" && (
        <div className="space-y-4 text-center">
          <p className="text-xs text-classroom-sageInk">
            Instant Google Workspace / Gmail sign-on for registered scholars.
          </p>
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 rounded-lg bg-classroom-cream hover:bg-classroom-mint border-2 border-classroom-mintBorder text-classroom-forestDark font-semibold text-sm flex items-center justify-center gap-2 shadow-sm"
          >
            <span>{loading ? "Signing In..." : "Continue with Google"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="pt-4 border-t border-classroom-mintBorder text-center">
        <Link href="/" className="text-xs text-classroom-sageInk font-semibold hover:text-classroom-forest">
          ← Return to Chapter One Home
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <Suspense fallback={<div className="text-xs text-classroom-sageInk">Loading gateway...</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
