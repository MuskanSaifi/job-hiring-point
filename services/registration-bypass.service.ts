import { connectDB } from "@/lib/db";
import { RegistrationBypassSettings } from "@/models/RegistrationBypassSettings";

const SETTINGS_KEY = "default";

export type BypassSettingsView = {
  enabled: boolean;
  active: boolean;
  expiresAt: string | null;
  bypassOtps: string[];
  phoneRequiredOnRegister: boolean;
  note: string;
  source: "admin" | "env" | "development" | "off";
  updatedAt: string | null;
};

function envBypassEnabled() {
  return process.env.REGISTRATION_BYPASS_ENABLED === "true";
}

function envBypassOtps(): string[] {
  const raw =
    process.env.REGISTRATION_BYPASS_OTP ??
    process.env.OTP_TEST_CODE ??
    "000000";
  return raw
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
}

function adminControlAllowed() {
  if (process.env.REGISTRATION_BYPASS_ALLOW_ADMIN === "false") return false;
  return true;
}

function isExpired(expiresAt: Date | null | undefined) {
  return !!expiresAt && expiresAt.getTime() <= Date.now();
}

function readPhoneRequired(value: unknown): boolean {
  return value !== false;
}

function readWebsiteRequired(value: unknown): boolean {
  return value === true;
}

/** Read settings doc — never mutates on read (avoids stale upsert side effects). */
async function readAdminDoc() {
  await connectDB();
  let doc = await RegistrationBypassSettings.findOne({ key: SETTINGS_KEY });
  if (!doc) {
    doc = await RegistrationBypassSettings.create({
      key: SETTINGS_KEY,
      enabled: false,
      bypassOtps: ["000000", "999999"],
      phoneRequiredOnRegister: true,
      websiteRequiredOnRecruiterRegister: false,
      note: "",
    });
  }
  return doc;
}

/** Legacy helper — ensures doc exists; prefer readAdminDoc for reads. */
async function loadAdminDoc() {
  return readAdminDoc();
}

/** No-op kept for callers; in-memory cache removed (Next.js stale module cache bug). */
export function invalidateBypassSettingsCache() {
  /* intentionally empty */
}

export async function getBypassSettingsView(): Promise<BypassSettingsView> {
  if (envBypassEnabled()) {
    const doc = await readAdminDoc();
    return {
      enabled: true,
      active: true,
      expiresAt: null,
      bypassOtps: envBypassOtps(),
      phoneRequiredOnRegister: readPhoneRequired(doc.phoneRequiredOnRegister),
      note: "Enabled via REGISTRATION_BYPASS_ENABLED env (always on)",
      source: "env",
      updatedAt: doc.updatedAt?.toISOString() ?? null,
    };
  }

  if (process.env.NODE_ENV === "development" && !adminControlAllowed()) {
    const doc = await readAdminDoc();
    return {
      enabled: true,
      active: true,
      expiresAt: null,
      bypassOtps: envBypassOtps(),
      phoneRequiredOnRegister: readPhoneRequired(doc.phoneRequiredOnRegister),
      note: "Development mode",
      source: "development",
      updatedAt: doc.updatedAt?.toISOString() ?? null,
    };
  }

  const doc = await readAdminDoc();
  const expired = isExpired(doc.expiresAt);
  const active = doc.enabled && !expired;

  if (doc.enabled && expired) {
    doc.enabled = false;
    doc.expiresAt = null;
    await doc.save();
  }

  return {
    enabled: doc.enabled,
    active,
    expiresAt: doc.expiresAt?.toISOString() ?? null,
    bypassOtps: doc.bypassOtps?.length ? doc.bypassOtps : ["000000"],
    phoneRequiredOnRegister: readPhoneRequired(doc.phoneRequiredOnRegister),
    note: doc.note ?? "",
    source: active ? "admin" : "off",
    updatedAt: doc.updatedAt?.toISOString() ?? null,
  };
}

export async function isRegistrationBypassActive(): Promise<boolean> {
  const s = await getBypassSettingsView();
  return s.active;
}

export async function isRegistrationBypassOtp(otp: string): Promise<boolean> {
  const trimmed = otp.replace(/\D/g, "").trim();
  if (trimmed.length !== 6) return false;
  if (!(await isRegistrationBypassActive())) return false;
  const s = await getBypassSettingsView();
  return s.bypassOtps.some((c) => c.replace(/\D/g, "") === trimmed);
}

export async function getPhoneRequiredOnRegister(): Promise<boolean> {
  const doc = await readAdminDoc();
  return readPhoneRequired(doc.phoneRequiredOnRegister);
}

