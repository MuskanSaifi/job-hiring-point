"use client";

import { useRouter } from "next/navigation";
import { ContentPage } from "@/components/marketing/ContentPage";
import { SwitchRolePanel } from "@/components/account/SwitchRolePanel";
import { useAuthStore } from "@/store/authStore";

export default function SettingsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return (
      <ContentPage title="Account settings" subtitle="Sign in to manage your account.">
        <p className="text-sm text-slate-600">
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="font-semibold text-brand-light hover:underline"
          >
            Sign in
          </button>
        </p>
      </ContentPage>
    );
  }

  const displayId = user.phone || user.email || "your account";

  return (
    <ContentPage title="Account settings" subtitle={`Signed in as ${displayId}`}>
      <div className="not-prose flex max-w-md flex-col gap-6">
        <SwitchRolePanel />

        {user.email && !user.phone ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Email sign-in</h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with your email and password. You can set or reset it from{" "}
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="font-semibold text-brand-light hover:underline"
              >
                forgot password
              </button>
              .
            </p>
          </div>
        ) : null}
      </div>
    </ContentPage>
  );
}
