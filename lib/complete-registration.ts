import bcrypt from "bcryptjs";
import crypto from "crypto";
import { conflictResponse, duplicateKeyResponse, findAuthConflict } from "@/lib/auth-uniqueness";
import { jsonError } from "@/lib/api-helpers";
import { normalizeEmail, normalizePhone } from "@/lib/phone";
import { normalizeRole } from "@/lib/roles";
import { Company } from "@/models/Company";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { User, type UserDocument } from "@/models/User";
import type { NextResponse } from "next/server";

export async function completeRegistration(input: {
  email: string;
  phone?: string | null;
  name?: string | null;
  role: string;
  companyWebsite?: string | null;
}): Promise<{ user: UserDocument } | { error: NextResponse }> {
  const role = normalizeRole(input.role);
  if (!role || role === "admin" || (role !== "job_seeker" && role !== "recruiter")) {
    return { error: jsonError("Invalid account type") };
  }

  const email = normalizeEmail(input.email);
  if (!email) return { error: jsonError("Enter a valid email address") };

  const phone = input.phone ? normalizePhone(input.phone) ?? undefined : undefined;
  const conflict = await findAuthConflict({ email, phone });
  if (conflict) return { error: conflictResponse(conflict) };

  try {
    const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
    const user = await User.create({
      email,
      phone,
      phoneVerified: !!phone,
      passwordHash,
      name: input.name?.trim() || "User",
      role,
    });

    if (role === "job_seeker") {
      await JobSeekerProfile.create({
        userId: user._id,
        phone,
        skills: [],
        education: [],
      });
    }

    if (role === "recruiter") {
      await Company.create({
        ownerId: user._id,
        name: `${user.name}'s Company`,
        website: input.companyWebsite ?? undefined,
      });
    }

    return { user };
  } catch (createErr) {
    const dup = duplicateKeyResponse(createErr);
    if (dup) return { error: dup };
    throw createErr;
  }
}