export async function getWebsiteRequiredOnRecruiterRegister(): Promise<boolean> {
  const doc = await readAdminDoc();
  return readWebsiteRequired(doc.websiteRequiredOnRecruiterRegister);
}

export type RegistrationPolicyView = {
  phoneRequiredOnRegister: boolean;
  websiteRequiredOnRecruiterRegister: boolean;
};

export async function getRegistrationPolicyView(): Promise<RegistrationPolicyView> {
  const doc = await readAdminDoc();
  return {
    phoneRequiredOnRegister: readPhoneRequired(doc.phoneRequiredOnRegister),
    websiteRequiredOnRecruiterRegister: readWebsiteRequired(
      doc.websiteRequiredOnRecruiterRegister
    ),
  };
}

/** Update registration policies — independent of OTP bypass toggle */
export async function updateRegistrationPolicy(input: {
  phoneRequiredOnRegister?: boolean;
  websiteRequiredOnRecruiterRegister?: boolean;
  adminUserId: string;
}) {
  await connectDB();
  const doc = await loadAdminDoc();

  if (typeof input.phoneRequiredOnRegister === "boolean") {
    doc.phoneRequiredOnRegister = input.phoneRequiredOnRegister;
  }
  if (typeof input.websiteRequiredOnRecruiterRegister === "boolean") {
    doc.websiteRequiredOnRecruiterRegister = input.websiteRequiredOnRecruiterRegister;
  }
  doc.updatedBy = input.adminUserId as unknown as typeof doc.updatedBy;
  await doc.save();

  return getRegistrationPolicyView();
}

export async function updateBypassSettings(input: {
  enabled?: boolean;
  durationHours?: number;
  expiresAt?: string | null;
  bypassOtps?: string;
  phoneRequiredOnRegister?: boolean;
  websiteRequiredOnRecruiterRegister?: boolean;
  note?: string;
  adminUserId: string;
}) {
  const phonePolicyOnly =
    (typeof input.phoneRequiredOnRegister === "boolean" ||
      typeof input.websiteRequiredOnRecruiterRegister === "boolean") &&
    input.enabled === undefined &&
    input.bypassOtps === undefined &&
    input.note === undefined &&
    input.durationHours === undefined &&
    input.expiresAt === undefined;

  if (phonePolicyOnly) {
    await updateRegistrationPolicy({
      phoneRequiredOnRegister: input.phoneRequiredOnRegister,
      websiteRequiredOnRecruiterRegister: input.websiteRequiredOnRecruiterRegister,
      adminUserId: input.adminUserId,
    });
    return getBypassSettingsView();
  }

  if (!adminControlAllowed()) {
    throw new Error("Admin bypass control is disabled in env");
  }

  const doc = await loadAdminDoc();

  if (typeof input.enabled === "boolean") {
    let expiresAt: Date | null = null;
    if (input.enabled) {
      if (input.expiresAt) {
        expiresAt = new Date(input.expiresAt);
      } else if (input.durationHours) {
        expiresAt = new Date(Date.now() + input.durationHours * 60 * 60 * 1000);
      } else if (doc.expiresAt) {
        expiresAt = doc.expiresAt;
      }
    }

    const otps = input.bypassOtps
      ? input.bypassOtps
          .split(/[,;\s]+/)
          .map((c) => c.trim())
          .filter((c) => /^\d{6}$/.test(c))
          .slice(0, 10)
      : doc.bypassOtps;

    if (input.enabled && otps.length === 0) {
      throw new Error("Add at least one 6-digit bypass OTP");
    }

    doc.enabled = input.enabled;
    doc.expiresAt = input.enabled ? expiresAt : null;
    if (otps.length) doc.bypassOtps = otps;
  } else if (input.bypassOtps) {
    const otps = input.bypassOtps
      .split(/[,;\s]+/)
      .map((c) => c.trim())
      .filter((c) => /^\d{6}$/.test(c))
      .slice(0, 10);
    if (otps.length) doc.bypassOtps = otps;
  }

  if (typeof input.phoneRequiredOnRegister === "boolean") {
    doc.phoneRequiredOnRegister = input.phoneRequiredOnRegister;
  }
  if (typeof input.websiteRequiredOnRecruiterRegister === "boolean") {
    doc.websiteRequiredOnRecruiterRegister = input.websiteRequiredOnRecruiterRegister;
  }
  if (input.note !== undefined) {
    doc.note = input.note.trim();
  }
  doc.updatedBy = input.adminUserId as unknown as typeof doc.updatedBy;
  await doc.save();

  return getBypassSettingsView();
}
