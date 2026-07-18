"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { IdentityOtpAuth } from "@/components/auth/IdentityOtpAuth";
import { EmailPasswordAuth } from "@/components/auth/EmailPasswordAuth";
import { RoleSelector } from "@/components/auth/RoleSelector";
import {
  loginUrl,
  paramToRole,
  registerUrl,
  resolvePostAuthPath,
  roleLabel,
  roleToParam,
  safeRedirect,
} from "@/lib/auth-redirect";
import type { UserRole } from "@/types";

type LoginFormProps = {
  defaultRole?: UserRole;
};

function roleFromPath(pathname: string | null): UserRole | null {
  if (pathname?.startsWith("/login/recruiter")) return "recruiter";
  if (pathname?.startsWith("/login/seeker")) return "job_seeker";
  return null;
}

export function LoginForm({ defaultRole }: LoginFormProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);

  const redirect = safeRedirect(params.get("redirect"));
  const initialRole =
    defaultRole ?? roleFromPath(pathname) ?? paramToRole(params.get("role"));

  const [role, setRole] = useState<UserRole>(initialRole);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  function switchRole(next: UserRole) {
    setRole(next);
    router.replace(loginUrl(roleToParam(next), redirect));
  }

  const registerHref = registerUrl(roleToParam(role), redirect);

  return (
    <AuthShell
      role={role}
      title="Sign in"
      subtitle={`Sign in with email or mobile — OTP verification for ${roleLabel(role).toLowerCase()} accounts.`}
      footer={
        <>
          New to Job Hiring Point?{" "}
          <Link href={registerHref} className="font-semibold text-brand-light hover:underline">
            Register free
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            I am a
          </p>
          <RoleSelector value={role} onChange={switchRole} />
        </div>

        <IdentityOtpAuth
          purpose="login"
          role={role}
          onSuccess={(user) => {
            setUser(user);
            if (user.role !== role) {
              toast.success(
                `Signed in as ${roleLabel(user.role)}. Change account type anytime in Settings.`
              );
            } else {
              toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
            }
            router.push(resolvePostAuthPath(user.role, redirect, "login"));
          }}
        />

        <p className="text-center text-xs text-slate-500">
          <Link href="/forgot-password" className="font-semibold text-brand-light hover:underline">
            Forgot password?
          </Link>
          {" · "}
          Email-only accounts: use OTP above or reset password to sign in with email.
        </p>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center" aria-hidden>
            <div className="w-full border-t border-slate-200" />
          </div>
          <p className="relative mx-auto w-fit bg-white px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Or password login
          </p>
        </div>

        <EmailPasswordAuth
          onSuccess={(user) => {
            setUser(user);
            toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
            router.push(resolvePostAuthPath(user.role, redirect, "login"));
          }}
        />

        <p className="text-center text-xs text-slate-500">
          {process.env.NODE_ENV === "development" ? (
            <>
              Dev test login: <span className="font-mono">9999999999</span> + OTP{" "}
              <span className="font-mono">999999</span> (run{" "}
              <span className="font-mono">npm run seed</span> in web folder first)
            </>
          ) : (
            "No phone on file? Check your email for the OTP code (server logs in dev)."
          )}
        </p>
      </div>
    </AuthShell>
  );
}
