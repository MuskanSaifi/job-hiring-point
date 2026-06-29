"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field, TextInput } from "@/components/ui/fields";

export function passwordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!password) return { score: 0, label: "", color: "bg-slate-200" };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score: 1, label: "Weak", color: "bg-red-500" };
  if (score <= 3) return { score: 2, label: "Fair", color: "bg-amber-500" };
  return { score: 3, label: "Strong", color: "bg-emerald-500" };
}

export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  showStrength,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: "new-password" | "current-password";
  placeholder?: string;
  showStrength?: boolean;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? passwordStrength(value) : null;

  return (
    <Field label={label} required={required}>
      <div className="relative">
        <TextInput
          type={visible ? "text" : "password"}
          required={required}
          minLength={showStrength ? 8 : undefined}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pr-11"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {showStrength && value ? (
        <div className="mt-2">
          <div className="flex gap-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full ${
                  strength && i <= strength.score ? strength.color : "bg-slate-200"
                }`}
              />
            ))}
          </div>
          {strength?.label ? (
            <p className="mt-1 text-xs text-slate-500">Password strength: {strength.label}</p>
          ) : null}
        </div>
      ) : null}
    </Field>
  );
}
