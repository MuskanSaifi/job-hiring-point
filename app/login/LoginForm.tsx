"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { AuthShell } from "@/components/auth/AuthShell";
import { PhoneOtpAuth } from "@/components/auth/PhoneOtpAuth";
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
      subtitle={`Enter your mobile number — we'll send a one-time OTP to sign in as ${roleLabel(role).toLowerCase()}.`}
      footer={
        <>
          New to Job Hiring Point?{" "}
          <Link href={registerHref} className="font-semibold text-brand-light hover:underline">
            Register with mobile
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

        <PhoneOtpAuth
          purpose="login"
          role={role}
          onRoleMismatch={(actual) => {
            toast.error(`This number is registered as ${roleLabel(actual)}`);
            if (actual !== role) switchRole(actual);
          }}
          onSuccess={(user) => {
            setUser(user);
            toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
            router.push(resolvePostAuthPath(user.role, redirect, "login"));
          }}
        />

        <p className="text-center text-xs text-slate-500">
          Dev test login: <span className="font-mono">9999999999</span> + OTP{" "}
          <span className="font-mono">999999</span>
          {" "}(run <span className="font-mono">npm run seed</span> in web folder first, or register once)
        </p>
      </div>
    </AuthShell>
  );
}
