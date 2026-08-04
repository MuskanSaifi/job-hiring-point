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
import { RoleContextBanner } from "@/components/auth/AuthSteps";
import { afterAuthHint, authSubtitle } from "@/lib/auth-copy";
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
  const [showPassword, setShowPassword] = useState(false);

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
      subtitle={authSubtitle("login", role)}
      footer={
        <>
          New to Job Hiring Point?{" "}
          <Link href={registerHref} className="font-semibold text-brand-light hover:underline">
            Create {role === "recruiter" ? "recruiter" : "seeker"} account
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            I am a
          </p>
          <RoleSelector mode="login" value={role} onChange={switchRole} />
        </div>

        <RoleContextBanner
          title={role === "recruiter" ? "Recruiter sign-in" : "Job seeker sign-in"}
          body={afterAuthHint(role, "login")}
        />

        {!showPassword ? (
          <>
            <p className="text-xs font-semibold text-slate-500">Sign in with OTP (recommended)</p>
            <IdentityOtpAuth
              purpose="login"
              role={role}
              onRoleMismatch={(actual) => setRole(actual)}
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
          </>
        ) : (
          <>
            <p className="text-xs font-semibold text-slate-500">Sign in with email & password</p>
            <EmailPasswordAuth
              onSuccess={(user) => {
                setUser(user);
                toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
                router.push(resolvePostAuthPath(user.role, redirect, "login"));
              }}
            />
          </>
        )}

        <button
          type="button"
          className="w-full text-center text-sm font-semibold text-brand-light hover:underline"
          onClick={() => setShowPassword((v) => !v)}
        >
          {showPassword ? "← Use mobile / email OTP instead" : "Have a password? Sign in with email"}
        </button>

        <p className="text-center text-xs text-slate-500">
          <Link href="/forgot-password" className="font-semibold text-brand-light hover:underline">
            Forgot password?
          </Link>
        </p>

        {process.env.NODE_ENV === "development" ? (
          <p className="text-center text-xs text-slate-400">
            Dev: <span className="font-mono">9999999999</span> + OTP{" "}
            <span className="font-mono">999999</span>
          </p>
        ) : null}
      </div>
    </AuthShell>
  );
}
