"use client";

import { useState } from "react";
import { X, Phone, Shield, ArrowRight, CheckCircle2, UserCheck, Lock } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: string | null;
  onLoginSuccess: (name: string) => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
}: AuthModalProps) {
  const [authMethod, setAuthMethod] = useState<"PHONE" | "GOOGLE">("PHONE");
  const [phoneNumber, setPhoneNumber] = useState("9876543210");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(["4", "2", "8", "1", "9", "0"]);
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onLoginSuccess("Aman Sharma (Verified)");
      onClose();
    }, 600);
  };

  const handleGoogleSignIn = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onLoginSuccess("Aman Sharma (Google)");
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-oxford-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-xl border border-oxford-700 bg-oxford-900 shadow-2xl p-6 sm:p-8 text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-oxford-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-xl bg-oxford-800 border border-brass-400/30 flex items-center justify-center text-brass-400 mb-3 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-slate-50">Chapter One Gateway</h3>
          <p className="text-xs text-slate-400 mt-1">
            Access your reserved desk, live Zoom coaching, and hostel room
          </p>
        </div>

        {/* Auth Method Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-oxford-950 border border-oxford-800 mb-6">
          <button
            onClick={() => setAuthMethod("PHONE")}
            className={`py-2 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-2 ${
              authMethod === "PHONE"
                ? "bg-oxford-800 text-slate-100 border border-oxford-700 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Phone className="w-3.5 h-3.5 text-brass-400" />
            <span>Phone OTP</span>
          </button>
          <button
            onClick={() => setAuthMethod("GOOGLE")}
            className={`py-2 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-2 ${
              authMethod === "GOOGLE"
                ? "bg-oxford-800 text-slate-100 border border-oxford-700 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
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
            <span>Google Account</span>
          </button>
        </div>

        {authMethod === "PHONE" ? (
          <div>
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Enter Mobile Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-mono text-slate-400">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="98765 43210"
                      required
                      className="w-full pl-12 pr-4 py-2 text-sm font-mono rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brass-400"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    We will send an automated 6-digit OTP via WhatsApp & SMS.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 flex items-center justify-center gap-2 transition-all shadow-md shadow-brass-500/10"
                >
                  <span>Request Instant OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    OTP sent to +91 {phoneNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-slate-400 hover:text-white underline text-[11px]"
                  >
                    Change
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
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
                        className="w-10 h-11 text-center font-mono text-lg font-bold rounded-lg bg-oxford-950 border border-oxford-700 text-brass-300 focus:border-brass-400 focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 flex items-center justify-center gap-2 transition-all"
                >
                  {isVerifying ? (
                    <span className="inline-block animate-spin mr-2">⏳</span>
                  ) : (
                    <Shield className="w-4 h-4" />
                  )}
                  <span>Verify & Access Sanctuary</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-xs text-slate-300 leading-relaxed">
              Sign in with your official registered Google Workspace or Gmail account for instant single sign-on.
            </p>
            <button
              onClick={handleGoogleSignIn}
              disabled={isVerifying}
              className="w-full py-3 px-4 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-medium text-sm flex items-center justify-center gap-3 transition-colors shadow-lg"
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
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {/* Security badge footer */}
        <div className="mt-6 pt-4 border-t border-oxford-800 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            256-Bit Encrypted Session • Biometric Turnstile Sync Enabled
          </p>
        </div>
      </div>
    </div>
  );
}
