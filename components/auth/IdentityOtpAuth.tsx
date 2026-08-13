"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Field, PrimaryButton, TextInput } from "@/components/ui/fields";
import type { UserRole } from "@/types";
import { loginUrl, roleToParam } from "@/lib/auth-redirect";

import {
  isCompleteOtp,
  normalizeOtpInput,
  OTP_LENGTH,
  OTP_PLACEHOLDER,
  otpFieldLabel,
  otpValidationMessage,
} from "@/lib/otp-config";
import { isValidWebsiteInput } from "@/lib/website";
import { AuthStepBar } from "@/components/auth/AuthSteps";

type AuthUser = {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: UserRole;
};

type IdentityOtpAuthProps = {
  purpose: "register" | "login";
  role: UserRole;
  name?: string;
  acceptedTerms?: boolean;
  onSuccess: (user: AuthUser) => void;
  onRoleMismatch?: (actualRole: UserRole) => void;
};

type RegStep = "email" | "phone" | "website" | "otp";
type LoginStep = "identifier" | "otp";

export function IdentityOtpAuth({
  purpose,
  role,
  name,
  acceptedTerms = false,
  onSuccess,
  onRoleMismatch,
}: IdentityOtpAuthProps) {
  const [phoneRequired, setPhoneRequired] = useState(true);
  const [websiteRequired, setWebsiteRequired] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [loginInput, setLoginInput] = useState("");
  const [otp, setOtp] = useState("");
  const [regStep, setRegStep] = useState<RegStep>("email");
  const [loginStep, setLoginStep] = useState<LoginStep>("identifier");
  const [channel, setChannel] = useState<"sms" | "email">("sms");
  const [masked, setMasked] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (purpose !== "register") {
      setSettingsLoaded(true);
      return;
    }
    void fetch(`/api/auth/registration-settings?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.phoneRequiredOnRegister === "boolean") {
          setPhoneRequired(data.phoneRequiredOnRegister);
        }
        if (typeof data.websiteRequiredOnRecruiterRegister === "boolean") {
          setWebsiteRequired(data.websiteRequiredOnRecruiterRegister);
        }
      })
      .catch(() => {
        /* keep default true */
      })
      .finally(() => setSettingsLoaded(true));
  }, [purpose]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    if (
      (purpose === "register" && regStep === "otp") ||
      (purpose === "login" && loginStep === "otp")
    ) {
      otpRef.current?.focus();
    }
  }, [purpose, regStep, loginStep]);

  const stepLabels =
    role === "recruiter" && websiteRequired
      ? ["Account", "Mobile", "Company", "Verify"]
      : ["Account", "Mobile", "Verify"];

  function regStepIndex(): number {
    if (regStep === "email") return 0;
    if (regStep === "phone") return 1;
    if (regStep === "website") return Math.min(2, stepLabels.length - 2);
    return stepLabels.length - 1;
  }

  async function sendRegisterOtp(skipPhone = false) {
    setError(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address");
      return;
    }
    if (purpose === "register" && (!name || name.trim().length < 2)) {
      setError("Enter your full name (at least 2 characters)");
      return;
    }
    if (purpose === "register" && !acceptedTerms) {
      setError("Accept the Terms and Privacy Policy to continue");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "").slice(-10);
    if (!skipPhone && phoneRequired && phoneDigits.length !== 10) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    if (!skipPhone && !phoneRequired && phoneDigits.length > 0 && phoneDigits.length !== 10) {
      setError("Enter a valid 10-digit mobile number or leave blank");
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        purpose: "register",
        email: trimmedEmail,
        phone: skipPhone || phoneDigits.length === 0 ? undefined : phoneDigits,
        name: name?.trim(),
        role,
        acceptedTerms: true as const,
      };
      if (role === "recruiter" && companyWebsite.trim()) {
        payload.companyWebsite = companyWebsite.trim();
      }

      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not continue");
        return;
      }

      setIdentifier(data.identifier as string);
      setChannel(data.channel as "sms" | "email");
      setMasked(data.masked as string);
      setRegStep("otp");
      setCountdown(60);
      setOtp("");
    } finally {
      setLoading(false);
    }
  }

  async function checkEmailAvailable(): Promise<boolean> {
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address");
      return false;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/check-availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "This email cannot be used");
        return false;
      }
      return true;
    } finally {
      setLoading(false);
    }
  }

  function continueFromPhone() {
    setError(null);
    const phoneDigits = phone.replace(/\D/g, "").slice(-10);
    if (phoneRequired && phoneDigits.length !== 10) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    if (!phoneRequired && phoneDigits.length > 0 && phoneDigits.length !== 10) {
      setError("Enter a valid 10-digit mobile number or leave blank");
      return;
    }
    if (role === "recruiter" && websiteRequired) {
      setRegStep("website");
      return;
    }
    if (role === "recruiter" && companyWebsite.trim() && !isValidWebsiteInput(companyWebsite)) {
      setError("Enter a valid company website (e.g. https://company.com)");
      return;
    }
    void sendRegisterOtp(false);
  }

  function continueFromWebsite() {
    setError(null);
    const raw = companyWebsite.trim();
    if (!raw) {
      setError("Company website is required");
      return;
    }
    if (!isValidWebsiteInput(raw)) {
      setError("Enter a valid company website (e.g. https://company.com)");
      return;
    }
    void sendRegisterOtp(false);
  }

  function regOtpBackStep(): RegStep {
    if (role === "recruiter" && websiteRequired) return "website";
    return "phone";
  }

  async function sendLoginOtp() {
    setError(null);
    const trimmed = loginInput.trim();
    if (!trimmed) {
      setError("Enter your email or mobile number");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose: "login",
          identifier: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Could not send OTP";
        if (res.status === 400 && msg.includes("register")) {
          setError(`${msg} Tap "Register free" below to create an account.`);
        } else {
          setError(msg);
        }
        return;
      }

      setIdentifier(data.identifier as string);
      setChannel(data.channel as "sms" | "email");
      setMasked(data.masked as string);
      setLoginStep("otp");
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
          identifier,
          otp,
          purpose,
          expectedRole: purpose === "login" ? role : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Verification failed");
        return;
      }
      if (data.roleCorrected && purpose === "login" && data.user?.role) {
        onRoleMismatch?.(data.user.role as UserRole);
      }
      onSuccess(data.user);
    } finally {
      setLoading(false);
    }
  }

  if (purpose === "login" && loginStep === "otp") {
    return (
      <form onSubmit={verifyOtp} className="space-y-4">
        <p className="text-sm text-slate-600">
          {channel === "sms" ? (
            <>
              6-digit SMS OTP sent to{" "}
              <span className="font-semibold text-brand">{masked}</span>
            </>
          ) : (
            <>
              Enter the {OTP_LENGTH}-digit code sent to{" "}
              <span className="font-semibold text-brand">{masked}</span>
            </>
          )}
        </p>

        <Field label={otpFieldLabel()} required>
          <TextInput
            ref={otpRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            placeholder={OTP_PLACEHOLDER}
            value={otp}
            onChange={(e) => setOtp(normalizeOtpInput(e.target.value))}
            className="text-center text-lg tracking-[0.4em] font-mono"
          />
        </Field>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <PrimaryButton type="submit" disabled={loading || !isCompleteOtp(otp)}>
          {loading ? "Verifying…" : "Verify & sign in"}
        </PrimaryButton>

        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            className="font-semibold text-slate-500 hover:text-brand"
            onClick={() => {
              setLoginStep("identifier");
              setOtp("");
              setError(null);
            }}
          >
            ← Change email / mobile
          </button>
          <button
            type="button"
            disabled={countdown > 0 || loading}
            className="font-semibold text-brand-light hover:underline disabled:text-slate-400"
            onClick={() => void sendLoginOtp()}
          >
            {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
          </button>
        </div>
      </form>
    );
  }

  const alreadyRegistered =
    !!error && /already registered|deactivated account/i.test(error);
  const signInHref = loginUrl(roleToParam(role === "recruiter" ? "recruiter" : "job_seeker"));

  if (purpose === "register" && regStep === "otp") {
    return (
      <form onSubmit={verifyOtp} className="space-y-4">
        <AuthStepBar steps={stepLabels} activeIndex={regStepIndex()} />
        <p className="text-sm text-slate-600">
          {channel === "sms" ? "6-digit SMS OTP sent to " : "6-digit email OTP sent to "}
          <span className="font-semibold text-brand">{masked}</span>
        </p>

        <Field label={otpFieldLabel()} required>
          <TextInput
            ref={otpRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            placeholder={OTP_PLACEHOLDER}
            value={otp}
            onChange={(e) => setOtp(normalizeOtpInput(e.target.value))}
            className="text-center text-lg tracking-[0.4em] font-mono"
          />
        </Field>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <PrimaryButton type="submit" disabled={loading || !isCompleteOtp(otp)}>
          {loading
            ? "Verifying…"
            : role === "recruiter"
              ? "Verify & set up company"
              : "Verify & build profile"}
        </PrimaryButton>

        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            className="font-semibold text-slate-500 hover:text-brand"
            onClick={() => {
              setRegStep(regOtpBackStep());
              setOtp("");
              setError(null);
            }}
          >
            ← Go back
          </button>
          <button
            type="button"
            disabled={countdown > 0 || loading}
            className="font-semibold text-brand-light hover:underline disabled:text-slate-400"
            onClick={() => void sendRegisterOtp(false)}
          >
            {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
          </button>
        </div>
      </form>
    );
  }

  if (purpose === "register" && regStep === "website") {
    return (
      <div className="space-y-4">
        <AuthStepBar steps={stepLabels} activeIndex={regStepIndex()} />
        <p className="text-sm text-slate-600">
          Hiring contact: <span className="font-semibold text-brand">{email}</span>
        </p>

        <Field label="Company website" required>
          <TextInput
            type="url"
            autoComplete="url"
            placeholder="https://yourcompany.com"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
          />
        </Field>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <PrimaryButton
          type="button"
          disabled={loading || !companyWebsite.trim()}
          onClick={() => continueFromWebsite()}
        >
          {loading ? "Please wait…" : "Send 6-digit SMS OTP"}
        </PrimaryButton>

        <button
          type="button"
          className="w-full text-center text-xs font-semibold text-slate-500 hover:text-brand"
          onClick={() => {
            setRegStep("phone");
            setError(null);
          }}
        >
          ← Change mobile
        </button>
      </div>
    );
  }

  if (purpose === "register" && regStep === "phone") {
    return (
      <div className="space-y-4">
        <AuthStepBar steps={stepLabels} activeIndex={regStepIndex()} />
        <p className="text-sm text-slate-600">
          Account email: <span className="font-semibold text-brand">{email}</span>
        </p>
        <p className="text-xs text-slate-500">
          {role === "recruiter"
            ? "We’ll SMS a 6-digit OTP to verify your mobile for hiring alerts."
            : "We’ll SMS a 6-digit OTP so recruiters can reach you about jobs."}
        </p>

        <Field label="Mobile number" required={phoneRequired}>
          <div className="flex gap-2">
            <span className="flex h-11 shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600">
              +91
            </span>
            <TextInput
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={phoneRequired ? "98765 43210" : "Optional — leave blank to skip"}
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className="flex-1"
            />
          </div>
        </Field>

        {role === "recruiter" && !websiteRequired ? (
          <Field label="Company website">
            <TextInput
              type="url"
              autoComplete="url"
              placeholder="Optional — https://yourcompany.com"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
            />
          </Field>
        ) : null}

        {error ? (
          <div className="space-y-1">
            <p className="text-sm text-red-600">{error}</p>
            {alreadyRegistered ? (
              <p className="text-xs text-slate-600">
                Already have an account?{" "}
                <Link href={signInHref} className="font-semibold text-brand-light hover:underline">
                  Sign in
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}

        <PrimaryButton
          type="button"
          disabled={loading || (phoneRequired && phone.length !== 10)}
          onClick={() => continueFromPhone()}
        >
          {loading
            ? "Please wait…"
            : phone.length === 10
              ? "Send 6-digit SMS OTP"
              : phoneRequired
                ? "Enter mobile to continue"
                : "Continue with email only"}
        </PrimaryButton>

        {!phoneRequired ? (
          <button
            type="button"
            disabled={loading}
            className="w-full text-center text-xs font-semibold text-slate-500 hover:text-brand"
            onClick={() => {
              if (role === "recruiter" && websiteRequired) {
                setError(null);
                setRegStep("website");
                return;
              }
              void sendRegisterOtp(true);
            }}
          >
            Skip mobile — register with email only
          </button>
        ) : null}

        <button
          type="button"
          className="w-full text-center text-xs font-semibold text-slate-500 hover:text-brand"
          onClick={() => {
            setRegStep("email");
            setError(null);
          }}
        >
          ← Change email
        </button>
      </div>
    );
  }

  if (purpose === "register") {
    if (!settingsLoaded) {
      return <p className="text-sm text-slate-500">Loading…</p>;
    }

    const canProceed =
      acceptedTerms && !!name && name.trim().length >= 2 && email.trim().includes("@");

    return (
      <div className="space-y-4">
        <AuthStepBar steps={stepLabels} activeIndex={0} />
        <Field label={role === "recruiter" ? "Work email" : "Email address"} required>
          <TextInput
            type="email"
            autoComplete="email"
            placeholder={role === "recruiter" ? "you@company.com" : "you@example.com"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        {error ? (
          <div className="space-y-1">
            <p className="text-sm text-red-600">{error}</p>
            {alreadyRegistered ? (
              <p className="text-xs text-slate-600">
                Already have an account?{" "}
                <Link href={signInHref} className="font-semibold text-brand-light hover:underline">
                  Sign in
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}

        <PrimaryButton
          type="button"
          disabled={loading || !canProceed}
          onClick={() => {
            void (async () => {
              setError(null);
              if (!(await checkEmailAvailable())) return;
              setRegStep("phone");
            })();
          }}
        >
          {loading ? "Checking…" : "Continue"}
        </PrimaryButton>

        {!acceptedTerms ? (
          <p className="text-xs text-amber-700">Accept terms above to continue.</p>
        ) : !name || name.trim().length < 2 ? (
          <p className="text-xs text-amber-700">Enter your full name above to continue.</p>
        ) : (
          <p className="text-xs text-slate-500">
            {phoneRequired
              ? role === "recruiter" && websiteRequired
                ? "Next: mobile → company website → 6-digit SMS OTP."
                : "Next: mobile number — you’ll get a 6-digit SMS OTP."
              : role === "recruiter"
                ? "Next: mobile (optional). You can add company website if you like."
                : "Next: mobile (optional) — you can register with email only."}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Field label="Email or mobile number" required>
        <TextInput
          type="text"
          autoComplete="username"
          placeholder="you@example.com or 9876543210"
          value={loginInput}
          onChange={(e) => setLoginInput(e.target.value)}
        />
      </Field>
      <p className="text-xs text-slate-500">
        We’ll send a 6-digit OTP by SMS (or email if no mobile is on file).
      </p>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <PrimaryButton
        type="button"
        disabled={loading || !loginInput.trim()}
        onClick={() => void sendLoginOtp()}
      >
        {loading ? "Sending OTP…" : "Send 6-digit OTP"}
      </PrimaryButton>
    </div>
  );
}
