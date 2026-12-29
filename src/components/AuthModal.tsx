"use client";

import { useState } from "react";
import {
  X,
  Phone,
  Shield,
  ArrowRight,
  CheckCircle2,
  UserCheck,
  Lock,
  KeyRound,
  AlertCircle,
  LogOut,
} from "lucide-react";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthenticatedUser | null;
  onAuthChange: (user: AuthenticatedUser | null) => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onAuthChange,
}: AuthModalProps) {
  const [authMethod, setAuthMethod] = useState<"PHONE" | "GOOGLE" | "STAFF">("PHONE");
  const [phoneNumber, setPhoneNumber] = useState("9841234567");
  const [studentName, setStudentName] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [identifier, setIdentifier] = useState("admin@chapterone.edu.np");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not send OTP");
        return;
      }
      setOtpSent(true);
      if (data.devOtpPreview) {
        setDevOtpHint(data.devOtpPreview);
        setOtp(String(data.devOtpPreview).split(""));
      }
    } catch {
      setErrorMsg("Network error while requesting OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const code = otp.join("");
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          code,
          name: studentName || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "OTP verification failed");
        return;
      }
      onAuthChange(data.user);
      setOtpSent(false);
      onClose();
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid credentials");
        return;
      }
      onAuthChange(data.user);
      onClose();
    } catch {
      setErrorMsg("Network error during login.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Google Sign-In failed");
        return;
      }
      onAuthChange(data.user);
      onClose();
    } catch {
      setErrorMsg("Network error during Google Sign-In.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    onAuthChange(null);
    setIsLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-classroom-forestDark/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border-2 border-classroom-mintBorder bg-white shadow-2xl p-6 sm:p-8 text-classroom-forestDark">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-classroom-sageInk hover:text-classroom-forestDark hover:bg-classroom-mint transition-colors"
          aria-label="Close login modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-xl bg-classroom-mint border-2 border-classroom-mintBorder flex items-center justify-center text-classroom-forest mb-3 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-classroom-forestDark">
            {currentUser ? "Active Sanctuary Session" : "Chapter One Gateway"}
          </h3>
          <p className="text-xs text-classroom-sageInk mt-1">
            {currentUser
              ? `Signed in as ${currentUser.name} (${currentUser.role})`
              : "View your assigned study desk, protected lectures, notes, or Admin CMS"}
          </p>
        </div>

        {currentUser && (
          <div className="mb-6 p-4 rounded-xl bg-classroom-cream border border-classroom-birchBorder space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-classroom-sageInk">Account Name:</span>
              <span className="font-bold text-classroom-forestDark">{currentUser.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-classroom-sageInk">Role / Access:</span>
              <span className="font-mono text-classroom-forest font-bold">{currentUser.role}</span>
            </div>
            {currentUser.phone && (
              <div className="flex justify-between">
                <span className="text-classroom-sageInk">Phone:</span>
                <span className="font-mono text-classroom-forestDark">{currentUser.phone}</span>
              </div>
            )}
            <button
              onClick={handleLogout}
              disabled={isLoading}
              className="w-full mt-2 py-2 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Auth Method Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-classroom-cream border border-classroom-mintBorder mb-6">
          <button
            type="button"
            onClick={() => {
              setAuthMethod("PHONE");
              setErrorMsg(null);
            }}
            className={`py-2 text-[11px] font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
              authMethod === "PHONE"
                ? "bg-classroom-forest text-white shadow-sm"
                : "text-classroom-sageInk hover:text-classroom-forestDark"
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Phone OTP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMethod("GOOGLE");
              setErrorMsg(null);
            }}
            className={`py-2 text-[11px] font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
              authMethod === "GOOGLE"
                ? "bg-classroom-forest text-white shadow-sm"
                : "text-classroom-sageInk hover:text-classroom-forestDark"
            }`}
          >
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMethod("STAFF");
              setErrorMsg(null);
            }}
            className={`py-2 text-[11px] font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
              authMethod === "STAFF"
                ? "bg-classroom-forest text-white shadow-sm"
                : "text-classroom-sageInk hover:text-classroom-forestDark"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-sky-400" />
            <span>Admin/Staff</span>
          </button>
        </div>

        {authMethod === "PHONE" && (
          <div>
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-classroom-forestDark mb-1.5">
                    Full Name (New Students)
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Aarav Shrestha"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/60 focus:outline-none focus:border-classroom-forest mb-3"
                  />

                  <label className="block text-xs font-semibold text-classroom-forestDark mb-1.5">
                    Nepal Mobile Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-mono text-classroom-sageInk font-bold">
                      +977
                    </span>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="9841234567"
                      required
                      className="w-full pl-14 pr-4 py-2 text-sm font-mono rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/60 focus:outline-none focus:border-classroom-forest"
                    />
                  </div>
                  <p className="text-[11px] text-classroom-sageInk mt-1.5">
                    Instant 6-digit verification via SMS & WhatsApp gateway.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <span>{isLoading ? "Sending..." : "Request Instant OTP"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    OTP sent to +977 {phoneNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setDevOtpHint(null);
                    }}
                    className="text-classroom-sageInk hover:text-classroom-forestDark underline text-[11px]"
                  >
                    Change
                  </button>
                </div>

                {devOtpHint && (
                  <div className="p-2 rounded bg-classroom-mint border border-classroom-mintBorder text-[11px] font-mono text-classroom-forest font-bold text-center">
                    Dev Mode Sandbox OTP: <strong>{devOtpHint}</strong>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-classroom-forestDark mb-2">
                    Enter 6-Digit Code
                  </label>
                  <div className="flex gap-2 justify-center">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const newOtp = [...otp];
                          newOtp[idx] = e.target.value;
                          setOtp(newOtp);
                        }}
                        className="w-10 h-11 text-center font-mono text-lg font-bold rounded-lg bg-classroom-cream border-2 border-classroom-mintBorder text-classroom-forestDark focus:border-classroom-forest focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white flex items-center justify-center gap-2 transition-all"
                >
                  <Shield className="w-4 h-4" />
                  <span>{isLoading ? "Verifying..." : "Verify & Access Sanctuary"}</span>
                </button>
              </form>
            )}
          </div>
        )}

        {authMethod === "GOOGLE" && (
          <div className="space-y-4 text-center">
            <p className="text-xs text-classroom-bodyInk leading-relaxed">
              Sign in with your Google account for instant access to your assigned desk, coaching lectures, and notes.
            </p>
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-lg bg-classroom-cream hover:bg-classroom-mint border-2 border-classroom-mintBorder text-classroom-forestDark font-semibold text-sm flex items-center justify-center gap-3 transition-colors shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isLoading ? "Connecting..." : "Continue with Google"}</span>
            </button>
          </div>
        )}

        {authMethod === "STAFF" && (
          <form onSubmit={handleStaffLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-classroom-forestDark mb-1.5">
                Email or Phone
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark focus:outline-none focus:border-classroom-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-classroom-forestDark mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full px-3 py-2 text-sm rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark focus:outline-none focus:border-classroom-forest"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white flex items-center justify-center gap-2 transition-all"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isLoading ? "Signing In..." : "Sign In to Staff / Admin"}</span>
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-classroom-mintBorder text-center">
          <p className="text-[11px] text-classroom-sageInk flex items-center justify-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
            HTTP-Only JWT Session • Role-Protected Access
          </p>
        </div>
      </div>
    </div>
  );
}
