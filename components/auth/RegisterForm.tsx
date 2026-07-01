"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { PhoneOtpAuth } from "@/components/auth/PhoneOtpAuth";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { Field, TextInput } from "@/components/ui/fields";
import {
  loginUrl,
  paramToRole,
  resolvePostAuthPath,
  roleToParam,
  safeRedirect,
} from "@/lib/auth-redirect";
import type { UserRole } from "@/types";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const redirect = safeRedirect(params.get("redirect"));
  const initialRole = paramToRole(params.get("role"));

  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  function switchRole(next: UserRole) {
    setRole(next);
    const sp = new URLSearchParams();
    sp.set("role", roleToParam(next));
    if (redirect) sp.set("redirect", redirect);
    router.replace(`/register?${sp.toString()}`);
  }

  const loginHref = loginUrl(roleToParam(role), redirect);

  return (
    <AuthShell
      role={role}
      title="Create your free account"
      subtitle="Register with your mobile number — quick OTP verification, no password needed."
      footer={
        <>
          Already registered?{" "}
          <Link href={loginHref} className="font-semibold text-brand-light hover:underline">
            Sign in with mobile
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            I want to
          </p>
          <RoleSelector value={role} onChange={switchRole} />
        </div>

        <Field label="Full name" required>
          <TextInput
            required
            autoComplete="name"
            placeholder="As on your resume / ID"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded border-slate-300 text-brand-light focus:ring-brand-light"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-semibold text-brand-light hover:underline" target="_blank">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-semibold text-brand-light hover:underline" target="_blank">
              Privacy Policy
            </Link>
          </span>
        </label>

        {acceptedTerms && name.trim() ? (
          <PhoneOtpAuth
            purpose="register"
            role={role}
            name={name.trim()}
            onSuccess={(user) => {
              setUser(user);
              toast.success("Welcome! Account created with your mobile number.");
              router.push(resolvePostAuthPath(user.role, redirect, "register"));
            }}
          />
        ) : (
          <p className="text-center text-xs text-slate-500">
            {acceptedTerms
              ? "Enter your full name above to continue"
              : "Accept terms above to receive OTP on your mobile"}
          </p>
        )}

        <p className="text-center text-xs text-slate-500">
          {role === "job_seeker"
            ? "Job seekers never pay to apply or create a profile."
            : "Free plan includes 2 active job posts. Upgrade anytime."}
        </p>
      </div>
    </AuthShell>
  );
}
