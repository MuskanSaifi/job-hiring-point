import bcrypt from "bcryptjs";
import crypto from "crypto";
import {
  isPhonePlaceholderEmail,
  normalizeEmail,
  normalizePhone,
  phonePlaceholderEmail,
} from "@/lib/phone";
import { Company } from "@/models/Company";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { User } from "@/models/User";
import type { UserRole } from "@/types";

export type QuickCreateInput = {
  phone?: string;
  email?: string;
  password?: string;
  name: string;
  role: "job_seeker" | "recruiter";
  location?: string;
  headline?: string;
  skills?: string[];
  experienceYears?: number;
  companyName?: string;
  companyIndustry?: string;
};

export type QuickCreateResult = {
  userId: string;
  phone: string | null;
  email: string;
  name: string;
  role: UserRole;
  loginMethod: "phone_otp" | "email_password";
  temporaryPassword?: string;
};

export class QuickCreateError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "QuickCreateError";
  }
}

function generateTemporaryPassword() {
  const chunk = crypto.randomBytes(3).toString("hex");
  return `Jhp${chunk}1!`;
}

function resolveCredentials(input: QuickCreateInput) {
  const phone = input.phone?.trim() ? normalizePhone(input.phone) : null;
  const email = input.email?.trim() ? normalizeEmail(input.email) : null;

  if (!phone && !email) {
    throw new QuickCreateError("Enter a mobile number or email address", 400);
  }

  const finalEmail = email ?? phonePlaceholderEmail(phone!);
  const loginMethod: QuickCreateResult["loginMethod"] =
    !phone && email ? "email_password" : "phone_otp";

  let temporaryPassword: string | undefined;
  let passwordPlain = input.password?.trim();

  if (loginMethod === "email_password") {
    if (!passwordPlain) {
      temporaryPassword = generateTemporaryPassword();
      passwordPlain = temporaryPassword;
    } else if (passwordPlain.length < 8) {
      throw new QuickCreateError("Password must be at least 8 characters", 400);
    }
  } else if (!passwordPlain) {
    passwordPlain = crypto.randomBytes(32).toString("hex");
  }

  return {
    phone,
    email: finalEmail,
    loginMethod,
    temporaryPassword,
    passwordPlain,
  };
}

export async function quickCreateUser(
  input: QuickCreateInput
): Promise<QuickCreateResult> {
  const { phone, email, loginMethod, temporaryPassword, passwordPlain } =
    resolveCredentials(input);

  const existingFilter = phone
    ? { $or: [{ phone }, { email }] }
    : { email };
  const existing = await User.findOne(existingFilter);
  if (existing) {
    const via = existing.email === email ? email : phone;
    throw new QuickCreateError(`${via} is already registered (${existing.name}).`, 409);
  }

  const passwordHash = await bcrypt.hash(passwordPlain, 12);
  const user = await User.create({
    email,
    phone: phone ?? undefined,
    phoneVerified: !!phone,
    passwordHash,
    name: input.name.trim(),
    role: input.role,
  });

  if (input.role === "job_seeker") {
    await JobSeekerProfile.create({
      userId: user._id,
      phone: phone ?? undefined,
      location: input.location?.trim() || undefined,
      headline: input.headline?.trim() || undefined,
      skills: input.skills?.length ? input.skills : [],
      experienceYears:
        input.experienceYears !== undefined ? input.experienceYears : undefined,
      education: [],
    });
  }

  if (input.role === "recruiter") {
    const companyName =
      input.companyName?.trim() || `${input.name.trim()}'s Company`;
    await Company.create({
      ownerId: user._id,
      name: companyName,
      industry: input.companyIndustry?.trim() || undefined,
    });
  }

  return {
    userId: String(user._id),
    phone,
    email: loginMethod === "email_password" ? email : (phone ?? ""),
    name: user.name,
    role: user.role as UserRole,
    loginMethod,
    temporaryPassword,
  };
}

/** Parse bulk: phone-or-email | name | role | location | headline | company | password */
export function parseBulkQuickCreateLines(text: string): QuickCreateInput[] {
  const rows: QuickCreateInput[] = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.startsWith("#")) continue;

    const parts = line.split("|").map((p) => p.trim());
    if (parts.length < 3) {
      throw new QuickCreateError(
        `Line ${i + 1}: use phone-or-email | name | role | location | headline | company | password`,
        400
      );
    }

    const [contactRaw, name, roleRaw, location, headline, companyName, password] = parts;
    const role = roleRaw?.toLowerCase().replace(/[\s-]+/g, "_");
    let normalizedRole: "job_seeker" | "recruiter";
    if (role === "seeker" || role === "job_seeker" || role === "jobseeker") {
      normalizedRole = "job_seeker";
    } else if (role === "recruiter") {
      normalizedRole = "recruiter";
    } else {
      throw new QuickCreateError(
        `Line ${i + 1}: role must be job_seeker or recruiter`,
        400
      );
    }

    const isEmail = contactRaw!.includes("@");
    rows.push({
      phone: isEmail ? undefined : contactRaw,
      email: isEmail ? contactRaw : undefined,
      password: password || undefined,
      name: name!,
      role: normalizedRole,
      location: location || undefined,
      headline: headline || undefined,
      companyName: companyName || undefined,
    });
  }

  return rows;
}

export async function quickCreateBulk(inputs: QuickCreateInput[]) {
  const created: QuickCreateResult[] = [];
  const failed: { input: QuickCreateInput; error: string }[] = [];

  for (const input of inputs) {
    try {
      created.push(await quickCreateUser(input));
    } catch (e) {
      failed.push({
        input,
        error: e instanceof QuickCreateError ? e.message : "Could not create user",
      });
    }
  }

  return { created, failed };
}

export function canUseEmailPasswordLogin(user: {
  email: string;
  phone?: string | null;
  role: string;
}) {
  if (user.role === "admin") return true;
  if (!user.phone) return true;
  return !isPhonePlaceholderEmail(user.email);
}
