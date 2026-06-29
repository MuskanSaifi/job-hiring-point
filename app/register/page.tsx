import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-brand-50/40 text-sm text-slate-500">
          Loading…
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
