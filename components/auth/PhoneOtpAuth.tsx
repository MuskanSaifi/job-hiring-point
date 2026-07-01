"use client";

import { useEffect, useRef, useState } from "react";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";
import { formatPhoneDisplay } from "@/lib/phone";
import type { UserRole } from "@/types";

type PhoneOtpAuthProps = {
  purpose: "register" | "login";
  role: UserRole;
  name?: string;
  onSuccess: (user: {
    id: string;
    email: string;
    phone: string | null;
    name: string;
    role: UserRole;
  }) => void;
  onRoleMismatch?: (actualRole: UserRole) => void;
};

export function PhoneOtpAuth({
  purpose,
  role,
  name,
  onSuccess,
  onRoleMismatch,
}: PhoneOtpAuthProps) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    if (step === "otp") otpRef.current?.focus();
  }, [step]);

  async function sendOtp() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          purpose,
          name: purpose === "register" ? name : undefined,
          role: purpose === "register" ? role : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Could not send OTP";
        if (purpose === "login" && res.status === 400 && msg.includes("register")) {
          setError(`${msg} Tap "Register free" below to create an account.`);
        } else {
          setError(msg);
        }
        return;
      }
      setStep("otp");
      setCountdown(60);
      setOtp("");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          phone,
          otp,
          purpose,
          expectedRole: purpose === "login" ? role : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.actualRole && onRoleMismatch) {
          onRoleMismatch(data.actualRole as UserRole);
        }
        setError(data.error || "Verification failed");
        return;
      }
      onSuccess(data.user);
    } finally {
      setLoading(false);
    }
  }

  if (step === "otp") {
    return (
      <form onSubmit={verifyOtp} className="space-y-4">
        <p className="text-sm text-slate-600">
          OTP sent to{" "}
          <span className="font-semibold text-brand">{formatPhoneDisplay(phone.replace(/\D/g, "").slice(-10))}</span>
        </p>

        <Field label="6-digit OTP" required>
          <TextInput
            ref={otpRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="• • • • • •"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="text-center text-lg tracking-[0.4em] font-mono"
          />
        </Field>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <PrimaryButton type="submit" disabled={loading || otp.length !== 6}>
          {loading ? "Verifying…" : purpose === "register" ? "Verify & create account" : "Verify & sign in"}
        </PrimaryButton>

        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            className="font-semibold text-slate-500 hover:text-brand"
            onClick={() => {
              setStep("phone");
              setOtp("");
              setError(null);
            }}
          >
            ← Change number
          </button>
          <button
            type="button"
            disabled={countdown > 0 || loading}
            className="font-semibold text-brand-light hover:underline disabled:text-slate-400"
            onClick={() => void sendOtp()}
          >
            {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <Field label="Mobile number" required>
        <div className="flex gap-2">
          <span className="flex h-11 shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600">
            +91
          </span>
          <TextInput
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            className="flex-1"
          />
        </div>
      </Field>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <PrimaryButton
        type="button"
        disabled={loading || phone.length !== 10}
        onClick={() => void sendOtp()}
      >
        {loading ? "Sending OTP…" : "Send OTP"}
      </PrimaryButton>
    </div>
  );
}
